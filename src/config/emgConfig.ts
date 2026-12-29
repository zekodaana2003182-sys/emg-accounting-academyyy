/* ==========================================================================
   ZeroSum — LOCKED CENTRAL CONFIG (Phase 1A)
   Company identity, 19 baseline accounts, 6 reserved expansion accounts,
   training tax defaults, mastery rules and demo role permissions.
   ========================================================================== */

import type {
  Account,
  AccountCategory,
  DemoRole,
  NormalBalance,
  StatementGroup,
  TaxTreatment,
} from "../types/domain";

/* --------------------------------------------------------------------------
   Company identity
   -------------------------------------------------------------------------- */

export const COMPANY_CONFIG = {
  name: "EMG Trading",
  subtitle: "General Trading & Office Technology",
  activityAr:
    "تجارة أجهزة الكمبيوتر واللابتوبات والطابعات وملحقاتها والمستلزمات المكتبية",
  activityEn:
    "Trading in computers, laptops, printers, accessories, and office supplies",
  countryAr: "مصر",
  countryEn: "Egypt",
  baseCurrency: "EGP",
  initialCapitalMinor: 100000000, // 1,000,000.00 EGP
  inventoryMethod: "perpetual" as const,
  inventoryLabelAr: "الجرد المستمر (والمقارنة مع الدوري ضمن الدروس)",
  inventoryLabelEn: "Perpetual inventory (compared with periodic within lessons)",
} as const;

/* --------------------------------------------------------------------------
   Account builders — exact shape enforced by TypeScript
   -------------------------------------------------------------------------- */

interface AccountSeed {
  code: string;
  nameAr: string;
  nameEn: string;
  category: AccountCategory;
  normalBalance: NormalBalance;
  isContra: boolean;
  parentCode: string | null;
  statementGroup: StatementGroup;
  synonymsAr: string[];
  descriptionAr: string;
  descriptionEn: string;
}

function baseline(seed: AccountSeed): Account {
  return { ...seed, active: true, isSystemBaseline: true };
}

function reserved(seed: AccountSeed & { trainingTaxOnly?: boolean }): Account {
  return {
    ...seed,
    active: false,
    isSystemBaseline: false,
    isReservedExpansion: true,
    trainingTaxOnly: seed.trainingTaxOnly ?? false,
  };
}

/* --------------------------------------------------------------------------
   EXACT 19 BASELINE ACCOUNTS (active baseline stays strictly 19)
   -------------------------------------------------------------------------- */

export const BASELINE_ACCOUNTS: Account[] = [
  baseline({
    code: "1010",
    nameAr: "الصندوق",
    nameEn: "Cash",
    category: 1,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "balance_sheet_current",
    synonymsAr: ["الخزينة", "الكاش", "النقدية بالصندوق"],
    descriptionAr: "الفلوس السائلة الموجودة فعليًا جوه خزينة الشركة.",
    descriptionEn: "Physical cash actually held in the company's safe or cash box.",
  }),
  baseline({
    code: "1020",
    nameAr: "البنك",
    nameEn: "Bank",
    category: 1,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "balance_sheet_current",
    synonymsAr: ["الحساب البنكي", "النقدية بالبنك"],
    descriptionAr: "رصيد الشركة في الحسابات الجارية بالبنك.",
    descriptionEn: "Balances of the company in current bank accounts.",
  }),
  baseline({
    code: "1030",
    nameAr: "العملاء",
    nameEn: "Accounts Receivable",
    category: 1,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "balance_sheet_current",
    synonymsAr: ["المدينون", "الذمم المدينة"],
    descriptionAr: "فلوس ليك بره عند العملاء نتيجة مبيعات آجلة.",
    descriptionEn: "Money owed to the company by customers from credit sales.",
  }),
  baseline({
    code: "1040",
    nameAr: "المخزون",
    nameEn: "Inventory",
    category: 1,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "balance_sheet_current",
    synonymsAr: ["البضاعة", "مخزون البضاعة", "بضاعة بالمخزن"],
    descriptionAr: "تكلفة الأجهزة والبضاعة الجاهزة للبيع والموجودة بالمخزن.",
    descriptionEn: "Cost of equipment and goods ready for sale and held in the warehouse.",
  }),
  baseline({
    code: "1050",
    nameAr: "الأصول الثابتة",
    nameEn: "Fixed Assets",
    category: 1,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "balance_sheet_non_current",
    synonymsAr: ["الأجهزة والمعدات", "الممتلكات والآلات"],
    descriptionAr:
      "أصول طويلة الأجل للاستخدام داخل الشركة مش للبيع (أجهزة، طابعات، أثاث).",
    descriptionEn:
      "Long-term assets used inside the business, not for sale (equipment, printers, furniture).",
  }),
  baseline({
    code: "1060",
    nameAr: "مجمع الإهلاك",
    nameEn: "Accumulated Depreciation",
    category: 1,
    normalBalance: "credit",
    isContra: true,
    parentCode: "1050",
    statementGroup: "balance_sheet_non_current",
    synonymsAr: ["مجمع اهتلاك الأصول"],
    descriptionAr:
      "حساب عكسي يخصم من الأصول الثابتة لإظهار ما استُهلك من قيمتها على مر الوقت.",
    descriptionEn:
      "Contra account that reduces Fixed Assets by the portion consumed over time.",
  }),
  baseline({
    code: "2010",
    nameAr: "الموردون",
    nameEn: "Accounts Payable",
    category: 2,
    normalBalance: "credit",
    isContra: false,
    parentCode: null,
    statementGroup: "balance_sheet_liability",
    synonymsAr: ["الدائنون", "الذمم الدائنة"],
    descriptionAr: "فلوس عليك للموردين نتيجة مشتريات بضاعة أو خدمات بالآجل.",
    descriptionEn: "Money owed to suppliers from credit purchases of goods or services.",
  }),
  baseline({
    code: "2020",
    nameAr: "مصروفات مستحقة",
    nameEn: "Accrued Expenses",
    category: 2,
    normalBalance: "credit",
    isContra: false,
    parentCode: null,
    statementGroup: "balance_sheet_liability",
    synonymsAr: ["التزامات مستحقة", "مصروفات واجبة السداد"],
    descriptionAr: "مصروفات تخص الفترة الحالية ولسه ما اتدفعتش كاش.",
    descriptionEn: "Expenses incurred in the current period but not yet paid in cash.",
  }),
  baseline({
    code: "2030",
    nameAr: "ضرائب مستحقة",
    nameEn: "Tax Payable",
    category: 2,
    normalBalance: "credit",
    isContra: false,
    parentCode: null,
    statementGroup: "balance_sheet_liability",
    synonymsAr: ["ضريبة القيمة المضافة المستحقة", "ضرائب المخرجات"],
    descriptionAr:
      "رصيد الضرائب المستحق سداده للجهة الضريبية (يُستخدم تعليميًا عند تفعيل مفتاح الضريبة).",
    descriptionEn:
      "Tax balance due to the tax authority (used for training when the training tax switch is on).",
  }),
  baseline({
    code: "3010",
    nameAr: "رأس المال",
    nameEn: "Capital",
    category: 3,
    normalBalance: "credit",
    isContra: false,
    parentCode: null,
    statementGroup: "balance_sheet_equity",
    synonymsAr: ["رأس مال المالك", "المساهمات"],
    descriptionAr: "المبلغ اللي حطه المالك عشان يبدأ الشركة.",
    descriptionEn: "The amount the owner contributed to start the company.",
  }),
  baseline({
    code: "3020",
    nameAr: "الأرباح المحتجزة",
    nameEn: "Retained Earnings",
    category: 3,
    normalBalance: "credit",
    isContra: false,
    parentCode: null,
    statementGroup: "balance_sheet_equity",
    synonymsAr: ["الأرباح المبقاة", "الأرباح المرحلة"],
    descriptionAr:
      "صافي أرباح (أو خسائر) الفترات السابقة اللي اتقفلت وفضلت جوه الشركة.",
    descriptionEn:
      "Net profits (or losses) from prior periods that were closed and kept inside the company.",
  }),
  baseline({
    code: "4010",
    nameAr: "إيرادات المبيعات",
    nameEn: "Sales Revenue",
    category: 4,
    normalBalance: "credit",
    isContra: false,
    parentCode: null,
    statementGroup: "income_revenue",
    synonymsAr: ["المبيعات", "صافي الفواتير"],
    descriptionAr: "إجمالي قيمة الأجهزة والمستلزمات المباعة للعملاء.",
    descriptionEn: "Total value of equipment and supplies sold to customers.",
  }),
  baseline({
    code: "4020",
    nameAr: "مردودات المبيعات",
    nameEn: "Sales Returns",
    category: 4,
    normalBalance: "debit",
    isContra: true,
    parentCode: "4010",
    statementGroup: "income_revenue",
    synonymsAr: ["مرتجع المبيعات"],
    descriptionAr:
      "حساب عكسي يقلل إيرادات المبيعات بقيمة البضاعة اللي رجعها العملاء.",
    descriptionEn:
      "Contra account that reduces Sales Revenue by the value of goods returned by customers.",
  }),
  baseline({
    code: "5010",
    nameAr: "تكلفة البضاعة المباعة",
    nameEn: "Cost of Goods Sold",
    category: 5,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "income_cogs",
    synonymsAr: ["تكلفة المبيعات", "COGS"],
    descriptionAr:
      "التكلفة الأصلية للبضاعة اللي اتباعت فعلًا (تُسجل لحظيًا بنظام الجرد المستمر).",
    descriptionEn:
      "Original cost of goods actually sold (recorded instantly under perpetual inventory).",
  }),
  baseline({
    code: "5020",
    nameAr: "الرواتب",
    nameEn: "Salaries Expense",
    category: 5,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "income_expense",
    synonymsAr: ["الأجور والمرتبات"],
    descriptionAr: "رواتب ومستحقات موظفي الشركة عن الفترة.",
    descriptionEn: "Salaries and dues of company employees for the period.",
  }),
  baseline({
    code: "5030",
    nameAr: "الإيجار",
    nameEn: "Rent Expense",
    category: 5,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "income_expense",
    synonymsAr: ["إيجار المقر والمخزن"],
    descriptionAr: "قيمة إيجار مقر الشركة أو المخزن عن الشهر.",
    descriptionEn: "Rent for the company's premises or warehouse for the month.",
  }),
  baseline({
    code: "5040",
    nameAr: "الكهرباء والمرافق",
    nameEn: "Utilities Expense",
    category: 5,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "income_expense",
    synonymsAr: ["المرافق", "كهرباء ومياه وإنترنت"],
    descriptionAr:
      "فواتير الكهرباء والمياه والإنترنت والتليفون للمقر.",
    descriptionEn: "Electricity, water, internet and telephone bills for the premises.",
  }),
  baseline({
    code: "5050",
    nameAr: "مصروف الإهلاك",
    nameEn: "Depreciation Expense",
    category: 5,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "income_expense",
    synonymsAr: ["إهلاك الفترة", "قسط الإهلاك"],
    descriptionAr: "نصيب الشهر أو السنة من استهلاك الأصول الثابتة.",
    descriptionEn: "The month's or year's share of Fixed Assets consumption.",
  }),
  baseline({
    code: "5060",
    nameAr: "مصروفات إدارية",
    nameEn: "Administrative Expenses",
    category: 5,
    normalBalance: "debit",
    isContra: false,
    parentCode: null,
    statementGroup: "income_expense",
    synonymsAr: ["مصروفات عمومية وإدارية", "نثريات"],
    descriptionAr: "أدوات مكتبية، شحن، نظافة، وضيافة المكتب.",
    descriptionEn: "Stationery, shipping, cleaning and office hospitality.",
  }),
];

/* --------------------------------------------------------------------------
   EXACT 6 RESERVED EXPANSION ACCOUNTS (kept collapsed, NOT part of active 19)
   -------------------------------------------------------------------------- */

export const RESERVED_EXPANSION_ACCOUNTS: Account[] = [
  reserved({
    code: "1011",
    nameAr: "العُهد النقدية",
    nameEn: "Petty Cash",
    category: 1,
    normalBalance: "debit",
    isContra: false,
    parentCode: "1010",
    statementGroup: "balance_sheet_current",
    synonymsAr: ["العهد", "النقدية الصغيرة"],
    descriptionAr:
      "مبلغ نقدي صغير جوه الصندوق بيُستخدم للمصروفات النثرية. كود محجوز لمهام المحاكي.",
    descriptionEn:
      "Small cash amount inside the cash account used for minor expenses. Reserved for simulator tasks.",
  }),
  reserved({
    code: "1035",
    nameAr: "أوراق القبض (شيكات تحت التحصيل)",
    nameEn: "Notes Receivable",
    category: 1,
    normalBalance: "debit",
    isContra: false,
    parentCode: "1030",
    statementGroup: "balance_sheet_current",
    synonymsAr: ["شيكات تحت التحصيل", "كمبيالات"],
    descriptionAr:
      "شيكات أو أوراق قبض من العملاء لسه ما اتحصّلتش. كود محجوز لمحاكي EMG Trading.",
    descriptionEn:
      "Customer notes and cheques not yet collected. Reserved for the EMG Trading simulator.",
  }),
  reserved({
    code: "2015",
    nameAr: "أوراق الدفع (شيكات صادرة)",
    nameEn: "Notes Payable",
    category: 2,
    normalBalance: "credit",
    isContra: false,
    parentCode: "2010",
    statementGroup: "balance_sheet_liability",
    synonymsAr: ["شيكات صادرة", "كمبيالات صادرة"],
    descriptionAr:
      "شيكات صادرة للموردين ولسه ما اتصرفتش. كود محجوز لمحاكي EMG Trading.",
    descriptionEn:
      "Cheques issued to suppliers that have not been paid yet. Reserved for the simulator.",
  }),
  reserved({
    code: "2031",
    nameAr: "ضريبة مدخلات (تدريبية)",
    nameEn: "Training Input VAT",
    category: 2,
    normalBalance: "debit",
    isContra: true,
    parentCode: "2030",
    statementGroup: "balance_sheet_liability",
    synonymsAr: ["VAT المدخلات", "ضريبة المشتريات التدريبية"],
    descriptionAr:
      "ضريبة مدخلات تدريبية على المشتريات — رصيدها مدين (ضريبة قابلة للخصم) رغم تبويبها مع الضرائب؛ تُعرض للتقاص مع ضريبة المخرجات 2030، وصافي الموقف يظهر في الميزانية مرة واحدة.",
    descriptionEn:
      "Training-only contra input tax account. Active only when the Training Tax switch is ON.",
    trainingTaxOnly: true,
  }),
  reserved({
    code: "4030",
    nameAr: "خصم مسموح به",
    nameEn: "Sales Discounts",
    category: 4,
    normalBalance: "debit",
    isContra: true,
    parentCode: "4010",
    statementGroup: "income_revenue",
    synonymsAr: ["خصومات المبيعات"],
    descriptionAr:
      "حساب عكسي بيقلل إيرادات المبيعات بقدر الخصم المسموح به للعملاء.",
    descriptionEn:
      "Contra account that reduces Sales Revenue by the allowed discount given to customers.",
  }),
  reserved({
    code: "5015",
    nameAr: "خصم مكتسب",
    nameEn: "Purchase Discounts",
    category: 5,
    normalBalance: "credit",
    isContra: true,
    parentCode: "5010",
    statementGroup: "income_expense",
    synonymsAr: ["خصومات المشتريات"],
    descriptionAr:
      "حساب عكسي (دائن) بيقلل تكلفة المشتريات بقدر الخصم اللي اتكسب من المورد.",
    descriptionEn:
      "Contra (credit) account that reduces purchase cost by discounts earned from suppliers.",
  }),
];

/* --------------------------------------------------------------------------
   Training tax defaults + disclaimer (exact)
   -------------------------------------------------------------------------- */

/* --------------------------------------------------------------------------
   EXPANDED TRAINING CODES — «أكواد تدريبية موسّعة للدروس المتقدمة»
   Used by advanced lessons, the final exam and simulator explanations only.
   NOT part of the 19 baseline or the 6 reserved accounts: the simulator lists
   stay exactly 19 + 6, and nothing here is ever posted to the learner's ledger.
   -------------------------------------------------------------------------- */

function expandedTraining(seed: AccountSeed): Account {
  return { ...seed, active: false, isSystemBaseline: false };
}

const TRAINING_NOTE_EN = "Expanded training code for advanced lessons only (not in the simulator ledger).";

export const EXPANDED_TRAINING_ACCOUNTS: Account[] = [
  expandedTraining({ code: "1100", nameAr: "إنتاج تحت التشغيل", nameEn: "Work in Process", category: 1, normalBalance: "debit", isContra: false, parentCode: null, statementGroup: "balance_sheet_current", synonymsAr: ["إنتاج تحت التشغيل"], descriptionAr: "تكلفة إنتاج لم يكتمل بعد في دروس محاسبة التكاليف (أصل متداول).", descriptionEn: TRAINING_NOTE_EN }),
  expandedTraining({ code: "2040", nameAr: "إيرادات مقدمة", nameEn: "Unearned Revenue", category: 2, normalBalance: "credit", isContra: false, parentCode: null, statementGroup: "balance_sheet_liability", synonymsAr: ["إيراد مقدم", "التزامات عقود"], descriptionAr: "مبالغ محصّلة مقدمًا عن خدمة أو بضاعة لم تُسلّم بعد (التزام).", descriptionEn: TRAINING_NOTE_EN }),
  expandedTraining({ code: "2050", nameAr: "قروض بنكية", nameEn: "Bank Loans", category: 2, normalBalance: "credit", isContra: false, parentCode: null, statementGroup: "balance_sheet_liability", synonymsAr: ["قرض بنكي"], descriptionAr: "تمويل مقترض من البنك يُسدَّد مع فوائده (التزام).", descriptionEn: TRAINING_NOTE_EN }),
  expandedTraining({ code: "2080", nameAr: "تأمينات اجتماعية مستحقة", nameEn: "Social Insurance Payable", category: 2, normalBalance: "credit", isContra: false, parentCode: null, statementGroup: "balance_sheet_liability", synonymsAr: ["تأمينات مستحقة"], descriptionAr: "حصة الموظفين (وصاحب العمل إن وُجدت) المستقطعة من الرواتب ومستحقة التوريد لهيئة التأمينات (التزام).", descriptionEn: TRAINING_NOTE_EN }),
  expandedTraining({ code: "2085", nameAr: "ضريبة كسب العمل المستحقة", nameEn: "Payroll (Salaries) Tax Payable", category: 2, normalBalance: "credit", isContra: false, parentCode: null, statementGroup: "balance_sheet_liability", synonymsAr: ["ضريبة المرتبات المستحقة"], descriptionAr: "ضريبة كسب العمل المستقطعة من رواتب الموظفين ومستحقة التوريد لمصلحة الضرائب — غير ضريبة القيمة المضافة 2030 (التزام).", descriptionEn: TRAINING_NOTE_EN }),
  expandedTraining({ code: "3011", nameAr: "رأس مال الشريك أحمد", nameEn: "Partner Capital — Ahmed", category: 3, normalBalance: "credit", isContra: false, parentCode: "3010", statementGroup: "balance_sheet_equity", synonymsAr: ["رأس مال الشريك"], descriptionAr: "حصة الشريك الأول في رأس مال شركة الأشخاص (حقوق ملكية).", descriptionEn: TRAINING_NOTE_EN }),
  expandedTraining({ code: "3012", nameAr: "رأس مال الشريك باسم", nameEn: "Partner Capital — Bassem", category: 3, normalBalance: "credit", isContra: false, parentCode: "3010", statementGroup: "balance_sheet_equity", synonymsAr: ["رأس مال الشريك"], descriptionAr: "حصة الشريك الثاني في رأس مال شركة الأشخاص (حقوق ملكية).", descriptionEn: TRAINING_NOTE_EN }),
  expandedTraining({ code: "3050", nameAr: "ملخص الدخل", nameEn: "Income Summary", category: 3, normalBalance: "credit", isContra: false, parentCode: null, statementGroup: "balance_sheet_equity", synonymsAr: ["ملخص الدخل وتوزيع الأرباح"], descriptionAr: "حساب إقفال مؤقت تُجمع فيه الإيرادات والمصروفات قبل نقل النتيجة لحقوق الملكية.", descriptionEn: TRAINING_NOTE_EN }),
  expandedTraining({ code: "3060", nameAr: "حساب التصفية", nameEn: "Realization (Liquidation) Account", category: 3, normalBalance: "credit", isContra: false, parentCode: null, statementGroup: "balance_sheet_equity", synonymsAr: ["التصفية"], descriptionAr: "حساب مؤقت لتصفية شركة الأشخاص وتحديد ربح أو خسارة التصفية.", descriptionEn: TRAINING_NOTE_EN }),
  expandedTraining({ code: "4060", nameAr: "أرباح/خسائر استبعاد أصول", nameEn: "Gain/Loss on Asset Disposal", category: 4, normalBalance: "credit", isContra: false, parentCode: null, statementGroup: "income_revenue", synonymsAr: ["أرباح استبعاد أصول", "خسائر استبعاد أصول"], descriptionAr: "الفرق بين ثمن بيع أصل ثابت وصافي قيمته الدفترية (غير تشغيلي، وليس إيراد مبيعات).", descriptionEn: TRAINING_NOTE_EN }),
  expandedTraining({ code: "5110", nameAr: "خسائر غير عادية وهدر", nameEn: "Abnormal Losses & Waste", category: 5, normalBalance: "debit", isContra: false, parentCode: null, statementGroup: "income_expense", synonymsAr: ["هدر غير عادي"], descriptionAr: "هدر أو تلف غير عادي يُحمّل خسارة للفترة ولا يدخل تكلفة الإنتاج (مصروف).", descriptionEn: TRAINING_NOTE_EN }),
];

export const EXPANDED_TRAINING_ACCOUNT_CODES = new Set(EXPANDED_TRAINING_ACCOUNTS.map((account) => account.code));

export const TAX_DEFAULTS: {
  enabled: boolean;
  defaultRatePercent: number;
  defaultTreatment: TaxTreatment;
} = {
  enabled: false,
  defaultRatePercent: 14,
  defaultTreatment: "standard",
};

export const TAX_DISCLAIMER_AR =
  "نسبة تدريبية افتراضية وليست تحديدًا للمعاملة الضريبية القانونية";

/* --------------------------------------------------------------------------
   Mastery rule (locked)
   -------------------------------------------------------------------------- */

export const MASTERY_RULE = {
  requiredUnassistedDistinctContexts: 2,
  ruleAr: "لا يُحتسب الإتقان إلا بعد حل مسألتين مستقلتين في سياقين مختلفين بدون تلميحات.",
  ruleEn:
    "Competence is only counted after solving two independent problems in two different contexts, without hints.",
  statuses: [
    { value: "not_started", labelAr: "لم يبدأ", labelEn: "Not started" },
    { value: "learning", labelAr: "يتعلم", labelEn: "Learning" },
    { value: "practicing", labelAr: "يتدرب", labelEn: "Practicing" },
    { value: "needs_revision", labelAr: "يحتاج مراجعة", labelEn: "Needs revision" },
    {
      value: "demonstrated_competence",
      labelAr: "أثبت كفاءة في المهمة",
      labelEn: "Demonstrated competence",
    },
  ],
} as const;

/* --------------------------------------------------------------------------
   Demo role permissions — Demo Preview UI ONLY
   -------------------------------------------------------------------------- */

export interface RolePermissions {
  canEditTax: boolean;
  canAddSubAccount: boolean;
  canToggleCustomAccount: boolean;
  canResetData: boolean;
  canSeeAdminMetrics: boolean;
}

export const ROLE_PERMISSIONS_MATRIX: Record<DemoRole, RolePermissions> = {
  OWNER: {
    canEditTax: true,
    canAddSubAccount: true,
    canToggleCustomAccount: true,
    canResetData: true,
    canSeeAdminMetrics: true,
  },
  ADMIN: {
    canEditTax: true,
    canAddSubAccount: true,
    canToggleCustomAccount: true,
    canResetData: false,
    canSeeAdminMetrics: true,
  },
  REVIEWER: {
    canEditTax: false,
    canAddSubAccount: false,
    canToggleCustomAccount: false,
    canResetData: false,
    canSeeAdminMetrics: true,
  },
  INSTRUCTOR: {
    canEditTax: false,
    canAddSubAccount: false,
    canToggleCustomAccount: false,
    canResetData: false,
    canSeeAdminMetrics: false,
  },
  STUDENT: {
    canEditTax: false,
    canAddSubAccount: false,
    canToggleCustomAccount: false,
    canResetData: false,
    canSeeAdminMetrics: false,
  },
};

export const ROLE_LABELS: Record<DemoRole, { ar: string; en: string; descriptionAr: string }> = {
  OWNER: {
    ar: "مالك",
    en: "Owner",
    descriptionAr: "كل الصلاحيات التجريبية متاحة بما فيها إعادة الضبط.",
  },
  ADMIN: {
    ar: "مدير",
    en: "Admin",
    descriptionAr: "إدارة الحسابات والضريبة، من غير إعادة ضبط البيانات.",
  },
  REVIEWER: {
    ar: "مراجع",
    en: "Reviewer",
    descriptionAr: "يشوف كل المؤشرات لكنه مش قادر يعدّل أو يضيف.",
  },
  INSTRUCTOR: {
    ar: "مدرّس",
    en: "Instructor",
    descriptionAr: "عرض تعليمي للشرح والتدريب فقط.",
  },
  STUDENT: {
    ar: "متعلّم",
    en: "Student",
    descriptionAr: "صلاحيات قراءة محدودة للتعلم.",
  },
};

/* --------------------------------------------------------------------------
   Category + statement + tax metadata
   -------------------------------------------------------------------------- */

export const CATEGORY_META: Record<
  AccountCategory,
  { labelAr: string; labelEn: string; shortAr: string }
> = {
  1: { labelAr: "الأصول", labelEn: "Assets", shortAr: "1 · الأصول" },
  2: { labelAr: "الخصوم", labelEn: "Liabilities", shortAr: "2 · الخصوم" },
  3: { labelAr: "حقوق الملكية", labelEn: "Equity", shortAr: "3 · حقوق الملكية" },
  4: { labelAr: "الإيرادات", labelEn: "Revenue", shortAr: "4 · الإيرادات" },
  5: { labelAr: "المصروفات", labelEn: "Expenses", shortAr: "5 · المصروفات" },
};

export const STATEMENT_LABELS: Record<StatementGroup, { ar: string; en: string }> = {
  balance_sheet_current: { ar: "قائمة المركز المالي — أصول متداولة", en: "Statement of Financial Position — current assets" },
  balance_sheet_non_current: { ar: "قائمة المركز المالي — أصول غير متداولة", en: "Statement of Financial Position — non-current assets" },
  balance_sheet_liability: { ar: "قائمة المركز المالي — خصوم", en: "Statement of Financial Position — liabilities" },
  balance_sheet_equity: { ar: "قائمة المركز المالي — حقوق ملكية", en: "Statement of Financial Position — equity" },
  income_revenue: { ar: "قائمة الدخل — إيرادات", en: "Income statement — revenue" },
  income_cogs: { ar: "قائمة الدخل — تكلفة البضاعة المباعة", en: "Income statement — cost of goods sold" },
  income_expense: { ar: "قائمة الدخل — مصروفات", en: "Income statement — expenses" },
};

export const TAX_TREATMENT_LABELS: Record<TaxTreatment, { ar: string; en: string }> = {
  standard: { ar: "معاملية قياسية (Standard)", en: "Standard treatment" },
  zero_rated: { ar: "صفرية (Zero-rated)", en: "Zero-rated" },
  exempt: { ar: "معفاة (Exempt)", en: "Exempt" },
  special: { ar: "معاملية خاصة", en: "Special treatment" },
};

export const PERMISSION_LABELS: Record<
  keyof RolePermissions,
  { ar: string; en: string }
> = {
  canEditTax: { ar: "تعديل إعدادات الضريبة", en: "Edit tax settings" },
  canAddSubAccount: { ar: "إضافة حساب فرعي", en: "Add sub-account" },
  canToggleCustomAccount: { ar: "تفعيل/إيقاف الحسابات المخصصة", en: "Toggle custom accounts" },
  canResetData: { ar: "إعادة ضبط البيانات", en: "Reset data" },
  canSeeAdminMetrics: { ar: "عرض مؤشرات الإدارة", en: "See admin metrics" },
};

export const BASELINE_ACCOUNT_CODES = new Set(BASELINE_ACCOUNTS.map((account) => account.code));
export const RESERVED_ACCOUNT_CODES = new Set(
  RESERVED_EXPANSION_ACCOUNTS.map((account) => account.code),
);
