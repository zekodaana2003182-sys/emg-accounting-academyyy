/* ==========================================================================
   EMG Accounting Academy — Onboarding, diagnostic quiz, pathways & Level-0 lesson
   Exact content locked for Phase 1A.
   ========================================================================== */

import type {
  DailyTimeOption,
  ExplanationTone,
  JourneyPathway,
  LearningLanguageMode,
  UserStartingTrack,
} from "../types/domain";

/* --------------------------------------------------------------------------
   Tone-aware micro-copy helper
   -------------------------------------------------------------------------- */

export interface ToneCopy {
  colleague: string;
  calm_lecturer: string;
  direct_pro: string;
}

export function toneText(tone: ExplanationTone, copy: ToneCopy): string {
  return copy[tone];
}

export const TONE_OPTIONS: {
  value: ExplanationTone;
  labelAr: string;
  labelEn: string;
  subtitleAr: string;
}[] = [
  {
    value: "colleague",
    labelAr: "زميلك في الشركة",
    labelEn: "Your coworker",
    subtitleAr: "دافئ وعملي، زي واحد شغال معاك.",
  },
  {
    value: "calm_lecturer",
    labelAr: "المحاضر الهادي",
    labelEn: "Calm lecturer",
    subtitleAr: "هادئ ومنظّم، شرح أكاديمي مرتب.",
  },
  {
    value: "direct_pro",
    labelAr: "المختصر العملي",
    labelEn: "Direct pro",
    subtitleAr: "نقاط مختصرة + مصطلح إنجليزي.",
  },
];

export const TONE_GREETINGS: Record<ExplanationTone, (name: string) => string> = {
  colleague: (name) =>
    `أهلاً ${name || "يا صديقي"}، أنا زميلك في الشركة. هناخد الخطوات واحدة واحدة ومن غير تعقيد.`,
  calm_lecturer: (name) =>
    `أهلًا ${name || "بك"}، سأرافقك في التعلّم بهدوء ومنهجية، خطوة بخطوة.`,
  direct_pro: (name) =>
    `${name || "Learner"} — نبدأ بالمهمة العملية، ونستخدم مصطلح المحاسبة الإنجليزي حيث يلزم.`,
};

export const LANGUAGE_OPTIONS: {
  value: LearningLanguageMode;
  labelAr: string;
  labelEn: string;
  direction: "rtl" | "ltr";
}[] = [
  {
    value: "ar_egy_ar_terms",
    labelAr: "عربي (مصطلحات عربية)",
    labelEn: "Arabic — Arabic terms",
    direction: "rtl",
  },
  {
    value: "ar_egy_en_terms",
    labelAr: "عربي + مصطلحات إنجليزية",
    labelEn: "Arabic + English terms",
    direction: "rtl",
  },
  {
    value: "en_core",
    labelAr: "English (LTR)",
    labelEn: "English (LTR)",
    direction: "ltr",
  },
];

export const DAILY_TIME_OPTIONS: DailyTimeOption[] = [15, 30, 60];

export const STARTING_TRACKS: {
  value: UserStartingTrack;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  descriptionEn: string;
}[] = [
  {
    value: "absolute_beginner",
    labelAr: "أول مرة أسمع عن المحاسبة",
    labelEn: "First time hearing about accounting",
    descriptionAr: "أبدأ من الصفر مع أساسيات القيد والمستند.",
    descriptionEn: "Start from zero with journal entries and source documents.",
  },
  {
    value: "rusty_grad",
    labelAr: "خريج وناسي الشغل",
    labelEn: "Graduate who forgot the work",
    descriptionAr: "نعرف الأساسيات لكن محتاجة إنعاش سريع.",
    descriptionEn: "We know the basics but need a quick refresher.",
  },
  {
    value: "working_accountant",
    labelAr: "بشتغل أو داخل شغل قريب",
    labelEn: "Working or starting a job soon",
    descriptionAr: "نركّز على استلام الشغل والمهام اليومية.",
    descriptionEn: "Focus on handover and daily work tasks.",
  },
];

/* --------------------------------------------------------------------------
   Dual pathway definitions
   -------------------------------------------------------------------------- */

export interface JourneyPathwayDef {
  id: JourneyPathway;
  titleAr: string;
  titleEn: string;
  shortAr: string;
  shortEn: string;
  milestonesAr: string[];
  milestonesEn: string[];
}

export const JOURNEY_PATHWAYS: JourneyPathwayDef[] = [
  {
    id: "pre_employment",
    titleAr: "مسار ما قبل التوظيف",
    titleEn: "Pre-Employment Track",
    shortAr:
      "من بعد التخرج أو الصفر المطلق لحد ما تجهّز نفسك وتقدّم على أول وظيفة.",
    shortEn:
      "From graduation or absolute zero until you are ready to apply for your first job.",
    milestonesAr: [
      "التأسيس من الصفر",
      "القيود والمستندات",
      "محاكاة EMG Trading",
      "Excel ودليل الوظائف",
      "المقابلات وملف الإنجاز",
    ],
    milestonesEn: [
      "Fundamentals from zero",
      "Journal entries & documents",
      "EMG Trading simulation",
      "Excel & job directory",
      "Interviews & achievement log",
    ],
  },
  {
    id: "post_employment",
    titleAr: "مسار ما بعد التوظيف (أول يوم وأول شهر)",
    titleEn: "Post-Employment & First Day Track",
    shortAr:
      "لو اتقبلت في وظيفة أو داخل شغل قريب: استلام الشغل، الورق، والمهام اليومية.",
    shortEn:
      "If you already have a job or are starting soon: handover, paperwork, and daily tasks.",
    milestonesAr: [
      "استلام الشغل والأرشفة",
      "التعامل مع المستندات الناقصة",
      "التواصل مع الأقسام والمدير المالي",
      "الإقفال الشهري",
      "محاكي أول يوم شغل",
    ],
    milestonesEn: [
      "Handover & archiving",
      "Missing documents handling",
      "Communicating with departments & CFO",
      "Monthly close",
      "First workday simulator",
    ],
  },
];

export const PATHWAY_BADGE_AR =
  "التجربة التفاعلية الكاملة تُضاف تدريجيًا في المراحل 1B ← 8";
export const PATHWAY_BADGE_EN =
  "The full interactive experience is added gradually in Phases 1B ← 8";

/* --------------------------------------------------------------------------
   Diagnostic quiz — exact 5 questions
   -------------------------------------------------------------------------- */

export interface DiagnosticOption {
  id: string;
  labelAr: string;
  labelEn: string;
}

export interface DiagnosticQuestion {
  id: string;
  promptAr: string;
  promptEn: string;
  options: DiagnosticOption[];
  correctIndex: number;
  explanation: ToneCopy;
}

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: "q1-asset-swap",
    promptAr:
      "شركة EMG Trading اشترت طابعة للمكتب بـ 8,000.00 جنيه كاش هتستخدمها 5 سنين. إجمالي الأصول يحصل له إيه فورًا؟",
    promptEn:
      "EMG Trading bought an office printer for 8,000.00 EGP in cash, to be used for 5 years. What happens to total assets immediately?",
    options: [
      { id: "A", labelAr: "يزيد 8,000.00", labelEn: "Increases by 8,000.00" },
      { id: "B", labelAr: "يقل 8,000.00", labelEn: "Decreases by 8,000.00" },
      { id: "C", labelAr: "يفضل ثابت", labelEn: "Stays unchanged" },
      { id: "D", labelAr: "يظهر كمصروف كامل فورًا", labelEn: "Appears as a full expense at once" },
    ],
    correctIndex: 2,
    explanation: {
      colleague:
        "تمام يا صديقي — تبديل أصول بأصول: الفلوس (1010) نزلت 8,000.00 والجهاز (1050) زاد 8,000.00. صافي أثر إجمالي الأصول صفر، وده بالظبط منطق التبديل.",
      calm_lecturer:
        "الإجابة الصحيحة هي التثبيت. شراء أصل ثابت كاش هو مبادلة أصل بأصل: تنخفض النقدية بمقدار 8,000.00 وترتفع الأصول الثابتة بالمقدار نفسه، لذلك لا يتغير إجمالي الأصول.",
      direct_pro:
        "Answer: assets unchanged. Cash (1010) −8,000.00, Fixed Assets (1050) +8,000.00. Asset-for-asset swap → zero net change in total assets.",
    },
  },
  {
    id: "q2-bank-debit",
    promptAr:
      "عميل سدّد فاتورة قديمة بمبلغ 10,000.00 جنيه تحويل على حساب البنك (1020). حساب البنك بيتسجّل في أنهي جانب؟",
    promptEn:
      "A customer paid an old invoice of 10,000.00 EGP by transfer to bank account (1020). On which side is the bank account recorded?",
    options: [
      { id: "A", labelAr: "مدين (Dr)", labelEn: "Debit (Dr)" },
      { id: "B", labelAr: "دائن (Cr)", labelEn: "Credit (Cr)" },
      { id: "C", labelAr: "مش بيتسجل", labelEn: "Not recorded" },
      { id: "D", labelAr: "حقوق ملكية", labelEn: "Equity" },
    ],
    correctIndex: 0,
    explanation: {
      colleague:
        "أيوه — البنك (1020) حساب أصول، وأي زيادة في الأصول بتتسجل مدين (Dr). متخدعش بتعبيرات كشف الحساب البنكي؛ عندنا في الدفاتر الفلوس اللي دخلت مدين.",
      calm_lecturer:
        "حساب البنك من حسابات الأصول، ورصيده الطبيعي مدين. استلام مبلغ من العميل يزيد رصيد البنك، فيُشهر مدين. انتبه لاختلاط المصطلح بين كشف البنك والدفاتر.",
      direct_pro:
        "Bank (1020) is an Asset → increases on the Debit side. Dr 1020. Do not follow bank-statement wording.",
    },
  },
  {
    id: "q3-contra-asset",
    promptAr:
      "حساب (1060) مجمع الإهلاك موجود تحت فئة الأصول (1). طبيعة رصيده الأساسية إيه؟",
    promptEn:
      "Account (1060) Accumulated Depreciation sits under Asset category (1). What is its normal balance?",
    options: [
      { id: "A", labelAr: "مدين", labelEn: "Debit" },
      { id: "B", labelAr: "دائن (حساب عكسي)", labelEn: "Credit (contra account)" },
      { id: "C", labelAr: "مصروف", labelEn: "Expense" },
      { id: "D", labelAr: "صفر دايمًا", labelEn: "Always zero" },
    ],
    correctIndex: 1,
    explanation: {
      colleague:
        "صحيح — (1060) مجمع الإهلاك حساب عكسي (Contra-Asset) رصيده الطبيعي دائن، وبيقلل قيمة الأصول الثابتة (1050) بدال ما يزيدها.",
      calm_lecturer:
        "مجمع الإهلاك من الحسابات العكسية التابعة للأصول، وطبيعته الدائنة. وظيفته تخفيض صافي الأصول الثابتة بإظهار الجزء المستهلك منها.",
      direct_pro:
        "1060 Accumulated Depreciation = Contra-Asset with Credit normal balance. It reduces net Fixed Assets (1050).",
    },
  },
  {
    id: "q4-accrual",
    promptAr:
      "فاتورة كهرباء يناير قيمتها 1,500.00 جنيه ولسه هتتدفع في فبراير. تتسجل في أنهي شهر؟",
    promptEn:
      "January electricity bill is 1,500.00 EGP and will be paid in February. In which month is it recorded?",
    options: [
      { id: "A", labelAr: "فبراير لما الفلوس تطلع", labelEn: "February, when the money leaves" },
      {
        id: "B",
        labelAr: "يناير مقابل مصروفات مستحقة (2020)",
        labelEn: "January against Accrued Expenses (2020)",
      },
      { id: "C", labelAr: "تتقسم نصين", labelEn: "Split it in half" },
      { id: "D", labelAr: "متتسجلش إلا آخر السنة", labelEn: "Only at year end" },
    ],
    correctIndex: 1,
    explanation: {
      colleague:
        "أيوه — مبدأ الاستحقاق: المصروف بيتسجل في الشهر اللي خدمه، في يناير، وعشان الفلوس لسه مش طلعوا هنستخدم مصروفات مستحقة (2020).",
      calm_lecturer:
        "وفق مبدأ الاستحقاق (Accrual Principle)، يُسجَّل مصروف الكهرباء في يناير بوصفه مصرفًا مستحقًا (2020) حتى يُسوّى نقديًا في فبراير. لا نؤجل إثبات المصروف حتى موعد السداد.",
      direct_pro:
        "Accrual principle: record the expense in January (month of service) against Accrued Expenses (2020). Payment in February only settles the liability.",
    },
  },
  {
    id: "q5-perpetual",
    promptAr:
      "بنظام الجرد المستمر (Perpetual)، لو EMG Trading باعت لابتوب تكلفته 15,000.00 بسعر 20,000.00، إيه اللي لازم يتسجّل؟",
    promptEn:
      "Under perpetual inventory, if EMG Trading sold a laptop costing 15,000.00 for 20,000.00, what must be recorded?",
    options: [
      { id: "A", labelAr: "الإيراد بس 20,000.00", labelEn: "Revenue only 20,000.00" },
      { id: "B", labelAr: "الفرق بس 5,000.00", labelEn: "Only the difference 5,000.00" },
      {
        id: "C",
        labelAr:
          "قيدين/أثرين: إثبات المبيعات (4010) وإثبات التكلفة (5010) وتخفيض المخزون (1040)",
        labelEn:
          "Two entries: recognize sales (4010), recognize cost (5010) and reduce inventory (1040)",
      },
      { id: "D", labelAr: "المصروف آخر السنة فقط", labelEn: "Expense only at year end" },
    ],
    correctIndex: 2,
    explanation: {
      colleague:
        "بالظبط — بيع في الجرد المستمر بيلف قيدين: نحط الإيراد 4010 ونشيل المخزون 1040 ونحط التكلفة 5010 على طول. الفرق 5,000.00 هو الربح الإجمالي مش المصروف الكامل.",
      calm_lecturer:
        "في نظام الجرد المستمر، كل عملية بيع تستتبع تسجيل الإيراد في (4010)، وتخفيض المخزون (1040)، وتثبيت تكلفة البضاعة المباعة في (5010). بذلك يظهر الربح الإجمالي مباشرة.",
      direct_pro:
        "Perpetual: record Sales Revenue (4010), reduce Inventory (1040) and recognize COGS (5010) immediately at every sale. Gross profit = 20,000.00 − 15,000.00 = 5,000.00.",
    },
  },
];

/** Routing rule from the diagnostic score. */
export function routeDiagnosticScore(score: number): {
  recommendedStartLevel: 0 | 1 | 2;
  beginnerMode: boolean;
} {
  if (score <= 2) return { recommendedStartLevel: 0, beginnerMode: true };
  if (score <= 4) return { recommendedStartLevel: 1, beginnerMode: true };
  return { recommendedStartLevel: 2, beginnerMode: false };
}

/* --------------------------------------------------------------------------
   Level-0 interactive preview lesson — exact scenario
   -------------------------------------------------------------------------- */

export interface PreviewTimelineStep {
  id: string;
  order: number;
  titleAr: string;
  accountCode: string;
  amountMinor: number;
  noteAr?: string;
  noteMinor?: number;
}

export interface PreviewLessonOption {
  id: string;
  profitMinor: number;
  cashMinor: number;
  correct: boolean;
  labelEn: string;
}

export const PREVIEW_LESSON = {
  titleAr: "إيه الفرق بين الربح والكاش؟",
  titleEn: "Profit vs. Cash Flow",
  questionAr:
    "في نهاية الشهر، إيه هو الربح المحاسبي والكاش المتبقي بالصندوق؟",
  questionEn: "At month end, what is the accounting profit and the cash remaining in the cash box?",
  timeline: [
    {
      id: "t1",
      order: 1,
      titleAr: "بدأت الشهر ومعاك في الصندوق (1010)",
      accountCode: "1010",
      amountMinor: 3000000,
      noteAr: "رأس مال",
      noteMinor: 3000000,
    },
    {
      id: "t2",
      order: 2,
      titleAr: "اشتريت لابتوب بضاعة كاش",
      accountCode: "1040",
      amountMinor: -1800000,
      noteAr: "المتبقي بالصندوق",
      noteMinor: 1200000,
    },
    {
      id: "t3",
      order: 3,
      titleAr: "بعت اللابتوب لشركة بالآجل (هتدفع الشهر الجاي)",
      accountCode: "4010",
      amountMinor: 2500000,
    },
    {
      id: "t4",
      order: 4,
      titleAr: "دفعت فاتورة كهرباء ومرافق للمكتب كاش",
      accountCode: "5040",
      amountMinor: -200000,
      noteAr: "المتبقي بالصندوق",
      noteMinor: 1000000,
    },
  ] as PreviewTimelineStep[],
  options: [
    {
      id: "A",
      profitMinor: 500000,
      cashMinor: 1000000,
      correct: true,
      labelEn: "Profit 5,000.00 | Cash 10,000.00",
    },
    {
      id: "B",
      profitMinor: 2500000,
      cashMinor: 2500000,
      correct: false,
      labelEn: "Profit 25,000.00 | Cash 25,000.00",
    },
    {
      id: "C",
      profitMinor: -2000000,
      cashMinor: 1000000,
      correct: false,
      labelEn: "Loss (20,000.00) | Cash 10,000.00",
    },
    {
      id: "D",
      profitMinor: 700000,
      cashMinor: 1200000,
      correct: false,
      labelEn: "Profit 7,000.00 | Cash 12,000.00",
    },
  ] as PreviewLessonOption[],
  equations: {
    profit: {
      revenueMinor: 2500000,
      costMinor: 1800000,
      expenseMinor: 200000,
      resultMinor: 500000,
    },
    cash: {
      openingMinor: 3000000,
      purchaseMinor: 1800000,
      expenseMinor: 200000,
      resultMinor: 1000000,
    },
    balance: {
      assets: [
        { labelAr: "كاش", minor: 1000000 },
        { labelAr: "عملاء", minor: 2500000 },
      ],
      equity: [
        { labelAr: "رأس مال", minor: 3000000 },
        { labelAr: "ربح", minor: 500000 },
      ],
      totalMinor: 3500000,
    },
  },
  explanations: {
    correct: {
      colleague:
        "فهمت! الربح 5,000.00 لأننا بعنا بـ25,000.00 وشلنا تكلفة اللابتوب 18,000.00 وفاتورة الكهرباء 2,000.00. والفلوس اللي باقي في الصندوق 10,000.00 لأن المبيعات لسه ما دخلتش (بالآجل).",
      calm_lecturer:
        "إجابة صحيحة. الربح المحاسبي = الإيراد 25,000.00 − تكلفة البضاعة المباعة 18,000.00 − مصروف المرافق 2,000.00 = 5,000.00. بينما الكاش الفعلي = 30,000.00 − 18,000.00 − 2,000.00 = 10,000.00 لأن تحصيل العميل مؤجل.",
      direct_pro:
        "Correct. Profit = 25,000.00 − 18,000.00 − 2,000.00 = 5,000.00 EGP. Cash = 30,000.00 − 18,000.00 − 2,000.00 = 10,000.00 EGP (receivable pending).",
    } satisfies ToneCopy,
    incorrect: {
      colleague:
        "لأ — بص على الفاتورة: المبيعات بالآجل مش فلوس دخلت الصندوق. الربح بيتحسب من الإيراد ناقص التكلفة ونصيب الكهرباء، والكاش مش بيزيد غير لما العميل يسدد.",
      calm_lecturer:
        "الإجابة غير صحيحة. الربح لا يساوي المبيعات ولا الكاش. يُحسب الربح بطرح تكلفة البضاعة المباعة ومصروفات الفترة من الإيراد، ولا يُعدّ تحصيل العميل إلا عند استلامه.",
      direct_pro:
        "Incorrect. Profit = revenue − COGS − period expense. Cash only increases when the customer actually pays. Do not equate sales with cash.",
    } satisfies ToneCopy,
  },
};

/* --------------------------------------------------------------------------
   Beginner accordion content (future tracks)
   -------------------------------------------------------------------------- */

export const BEGINNER_ADVANCED_TRACKS = [
  { ar: "الضرائب الواقعية", en: "Real-world taxation" },
  { ar: "معايير المحاسبة الدولية", en: "International accounting standards" },
  { ar: "المراجعة والتدقيق", en: "Auditing" },
  { ar: "التكاليف المتقدمة", en: "Advanced costing" },
  { ar: "SAP / Oracle", en: "SAP / Oracle" },
] as const;

/* --------------------------------------------------------------------------
   Placeholder copy for future role directory (1B)
   -------------------------------------------------------------------------- */

export const TARGET_ROLE_PLACEHOLDER = {
  titleAr: "دليل الـ 24 وظيفة محاسبية",
  titleEn: "24 Accounting Jobs Directory",
  statusAr: "جاهز للاختيار",
  statusEn: "Ready to pick",
  bodyAr:
    "اختار الوظيفة اللي بتستهدفها من دليل الـ 24 وظيفة عشان نربطلك الدروس والمهام المطلوبة ليها.",
  bodyEn:
    "Pick your target role from the 24-role directory to unlock your tailored lessons and task plan.",
};
