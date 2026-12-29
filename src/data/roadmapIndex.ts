/* ==========================================================================
   ZeroSum — Software & Excel Roadmap Index (Phase 1B)
   Honest, non-commercial preview: no invented links, no prices, no fake
   players. Interactive templates are explicitly deferred to Prompt 7A/7B.
   ========================================================================== */

export interface SoftwareTool {
  id: string;
  nameAr: string;
  nameEn: string;
  tier: 1 | 2 | 3;
  focusAr: string;
  focusEn: string;
  companySizeAr: string;
  companySizeEn: string;
  arabNoteAr: string;
  noteEn?: string;
}

export const SOFTWARE_TIERS: { tier: 1 | 2 | 3; labelAr: string; labelEn: string; captionAr: string }[] = [
  {
    tier: 1,
    labelAr: "Tier 1 · أولوية السوق والبدء",
    labelEn: "Tier 1 · Market priority & start",
    captionAr: "أدوات أساسية يبدأ بها حديث التخرج أو الشركة الصغيرة.",
  },
  {
    tier: 2,
    labelAr: "Tier 2 · الانتشار العربي والإقليمي",
    labelEn: "Tier 2 · Arab / regional spread",
    captionAr: "أدوات منتشرة في السوق العربي والإقليمي.",
  },
  {
    tier: 3,
    labelAr: "Tier 3 · Enterprise",
    labelEn: "Tier 3 · Enterprise",
    captionAr: "محاكاة مفاهيمية فقط بدون ادعاء ترخيص أو دور حقيقي.",
  },
];

export const SOFTWARE_TOOLS: SoftwareTool[] = [
  {
    id: "microsoft_excel",
    nameAr: "Microsoft Excel",
    nameEn: "Microsoft Excel",
    tier: 1,
    focusAr: "قواعد البيانات الصغيرة، التسويات، والتقارير اليدوية.",
    focusEn: "Small data sets, reconciliations, and manual reports.",
    companySizeAr: "شركات صغيرة ومتوسطة",
    companySizeEn: "Small & mid-size companies",
    arabNoteAr: "أداة Excel أيضًا مشمولة في معمل Excel أدناه.",
  },
  {
    id: "eta_egypt",
    nameAr: "منظومة الفاتورة والإيصال الإلكتروني وبوابة ETA المصرية",
    nameEn: "Egyptian Electronic Invoice & Receipt System — ETA Portal",
    tier: 1,
    focusAr: "إصدار الفواتير الإلكترونية والإيصالات والتقارير الضريبية.",
    focusEn: "Electronic invoices, receipts, and tax reports.",
    companySizeAr: "كل الشركات المصرية",
    companySizeEn: "All Egyptian companies",
    arabNoteAr: "المطلب المصري للفواتير الإلكترونية — للتحقق من المتطلبات الرسمية.",
  },
  {
    id: "odoo",
    nameAr: "Odoo",
    nameEn: "Odoo",
    tier: 1,
    focusAr: "ERP متكامل: مبيعات، مخزون، ومحاسبة.",
    focusEn: "Integrated ERP: sales, inventory, and accounting.",
    companySizeAr: "شركات متوسطة",
    companySizeEn: "Mid-size companies",
    arabNoteAr: "واجهة عربية ومرونة في الإعداد.",
  },
  {
    id: "quickbooks",
    nameAr: "QuickBooks",
    nameEn: "QuickBooks",
    tier: 1,
    focusAr: "محاسبة صغيرة: فواتير، مصروفات، وتقارير.",
    focusEn: "Small-business accounting: invoices, expenses, and reports.",
    companySizeAr: "شركات صغيرة",
    companySizeEn: "Small companies",
    arabNoteAr: "الفرق بين Online (سحابي) وDesktop (مكتبي).",
    noteEn: "Online vs Desktop",
  },
  {
    id: "zoho_books",
    nameAr: "Zoho Books",
    nameEn: "Zoho Books",
    tier: 1,
    focusAr: "فواتير ومحاسبة سحابية بسيطة.",
    focusEn: "Simple cloud invoicing and accounting.",
    companySizeAr: "شركات صغيرة",
    companySizeEn: "Small companies",
    arabNoteAr: "مناسب للفواتير والعملاء والروابط مع Zoho.",
  },
  {
    id: "daftra",
    nameAr: "Daftra (دفترة)",
    nameEn: "Daftra",
    tier: 2,
    focusAr: "فواتير وإيصالات إلكترونية عربية.",
    focusEn: "Arabic electronic invoices and receipts.",
    companySizeAr: "شركات صغيرة ومتوسطة",
    companySizeEn: "Small & mid-size companies",
    arabNoteAr: "واجهة عربية وقوية للفواتير.",
  },
  {
    id: "qoyod",
    nameAr: "Qoyod (قيود)",
    nameEn: "Qoyod",
    tier: 2,
    focusAr: "محاسبة عربية سحابية.",
    focusEn: "Arabic cloud accounting.",
    companySizeAr: "شركات صغيرة ومتوسطة",
    companySizeEn: "Small & mid-size companies",
    arabNoteAr: "مناسب للسوق المصري.",
  },
  {
    id: "smacc",
    nameAr: "SMACC",
    nameEn: "SMACC",
    tier: 2,
    focusAr: "نظام محاسبة وإدارة عربي.",
    focusEn: "Arabic accounting and management system.",
    companySizeAr: "شركات متوسطة",
    companySizeEn: "Mid-size companies",
    arabNoteAr: "عربي بالكامل مع تقارير محلية.",
  },
  {
    id: "wafeq",
    nameAr: "Wafeq (وافق)",
    nameEn: "Wafeq",
    tier: 2,
    focusAr: "حلول محاسبية عربية.",
    focusEn: "Arabic accounting solutions.",
    companySizeAr: "شركات متوسطة",
    companySizeEn: "Mid-size companies",
    arabNoteAr: "عربي ومنتشر إقليميًا.",
  },
  {
    id: "xero",
    nameAr: "Xero",
    nameEn: "Xero",
    tier: 2,
    focusAr: "محاسبة سحابية دولية.",
    focusEn: "International cloud accounting.",
    companySizeAr: "شركات صغيرة ومتوسطة",
    companySizeEn: "Small & mid-size companies",
    arabNoteAr: "مفيد للشركات متعددة الفروع.",
  },
  {
    id: "tallyprime",
    nameAr: "TallyPrime",
    nameEn: "TallyPrime",
    tier: 2,
    focusAr: "محاسبة وإنتاج تجاري.",
    focusEn: "Accounting and commercial inventory.",
    companySizeAr: "شركات صغيرة",
    companySizeEn: "Small companies",
    arabNoteAr: "ينتشر في المنطقة العربية.",
  },
  {
    id: "sage",
    nameAr: "Sage",
    nameEn: "Sage",
    tier: 2,
    focusAr: "محاسبة شركات متوسطة وكبيرة.",
    focusEn: "Accounting for mid-size and large companies.",
    companySizeAr: "متوسطة وكبيرة",
    companySizeEn: "Mid-size & large",
    arabNoteAr: "المنتجات تختلف حسب حجم الشركة.",
    noteEn: "Sage 50 / Accounting / Intacct",
  },
  {
    id: "power_bi",
    nameAr: "Power BI",
    nameEn: "Power BI",
    tier: 2,
    focusAr: "تقارير ولوحات معلومات.",
    focusEn: "Reports and dashboards.",
    companySizeAr: "كل الأحجام",
    companySizeEn: "All sizes",
    arabNoteAr: "مفيد لتحليل الأداء ومقارنات الفترة.",
  },
  {
    id: "sap_s4hana",
    nameAr: "SAP S/4HANA",
    nameEn: "SAP S/4HANA",
    tier: 3,
    focusAr: "ERP مؤسسي شامل.",
    focusEn: "Comprehensive enterprise ERP.",
    companySizeAr: "شركات كبيرة",
    companySizeEn: "Large companies",
    arabNoteAr: "محاكاة مفاهيمية فقط بدون ادعاء ترخيص.",
  },
  {
    id: "oracle_fusion",
    nameAr: "Oracle Fusion Cloud ERP",
    nameEn: "Oracle Fusion Cloud ERP",
    tier: 3,
    focusAr: "ERP سحابي مؤسسي.",
    focusEn: "Enterprise cloud ERP.",
    companySizeAr: "شركات كبيرة",
    companySizeEn: "Large companies",
    arabNoteAr: "محاكاة مفاهيمية فقط بدون ادعاء ترخيص.",
  },
  {
    id: "dynamics365",
    nameAr: "Microsoft Dynamics 365",
    nameEn: "Microsoft Dynamics 365",
    tier: 3,
    focusAr: "أنظمة ERP للشركات المتوسطة والكبيرة.",
    focusEn: "ERP systems for mid-size and large companies.",
    companySizeAr: "متوسطة وكبيرة",
    companySizeEn: "Mid-size & large",
    arabNoteAr: "Business Central للشركات المتوسطة وFinance للشركات الكبرى.",
    noteEn: "Business Central vs Finance",
  },
];

export const SOFTWARE_BADGE_AR =
  "تصفح المقارنة التفصيلية من تبويب «برامج المحاسبة»";
export const SOFTWARE_BADGE_EN =
  "Explore the full comparison in the Accounting Software tab";

/* --------------------------------------------------------------------------
   Excel accounting lab
   -------------------------------------------------------------------------- */

export const EXCEL_CORE_FUNCTIONS: string[] = [
  "SUM",
  "IF",
  "SUMIF",
  "SUMIFS",
  "COUNTIF",
  "COUNTIFS",
  "VLOOKUP",
  "XLOOKUP",
  "INDEX/MATCH",
  "IFERROR",
  "ROUND",
  "TODAY",
  "EOMONTH",
  "LEFT/RIGHT/MID",
  "Pivot Tables",
  "Power Query",
  "Data Validation",
  "Conditional Formatting",
];

export const EXCEL_PRACTICAL_ADDITIONS: string[] = [
  "SUBTOTAL",
  "SUMPRODUCT",
  "ABS",
  "ROUNDUP/ROUNDDOWN",
  "DAYS/EDATE",
  "NETWORKDAYS",
  "AND/OR/IFS",
  "TRIM/CLEAN/VALUE/TEXT",
];

export const EXCEL_SEPARATOR_WARNING_AR =
  "تنبيه: فاصل الدوال قد يكون `,` أو `;` حسب إعداد المنطقة — راجع إعدادات Excel قبل كتابة الصيغة.";

export interface ExcelTemplate {
  id: string;
  nameAr: string;
  nameEn: string;
  kind: "approved" | "daily";
}

export const EXCEL_TEMPLATE_BADGE_AR =
  "قوالب Excel قريبًا — المتاح الآن النماذج الورقية في «جاهز للشغل»";
export const EXCEL_TEMPLATE_BADGE_EN =
  "Excel templates coming soon — paper templates available in Job Ready";

export const EXCEL_TEMPLATES: ExcelTemplate[] = [
  { id: "ar_ap_aging", nameAr: "AR/AP Aging", nameEn: "AR/AP Aging", kind: "approved" },
  { id: "petty_cash", nameAr: "Petty Cash", nameEn: "Petty Cash", kind: "approved" },
  { id: "pdc_tracker", nameAr: "PDC Tracker", nameEn: "PDC Tracker", kind: "approved" },
  { id: "bank_statement_cleaner", nameAr: "Bank Statement Cleaner", nameEn: "Bank Statement Cleaner", kind: "approved" },
  { id: "physical_vs_book_stock", nameAr: "Physical vs Book Stock", nameEn: "Physical vs Book Stock", kind: "approved" },
  { id: "fixed_assets_register", nameAr: "Fixed Assets Register", nameEn: "Fixed Assets Register", kind: "approved" },
  { id: "monthly_close_checklist", nameAr: "Monthly Close Checklist", nameEn: "Monthly Close Checklist", kind: "approved" },
  { id: "sales_invoice_log", nameAr: "Sales Invoice Log", nameEn: "Sales Invoice Log", kind: "approved" },
  { id: "supplier_invoice_log", nameAr: "Supplier Invoice Log", nameEn: "Supplier Invoice Log", kind: "approved" },
  { id: "depreciation_schedule", nameAr: "Depreciation Schedule", nameEn: "Depreciation Schedule", kind: "approved" },
  { id: "budget_vs_actual", nameAr: "Budget vs Actual", nameEn: "Budget vs Actual", kind: "approved" },
  { id: "daily_cash_count", nameAr: "Daily Cash Count", nameEn: "Daily Cash Count", kind: "daily" },
  { id: "daily_bank_match", nameAr: "Daily Bank Match", nameEn: "Daily Bank Match", kind: "daily" },
  { id: "daily_receipts_log", nameAr: "Daily Receipts Log", nameEn: "Daily Receipts Log", kind: "daily" },
  { id: "daily_expenses_log", nameAr: "Daily Expenses Log", nameEn: "Daily Expenses Log", kind: "daily" },
  { id: "daily_stock_movement", nameAr: "Daily Stock Movement", nameEn: "Daily Stock Movement", kind: "daily" },
];
