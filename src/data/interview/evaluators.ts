/* ==========================================================================
   ZeroSum — Smart interview evaluators (6 strategies, 100% local).
   - intro_rubric: self-introduction (education + skills + tools + goal).
   - concept_checklist: covered vs missing concepts.
   - ordered_steps: required steps + logical order.
   - journal_entry: Dr/Cr, reversed or missing entry detection.
   - calculation: number extraction vs expectedValue + explanation.
   - star_behavioral: STAR + red flags (STAR lives here only).
   Arabic normalization, synonyms, fuzzy matching, negation/contrast
   awareness, and a gibberish guard are shared by every strategy.
   ========================================================================== */

import { EVAL_CONFIG } from "./evalConfig";
import { SYNONYM_GROUPS } from "./synonymDictionary";
import {
  containsConcept,
  extractNumbers,
  isGibberish,
  normalizeArabic,
  positiveSegments,
  stripNegations,
  tokenize,
} from "./textNormalizer";

export type EvalStrategy =
  | "intro_rubric"
  | "concept_checklist"
  | "ordered_steps"
  | "journal_entry"
  | "calculation"
  | "star_behavioral";

export interface EvalInput {
  strategy: EvalStrategy;
  answer: string;
  /** Concepts that must be mentioned (concept_checklist / star). */
  concepts?: string[];
  /** Required steps in logical order (ordered_steps). */
  steps?: string[];
  /** Expected numeric answer (calculation). */
  expectedValue?: number;
  /** Explanation keywords that must accompany the number (calculation). */
  explanationKeywords?: string[];
  /** Dr/Cr accounts expected (journal_entry). */
  journalAccounts?: string[];
}

export interface EvalResult {
  strategy: EvalStrategy;
  score: number;
  covered: string[];
  missing: string[];
  flags: string[];
  summaryAr: string;
}

function conceptSynonyms(concept: string): string[] {
  const key = normalizeArabic(concept);
  for (const [groupKey, group] of Object.entries(SYNONYM_GROUPS)) {
    if (groupKey === key || group.some((item) => normalizeArabic(item) === key)) {
      return group;
    }
  }
  return [concept];
}

function hasConcept(
  normalizedAnswer: string,
  answerTokens: string[],
  concept: string,
): boolean {
  return containsConcept(normalizedAnswer, answerTokens, concept, conceptSynonyms(concept));
}

function gibberishResult(strategy: EvalStrategy): EvalResult {
  return {
    strategy,
    score: EVAL_CONFIG.gibberishCap,
    covered: [],
    missing: ["إجابة قصيرة جدًا لا تسمح بتقييم حقيقي"],
    flags: ["إجابة ضعيفة/عشوائية — اكتب إجابة كاملة بجملتين على الأقل."],
    summaryAr: "الإجابة قصيرة جدًا أو غير مفهومة، فالدرجة منخفضة واقعيًا.",
  };
}

/* ------------------------------ intro_rubric ------------------------------ */

const INTRO_AXES: { id: string; labelAr: string; concepts: string[] }[] = [
  {
    id: "education",
    labelAr: "التعليم والتخصص",
    concepts: ["تجاره", "جامعه", "كليه", "خريج", "محاسبه"],
  },
  {
    id: "skills",
    labelAr: "المهارات والأساسيات",
    concepts: ["قيود", "دفاتر", "خبره علميه", "تدريب", "اساسيات"],
  },
  {
    id: "tools",
    labelAr: "الأدوات (Excel وبرامج)",
    concepts: ["excel", "اكسيل", "برامج", "نظام", "erp"],
  },
  {
    id: "goal",
    labelAr: "الهدف والحماس",
    concepts: ["هدف", "طموح", "ابدأ", "محاسب عام", "اتخصص", "مستقبل"],
  },
];

export function evaluateIntro(answer: string): EvalResult {
  if (isGibberish(answer)) return gibberishResult("intro_rubric");
  const normalized = normalizeArabic(answer);
  const cleaned = stripNegations(normalized);
  const segments = positiveSegments(cleaned);
  const tokens = tokenize(answer);
  const covered: string[] = [];
  const missing: string[] = [];
  for (const axis of INTRO_AXES) {
    const hit = axis.concepts.some((concept) =>
      segments.some((segment) => hasConcept(segment, tokens, concept)),
    );
    (hit ? covered : missing).push(axis.labelAr);
  }
  const score = Math.round((covered.length / INTRO_AXES.length) * 100);
  const flags: string[] = [];
  if (missing.includes("الأدوات (Excel وبرامج)")) {
    flags.push("اذكر أداة عملية واحدة (Excel أو برنامج محاسبة) — دي أول حاجة المحاوِر بيسأل عنها.");
  }
  if (missing.includes("الهدف والحماس")) {
    flags.push("اختم بهدف واضح: الوظيفة اللي عايزها والخطوة الجاية في مشوارك.");
  }
  return {
    strategy: "intro_rubric",
    score,
    covered,
    missing,
    flags,
    summaryAr:
      covered.length === INTRO_AXES.length
        ? "تعريف متوازن: تعليم ومهارات وأدوات وهدف — كده التعريف جاهز."
        : `غطّيت ${covered.length} من 4 محاور للتعريف. كمّل النواقص: ${missing.join("، ")}.`,
  };
}

/* --------------------------- concept_checklist --------------------------- */

export function evaluateConcepts(answer: string, concepts: string[]): EvalResult {
  if (isGibberish(answer)) return gibberishResult("concept_checklist");
  const normalized = normalizeArabic(answer);
  const cleaned = stripNegations(normalized);
  const tokens = tokenize(answer);
  const covered: string[] = [];
  const missing: string[] = [];
  for (const concept of concepts) {
    (hasConcept(cleaned, tokens, concept) ? covered : missing).push(concept);
  }
  const score =
    concepts.length === 0 ? 50 : Math.round((covered.length / concepts.length) * 100);
  return {
    strategy: "concept_checklist",
    score,
    covered,
    missing,
    flags: missing.length > 0 ? [`ناقص: ${missing.slice(0, 4).join("، ")}.`] : [],
    summaryAr:
      missing.length === 0
        ? "غطّيت كل المفاهيم المطلوبة في السؤال ده."
        : `ذكرت ${covered.length} من ${concepts.length} مفاهيم. الناقص: ${missing.slice(0, 4).join("، ")}.`,
  };
}

/* ----------------------------- ordered_steps ----------------------------- */

export function evaluateSteps(answer: string, steps: string[]): EvalResult {
  if (isGibberish(answer)) return gibberishResult("ordered_steps");
  const normalized = normalizeArabic(answer);
  const tokens = tokenize(answer);
  const positions: number[] = [];
  const covered: string[] = [];
  const missing: string[] = [];
  for (const step of steps) {
    const index = normalized.indexOf(normalizeArabic(step));
    const fuzzyHit = index >= 0 || hasConcept(normalized, tokens, step);
    if (fuzzyHit) {
      covered.push(step);
      positions.push(index >= 0 ? index : normalized.length + covered.length);
    } else {
      missing.push(step);
    }
  }
  const ordered = positions.every((value, index) => index === 0 || value > positions[index - 1]);
  const flags: string[] = [];
  if (missing.length > 0) flags.push(`خطوة ناقصة: ${missing.join("، ")}.`);
  if (covered.length > 1 && !ordered) {
    flags.push("الترتيب مقلوب — رتّب الخطوات بالتسلسل المنطقي (أولًا ← بعدين ← أخيرًا).");
  }
  const base = steps.length === 0 ? 50 : covered.length / steps.length;
  const score = Math.round(base * 100 * (ordered || covered.length <= 1 ? 1 : 0.7));
  return {
    strategy: "ordered_steps",
    score,
    covered,
    missing,
    flags,
    summaryAr:
      missing.length === 0 && ordered
        ? "الخطوات كاملة وبالترتيب المنطقي."
        : `ذكرت ${covered.length} من ${steps.length} خطوات${ordered ? "" : " والترتيب مقلوب"}.`,
  };
}

/* ----------------------------- journal_entry ----------------------------- */

export function evaluateJournal(answer: string, accounts: string[] = []): EvalResult {
  if (isGibberish(answer)) return gibberishResult("journal_entry");
  const normalized = normalizeArabic(answer);
  const tokens = tokenize(answer);
  const covered: string[] = [];
  const missing: string[] = [];
  const flags: string[] = [];

  const mentionsDebit = /(مدين|debit|\bdr\b)/.test(normalized);
  const mentionsCredit = /(دائن|credit|\bcr\b)/.test(normalized);
  const mentionsReversal = /(عكسي|عكس|الغاء|إلغاء|reversal|reversing)/.test(normalized);
  const mentionsDelete = /(امسح|احذف|عدل القيد|تعديل القيد|delete|edit the entry)/.test(normalized);
  const mentionsDoc = /(توثيق|سبب|ابلاغ|أبلغ|ابلغ|document)/.test(normalized);

  if (mentionsDebit && mentionsCredit) covered.push("المدين والدائن");
  else missing.push("المدين والدائن معًا");

  if (mentionsReversal) covered.push("القيد العكسي");
  else missing.push("القيد العكسي");

  if (mentionsDoc) covered.push("التوثيق والسبب");
  else missing.push("التوثيق والسبب");

  for (const account of accounts) {
    if (hasConcept(normalized, tokens, account)) covered.push(account);
  }

  if (mentionsDelete && !mentionsReversal) {
    flags.push("قيد معكوس مطلوب: لا تمسح ولا تعدّل قيدًا مرحّلًا — اعكسه بقيد عكسي موثّق.");
  } else if (!mentionsReversal) {
    flags.push("ناقص القيد العكسي: القيد المرحّل لا يُمسح ولا يُعدّل — يُعكس.");
  }
  if (!mentionsDoc) flags.push("وثّق سبب التصحيح وأبلغ مشرفك قبل ما يكتشفه غيرك.");

  const score = Math.max(10, Math.round((covered.length / 5) * 100));
  return {
    strategy: "journal_entry",
    score,
    covered,
    missing,
    flags,
    summaryAr: mentionsReversal
      ? "ذكرت القيد العكسي — دي أول خطوة صح بعد الترحيل الغلط."
      : "ناقصك القيد العكسي: اعكس القيد الغلط ووثّق السبب.",
  };
}

/* ------------------------------ calculation ------------------------------ */

export function evaluateCalculation(
  answer: string,
  expectedValue: number,
  explanationKeywords: string[] = [],
): EvalResult {
  if (isGibberish(answer)) return gibberishResult("calculation");
  const numbers = extractNumbers(answer);
  const tolerance = Math.max(1, Math.abs(expectedValue) * EVAL_CONFIG.calcTolerance);
  const found = numbers.some((value) => Math.abs(value - expectedValue) <= tolerance);
  const normalized = normalizeArabic(answer);
  const tokens = tokenize(answer);
  const explained = explanationKeywords.filter((keyword) =>
    hasConcept(normalized, tokens, keyword),
  );
  const covered: string[] = [];
  const missing: string[] = [];
  if (found) covered.push(`القيمة ${expectedValue.toLocaleString("en-US")}`);
  else missing.push(`القيمة ${expectedValue.toLocaleString("en-US")}`);
  for (const keyword of explanationKeywords) {
    (explained.includes(keyword) ? covered : missing).push(keyword);
  }
  const valueScore = found ? 70 : 0;
  const explainScore =
    explanationKeywords.length === 0
      ? 30
      : Math.round((explained.length / explanationKeywords.length) * 30);
  const score = Math.min(100, valueScore + explainScore);
  const flags: string[] = [];
  if (!found) {
    flags.push(
      `القيمة المتوقعة ${expectedValue.toLocaleString("en-US")} — راجع الحساب خطوة خطوة واكتب الرقم صراحةً.`,
    );
  }
  if (explanationKeywords.length > 0 && explained.length === 0) {
    flags.push("اكتب شرحًا قصيرًا للحساب (المعادلة أو الفكرة) مش الرقم بس.");
  }
  return {
    strategy: "calculation",
    score,
    covered,
    missing,
    flags,
    summaryAr: found
      ? "القيمة صحيحة — ممتاز. وضّح المعادلة في إجابتك دايمًا."
      : "القيمة مش مطابقة — راجع الحساب واكتب الرقم والشرح.",
  };
}

/* ---------------------------- star_behavioral ---------------------------- */

const STAR_MARKERS = {
  situation: ["موقف", "حصل", "كان", "واجهت", "situation"],
  task: ["مطلوب", "كان لازم", "هدف", "task", "مسؤول"],
  action: ["عملت", "سويت", "نفذت", "قمت", "action", "خطوة"],
  result: ["نتيجه", "نتيجة", "اثر", "أثر", "وفرت", "قللت", "result", "impact"],
};

export function evaluateStar(answer: string, concepts: string[] = []): EvalResult {
  if (isGibberish(answer)) return gibberishResult("star_behavioral");
  const normalized = normalizeArabic(answer);
  const tokens = tokenize(answer);
  const covered: string[] = [];
  const missing: string[] = [];
  const labels: Record<keyof typeof STAR_MARKERS, string> = {
    situation: "الموقف",
    task: "المهمة",
    action: "الإجراء",
    result: "النتيجة",
  };
  for (const [key, markers] of Object.entries(STAR_MARKERS) as [keyof typeof STAR_MARKERS, string[]][]) {
    const hit = markers.some((marker) => hasConcept(normalized, tokens, marker));
    (hit ? covered : missing).push(labels[key]);
  }
  for (const concept of concepts) {
    if (hasConcept(normalized, tokens, concept)) covered.push(concept);
  }
  const starScore = (covered.filter((item) => Object.values(labels).includes(item)).length / 4) * 70;
  const conceptScore =
    concepts.length === 0 ? 30 : (covered.filter((item) => concepts.includes(item)).length / concepts.length) * 30;
  const score = Math.min(100, Math.round(starScore + conceptScore));

  const redFlags: string[] = [];
  if (/(لوم|غلطتهم|هم السبب|المدير هو السبب)/.test(normalized)) {
    redFlags.push("لوم الآخرين بدل وصف إدارتك أنت للموقف — المحاوِر بيسمع ده فورًا.");
  }
  if (!/\d/.test(normalized)) {
    redFlags.push("مفيش رقم في الإجابة — اربط النتيجة برقم (مبلغ، نسبة، زمن).");
  }
  if (tokens.length < 25) {
    redFlags.push("الإجابة قصيرة على سؤال سلوكي — وسّعها بموقف حقيقي من تجربتك.");
  }

  return {
    strategy: "star_behavioral",
    score,
    covered,
    missing,
    flags: redFlags,
    summaryAr:
      missing.length === 0
        ? "إجابة STAR كاملة: موقف ومهمة وإجراء ونتيجة."
        : `ناقصك في STAR: ${missing.join("، ")}. رتّب إجابتك: موقف ← مهمة ← إجراء ← نتيجة.`,
  };
}

/* ------------------------------- dispatcher ------------------------------- */

export function evaluateAnswerSmart(input: EvalInput): EvalResult {
  switch (input.strategy) {
    case "intro_rubric":
      return evaluateIntro(input.answer);
    case "concept_checklist":
      return evaluateConcepts(input.answer, input.concepts ?? []);
    case "ordered_steps":
      return evaluateSteps(input.answer, input.steps ?? []);
    case "journal_entry":
      return evaluateJournal(input.answer, input.journalAccounts ?? []);
    case "calculation":
      return evaluateCalculation(input.answer, input.expectedValue ?? 0, input.explanationKeywords ?? []);
    case "star_behavioral":
      return evaluateStar(input.answer, input.concepts ?? []);
  }
}
