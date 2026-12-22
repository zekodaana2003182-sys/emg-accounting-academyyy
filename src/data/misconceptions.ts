/* ==========================================================================
   EMG Accounting Academy — 9-Trap Misconception Diagnostic Bank (Phase 3B)
   Each trap has three tone-aware diagnostic sections:
   whereWrong / whyCommon / howToThinkRight.
   ========================================================================== */

import type { MisconceptionId, ToneCopy } from "../types/lesson";

export interface Misconception {
  id: MisconceptionId;
  titleAr: string;
  badgeEn: string;
  whereWrong: ToneCopy;
  whyCommon: ToneCopy;
  howToThinkRight: ToneCopy;
  relatedCoaCodes: string[];
}

export const MISCONCEPTIONS: Misconception[] = [
  {
    id: "cash_equals_revenue",
    titleAr: "الخلط بين التحصيل الكاش والإيراد",
    badgeEn: "Revenue vs Cash Collected",
    whereWrong: {
      colleague: "اعتبرت إن البيع بالآجل معناه فلوس دخلت الصندوق، فخلطت بين الإيراد والتحصيل.",
      calm_lecturer: "اعتبرت قيمة المبيعات مساوية للكاش المتحصّل، رغم أن الفاتورة معلقة على العميل.",
      direct_pro: "Equated revenue with cash collected; ignored the receivable side of a credit sale.",
    },
    whyCommon: {
      colleague: "لأن في الشغل بيقولولنا «بيعنا بكذا» ونفكرها فلوس، مع إنها لسه بالآجل.",
      calm_lecturer: "لأن كثرة استخدام كلمة «بيع» تجعلها تبدو كتحصيل نقدي في ذهن المتعلّم.",
      direct_pro: "Revenue recognition and cash collection are separate events in accrual accounting.",
    },
    howToThinkRight: {
      colleague: "اسأل نفسي: الفلوس دخلت الصندوق فعلاً؟ لو لأ، فده ربح محاسبي وليس كاش.",
      calm_lecturer: "افصل بين إثبات الإيراد في فترة البيع وبين تسجيل الكاش عند التحصيل فقط.",
      direct_pro: "Sales → Revenue + AR. Cash collection → Dr Bank/Cash, Cr AR. Never equate them.",
    },
    relatedCoaCodes: ["4010", "1030", "1010", "1020"],
  },
  {
    id: "cash_equals_profit",
    titleAr: "افتراض إن تغيّر الكاش = الربح أو الخسارة",
    badgeEn: "Cash Flow vs Net Income",
    whereWrong: {
      colleague: "شفت الكاش نقص فاعتبرته خسارة، أو الكاش زاد فاعتبرته ربح، من غير ما أبص على الإيراد والتكلفة.",
      calm_lecturer: "أخذت حركة النقدية كمقياس للربح أو الخسارة، متجاهلاً أثر الاستحقاق والمصروفات غير المدفوعة.",
      direct_pro: "Used cash movement as a proxy for net income. Cash and profit diverge for many valid reasons.",
    },
    whyCommon: {
      colleague: "لأن الناس بتشوف الفلوس بسرعة، والربح محتاج حسابات أبطأ شوية.",
      calm_lecturer: "لأن الربح والكاش يرتبطان لكن لا يتطابقان: المبيعات الآجلة، المصروفات المستحقة، والإهلاك أمثلة.",
      direct_pro: "Net income is accrual-based; cash flow only records actual cash movements.",
    },
    howToThinkRight: {
      colleague: "افرق بينهم: الربح من الإيراد ناقص التكلفة، والكاش من الفلوس اللي دخلت وطلعت.",
      calm_lecturer: "احسب الربح من بنود الإيراد والمصروف، ثم ارجع للكاش لتحديد أثر التحصيل والدفع الفعلي.",
      direct_pro: "Profit = Revenue − Expenses. Cash = actual receipts − payments. Compare separately.",
    },
    relatedCoaCodes: ["4010", "5010", "1010", "1020"],
  },
  {
    id: "credit_is_bad_debit_is_good",
    titleAr: "الخلط اللغوي بين مدين/دائن و«حلو/وحش»",
    badgeEn: "Debit/Credit Moral Trap",
    whereWrong: {
      colleague: "بقيت افتكر إن «دائن» معناها غلط أو وحش، و«مدين» معناها صح أو حلو.",
      calm_lecturer: "ربطت بين اسم الجانب والمدين/الدائن وبين الحكم الأخلاقي أو القيمي.",
      direct_pro: "Assigned good/bad meaning to Debit/Credit instead of treating them as bookkeeping sides.",
    },
    whyCommon: {
      colleague: "لأن الكلمات في الحياة اليومية بتاخد حكماً، لكن في المحاسبة هما مجرد جانبين للقيد.",
      calm_lecturer: "لأن «مدين» تعني «من عليه»، و«دائن» تعني «له»، ولا تحددان جودة المعاملة.",
      direct_pro: "Debit/Credit are technical sides, not moral judgments.",
    },
    howToThinkRight: {
      colleague: "افكرهم زي يمين وشمال: مفيش فيهم صح وغلط، هم بيتحددوا بنوع الحساب وطبيعة الزيادة.",
      calm_lecturer: "تذكر القاعدة: الأصول والمصروفات تزيد مدين، والخصوم وحقوق الملكية والإيرادات تزيد دائن.",
      direct_pro: "Debit = left side / increase for Assets & Expenses. Credit = right side / increase for Liabilities, Equity & Revenue.",
    },
    relatedCoaCodes: ["1010", "2010", "3010", "4010", "5010"],
  },
  {
    id: "bank_statement_perspective_swap",
    titleAr: "عكس منظور كشف البنك عن دفاتر الشركة",
    badgeEn: "Bank Statement vs Company Books",
    whereWrong: {
      colleague: "خدِت كلام البنك «دخل» كأنه مدين عندنا، و«خرج» كأنه دائن، وعكسّت القيد.",
      calm_lecturer: "طبقت منظور كشف البنك مباشرة على دفاتر الشركة، رغم أنهما منظران مختلفان.",
      direct_pro: "Followed bank-statement Dr/Cr perspective instead of the company's books perspective.",
    },
    whyCommon: {
      colleague: "لأن كشوف البنك بتستخدم مصطلحات مختلفة عن دفاترنا، والناس بتمزج بينهم.",
      calm_lecturer: "لأن كشف البنك ينظر للودائع كدائن وللسحوبات كمدين، بينما دفاتر الشركة تنظر للأصول من منظورها.",
      direct_pro: "Bank statement and company ledger are opposite perspectives on the same account.",
    },
    howToThinkRight: {
      colleague: "في دفاترنا: البنك أصل. لو الفلوس دخلت بنكنا يبقى مدين، ولو خرجت تبقى دائن.",
      calm_lecturer: "اربط القيد بدفاتر الشركة: البنك أصل، والزيادة مدين والنقصان دائن، بغض النظر عن كشف البنك.",
      direct_pro: "Company books: Asset increases = Dr, decreases = Cr. Bank statements mirror the opposite view.",
    },
    relatedCoaCodes: ["1020", "1010"],
  },
  {
    id: "forgot_cogs_perpetual",
    titleAr: "نسيان قيد التكلفة والمخزون عند البيع (جرد مستمر)",
    badgeEn: "Missing COGS Entry (Perpetual)",
    whereWrong: {
      colleague: "سجلت الإيراد بس، ونسيت إن المخزون نقص والتكلفة لازم تتسجل كمان.",
      calm_lecturer: "أثبت المبيعات دون تسجيل تكلفة البضاعة المباعة وتخفيض المخزون في نظام الجرد المستمر.",
      direct_pro: "Recorded revenue but omitted the COGS and inventory reduction required under perpetual inventory.",
    },
    whyCommon: {
      colleague: "لأن البيع بيحسسه إيراد، والتكلفة بتتذكر بعدين.",
      calm_lecturer: "لأن نظام الجرد المستمر يتطلب قيدين متزامنين: إثبات الإيراد وإثبات التكلفة وتخفيض المخزون.",
      direct_pro: "Perpetual inventory requires simultaneous revenue, COGS, and inventory entries at every sale.",
    },
    howToThinkRight: {
      colleague: "عند كل بيع، اسأل: إيراد، تكلفة، ومخزون نقصوا. ثلاثة آثار، مش أثر واحد.",
      calm_lecturer: "افصل بين قيد الإيراد وقيد التكلفة: Dr AR/Cash, Cr Revenue; Dr COGS, Cr Inventory.",
      direct_pro: "Every sale → Dr AR/Cash, Cr Revenue; Dr COGS, Cr Inventory. Two balanced entries.",
    },
    relatedCoaCodes: ["4010", "5010", "1040"],
  },
  {
    id: "contra_account_wrong_side",
    titleAr: "معاملة الحساب العكسي بنفس طبيعة فئته الأم",
    badgeEn: "Contra Account Side Trap (1060, 4020)",
    whereWrong: {
      colleague: "عاملت الحساب العكسي زي حسابه الأم، فغلطت في الجانب.",
      calm_lecturer: "نسيت أن الحساب العكسي له رصيد طبيعي معاكس لطبيعة فئته الأم.",
      direct_pro: "Treated a contra account like its parent category instead of using the opposite normal balance.",
    },
    whyCommon: {
      colleague: "لأن الحساب موجود تحت نفس الفئة، فبدو ظاهر واحد.",
      calm_lecturer: "لأن موقع الحساب في الفئة لا يحدد طبيعته؛ العكسية تأخذ الجانب المعاكس.",
      direct_pro: "Placement in a category does not determine balance; contra accounts use the opposite side.",
    },
    howToThinkRight: {
      colleague: "1060 مجمع الإهلاك (أصول عكسي) → دائن. 4020 مردودات المبيعات (إيراد عكسي) → مدين.",
      calm_lecturer: "افرق بين طبيعة الفئة وبين طبيعة الحساب العكسي: العكسي يأخذ الجانب المعاكس تمامًا.",
      direct_pro: "Contra-asset → Credit normal (1060). Contra-revenue → Debit normal (4020). Opposite of parent category.",
    },
    relatedCoaCodes: ["1060", "4020", "1050", "4010"],
  },
  {
    id: "asset_vs_expense",
    titleAr: "اعتبار شراء أصل طويل الأجل مصروفًا فوريًا",
    badgeEn: "Asset vs Expense (CapEx vs OpEx)",
    whereWrong: {
      colleague: "سجلت شراء الطابعة كمصروف كامل في الشهر، رغم إنها هتستخدمه سنوات.",
      calm_lecturer: "أثبت شراء أصل طويل الأجل كمصروف فوري بدل تسجيله كأصل ثم إهلاكه على عمره الإنتاجي.",
      direct_pro: "Expensed a long-term asset immediately instead of capitalizing it and depreciating over its useful life.",
    },
    whyCommon: {
      colleague: "لأننا بنشتريها ونشعر إنها مصروف، لكن الحقيقة إنها بتشتغل معنا لفترة طويلة.",
      calm_lecturer: "لأن الفرق بين الأصل الثابت والمصروف هو العمر الإنتاجي: الأصل يُستهلك تدريجيًا عبر الإهلاك.",
      direct_pro: "CapEx is capitalized as an asset; OpEx is expensed immediately. Useful life drives depreciation.",
    },
    howToThinkRight: {
      colleague: "لو الجهاز هيفيدنا أكتر من سنة، يبقى أصل ثابت، والإهلاك هو اللي بيتحرك كل شهر.",
      calm_lecturer: "افرق بين شراء الأصل (أصول ثابتة) وبين استهلاكه على مر الوقت (مصروف إهلاك).",
      direct_pro: "Long-term asset → capitalize (e.g., 1050). Consumption over time → depreciation expense (5050).",
    },
    relatedCoaCodes: ["1050", "5050", "1060"],
  },
  {
    id: "prepaid_vs_accrued",
    titleAr: "تأجيل مصروف الشهر لحين الدفع الفعلي (نسيان الاستحقاق)",
    badgeEn: "Accrual Timing Trap (2020)",
    whereWrong: {
      colleague: "سجلت مصروف الشهر لما الفلوس طلعت فقط، ونسيت إن المصروف بيتسجل في فترة الاستفادة.",
      calm_lecturer: "أجلت إثبات المصروف حتى موعد السداد، متجاهلاً مبدأ الاستحقاق وضرورة تسجيل الالتزام.",
      direct_pro: "Deferred expense recognition until cash payment, ignoring accrual and the accrued liability.",
    },
    whyCommon: {
      colleague: "لأن الناس بتفكر: «لما الفلوس تطلع» هو وقت التسجيل، لكن المصروف بيتحمل قبل السداد.",
      calm_lecturer: "لأن الربط بين السداد والإثبات خاطئ؛ السداد يسوي الالتزام، والإثبات يتبع فترة الاستفادة.",
      direct_pro: "Accrual accounting recognizes expenses in the period of service, not only when paid.",
    },
    howToThinkRight: {
      colleague: "اسأل: الشهر ده خدمه المصروف؟ لو آه، يبقى يتسجل الشهر ده وعشان الفلوس لسه ما طلعوش استخدم مصروفات مستحقة 2020.",
      calm_lecturer: "طبق مبدأ الاستحقاق: اثبت المصروف في فترة الاستفادة، وحدد الالتزام المستحق حتى السداد.",
      direct_pro: "Record Dr Expense, Cr Accrued Liabilities (2020) in the service period; payment later settles the liability.",
    },
    relatedCoaCodes: ["2020", "5030", "5040"],
  },
  {
    id: "unbalanced_entry",
    titleAr: "الخلل في توازن المعادلة أو القيد",
    badgeEn: "Imbalanced Equation / Entry",
    whereWrong: {
      colleague: "شلت مبلغ في طرف ونسيته في التاني، فالقيد أو المعادلة ماتوازنت.",
      calm_lecturer: "أغفلت أحد أطراف المعادلة المحاسبية أو أحد جانبي القيد، مما أدى إلى خلل في التوازن.",
      direct_pro: "Omitted one side of the accounting equation or journal entry, causing an imbalance.",
    },
    whyCommon: {
      colleague: "لأن سرعة الكتابة بتخلي الواحد يسيب طرف، وبيلتفت بعد ما يتأكد إن الفرق ظاهر.",
      calm_lecturer: "لأن التوازن يعتمد على تسجيل كل أثر مزدوج بنفس القيمة؛ أي سطر ناقص يكسر التوازن.",
      direct_pro: "Every entry needs equal debit and credit; every equation needs Assets = Liabilities + Equity.",
    },
    howToThinkRight: {
      colleague: "قبل ما تسلم القيد، اجمع المدين والدائن وتأكد إنهم متساويين. وفي المعادلة: الأصول = الخصوم + الحقوق.",
      calm_lecturer: "راجع كل سطر للقيد ومجموعيه؛ ثم تحقق من معادلة الميزانية قبل إقفال الفترة.",
      direct_pro: "Check Dr total = Cr total and Assets = Liabilities + Equity before posting or closing.",
    },
    relatedCoaCodes: ["1010", "2010", "3010"],
  },
];

export const MISCONCEPTION_BY_ID = new Map(
  MISCONCEPTIONS.map((item) => [item.id, item]),
);
