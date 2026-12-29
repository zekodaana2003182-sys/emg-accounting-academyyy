/* ==========================================================================
   ZeroSum — Learning Tracks (trackId)
   Seven ordered tracks shown on the track-selection screen. `core` and
   `financial` are populated from the real curriculum lessons; the other
   five are honest "coming soon" tracks with no scattered sub-tracks.
   Lesson progress stays keyed by the existing lesson/skill IDs, so older
   localStorage data (emg_academy_v1) keeps working untouched.
   ========================================================================== */

export type TrackId =
  | "core"
  | "financial"
  | "cost"
  | "tax"
  | "payroll"
  | "managerial"
  | "corporate";

export interface AcademyTrack {
  id: TrackId;
  titleAr: string;
  titleEn: string;
  taglineAr: string;
  taglineEn: string;
  /** Ordered lesson IDs inside this track (track order may differ from the global curriculum order). */
  lessonIds: string[];
}

export const OPEN_LOCALLY_BADGE_AR = "التعلّم متاح بالكامل محليًا بدون تسجيل دخول، والحساب السحابي اختياري لمزامنة تقدّمك بين أجهزتك.";
export const OPEN_LOCALLY_BADGE_EN = "All content is open locally — no sign-in";

export const ACADEMY_TRACKS: AcademyTrack[] = [
  {
    id: "core",
    titleAr: "التأسيس",
    titleEn: "Core Foundations",
    taglineAr: "من الصفر: الربح والكاش والمعادلة والمدين والدائن والمستندات والمبادئ.",
    taglineEn: "From zero: profit vs cash, the equation, debit/credit, documents, principles.",
    lessonIds: [
      "lesson_0_profit_cash",
      "lesson_0_daily_math",
      "lesson_1_equation",
      "lesson_1_debit_credit",
      "lesson_1_coa_documents",
      "lesson_1_principles",
    ],
  },
  {
    id: "financial",
    titleAr: "المحاسبة المالية",
    titleEn: "Financial Accounting",
    taglineAr: "الدورة اليومية كاملة حتى الإقفال والقوائم والتدفقات النقدية.",
    taglineEn: "The full daily cycle through closing, statements, and cash flows.",
    lessonIds: [
      "lesson_2_financing_ops",
      "lesson_2_journal_entries",
      "lesson_2_ledgers_tb",
      "lesson_2_errors_correction",
      "lesson_2_cash_petty",
      "lesson_2_ar_ap",
      "lesson_2_bank_rec",
      "lesson_2_checks",
      "lesson_2_inventory",
      "lesson_2_adjustments",
      "lesson_2_depreciation",
      "lesson_2_provisions",
      "lesson_3_closing",
      "lesson_2_trading_cogs",
      "lesson_3_statements",
      "lesson_3_cashflow_ratios",
      "lesson_3_ifrs15_revenue",
      "lesson_3_ifrs16_leases",
      "lesson_3_fx_differences",
      "lesson_3_ias1_presentation",
      "lesson_3_deferred_tax",
      "lesson_3_ias7_analysis",
    ],
  },
  {
    id: "cost",
    titleAr: "محاسبة التكاليف",
    titleEn: "Cost Accounting",
    taglineAr: "من ماهية التكاليف وتصميم نظامها لتدفق الإنتاج والمواد والعمل والتوزيع ومعدلات التحميل.",
    taglineEn: "From costing foundations and system design to production flow, materials, labor, and overhead rates.",
    lessonIds: [
      "lesson_cost_01_foundations",
      "lesson_cost_02_classification",
      "lesson_cost_03_flow_theories",
      "lesson_cost_04_materials",
      "lesson_cost_05_labor",
      "lesson_cost_06_overhead",
    ],
  },
  {
    id: "tax",
    titleAr: "الضرائب المصرية",
    titleEn: "Egyptian Taxes",
    taglineAr: "من أساسيات VAT والتسجيل والتوقيت للإقرار الإلكتروني والاستيراد والدخل والخصم والعقارات المصرية.",
    taglineEn: "From VAT basics, registration, and timing to e-returns, imports, income tax, withholding, and Egyptian real-estate taxes.",
    lessonIds: [
      "lesson_tax_01_vat_basics",
      "lesson_tax_02_registration",
      "lesson_tax_03_timing_place",
      "lesson_tax_04_return_esystem",
      "lesson_tax_05_imports_exports",
      "lesson_tax_06_income_withholding",
    ],
  },
  {
    id: "payroll",
    titleAr: "الرواتب والتأمينات المصرية",
    titleEn: "Egyptian Payroll & Social Insurance",
    taglineAr: "الأجور والاستقطاعات والتأمينات الاجتماعية المصرية.",
    taglineEn: "Wages, deductions, and Egyptian social insurance.",
    lessonIds: [],
  },
  {
    id: "managerial",
    titleAr: "المحاسبة الإدارية",
    titleEn: "Managerial Accounting",
    taglineAr: "من جودة المعلومات والتعادل المتقدم لقرارات قصيرة الأجل وتسعير وتخطيط مخزون.",
    taglineEn: "From information quality and advanced CVP to short-term decisions, pricing, and inventory planning.",
    lessonIds: [
      "lesson_man_01_introduction",
      "lesson_man_02_advanced_cvp",
      "lesson_man_03_decisions",
      "lesson_man_04_pricing",
      "lesson_man_05_inventory",
    ],
  },
  {
    id: "corporate",
    titleAr: "محاسبة الشركات (شركات الأشخاص والأموال)",
    titleEn: "Corporate Accounting (Partnerships & Companies)",
    taglineAr: "شركات الأشخاص كاملة: تكوين وجاري وتوزيع وإقفال وتعديل وانضمام وانفصال وتصفية، ثم شركات الأموال لاحقًا.",
    taglineEn: "Partnerships in full: formation, currents, distributions, closing, adjustments, admission, retirement, and liquidation — then capital companies.",
    lessonIds: [
      "lesson_corp_01_introduction",
      "lesson_corp_02_formation",
      "lesson_corp_03_current_distributions",
      "lesson_corp_04_closing_final",
      "lesson_corp_05_capital_adjustment",
      "lesson_corp_06_admission_retirement",
      "lesson_corp_07_liquidation",
    ],
  },
];

export const ACADEMY_TRACK_BY_ID = new Map<string, AcademyTrack>(
  ACADEMY_TRACKS.map((track) => [track.id, track]),
);

export const LESSON_TRACK_ID: Record<string, TrackId> = (() => {
  const map: Record<string, TrackId> = {};
  for (const track of ACADEMY_TRACKS) {
    for (const lessonId of track.lessonIds) map[lessonId] = track.id;
  }
  return map;
})();

export function getTrackIdForLesson(lessonId: string): TrackId | undefined {
  return LESSON_TRACK_ID[lessonId];
}

export function isTrackId(value: unknown): value is TrackId {
  return typeof value === "string" && ACADEMY_TRACK_BY_ID.has(value);
}

export type LessonLevelBadge = "تأسيسي" | "متوسط" | "متقدم";

export function levelBadgeAr(level: number): LessonLevelBadge {
  if (level <= 1) return "تأسيسي";
  if (level <= 4) return "متوسط";
  return "متقدم";
}

export function levelBadgeEn(level: number): string {
  if (level <= 1) return "Foundations";
  if (level <= 4) return "Intermediate";
  return "Advanced";
}
