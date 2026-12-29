/* ==========================================================================
   ZeroSum — 3 Complete Starter Lessons (Phase 3B)
   Each lesson is a reusable LessonDefinition with worked, faded, solo,
   summary, desk bridge and tone-aware content. All calculations are exact.
   ========================================================================== */

import type {
  LessonDefinition,
  ToneCopy,
} from "../types/lesson";

const LESSON_1_INTRO: ToneCopy = {
  colleague: "هنشتغل على مشروع صغير في EMG Trading، وهنشوف إزاي الربح بيختلف عن الكاش.",
  calm_lecturer:
    "سنتتبع المعاملة المحاسبية خطوة بخطوة ونربطها بالربح والكاش وأثر البيع الآجل.",
  direct_pro:
    "Track revenue, cost, cash, and receivables through one small business example.",
};

const LESSON_1_SUMMARY: ToneCopy = {
  colleague: "تمام! الربح والكاش رفيقان مختلفين: الربح من الإيراد والتكلفة، والكاش من الفلوس اللي دخلت وطلعت.",
  calm_lecturer:
    "الربح يُحسب من الإيراد والتكلفة والمصروفات، والكاش من التحصيل والدفع الفعلي. لا تخلط بينهما.",
  direct_pro:
    "Profit = Revenue − Costs. Cash = actual receipts − actual payments. Keep them separate.",
};

const LESSON_2_INTRO: ToneCopy = {
  colleague: "هنشوف المعادلة المحاسبية على أرقام حقيقية، ونخلي الأصول = الخصوم + الحقوق دايمًا.",
  calm_lecturer:
    "المعادلة المحاسبية هي أساس التوازن. سنتتبع كل معاملة ونراجع تأثيرها على الأطراف الثلاثة.",
  direct_pro:
    "Assets = Liabilities + Equity. Test every transaction against this equation.",
};

const LESSON_2_SUMMARY: ToneCopy = {
  colleague: "تمام! كل معاملة لازم توازن: الأصول = الخصوم + الحقوق. مفيش فرق.",
  calm_lecturer:
    "المعادلة المحاسبية تظل متوازنة بعد كل معاملة، سواء كانت معاملة نقدية أو آجلة أو مبادلة أصول.",
  direct_pro:
    "Assets = Liabilities + Equity always holds. Verify both sides before closing.",
};

const LESSON_3_INTRO: ToneCopy = {
  colleague: "هناخد الحسابات الخمسة ونتدرب على مدين/دائن والحسابات العكسية من غير لف.",
  calm_lecturer:
    "سنتعرف على طبيعة كل فئة، ثم على الحسابات العكسية التي تأخذ الجانب المعاكس لفئتها.",
  direct_pro:
    "Learn the five categories, Dr/Cr sides, and contra accounts like 1060 and 4020.",
};

const LESSON_3_SUMMARY: ToneCopy = {
  colleague: "تمام! مدين/دائن مش حكماً، هم جانبان. والحسابات العكسية تاخد الجانب المعاكس لفئتها.",
  calm_lecturer:
    "الأصول والمصروفات تزيد مدين، والخصوم وحقوق الملكية والإيرادات تزيد دائن، والعكسية تأخذ الجانب المعاكس.",
  direct_pro:
    "Assets & Expenses ↑ Dr. Liabilities, Equity & Revenue ↑ Cr. Contra accounts reverse their parent category.",
};

export const STARTER_LESSONS: LessonDefinition[] = [
  {
    id: "lesson_0_profit_cash",
    level: 0,
    order: 1,
    skillId: "skill_l0_profit_cash",
    skillTitleAr: "تمييز الربح عن الكاش",
    skillTitleEn: "Distinguishing Profit from Cash",
    titleAr: "مشروعك الصغير: إيه الفرق بين الربح والكاش؟",
    titleEn: "Your Small Business: Profit vs. Cash Flow",
    estimatedMinutes: 8,
    prerequisites: [],
    objectivesAr: [
      "تفرّق بين [[profit_vs_cash|الربح المحاسبي]] والكاش الفعلي.",
      "تتتبع أثر البيع الآجل على الإيراد والأصول والكاش.",
      "تحسب الربح بعد خصم التكلفة والمصروفات.",
    ],
    objectivesEn: [
      "Distinguish accounting profit from actual cash.",
      "Trace how credit sales affect revenue, assets, and cash.",
      "Calculate profit after cost of goods and expenses.",
    ],
    intro: LESSON_1_INTRO,
    corePointsAr: [
      "الربح = الإيراد − تكلفة البضاعة المباعة − المصروفات.",
      "الكاش = الفلوس اللي دخلت الصندوق/البنك فعلاً − الفلوس اللي طلعت.",
      "البيع بالآجل بيزيد الإيراد والأصول (العملاء) بس مش الكاش.",
      "تحصيل العميل ينقص المدينون ويزيد الكاش، لكنه مش إيراد جديد.",
    ],
    corePointsEn: [
      "Profit = Revenue − Cost of Goods Sold − Expenses.",
      "Cash = actual cash received − actual cash paid.",
      "Credit sales increase revenue and receivables, not cash.",
      "Collecting a receivable reduces AR and increases cash, but is not new revenue.",
    ],
    deskBridge: {
      studiedAr: "الربح والكاش ومبدأ الاستحقاق.",
      inOfficeAr:
        "لما يقول المدير «إحنا كسبانين»، تسأل: فين الفلوس؟ وهل الفلوس دي في البنك ولا لسه عند العملاء؟",
      documentHintAr:
        "قائمة الدخل + كشف الحساب البنكي + كشوف العملاء.",
      mistakeToAvoidAr: "خلط الإيراد بالتحصيل.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "تخيل إنك بعت تذكارات حفلة بالآجل: الحفلة حصلت والربح ظهر، بس الفلوس لسه عند الناس.",
        calm_lecturer:
          "الإيراد يُثبت عند بيع الخدمة أو البضاعة، بينما الكاش يُثبت عند استلام المبلغ.",
        direct_pro:
          "Revenue is recognized at sale; cash is recognized at collection.",
      },
      simplerExample: {
        colleague:
          "بيع حاجة بـ100 جنيه بالآجل: الربح ظهر، بس الفلوس لسه عند العميل.",
        calm_lecturer:
          "إذا كانت التكلفة 60 جنيهًا، فالربح 40 جنيهًا، والكاش 0 حتى التحصيل.",
        direct_pro:
          "Sale on credit 100.00; cost 60.00. Profit 40.00; cash collected 0.00.",
      },
      stepByStep: {
        colleague: [
          "سجّل بيعك بالآجل.",
          "شيل تكلفة البضاعة.",
          "احسب الربح.",
          "لما العميل يدفع، سجّل الكاش.",
        ],
        calm_lecturer: [
          "أثبت الإيراد في 4010 والمدينون 1030.",
          "أثبت تكلفة البضاعة في 5010 والمخزون 1040.",
          "احسب صافي الربح.",
          "عند التحصيل: Dr البنك/Cash, Cr المدينون.",
        ],
        direct_pro: [
          "Dr AR, Cr Revenue for the sale.",
          "Dr COGS, Cr Inventory for cost.",
          "Dr Cash/Bank, Cr AR when collected.",
        ],
      },
      impactTable: [
        {
          label: "البيع الآجل",
          effect: "up",
          note: "الإيراد والأصول (العملاء) يزيدون، والكاش لا يتغير.",
        },
        {
          label: "تحصيل العميل",
          effect: "up",
          note: "الكاش يزيد والمدينون يقلون، والربح لا يتغير.",
        },
        {
          label: "دفع مصروف",
          effect: "down",
          note: "الكاش والربح ينخفضان معًا.",
        },
      ],
    },
    workedExample: {
      titleAr: "مشروع صغير في EMG Trading",
      scenarioLines: [
        "بدأنا برأس مال 50,000.00 كاش (1010).",
        "اشتريت طابعات بضاعة بـ 30,000.00 كاش، فبقي الكاش 20,000.00.",
        "بعنا كل الطابعات بالآجل بـ 42,000.00 بتكلفة 30,000.00.",
        "دفعت إيجار المحل 4,000.00 كاش.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "الرأس مال",
          detailAr:
            "Dr 1010 الصندوق 50,000.00 | Cr 3010 رأس المال 50,000.00. الكاش 50,000.00.",
        },
        {
          stepNumber: 2,
          titleAr: "شراء المخزون",
          detailAr:
            "Dr 1040 المخزون 30,000.00 | Cr 1010 الصندوق 30,000.00. الكاش 20,000.00.",
        },
        {
          stepNumber: 3,
          titleAr: "البيع بالآجل",
          detailAr:
            "Dr 1030 العملاء 42,000.00 | Cr 4010 إيرادات المبيعات 42,000.00. الربح قبل التكلفة = 12,000.00. الكاش 20,000.00.",
          visualTag: "آجل",
        },
        {
          stepNumber: 4,
          titleAr: "قيد التكلفة",
          detailAr:
            "Dr 5010 تكلفة البضاعة المباعة 30,000.00 | Cr 1040 المخزون 30,000.00. الربح = 12,000.00.",
        },
        {
          stepNumber: 5,
          titleAr: "دفع الإيجار",
          detailAr:
            "Dr 5030 الإيجار 4,000.00 | Cr 1010 الصندوق 4,000.00. الربح = 8,000.00، الكاش = 16,000.00.",
        },
      ],
      verificationAr:
        "الأصول = 16,000.00 كاش + 42,000.00 عملاء = 58,000.00. الخصوم = 0. حقوق الملكية = 50,000.00 رأس مال + 8,000.00 ربح = 58,000.00. ✓ 58,000.00 = 58,000.00.",
    },
    fadedExample: {
      promptAr:
        "شركة صغيرة: رأس مال 40,000.00 كاش، اشترت مخزون 20,000.00 كاش، باعت كل المخزون بالآجل بـ 32,000.00 (تكلفته 20,000.00)، ودفعت مصروفات 3,000.00 كاش. إيه الربح والكاش النهائي؟",
      givenSummaryLines: [
        "رأس مال 40,000.00 كاش.",
        "شراء مخزون 20,000.00 كاش.",
        "بيع المخزون كله بالآجل بـ 32,000.00 بتكلفة 20,000.00.",
        "مصروفات 3,000.00 كاش.",
      ],
      missingLabelAr: "الربح والكاش النهائي",
      options: [
        {
          id: "A",
          labelAr: "ربح 9,000.00 | كاش 17,000.00",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "ربح 32,000.00 | كاش 32,000.00",
          isCorrect: false,
          misconceptionId: "cash_equals_revenue",
        },
        {
          id: "C",
          labelAr: "ربح 29,000.00 | كاش 17,000.00",
          isCorrect: false,
          misconceptionId: "forgot_cogs_perpetual",
        },
        {
          id: "D",
          labelAr: "ربح (3,000.00) | كاش 17,000.00",
          isCorrect: false,
          misconceptionId: "cash_equals_profit",
        },
      ],
      solutionExplain: {
        colleague:
          "الربح = 32,000 ناقص 20,000 تكلفة ناقص 3,000 مصروفات = 9,000. الكاش = 40,000 ناقص 20,000 ناقص 3,000 = 17,000.",
        calm_lecturer:
          "يُحسب الربح من الإيراد 32,000.00 ناقص تكلفة البضاعة 20,000.00 ومصروفات الفترة 3,000.00 = 9,000.00. الكاش = 40,000.00 − 20,000.00 − 3,000.00 = 17,000.00.",
        direct_pro:
          "Profit = 32,000.00 − 20,000.00 − 3,000.00 = 9,000.00. Cash = 40,000.00 − 20,000.00 − 3,000.00 = 17,000.00.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l0_pc_credit_sale",
        titleAr: "بيع بالآجل + مصروف توصيل",
        scenarioAr:
          "بعنا لابتوبات تكلفتها 18,000.00 بسعر 27,000.00 بالآجل (لم يُحصّل شيء)، ودفعنا مصروف توصيل 1,500.00 كاش. المطلوب: احسب صافي الربح وأثر العملية على الكاش.",
        hintAr:
          "الربح = 27,000 − 18,000 − 1,500. الكاش = 0 − 1,500.",
        options: [
          {
            id: "A",
            labelAr: "صافي ربح 7,500.00 | أثر الكاش (1,500.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "ربح 27,000.00 | كاش 27,000.00",
            isCorrect: false,
            misconceptionId: "cash_equals_revenue",
          },
          {
            id: "C",
            labelAr: "ربح 25,500.00 | كاش (1,500.00)",
            isCorrect: false,
            misconceptionId: "forgot_cogs_perpetual",
          },
          {
            id: "D",
            labelAr: "خسارة (1,500.00) | كاش (1,500.00)",
            isCorrect: false,
            misconceptionId: "cash_equals_profit",
          },
        ],
        verificationLines: [
          "الربح = 27,000.00 − 18,000.00 − 1,500.00 = 7,500.00.",
          "الكاش = 0.00 − 1,500.00 = (1,500.00).",
        ],
        praise: {
          colleague:
            "ممتاز! ربح 7,500 والفلوس نقصت 1,500 بس. دي بالظبط الفرق بين الربح والكاش.",
          calm_lecturer:
            "إجابة صحيحة: يُحسب الربح من الإيراد والتكلفة والمصروفات، ويُحسب الكاش من التحصيل والدفع الفعلي.",
          direct_pro:
            "Profit = 27,000 − 18,000 − 1,500 = 7,500. Cash = −1,500. Distinct values.",
        },
      },
      {
        contextId: "ctx_l0_pc_unpaid_expense",
        titleAr: "تحصيل فاتورة قديمة + فاتورة كهرباء مستحق",
        scenarioAr:
          "دخلنا 15,000.00 بالبنك سدادًا لفاتورة العميل من الشهر الماضي، ووصلت فاتورة الكهرباء 2,500.00 تخص الشهر الحالي ولسه هتتدفع. المطلوب: بيّن أثر العمليتين على ربح الشهر وعلى الكاش.",
        hintAr:
          "التحصيل من الشهر الماضي مش إيراد جديد. فاتورة الكهرباء تستحق الشهر الحالي ولو لسه ما اتدفعتش.",
        options: [
          {
            id: "A",
            labelAr: "صافي ربح (2,500.00) | أثر الكاش +15,000.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "صافي ربح 15,000.00 | أثر الكاش +15,000.00",
            isCorrect: false,
            misconceptionId: "cash_equals_revenue",
          },
          {
            id: "C",
            labelAr: "صافي ربح 0.00 | أثر الكاش +15,000.00",
            isCorrect: false,
            misconceptionId: "prepaid_vs_accrued",
          },
          {
            id: "D",
            labelAr: "صافي ربح 12,500.00 | أثر الكاش +12,500.00",
            isCorrect: false,
            misconceptionId: "cash_equals_profit",
          },
        ],
        verificationLines: [
          "الأصول = +15,000 بنك − 15,000 عملاء = 0.",
          "الخصوم = +2,500 مصروفات مستحقة.",
          "حقوق الملكية = −2,500 ربح.",
          "0.00 = 2,500.00 + (−2,500.00) ✓.",
        ],
        praise: {
          colleague:
            "تمام! الفلوس دخلت 15,000 بس الربح نقص 2,500. الكاش والربح رفيقين مختلفين.",
          calm_lecturer:
            "إجابة صحيحة: تحصيل رصيد سابق لا يولد إيرادًا جديدًا، وفاتورة الكهرباء المستحقة تخفض الربح دون حركة نقدية.",
          direct_pro:
            "Collection of prior AR → no new revenue. Accrued expense → Profit −2,500; Cash +15,000. Assets 0 = Liabilities +2,500 + Equity −2,500.",
        },
      },
    ],
    summary: LESSON_1_SUMMARY,
    relatedCoaCodes: ["1010", "1020", "1030", "1040", "3010", "4010", "5010", "5030"],
    relatedGlossaryIds: ["profit_vs_cash", "accrual_basis", "cogs"],
    autoSearchQuery: "الفرق بين الربح والكاش محاسبة",
  },
  {
    id: "lesson_1_equation",
    level: 1,
    order: 3,
    skillId: "skill_l1_equation",
    skillTitleAr: "المعادلة المحاسبية",
    skillTitleEn: "The Accounting Equation",
    titleAr: "المعادلة المحاسبية وتوازن الشركة",
    titleEn: "The Accounting Equation & Company Balance",
    estimatedMinutes: 10,
    prerequisites: ["lesson_0_profit_cash"],
    objectivesAr: [
      "تطبق [[accounting_equation|المعادلة المحاسبية]] على معاملات حقيقية.",
      "تفرّق بين مبادلة الأصول وبين تأثيرها على الربح.",
      "تتأكد من توازن المعادلة بعد كل معاملة.",
    ],
    objectivesEn: [
      "Apply the accounting equation to real transactions.",
      "Distinguish asset swaps from profit or loss.",
      "Verify the equation after each transaction.",
    ],
    intro: LESSON_2_INTRO,
    corePointsAr: [
      "الأصول = الخصوم + حقوق الملكية.",
      "دفع مورد يقلل الأصول (الكاش) والخصوم (الموردون) بنفس المبلغ.",
      "شراء أصل ثابت كاش هو مبادلة أصل بأصل: الأصول الكلية لا تتغير.",
      "مصروف الفترة ينقص حقوق الملكية ويزيد المصروفات.",
    ],
    corePointsEn: [
      "Assets = Liabilities + Equity.",
      "Paying a supplier reduces Cash (Assets) and AP (Liabilities) equally.",
      "Buying a fixed asset with cash is an asset swap: total Assets do not change.",
      "Period expenses reduce Equity through the expense account.",
    ],
    deskBridge: {
      studiedAr: "المعادلة المحاسبية وتوازن المركز المالي.",
      inOfficeAr:
        "قبل الإقفال، اسأل: هل الأصول = الخصوم + الحقوق؟ الفرق لازم يكون 0.00.",
      documentHintAr:
        "ميزان المراجعة + كشوف البنك + كشوف الموردين.",
      mistakeToAvoidAr: "اعتبار شراء أصل طويل الأجل مصروفًا فوريًا.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "تخيل ميزانين: Assets على طرف، وLiabilities + Equity على الطرف الثاني. كل معاملة لازم توازن الكفّتين.",
        calm_lecturer:
          "المعادلة هي مرآة المركز المالي. أي معاملة تغير طرفًا لا بد أن يكون لها أثر مقابل في الطرف الآخر.",
        direct_pro:
          "Think of a balance scale: Assets on one side, Liabilities + Equity on the other. Every transaction must balance both sides.",
      },
      simplerExample: {
        colleague:
          "دفعنا 100 جنيه لمورد: الكاش نقص 100، والموردين نقصوا 100. الكفّتان لسه متوازنتين.",
        calm_lecturer:
          "إذا كانت الأصول 1,000 والخصوم 400، فحقوق الملكية 600. بعد دفع 100 لمورد: الأصول 900، الخصوم 300، الحقوق 600.",
        direct_pro:
          "Pay supplier 100: Assets −100, Liabilities −100. Equation still holds.",
      },
      stepByStep: {
        colleague: [
          "اكتب الأصول.",
          "اكتب الخصوم.",
          "احسب حقوق الملكية: الأصول − الخصوم.",
          "بعد كل معاملة، اعمل نفس الحساب وتأكد من التساوي.",
        ],
        calm_lecturer: [
          "حدد الأصول والخصوم قبل المعاملة.",
          "حدد حقوق الملكية كفارق.",
          "طبّق أثر المعاملة على الأصول والخصوم.",
          "أعد حساب المعادلة وتحقق من التساوي.",
        ],
        direct_pro: [
          "Start: A = L + E.",
          "Apply the transaction to A and L.",
          "Recompute E = A − L.",
          "Confirm A = L + E.",
        ],
      },
      impactTable: [
        {
          label: "دفع مورد كاش",
          effect: "down",
          note: "الأصول تنقص والخصوم تنقص بنفس المبلغ؛ الحقوق لا تتغير.",
        },
        {
          label: "شراء أصل ثابت كاش",
          effect: "none",
          note: "الأصول الكلية لا تتغير: نقص كاش وزيادة أصل ثابت.",
        },
        {
          label: "مصروف مستحق",
          effect: "down",
          note: "الخصوم تزيد والربح ينقص؛ الأصول لا تتغير حتى السداد.",
        },
      ],
    },
    workedExample: {
      titleAr: "المعادلة على أرقام الشركة",
      scenarioLines: [
        "بدأت الشركة بـ: أصول 1,000,000.00 = خصوم 0.00 + حقوق ملكية 1,000,000.00.",
        "شراء مخزون بـ 80,000.00 بالآجل: أصول 1,080,000.00 = خصوم 80,000.00 + حقوق ملكية 1,000,000.00.",
        "شراء مكتب كاش بـ 15,000.00: أصول 1,080,000.00 = خصوم 80,000.00 + حقوق ملكية 1,000,000.00.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "البداية",
          detailAr:
            "الأصول 1,000,000.00 = الخصوم 0.00 + حقوق الملكية 1,000,000.00. ✓",
        },
        {
          stepNumber: 2,
          titleAr: "شراء مخزون بالآجل",
          detailAr:
            "الأصول +80,000.00 (مخزون) والخصوم +80,000.00 (موردون). المعادلة: 1,080,000 = 80,000 + 1,000,000. ✓",
        },
        {
          stepNumber: 3,
          titleAr: "شراء مكتب كاش",
          detailAr:
            "الكاش −15,000.00 والأصول الثابتة +15,000.00. الأصول الكلية unchanged. المعادلة: 1,080,000 = 80,000 + 1,000,000. ✓",
        },
      ],
      verificationAr:
        "الأصول 1,080,000.00 = الخصوم 80,000.00 + حقوق الملكية 1,000,000.00. الفرق 0.00 ✓.",
    },
    fadedExample: {
      promptAr:
        "شركة عندها أصول 450,000.00 وخصوم 120,000.00. دفعت مورّد 20,000.00 كاش. إيه الأصول والخصوم وحقوق الملكية؟",
      givenSummaryLines: [
        "أصول 450,000.00.",
        "خصوم 120,000.00.",
        "دفع مورّد 20,000.00 كاش.",
      ],
      missingLabelAr: "الأصول والخصوم وحقوق الملكية بعد الدفع",
      options: [
        {
          id: "A",
          labelAr: "أصول 430,000.00 | خصوم 100,000.00 | حقوق ملكية 330,000.00",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "أصول 430,000.00 | خصوم 120,000.00 | حقوق ملكية 310,000.00",
          isCorrect: false,
          misconceptionId: "cash_equals_profit",
        },
        {
          id: "C",
          labelAr: "أصول 430,000.00 | خصوم 120,000.00 | حقوق ملكية 330,000.00",
          isCorrect: false,
          misconceptionId: "unbalanced_entry",
        },
        {
          id: "D",
          labelAr: "أصول 450,000.00 | خصوم 100,000.00 | حقوق ملكية 330,000.00",
          isCorrect: false,
          misconceptionId: "asset_vs_expense",
        },
      ],
      solutionExplain: {
        colleague:
          "الدفع بيقلل الكاش (أصول) ويقلل الموردين (خصوم) بنفس المبلغ. الإجابات: أصول 430,000، خصوم 100,000، حقوق ملكية 330,000.",
        calm_lecturer:
          "دفع المورد ينقص الأصول (الكاش) بمقدار 20,000 وينقص الخصوم (الموردون) بنفس المبلغ. الحقوق لا تتغير. المعادلة: 430,000 = 100,000 + 330,000. ✓",
        direct_pro:
          "Cash payment: Assets −20,000; Liabilities −20,000. Equity unchanged. A 430,000 = L 100,000 + E 330,000.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l1_eq_asset_swap",
        titleAr: "شراء أصل ثابت كاش",
        scenarioAr:
          "قبل المعاملة: أصول 500,000.00 | خصوم 150,000.00 | حقوق ملكية 350,000.00. اشتريت لابتوب مكتبي (1050 الأصول الثابتة) بـ 25,000.00 من البنك (1020 البنك). المطلوب: اكتب إجمالي الأصول والخصوم وحقوق الملكية بعد المعاملة.",
        hintAr:
          "البنك نقص 25,000، والأصول الثابتة زادت 25,000. الأصول الكلية ما اتغيرتش.",
        options: [
          {
            id: "A",
            labelAr: "A: 500,000.00 | L: 150,000.00 | E: 350,000.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "A: 475,000.00 | L: 150,000.00 | E: 325,000.00",
            isCorrect: false,
            misconceptionId: "asset_vs_expense",
          },
          {
            id: "C",
            labelAr: "A: 525,000.00 | L: 150,000.00 | E: 350,000.00",
            isCorrect: false,
            misconceptionId: "unbalanced_entry",
          },
          {
            id: "D",
            labelAr: "A: 500,000.00 | L: 175,000.00 | E: 325,000.00",
            isCorrect: false,
            misconceptionId: "cash_equals_profit",
          },
        ],
        verificationLines: [
          "ينخفض البنك 25,000.00 ويزيد الأصل الثابت 25,000.00، فلا يتغير إجمالي الأصول 500,000.00.",
          "الخصوم 150,000.00 + الحقوق 350,000.00 = 500,000.00.",
          "500,000.00 = 150,000.00 + 350,000.00 ✓.",
        ],
        praise: {
          colleague:
            "صح! الشراء من البنك عمل مبادلة أصل بأصل، فالأصول الكلية ما اتغيرتش ولا الربح اتأثر.",
          calm_lecturer:
            "إجابة صحيحة: شراء الأصل الثابت كاش هو مبادلة أصل بأصل، ولا يمر على قائمة الدخل.",
          direct_pro:
            "Correct. Asset swap: Bank −25,000; Fixed Assets +25,000. Total Assets unchanged; no expense.",
        },
      },
      {
        contextId: "ctx_l1_eq_pay_debt_and_accrue",
        titleAr: "دفع مورد + استحقاق إيجار",
        scenarioAr:
          "قبل المعاملة: أصول 300,000.00 | خصوم 100,000.00 | حقوق ملكية 200,000.00. دفعت مورّد 30,000.00 كاش (1010 الصندوق)، وسجّلت إيجار شهر غير مدفوع 10,000.00 (5030 الإيجار مقابل 2020 مصروفات مستحقة).",
        hintAr:
          "الدفع بيقلل الكاش والموردين. الإيجار المستحق بيزيد الخصوم ويقلل الربح.",
        options: [
          {
            id: "A",
            labelAr: "A: 270,000.00 | L: 80,000.00 | E: 190,000.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "A: 270,000.00 | L: 70,000.00 | E: 200,000.00",
            isCorrect: false,
            misconceptionId: "prepaid_vs_accrued",
          },
          {
            id: "C",
            labelAr: "A: 270,000.00 | L: 100,000.00 | E: 170,000.00",
            isCorrect: false,
            misconceptionId: "cash_equals_profit",
          },
          {
            id: "D",
            labelAr: "A: 260,000.00 | L: 80,000.00 | E: 190,000.00",
            isCorrect: false,
            misconceptionId: "unbalanced_entry",
          },
        ],
        verificationLines: [
          "بعد دفع المورد: أصول 270,000.00، خصوم 70,000.00، حقوق 200,000.00.",
          "بعد استحقاق الإيجار: خصوم +10,000.00 = 80,000.00، وربح −10,000.00 = حقوق 190,000.00.",
          "270,000.00 = 80,000.00 + 190,000.00 ✓.",
        ],
        praise: {
          colleague:
            "صح! الدفع قلل الكاش والموردين، والاستحقاق زاد الخصوم وقلل الربح. المعادلة اتظبطت.",
          calm_lecturer:
            "إجابة صحيحة: تطبيق دفع المورد واستحقاق الإيجار معًا يحافظ على توازن المعادلة.",
          direct_pro:
            "Correct. Cash payment reduces A & L; accrued rent increases L and reduces Equity. Final A 270,000 = L 80,000 + E 190,000.",
        },
      },
    ],
    summary: LESSON_2_SUMMARY,
    relatedCoaCodes: ["1010", "1020", "1040", "1050", "2010", "2020", "3010", "5030"],
    relatedGlossaryIds: ["accounting_equation", "assets", "liabilities", "equity", "accrual_basis"],
    autoSearchQuery: "المعادلة المحاسبية Assets Liabilities Equity",
  },
  {
    id: "lesson_1_debit_credit",
    level: 1,
    order: 4,
    skillId: "skill_l1_dr_cr",
    skillTitleAr: "المدين والدائن والحسابات العكسية",
    skillTitleEn: "Debit, Credit & Contra Accounts",
    titleAr: "الحسابات الخمسة، المدين والدائن، والحسابات العكسية",
    titleEn: "The Five Categories, Debit, Credit & Contra Accounts",
    estimatedMinutes: 12,
    prerequisites: ["lesson_1_equation"],
    objectivesAr: [
      "تحدد جانب [[debit_credit|المدين والدائن]] لكل فئة حسابية.",
      "تتعرف على الحسابات العكسية مثل [[contra_account|1060 و4020]].",
      "تسجّل قيودًا متوازنة باستخدام أكواد EMG Trading.",
    ],
    objectivesEn: [
      "Identify the debit or credit side for each account category.",
      "Recognize contra accounts such as 1060 and 4020.",
      "Record balanced entries using EMG Trading account codes.",
    ],
    intro: LESSON_3_INTRO,
    corePointsAr: [
      "الأصول والمصروفات تزيد مدين (Dr) وتنقص دائن (Cr).",
      "الخصوم وحقوق الملكية والإيرادات تزيد دائن (Cr) وتنقص مدين (Dr).",
      "الحسابات العكسية مثل 1060 و4020 تأخذ الجانب المعاكس لفئتها.",
      "القيد المزدوج: مجموع المدين = مجموع الدائن.",
    ],
    corePointsEn: [
      "Assets & Expenses increase on Debit (Dr) and decrease on Credit (Cr).",
      "Liabilities, Equity & Revenue increase on Credit (Cr) and decrease on Debit (Dr).",
      "Contra accounts such as 1060 and 4020 use the opposite side of their parent category.",
      "Double entry: total debits equal total credits.",
    ],
    deskBridge: {
      studiedAr: "الحسابات الخمسة، المدين والدائن، والحسابات العكسية.",
      inOfficeAr:
        "قبل اعتماد أي قيد، اسأل: هل الحساب أصل أم خصم أم إيراد؟ وبعدها حدد جانب الزيادة أو النقصان.",
      documentHintAr:
        "فواتير الموردين + إشعارات الدائن + كشوف البنك + كشف الإهلاك.",
      mistakeToAvoidAr: "اتباع منظور كشف البنك بدل دفاتر الشركة.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "تخيل كل حساب له بابان: باب المدين وباب الدائن. الزيادة تدخل من باب الناحية الطبيعية للحساب.",
        calm_lecturer:
          "مدين ودائن ليسا حكماً أخلاقياً، بل جانبان محاسبيان. الزيادة تدخل من الجانب الطبيعي للفئة.",
        direct_pro:
          "Every account has two sides. Increases go to the normal side; decreases go to the opposite side.",
      },
      simplerExample: {
        colleague:
          "الصندوق زي علبة فلوس: الفلوس اللي تدخل جوه زيادة (مدين)، واللي تطلع نقص (دائن).",
        calm_lecturer:
          "الموردون التزام: شراء بضاعة بالآجل يزيد الالتزام (دائن)، ودفع المورد ينقصه (مدين).",
        direct_pro:
          "Cash box: money in = debit; money out = credit. AP: purchase on credit = credit; payment = debit.",
      },
      stepByStep: {
        colleague: [
          "حدد نوع الحساب: أصل، خصم، إيراد، مصروف.",
          "اسأل: هل المبلغ زاد ولا نقص؟",
          "طبق القاعدة: الزيادة والنقصان.",
          "تأكد إن المدين = الدائن.",
        ],
        calm_lecturer: [
          "صنّف الحساب داخل الفئة المحاسبية.",
          "حدد اتجاه الزيادة على الجانب الطبيعي للفئة.",
          "حدد اتجاه النقصان على الجانب المعاكس.",
          "راجع التوازن بعد كل قيد.",
        ],
        direct_pro: [
          "Classify the account category.",
          "Increase → normal side. Decrease → opposite side.",
          "Contra account → opposite of parent category.",
          "Verify Dr total = Cr total.",
        ],
      },
      impactTable: [
        {
          label: "الأصول والمصروفات",
          effect: "up",
          note: "الزيادة مدين، والنقصان دائن.",
        },
        {
          label: "الخصوم وحقوق الملكية والإيرادات",
          effect: "up",
          note: "الزيادة دائن، والنقصان مدين.",
        },
        {
          label: "الحسابات العكسية 1060 و4020",
          effect: "down",
          note: "تأخذ الجانب المعاكس لفئتها: 1060 دائن، 4020 مدين.",
        },
      ],
    },
    workedExample: {
      titleAr: "قيدان من الواقع",
      scenarioLines: [
        "عميل حوّل 12,000.00 إلى حساب البنك.",
        "سجّلت الشركة إهلاك شهري 1,000.00 على الأصول الثابتة.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "تحصيل عميل",
          detailAr:
            "Dr 1020 البنك 12,000.00 | Cr 1030 العملاء 12,000.00. البنك أصول زاد مدين، والعملاء أصول نقص دائن.",
        },
        {
          stepNumber: 2,
          titleAr: "إهلاك شهري",
          detailAr:
            "Dr 5050 مصروف الإهلاك 1,000.00 | Cr 1060 مجمع الإهلاك 1,000.00. 1060 حساب عكسي يزيد دائن.",
        },
      ],
      verificationAr:
        "مجموع المدين = 12,000.00 + 1,000.00 = 13,000.00. مجموع الدائن = 12,000.00 + 1,000.00 = 13,000.00. ✓",
    },
    fadedExample: {
      promptAr:
        "الشركة دفعت إيجار المكتب 6,000.00 من البنك (1020). اختر الجانب الصحيح لكل حساب.",
      givenSummaryLines: [
        "دفع إيجار 6,000.00 من البنك.",
      ],
      missingLabelAr: "الجانب الصحيح لكل حساب",
      options: [
        {
          id: "A",
          labelAr: "5030 الإيجار مدين (Dr) | 1020 البنك دائن (Cr)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "5030 الإيجار دائن (Cr) | 1020 البنك مدين (Dr)",
          isCorrect: false,
          misconceptionId: "bank_statement_perspective_swap",
        },
        {
          id: "C",
          labelAr: "5030 الإيجار مدين (Dr) | 1020 البنك مدين (Dr)",
          isCorrect: false,
          misconceptionId: "credit_is_bad_debit_is_good",
        },
        {
          id: "D",
          labelAr: "1050 الأصول الثابتة مدين (Dr) | 1020 البنك دائن (Cr)",
          isCorrect: false,
          misconceptionId: "asset_vs_expense",
        },
      ],
      solutionExplain: {
        colleague:
          "الإيجار مصروف بيزيد مدين، والبنك أصل بيقل دائن.",
        calm_lecturer:
          "مصروف الإيجار يزيد المدين، وحساب البنك أصل ينقص فَيُشهر دائن.",
        direct_pro:
          "Dr Rent Expense 6,000.00; Cr Bank 6,000.00.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l1_dc_return_entry",
        titleAr: "مرتجع أجهزة معيبة",
        scenarioAr:
          "عميل رجّع كيبوردات معيبة بقيمة بيع 4,000.00 من بيع آجل سابق. سجّل طرف تقليل الإيراد.",
        hintAr:
          "المردودات حساب عكسي للإيراد، فبتزيد مدين، وبتقلل العملاء دائن.",
        options: [
          {
            id: "A",
            labelAr: "مدين 4020 مردودات المبيعات 4,000.00 / دائن 1030 العملاء 4,000.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "مدين 1030 العملاء 4,000.00 / دائن 4020 مردودات المبيعات 4,000.00",
            isCorrect: false,
            misconceptionId: "contra_account_wrong_side",
          },
          {
            id: "C",
            labelAr: "مدين 4010 إيرادات المبيعات 4,000.00 / دائن 1010 الصندوق 4,000.00",
            isCorrect: false,
            misconceptionId: "credit_is_bad_debit_is_good",
          },
          {
            id: "D",
            labelAr: "مدين 5060 مصروفات إدارية 4,000.00 / دائن 1030 العملاء 4,000.00",
            isCorrect: false,
            misconceptionId: "asset_vs_expense",
          },
        ],
        verificationLines: [
          "4020 مردودات المبيعات: مدين 4,000.00 (حساب عكسي يقلل الإيراد).",
          "1030 العملاء: دائن 4,000.00 (ينقص المبلغ المستحق على العميل).",
          "تحت الجرد المستمر، أضف Dr 1040 / Cr 5010 لاستعادة التكلفة إن رجعت البضاعة سليمة.",
        ],
        praise: {
          colleague:
            "صح! 4020 مدين لأنها بتقلل الإيراد، و1030 دائن لأنها بتقلل المبلغ على العميل.",
          calm_lecturer:
            "إجابة صحيحة: مردودات المبيعات حساب عكسي للإيراد برصيد طبيعي مدين، ويقابله نقص المدينون.",
          direct_pro:
            "Correct. Dr Sales Returns (contra-revenue) 4,000.00; Cr AR 4,000.00. Under perpetual inventory, also Dr Inventory / Cr COGS for restocked goods.",
        },
      },
      {
        contextId: "ctx_l1_dc_bank_and_depreciation",
        titleAr: "دفع مورد + إهلاك شهري",
        scenarioAr:
          "دفعت الشركة 25,000.00 من البنك (1020 البنك) لمورد، وسجّلت إهلاك شهري 2,000.00 على الأصول الثابتة (1060 مجمع الإهلاك). صنّف 2010 الموردون و1060 مجمع الإهلاك.",
        hintAr:
          "2010 موردون: دفع الالتزامات ينقصها فيمدين. 1060 مجمع الإهلاك: حساب عكسي يزيد دائن.",
        options: [
          {
            id: "A",
            labelAr: "2010 الموردون = مدين (Dr) | 1060 مجمع الإهلاك = دائن (Cr)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "2010 الموردون مدين (Dr) | 1060 مجمع الإهلاك مدين (Dr)",
            isCorrect: false,
            misconceptionId: "contra_account_wrong_side",
          },
          {
            id: "C",
            labelAr: "2010 الموردون دائن (Cr) | 1060 مجمع الإهلاك دائن (Cr)",
            isCorrect: false,
            misconceptionId: "credit_is_bad_debit_is_good",
          },
          {
            id: "D",
            labelAr: "2010 الموردون دائن (Cr) | 1060 مجمع الإهلاك مدين (Dr)",
            isCorrect: false,
            misconceptionId: "bank_statement_perspective_swap",
          },
        ],
        verificationLines: [
          "Dr 2010 25,000.00 (ينقص الموردين).",
          "Cr 1020 25,000.00 (ينقص البنك).",
          "Dr 5050 2,000.00 (مصروف الإهلاك).",
          "Cr 1060 2,000.00 (يزيد مجمع الإهلاك العكسي).",
        ],
        praise: {
          colleague:
            "صح! 2010 قل دائن فمدين، و1060 زاد دائن لأنه عكسي. القيد متوازن.",
          calm_lecturer:
            "إجابة صحيحة: دفع المورد ينقص الالتزام فيُشهر مدين، والإهلاك يزيد مجمع الإهلاك العكسي فيُشهر دائن.",
          direct_pro:
            "Correct. Dr AP 25,000 (decrease liability); Cr Bank 25,000. Dr Depreciation 2,000; Cr Accumulated Depreciation 2,000 (contra-asset).",
        },
      },
    ],
    summary: LESSON_3_SUMMARY,
    relatedCoaCodes: ["1010", "1020", "1030", "1050", "1060", "2010", "4010", "4020", "5030", "5050"],
    relatedGlossaryIds: ["debit_credit", "contra_account", "assets", "liabilities", "equity", "revenue_expenses"],
    autoSearchQuery: "Debit Credit contra accounts accounting",
  },
];

export const STARTER_LESSON_BY_ID = new Map(
  STARTER_LESSONS.map((lesson) => [lesson.id, lesson]),
);
