/* ==========================================================================
   EMG Accounting Academy — 8 Live Impact Events (Phase 3A)
   Every amount is integer minor units (piastres). Every event obeys:
   deltaAssets === deltaLiabilities + deltaEquity
   deltaEquity === deltaCapital + (deltaRevenue - deltaExpenses)
   ========================================================================== */

import type { ToneCopy } from "./onboardingContent";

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
];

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
