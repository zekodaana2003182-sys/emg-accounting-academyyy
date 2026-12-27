/* ==========================================================================
   ZeroSum — Job-ad terms for fresh graduates (27 terms, local only).
   Each term: the English wording as it appears in job ads, its Arabic
   equivalent, a one-line Egyptian plain explanation, what you actually do
   if hired, and where to train it inside ZeroSum (real lesson ids only).
   Coverage badges:
     covered    → a real lesson/screen in ZeroSum covers it directly
     foundation → ZeroSum covers the idea; the rest needs Excel/system practice
     advanced   → outside the current lab scope (e.g. social insurance)
   ========================================================================== */

export type JobAdTermCategory = "reports" | "daily" | "closing" | "tax";

export type JobAdTermCoverage = "covered" | "foundation" | "advanced";

export interface JobAdTerm {
  /** Stable id used by the global search deep-link. */
  id: string;
  /** English wording exactly as it appears in job ads. */
  termEn: string;
  /** Arabic equivalent. */
  termAr: string;
  category: JobAdTermCategory;
  coverage: JobAdTermCoverage;
  /** «يعني إيه بالبلدي؟» — one plain line, no jargon. */
  plainAr: string;
  /** «هتعمل إيه فعلًا لو اتقبلت؟» — a real daily/monthly desk example. */
  actionAr: string;
  /** Real ZeroSum lesson ids (verified against curriculumIndex). Empty = no direct lesson. */
  lessonIds: string[];
  /** Honest practical training step when there is no direct lesson. */
  practiceStepAr?: string;
  /** Extra Arabic keywords so the instant search finds the term. */
  keywordsAr: string[];
}

export const JOB_AD_TERM_CATEGORIES: { id: JobAdTermCategory; ar: string; en: string }[] = [
  { id: "reports", ar: "تقارير وقوائم", en: "Reports & Statements" },
  { id: "daily", ar: "شغل يومي وعملاء وموردين", en: "Daily Work, AR & AP" },
  { id: "closing", ar: "إقفال وأصول ومخزون", en: "Closing, Assets & Inventory" },
  { id: "tax", ar: "ضرائب وسوق مصري وأنظمة", en: "Tax, Egypt Market & Systems" },
];

export const JOB_AD_TERMS: JobAdTerm[] = [
  /* ------------------------- أ) تقارير وقوائم (7) ------------------------- */
  {
    id: "financial-reporting",
    termEn: "Financial Reporting",
    termAr: "التقارير المالية",
    category: "reports",
    coverage: "covered",
    plainAr: "كل الورق اللي بيقول الشركة كسبت ولا خسرت، وعندها فلوس ولا لأ، في آخر الشهر أو السنة.",
    actionAr: "آخر الشهر بتجهز قائمة الدخل والميزانية والتدفقات النقدية وتبعتهم للإدارة أو المراجع، وكل رقم وراه مستند مؤيد.",
    lessonIds: ["lesson_3_statements"],
    keywordsAr: ["تقارير مالية", "قوائم مالية", "إعداد القوائم", "financial statements"],
  },
  {
    id: "pnl-income-statement",
    termEn: "P&L / Income Statement",
    termAr: "قائمة الدخل (الأرباح والخسائر)",
    category: "reports",
    coverage: "covered",
    plainAr: "ورقة واحدة بتقول: بعنا بكام، صرفنا كام، والفرق ربح ولا خسارة.",
    actionAr: "بتجمع الإيرادات كلها، تطرح منها تكلفة البضاعة المباعة والمصروفات، وتطلع مجمل الربح وبعدين صافي الربح قبل الضريبة.",
    lessonIds: ["lesson_3_statements"],
    keywordsAr: ["قائمة الدخل", "الأرباح والخسائر", "الربح والخسارة", "income statement", "p&l"],
  },
  {
    id: "balance-sheet",
    termEn: "Balance Sheet / Statement of Financial Position",
    termAr: "الميزانية (المركز المالي)",
    category: "reports",
    coverage: "covered",
    plainAr: "صورة الشركة في لحظة واحدة: عندها إيه (أصول)، وعليها إيه (خصوم)، والفرق ده حقوق أصحابها.",
    actionAr: "بتتأكد إن الأصول = الخصوم + حقوق الملكية، وبتراجع الأرصدة الختامية لكل حساب قبل ما تقفل الشهر.",
    lessonIds: ["lesson_3_statements"],
    keywordsAr: ["ميزانية", "المركز المالي", "الأصول والخصوم", "statement of financial position"],
  },
  {
    id: "cash-flow-statement",
    termEn: "Cash Flow Statement",
    termAr: "قائمة التدفقات النقدية",
    category: "reports",
    coverage: "covered",
    plainAr: "بتقول الفلوس دخلت وخرجت منين: من الشغل، ولا من قروض، ولا من شراء أصول.",
    actionAr: "بتقسم التدفقات لثلاثة: تشغيل واستثمار وتمويل، عشان الإدارة تعرف الشركة بتولد كاش ولا بتستهلكه.",
    lessonIds: ["lesson_3_cashflow_ratios"],
    keywordsAr: ["تدفقات نقدية", "الكاش", "cash flow", "التدفق النقدي"],
  },
  {
    id: "trial-balance",
    termEn: "Trial Balance",
    termAr: "ميزان المراجعة",
    category: "reports",
    coverage: "covered",
    plainAr: "كشف بكل الحسابات وأرصدتها، عشان تتأكد إن المدين = الدائن قبل ما تعمل القوائم.",
    actionAr: "بتطلع الميزان بعد الترحيل، ولو مش متوازن بتدور على الخطأ في القيود وتصححه قبل ما تكمل.",
    lessonIds: ["lesson_2_ledgers_tb"],
    keywordsAr: ["ميزان مراجعة", "توازن القيود", "trial balance"],
  },
  {
    id: "variance-analysis",
    termEn: "Variance Analysis / Budget vs. Actual",
    termAr: "تحليل الانحرافات (الفعلي مقابل المخطط)",
    category: "reports",
    coverage: "foundation",
    plainAr: "مقارنة بين اللي اتصرف فعلًا واللي كان مخطط له، عشان تعرف فين الفرق وحصل ليه.",
    actionAr: "آخر الشهر بتقارن مصروف كل قسم بالموازنة، وتكتب سبب أي انحراف كبير (زيادة مبيعات؟ هالك؟ سعر؟) في تقرير للإدارة.",
    lessonIds: ["lesson_man_01_introduction"],
    practiceStepAr: "تدرّب عمليًا في Excel: اعمل جدول موازنة مقابل فعلي لثلاثة شهور، واحسب نسبة الانحراف، واكتب تفسيرًا من سطرين لكل انحراف فوق 10%.",
    keywordsAr: ["انحرافات", "موازنة", "فعلي مقابل مخطط", "budget", "variance"],
  },
  {
    id: "kpis-ratios",
    termEn: "KPIs & Financial Ratios",
    termAr: "مؤشرات الأداء والنسب المالية",
    category: "reports",
    coverage: "covered",
    plainAr: "أرقام سريعة بتقول الشركة ماشية صح ولا لأ: سيولة، ربحية، مديونية.",
    actionAr: "بتحسب نسب زي هامش الربح والدوران والسيولة السريعة، وتقارنها بشهور فاتت أو بمنافسين في نفس السوق.",
    lessonIds: ["lesson_3_cashflow_ratios"],
    keywordsAr: ["نسب مالية", "مؤشرات أداء", "هامش ربح", "سيولة", "kpi", "ratios"],
  },

  /* ------------------ ب) شغل يومي وعملاء وموردين (8) ------------------ */
  {
    id: "gl-accountant",
    termEn: "GL Accountant (General Ledger)",
    termAr: "محاسب عام / الأستاذ العام",
    category: "daily",
    coverage: "covered",
    plainAr: "المحاسب اللي بيسجل كل العمليات في الأستاذ العام ويراجع إن كل حاجة متوازنة.",
    actionAr: "يوميًا بتراجع القيود المرحلة، وشهريًا بتطلع ميزان المراجعة وتتابع أي حساب رصيده غريب أو مش منطقي.",
    lessonIds: ["lesson_2_ledgers_tb"],
    keywordsAr: ["محاسب عام", "أستاذ عام", "general ledger", "gl"],
  },
  {
    id: "ar-accounts-receivable",
    termEn: "AR (Accounts Receivable)",
    termAr: "حسابات العملاء / المقبوضات",
    category: "daily",
    coverage: "covered",
    plainAr: "العملاء اللي باعنالهم آجل ولسه مدفعوش، وانت اللي بتتابع تحصيلهم.",
    actionAr: "بتطلع كشف حساب لكل عميل، تتابع المتأخرات بالتليفون، وتسجل التحصيل أول بأول عشان الرصيد يبقى صح.",
    lessonIds: ["lesson_2_ar_ap"],
    keywordsAr: ["عملاء", "مقبوضات", "تحصيل", "accounts receivable", "ar"],
  },
  {
    id: "ap-accounts-payable",
    termEn: "AP (Accounts Payable)",
    termAr: "حسابات الموردين / المدفوعات",
    category: "daily",
    coverage: "covered",
    plainAr: "الموردين اللي خدنا منهم بضاعة آجل ولسه مدفعنالهمش، وانت اللي بتجهز دفعهم.",
    actionAr: "بتطابق فاتورة المورد مع إذن الاستلام وأمر الشراء، وتجهز كشف بالمدفوعات المستحقة قبل معاد السداد.",
    lessonIds: ["lesson_2_ar_ap"],
    keywordsAr: ["موردين", "مدفوعات", "سداد", "accounts payable", "ap"],
  },
  {
    id: "aging-report",
    termEn: "Aging Report",
    termAr: "تقرير أعمار الديون",
    category: "daily",
    coverage: "covered",
    plainAr: "جدول بيقول كل عميل متأخر كام يوم: 30 ولا 60 ولا 90 يوم، عشان تعرف مين الخطر.",
    actionAr: "آخر الشهر بتطلع الأعمار، وتعمل مخصص للديون المشكوك فيها، وتبعت تنبيهات للعملاء المتأخرين أوي.",
    lessonIds: ["lesson_2_ar_ap"],
    keywordsAr: ["أعمار ديون", "ديون متأخرة", "aging", "مخصص ديون"],
  },
  {
    id: "reconciliation-matching",
    termEn: "Reconciliation / Account Matching",
    termAr: "المطابقات الحسابية",
    category: "daily",
    coverage: "covered",
    plainAr: "مقارنة بين رصيدك في الدفاتر ورصيد الطرف التاني، عشان تكتشف أي فرق أو خطأ.",
    actionAr: "بتطابق كشف حساب المورد أو العميل مع الأستاذ عندك، وأي فرق بتدور على سببه وتوثقه قبل ما يقفل الشهر.",
    lessonIds: ["lesson_2_bank_rec"],
    keywordsAr: ["مطابقة", "مطابقات", "تسوية حسابات", "reconciliation", "matching"],
  },
  {
    id: "bank-reconciliation",
    termEn: "Bank Reconciliation",
    termAr: "التسوية البنكية",
    category: "daily",
    coverage: "covered",
    plainAr: "مقارنة بين رصيد البنك في كشف الحساب ورصيدك في الدفاتر، عشان تطلع الفرق (شيكات معلقة، رسوم، عمولات).",
    actionAr: "آخر الشهر بتطابق كشف البنك بالأستاذ، وتسجل قيود التسوية للرسوم والعمولات لحد ما الرصيدين يتساووا بالظبط.",
    lessonIds: ["lesson_2_bank_rec"],
    keywordsAr: ["تسوية بنكية", "كشف بنك", "شيكات معلقة", "bank reconciliation"],
  },
  {
    id: "petty-cash",
    termEn: "Petty Cash / Imprest System",
    termAr: "العُهدة والمصروفات النثرية",
    category: "daily",
    coverage: "covered",
    plainAr: "مبلغ صغير معاك دائمًا للصرف على الحاجات السريعة (مواصلات، ضيافة، قرطاسية) بنظام سلفة ثابتة.",
    actionAr: "بتحتفظ بسلفة بمبلغ متفق عليه، وكل صرف بورقة، وآخر الشهر بتسدد اللي اتصرف وترجع السلفة لنفس المبلغ.",
    lessonIds: ["lesson_2_cash_petty"],
    keywordsAr: ["عهدة", "مصروفات نثرية", "سلفة", "petty cash", "imprest"],
  },
  {
    id: "journal-entries-posting",
    termEn: "Journal Entries & Posting",
    termAr: "القيود اليومية والترحيل",
    category: "daily",
    coverage: "covered",
    plainAr: "تسجيل كل عملية في اليومية (مدين/دائن) وبعدين ترحيلها للأستاذ العام.",
    actionAr: "كل مستند بيتحول لقيد متوازن بمستند مؤيد، وبترحله للأستاذ، وبتتأكد إن مفيش قيد ناقص أو مكرر.",
    lessonIds: ["lesson_2_journal_entries"],
    keywordsAr: ["قيود", "ترحيل", "يومية", "journal", "posting"],
  },

  /* ---------------------- ج) إقفال وأصول ومخزون (6) ---------------------- */
  {
    id: "month-end-closing",
    termEn: "Month-End Closing",
    termAr: "إقفال الشهر",
    category: "closing",
    coverage: "covered",
    plainAr: "قفل دفاتر الشهر بعد ما تخلص كل التسويات، عشان تبدأ شهر جديد بأرصدة صح.",
    actionAr: "بتعمل قائمة إقفال: تسويات، إهلاك، مستحقات، مقدمات، وبعدين تقفل الإيرادات والمصروفات في الأرباح والخسائر.",
    lessonIds: ["lesson_3_closing"],
    keywordsAr: ["إقفال", "قفل فترة", "closing", "إقفال شهري"],
  },
  {
    id: "accruals-prepayments",
    termEn: "Accruals & Prepayments",
    termAr: "المستحقات والمقدمات",
    category: "closing",
    coverage: "covered",
    plainAr: "مصروف اتعمل فعلًا بس لسه مدفعش (مستحق)، أو اتدفع مقدمًا لخدمة لسه هتيجي (مقدم).",
    actionAr: "آخر الشهر بتسجل قيد استحقاق للمصروف اللي اتعمل، وبتأجل جزء المقدم اللي يخص الشهور الجاية.",
    lessonIds: ["lesson_2_adjustments"],
    keywordsAr: ["مستحقات", "مقدمات", "تسويات جردية", "accruals", "prepayments"],
  },
  {
    id: "fixed-assets-depreciation",
    termEn: "Fixed Assets Register & Depreciation",
    termAr: "سجل الأصول الثابتة والإهلاك",
    category: "closing",
    coverage: "covered",
    plainAr: "كشف بكل الأصول (معدات، عربيات، أجهزة) وقيمتها وعمرها الافتراضي، وبتحسب إهلاكها كل شهر.",
    actionAr: "بتسجل أي أصل جديد، وبتحسب الإهلاك الشهري، وبتجرد الأصول دوريًا عشان تتأكد إن اللي في السجل موجود فعلًا.",
    lessonIds: ["lesson_2_depreciation"],
    keywordsAr: ["أصول ثابتة", "إهلاك", "سجل أصول", "depreciation", "fixed assets"],
  },
  {
    id: "cogs",
    termEn: "COGS (Cost of Goods Sold)",
    termAr: "تكلفة البضاعة المباعة",
    category: "closing",
    coverage: "covered",
    plainAr: "تكلفة البضاعة اللي اتباعت فعلًا في الشهر، مش اللي اشتريناها.",
    actionAr: "بتحسبها: مخزون أول المدة + المشتريات − مخزون آخر المدة، ودي اللي بتطرح من المبيعات عشان يطلع مجمل الربح.",
    lessonIds: ["lesson_2_trading_cogs"],
    keywordsAr: ["تكلفة بضاعة", "مباعة", "مجمل ربح", "cogs"],
  },
  {
    id: "inventory-valuation",
    termEn: "Inventory Valuation (FIFO / Weighted Average)",
    termAr: "تقييم المخزون",
    category: "closing",
    coverage: "covered",
    plainAr: "طريقتين لتحديد سعر البضاعة اللي اتباعت واللي لسه في المخزن: الأقدم أولًا، أو متوسط السعر.",
    actionAr: "بتختار الطريقة المتفق عليها في الشركة، وبتطبقها بثبات، وبتجرد المخزون عشان القيمة تبقى صح.",
    lessonIds: ["lesson_2_inventory"],
    keywordsAr: ["مخزون", "جرد", "fifo", "متوسط مرجح", "inventory"],
  },
  {
    id: "cost-centers",
    termEn: "Cost Centers",
    termAr: "مراكز التكلفة",
    category: "closing",
    coverage: "covered",
    plainAr: "تقسيم الشركة لأقسام (مبيعات، إنتاج، إدارة) عشان تعرف كل قسم بيكلف كام وبيكسب كام.",
    actionAr: "بتوزع المصروفات غير المباشرة على الأقسام بأساس توزيع واضح، وبتطلع تقرير تكلفة لكل مركز.",
    lessonIds: ["lesson_cost_01_foundations"],
    keywordsAr: ["مراكز تكلفة", "توزيع مصروفات", "cost centers"],
  },

  /* ------------------ د) ضرائب وسوق مصري وأنظمة (6) ------------------ */
  {
    id: "vat-return",
    termEn: "VAT & VAT Return",
    termAr: "ضريبة القيمة المضافة وإقرارها",
    category: "tax",
    coverage: "covered",
    plainAr: "ضريبة على المبيعات والمشتريات، وكل فترة بتقدم إقرار بالفرق بين ضريبة مخرجاتك ومدخلاتك.",
    actionAr: "بتسجل ضريبة كل فاتورة، وآخر الفترة بتجمع المخرجات والمدخلات، وتقدم الإقرار وتسدد الفرق في المعاد.",
    lessonIds: ["lesson_tax_01_vat_basics", "lesson_tax_04_return_esystem"],
    keywordsAr: ["ضريبة قيمة مضافة", "إقرار ضريبي", "vat", "مخرجات ومدخلات"],
  },
  {
    id: "wht-withholding",
    termEn: "WHT (Withholding Tax)",
    termAr: "الخصم والتحصيل تحت حساب الضريبة",
    category: "tax",
    coverage: "covered",
    plainAr: "لما تدفع لمورد أو مقاول، بتحجز نسبة من المبلغ وتوردها للمصلحة بدل ما تدفعها له كاملة.",
    actionAr: "بتحسب نسبة الخصم حسب نوع الخدمة، وتخصمها من المستحق، وتوردها في المعاد مع شهادة خصم للمورد.",
    lessonIds: ["lesson_tax_06_income_withholding"],
    keywordsAr: ["خصم وتحصيل", "خصم ضريبة", "wht", "withholding"],
  },
  {
    id: "e-invoice-receipt",
    termEn: "E-Invoice / E-Receipt",
    termAr: "الفاتورة الإلكترونية والإيصال الإلكتروني",
    category: "tax",
    coverage: "covered",
    plainAr: "نظام مصلحة الضرائب اللي كل فاتورة بتتسجل عليه إلكترونيًا وبيجيلها رقم مرجعي.",
    actionAr: "بتطلع الفاتورة من المنظومة، وبتتأكد إن بيانات العميل والضريبة صح، وبتحتفظ بالرقم المرجعي لكل فاتورة.",
    lessonIds: ["lesson_tax_04_return_esystem"],
    keywordsAr: ["فاتورة إلكترونية", "إيصال إلكتروني", "منظومة", "e-invoice", "e-receipt"],
  },
  {
    id: "payroll-social-insurance",
    termEn: "Payroll & Social Insurance",
    termAr: "الرواتب والتأمينات الاجتماعية",
    category: "tax",
    coverage: "advanced",
    plainAr: "حساب مرتبات الموظفين بعد خصم التأمينات والضرائب، وتوريد الحصص لمصلحة التأمينات.",
    actionAr: "آخر الشهر بتجهز كشف الرواتب، تحسب حصة الموظف والشركة في التأمينات، وتوردها في المعاد القانوني.",
    lessonIds: [],
    practiceStepAr: "المنصة بتغطي قيد الرواتب كمثال في القيود، لكن حساب التأمينات الاجتماعية ونسبها السارية محتاج تدريب عملي على شيت رواتب + متابعة آخر النسب من موقع الهيئة القومية للتأمين الاجتماعي.",
    keywordsAr: ["رواتب", "تأمينات اجتماعية", "payroll", "social insurance"],
  },
  {
    id: "erp-systems",
    termEn: "ERP Systems (Odoo / SAP / Oracle)",
    termAr: "أنظمة تخطيط موارد المؤسسات",
    category: "tax",
    coverage: "foundation",
    plainAr: "برامج كبيرة بتربط كل أقسام الشركة (مبيعات، مخازن، حسابات) في نظام واحد.",
    actionAr: "بتشتغل على الشاشات بدل الورق: بتسجل الفاتورة، المخزون بيتحرك لوحده، والتقارير بتطلع جاهزة.",
    lessonIds: [],
    practiceStepAr: "راجع قسم «برامج المحاسبة» في المراجع عشان تعرف الفرق بين الأنظمة، وبعد التأسيس اتدرّب عمليًا على نظام واحد (Odoo مثلًا بنسخته المجانية) بتسجيل فاتورة شراء وبيع كاملة.",
    keywordsAr: ["erp", "odoo", "sap", "oracle", "برامج محاسبة", "نظام محاسبي"],
  },
  {
    id: "audit-trail-documents",
    termEn: "Audit Trail & Supporting Documents",
    termAr: "مسار المراجعة والمستندات المؤيدة",
    category: "tax",
    coverage: "covered",
    plainAr: "كل رقم في الدفاتر وراه مستند يثبته، وكل تعديل وراه أثر يبين مين عمله وإمتى.",
    actionAr: "قبل ما تسجل أي قيد بتتأكد إن المستند المؤيد موجود، وبتحتفظ بترتيب المستندات عشان المراجع يلاقي كل حاجة بسرعة.",
    lessonIds: ["lesson_1_coa_documents"],
    keywordsAr: ["مسار مراجعة", "مستندات مؤيدة", "audit trail", "دورة مستندية"],
  },
];

export const JOB_AD_TERM_BY_ID = new Map<string, JobAdTerm>(
  JOB_AD_TERMS.map((term) => [term.id, term]),
);

export const JOB_AD_TERM_COVERAGE_LABEL: Record<JobAdTermCoverage, { ar: string; en: string }> = {
  covered: { ar: "متغطي في ZeroSum", en: "Covered in ZeroSum" },
  foundation: { ar: "تمهيد + تدريب عملي بعد التأسيس", en: "Foundation + hands-on practice" },
  advanced: { ar: "سوق مصري متقدّم", en: "Advanced Egypt market" },
};
