/* ==========================================================================
   ZeroSum — Central interview evaluation config (single source of truth).
   Weights, thresholds, gibberish rules, and strategy metadata live here so
   they can be tuned in one place without touching evaluators.
   ========================================================================== */

export const EVAL_CONFIG = {
  /** Max score for gibberish / ultra-short answers (never "good"). */
  gibberishCap: 15,
  /** Minimum meaningful tokens before an answer can score above the cap. */
  minMeaningfulTokens: 3,
  /** Tolerance for calculation answers (relative). */
  calcTolerance: 0.02,
  /** Weights per strategy (covered vs missing). */
  weights: {
    concept: 100,
    steps: 100,
    journal: 100,
    calculation: 70,
    star: 100,
    intro: 100,
  },
  /** Score bands for the final report. */
  bands: {
    strong: 80,
    developing: 55,
    weak: 30,
  },
} as const;

export const STRATEGY_META: Record<
  string,
  { titleAr: string; titleEn: string; descriptionAr: string }
> = {
  intro_rubric: {
    titleAr: "تسلسل التعريف بالنفس",
    titleEn: "Self-introduction sequence",
    descriptionAr: "تعليم وتخصص + مهارات وأساسيات + أدوات Excel وبرامج + هدف وحماس.",
  },
  concept_checklist: {
    titleAr: "المفاهيم المغطاة",
    titleEn: "Concepts covered",
    descriptionAr: "المفاهيم اللي ذكرتها صح مقابل اللي ناقصة.",
  },
  ordered_steps: {
    titleAr: "الخطوات بالترتيب",
    titleEn: "Ordered steps",
    descriptionAr: "الخطوات المطلوبة وترتيبها المنطقي.",
  },
  journal_entry: {
    titleAr: "القيد المحاسبي",
    titleEn: "Journal entry",
    descriptionAr: "المدين والدائن وكشف القيد المعكوس أو الناقص.",
  },
  calculation: {
    titleAr: "الحساب الصحيح",
    titleEn: "Correct calculation",
    descriptionAr: "استخراج الأرقام ومقارنتها بالقيمة المتوقعة مع الشرح.",
  },
  star_behavioral: {
    titleAr: "الموقف والسلوك (STAR)",
    titleEn: "Situation & behavior (STAR)",
    descriptionAr: "موقف + مهمة + إجراء + نتيجة، مع تنبيهات redFlags.",
  },
};
