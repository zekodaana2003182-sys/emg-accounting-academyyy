/* ==========================================================================
   EMG Accounting Academy — Egyptian Tax & Payroll Educational Config
   كل النسب والحدود والشرائح القابلة للتعديل في ملف واحد واضح.
   هذه القيم «مثال تعليمي» بتاريخ التطبيق المكتوب أسفله — يجب تحديثها من
   مصلحة الضرائب المصرية والهيئة القومية للتأمينات قبل أي استخدام فعلي.
   Egyptian law and ETA / NOSI systems only — no non-Egyptian rules.
   ========================================================================== */

export const EGYPT_TAX_CONFIG_AS_OF_AR =
  "مثال تعليمي — قيم مطبقة في يناير 2025 (قابلة للتحديث)";

export const EGYPT_VAT_CONFIG = {
  /** النسبة الأساسية لضريبة القيمة المضافة في مصر. */
  standardRatePercent: 14,
  /** حد التسجيل الإلزامي: مبيعات سنوية خاضعة بالجنيه المصري. */
  registrationThresholdEGP: 500_000,
  /** التصدير والسلع والخدمات المرتبطة به وفق الشروط القانونية. */
  exportRateLabelAr: "سعر الصفر بشروط التصدير الموثقة",
} as const;

export const EGYPT_INCOME_TAX_CONFIG = {
  /** سعر ضريبة دخل الأشخاص الاعتبارية (الشركات) على صافي الربح الضريبي. */
  corporateRatePercent: 22.5,
} as const;

export const EGYPT_EMPLOYMENT_TAX_CONFIG = {
  /** الإعفاء الشخصي السنوي لممول كسب العمل (بالجنيه). */
  personalExemptionEGP: 15_000,
  /**
   * شرائح ضريبة كسب العمل السنوية على صافي الدخل الخاضع بعد الإعفاء
   * والتأمينات المخصومة قانونًا — مثال تعليمي قابل للتحديث.
   */
  annualBrackets: [
    { upToEGP: 40_000, ratePercent: 0 },
    { upToEGP: 55_000, ratePercent: 10 },
    { upToEGP: 70_000, ratePercent: 15 },
    { upToEGP: 200_000, ratePercent: 20 },
    { upToEGP: 400_000, ratePercent: 22.5 },
    { upToEGP: Number.POSITIVE_INFINITY, ratePercent: 25 },
  ] as readonly { upToEGP: number; ratePercent: number }[],
  noteAr:
    "الشرائح والإعفاءات تتحدث بقوانين وقرارات دورية — تحقق من الساري وقت الاستخدام من مصلحة الضرائب المصرية.",
} as const;

export const EGYPT_SOCIAL_INSURANCE_CONFIG = {
  /** حصة الموظف من الأجر التأميني. */
  employeePercent: 11,
  /** حصة صاحب العمل من الأجر التأميني. */
  employerPercent: 18.75,
  /** حدود الأجر التأميني الشهري التقديرية للمثال التعليمي (تتحدث سنويًا). */
  minMonthlyWageEGP: 2_300,
  maxMonthlyWageEGP: 14_500,
  noteAr:
    "النسب والحدود الدنيا والقصوى للأجر التأميني تُحدّث بقرارات سنوية من الهيئة القومية للتأمينات الاجتماعية.",
} as const;

export const EGYPT_WITHHOLDING_NOTE_AR =
  "نسب الخصم والتحصيل تحت حساب الضريبة تختلف بحسب طبيعة المعاملة والجهة وتُحدّث بقرارات دورية من مصلحة الضرائب — تُراجع عند كل تطبيق فعلي ولا تُحفظ كنسبة واحدة ثابتة.";

/** Computes Egyptian employment income tax on an annual taxable base (after exemptions/insurance), educational example. */
export function computeEmploymentTaxAnnual(taxableAnnualEGP: number): number {
  const base = Math.max(0, taxableAnnualEGP);
  let tax = 0;
  let previousCap = 0;
  for (const bracket of EGYPT_EMPLOYMENT_TAX_CONFIG.annualBrackets) {
    if (base <= previousCap) break;
    const slice = Math.min(base, bracket.upToEGP) - previousCap;
    if (slice > 0) tax += (slice * bracket.ratePercent) / 100;
    previousCap = bracket.upToEGP;
  }
  return Math.round((tax + Number.EPSILON) * 100) / 100;
}
