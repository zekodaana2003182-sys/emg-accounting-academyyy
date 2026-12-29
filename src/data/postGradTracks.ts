/* ==========================================================================
   ZeroSum — Post-Graduation Career Tracks, Certifications
   Overview & 18-Question Interactive Interview Bank (Phase 7A)
   - Honest & uninflated: ZERO fabricated exam fees, pass rates, or URLs.
   - Every `relatedLessonId` references a real ID in ALL_AVAILABLE_LESSONS.
   ========================================================================== */

export type CareerTrackId =
  | "general_accounting"
  | "cost_management"
  | "audit_assurance"
  | "tax_compliance"
  | "fpa_analysis";

export interface CareerTrack {
  id: CareerTrackId;
  titleAr: string;
  titleEn: string;
  fitForAr: string;
  fitForEn: string;
  stage0to6Ar: string;
  stage0to6En: string;
  stage6to18Ar: string;
  stage6to18En: string;
  stage18to36Ar: string;
  stage18to36En: string;
  recommendedToolsAr: string[];
  suggestedCertIds: string[];
  emgBridgeTipAr: string;
  emgBridgeTipEn: string;
  relatedLessonId: string;
}

export interface CertificationItem {
  id: string;
  code: string;
  nameAr: string;
  nameEn: string;
  bestForAr: string;
  bestForEn: string;
  focusAr: string;
  focusEn: string;
  disclaimerAr: string;
  disclaimerEn: string;
  searchHintAr: string;
}

export type InterviewCategory =
  | "الأساسيات والقيود"
  | "الأصول والتسويات والمخزون"
  | "القوائم والتدفقات والتحليل"
  | "المواقف والخبرة العملية";

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  categoryEn: string;
  difficulty: "مبتدئ" | "متوسط";
  difficultyEn: "Beginner" | "Intermediate";
  questionAr: string;
  whyAskedAr: string;
  strongAnswerAr: string;
  trapToAvoidAr: string;
  relatedLessonId?: string;
}

export const CERTIFICATIONS_DISCLAIMER_AR =
  "شروط القبول، وعدد الأوراق، والرسوم، والاعتماد المحلي تختلف حسب الجهة والدولة وتتغير دوريًا — راجع الموقع الرسمي للجهة المانحة قبل التسجيل أو دفع أي رسوم.";

export const CERTIFICATIONS_DISCLAIMER_EN =
  "Eligibility rules, exam papers, fees, and local recognition vary by body and country and change periodically — always verify with the official awarding body before registering.";

export const CERTIFICATIONS_OVERVIEW: CertificationItem[] = [
  {
    id: "ifrs_dipifr",
    code: "IFRS / DipIFR",
    nameAr: "أساسيات المعايير الدولية لإعداد التقارير المالية",
    nameEn: "IFRS Foundations / DipIFR",
    bestForAr: "المحاسب المالي، والمراجع، وخريج التجارة الذي يستعد للعمل وفق معايير دولية.",
    bestForEn: "Financial accountants, auditors, and graduates preparing for IFRS reporting environments.",
    focusAr: "فهم منطق عرض القوائم، والاعتراف بالإيراد، والأصول الثابتة، والمخزون، والمخصصات.",
    focusEn: "Presentation of statements, revenue recognition, fixed assets, inventory, and provisions.",
    disclaimerAr:
      "تتعدد شهادات وشهادات الدبلوم في الـ IFRS — تحقّق من الجهة المانحة ومتطلبات الخبرة قبل التسجيل.",
    disclaimerEn:
      "Multiple IFRS certificates and diplomas exist — verify awarding body and experience prerequisites officially.",
    searchHintAr: "IFRS DipIFR syllabus eligibility official awarding body",
  },
  {
    id: "cma",
    code: "CMA",
    nameAr: "المحاسب الإداري المعتمد",
    nameEn: "Certified Management Accountant",
    bestForAr: "مسار محاسبة التكاليف، والتقارير الإدارية، والموازنات، والتحليل المالي (FP&A).",
    bestForEn: "Cost accounting, management reporting, budgeting, and FP&A tracks.",
    focusAr: "التكاليف، والموازنات، وتحليل الانحرافات، واتخاذ القرار، والتمويل المؤسسي.",
    focusEn: "Costing, budgeting, variance analysis, decision support, and corporate finance.",
    disclaimerAr:
      "تُحدَّث الرسوم وشروط الخبرة والدراسة دوريًا — راجع موقع IMA الرسمي للتحقق الحالي.",
    disclaimerEn:
      "Fees, syllabus updates, and experience requirements change — verify current terms on IMA's official site.",
    searchHintAr: "IMA CMA official handbook eligibility parts",
  },
  {
    id: "acca",
    code: "ACCA",
    nameAr: "مسار المحاسبة والمراجعة الدولية",
    nameEn: "ACCA Qualification",
    bestForAr: "الراغبين في مسار دولي شامل في المحاسبة المالية والمراجعة والضرائب والإدارة.",
    bestForEn: "Learners seeking a broad international qualification spanning reporting, audit, tax, and strategy.",
    focusAr: "التقارير المالية الدولية، والمراجعة، والحوكمة، والضرائب، والإدارة المالية.",
    focusEn: "International reporting, audit, governance, taxation, and financial management.",
    disclaimerAr:
      "تختلف الإعفاءات الأكاديمية (Exemptions) حسب الجامعة والسنة — تحقّق رسميًا قبل التخطيط.",
    disclaimerEn:
      "Academic exemptions vary by university and graduation year — confirm directly via ACCA's official portal.",
    searchHintAr: "ACCA qualification exemptions calculator official",
  },
  {
    id: "cpa_socpa_local",
    code: "CPA / SOCPA",
    nameAr: "الزمالات المهنية والمحاسبين القانونيين المحلية",
    nameEn: "CPA / SOCPA & Local Chartered Fellowships",
    bestForAr: "مسار المراجعة القانونية، واعتماد القوائم المالية، والضرائب المحلية، والقيادة المالية.",
    bestForEn: "Statutory audit, financial statement sign-off, local tax practice, and CFO paths.",
    focusAr: "المراجعة القانونية، والمعايير المحلية والدولية، والتشريعات الضريبية والتجارية الخاصة بكل دولة.",
    focusEn: "Statutory auditing, national/international standards, and jurisdiction-specific tax and commercial law.",
    disclaimerAr:
      "مثل AICPA (أمريكا)، وSOCPA/هيئة المراجعين والمحاسبين (السعودية)، وجمعيات المحاسبين والمراجعين المحلية (مصر وغيرها) — راجع الجهة الرسمية لبلدك للتحقق من الشروط الحالية.",
    disclaimerEn:
      "Includes CPA (US), SOCPA (Saudi Arabia), and local chartered accountancy societies (Egypt and MENA) — verify current eligibility directly with your jurisdiction's official body.",
    searchHintAr: "شروط التسجيل زمالة المحاسبين القانونيين SOCPA CPA الرسمية",
  },
];

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: "general_accounting",
    titleAr: "المحاسب المالي / العام",
    titleEn: "General / Financial Accountant",
    fitForAr: "يناسبك لو بتحب التنظيم، والتدقيق في تفاصيل المستندات، وتقفيل الشهر بميزانية متوازنة.",
    fitForEn: "Great fit if you enjoy structure, document accuracy, and clean month-end closes.",
    stage0to6Ar:
      "إتقان القيود اليومية، والخزينة والعُهد، والعملاء والموردين، وتسوية البنك، ومستندات الصرف والقبض.",
    stage0to6En:
      "Daily journals, cash & petty cash, AR/AP, bank reconciliations, and payment/receipt vouchers.",
    stage6to18Ar:
      "قيود التسويات (مستحق/مقدم)، والإهلاك الشهري، والمرتبات، وإعداد ميزان المراجعة بعد التسويات.",
    stage6to18En:
      "Accruals & prepayments, monthly depreciation, payroll entries, and adjusted trial balances.",
    stage18to36Ar:
      "إقفال الفترة السنوي، وإعداد القوائم المالية الكاملة، وتنسيق ملف المراجعة الخارجية (Senior).",
    stage18to36En:
      "Year-end closing, full financial statement packages, and coordinating external audit requests.",
    recommendedToolsAr: ["Excel (Pivot + XLOOKUP)", "دفترة / قيود / وافق", "Odoo Accounting"],
    suggestedCertIds: ["ifrs_dipifr", "acca"],
    emgBridgeTipAr: "ابدأ بالدرس 17 (القوائم المالية) ثم نفّذ مهام محاكي EMG Trading من 1 حتى 18.",
    emgBridgeTipEn: "Start with Lesson 17 (Financial Statements) then complete EMG Trading tasks 1–18.",
    relatedLessonId: "lesson_3_statements",
  },
  {
    id: "cost_management",
    titleAr: "محاسب التكاليف والإدارة",
    titleEn: "Cost & Management Accountant",
    fitForAr: "يناسبك لو بتحب المصانع والتجارة، وتحليل «المنتج ده كلفنا كام فعلًا؟» ومراقبة الهدر.",
    fitForEn: "Great fit if you enjoy manufacturing/trading economics, unit costing, and margin control.",
    stage0to6Ar:
      "الجرد المستمر والدوري، وبطاقات الأصناف، وطرق التسعير (FIFO / المتوسط المرجح)، ومطابقة المخازن.",
    stage0to6En:
      "Perpetual vs periodic systems, stock cards, FIFO/Weighted Average costing, and stock counts.",
    stage6to18Ar:
      "مراكز التكلفة، وتوزيع التكاليف الصناعية غير المباشرة، وحساب نقطة التعادل وهوامش كل منتج.",
    stage6to18En:
      "Cost centers, overhead allocation, break-even analysis, and product-level margins.",
    stage18to36Ar:
      "الموازنات التخطيطية، وتحليل الانحرافات (سعر/كمية/كفاءة)، وتقارير دعم تسعير الإدارة.",
    stage18to36En:
      "Budgeting, variance analysis (price/volume/efficiency), and pricing decision packs.",
    recommendedToolsAr: ["Excel المتقدم + Power Query", "Odoo / Onyx Pro", "SMACC / SAP B1"],
    suggestedCertIds: ["cma", "ifrs_dipifr"],
    emgBridgeTipAr: "راجع الدرس 13 (المخزون وCOGS) وتدرّب على التفرقة بين الجرد المستمر والدوري.",
    emgBridgeTipEn: "Review Lesson 13 (Inventory & COGS) and practice FIFO vs Weighted Average.",
    relatedLessonId: "lesson_2_inventory",
  },
  {
    id: "audit_assurance",
    titleAr: "المراجعة والتدقيق الداخلي والخارجي",
    titleEn: "Internal & External Audit",
    fitForAr: "يناسبك لو عندك حس نقدي وتحقيق، وبتحب اكتشاف الفروق والأخطاء وتقييم الرقابة الداخلية.",
    fitForEn: "Great fit if you have an investigative mindset and enjoy testing controls and spotting errors.",
    stage0to6Ar:
      "المطابقة الثلاثية (3-Way Match)، ومراجعة أثر المستندات، واكتشاف أخطاء التبويب والسهو.",
    stage0to6En:
      "3-Way Match testing, vouching source documents, and catching omission/classification errors.",
    stage6to18Ar:
      "مراجعة تسويات البنوك وأعمار الديون والجرد المفاجئ وكتابة أوراق العمل (Working Papers).",
    stage6to18En:
      "Testing bank recs, AR/AP aging, surprise counts, and documenting clean working papers.",
    stage18to36Ar:
      "تقييم مخاطر الرقابة، وفحص فصل المهام (SoD)، وإعداد تقارير ملاحظات المراجعة وتوصياتها.",
    stage18to36En:
      "Control risk assessment, Segregation of Duties checks, and issuing audit findings.",
    recommendedToolsAr: ["Excel (Data Cleaning)", "برامج ERP (Audit Trail)", "أدوات فحص العينات"],
    suggestedCertIds: ["cpa_socpa_local", "acca"],
    emgBridgeTipAr: "ابدأ بالدرس 8 (الأستاذ العام وميزان المراجعة) وجرّب مهام فحص الأخطاء في المحاكي.",
    emgBridgeTipEn: "Start with Lesson 8 (Ledgers & Trial Balance) and try the simulator error-finding tasks.",
    relatedLessonId: "lesson_2_ledgers_tb",
  },
  {
    id: "tax_compliance",
    titleAr: "محاسب الضرائب والالتزام",
    titleEn: "Tax & Compliance Accountant",
    fitForAr: "يناسبك لو بتحب القوانين واللوائح الدقيقة، والمواعيد النظامية، وتنظيم الملفات الضريبية.",
    fitForEn: "Great fit if you thrive on regulatory precision, filing calendars, and clean documentation.",
    stage0to6Ar:
      "أساسيات التفرقة بين ضريبة المدخلات والمخرجات (تدريبيًا)، وأرشفة الفواتير الإلكترونية والإيصالات.",
    stage0to6En:
      "Distinguishing input vs output tax concepts and maintaining clean e-invoice archives.",
    stage6to18Ar:
      "مطابقة إقرارات الضريبة مع الأستاذ العام (2030 / 2031)، ومراجعة نسب الخصم والضريبة القانونية من المصدر الرسمي.",
    stage6to18En:
      "Reconciling tax returns with GL balances and verifying official rates and treatments.",
    stage18to36Ar:
      "التخطيط الضريبي النظامي، وإدارة ملفات الفحص الضريبي والردود الموثّقة بالمستندات الرسمية.",
    stage18to36En:
      "Compliant tax planning, audit defense files, and documented authority responses.",
    recommendedToolsAr: ["البوابات الضريبية الرسمية لبلدك", "Excel", "دفترة / وافق / ERP"],
    suggestedCertIds: ["cpa_socpa_local", "ifrs_dipifr"],
    emgBridgeTipAr: "جرّب الدرس 2 (رياضيات الفاتورة والضريبة التدريبية) ثم قارن Tax OFF وTax ON في المحاكي.",
    emgBridgeTipEn: "Review Lesson 2 (Daily Invoice & Training Tax Math) then compare Tax OFF vs ON in the simulator.",
    relatedLessonId: "lesson_0_daily_math",
  },
  {
    id: "fpa_analysis",
    titleAr: "التحليل المالي والتخطيط (FP&A)",
    titleEn: "Financial Planning & Analysis (FP&A)",
    fitForAr: "يناسبك لو بتحب تحويل الأرقام لقصص وقرارات للإدارة، والعمل على النمذجة والتوقعات.",
    fitForEn: "Great fit if you love turning numbers into executive insights, forecasts, and models.",
    stage0to6Ar:
      "قراءة القوائم المالية الثلاث، وفصل الربح عن الكاش، وحساب نسب السيولة والربحية الأساسية.",
    stage0to6En:
      "Reading the 3 statements, separating profit from cash, and computing core ratios.",
    stage6to18Ar:
      "بناء قائمة التدفقات النقدية (الطريقة غير المباشرة)، وتحليل رأس المال العامل وتقارير الشهرية للإدارة.",
    stage6to18En:
      "Indirect cash flow modeling, working capital tracking, and monthly management packs.",
    stage18to36Ar:
      "إعداد الموازنة السنوية، والنماذج المالية (Forecasting)، وعروض دعم القرار الاستثماري والتسعير.",
    stage18to36En:
      "Annual budgeting, rolling forecasts, and executive decision support presentations.",
    recommendedToolsAr: ["Excel المتقدم + Power BI", "Oracle NetSuite / SAP", "عروض البيانات (BI)"],
    suggestedCertIds: ["cma", "ifrs_dipifr"],
    emgBridgeTipAr: "ركّز على الدرس 18 (التدفقات النقدية والنسب المالية) لفهم لغة الإدارة العليا.",
    emgBridgeTipEn: "Focus on Lesson 18 (Cash Flow & Financial Ratios) to master executive language.",
    relatedLessonId: "lesson_3_cashflow_ratios",
  },
];

export const INTERVIEW_CATEGORIES: {
  id: "all" | InterviewCategory;
  ar: string;
  en: string;
}[] = [
  { id: "all", ar: "الكل", en: "All" },
  { id: "الأساسيات والقيود", ar: "الأساسيات والقيود", en: "Foundations & JEs" },
  { id: "الأصول والتسويات والمخزون", ar: "الأصول والتسويات والمخزون", en: "Assets, Accruals & Inv" },
  { id: "القوائم والتدفقات والتحليل", ar: "القوائم والتدفقات والتحليل", en: "Statements & Analysis" },
  { id: "المواقف والخبرة العملية", ar: "المواقف والخبرة العملية", en: "Situational" },
];

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  /* -------------------- Basics & Journal Entries (6) -------------------- */
  {
    id: "iq_01",
    category: "الأساسيات والقيود",
    categoryEn: "Foundations & JEs",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "إيه الفرق بين الربح المحاسبي والتدفق النقدي (الكاش)؟",
    whyAskedAr:
      "علشان يتأكد إنك فاهم إن الشركة ممكن تكون بتكسب على الورق ومع ذلك معندهاش سيولة تدفع مرتبات.",
    strongAnswerAr:
      "الربح بيُحسب على مبدأ الاستحقاق (الإيرادات المكتسبة ناقص المصروفات المستحقة عن الفترة). أما الكاش فهو الفلوس اللي دخلت وطلعت فعليًا. مثال سريع: بيع آجل بـ 10,000.00 يزود الربح فورًا، لكن الكاش لسه 0.00 لحد ما العميل يدفع؛ وكمان الإهلاك ينقص الربح بدون ما يطلع كاش.",
    trapToAvoidAr: "إنك تقول «الربح هو الفلوس اللي باقية في الخزنة آخر الشهر».",
    relatedLessonId: "lesson_0_profit_cash",
  },
  {
    id: "iq_02",
    category: "الأساسيات والقيود",
    categoryEn: "Foundations & JEs",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "اشرح المعادلة المحاسبية وليه لازم تفضل متوازنة في كل لحظة؟",
    whyAskedAr: "اختبار الفهم الأساسي للنظام المزدوج قبل الدخول في أي تفاصيل.",
    strongAnswerAr:
      "الأصول = الخصوم + حقوق الملكية. معناها إن كل مورد بتملكه الشركة (أصل) له مصدر تمويل (إما دين على الغير أو حق للمالك). ولأن كل قيد بيأثر على طرفين أو أكتر بنفس القيمة، التوازن بيستمر تلقائيًا بفرق 0.00.",
    trapToAvoidAr: "حفظ الصيغة بدون ربط الإيرادات والمصروفات بأثرها على حقوق الملكية.",
    relatedLessonId: "lesson_1_equation",
  },
  {
    id: "iq_03",
    category: "الأساسيات والقيود",
    categoryEn: "Foundations & JEs",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "يعني إيه حساب عكسي (Contra Account)؟ اديني مثالين.",
    whyAskedAr:
      "لأن الحسابات العكسية بيلخبط فيها معظم الخريجين في جانب المدين والدائن ومكانها في القوائم.",
    strongAnswerAr:
      "حساب رصيده الطبيعي عكس فئته الأم وبيُطرح من حسابه المرتبط لإظهار الصافي الحقيقي. أمثلة: مجمع الإهلاك (1060) ضمن الأصول لكنه دائن ويُطرح من الأصول الثابتة لإظهار NBV، ومردودات المبيعات (4020) ضمن الإيرادات لكنها مدينة وتُطرح للوصول لصافي المبيعات.",
    trapToAvoidAr: "معاملة مجمع الإهلاك كالتزام/خصم في قائمة المركز المالي.",
    relatedLessonId: "lesson_1_debit_credit",
  },
  {
    id: "iq_04",
    category: "الأساسيات والقيود",
    categoryEn: "Foundations & JEs",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "اكتشفت قيد اترحّل غلط بعد ما اعتمدته — هتصلّحه إزاي؟",
    whyAskedAr: "بيختبر وعيك بالرقابة الداخلية وأثر المراجعة (Audit Trail).",
    strongAnswerAr:
      "ممنوع أحذف أو أعدّل قيد مرحّل. بأعمل قيد تصحيحي (Correcting Entry): أعكس أثر القيد الخاطئ بنفس المبلغ والطرفين مقلوبين مع الإشارة لرقم القيد الأصلي، وبعدين أسجّل القيد الصحيح في مذكرة معتمدة. (القيد العكسي Reversing Entry مصطلح مختلف: بيلغي قيود تسوية آخر الفترة في أول الفترة الجديدة.)",
    trapToAvoidAr: "إنك تقول «بمسحه وأكتبه تاني»، أو تسجل القيد الصحيح فوق الغلط فيتكرر الأثر!",
    relatedLessonId: "lesson_2_journal_entries",
  },
  {
    id: "iq_05",
    category: "الأساسيات والقيود",
    categoryEn: "Foundations & JEs",
    difficulty: "متوسط",
    difficultyEn: "Intermediate",
    questionAr: "ميزان المراجعة طالع متوازن بفرق 0.00 — هل ده يضمن إن الدفاتر سليمة 100%؟",
    whyAskedAr: "علشان يشوف هل فاهم حدود ميزان المراجعة كأداة فحص حسابية فقط.",
    strongAnswerAr:
      "لأ؛ التوازن يثبت إن مجموع المدين = مجموع الدائن فقط، لكن لا يكشف أخطاء زي: السهو/الحذف الكامل لفاتورة، أو خطأ التبويب (تسجيل مصروف صيانة كأصل ثابت)، أو تكرار قيد كامل مرتين، أو الأخطاء المتكافئة.",
    trapToAvoidAr: "القول إن تساوي طرفي الميزان يعني عدم وجود أي خطأ في القوائم المالية.",
    relatedLessonId: "lesson_2_ledgers_tb",
  },
  {
    id: "iq_06",
    category: "الأساسيات والقيود",
    categoryEn: "Foundations & JEs",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "يعني إيه المطابقة الثلاثية (3-Way Match) قبل صرف فاتورة مورد؟",
    whyAskedAr: "من أكتر إجراءات الرقابة العملية المطلوبة في وظائف AP والمراجعة.",
    strongAnswerAr:
      "قبل ما أدفع للمورد بطابق 3 مستندات: (1) أمر الشراء (PO) بالأسعار المتفق عليها، (2) إذن الاستلام المخزني (GRN) بالكمية اللي دخلت فعليًا، (3) فاتورة المورد النهائية. لو في فرق كمية أو سعر بنوقف الصرف ونفتح مطالبة.",
    trapToAvoidAr: "الاكتفاء بفاتورة المورد وحدها كسبب لصرف الشيك أو التحويل البنكي.",
    relatedLessonId: "lesson_1_coa_documents",
  },

  /* ---------------- Assets, Accruals & Inventory (5) ---------------- */
  {
    id: "iq_07",
    category: "الأصول والتسويات والمخزون",
    categoryEn: "Assets, Accruals & Inv",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "إيه الفرق بين الجرد المستمر والجرد الدوري؟",
    whyAskedAr: "سؤال أساسي في أي شركة تجارية أو صناعية عندهم مخزن.",
    strongAnswerAr:
      "في الجرد المستمر بنحدّث حساب المخزون وتكلفة البضاعة المباعة (COGS) مع كل عملية بيع وشراء فورًا (قيدان عند كل بيع). أما الجرد الدوري فبنحسب التكلفة آخر المدة بالمعادلة: أول المدة + صافي المشتريات − مخزون آخر المدة بعد العد الفعلي.",
    trapToAvoidAr: "نسيان قيد التكلفة والمخزون عند البيع في نظام الجرد المستمر.",
    relatedLessonId: "lesson_2_inventory",
  },
  {
    id: "iq_08",
    category: "الأصول والتسويات والمخزون",
    categoryEn: "Assets, Accruals & Inv",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "لو فاتورة كهرباء يناير جت في فبراير ومادفعناهاش في يناير، تعمل إيه؟",
    whyAskedAr: "اختبار تطبيق مبدأ الاستحقاق ومنع ازدواج المصروف عند السداد.",
    strongAnswerAr:
      "في 31 يناير نعمل قيد استحقاق: Dr مصروف كهرباء (5040) / Cr مصروفات مستحقة (2020) عشان يناير يشيل مصروفه. ولما ندفع في فبراير نعمل: Dr 2020 / Cr البنك (1020) لتقفيل الالتزام بدون ما نحسب المصروف مرتين.",
    trapToAvoidAr: "تجاهل قيد يناير أو تكرار تحميل حساب المصروف 5040 عند السداد في فبراير.",
    relatedLessonId: "lesson_2_adjustments",
  },
  {
    id: "iq_09",
    category: "الأصول والتسويات والمخزون",
    categoryEn: "Assets, Accruals & Inv",
    difficulty: "متوسط",
    difficultyEn: "Intermediate",
    questionAr: "دفعت إيجار سنة كاملة مقدمًا — تسجّله مصروف في يناير؟",
    whyAskedAr: "لقياس قدرتك على التفرقة بين المصروف المقدم (أصل) والمصروف الشهري.",
    strongAnswerAr:
      "لأ؛ المبلغ يُسجل كأصل متداول «مصروف إيجار مقدم» (في دليل حسابات موسّع)، وفي نهاية كل شهر نحوّل نصيب الشهر فقط (المبلغ ÷ 12) إلى مصروف الإيجار (5030) مقابل تخفيض الأصل المقدم.",
    trapToAvoidAr: "تحميل إيجار السنة كلها على شهر يناير وتضخيم خسارة أو خفض ربح الشهر.",
    relatedLessonId: "lesson_2_adjustments",
  },
  {
    id: "iq_10",
    category: "الأصول والتسويات والمخزون",
    categoryEn: "Assets, Accruals & Inv",
    difficulty: "متوسط",
    difficultyEn: "Intermediate",
    questionAr: "إزاي بتحسب قسط الإهلاك بالقسط الثابت وبتتعامل إزاي عند بيع أصل مستعمل؟",
    whyAskedAr: "يجمع بين فهم الأصل الثابت، والقيمة التخريدية، ونتيجة الاستبعاد.",
    strongAnswerAr:
      "الإهلاك السنوي = (التكلفة − القيمة التخريدية) ÷ العمر الإنتاجي. عند بيع الأصل نقفل تكلفته دائن (1050) ومجمّع إهلاكه مدين (1060)، ونقارن سعر البيع بصافي القيمة الدفترية (NBV) لإثبات ربح أو خسارة استبعاد — مش في إيرادات المبيعات 4010.",
    trapToAvoidAr: "تسجيل ثمن بيع طابعة أو سيارة مستعملة داخل إيراد المبيعات الأساسي 4010.",
    relatedLessonId: "lesson_2_depreciation",
  },
  {
    id: "iq_11",
    category: "الأصول والتسويات والمخزون",
    categoryEn: "Assets, Accruals & Inv",
    difficulty: "متوسط",
    difficultyEn: "Intermediate",
    questionAr: "ليه رصيد البنك في دفاترنا ممكن يختلف عن كشف حساب البنك؟",
    whyAskedAr: "أشهر سؤال عملي في وظيفة المحاسب العام ومحلل الخزينة.",
    strongAnswerAr:
      "بسبب فروق توقيت أو بنود لم تظهر في أحد الطرفين: شيكات صادرة لم تُصرف بعد أو إيداعات بالطريق (تعدّل جانب كشف البنك)، ومصاريف بنكية أو فوائد أو تحصيلات مباشرة لم تُسجل بعد (تعدّل جانب الدفاتر بقيود تسوية). ولاحظ منظور البنك عكس دفاترنا.",
    trapToAvoidAr: "تعديل رصيد الدفاتر بالـ Outstanding Checks أو عكس مدين/دائن كشف البنك.",
    relatedLessonId: "lesson_2_bank_rec",
  },

  /* ---------------- Statements, Cash Flow & Analysis (4) ---------------- */
  {
    id: "iq_12",
    category: "القوائم والتدفقات والتحليل",
    categoryEn: "Statements & Analysis",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "إيه الترتيب الصحيح لإعداد القوائم المالية؟ وإزاي بتتربط ببعض؟",
    whyAskedAr: "يتأكد إنك شايف الصورة الكاملة للدورة المحاسبية مش قيود منفصلة.",
    strongAnswerAr:
      "أولًا قائمة الدخل لتحديد صافي الربح أو الخسارة ← ثانيًا قائمة التغير في حقوق الملكية (يرحّل إليها الصافي في 3020) ← ثالثًا قائمة المركز المالي (تتوازن الأصول = الخصوم + الحقوق) ← رابعًا قائمة التدفقات النقدية اللي بتفسر حركة النقدية.",
    trapToAvoidAr: "إعداد المركز المالي قبل استخراج صافي النتيجة من قائمة الدخل.",
    relatedLessonId: "lesson_3_statements",
  },
  {
    id: "iq_13",
    category: "القوائم والتدفقات والتحليل",
    categoryEn: "Statements & Analysis",
    difficulty: "متوسط",
    difficultyEn: "Intermediate",
    questionAr: "ليه بنضيف الإهلاك تاني على صافي الربح في قائمة التدفقات النقدية (الطريقة غير المباشرة)؟",
    whyAskedAr: "سؤال كلاسيكي بيفصل بين اللي حافظ واللي فاهم التدفقات.",
    strongAnswerAr:
      "لأن الإهلاك مصروف غير نقدي؛ اتخصم فعلًا عشان نوصل لصافي الربح لكن ما خرجش بسببه ولا جنيه من الخزينة أو البنك. عشان نحول الربح لكاش تشغيلي، لازم نرجّع أثره بإضافته (+).",
    trapToAvoidAr: "القول إن الإهلاك بيدخل كاش للشركة — هو فقط يعكس أثر خصمه الدفتري السابق.",
    relatedLessonId: "lesson_3_cashflow_ratios",
  },
  {
    id: "iq_14",
    category: "القوائم والتدفقات والتحليل",
    categoryEn: "Statements & Analysis",
    difficulty: "متوسط",
    difficultyEn: "Intermediate",
    questionAr: "لو رصيد العملاء (AR) زاد من أول الشهر لآخره، أثره إيه على التدفق النقدي التشغيلي؟",
    whyAskedAr: "اختبار منطق رأس المال العامل في التدفقات النقدية.",
    strongAnswerAr:
      "أثره سالب (−)؛ لأن زيادة العملاء معناها إننا بعنا بالآجل وإيرادنا زاد في قائمة الدخل لكن الفلوس لسه بره متحجزتش كاش عندنا. والعكس لو المخزون قل أو الموردين زادوا، فأثرهم موجب (+) على الكاش.",
    trapToAvoidAr: "التفكير إن زيادة العملاء يعني فلوس داخلة فالأثر موجب.",
    relatedLessonId: "lesson_3_cashflow_ratios",
  },
  {
    id: "iq_15",
    category: "القوائم والتدفقات والتحليل",
    categoryEn: "Statements & Analysis",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "إيه الفرق بين مجمل الربح وصافي الربح؟ وإزاي بتقرأ نسبة السيولة الجارية؟",
    whyAskedAr: "سؤال تحليلي سريع يبيّن قدرتك على الحديث بلغة المديرين.",
    strongAnswerAr:
      "مجمل الربح = صافي المبيعات − تكلفة البضاعة المباعة (يوضح كفاءة التسعير والشراء). صافي الربح = مجمل الربح − المصروفات التشغيلية والإدارية والتمويلية. أما السيولة الجارية = الأصول المتداولة ÷ الخصوم المتداولة (مثل 2.00x: كل 1.00 التزام قريب يقابله 2.00 أصل متداول).",
    trapToAvoidAr: "الخلط بين هامش مجمل الربح وهامش صافي الربح أو قلب بسط ومقام السيولة الجارية.",
    relatedLessonId: "lesson_3_cashflow_ratios",
  },

  /* ------------------- Situational & Practical (3) ------------------- */
  {
    id: "iq_16",
    category: "المواقف والخبرة العملية",
    categoryEn: "Situational",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "المدير جابلك إيصال بدون تاريخ أو توقيع أو تفاصيل وقالك «سجّله واصرفه فورًا» — هتعمل إيه؟",
    whyAskedAr: "يقيس شخصيتك المهنية، وثباتك أمام الضغط، واحترامك للرقابة.",
    strongAnswerAr:
      "بأحافظ على أدب واحترام وهدوء، وأوضّح إن تسجيل المصروف بدون مستند مكتمل يضعف موقف الشركة في المراجعة والضرائب. بأقترح استكمال البيانات أو اعتماد مذكرة استثنائية موقّعة من صاحب الصلاحية قبل الصرف، وبأثبت ده في أرشيف المستندات.",
    trapToAvoidAr: "إما الصدام الحاد، أو التساهل التام وصرف فلوس بدون أي توثيق.",
    relatedLessonId: "lesson_1_coa_documents",
  },
  {
    id: "iq_17",
    category: "المواقف والخبرة العملية",
    categoryEn: "Situational",
    difficulty: "متوسط",
    difficultyEn: "Intermediate",
    questionAr: "عندك 5 مهام تقفيل شهرية متأخرة وميعاد التسليم النهارده — بترتّب أولوياتك إزاي؟",
    whyAskedAr: "بيختبر مهارة إدارة وقت إقفال الشهر والتواصل المهني.",
    strongAnswerAr:
      "بأبدأ بالبنود المؤثرة على صحة الرصيد الأساسي (البنك والخزينة، ثم التسويات والإهلاك، ثم مطابقة العملاء والموردين والمخزون). بأحدد إيه اللي لازم يتقفل دلوقتي وإيه اللي ممكن ياخد تعليق/توضيح مؤقت، وبأبلغ المدير مبكرًا بالتقدم أو أي عائق بدون مفاجآت آخر اليوم.",
    trapToAvoidAr: "العمل بعشوائية والسكوت لحد ما يفوت الموعد بدون إبلاغ المدير.",
    relatedLessonId: "lesson_3_closing",
  },
  {
    id: "iq_18",
    category: "المواقف والخبرة العملية",
    categoryEn: "Situational",
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    questionAr: "إنت حديث التخرج ولسه معندكش خبرة على برنامج ERP الشركة — هتتأقلم إزاي؟",
    whyAskedAr: "بيشوف طريقة تفكيرك وسرعة تعلّمك وعدم رهبتك من الأنظمة الجديدة.",
    strongAnswerAr:
      "الأساس المحاسبي هو نفسه في كل البرامج: القيود، والأستاذ العام، ومطابقة العملاء والموردين والبنك. هتعرّف على دليل الحسابات وسياسة الشركة أول أسبوع، وأراجع قيود الشهور السابقة عشان أفهم الربط التلقائي، وأمارس عمليًا مع فريق الحسابات — وأثناء بحثي أتدربت بالفعل على Excel ومحاكي دورة محاسبية كاملة.",
    trapToAvoidAr: "قول «أصل مفيش خبرة» بنبرة سلبية أو الادعاء بإتقان برنامج ما اشتغلتش عليه.",
    relatedLessonId: "lesson_2_ar_ap",
  },
];
