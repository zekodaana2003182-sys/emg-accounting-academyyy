/* ==========================================================================
   EMG Accounting Academy — 3 Testable Mastery Demo Skills (Phase 3A)
   Each skill has 2 DISTINCT practical contextIds so the strict 2/2 rule can
   be exercised immediately, plus a spaced-repetition flash prompt.
   ========================================================================== */

import type { ToneCopy } from "./onboardingContent";

export interface MasteryContextOption {
  id: string;
  labelAr: string;
  labelEn: string;
}

export interface MasteryContext {
  contextId: string;
  titleAr: string;
  titleEn: string;
  scenarioAr: string;
  scenarioEn: string;
  questionAr: string;
  questionEn: string;
  options: MasteryContextOption[];
  correctOptionId: string;
  correctExplanation: ToneCopy;
  incorrectExplanation: ToneCopy;
  hintAr: string;
  hintEn: string;
  guidedSolutionAr: string;
}

export interface MasteryDemoSkill {
  skillId: string;
  titleAr: string;
  titleEn: string;
  categoryAr: string;
  categoryEn: string;
  contexts: MasteryContext[];
  srFlash: {
    questionAr: string;
    questionEn: string;
    answerAr: string;
    answerEn: string;
  };
}

export const MASTERY_DEMO_SKILLS: MasteryDemoSkill[] = [
  {
    skillId: "profit_vs_cash",
    titleAr: "تمييز الربح عن الكاش",
    titleEn: "Distinguishing Profit from Cash",
    categoryAr: "أساسيات",
    categoryEn: "Fundamentals",
    contexts: [
      {
        contextId: "ctx_credit_sale",
        titleAr: "بيع لابتوب بالآجل",
        titleEn: "Credit laptop sale",
        scenarioAr:
          "بعنا لابتوب بـ 20,000.00 بالآجل، تكلفته 14,000.00، والعميل لسه ما دفعش.",
        scenarioEn:
          "Sold a laptop for 20,000.00 on credit; cost 14,000.00 and the customer has not paid yet.",
        questionAr: "إيه الربح وإيه الكاش المتحصّل؟",
        questionEn: "What is the profit and what cash was collected?",
        options: [
          { id: "A", labelAr: "ربح 6,000.00 | كاش 0.00", labelEn: "Profit 6,000.00 | Cash 0.00" },
          { id: "B", labelAr: "ربح 20,000.00 | كاش 20,000.00", labelEn: "Profit 20,000.00 | Cash 20,000.00" },
          { id: "C", labelAr: "ربح 0.00 | كاش 6,000.00", labelEn: "Profit 0.00 | Cash 6,000.00" },
          { id: "D", labelAr: "خسارة (14,000.00) | كاش 20,000.00", labelEn: "Loss (14,000.00) | Cash 20,000.00" },
        ],
        correctOptionId: "A",
        correctExplanation: {
          colleague:
            "فهمت! الربح 6,000.00 (20,000 ناقص 14,000 تكلفة)، والكاش 0.00 لأن البيع بالآجل والعميل لسه ما دفعش.",
          calm_lecturer:
            "الربح المحاسبي = الإيراد 20,000.00 − تكلفة البضاعة المباعة 14,000.00 = 6,000.00. الكاش المتحصّل = 0.00 لأن التحصيل مؤجل.",
          direct_pro:
            "Profit 6,000.00 = 20,000.00 − 14,000.00. Cash collected 0.00 (credit sale).",
        },
        incorrectExplanation: {
          colleague:
            "لأ — بص على الفاتورة: البيع بالآجل مش فلوس دخلت الصندوق. الربح 6,000 والكاش 0.",
          calm_lecturer:
            "الإجابة غير صحيحة. الربح يُحسب من الإيراد ناقص التكلفة، ولا يُعدّ التحصيل إلا عند استلامه.",
          direct_pro:
            "Incorrect. Profit = revenue − cost. Cash is collected only when the customer pays.",
        },
        hintAr:
          "الربح = السعر − التكلفة. الكاش = الفلوس اللي دخلت الصندوق فعلًا. البيع بالآجل مش كاش.",
        hintEn:
          "Profit = price − cost. Cash = money actually received. Credit sales are not cash.",
        guidedSolutionAr:
          "Dr 1030 20,000.00 | Cr 4010 20,000.00 ; AND Dr 5010 14,000.00 | Cr 1040 14,000.00. Profit 6,000.00, Cash 0.00.",
      },
      {
        contextId: "ctx_unpaid_rent",
        titleAr: "إيجار يناير مستحق",
        titleEn: "January rent accrued",
        scenarioAr:
          "اتحمل إيجار يناير 5,000.00 جنيه وهيتدفع في فبراير.",
        scenarioEn:
          "January rent of 5,000.00 EGP was incurred and will be paid in February.",
        questionAr: "إيه الربح وإيه الكاش في يناير؟",
        questionEn: "What is the profit and cash in January?",
        options: [
          { id: "A", labelAr: "ربح 5,000.00 | كاش 0.00", labelEn: "Profit 5,000.00 | Cash 0.00" },
          { id: "B", labelAr: "ربح (5,000.00) | كاش 0.00", labelEn: "Profit (5,000.00) | Cash 0.00" },
          { id: "C", labelAr: "ربح (5,000.00) | كاش (5,000.00)", labelEn: "Profit (5,000.00) | Cash (5,000.00)" },
          { id: "D", labelAr: "ربح 0.00 | كاش 5,000.00", labelEn: "Profit 0.00 | Cash 5,000.00" },
        ],
        correctOptionId: "B",
        correctExplanation: {
          colleague:
            "فهمت! الإيجار تخص يناير، فالربح نقص 5,000.00، والكاش لسه ما طلعش ففضل 0.00.",
          calm_lecturer:
            "وفق مبدأ الاستحقاق، يُسجَّل مصروف الإيجار في يناير بوصفه التزامًا مستحقًا، فينقص الربح 5,000.00 ولا يتأثر الكاش.",
          direct_pro:
            "Accrual: Rent 5,000.00 in January. Profit −5,000.00; Cash 0.00 (paid in February).",
        },
        incorrectExplanation: {
          colleague:
            "لأ — الإيجار تخص يناير، فالربح نقص 5,000 والكاش لسه ما طلعش.",
          calm_lecturer:
            "الإجابة غير صحيحة. المصروف المستحق يُشهر في فترة الاستفادة دون تأثر الكاش قبل السداد.",
          direct_pro:
            "Incorrect. Expense is recognized in the period of service; cash is unaffected until paid.",
        },
        hintAr:
          "مبدأ الاستحقاق: المصروف يتسجل في الشهر اللي خدمه، حتى لو الفلوس لسه طالعوش.",
        hintEn:
          "Accrual basis: the expense is recorded in the period of service even if unpaid.",
        guidedSolutionAr:
          "Dr 5030 5,000.00 | Cr 2020 5,000.00. Profit −5,000.00, Cash 0.00.",
      },
    ],
    srFlash: {
      questionAr:
        "لو بعت بالآجل، الربح بيتحسب امتى والكاش بيتحسب امتى؟",
      questionEn:
        "If you sell on credit, when is profit recognized vs cash?",
      answerAr:
        "الربح بيتحسب وقت البيع (الإيراد ناقص التكلفة)، والكاش بيتحسب وقت التحصيل فعلًا.",
      answerEn:
        "Profit is recognized at sale (revenue − cost); cash is recognized only when collected.",
    },
  },
  {
    skillId: "debit_credit_assets",
    titleAr: "تحديد جانب الأصول: مدين أم دائن",
    titleEn: "Debit or Credit for Assets",
    categoryAr: "القيد المزدوج",
    categoryEn: "Double entry",
    contexts: [
      {
        contextId: "ctx_customer_transfer",
        titleAr: "تحويل عميل للبنك",
        titleEn: "Customer transfer to bank",
        scenarioAr:
          "عميل حوّل 15,000.00 جنيه على حساب البنك (1020).",
        scenarioEn:
          "A customer transferred 15,000.00 EGP to the bank account (1020).",
        questionAr: "حساب البنك بيتسجل في أنهي جانب؟",
        questionEn: "Which side is the bank account recorded on?",
        options: [
          { id: "A", labelAr: "مدين (Dr)", labelEn: "Debit (Dr)" },
          { id: "B", labelAr: "دائن (Cr)", labelEn: "Credit (Cr)" },
          { id: "C", labelAr: "حقوق ملكية", labelEn: "Equity" },
          { id: "D", labelAr: "مصروف", labelEn: "Expense" },
        ],
        correctOptionId: "A",
        correctExplanation: {
          colleague:
            "أيوه! البنك أصول، والأصول بزيادتها بتزيد مدين. الفلوس دخلت البنك.",
          calm_lecturer:
            "حساب البنك من الأصول، ورصيده الطبيعي مدين. استلام المبلغ يزيد رصيد البنك، فيُشهر مدين.",
          direct_pro:
            "Bank (1020) is an Asset → increases on Debit. Dr 1020, Cr AR.",
        },
        incorrectExplanation: {
          colleague:
            "لأ — البنك أصول والفلوس دخلت، فبيزيد مدين.",
          calm_lecturer:
            "الإجابة غير صحيحة. زيادة الأصول تُشهر في الجانب المدين.",
          direct_pro:
            "Incorrect. Asset increase is recorded on the debit side.",
        },
        hintAr:
          "البنك حساب أصول. الأصول بزيادتها بتزيد مدين.",
        hintEn:
          "Bank is an Asset. Asset increases are recorded on the debit side.",
        guidedSolutionAr:
          "Dr 1020 15,000.00 | Cr 1030 15,000.00.",
      },
      {
        contextId: "ctx_cash_vendor_pay",
        titleAr: "دفع مورد من الصندوق",
        titleEn: "Supplier paid from cash",
        scenarioAr:
          "الشركة دفعت 7,000.00 جنيه للمورد من الصندوق (1010).",
        scenarioEn:
          "The company paid a supplier 7,000.00 EGP from the cash box (1010).",
        questionAr: "حساب الصندوق بيتسجل في أنهي جانب؟",
        questionEn: "Which side is the cash account recorded on?",
        options: [
          { id: "A", labelAr: "مدين (Dr)", labelEn: "Debit (Dr)" },
          { id: "B", labelAr: "دائن (Cr)", labelEn: "Credit (Cr)" },
          { id: "C", labelAr: "مصروف", labelEn: "Expense" },
          { id: "D", labelAr: "إيراد", labelEn: "Revenue" },
        ],
        correctOptionId: "B",
        correctExplanation: {
          colleague:
            "صحيح! الصندوق أصول والفلوس طلعت، فبيقل دائن.",
          calm_lecturer:
            "الصندوق من الأصول، ورصيده الطبيعي مدين. خروج المبلغ ينقص رصيد الصندوق، فيُشهر دائن.",
          direct_pro:
            "Cash (1010) is an Asset → decreases on Credit. Dr Supplier, Cr Cash.",
        },
        incorrectExplanation: {
          colleague:
            "لأ — الصندوق أصول والفلوس طلعت، فبيقل دائن.",
          calm_lecturer:
            "الإجابة غير صحيحة. انخفاض الأصول يُشهر في الجانب الدائن.",
          direct_pro:
            "Incorrect. Asset decrease is recorded on the credit side.",
        },
        hintAr:
          "الصندوق أصول. الأصول بنقصانها بتقل دائن.",
        hintEn:
          "Cash is an Asset. Asset decreases are recorded on the credit side.",
        guidedSolutionAr:
          "Dr 2010 7,000.00 | Cr 1010 7,000.00.",
      },
    ],
    srFlash: {
      questionAr: "لو الحساب أصول وزاد، بيتسجل في أنهي جانب؟",
      questionEn: "If an Asset increases, which side is it recorded on?",
      answerAr: "بيتزيد مدين (Dr).",
      answerEn: "Increases are recorded on the debit (Dr) side.",
    },
  },
  {
    skillId: "contra_accounts",
    titleAr: "فهم الحسابات العكسية",
    titleEn: "Understanding Contra Accounts",
    categoryAr: "الحسابات",
    categoryEn: "Accounts",
    contexts: [
      {
        contextId: "ctx_acc_dep_1060",
        titleAr: "مجمع الإهلاك 1060",
        titleEn: "Accumulated depreciation 1060",
        scenarioAr: "1060 مجمع الإهلاك موجود تحت الأصول.",
        scenarioEn: "Account 1060 Accumulated Depreciation sits under Assets.",
        questionAr: "رصيده الطبيعي إيه؟",
        questionEn: "What is its normal balance?",
        options: [
          { id: "A", labelAr: "مدين", labelEn: "Debit" },
          { id: "B", labelAr: "دائن (حساب عكسي)", labelEn: "Credit (contra account)" },
          { id: "C", labelAr: "مصروف", labelEn: "Expense" },
          { id: "D", labelAr: "صفر دايمًا", labelEn: "Always zero" },
        ],
        correctOptionId: "B",
        correctExplanation: {
          colleague:
            "صحيح! 1060 حساب عكسي، رصيده دائن وبيقلل صافي الأصول الثابتة.",
          calm_lecturer:
            "مجمع الإهلاك من الحسابات العكسية التابعة للأصول، ورصيده الطبيعي دائن. وظيفته تخفيض صافي الأصول الثابتة.",
          direct_pro:
            "1060 is a Contra-Asset with Credit normal balance; it reduces net Fixed Assets.",
        },
        incorrectExplanation: {
          colleague:
            "لأ — 1060 حساب عكسي رصيده دائن وبيقلل الأصول.",
          calm_lecturer:
            "الإجابة غير صحيحة. الحساب العكسي التابعة للأصول يكون رصيده الطبيعي دائن.",
          direct_pro:
            "Incorrect. 1060 is a Contra-Asset with a credit normal balance.",
        },
        hintAr:
          "مجمع الإهلاك بيقلل الأصول، فبيكون دائن.",
        hintEn:
          "Accumulated Depreciation reduces Assets, so its normal balance is credit.",
        guidedSolutionAr:
          "Dr 5050 Depreciation Expense | Cr 1060 Accumulated Depreciation.",
      },
      {
        contextId: "ctx_sales_returns_4020",
        titleAr: "مردودات المبيعات 4020",
        titleEn: "Sales returns 4020",
        scenarioAr: "4020 مردودات المبيعات موجود تحت الإيرادات.",
        scenarioEn: "Account 4020 Sales Returns sits under Revenue.",
        questionAr: "رصيده الطبيعي إيه؟",
        questionEn: "What is its normal balance?",
        options: [
          { id: "A", labelAr: "مدين (حساب عكسي)", labelEn: "Debit (contra account)" },
          { id: "B", labelAr: "دائن", labelEn: "Credit" },
          { id: "C", labelAr: "أصول", labelEn: "Asset" },
          { id: "D", labelAr: "حقوق ملكية", labelEn: "Equity" },
        ],
        correctOptionId: "A",
        correctExplanation: {
          colleague:
            "صحيح! 4020 حساب عكسي، رصيده مدين وبيقلل صافي المبيعات.",
          calm_lecturer:
            "مردودات المبيعات من الحسابات العكسية التابعة للإيرادات، ورصيدها الطبيعي مدين. وظيفتها تخفيض صافي المبيعات.",
          direct_pro:
            "4020 is a Contra-Revenue with Debit normal balance; it reduces net sales.",
        },
        incorrectExplanation: {
          colleague:
            "لأ — 4020 حساب عكسي رصيده مدين وبيقلل المبيعات.",
          calm_lecturer:
            "الإجابة غير صحيحة. الحساب العكسي التابعة للإيرادات يكون رصيده الطبيعي مدين.",
          direct_pro:
            "Incorrect. 4020 is a Contra-Revenue with a debit normal balance.",
        },
        hintAr:
          "المردودات بتقلل الإيراد، فبتكون مدين.",
        hintEn:
          "Sales returns reduce revenue, so their normal balance is debit.",
        guidedSolutionAr:
          "Dr 4020 Sales Returns | Cr 1030 Accounts Receivable.",
      },
    ],
    srFlash: {
      questionAr:
        "الحساب العكسي بيقلل حساب تاني، طبيعي رصيده بيبقى على أنهي جانب؟",
      questionEn:
        "A Contra Account reduces another account; which side is its normal balance?",
      answerAr:
        "بيكون عكسي للطبيعة (مثلاً أصول عكسي دائن، وإيرادات عكسي مدين).",
      answerEn:
        "It is opposite to the related account's nature (e.g., contra-asset is credit; contra-revenue is debit).",
    },
  },
];
