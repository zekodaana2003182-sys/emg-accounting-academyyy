/* ==========================================================================
   ZeroSum — Arab-World Accounting Software Guide (Phase 7A)
   Neutral, educational, non-sponsored overview of 10 key accounting & ERP
   tools commonly used in Egypt and the Arab world.
   Zero external URLs, zero invented prices, zero unverified compliance claims.
   ========================================================================== */

export type SoftwareCategory =
  | "spreadsheet"
  | "cloud_sme"
  | "erp_mid"
  | "erp_enterprise";

export type SoftwareDifficulty = "مبتدئ" | "متوسط" | "متقدم";

export interface AccountingSoftwareItem {
  id: string;
  nameAr: string;
  nameEn: string;
  category: SoftwareCategory;
  bestForAr: string;
  bestForEn: string;
  arabContextNoteAr: string;
  arabContextNoteEn: string;
  coreModulesAr: string[];
  coreModulesEn: string[];
  mustLearnSkillsAr: string[];
  mustLearnSkillsEn: string[];
  difficulty: SoftwareDifficulty;
  difficultyEn: "Beginner" | "Intermediate" | "Advanced";
  searchHintAr: string;
}

export const SOFTWARE_DISCLAIMER_AR =
  "الأسعار والباقات ودعم الفوترة الإلكترونية يختلف حسب الدولة والإصدار — تحقّق دائمًا من الموقع الرسمي قبل الشراء أو الاعتماد القانوني.";

export const SOFTWARE_DISCLAIMER_EN =
  "Pricing, editions, and local e-invoicing support vary by country and release — always verify official vendor sources before subscribing or relying on legal compliance.";

export const SOFTWARE_CATEGORIES: {
  id: "all" | SoftwareCategory;
  ar: string;
  en: string;
}[] = [
  { id: "all", ar: "الكل", en: "All" },
  { id: "spreadsheet", ar: "جداول البيانات", en: "Spreadsheets" },
  { id: "cloud_sme", ar: "سحابي للصغيرة", en: "Cloud SME" },
  { id: "erp_mid", ar: "ERP للمتوسطة", en: "Mid-Size ERP" },
  { id: "erp_enterprise", ar: "مؤسسات كبرى", en: "Enterprise" },
];

export const ACCOUNTING_SOFTWARE_GUIDE: AccountingSoftwareItem[] = [
  {
    id: "excel_sheets",
    nameAr: "Microsoft Excel / Google Sheets",
    nameEn: "Microsoft Excel / Google Sheets",
    category: "spreadsheet",
    bestForAr: "مهارة تأسيسية إجبارية لكل محاسب — من المكاتب الصغيرة حتى المؤسسات الكبرى.",
    bestForEn: "Mandatory foundational skill for every accountant — from small offices to enterprises.",
    arabContextNoteAr:
      "يظل الأداة اليومية الأكثر استخدامًا في مصر والعالم العربي للمطابقات، وجداول الإهلاك، والتسويات، ومراجعة البيانات المصدّرة من برامج الـ ERP.",
    arabContextNoteEn:
      "Remains the most widely used daily tool across Egypt and the Arab world for reconciliations, depreciation schedules, adjustments, and reviewing ERP exports.",
    coreModulesAr: [
      "ميزان المراجعة والتقارير التحليلية",
      "جداول الإهلاك والمقدمات والمستحقات",
      "مذكرة تسوية البنك وأعمار الديون",
      "لوحات المتابعة السريعة (Dashboards)",
    ],
    coreModulesEn: [
      "Trial balance & analytical schedules",
      "Depreciation, prepaid & accrual schedules",
      "Bank reconciliation & aging reports",
      "Quick KPI dashboards",
    ],
    mustLearnSkillsAr: [
      "XLOOKUP / INDEX-MATCH و SUMIFS",
      "الجداول المحورية (Pivot Tables)",
      "التحقق من صحة البيانات (Data Validation)",
      "تنظيف البيانات وفصل الأعمدة والأخطاء",
    ],
    mustLearnSkillsEn: [
      "XLOOKUP / INDEX-MATCH & SUMIFS",
      "Pivot Tables",
      "Data Validation & structured tables",
      "Data cleaning & audit checks",
    ],
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    searchHintAr: "دورة Excel للمحاسبين Pivot Tables XLOOKUP تسوية البنك",
  },
  {
    id: "daftra",
    nameAr: "دفترة (Daftra)",
    nameEn: "Daftra",
    category: "cloud_sme",
    bestForAr: "الشركات الصغيرة والمتوسطة في قطاع التجارة والخدمات ونقاط البيع (POS).",
    bestForEn: "Small and mid-size trading, services, and retail POS businesses.",
    arabContextNoteAr:
      "مصمم بواجهة عربية سهلة وانتشار واسع في مصر والسعودية وعدد من الأسواق العربية — تحقّق من تفاصيل الربط الضريبي والفوترة لكل دولة من المصدر الرسمي.",
    arabContextNoteEn:
      "Arabic-first cloud platform widely used in Egypt, Saudi Arabia, and regional markets — verify country-specific tax and e-invoicing details with the vendor.",
    coreModulesAr: [
      "الفواتير والمبيعات ونقاط البيع",
      "العملاء والموردون والمدفوعات",
      "المخزون والمستودعات",
      "القيود اليومية والأستاذ العام",
      "إدارة الموظفين والمصروفات",
    ],
    coreModulesEn: [
      "Invoicing, sales & POS",
      "AR / AP & payments",
      "Inventory & warehouses",
      "Journal entries & General Ledger",
      "Expenses & HR basics",
    ],
    mustLearnSkillsAr: [
      "إعداد دليل الحسابات وربطه بالمبيعات والمشتريات",
      "إصدار الفواتير والمرتجعات والإشعارات الدائنة",
      "مطابقة الخزينة والبنك وأرصدة العملاء",
      "استخراج ميزان المراجعة وقائمة الدخل",
    ],
    mustLearnSkillsEn: [
      "Setting up Chart of Accounts mapping",
      "Issuing invoices, returns & credit notes",
      "Cash, bank & customer balance matching",
      "Generating Trial Balance & Income Statement",
    ],
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    searchHintAr: "شرح برنامج دفترة المحاسبة دليل الحسابات القيود اليومية",
  },
  {
    id: "qoyod",
    nameAr: "قيود (Qoyod)",
    nameEn: "Qoyod",
    category: "cloud_sme",
    bestForAr: "رواد الأعمال والشركات الصغيرة والمتوسطة التي تفضّل محاسبة سحابية عربية واضحة.",
    bestForEn: "Founders and SMEs preferring a straightforward Arabic cloud accounting workflow.",
    arabContextNoteAr:
      "معروف في السوق الخليجي والمصري بسهولة تبني المحاسبة السحابية اليومية باللغة العربية؛ راجع الإعدادات الضريبية المعتمدة لكل بلد مع الشركة الرسمية.",
    arabContextNoteEn:
      "Known in Gulf and Egyptian SME markets for approachable Arabic cloud bookkeeping; confirm country-specific tax settings via official documentation.",
    coreModulesAr: [
      "دليل الحسابات والقيود اليدوية",
      "فواتير المبيعات وعروض الأسعار",
      "المشتريات والموردون والمصروفات",
      "المخزون ومتابعة الأصناف",
      "التقارير المالية الأساسية",
    ],
    coreModulesEn: [
      "Chart of Accounts & manual journals",
      "Sales invoices & quotations",
      "Purchases, vendors & expenses",
      "Inventory & product tracking",
      "Core financial reports",
    ],
    mustLearnSkillsAr: [
      "إدخال الأرصدة الافتتاحية بشكل متوازن",
      "تسجيل المشتريات والمبيعات الآجلة وسدادها",
      "تسوية المصروفات والإهلاك الشهري يدويًا",
      "مراجعة ميزان المراجعة والتدفقات الأساسية",
    ],
    mustLearnSkillsEn: [
      "Posting balanced opening balances",
      "Recording credit sales/purchases & settlements",
      "Booking monthly adjustments & depreciation",
      "Reviewing Trial Balance & core reports",
    ],
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    searchHintAr: "شرح برنامج قيود المحاسبي الأرصدة الافتتاحية والتقارير",
  },
  {
    id: "wafeq",
    nameAr: "وافق (Wafeq)",
    nameEn: "Wafeq",
    category: "cloud_sme",
    bestForAr: "الشركات الصغيرة والمتوسطة ومكاتب المحاسبة التي تدير عدة عملاء سحابيًا.",
    bestForEn: "SMEs and accounting firms managing multiple clients in the cloud.",
    arabContextNoteAr:
      "واجهة ثنائية اللغة (عربي/إنجليزي) موجّهة للشركات الناشئة والمتوسطة في منطقة الشرق الأوسط — تحقّق دائمًا من نطاق الدعم والباقات الحالية رسميًا.",
    arabContextNoteEn:
      "Bilingual AR/EN cloud platform built for MENA SMEs — always verify current country support and plans on official vendor pages.",
    coreModulesAr: [
      "المبيعات والفواتير والمصروفات",
      "الحسابات البنكية ومطابقة الكشوف",
      "القيود اليومية ومراكز التكلفة",
      "الأصول الثابتة والإهلاك",
      "القوائم المالية والتقارير",
    ],
    coreModulesEn: [
      "Sales, invoicing & expenses",
      "Bank accounts & statement matching",
      "Journal entries & cost centers",
      "Fixed assets & depreciation",
      "Financial statements & reports",
    ],
    mustLearnSkillsAr: [
      "ربط وتصنيف حركات كشف البنك والمطابقة",
      "استخدام مراكز التكلفة لتتبع المشاريع أو الفروع",
      "مراجعة القيود الضريبية والتسويات",
      "إغلاق الفترة ومراجعة القوائم النهائية",
    ],
    mustLearnSkillsEn: [
      "Categorizing bank feeds & reconciliations",
      "Using cost centers for branches/projects",
      "Reviewing tax codes & adjusting entries",
      "Closing periods & reviewing final statements",
    ],
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    searchHintAr: "شرح برنامج وافق المحاسبي تسوية البنك مراكز التكلفة",
  },
  {
    id: "quickbooks_online",
    nameAr: "QuickBooks Online",
    nameEn: "QuickBooks Online",
    category: "cloud_sme",
    bestForAr: "الشركات الصغيرة والعمل الحر (Freelance) والعملاء الدوليين باللغة الإنجليزية.",
    bestForEn: "Small businesses, freelancers, and international remote bookkeeping clients.",
    arabContextNoteAr:
      "منتشر بشدة في وظائف المحاسبة عن بُعد (Remote) والشركات المرتبطة بأسواق خارجية؛ يعتمد على المصطلحات الإنجليزية ومعرفة التفرقة عن إصدار Desktop.",
    arabContextNoteEn:
      "Highly sought after in remote bookkeeping and internationally connected firms; emphasizes English terminology and cloud vs. Desktop awareness.",
    coreModulesAr: [
      "العملاء والفواتير (AR)",
      "الموردون والفواتير الواردة (AP)",
      "مطابقة البنك (Bank Feeds)",
      "المشروعات والأقسام (Classes)",
      "التقارير المالية (P&L / Balance Sheet)",
    ],
    coreModulesEn: [
      "Customers & Invoicing (AR)",
      "Vendors & Bills (AP)",
      "Bank Feeds & Reconciliation",
      "Classes / Projects tracking",
      "P&L & Balance Sheet reporting",
    ],
    mustLearnSkillsAr: [
      "إتقان المصطلحات المحاسبية الإنجليزية (AR, AP, COGS)",
      "تنفيذ Bank Reconciliation ومراجعة الفروق",
      "إدارة Chart of Accounts وتصنيف المصروفات",
      "إعداد قيود التسوية ومراجعة Undeposited Funds",
    ],
    mustLearnSkillsEn: [
      "English accounting terms (AR, AP, COGS)",
      "Bank reconciliation & clearing differences",
      "Chart of Accounts hygiene & categorization",
      "Adjusting entries & Undeposited Funds flow",
    ],
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    searchHintAr: "QuickBooks Online bookkeeping bank reconciliation tutorial",
  },
  {
    id: "zoho_books",
    nameAr: "Zoho Books",
    nameEn: "Zoho Books",
    category: "cloud_sme",
    bestForAr: "الشركات الصغيرة والمتوسطة وفرق التجارة والخدمات التي تستخدم منظومة Zoho.",
    bestForEn: "SMEs and service/trading teams already using the Zoho ecosystem.",
    arabContextNoteAr:
      "واجهة مرنة تدعم العربية والإنجليزية وتكاملات عملية مع CRM والمخزون؛ راجع خطط الدول وإعدادات الضرائب المحلية من الموقع الرسمي.",
    arabContextNoteEn:
      "Flexible AR/EN interface with tight CRM and inventory integration; confirm regional editions and tax setup directly with the vendor.",
    coreModulesAr: [
      "عروض الأسعار والفواتير والعملاء",
      "المشتريات وأوامر الشراء (PO)",
      "المخزون وتتبع الأصناف",
      "الحسابات البنكية والمطابقة",
      "الأتمتة والتقارير المالية",
    ],
    coreModulesEn: [
      "Quotes, invoices & receivables",
      "Purchase orders & bills",
      "Inventory item tracking",
      "Banking & reconciliation",
      "Workflow automation & financial reports",
    ],
    mustLearnSkillsAr: [
      "ربط دورة المشتريات (PO → Bill → Payment)",
      "تتبع المخزون وتكلفة البضاعة المباعة",
      "إنشاء قواعد تصنيف تلقائية لحركات البنك",
      "استخراج أعمار الديون وتقارير الضرائب التدريبية",
    ],
    mustLearnSkillsEn: [
      "Purchase cycle (PO → Bill → Payment)",
      "Inventory & COGS tracking",
      "Automated bank categorization rules",
      "Aging summaries & tax overview reports",
    ],
    difficulty: "مبتدئ",
    difficultyEn: "Beginner",
    searchHintAr: "Zoho Books accounting setup AR AP inventory tutorial",
  },
  {
    id: "odoo_accounting",
    nameAr: "Odoo Accounting",
    nameEn: "Odoo Accounting",
    category: "erp_mid",
    bestForAr: "الشركات الصغيرة والمتوسطة والمتنامية التي تحتاج ERP مرن يجمع المخزون والمبيعات والمحاسبة.",
    bestForEn: "Growing SMEs and mid-size firms wanting modular ERP across sales, inventory, and finance.",
    arabContextNoteAr:
      "يحظى بطلب مرتفع جدًا في مصر والخليج بسبب مرونة تخصيصه وواجهة عربية متطورة؛ تختلف المزايا المتاحة بين إصداري Community وEnterprise حسب التنفيذ.",
    arabContextNoteEn:
      "In high demand across Egypt and the Gulf due to modularity and Arabic support; available features differ between editions and implementations.",
    coreModulesAr: [
      "الأستاذ العام واليوميات المتعددة",
      "المبيعات والعملاء والموردون",
      "التكامل اللحظي مع المخزون والتصنيع",
      "الأصول الثابتة والإهلاك والموازنات",
      "الحسابات التحليلية (مراكز التكلفة)",
    ],
    coreModulesEn: [
      "General Ledger & multi-journals",
      "Sales, AR & AP",
      "Real-time inventory & manufacturing link",
      "Fixed assets, depreciation & budgets",
      "Analytic accounting (cost centers)",
    ],
    mustLearnSkillsAr: [
      "فهم اليوميات (Journals) وربط الحسابات الوسيطة",
      "مراجعة قيود المخزون التلقائية (Automated Valuation)",
      "تسوية البنك والمطابقة بين الفواتير والدفعات",
      "استخدام Analytic Accounts لتحليل الربحية",
    ],
    mustLearnSkillsEn: [
      "Journals & interim clearing account flow",
      "Automated inventory valuation entries",
      "Bank & invoice-payment reconciliation",
      "Analytic accounts for profitability analysis",
    ],
    difficulty: "متوسط",
    difficultyEn: "Intermediate",
    searchHintAr: "شرح Odoo Accounting المحاسبة والمخزون والقيود التلقائية",
  },
  {
    id: "smacc",
    nameAr: "SMACC / سماك",
    nameEn: "SMACC ERP",
    category: "erp_mid",
    bestForAr: "الشركات التجارية والصناعية والمقاولات المتوسطة في منطقة الخليج والشرق الأوسط.",
    bestForEn: "Mid-size trading, contracting, and commercial companies across the Gulf and MENA.",
    arabContextNoteAr:
      "أحد الأنظمة العربية المعروفة في السوق الخليجي والمنطقة منذ سنوات؛ تعلّم منطقه المحاسبي يسهّل التأقلم مع أنظمة ERP الإقليمية المشابهة.",
    arabContextNoteEn:
      "A well-known regional Arabic ERP across Gulf markets; learning its workflow helps adapt quickly to similar regional ERP platforms.",
    coreModulesAr: [
      "الحسابات العامة ومراكز التكلفة",
      "المستودعات والمخزون والتوريد",
      "المبيعات والمشتريات والذمم",
      "الأصول الثابتة والصيانة",
      "شؤون الموظفين والرواتب (اختياري)",
    ],
    coreModulesEn: [
      "General Ledger & cost centers",
      "Warehouses & procurement",
      "Sales, purchases & AR/AP",
      "Fixed assets management",
      "Payroll & HR (optional module)",
    ],
    mustLearnSkillsAr: [
      "بناء هيكل مراكز التكلفة وتخصيص المصروفات",
      "ضبط الدورة المستندية للمشتريات والمستودعات",
      "مراجعة الأرصدة الافتتاحية ومطابقة العملاء",
      "متابعة سندات القبض والصرف وإقفال الفترات",
    ],
    mustLearnSkillsEn: [
      "Cost center structure & expense allocation",
      "Procurement & warehouse document cycle",
      "Opening balances & AR/AP matching",
      "Receipt/payment vouchers & period close",
    ],
    difficulty: "متوسط",
    difficultyEn: "Intermediate",
    searchHintAr: "شرح نظام سماك المحاسبي SMACC مراكز التكلفة والمخازن",
  },
  {
    id: "onyx_pro",
    nameAr: "Onyx Pro / أونكس برو (اليمن سوفت)",
    nameEn: "Onyx Pro ERP (YemenSoft)",
    category: "erp_mid",
    bestForAr: "الشركات المتوسطة والكبيرة التجارية والصناعية والخدمية ذات الفروع المتعددة.",
    bestForEn: "Multi-branch mid-to-large trading, industrial, and service organizations.",
    arabContextNoteAr:
      "منتشر بقوة في عدة أسواق عربية (مثل اليمن والسعودية ومصر وقطاعات التجارة والموزعين)؛ يُطلب كثيرًا في وظائف المحاسبة المالية والمستودعات.",
    arabContextNoteEn:
      "Broadly used across several Arab markets (including Yemen, Saudi Arabia, and Egypt) in trading and distribution; commonly listed in regional job posts.",
    coreModulesAr: [
      "إدارة الحسابات والأستاذ العام",
      "العملاء والموردون والاعتمادات",
      "إدارة المخزون والفروع المتعددة",
      "الأصول الثابتة والمشاريع",
      "إدارة الرواتب والموازنات",
    ],
    coreModulesEn: [
      "GL & financial management",
      "AR, AP & collections",
      "Multi-branch inventory control",
      "Fixed assets & project tracking",
      "Payroll & budgeting modules",
    ],
    mustLearnSkillsAr: [
      "فهم الترابط بين فروع الشركة والصناديق والبنوك",
      "ضبط قيود المخزون وحركة التحويل بين المخازن",
      "مراجعة سندات القيد والصرف والقبض والترحيل",
      "إعداد تقارير أعمار الديون وإقفال السنة",
    ],
    mustLearnSkillsEn: [
      "Multi-branch cash, bank & inter-branch control",
      "Warehouse transfers & inventory postings",
      "Reviewing vouchers & batch posting controls",
      "Aging analysis & year-end closing flow",
    ],
    difficulty: "متوسط",
    difficultyEn: "Intermediate",
    searchHintAr: "شرح نظام أونكس برو Onyx Pro اليمن سوفت المحاسبة والمخازن",
  },
  {
    id: "sap_b1_netsuite",
    nameAr: "SAP Business One / Oracle NetSuite",
    nameEn: "SAP Business One / Oracle NetSuite",
    category: "erp_enterprise",
    bestForAr: "الشركات المتوسطة الكبيرة والمؤسسات الكبرى والمجموعات متعددة الشركات والعملات.",
    bestForEn: "Upper mid-market enterprises and multi-entity, multi-currency groups.",
    arabContextNoteAr:
      "مدخل تعريفي مهم لمسار الشركات الكبرى (Multinationals) — لا يُشترط شراؤه للتعلّم المبدئي، بل فهم منطقه في الرقابة، وتكامل الإدارات، ومراكز التكلفة.",
    arabContextNoteEn:
      "Essential conceptual overview for multinational career paths — focus on internal controls, multi-entity consolidation, and cross-module integration.",
    coreModulesAr: [
      "المالية الموحّدة وتعدد العملات (Multi-Entity)",
      "سلسلة الإمداد والمشتريات (Procure-to-Pay)",
      "المبيعات والتحصيل (Order-to-Cash)",
      "مراكز التكلفة والموازنات التخطيطية",
      "الرقابة الداخلية وسجلات التدقيق (Audit Trail)",
    ],
    coreModulesEn: [
      "Multi-entity & multi-currency consolidation",
      "Procure-to-Pay (P2P)",
      "Order-to-Cash (O2C)",
      "Cost centers & FP&A budgeting",
      "Internal controls & audit trail",
    ],
    mustLearnSkillsAr: [
      "إتقان دورتي O2C و P2P وفهم الحسابات الوسيطة",
      "تتبع فروق أسعار الصرف والتسويات بين الشركات",
      "تحليل التباين بين الفعلي والموازنة (Variance)",
      "التعامل مع مصفوفة الصلاحيات وفصل المهام (SoD)",
    ],
    mustLearnSkillsEn: [
      "Mastering O2C & P2P clearing flows",
      "FX differences & intercompany eliminations",
      "Budget vs. Actual variance analysis",
      "Role permissions & Segregation of Duties (SoD)",
    ],
    difficulty: "متقدم",
    difficultyEn: "Advanced",
    searchHintAr: "SAP Business One vs Oracle NetSuite accounting O2C P2P overview",
  },
];


/** Tools shown across References: every software in this guide + Excel (unless Excel is already listed). */
export const TOOLS_COUNT_INCLUDING_EXCEL =
  ACCOUNTING_SOFTWARE_GUIDE.length + (ACCOUNTING_SOFTWARE_GUIDE.some((tool) => /excel/i.test(tool.nameEn)) ? 0 : 1);
