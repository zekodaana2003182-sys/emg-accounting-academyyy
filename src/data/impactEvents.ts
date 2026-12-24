/* ==========================================================================
   ZeroSum — 8 Live Impact Events (Phase 3A)
   Every amount is integer minor units (piastres). Every event obeys:
   deltaAssets === deltaLiabilities + deltaEquity
   deltaEquity === deltaCapital + (deltaRevenue - deltaExpenses)
   ========================================================================== */

import type { ToneCopy } from "./onboardingContent";
import type { TrackId } from "./tracks";

export interface ImpactAccountDelta {
  code: string;
  nameAr: string;
  deltaMinor: number;
}

export interface ImpactBucketDeltas {
  assets: number;
  liabilities: number;
  equity: number;
  revenue: number;
  expenses: number;
  netProfit: number;
  actualCash: number;
  capital: number;
}

export interface ImpactJournalLine {
  accountCode: string;
  nameAr: string;
  debitMinor: number;
  creditMinor: number;
}

export interface ImpactEvent {
  id: string;
  order: number;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  accountDeltas: ImpactAccountDelta[];
  bucketDeltas: ImpactBucketDeltas;
  isDivergent: boolean;
  divergenceTitleAr?: string;
  divergenceTitleEn?: string;
  toneVariants: ToneCopy;
  journalLines: ImpactJournalLine[];
  journalNoteAr: string;
}

export const IMPACT_EVENTS: ImpactEvent[] = [
  {
    id: "cap_deposit",
    order: 1,
    titleAr: "إيداع رأس مال التأسيس",
    titleEn: "Capital deposit",
    descriptionAr:
      "المالك حط 1,000,000.00 جنيه عشان يبدأ EMG Trading (200,000.00 في الصندوق + 800,000.00 في البنك).",
    descriptionEn:
      "The owner contributed 1,000,000.00 EGP to start EMG Trading (200,000.00 in cash + 800,000.00 in bank).",
    accountDeltas: [
      { code: "1010", nameAr: "الصندوق", deltaMinor: 20000000 },
      { code: "1020", nameAr: "البنك", deltaMinor: 80000000 },
      { code: "3010", nameAr: "رأس المال", deltaMinor: 100000000 },
    ],
    bucketDeltas: {
      assets: 100000000,
      liabilities: 0,
      equity: 100000000,
      revenue: 0,
      expenses: 0,
      netProfit: 0,
      actualCash: 100000000,
      capital: 100000000,
    },
    isDivergent: true,
    divergenceTitleAr: "رأس المال مش إيراد!",
    divergenceTitleEn: "Capital is not revenue!",
    toneVariants: {
      colleague:
        "رأس المال دخل كاش كتير، بس الأرباح لسه صفر! رأس المال مش إيراد.",
      calm_lecturer:
        "المساهمة في رأس المال تزيد الأصول وحقوق الملكية معًا، ولا تؤثر على الإيراد أو الربح.",
      direct_pro:
        "Dr Cash/Bank, Cr Capital. Assets +100,000.00, Equity +100,000.00, Profit 0.00.",
    },
    journalLines: [
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 20000000, creditMinor: 0 },
      { accountCode: "1020", nameAr: "البنك", debitMinor: 80000000, creditMinor: 0 },
      { accountCode: "3010", nameAr: "رأس المال", debitMinor: 0, creditMinor: 100000000 },
    ],
    journalNoteAr: "إيداع رأس المال: مدين الصندوق والبنك، دائن رأس المال.",
  },
  {
    id: "buy_inventory_credit",
    order: 2,
    titleAr: "شراء لابتوبات بضاعة بالآجل",
    titleEn: "Inventory purchase on credit",
    descriptionAr:
      "اشترينا لابتوبات وطابعات بـ 150,000.00 جنيه بالآجل من شركة النيل (لسه ما دفعناش).",
    descriptionEn:
      "Bought laptops and printers for 150,000.00 EGP on credit from Nile company (not paid yet).",
    accountDeltas: [
      { code: "1040", nameAr: "المخزون", deltaMinor: 15000000 },
      { code: "2010", nameAr: "الموردون", deltaMinor: 15000000 },
    ],
    bucketDeltas: {
      assets: 15000000,
      liabilities: 15000000,
      equity: 0,
      revenue: 0,
      expenses: 0,
      netProfit: 0,
      actualCash: 0,
      capital: 0,
    },
    isDivergent: false,
    toneVariants: {
      colleague:
        "اشتريت بالآجل، فلوسنا لسه زي ما هي، بس المخزون زاد والموردين زاد.",
      calm_lecturer:
        "شراء بضاعة بالآجل يزيد المخزون ويزيد الخصوم بالمقدار نفسه، ولا يؤثر على الربح أو الكاش.",
      direct_pro:
        "Dr Inventory 150,000.00, Cr AP 150,000.00. Assets +150,000.00, Liabilities +150,000.00, Profit 0.00, Cash 0.00.",
    },
    journalLines: [
      { accountCode: "1040", nameAr: "المخزون", debitMinor: 15000000, creditMinor: 0 },
      { accountCode: "2010", nameAr: "الموردون", debitMinor: 0, creditMinor: 15000000 },
    ],
    journalNoteAr: "شراء بضاعة بالآجل: مدين المخزون، دائن الموردون.",
  },
  {
    id: "sell_mixed_perpetual",
    order: 3,
    titleAr: "بيع لابتوبات (جزء كاش وجزء آجل — جرد مستمر)",
    titleEn: "Mixed cash/credit laptop sale (perpetual inventory)",
    descriptionAr:
      "بعنا لابتوبات تكلفتها بالمخزن 42,000.00 بسعر 60,000.00 (العميل دفع 20,000.00 كاش والباقي 40,000.00 آجل).",
    descriptionEn:
      "Sold laptops with a cost of 42,000.00 for 60,000.00 (customer paid 20,000.00 cash and 40,000.00 on credit).",
    accountDeltas: [
      { code: "1010", nameAr: "الصندوق", deltaMinor: 2000000 },
      { code: "1030", nameAr: "العملاء", deltaMinor: 4000000 },
      { code: "1040", nameAr: "المخزون", deltaMinor: -4200000 },
      { code: "4010", nameAr: "إيرادات المبيعات", deltaMinor: 6000000 },
      { code: "5010", nameAr: "تكلفة البضاعة المباعة", deltaMinor: 4200000 },
    ],
    bucketDeltas: {
      assets: 1800000,
      liabilities: 0,
      equity: 1800000,
      revenue: 6000000,
      expenses: 4200000,
      netProfit: 1800000,
      actualCash: 2000000,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "الربح ≠ الكاش!",
    divergenceTitleEn: "Profit ≠ Cash!",
    toneVariants: {
      colleague:
        "الربح 18,000.00 والكاش اللي دخل 20,000.00، والعميل مديننا بـ 40,000.00! الربح ≠ الكاش.",
      calm_lecturer:
        "البيع يثبت الإيراد والتكلفة، ويزيد الأصول بمقدار صافي الربح. الكاش المتحصّل أقل من الإيراد بسبب البيع الآجل.",
      direct_pro:
        "Profit 18,000.00 = Sales 60,000.00 − COGS 42,000.00; Cash received 20,000.00; AR 40,000.00.",
    },
    journalLines: [
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 2000000, creditMinor: 0 },
      { accountCode: "1030", nameAr: "العملاء", debitMinor: 4000000, creditMinor: 0 },
      { accountCode: "4010", nameAr: "إيرادات المبيعات", debitMinor: 0, creditMinor: 6000000 },
      { accountCode: "5010", nameAr: "تكلفة البضاعة المباعة", debitMinor: 4200000, creditMinor: 0 },
      { accountCode: "1040", nameAr: "المخزون", debitMinor: 0, creditMinor: 4200000 },
    ],
    journalNoteAr: "بيع بضاعة: إثبات الإيراد والعملاء، وإثبات التكلفة وتخفيض المخزون (جرد مستمر).",
  },
  {
    id: "collect_ar_bank",
    order: 4,
    titleAr: "تحصيل جزء من فاتورة عميل بالبنك",
    titleEn: "Collect part of a customer invoice via bank",
    descriptionAr:
      "العميل حوّل 20,000.00 جنيه على حسابنا بالبنك سدادًا لجزء من الفاتورة الآجلة السابقة.",
    descriptionEn:
      "The customer transferred 20,000.00 EGP to our bank account to settle part of the previous credit invoice.",
    accountDeltas: [
      { code: "1020", nameAr: "البنك", deltaMinor: 2000000 },
      { code: "1030", nameAr: "العملاء", deltaMinor: -2000000 },
    ],
    bucketDeltas: {
      assets: 0,
      liabilities: 0,
      equity: 0,
      revenue: 0,
      expenses: 0,
      netProfit: 0,
      actualCash: 2000000,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "الكاش زاد والربح ثابت!",
    divergenceTitleEn: "Cash rose, profit unchanged!",
    toneVariants: {
      colleague:
        "البنك زاد 20,000.00، بس الربح صفر! التحصيل مش إيراد جديد.",
      calm_lecturer:
        "تحصيل رصيد العميل ينقص المدينون ويزيد البنك، ولا يؤثر على الإيراد أو الربح.",
      direct_pro:
        "Dr Bank 20,000.00, Cr AR 20,000.00. Cash +20,000.00, Profit 0.00.",
    },
    journalLines: [
      { accountCode: "1020", nameAr: "البنك", debitMinor: 2000000, creditMinor: 0 },
      { accountCode: "1030", nameAr: "العملاء", debitMinor: 0, creditMinor: 2000000 },
    ],
    journalNoteAr: "تحصيل عميل: مدين البنك، دائن العملاء.",
  },
  {
    id: "buy_fixed_asset_cash",
    order: 5,
    titleAr: "شراء طابعة ليزر للمكتب كاش",
    titleEn: "Laser printer purchase for office cash",
    descriptionAr:
      "اشترينا طابعة ليزر لاستخدام المكتب نفسه (مش للبيع) بـ 12,000.00 جنيه كاش من الخزينة.",
    descriptionEn:
      "Bought a laser printer for the office (not for resale) for 12,000.00 EGP in cash from the cash box.",
    accountDeltas: [
      { code: "1050", nameAr: "الأصول الثابتة", deltaMinor: 1200000 },
      { code: "1010", nameAr: "الصندوق", deltaMinor: -1200000 },
    ],
    bucketDeltas: {
      assets: 0,
      liabilities: 0,
      equity: 0,
      revenue: 0,
      expenses: 0,
      netProfit: 0,
      actualCash: -1200000,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "الكاش نقص والربح ثابت!",
    divergenceTitleEn: "Cash fell, profit unchanged!",
    toneVariants: {
      colleague:
        "الصندوق نقص 12,000.00، بس الربح صفر! اشترينا أصل مش مصروف فوري.",
      calm_lecturer:
        "شراء أصل ثابت كاش هو مبادلة أصل بأصل: تنقص النقدية وتزيد الأصول الثابتة، ولا يظهر كمصروف فوري.",
      direct_pro:
        "Dr Fixed Assets 12,000.00, Cr Cash 12,000.00. Cash −12,000.00, Profit 0.00.",
    },
    journalLines: [
      { accountCode: "1050", nameAr: "الأصول الثابتة", debitMinor: 1200000, creditMinor: 0 },
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 0, creditMinor: 1200000 },
    ],
    journalNoteAr: "شراء أصل ثابت كاش: مدين الأصول الثابتة، دائن الصندوق.",
  },
  {
    id: "pay_rent_bank",
    order: 6,
    titleAr: "دفع إيجار المقر عن الشهر",
    titleEn: "Pay monthly office rent via bank",
    descriptionAr:
      "حوّلنا من البنك 8,000.00 جنيه قيمة إيجار المقر والمخزن عن الشهر الحالي.",
    descriptionEn:
      "Transferred 8,000.00 EGP from the bank as rent for the office and warehouse for the current month.",
    accountDeltas: [
      { code: "5030", nameAr: "الإيجار", deltaMinor: 800000 },
      { code: "1020", nameAr: "البنك", deltaMinor: -800000 },
    ],
    bucketDeltas: {
      assets: -800000,
      liabilities: 0,
      equity: -800000,
      revenue: 0,
      expenses: 800000,
      netProfit: -800000,
      actualCash: -800000,
      capital: 0,
    },
    isDivergent: false,
    toneVariants: {
      colleague:
        "دفعنا الإيجار من البنك، فالربح والكاش نقصوا بنفس المبلغ.",
      calm_lecturer:
        "مصروف الإيجار المستحق ومدفوع نقديًا يقلل الربح ويقلل الكاش بالمقدار نفسه.",
      direct_pro:
        "Dr Rent 8,000.00, Cr Bank 8,000.00. Profit −8,000.00, Cash −8,000.00.",
    },
    journalLines: [
      { accountCode: "5030", nameAr: "الإيجار", debitMinor: 800000, creditMinor: 0 },
      { accountCode: "1020", nameAr: "البنك", debitMinor: 0, creditMinor: 800000 },
    ],
    journalNoteAr: "دفع إيجار: مدين الإيجار، دائن البنك.",
  },
  {
    id: "accrue_utilities",
    order: 7,
    titleAr: "فاتورة كهرباء تخص الشهر ولم تُدفع بعد",
    titleEn: "Utilities expense accrued but unpaid",
    descriptionAr:
      "وصلت فاتورة كهرباء الشهر بـ 1,500.00 جنيه ولسه هتتدفع الأسبوع الجاي.",
    descriptionEn:
      "The month's electricity bill of 1,500.00 EGP arrived but will be paid next week.",
    accountDeltas: [
      { code: "5040", nameAr: "الكهرباء والمرافق", deltaMinor: 150000 },
      { code: "2020", nameAr: "مصروفات مستحقة", deltaMinor: 150000 },
    ],
    bucketDeltas: {
      assets: 0,
      liabilities: 150000,
      equity: -150000,
      revenue: 0,
      expenses: 150000,
      netProfit: -150000,
      actualCash: 0,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "الربح نقص والكاش ثابت!",
    divergenceTitleEn: "Profit fell, cash unchanged!",
    toneVariants: {
      colleague:
        "فاتورة الكهرباء مستجلة ولسه الفلوس مش طالعوا، فالربح نقص 1,500 والكاش زي ما هو!",
      calm_lecturer:
        "مبدأ الاستحقاق: يُسجَّل المصروف في فترة الاستفادة حتى لو تأخر السداد، فيزيد المصروف والالتزام وينقص الربح دون حركة نقدية.",
      direct_pro:
        "Dr Utilities 1,500.00, Cr Accrued 1,500.00. Profit −1,500.00, Cash 0.00 (accrual).",
    },
    journalLines: [
      { accountCode: "5040", nameAr: "الكهرباء والمرافق", debitMinor: 150000, creditMinor: 0 },
      { accountCode: "2020", nameAr: "مصروفات مستحقة", debitMinor: 0, creditMinor: 150000 },
    ],
    journalNoteAr: "استحقاق مصروف كهرباء: مدين المصروف، دائن المصروفات المستحقة.",
  },
  {
    id: "sales_return_credit",
    order: 8,
    titleAr: "مرتجع مبيعات من عميل (بضاعة سليمة)",
    titleEn: "Credit sales return (sound goods)",
    descriptionAr:
      "العميل رجّع أجهزة سليمة بقيمة بيع 10,000.00 (تكلفتها بالمخزن 7,000.00) اتخصمت من حسابه الآجل.",
    descriptionEn:
      "The customer returned sound goods with a selling price of 10,000.00 (cost 7,000.00), deducted from their credit account.",
    accountDeltas: [
      { code: "4020", nameAr: "مردودات المبيعات", deltaMinor: 1000000 },
      { code: "1030", nameAr: "العملاء", deltaMinor: -1000000 },
      { code: "1040", nameAr: "المخزون", deltaMinor: 700000 },
      { code: "5010", nameAr: "تكلفة البضاعة المباعة", deltaMinor: -700000 },
    ],
    bucketDeltas: {
      assets: -300000,
      liabilities: 0,
      equity: -300000,
      revenue: -1000000,
      expenses: -700000,
      netProfit: -300000,
      actualCash: 0,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "الربح نقص والكاش ثابت!",
    divergenceTitleEn: "Profit fell, cash unchanged!",
    toneVariants: {
      colleague:
        "المرتجع قلل الربح 3,000 بس الكاش ما تحركش، لأن المرتجع آجل والبضاعة رجعت المخزن.",
      calm_lecturer:
        "مرتجع المبيعات يقلل صافي الإيراد والمدينون، بينما تُعاد المخزون وتُعكس التكلفة؛ ينقص الربح بقدر هامش الربح دون حركة نقدية.",
      direct_pro:
        "Dr Sales Returns 10,000.00, Dr Inventory 7,000.00; Cr AR 10,000.00, Cr COGS 7,000.00. Profit −3,000.00, Cash 0.00.",
    },
    journalLines: [
      { accountCode: "4020", nameAr: "مردودات المبيعات", debitMinor: 1000000, creditMinor: 0 },
      { accountCode: "1030", nameAr: "العملاء", debitMinor: 0, creditMinor: 1000000 },
      { accountCode: "1040", nameAr: "المخزون", debitMinor: 700000, creditMinor: 0 },
      { accountCode: "5010", nameAr: "تكلفة البضاعة المباعة", debitMinor: 0, creditMinor: 700000 },
    ],
    journalNoteAr: "مرتجع مبيعات: عكس الإيراد والمدينون، وإعادة المخزون وعكس التكلفة.",
  },
  {
    id: "cost_freight_in",
    order: 9,
    titleAr: "تحميل مصروفات الشحن على تكلفة البضاعة",
    titleEn: "Loading freight into inventory cost",
    descriptionAr:
      "دفعنا 5,000.00 شحن لوصول بضاعة EMG Trading — الشحن جزء من تكلفة المخزون مش مصروف فترة.",
    descriptionEn:
      "Paid 5,000.00 freight to receive EMG Trading goods — freight is part of inventory cost, not a period expense.",
    accountDeltas: [
      { code: "1040", nameAr: "المخزون", deltaMinor: 500000 },
      { code: "1010", nameAr: "الصندوق", deltaMinor: -500000 },
    ],
    bucketDeltas: {
      assets: 0,
      liabilities: 0,
      equity: 0,
      revenue: 0,
      expenses: 0,
      netProfit: 0,
      actualCash: -500000,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "المصروف اتحوّل لأصل!",
    divergenceTitleEn: "The expense became an asset!",
    toneVariants: {
      colleague:
        "الـ 5,000 ما نقصوش الربح دلوقتي، اتحطوا على المخزون وهيتنقلوا للتكلفة لما نبيع.",
      calm_lecturer:
        "تكاليف الوصول (الشحن) تُرسمل في المخزون؛ لا أثر على الدخل حتى البيع، بينما ينقص الكاش فورًا.",
      direct_pro:
        "Dr Inventory 5,000.00, Cr Cash 5,000.00. Assets 0.00, Profit 0.00, Cash −5,000.00.",
    },
    journalLines: [
      { accountCode: "1040", nameAr: "المخزون", debitMinor: 500000, creditMinor: 0 },
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 0, creditMinor: 500000 },
    ],
    journalNoteAr: "شحن داخلي: زيادة المخزون ونقص الصندوق (تكلفة قابلة للبيع).",
  },
  {
    id: "cost_salaries_period",
    order: 10,
    titleAr: "صرف رواتب موظفي المبيعات",
    titleEn: "Paying sales staff salaries",
    descriptionAr:
      "صرفنا 12,000.00 رواتب لموظفي المبيعات كاش — مصروف فترة بيقلل الربح فورًا.",
    descriptionEn:
      "Paid 12,000.00 sales staff salaries in cash — a period expense that cuts profit immediately.",
    accountDeltas: [
      { code: "5020", nameAr: "الرواتب", deltaMinor: 1200000 },
      { code: "1010", nameAr: "الصندوق", deltaMinor: -1200000 },
    ],
    bucketDeltas: {
      assets: -1200000,
      liabilities: 0,
      equity: -1200000,
      revenue: 0,
      expenses: 1200000,
      netProfit: -1200000,
      actualCash: -1200000,
      capital: 0,
    },
    isDivergent: false,
    toneVariants: {
      colleague: "الرواتب مصروف فترة: الربح نزل 12,000 والكاش نزل 12,000 مع بعض.",
      calm_lecturer:
        "رواتب البيع مصروف فترة يُحمّل على الدخل بالكامل في الفترة؛ ينقص الربح والكاش معًا.",
      direct_pro:
        "Dr Salaries 12,000.00, Cr Cash 12,000.00. Profit −12,000.00, Cash −12,000.00.",
    },
    journalLines: [
      { accountCode: "5020", nameAr: "الرواتب", debitMinor: 1200000, creditMinor: 0 },
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 0, creditMinor: 1200000 },
    ],
    journalNoteAr: "رواتب فترة: مصروف يقلل الربح والكاش معًا.",
  },
  {
    id: "tax_vat_output",
    order: 11,
    titleAr: "بيع شامل ضريبة القيمة المضافة",
    titleEn: "Sale inclusive of VAT",
    descriptionAr:
      "بعنا أجهزة بـ 11,400.00 شامل الضريبة (صافي 10,000.00 + ضريبة 1,400.00) كاش.",
    descriptionEn:
      "Sold devices for 11,400.00 inclusive of VAT (net 10,000.00 + tax 1,400.00) in cash.",
    accountDeltas: [
      { code: "1010", nameAr: "الصندوق", deltaMinor: 1140000 },
      { code: "4010", nameAr: "إيرادات المبيعات", deltaMinor: 1000000 },
      { code: "2030", nameAr: "ضرائب مستحقة", deltaMinor: 140000 },
    ],
    bucketDeltas: {
      assets: 1140000,
      liabilities: 140000,
      equity: 1000000,
      revenue: 1000000,
      expenses: 0,
      netProfit: 1000000,
      actualCash: 1140000,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "الضريبة مش إيراد!",
    divergenceTitleEn: "VAT is not revenue!",
    toneVariants: {
      colleague:
        "الـ 1,400 دول بتوع مصلحة الضرائب مش ربحنا — ربحنا 10,000 بس والباقي التزام.",
      calm_lecturer:
        "ضريبة المخرجات التزام وليست إيرادًا؛ يُثبت صافي البيع إيرادًا والضريبة مستحقة.",
      direct_pro:
        "Dr Cash 11,400.00; Cr Sales 10,000.00, Cr VAT Payable 1,400.00. Profit 10,000.00.",
    },
    journalLines: [
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 1140000, creditMinor: 0 },
      { accountCode: "4010", nameAr: "إيرادات المبيعات", debitMinor: 0, creditMinor: 1000000 },
      { accountCode: "2030", nameAr: "ضرائب مستحقة", debitMinor: 0, creditMinor: 140000 },
    ],
    journalNoteAr: "بيع شامل الضريبة: إثبات الصافي إيرادًا والضريبة التزامًا.",
  },
  {
    id: "tax_vat_input",
    order: 12,
    titleAr: "شراء بضاعة شامل الضريبة",
    titleEn: "Purchase inclusive of VAT",
    descriptionAr:
      "اشترينا بضاعة بـ 11,400.00 شامل الضريبة (صافي 10,000.00 + مدخلات 1,400.00) كاش.",
    descriptionEn:
      "Purchased goods for 11,400.00 inclusive of VAT (net 10,000.00 + input 1,400.00) in cash.",
    accountDeltas: [
      { code: "1040", nameAr: "المخزون", deltaMinor: 1000000 },
      { code: "2031", nameAr: "ضريبة مدخلات (تدريبية)", deltaMinor: 140000 },
      { code: "1010", nameAr: "الصندوق", deltaMinor: -1140000 },
    ],
    bucketDeltas: {
      assets: -140000,
      liabilities: -140000,
      equity: 0,
      revenue: 0,
      expenses: 0,
      netProfit: 0,
      actualCash: -1140000,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "المدخلات بتتخصم!",
    divergenceTitleEn: "Input VAT is recoverable!",
    toneVariants: {
      colleague:
        "الـ 1,400 مدخلات هنخصمها من مخرجاتنا لما نقدم الإقرار — مش مصروف ولا ربح.",
      calm_lecturer:
        "ضريبة المدخلات تُسترد عند الإقرار؛ المخزون يُثبت بالصافي ولا أثر على الدخل.",
      direct_pro:
        "Dr Inventory 10,000.00, Dr Input VAT 1,400.00; Cr Cash 11,400.00. Profit 0.00.",
    },
    journalLines: [
      { accountCode: "1040", nameAr: "المخزون", debitMinor: 1000000, creditMinor: 0 },
      { accountCode: "2031", nameAr: "ضريبة مدخلات (تدريبية)", debitMinor: 140000, creditMinor: 0 },
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 0, creditMinor: 1140000 },
    ],
    journalNoteAr: "شراء شامل الضريبة: المخزون بالصافي والمدخلات تُخصم لاحقًا.",
  },
  {
    id: "payroll_salary_net",
    order: 13,
    titleAr: "صرف رواتب صافية بعد خصم التأمينات",
    titleEn: "Net salary payout after insurance",
    descriptionAr:
      "رواتب إجمالية 20,000.00: صافي 17,000.00 كاش وحصة التأمينات 3,000.00 مستحقة.",
    descriptionEn:
      "Gross salaries 20,000.00: net 17,000.00 in cash and 3,000.00 social insurance accrued.",
    accountDeltas: [
      { code: "5020", nameAr: "الرواتب", deltaMinor: 2000000 },
      { code: "1010", nameAr: "الصندوق", deltaMinor: -1700000 },
      { code: "2020", nameAr: "مصروفات مستحقة", deltaMinor: 300000 },
    ],
    bucketDeltas: {
      assets: -1700000,
      liabilities: 300000,
      equity: -2000000,
      revenue: 0,
      expenses: 2000000,
      netProfit: -2000000,
      actualCash: -1700000,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "الربح نقص أكتر من الكاش!",
    divergenceTitleEn: "Profit fell more than cash!",
    toneVariants: {
      colleague:
        "المصروف 20,000 والكاش اللي خرج 17,000 بس — الـ 3,000 لسه مستحقة ومش مدفوعة.",
      calm_lecturer:
        "يُثبت إجمالي الأجر مصروفًا، والصافي كاشًا، وحصة التأمينات التزامًا مستحقًا.",
      direct_pro:
        "Dr Salaries 20,000.00; Cr Cash 17,000.00, Cr Accrued 3,000.00. Profit −20,000.00.",
    },
    journalLines: [
      { accountCode: "5020", nameAr: "الرواتب", debitMinor: 2000000, creditMinor: 0 },
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 0, creditMinor: 1700000 },
      { accountCode: "2020", nameAr: "مصروفات مستحقة", debitMinor: 0, creditMinor: 300000 },
    ],
    journalNoteAr: "رواتب مع خصم: إثبات إجمالي المصروف والصافي كاش والمستحق التزامًا.",
  },
  {
    id: "payroll_social_payment",
    order: 14,
    titleAr: "سداد التأمينات المستحقة للبنك",
    titleEn: "Paying accrued social insurance",
    descriptionAr:
      "سددنا 3,000.00 تأمينات مستحقة من البنك — الكاش نزل من غير مصروف جديد.",
    descriptionEn:
      "Paid 3,000.00 accrued social insurance from the bank — cash fell with no new expense.",
    accountDeltas: [
      { code: "2020", nameAr: "مصروفات مستحقة", deltaMinor: -300000 },
      { code: "1020", nameAr: "البنك", deltaMinor: -300000 },
    ],
    bucketDeltas: {
      assets: -300000,
      liabilities: -300000,
      equity: 0,
      revenue: 0,
      expenses: 0,
      netProfit: 0,
      actualCash: -300000,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "السداد مش مصروف!",
    divergenceTitleEn: "Payment is not a new expense!",
    toneVariants: {
      colleague:
        "المصروف اتسجل لما استحقينا الرواتب — السداد دلوقتي بيقلل الكاش والالتزام بس.",
      calm_lecturer:
        "سداد المستحق يُنقص الالتزام والكاش دون أثر على الدخل؛ المصروف سبق الاعتراف به.",
      direct_pro:
        "Dr Accrued 3,000.00, Cr Bank 3,000.00. Profit 0.00, Cash −3,000.00.",
    },
    journalLines: [
      { accountCode: "2020", nameAr: "مصروفات مستحقة", debitMinor: 300000, creditMinor: 0 },
      { accountCode: "1020", nameAr: "البنك", debitMinor: 0, creditMinor: 300000 },
    ],
    journalNoteAr: "سداد مستحق: نقص الالتزام والبنك من غير أثر على الدخل.",
  },
  {
    id: "man_special_order",
    order: 15,
    titleAr: "قبول طلب خاص بسعر أقل من التكلفة الكاملة",
    titleEn: "Special order below full cost",
    descriptionAr:
      "طلب خاص 50 وحدة بسعر 180.00 (المتغيرة 150.00) كاش — بيغطي المتغيرة وجزء من الثابتة.",
    descriptionEn:
      "Special order of 50 units at 180.00 (variable 150.00) in cash — covers variable cost plus part of fixed.",
    accountDeltas: [
      { code: "1010", nameAr: "الصندوق", deltaMinor: 900000 },
      { code: "4010", nameAr: "إيرادات المبيعات", deltaMinor: 900000 },
      { code: "5010", nameAr: "تكلفة البضاعة المباعة", deltaMinor: 750000 },
      { code: "1040", nameAr: "المخزون", deltaMinor: -750000 },
    ],
    bucketDeltas: {
      assets: 150000,
      liabilities: 0,
      equity: 150000,
      revenue: 900000,
      expenses: 750000,
      netProfit: 150000,
      actualCash: 900000,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "أقل من التكلفة الكاملة بس كسبان!",
    divergenceTitleEn: "Below full cost but still profitable!",
    toneVariants: {
      colleague:
        "كل وحدة جابت 30 هامش مساهمة — الـ 1,500 دول بيغطوا جزء من الثابتة فالطلب كسبان.",
      calm_lecturer:
        "الطلب الخاص يُقبل ما دام هامش المساهمة موجبًا؛ التكاليف الثابتة لا تتغير بالطلب.",
      direct_pro:
        "Dr Cash 9,000.00, Cr Sales 9,000.00; Dr COGS 7,500.00, Cr Inventory 7,500.00. Profit 1,500.00.",
    },
    journalLines: [
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 900000, creditMinor: 0 },
      { accountCode: "4010", nameAr: "إيرادات المبيعات", debitMinor: 0, creditMinor: 900000 },
      { accountCode: "5010", nameAr: "تكلفة البضاعة المباعة", debitMinor: 750000, creditMinor: 0 },
      { accountCode: "1040", nameAr: "المخزون", debitMinor: 0, creditMinor: 750000 },
    ],
    journalNoteAr: "طلب خاص: إثبات البيع والتكلفة المتغيرة فقط (الثابتة لا تتغير).",
  },
  {
    id: "man_target_pricing",
    order: 16,
    titleAr: "تسعير بهامش مستهدف 30%",
    titleEn: "Pricing at a 30% margin target",
    descriptionAr:
      "وحدة تكلفتها 7,000.00 اتسعرت بهامش 30% على السعر = 10,000.00 واتباعت كاش.",
    descriptionEn:
      "A unit costing 7,000.00 was priced at a 30% margin on price = 10,000.00 and sold in cash.",
    accountDeltas: [
      { code: "1010", nameAr: "الصندوق", deltaMinor: 1000000 },
      { code: "4010", nameAr: "إيرادات المبيعات", deltaMinor: 1000000 },
      { code: "5010", nameAr: "تكلفة البضاعة المباعة", deltaMinor: 700000 },
      { code: "1040", nameAr: "المخزون", deltaMinor: -700000 },
    ],
    bucketDeltas: {
      assets: 300000,
      liabilities: 0,
      equity: 300000,
      revenue: 1000000,
      expenses: 700000,
      netProfit: 300000,
      actualCash: 1000000,
      capital: 0,
    },
    isDivergent: false,
    toneVariants: {
      colleague: "السعر = التكلفة ÷ (1 − الهامش) = 7,000 ÷ 0.7 = 10,000 والربح 3,000.",
      calm_lecturer:
        "الهامش يُقاس على السعر؛ السعر المستهدف يساوي التكلفة مقسومة على (1 − الهامش).",
      direct_pro:
        "Price = 7,000.00 ÷ (1 − 30%) = 10,000.00. Profit 3,000.00.",
    },
    journalLines: [
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 1000000, creditMinor: 0 },
      { accountCode: "4010", nameAr: "إيرادات المبيعات", debitMinor: 0, creditMinor: 1000000 },
      { accountCode: "5010", nameAr: "تكلفة البضاعة المباعة", debitMinor: 700000, creditMinor: 0 },
      { accountCode: "1040", nameAr: "المخزون", debitMinor: 0, creditMinor: 700000 },
    ],
    journalNoteAr: "تسعير بهامش: السعر = التكلفة ÷ (1 − الهامش).",
  },
  {
    id: "corp_partner_capital",
    order: 17,
    titleAr: "دخول شريك برأس مال",
    titleEn: "Partner capital contribution",
    descriptionAr:
      "شريك جديد دخل EMG Trading بـ 500,000.00 في البنك مقابل حصة رأس مال.",
    descriptionEn:
      "A new partner joined EMG Trading with 500,000.00 in the bank for a capital share.",
    accountDeltas: [
      { code: "1020", nameAr: "البنك", deltaMinor: 50000000 },
      { code: "3010", nameAr: "رأس المال", deltaMinor: 50000000 },
    ],
    bucketDeltas: {
      assets: 50000000,
      liabilities: 0,
      equity: 50000000,
      revenue: 0,
      expenses: 0,
      netProfit: 0,
      actualCash: 50000000,
      capital: 50000000,
    },
    isDivergent: true,
    divergenceTitleAr: "رأس الشريك مش إيراد!",
    divergenceTitleEn: "Partner capital is not revenue!",
    toneVariants: {
      colleague:
        "الـ 500,000 دول حصة شريك في الملكية مش مبيعات — الربح صفر والملكية زادت.",
      calm_lecturer:
        "مساهمة الشريك تمويل مالكين يزيد الأصول والملكية دون إيراد أو ربح.",
      direct_pro:
        "Dr Bank 500,000.00, Cr Capital 500,000.00. Profit 0.00, Equity +500,000.00.",
    },
    journalLines: [
      { accountCode: "1020", nameAr: "البنك", debitMinor: 50000000, creditMinor: 0 },
      { accountCode: "3010", nameAr: "رأس المال", debitMinor: 0, creditMinor: 50000000 },
    ],
    journalNoteAr: "تكوين شراكة: زيادة البنك ورأس المال (تمويل مالكين).",
  },
  {
    id: "corp_profit_distribution",
    order: 18,
    titleAr: "إعلان توزيع أرباح على الشركاء",
    titleEn: "Declaring partner profit distribution",
    descriptionAr:
      "أعلنا توزيع أرباح 100,000.00 على الشركاء (مستحقة ولم تُدفع بعد).",
    descriptionEn:
      "Declared a 100,000.00 profit distribution to partners (accrued, not yet paid).",
    accountDeltas: [
      { code: "3020", nameAr: "الأرباح المحتجزة", deltaMinor: -10000000 },
      { code: "2020", nameAr: "مصروفات مستحقة", deltaMinor: 10000000 },
    ],
    bucketDeltas: {
      assets: 0,
      liabilities: 10000000,
      equity: -10000000,
      revenue: 0,
      expenses: 0,
      netProfit: 0,
      actualCash: 0,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "التوزيع مش مصروف!",
    divergenceTitleEn: "Distribution is not an expense!",
    toneVariants: {
      colleague:
        "الأرباح اتوزعت على الشركاء — حقوق الملكية قلت والالتزام زاد، والدخل ما اتأثرش.",
      calm_lecturer:
        "توزيع الأرباح يُنقص الأرباح المحتجزة ويُنشئ التزامًا؛ لا يُعترف به مصروفًا في الدخل.",
      direct_pro:
        "Dr Retained Earnings 100,000.00, Cr Accrued 100,000.00. Profit 0.00, Equity −100,000.00.",
    },
    journalLines: [
      { accountCode: "3020", nameAr: "الأرباح المحتجزة", debitMinor: 10000000, creditMinor: 0 },
      { accountCode: "2020", nameAr: "مصروفات مستحقة", debitMinor: 0, creditMinor: 10000000 },
    ],
    journalNoteAr: "توزيع أرباح: نقص الأرباح المحتجزة وزيادة المستحق (مش مصروف دخل).",
  },
  {
    id: "fin_bank_fee",
    order: 19,
    titleAr: "رسوم بنكية شهرية",
    titleEn: "Monthly bank charges",
    descriptionAr:
      "البنك خصم 2,000.00 رسوم شهرية من حساب EMG Trading.",
    descriptionEn:
      "The bank deducted 2,000.00 monthly charges from the EMG Trading account.",
    accountDeltas: [
      { code: "5060", nameAr: "مصروفات إدارية", deltaMinor: 200000 },
      { code: "1020", nameAr: "البنك", deltaMinor: -200000 },
    ],
    bucketDeltas: {
      assets: -200000,
      liabilities: 0,
      equity: -200000,
      revenue: 0,
      expenses: 200000,
      netProfit: -200000,
      actualCash: -200000,
      capital: 0,
    },
    isDivergent: false,
    toneVariants: {
      colleague: "رسوم البنك مصروف إداري: الربح والبنك نزلوا 2,000 مع بعض.",
      calm_lecturer:
        "رسوم البنك مصروف فترة يُعترف به فورًا؛ ينقص الربح والكاش معًا.",
      direct_pro:
        "Dr Admin Expenses 2,000.00, Cr Bank 2,000.00. Profit −2,000.00.",
    },
    journalLines: [
      { accountCode: "5060", nameAr: "مصروفات إدارية", debitMinor: 200000, creditMinor: 0 },
      { accountCode: "1020", nameAr: "البنك", debitMinor: 0, creditMinor: 200000 },
    ],
    journalNoteAr: "رسوم بنكية: مصروف إداري يقلل الربح والبنك.",
  },
  {
    id: "fin_depreciation",
    order: 20,
    titleAr: "إهلاك شهري للأصول الثابتة",
    titleEn: "Monthly depreciation",
    descriptionAr:
      "إهلاك 5,000.00 عن الطابعات والمعدات — مصروف من غير أي كاش.",
    descriptionEn:
      "Depreciation of 5,000.00 on printers and equipment — an expense with no cash.",
    accountDeltas: [
      { code: "5050", nameAr: "مصروف الإهلاك", deltaMinor: 500000 },
      { code: "1060", nameAr: "مجمع الإهلاك", deltaMinor: 500000 },
    ],
    bucketDeltas: {
      assets: -500000,
      liabilities: 0,
      equity: -500000,
      revenue: 0,
      expenses: 500000,
      netProfit: -500000,
      actualCash: 0,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "مصروف من غير كاش!",
    divergenceTitleEn: "Expense without cash!",
    toneVariants: {
      colleague:
        "الـ 5,000 قللوا الربح بس الكاش ما اتحركش — الأصل قيمته قلت بالمجمع.",
      calm_lecturer:
        "الإهلاك يوزع تكلفة الأصل على عمره الإنتاجي؛ ينقص الربح وصافي الأصول دون حركة نقدية.",
      direct_pro:
        "Dr Depreciation 5,000.00, Cr Accumulated Depreciation 5,000.00. Profit −5,000.00, Cash 0.00.",
    },
    journalLines: [
      { accountCode: "5050", nameAr: "مصروف الإهلاك", debitMinor: 500000, creditMinor: 0 },
      { accountCode: "1060", nameAr: "مجمع الإهلاك", debitMinor: 0, creditMinor: 500000 },
    ],
    journalNoteAr: "إهلاك: مصروف يقلل الربح ومجمع الإهلاك يقلل صافي الأصول.",
  },
  {
    id: "core_petty_cash",
    order: 21,
    titleAr: "صرف عهدة نقدية",
    titleEn: "Petty cash advance",
    descriptionAr:
      "صرفنا 10,000.00 عهدة نقدية من الصندوق الرئيسي لموظف المشتريات.",
    descriptionEn:
      "Advanced 10,000.00 petty cash from the main cash box to the purchasing employee.",
    accountDeltas: [
      { code: "1011", nameAr: "العُهد النقدية", deltaMinor: 1000000 },
      { code: "1010", nameAr: "الصندوق", deltaMinor: -1000000 },
    ],
    bucketDeltas: {
      assets: 0,
      liabilities: 0,
      equity: 0,
      revenue: 0,
      expenses: 0,
      netProfit: 0,
      actualCash: -1000000,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "الكاش اتنقل مش اتصرف!",
    divergenceTitleEn: "Cash moved, not spent!",
    toneVariants: {
      colleague:
        "الفلوس لسه موجودة بس في عهدة — الأصول والربح ما اتغيروش، الصندوق الرئيسي بس نقص.",
      calm_lecturer:
        "العهدة نقل داخلي بين حسابات الأصول؛ لا أثر على الربح أو إجمالي الأصول.",
      direct_pro:
        "Dr Petty Cash 10,000.00, Cr Cash 10,000.00. Assets 0.00, Profit 0.00.",
    },
    journalLines: [
      { accountCode: "1011", nameAr: "العُهد النقدية", debitMinor: 1000000, creditMinor: 0 },
      { accountCode: "1010", nameAr: "الصندوق", debitMinor: 0, creditMinor: 1000000 },
    ],
    journalNoteAr: "عهدة: نقل كاش من الصندوق الرئيسي لعهدة (أصلين).",
  },
  {
    id: "core_discount_earned",
    order: 22,
    titleAr: "خصم مكتسب من مورد",
    titleEn: "Discount earned from a supplier",
    descriptionAr:
      "المورد منحنا خصم 2,000.00 على فاتورة بضاعة — ربح من غير كاش.",
    descriptionEn:
      "The supplier granted a 2,000.00 discount on a goods invoice — profit without cash.",
    accountDeltas: [
      { code: "2010", nameAr: "الموردون", deltaMinor: -200000 },
      { code: "5015", nameAr: "خصم مكتسب", deltaMinor: -200000 },
    ],
    bucketDeltas: {
      assets: 0,
      liabilities: -200000,
      equity: 200000,
      revenue: 0,
      expenses: -200000,
      netProfit: 200000,
      actualCash: 0,
      capital: 0,
    },
    isDivergent: true,
    divergenceTitleAr: "ربح من غير كاش!",
    divergenceTitleEn: "Profit without cash!",
    toneVariants: {
      colleague:
        "الخصم قلل ديننا وزود ربحنا 2,000 من غير ما كاش يدخل — المورد هو اللي كسبنا.",
      calm_lecturer:
        "الخصم المكتسب يُعترف به إيرادًا (عكس مصروف)؛ ينقص الالتزام ويزيد الربح دون كاش.",
      direct_pro:
        "Dr AP 2,000.00, Cr Discount Earned 2,000.00. Profit +2,000.00, Cash 0.00.",
    },
    journalLines: [
      { accountCode: "2010", nameAr: "الموردون", debitMinor: 200000, creditMinor: 0 },
      { accountCode: "5015", nameAr: "خصم مكتسب", debitMinor: 0, creditMinor: 200000 },
    ],
    journalNoteAr: "خصم مكتسب: نقص الموردين وزيادة الربح (عكس مصروف).",
  },
];

/* Track + lesson linkage for every impact situation (7 academy tracks). */
export interface ImpactEventMeta {
  trackId: TrackId;
  lessonId?: string;
}

export const IMPACT_EVENT_META: Record<string, ImpactEventMeta> = {
  cap_deposit: { trackId: "core", lessonId: "lesson_1_equation" },
  buy_inventory_credit: { trackId: "financial", lessonId: "lesson_2_inventory" },
  sell_mixed_perpetual: { trackId: "financial", lessonId: "lesson_2_trading_cogs" },
  collect_ar_bank: { trackId: "financial", lessonId: "lesson_2_ar_ap" },
  buy_fixed_asset_cash: { trackId: "financial", lessonId: "lesson_2_financing_ops" },
  pay_rent_bank: { trackId: "core", lessonId: "lesson_1_debit_credit" },
  accrue_utilities: { trackId: "financial", lessonId: "lesson_2_adjustments" },
  sales_return_credit: { trackId: "financial", lessonId: "lesson_2_ar_ap" },
  cost_freight_in: { trackId: "cost", lessonId: "lesson_cost_01_foundations" },
  cost_salaries_period: { trackId: "cost", lessonId: "lesson_cost_05_labor" },
  tax_vat_output: { trackId: "tax", lessonId: "lesson_tax_01_vat_basics" },
  tax_vat_input: { trackId: "tax", lessonId: "lesson_tax_01_vat_basics" },
  payroll_salary_net: { trackId: "payroll", lessonId: "lesson_tax_06_income_withholding" },
  payroll_social_payment: { trackId: "payroll" },
  man_special_order: { trackId: "managerial", lessonId: "lesson_man_02_advanced_cvp" },
  man_target_pricing: { trackId: "managerial", lessonId: "lesson_man_04_pricing" },
  corp_partner_capital: { trackId: "corporate", lessonId: "lesson_corp_02_formation" },
  corp_profit_distribution: { trackId: "corporate", lessonId: "lesson_corp_03_current_distributions" },
  fin_bank_fee: { trackId: "financial", lessonId: "lesson_2_bank_rec" },
  fin_depreciation: { trackId: "financial", lessonId: "lesson_2_depreciation" },
  core_petty_cash: { trackId: "core", lessonId: "lesson_1_debit_credit" },
  core_discount_earned: { trackId: "core", lessonId: "lesson_0_profit_cash" },
};

/** Expected cumulative proof after all 8 events (for verification pills/tests). */
export const EXPECTED_CUMULATIVE = {
  cash1010: 20800000,
  bank1020: 81200000,
  totalCash: 102000000,
  ar1030: 1000000,
  inventory1040: 11500000,
  fixedAssets1050: 1200000,
  totalAssets: 115700000,
  ap2010: 15000000,
  accrued2020: 150000,
  totalLiabilities: 15150000,
  capital3010: 100000000,
  netProfit: 550000,
  equity: 100550000,
  difference: 0,
} as const;
