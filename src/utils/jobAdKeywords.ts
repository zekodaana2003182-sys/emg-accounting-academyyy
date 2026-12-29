import { GROUP_KEYWORDS } from "@/data/jobReadyData";
import { ACCOUNTING_ROLES } from "@/data/accountingRoles";
import { JOB_AD_TERMS } from "@/data/jobAdTerms";
import { EXCEL_FORMULAS } from "@/data/excelAccountingData";
import { ACCOUNTING_SOFTWARE_GUIDE } from "@/data/accountingSoftware";

/* ==========================================================================
   ZeroSum — CV vs job-ad keyword extraction (local, no network).
   Skills are taken DYNAMICALLY from the pasted ad text (English tool names,
   «خبرة في / إجادة / معرفة …» phrases, short bullet lines) and merged with the
   accounting dictionary (role keywords, the 27 job-ad terms, Excel functions,
   accounting software), so «Pivot Table», «Odoo» or «ضريبة القيمة المضافة»
   are recognised even when they are not in any fixed list.
   ========================================================================== */

/** Arabic/English normalisation used on both the ad and the CV. */
export function normalizeSkill(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[^\p{L}\p{N}+#&]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const EXTRA_SKILLS = [
  "Excel", "Advanced Excel", "Pivot Table", "Pivot Tables", "Power Query", "Power BI", "VLOOKUP", "XLOOKUP", "SUMIFS",
  "Odoo", "SAP", "Oracle", "QuickBooks", "Microsoft Dynamics", "ERP", "IFRS", "EAS", "VAT", "WHT", "E-Invoice",
  "Payroll", "Bank Reconciliation", "Month-End Closing", "Financial Statements", "Cost Accounting", "Budgeting",
  "Inventory", "Auditing", "Accounts Payable", "Accounts Receivable", "General Ledger", "Fixed Assets",
  "إكسيل", "اكسل", "بيفوت تيبل", "أودو", "ساب", "أوراكل", "ضريبة القيمة المضافة", "الفاتورة الإلكترونية", "الإيصال الإلكتروني",
  "الخصم والتحصيل", "التسويات البنكية", "تسوية بنكية", "الإقفال الشهري", "إقفال شهري", "القوائم المالية", "ميزان المراجعة",
  "الأستاذ العام", "محاسبة التكاليف", "الموازنات", "الرواتب", "التأمينات الاجتماعية", "الإقرارات الضريبية", "المخزون", "الجرد",
  "المراجعة الداخلية", "الأصول الثابتة", "العملاء", "الموردين", "الإهلاك", "معايير المحاسبة المصرية",
];

let dictionaryCache: string[] | null = null;

/** Accounting dictionary merged from every local source (deduplicated). */
export function buildSkillDictionary(): string[] {
  if (dictionaryCache) return dictionaryCache;
  const out = new Set<string>(EXTRA_SKILLS);
  for (const group of Object.values(GROUP_KEYWORDS)) for (const word of [...group.ar, ...group.en]) out.add(word);
  for (const role of ACCOUNTING_ROLES) for (const word of [...role.skills, ...role.alternateTitles]) out.add(word);
  for (const term of JOB_AD_TERMS) {
    out.add(term.termAr);
    for (const part of term.termEn.split(/\s*\/\s*|\s*\(|\)/)) if (part.trim().length >= 2) out.add(part.trim());
  }
  for (const formula of EXCEL_FORMULAS) out.add(formula.name);
  for (const tool of ACCOUNTING_SOFTWARE_GUIDE) {
    out.add(tool.nameEn);
    out.add(tool.nameAr);
  }
  dictionaryCache = [...out].filter((word) => normalizeSkill(word).length >= 2);
  return dictionaryCache;
}

const EN_STOP = new Set([
  "the", "and", "with", "for", "of", "in", "on", "at", "to", "a", "an", "or", "we", "our", "you", "your", "is", "are", "be",
  "will", "must", "should", "can", "years", "year", "experience", "required", "requirements", "preferred", "plus", "strong",
  "good", "excellent", "knowledge", "ability", "skills", "skill", "job", "role", "team", "company", "candidate", "location",
  "salary", "full", "time", "part", "egypt", "cairo", "giza", "apply", "now", "send", "cv", "email", "please", "hiring",
  "senior", "junior", "accountant", "accounting", "responsibilities", "duties", "minimum", "bachelor", "degree", "male", "female",
]);
const AR_FILLER = /^(?:و|في|على|مع|من|عن|إلى|الى|او|أو|ال)$/;
const AR_GENERIC = /^(?:مطلوب|خبر[ةه]|سنتين|سنوات|سنه|سنة|المتطلبات|متطلبات|يفضل|إعداد|اعداد|القدر[ةه])$/;
const AR_MARKERS =
  /(?:خبر[ةه] (?:في|ب)|إجاد[ةه]|اجاد[ةه]|إتقان|اتقان|معرف[ةه] (?:ب|في)|التعامل مع|استخدام|العمل على|القدر[ةه] على|يفضل|مهارات|متطلبات|المهارات المطلوبه|المهارات المطلوبة)\s*[:：]?\s*/;

const isLatinShort = (normalized: string) => /^[a-z0-9+#&]{1,4}$/.test(normalized);

function adContains(adNorm: string, skillNorm: string): boolean {
  if (!skillNorm) return false;
  if (isLatinShort(skillNorm)) return new RegExp(`(^|[^a-z0-9])${skillNorm.replace(/[+#&]/g, "\\$&")}([^a-z0-9]|$)`).test(adNorm);
  return adNorm.includes(skillNorm);
}

/** English tool / skill names written in the ad (capitalised words and acronyms). */
function latinPhrases(adText: string): string[] {
  const out: string[] = [];
  const re = /\b[A-Z][A-Za-z0-9+#&.-]*(?:\s+[A-Z][A-Za-z0-9+#&.-]*){0,3}/g;
  for (const match of adText.matchAll(re)) {
    const words = match[0].replace(/[.-]+$/, "").split(/\s+/).filter((word) => !EN_STOP.has(word.toLowerCase()));
    const phrase = words.join(" ").trim();
    if (phrase.length >= 2 && phrase.length <= 40 && !/^\d+$/.test(phrase)) out.push(phrase);
  }
  return out;
}

/** Arabic skill phrases after «خبرة في / إجادة / معرفة …» and short bullet lines. */
function arabicPhrases(adText: string): string[] {
  const out: string[] = [];
  for (const rawLine of adText.split(/\n|•|●|▪|\*|؛|;/)) {
    const line = rawLine.replace(/^[\s\-–—\d.)]+/, "").trim();
    if (!/[\u0600-\u06FF]/.test(line)) continue;
    const marker = AR_MARKERS.exec(line);
    const chunk = marker ? line.slice(marker.index + marker[0].length) : line.split(/\s+/).length <= 5 ? line : "";
    // Latin tool names are handled by latinPhrases(); keep only the Arabic wording here.
    const arabicOnly = chunk.replace(/[A-Za-z][A-Za-z0-9+#&.-]*/g, " ");
    for (const item of arabicOnly.split(/،|,|\s+و\s*(?=\S)|وخاص[ةه]|خاص[ةه]|مثل|\s+أو\s+|\s+او\s+|\./)) {
      const words = item.trim().split(/\s+/).filter((word) => word && !AR_FILLER.test(word) && !AR_GENERIC.test(word));
      if (words.length >= 1 && words.length <= 5) {
        const phrase = words.join(" ").replace(/[()«»"]/g, "").trim();
        if (phrase.replace(/[^\u0600-\u06FF]/g, "").length >= 3) out.push(phrase);
      }
    }
  }
  return out;
}

/** Skills requested by the ad: dictionary hits ∪ dynamic phrases (longest form kept). */
export function extractAdSkills(adText: string, dictionary: string[] = buildSkillDictionary()): string[] {
  const adNorm = normalizeSkill(adText);
  if (!adNorm) return [];
  const candidates = [
    ...dictionary.filter((skill) => adContains(adNorm, normalizeSkill(skill))),
    ...latinPhrases(adText),
    ...arabicPhrases(adText),
  ];
  const byNorm = new Map<string, string>();
  for (const skill of candidates) {
    const norm = normalizeSkill(skill);
    if (norm.length < 2 || EN_STOP.has(norm)) continue;
    if (!byNorm.has(norm)) byNorm.set(norm, skill.trim());
  }
  const norms = [...byNorm.keys()].sort((a, b) => b.length - a.length);
  const kept: string[] = [];
  for (const norm of norms) {
    // Drop a shorter skill already contained in a kept longer one ("pivot" inside "pivot table").
    const bare = (text: string) => ` ${text} `.replace(/ ال/g, " ");
    if (kept.some((longer) => bare(longer).includes(bare(norm)))) continue;
    kept.push(norm);
  }
  return kept.slice(0, 40).map((norm) => byNorm.get(norm) as string);
}

/** True when the CV mentions the skill (exact phrase, or every meaningful word of it). */
export function cvHasSkill(cvText: string, skill: string): boolean {
  const cvNorm = normalizeSkill(cvText);
  const skillNorm = normalizeSkill(skill);
  if (!cvNorm || !skillNorm) return false;
  if (adContains(cvNorm, skillNorm)) return true;
  const tokens = skillNorm.split(" ").filter((token) => token.length >= 3 && !EN_STOP.has(token));
  return tokens.length > 1 && tokens.every((token) => cvNorm.includes(token.replace(/^ال/, "")));
}
