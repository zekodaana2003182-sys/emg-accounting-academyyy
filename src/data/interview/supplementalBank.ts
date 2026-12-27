import { INTERVIEW_BANK, type InterviewType } from "../interviewBank";
import { BEHAVIORAL_QUESTIONS, CANDIDATE_QUESTIONS } from "./behavioralQuestions";
import { ROLE_QUESTIONS } from "./roleQuestions";
import { SECTOR_QUESTIONS as SOURCE_SECTOR_QUESTIONS } from "./sectorQuestions";
import { INTERVIEW_ROLE_BY_ID } from "./roles";
import { INTERVIEW_SECTOR_BY_ID, SECTOR_QUESTIONS } from "./sectors";
import { EVAL_CONFIG } from "./evalConfig";
import { evaluateAnswerSmart } from "./evaluators";
import { SYNONYM_GROUPS } from "./synonymDictionary";
import { normalizeArabic } from "./textNormalizer";
import type { SessionProfile, SessionQuestion } from "./sessionGenerator";

export type SupplementalSource = "sectorQuestions.ts" | "roleQuestions.ts" | "behavioralQuestions.ts";
export type ExclusionReason = "duplicate" | "missing_fields" | "unknown_scope" | "evaluation_mismatch" | "accounting_review";

interface SourceQuestion {
  id: string;
  questionAr: string;
  requiredConcepts?: string[];
  bonusKeywords?: string[];
  commonMistake?: string;
  modelAnswer?: string;
  tip?: string;
  roleId?: string;
  sectorId?: string;
}

export interface SupplementalInterviewQuestion {
  sourceFile: SupplementalSource;
  sourceId: string;
  roleId?: string;
  sectorId?: string;
  type: InterviewType;
  rankingKeywords: string[];
  question: SessionQuestion;
  modelScore: number;
}

export interface InterviewExclusion {
  sourceFile: SupplementalSource;
  id: string;
  questionAr: string;
  reason: ExclusionReason;
  detail: string;
  duplicateOf?: string;
}

const ROLE_ALIASES: Record<string, string> = {
  site_accountant: "site_project_acc",
  branch_pos: "branch_pos_acc",
  ecommerce_accountant: "ecommerce_acc",
  logistics_freight: "logistics_acc",
};

// These pairs were reviewed for the same assessment objective, not just shared
// words. A pair is excluded only when its canonical question is actually kept.
const SEMANTIC_DUPLICATES: Record<string, string> = {
  fnb_3: "sec_rest_shrinkage",
  trading_1: "tech_a_2",
  trading_4: "sec_trade_aging",
  trading_5: "sit_b_2",
  manufacturing_3: "sec_mfg_variance",
  construction_2: "sec_cons_retention",
  realestate_2: "sec_re_units",
  realestate_5: "sec_trade_aging",
  hotel_1: "sec_hotel_night",
  retail_1: "sec_retail_pos",
  retail_4: "sec_retail_shrinkage",
  ecommerce_3: "sec_ecom_returns",
  ecommerce_5: "sec_ecom_gateway",
  healthcare_1: "sec_health_claims",
  healthcare_5: "sec_health_pharmacy",
  tech_1: "sec_tech_saas",
  tech_3: "sec_ecom_gateway",
  ar_accountant_3: "trading_2",
  ap_accountant_1: "tech_a_2",
  treasury_cashier_2: "tech_e_2",
  inventory_accountant_1: "trading_3",
  inventory_accountant_2: "tech_f_3",
  inventory_accountant_3: "healthcare_2",
  data_entry_2: "sit_a_2",
  chief_accountant_2: "sit_b_1",
  cost_accountant_1: "manufacturing_1",
  cost_controller_1: "sec_mfg_variance",
  cost_controller_3: "manufacturing_5",
  gl_accountant_2: "tech_b_3",
  tax_accountant_2: "tech_c_2",
  einvoicing_specialist_1: "billing_invoicing_1",
  einvoicing_specialist_2: "billing_invoicing_2",
  external_auditor_1: "accounting_office_4",
  external_auditor_3: "accounting_office_3",
  night_auditor_1: "sec_hotel_night",
  night_auditor_2: "hotel_2",
  site_accountant_2: "sec_cons_retention",
  branch_pos_1: "sec_retail_pos",
  branch_pos_3: "sec_retail_shrinkage",
  ecommerce_accountant_2: "ecommerce_2",
  healthcare_claims_1: "sec_health_claims",
  healthcare_claims_2: "healthcare_2",
  logistics_freight_1: "logistics_1",
  logistics_freight_3: "logistics_3",
  beh_integrity: "junior_general_3",
  beh_error: "sit_a_2",
  beh_learn: "hr_f_1",
};

// Hold these source records for accounting review; do not rewrite their text or
// invent assumptions to make them eligible. Details belong in the merge report.
const ACCOUNTING_REVIEW: Record<string, string> = {
  fnb_1: "التحذير يطلب خصم الهالك دون تحديد أساسه؛ تكلفة الهالك لا تُخصم عمومًا من تكلفة الطعام لحساب النسبة.",
  fnb_2: "التلميح يساوي الفرق بين النظري والفعلي بالهالك وحده رغم تعدد أسبابه.",
  construction_1: "معادلة المستخلص الجديد تخلط قيمة أعمال الفترة بصافي المستحق بعد المحتجز.",
  construction_4: "لا يحدد منظور المقدم؛ المقبوض من العميل التزام والمدفوع للمقاول أصل.",
  construction_5: "يعترف بالإيراد بنسبة الإنجاز دون تحديد شروط الوفاء بمرور الوقت وأساس التقدم المناسب.",
  realestate_1: "يضيف التسويق والتمويل لتكلفة الوحدة بلا تمييز مصروفات البيع وشروط رسملة الاقتراض.",
  realestate_3: "ينفي تحقق إيراد الإيجار المستحق لعدم تحصيله، بما يخل بأساس الاستحقاق.",
  hotel_3: "يطابق باتش البطاقات بالدرج النقدي دون تسوية جهة التحصيل والبنك والفصل بين وسائل الدفع.",
  hotel_5: "حاصل الإشغال في متوسط السعر هو إيراد لكل غرفة متاحة، وليس إجمالي إيراد الغرف دون عددها.",
  healthcare_3: "يفترض خصم تأمينات من كل أتعاب طبيب متعاقد دون تحديد العلاقة التعاقدية والأساس القانوني.",
  logistics_2: "يعمم رسملة الأرضيات والتخزين وينفي مصروف الفترة بلا استبعاد التأخير والتكاليف غير العادية.",
  tech_4: "شروط رسملة التطوير غير مكتملة، خصوصًا النية والموارد وإمكان القياس الموثوق للتكلفة.",
  bank_1: "يعمم أن الودائع التزام فوري دون فصل الودائع لأجل أو تحديد مؤشر السيولة المستخدم.",
  bank_3: "يقرر أن الوديعة لأجل أرخص تمويلًا من حساب جارٍ بلا عائد على نحو عام غير صحيح.",
  cost_accountant_2: "يفترض أن المتغيرة وحدها صحيحة لكل طلبية خاصة دون شرط الطاقة العاطلة أو تكلفة الفرصة والتكاليف الإضافية.",
  payroll_accountant_2: "لا يحدد الفصل بين استقطاع كسب العمل وخصم تعاملات الموردين في سياق الرواتب.",
  site_accountant_1: "يخلط المستخلص الدوري الجديد بصافي الدفع بعد المحتجز، مثل المثال القطاعي المحجوز للمراجعة.",
  logistics_freight_2: "يعمم رسملة التخزين والأرضيات دون تحديد الطبيعي والضروري من غير العادي.",
};

export function canonicalInterviewRoleId(value: string): string | undefined {
  if (INTERVIEW_ROLE_BY_ID.has(value)) return value;
  const base = value.replace(/_[1-3]$/, "");
  const candidate = ROLE_ALIASES[base] ?? base;
  return INTERVIEW_ROLE_BY_ID.has(candidate) ? candidate : undefined;
}

export function canonicalInterviewSectorId(value: string): string | undefined {
  const candidate = value === "fnb" ? "restaurant" : value;
  return INTERVIEW_SECTOR_BY_ID.has(candidate) ? candidate : undefined;
}

// The source schema lists Arabic terms and their English translations together.
// Adapt those labels as one criterion; the evaluator and its dictionary do not change.
const SOURCE_CONCEPT_LABELS = new Map([
  ["document", "مستند"], ["aging", "أعمار الديون"], ["provision", "مخصص"],
  ["cash discount", "خصم تعجيل"], ["trade discount", "خصم تجاري"],
  ["perpetual", "مستمر"], ["periodic", "دوري"], ["3-way match", "مطابقة ثلاثية"],
  ["DM", "مواد مباشرة"], ["DL", "أجور مباشرة"], ["MOH", "غير مباشرة"],
  ["absorption", "كاملة"], ["variable", "متغيرة"], ["variance", "انحرافات"],
  ["break-even", "تعادل"], ["budget", "موازنة"], ["forecast", "توقعات"],
  ["ratios", "نسب"], ["night audit", "تدقيق ليلي"], ["landed cost", "تكلفة نهائية"],
].map(([source, target]) => [normalizeArabic(source), target]));

function distinctConcepts(concepts: string[]): string[] {
  const seen = new Set<string>();
  return concepts.map(concept => SOURCE_CONCEPT_LABELS.get(normalizeArabic(concept)) ?? concept.trim()).filter(concept => {
    const normalized = normalizeArabic(concept);
    const group = Object.entries(SYNONYM_GROUPS).find(([key, alternatives]) => [key, ...alternatives].some(value => normalizeArabic(value) === normalized));
    const key = group?.[0] ?? normalized;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).map(concept => concept.trim());
}

function buildSupplementalBank() {
  const accepted: SupplementalInterviewQuestion[] = [];
  const excluded: InterviewExclusion[] = [];
  const original = [...INTERVIEW_BANK, ...SECTOR_QUESTIONS];
  const ids = new Set([...original.map(question => question.id), "intro-self"]);
  const stems = new Map(original.map(question => [normalizeArabic(question.questionAr), question.id]));
  const candidates: { sourceFile: SupplementalSource; item: SourceQuestion }[] = [
    ...SOURCE_SECTOR_QUESTIONS.map(item => ({ sourceFile: "sectorQuestions.ts" as const, item })),
    ...ROLE_QUESTIONS.map(item => ({ sourceFile: "roleQuestions.ts" as const, item })),
    ...BEHAVIORAL_QUESTIONS.map(item => ({ sourceFile: "behavioralQuestions.ts" as const, item })),
    ...CANDIDATE_QUESTIONS.map(item => ({ sourceFile: "behavioralQuestions.ts" as const, item })),
  ];
  for (const { sourceFile, item } of candidates) {
    const reject = (reason: ExclusionReason, detail: string, duplicateOf?: string) => excluded.push({ sourceFile, id: item.id, questionAr: item.questionAr, reason, detail, ...(duplicateOf ? { duplicateOf } : {}) });
    const semanticTarget = SEMANTIC_DUPLICATES[item.id];
    const duplicate = ids.has(item.id) ? item.id : stems.get(normalizeArabic(item.questionAr)) ?? (semanticTarget && ids.has(semanticTarget) ? semanticTarget : undefined);
    if (duplicate) { reject("duplicate", `نفس السؤال أو هدف التقييم المحفوظ في ${duplicate}.`, duplicate); continue; }
    if (ACCOUNTING_REVIEW[item.id]) { reject("accounting_review", ACCOUNTING_REVIEW[item.id]); continue; }
    const missing = [!item.id.trim() && "id", !item.questionAr.trim() && "questionAr", (!Array.isArray(item.requiredConcepts) || !item.requiredConcepts.length || item.requiredConcepts.some(value => !value.trim())) && "requiredConcepts", !item.modelAnswer?.trim() && "modelAnswer", !item.commonMistake?.trim() && "commonMistake", !item.tip?.trim() && "tip"].filter(Boolean);
    if (missing.length) { reject("missing_fields", `لا توجد حقول تقييم مكتملة: ${missing.join(", ")}. أسئلة المرشح للجهة لا تتحول إلى أسئلة مُقيّمة.`); continue; }
    const roleId = item.roleId ? canonicalInterviewRoleId(item.roleId) : undefined;
    const sectorId = item.sectorId ? canonicalInterviewSectorId(item.sectorId) : undefined;
    if ((item.roleId && !roleId) || (item.sectorId && !sectorId)) { reject("unknown_scope", `لا توجد مطابقة موثوقة للوظيفة/القطاع الحالي: ${item.roleId ?? item.sectorId}. لم تُخترع وظيفة أو تُغيّر القوائم.`); continue; }
    const concepts = distinctConcepts(item.requiredConcepts!);
    const model = evaluateAnswerSmart({ strategy: "concept_checklist", answer: item.modelAnswer!, concepts });
    if (model.score < EVAL_CONFIG.bands.developing) { reject("evaluation_mismatch", `النموذج يحصل على ${model.score}/100، أقل من حد التطوير الحالي ${EVAL_CONFIG.bands.developing}؛ مفاهيم غير مغطاة بالمحرك القائم: ${model.missing.join("، ")}.`); continue; }
    const behavioral = sourceFile === "behavioralQuestions.ts";
    const situational = !sectorId && !behavioral && /(?:ردك|طلب منك|تعمل إيه|التصرف|تتصرف|ضاغط|لقيت|اكتشفت|عميل طلب|موظف قدم)/.test(item.questionAr);
    const type: InterviewType = behavioral ? "hr" : situational ? "situational" : "technical";
    const question: SessionQuestion = { id: item.id, category: sectorId ? "sector" : "role", badgeLabel: sectorId ? `فني — ${INTERVIEW_SECTOR_BY_ID.get(sectorId)!.shortAr}` : behavioral ? "سلوكي" : situational ? "موقف عملي" : "فني", questionAr: item.questionAr, strategy: "concept_checklist", concepts, modelAr: item.modelAnswer!, mistakeAr: item.commonMistake!, tipAr: item.tip! };
    accepted.push({ sourceFile, sourceId: item.id, ...(roleId ? { roleId } : {}), ...(sectorId ? { sectorId } : {}), type, rankingKeywords: [...new Set([...item.requiredConcepts!, ...(item.bonusKeywords ?? [])])], question, modelScore: model.score });
    ids.add(item.id);
    stems.set(normalizeArabic(item.questionAr), item.id);
  }
  return { accepted, excluded, sourceTotals: { "sectorQuestions.ts": SOURCE_SECTOR_QUESTIONS.length, "roleQuestions.ts": ROLE_QUESTIONS.length, "behavioralQuestions.ts": BEHAVIORAL_QUESTIONS.length + CANDIDATE_QUESTIONS.length } };
}

export const INTERVIEW_INTEGRATION = buildSupplementalBank();
export const SUPPLEMENTAL_INTERVIEW_QUESTIONS = INTERVIEW_INTEGRATION.accepted;

function draw(items: SupplementalInterviewQuestion[], count: number, jobAd: string, random: () => number): SessionQuestion[] {
  const normalizedAd = normalizeArabic(jobAd);
  return items.map(item => ({ item, relevance: normalizedAd ? item.rankingKeywords.filter(keyword => normalizedAd.includes(normalizeArabic(keyword))).length : 0, tie: random() }))
    .sort((a, b) => b.relevance - a.relevance || a.tie - b.tie).slice(0, count).map(({ item }) => ({ ...item.question, concepts: [...item.question.concepts] }));
}

export function appendSupplementalInterviewQuestions(profile: SessionProfile, originalQuestions: SessionQuestion[], random: () => number = Math.random): SessionQuestion[] {
  const existing = new Set(originalQuestions.map(question => question.id));
  const available = SUPPLEMENTAL_INTERVIEW_QUESTIONS.filter(item => !existing.has(item.question.id));
  const role = available.filter(item => item.roleId === profile.roleId && (profile.roundType === "technical" ? item.type === "technical" : profile.roundType === "hr" ? item.type !== "technical" : true));
  const sector = available.filter(item => item.sectorId === profile.sectorId);
  const behavioral = available.filter(item => item.sourceFile === "behavioralQuestions.ts");
  const additions = [
    ...draw(role, profile.roundType === "hr" ? 1 : 2, profile.jobAd, random),
    ...draw(sector, profile.roundType === "hr" ? 0 : 1, profile.jobAd, random),
    ...draw(behavioral, profile.roundType === "technical" ? 0 : 1, profile.jobAd, random),
  ];
  // The entire legacy session stays as the exact prefix, including intro-self.
  // No original selection is displaced by an imported question.
  return [...originalQuestions, ...additions];
}