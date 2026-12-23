/* ==========================================================================
   EMG Accounting Academy — Split-out independent lesson
   lesson_2_provisions: Provisions, doubtful debts, and allowance for
   doubtful accounts. Split from the previous combined lesson 15 so fixed
   assets/depreciation keep their original IDs and learner progress.
   ========================================================================== */

import type { LessonDefinition } from "../types/lesson";

export const LESSON_PROVISIONS: LessonDefinition = {
  id: "lesson_2_provisions",
  level: 2,
  order: 16,
  skillId: "skill_l2_provisions",
  skillTitleAr: "المخصصات والديون المشكوك فيها ومخصص الديون المعدومة",
  skillTitleEn: "Provisions, Doubtful Debts & Allowance for Doubtful Accounts",
  titleAr: "المخصصات والديون المشكوك فيها ومخصص الديون المعدومة",
  titleEn: "Provisions, Doubtful Debts & Allowance for Doubtful Accounts",
  estimatedMinutes: 12,
  prerequisites: ["lesson_2_adjustments", "lesson_2_ar_ap"],
  objectivesAr: [
    "تفرّق بين المخصص (التزام محتمل التوقيت أو المقدار) والمصروف المستحق المؤكد.",
    "تكوّن مخصص ديون مشكوك فيها كنسبة من أرصدة العملاء وتعالجه محاسبيًا.",
    "تفرّق بين إعدام دين فعلي وتكوين المخصص الاحترازي، وأثر كل منهما على العملاء والربح.",
  ],
  objectivesEn: [
    "Distinguish a provision (uncertain timing or amount) from a confirmed accrued expense.",
    "Build an allowance for doubtful debts as a percentage of receivables and account for it.",
    "Separate writing off an actual bad debt from creating the precautionary allowance.",
  ],
  intro: {
    colleague:
      "في EMG Trading عندنا عملاء بيتأخروا، وواحد منهم شكله مش هيدفع أصلًا. النهارده هنتعلم إزاي نحجز مخصص للديون المشكوك فيها من بدري بدل ما الربح يقع فجأة، وإمتى نعدم الدين فعلًا.",
    calm_lecturer:
      "يتناول هذا الدرس مفهوم المخصصات وشروط الاعتراف بها، مع تطبيق كامل على مخصص الديون المشكوك فيها وإعدام الديون في دفاتر EMG Trading.",
    direct_pro:
      "Provision = uncertain obligation. Allowance for doubtful debts = contra-asset against AR. Write-off hits the allowance, not new expense.",
  },
  corePointsAr: [
    "المخصص التزام حالي ناتج عن حدث سابق، لكن توقيته أو مقداره غير مؤكد بدقة (مثل مخصص تعويضات أو ديون مشكوك فيها).",
    "مخصص الديون المشكوك فيها حساب عكسي للأصول: يُطرح من العملاء (1030) لعرض صافي القابل للتحصيل، ولا يلغي حق الشركة القانوني عند العميل.",
    "تكوين المخصص أو زيادته مصروف يُحمّل على الفترة، أما إعدام دين محدد لاحقًا فيُقفل من المخصص نفسه لا كمصروف جديد.",
    "نسبة المخصص تُبنى على خبرة الشركة في التحصيل وأعمار الديون، وتُراجع كل فترة وتُعدّل بالزيادة أو التخفيض.",
  ],
  corePointsEn: [
    "A provision is a present obligation from a past event with uncertain timing or amount.",
    "Allowance for doubtful debts is a contra-asset deducted from AR (1030) to show net realizable value.",
    "Creating or increasing the allowance is a period expense; writing off a specific debt later closes against the allowance.",
    "The allowance rate follows collection experience and aging, reviewed every period.",
  ],
  deskBridge: {
    studiedAr: "المخصصات ومخصص الديون المشكوك فيها وإعدام الديون.",
    inOfficeAr:
      "في الشغل الحقيقي المدير المالي بيطلب كشف أعمار ديون العملاء كل شهر، وأي عميل متعثر بيتحجز له مخصص قبل ما يبقى خبر الإفلاس رسمي.",
    documentHintAr:
      "كشف أعمار الديون (Aging) + محضر اعتماد تكوين المخصص أو إعدام الدين من الإدارة.",
    mistakeToAvoidAr:
      "إعدام دين العميل مباشرة من العملاء وقت الشك فقط، دون تكوين مخصص مسبق ودون اعتماد إداري موثّق.",
  },
  explainAnotherWay: {
    analogy: {
      colleague:
        "المخصص زي ما تحجز جزء من مرتبك كل شهر لصيانة عربية عارف إنها هتعطل، بس مش عارف إمتى وبكام بالظبط.",
      calm_lecturer:
        "المخصص تقدير محاسبي منظم لالتزام محتمل التوقيت أو المقدار، يُبنى على أدلة موضوعية وخبرة سابقة ويراجع دوريًا.",
      direct_pro:
        "Provision = reserving today for a probable future outflow you cannot price exactly yet.",
    },
    simplerExample: {
      colleague:
        "عملاء آخر السنة 200,000.00 جنيه وخبرتنا إن 5% مش بيتحصّل: نحجز 10,000.00 مخصص، فيظهر صافي العملاء القابل للتحصيل 190,000.00.",
      calm_lecturer:
        "تُحسب نسبة المخصص من أرصدة العملاء وفق أعمار الديون ونسب التحصيل التاريخية لكل شريحة عمرية.",
      direct_pro:
        "AR 200,000 × 5% doubtful = 10,000 allowance. Net AR shown = 190,000.",
    },
    stepByStep: {
      colleague: [
        "هات كشف أعمار ديون العملاء آخر الفترة.",
        "حدد نسبة الشك لكل شريحة حسب خبرة التحصيل.",
        "احسب المخصص المطلوب وقارنه بالرصيد الحالي.",
        "سجّل الفرق بس: زيادة المخصص مصروف، ونقصانه يخفّض المصروف.",
      ],
      calm_lecturer: [
        "اجمع أرصدة العملاء مصنفة بالأعمار.",
        "قدّر نسبة عدم التحصيل لكل فئة عمرية.",
        "احسب رصيد المخصص المستهدف آخر الفترة.",
        "أثبت التسوية بالفرق بين المستهدف والرصيد الدفتري الحالي.",
      ],
      direct_pro: [
        "1. Age the receivables.",
        "2. Apply doubtful % per bucket.",
        "3. Target allowance = Σ bucket × %.",
        "4. Book only the difference vs current allowance.",
      ],
    },
    impactTable: [
      { label: "تكوين مخصص جديد", effect: "down", note: "مصروف يقلل ربح الفترة وصافي العملاء" },
      { label: "إعدام دين مغطى بالمخصص", effect: "none", note: "لا مصروف جديد؛ يُقفل من المخصص" },
      { label: "تحصيل دين كان معدومًا", effect: "up", note: "يُعاد إثبات العميل ثم يُحصّل، ويظهر أثره كتحصيل" },
    ],
  },
  workedExample: {
    titleAr: "تكوين مخصص ديون مشكوك فيها في EMG Trading",
    scenarioLines: [
      "أرصدة العملاء في 31 ديسمبر بلغت 200,000.00 جنيه.",
      "من خبرة التحصيل السابقة، تُقدَّر الديون المشكوك فيها بنسبة 5% من الرصيد.",
      "لا يوجد رصيد مخصص قائم من فترات سابقة (أول مرة يُكوَّن).",
    ],
    steps: [
      {
        stepNumber: 1,
        titleAr: "احسب المخصص المستهدف",
        detailAr: "المخصص المطلوب = 200,000.00 × 5% = 10,000.00 جنيه.",
        visualTag: "5%",
      },
      {
        stepNumber: 2,
        titleAr: "سجّل قيد التكوين",
        detailAr: "مدين مصروف ديون مشكوك فيها 10,000.00 / دائن مخصص الديون المشكوك فيها 10,000.00 (حساب عكسي يُطرح من العملاء).",
        visualTag: "Dr / Cr",
      },
      {
        stepNumber: 3,
        titleAr: "اعرض صافي العملاء",
        detailAr: "صافي العملاء القابل للتحصيل في المركز المالي = 200,000.00 − 10,000.00 = 190,000.00 جنيه، مع بقاء حق الشركة عند كل عميل كما هو قانونًا.",
        visualTag: "Net AR",
      },
    ],
    verificationAr:
      "تحقق: المخصص لا يمس رصيد أي عميل بعينه، أثره على ربح الفترة (10,000.00) كمصروف، وصافي العملاء المعروض 190,000.00.",
  },
  fadedExample: {
    promptAr: "رصيد مخصص قائم 6,000.00 جنيه، وبنهاية الفترة الجديدة أصبح المخصص المستهدف 9,000.00 جنيه. ما قيد التسوية الصحيح؟",
    givenSummaryLines: [
      "المخصص الحالي: 6,000.00 جنيه (دائن).",
      "المخصص المستهدف بعد إعادة التقدير: 9,000.00 جنيه.",
      "المطلوب إثبات الفرق فقط.",
    ],
    missingLabelAr: "اختر قيد تسوية المخصص الصحيح:",
    options: [
      {
        id: "A",
        labelAr: "مدين مصروف ديون مشكوك فيها 3,000.00 / دائن مخصص الديون المشكوك فيها 3,000.00",
        isCorrect: true,
      },
      {
        id: "B",
        labelAr: "مدين مصروف ديون مشكوك فيها 9,000.00 / دائن مخصص الديون المشكوك فيها 9,000.00",
        isCorrect: false,
        customNoteAr: "كده هتضاعف الرصيد القائم؛ التسوية دايمًا بالفرق بين المستهدف والحالي بس.",
      },
      {
        id: "C",
        labelAr: "مدين مخصص الديون المشكوك فيها 3,000.00 / دائن العملاء 3,000.00",
        isCorrect: false,
        customNoteAr: "زيادة المخصص لا تقلل العملاء مباشرة؛ المخصص حساب عكسي مستقل يُعرض مطروحًا منهم.",
      },
    ],
    solutionExplain: {
      colleague:
        "بنزوّد المخصص بالفرق بس: من 6,000 لـ 9,000 يعني 3,000 مصروف إضافي، مش 9,000 من أول وجديد.",
      calm_lecturer:
        "تُثبت تسوية المخصص دائمًا بالفرق بين الرصيد المستهدف والرصيد الدفتري القائم قبل التسوية.",
      direct_pro:
        "Adjustment = Target 9,000 − Existing 6,000 = Dr Expense 3,000 / Cr Allowance 3,000.",
    },
  },
  soloTasks: [
    {
      contextId: "ctx_l2_prov_allowance_build",
      titleAr: "حساب وتكوين المخصص",
      scenarioAr:
        "أرصدة العملاء 300,000.00 جنيه ونسبة الديون المشكوك فيها 4% ولا يوجد مخصص قائم. ما القيد الصحيح؟",
      hintAr: "احسب المستهدف كنسبة من رصيد العملاء، وافتكر إن المخصص عكسي للعملاء مش التزام للموردين.",
      options: [
        {
          id: "A",
          labelAr: "مدين مصروف ديون مشكوك فيها 12,000.00 / دائن مخصص الديون المشكوك فيها 12,000.00",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "مدين العملاء 12,000.00 / دائن إيراد المبيعات 12,000.00",
          isCorrect: false,
          customNoteAr: "تكوين المخصص لا يخلق مبيعات ولا يزوّد العملاء؛ أثره مصروف وحساب عكسي.",
        },
        {
          id: "C",
          labelAr: "مدين مخصص الديون المشكوك فيها 12,000.00 / دائن الخزينة 12,000.00",
          isCorrect: false,
          customNoteAr: "مفيش أي حركة خزينة في تكوين المخصص؛ ده تقدير محاسبي مش دفعة نقدية.",
        },
        {
          id: "D",
          labelAr: "لا قيد حتى يتأكد إفلاس العميل رسميًا",
          isCorrect: false,
          customNoteAr: "الانتظار لليقين الكامل بيأخر الاعتراف بالخسارة المحتملة وبيضخّم ربح فترات سابقة.",
        },
      ],
      verificationLines: [
        "المخصص = 300,000.00 × 4% = 12,000.00.",
        "القيد: Dr مصروف ديون مشكوك فيها / Cr مخصص الديون المشكوك فيها.",
      ],
      praise: {
        colleague: "الله عليك يا بشمحاسب، حسبت المخصص وسجلته من غير ما تلخبط العملاء.",
        calm_lecturer: "أحسنت حساب المخصص المستهدف وإثباته كحساب عكسي للعملاء.",
        direct_pro: "Correct: Allowance = 4% × AR, expensed against the contra-asset.",
      },
    },
    {
      contextId: "ctx_l2_prov_writeoff",
      titleAr: "إعدام دين مغطى بالمخصص",
      scenarioAr:
        "عميل أُفلس رسميًا ومستحق عليه 8,000.00 جنيه، ويوجد مخصص ديون مشكوك فيها قائم 10,000.00 جنيه. ما قيد الإعدام الصحيح؟",
      hintAr: "الدين المعدوم بيُقفل من المخصص اللي اتكوّن عشانه، ورصيد العميل بيتصفّر.",
      options: [
        {
          id: "A",
          labelAr: "مدين مخصص الديون المشكوك فيها 8,000.00 / دائن العملاء 8,000.00",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "مدين مصروف ديون معدومة 8,000.00 / دائن العملاء 8,000.00",
          isCorrect: false,
          customNoteAr: "طالما فيه مخصص قائم، الإعدام يُقفل منه ومش بيتحمّل مصروف جديد على الفترة.",
        },
        {
          id: "C",
          labelAr: "مدين العملاء 8,000.00 / دائن مخصص الديون المشكوك فيها 8,000.00",
          isCorrect: false,
          customNoteAr: "كده زوّدت العميل والمخصص مع بعض؛ الإعدام بيقلل الاتنين.",
        },
        {
          id: "D",
          labelAr: "لا قيد؛ يُترك رصيد العميل كما هو للأبد",
          isCorrect: false,
          customNoteAr: "بعد تأكد عدم القابلية للتحصيل باعتماد موثّق، لازم تصفير رصيد العميل من الدفاتر.",
        },
      ],
      verificationLines: [
        "الإعدام: Dr مخصص الديون المشكوك فيها 8,000.00 / Cr العملاء 8,000.00.",
        "أثر الربح وقت الإعدام = 0 لأن المصروف اتحمّل وقت تكوين المخصص.",
      ],
      praise: {
        colleague: "تمام يا معلم، أعدمت الدين من المخصص من غير مصروف مكرر.",
        calm_lecturer: "إعدام صحيح مقابل المخصص القائم دون تحميل مصروف جديد.",
        direct_pro: "Correct: Write-off Dr Allowance / Cr AR; no new expense.",
      },
    },
  ],
  summary: {
    colleague:
      "المخصص حجز احترازي لخسارة محتملة: بيتحسب نسبة من العملاء، بيتصعّد كمصروف وقت تكوينه، والإعدام الحقيقي بعدين بيُقفل منه من غير وجعة راس جديدة للربح.",
    calm_lecturer:
      "المخصص التزام محتمل التوقيت أو المقدار يُعترف به عند وجود دليل على الخسارة، ومخصص الديون المشكوك فيها حساب عكسي يعرض العملاء بصافي القابلة للتحصيل.",
    direct_pro:
      "Provision: uncertain obligation. Allowance: contra-AR. Build = expense; write-off = against allowance.",
  },
  relatedCoaCodes: ["1030", "5060"],
  relatedGlossaryIds: [],
  autoSearchQuery: "شرح المخصصات ومخصص الديون المشكوك فيها وإعدام الديون محاسبة",
};
