/* ==========================================================================
   EMG Accounting Academy — Managerial Accounting Track, Units 01-03
   Introduction & information quality, advanced cost/CVP analysis without
   repeating the Cost track, and short-term decision information.
   ========================================================================== */

import type { LessonDefinition, ToneCopy } from "../types/lesson";

function tones(colleague: string, calm_lecturer: string, direct_pro: string): ToneCopy {
  return { colleague, calm_lecturer, direct_pro };
}

export const LESSONS_MANAGERIAL_DECISIONS: LessonDefinition[] = [
  /* --------------------- 01 · Introduction & quality --------------------- */
  {
    id: "lesson_man_01_introduction",
    level: 1,
    order: 35,
    skillId: "skill_man_01_introduction",
    skillTitleAr: "مدخل المحاسبة الإدارية وجودة معلوماتها",
    skillTitleEn: "Managerial Accounting Introduction & Information Quality",
    titleAr: "مدخل المحاسبة الإدارية وجودة المعلومات المحاسبية",
    titleEn: "Managerial Accounting: Purpose, Decisions & Information Quality",
    estimatedMinutes: 12,
    prerequisites: ["lesson_cost_01_foundations"],
    objectivesAr: [
      "تفرّق بين المحاسبة الإدارية والمالية في المستخدم والزمن والقواعد والتفصيل.",
      "تربط المحاسبة الإدارية بثلاث وظائف: التخطيط والرقابة وصنع القرار.",
      "تحكم على جودة المعلومة الإدارية: ملاءمة وتوقيت مقابل دقة مفرطة متأخرة، وتلتزم أخلاقيات المهنة.",
    ],
    objectivesEn: [
      "Contrast managerial vs financial accounting by user, timing, rules, and detail.",
      "Tie managerial accounting to planning, control, and decision-making.",
      "Judge information quality: relevance and timeliness vs overprecision, with professional ethics.",
    ],
    intro: tones(
      "المحاسبة المالية بتحكي اللي حصل للناس بره، أما الإدارية فهي عين المدير جوه الشركة: هنعمل إيه بكرة؟ ماشيين صح ولا لأ؟ نقرر إزاي؟ النهارده هنفصل بين العالمين ونعرف المعلومة الإدارية النضيفة شكلها إيه.",
      "يتناول هذا الدرس مفهوم المحاسبة الإدارية وأهدافها وخصائصها مقارنة بالمحاسبة المالية، ووظائف التخطيط والرقابة واتخاذ القرار، ومعايير جودة المعلومات الإدارية وأخلاقيات ممارستها.",
      "Managerial accounting is the manager's inside eye: plan, control, decide. Relevance on time beats precision too late.",
    ),
    corePointsAr: [
      "الإدارية لمستخدمين داخليين (إدارة بمستوياتها)، مستقبلية وتفصيلية بحسب الحاجة (منتج/مركز/عميل)، وبلا قوالب إلزامية خارجية؛ والمالية تاريخية إجمالية لخارجيين وبمعايير ملزمة وقوائم دورية رسمية.",
      "وظائفها الثلاث: التخطيط (موازنات وأهداف قابلة للقياس)، والرقابة (مقارنة فعلي بمعياري/مخطط وتحليل انحراف وتصحيح)، وصنع القرار (تكلفة ملائمة بدائل قصيرة وطويلة الأجل).",
      "المعلومة الجيدة للإدارة: ملائمة للقرار ومفهومة وفي وقتها وموثوقة بدرجة كافية وبتكلفة إعداد أقل من منفعتها؛ والدقة المفرطة اللي بتأخر المعلومة لحد ما يفوت القرار أخطر من تقريب سريع منضبط.",
      "أخلاقيات المحاسب الإداري: كفاءة مهنية وسرية معلومات المنشأة وموضوعية بلا تضارب مصالح، وممنوع تجميل أرقام أو إخفاء انحراف جوهري عن الإدارة أو المراجع.",
    ],
    corePointsEn: [
      "Managerial: internal users, forward-looking, need-based detail, no external mandated formats. Financial: historical, aggregated, standard-bound, external.",
      "Three functions: planning (measurable budgets), control (actual vs standard with variance action), and decision support (relevant-cost alternatives).",
      "Good managerial information is relevant, timely, understandable, reliable enough, and cheaper than its benefit; late perfection is a decision killer.",
      "Ethics: competence, confidentiality, objectivity, no conflicts — never polish numbers or bury material variances.",
    ],
    deskBridge: {
      studiedAr: "طبيعة المحاسبة الإدارية ووظائفها وجودة معلوماتها وأخلاقياتها.",
      inOfficeAr: "المدير مش بيطلب قائمة رسمية معتمدة؛ بيطلب بكرة الصبح: المنتج ده بيكسب ولا بيخسر وليه؟",
      documentHintAr: "تقرير إداري داخلي بملخص تنفيذي ورقم قرار وتوصية، لا نسخة من القوائم الرسمية.",
      mistakeToAvoidAr: "إرسال قوائم مالية رسمية إجمالية للمدير كأنها تقرير إداري، أو تأخير معلومة قرار أسبوعًا طلبًا لدقة كاملة.",
    },
    explainAnotherWay: {
      analogy: tones(
        "المالية مرآة عربية بتبص لورا، والإدارية GPS بيبص لقدام وبيحذرك وانت سايق دلوقتي.",
        "تتجه المحاسبة المالية لإثبات الماضي بموثوقية قانونية، بينما تتجه الإدارية لدعم قرار مستقبلي بتكلفة ملائمة وتوقيت مناسب.",
        "Financial = rear-view mirror. Managerial = GPS with traffic alerts.",
      ),
      simplerExample: tones(
        "تقرير إن منتج (ب) خسران 20,000 رغم ربح الشركة الكلي: معلومة إدارية بسيطة غيّرت قرار تسعير في يومها، بينما القوائم الرسمية لسه بتتجهز آخر الشهر.",
        "تكمن قيمة المعلومة الإدارية في وصولها قبل لحظة القرار وبتفصيل وحدة القرار ذاتها.",
        "One product-level loss line today beats perfect annual statements next month.",
      ),
      stepByStep: {
        colleague: ["حدد القرار أو خطة أو رقابة مطلوبة الأول.", "اسأل مين المستخدم وهيفيد الرقم في إيه وامتى.", "اجمع الملائم بس ووثّق افتراضاتك.", "اعرض خلاصة وتوصية قبل التفاصيل الطويلة."],
        calm_lecturer: ["عرّف قرار الإدارة أو هدف التخطيط والرقابة.", "حدد مستوى التفصيل والتوقيت المطلوبين.", "اختر بيانات ملائمة موثوقة بتكلفة معقولة.", "قدّم التقرير بملخص قرار واستثناءات جوهرية."],
        direct_pro: ["1. Decision first.", "2. User + timing + detail.", "3. Relevant reliable data only.", "4. Headline, exception, recommendation."],
      },
      impactTable: [
        { label: "معلومة دقيقة 100% بعد أسبوعين", effect: "down", note: "القرار اتاخد خلاص من غيرها" },
        { label: "تقدير منضبط موثّق بكرة", effect: "up", note: "ملائم وفي وقته لصنع القرار" },
        { label: "تجميل انحراف جوهري", effect: "down", note: "مخالفة أخلاقية قبل ما تكون خطأ فني" },
      ],
    },
    workedExample: {
      titleAr: "تقرير إداري جيد مقابل تقرير مالي مُرسل كما هو",
      scenarioLines: [
        "مدير مبيعات EMG بيسأل: أزوّد خصومات منتج (س) ولا أوقف دفعه تسويقيًا؟",
        "المحاسب بعت له قائمة دخل إجمالية للشركة كلها عن ربع فات.",
        "المطلوب إعادة بناء المعلومة كتقرير إداري صالح للقرار.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "حدد وحدة القرار", detailAr: "القرار على منتج (س) لوحده: سعره وتكلفته المتغيرة وهامش مساهمته وحجم مبيعاته آخر 3 شهور، لا نتيجة الشركة كلها.", visualTag: "Decision Unit" },
        { stepNumber: 2, titleAr: "ابنِ الرقم الملائم", detailAr: "هامش مساهمة الوحدة 25.00 ومبيعات شهرية 2,000 وحدة: مساهمة 50,000.00 قبل أي ثابت مشترك لا يتغير بقرار الخصم.", visualTag: "Contribution" },
        { stepNumber: 3, titleAr: "اختم بتوصية مشروطة", detailAr: "أي خصم إضافي 5% (5.00 للوحدة) محتاج زيادة حجم 25% على الأقل (2,500 وحدة) للحفاظ على نفس المساهمة، وإلا القرار خسارة مقنّعة.", visualTag: "Recommend" },
      ],
      verificationAr: "تحقق: التقرير أجاب سؤال القرار نفسه برقم ملائم وتوقيت فوري وتوصية قابلة للتنفيذ، وده معيار جودة المعلومة الإدارية.",
    },
    fadedExample: {
      promptAr: "مدير طلب تحليل تكلفة عميل كبير «دلوقتي» عشان يجدد تعاقده بكرة. عندك تقدير موثّق بدقة 90% النهارده أو تحليل كامل بعد 10 أيام. الأصح مهنيًا؟",
      givenSummaryLines: ["موعد القرار: بكرة صباحًا.", "التقدير الحالي موثّق الافتراضات وبحدود واضحة."],
      missingLabelAr: "اختر التصرف الأصح:",
      options: [
        { id: "A", labelAr: "تقديم التقدير الموثّق النهاردة مع إعلان افتراضاته وحدوده صراحة", isCorrect: true },
        { id: "B", labelAr: "الاعتذار لحد اكتمال التحليل الكامل بعد 10 أيام", isCorrect: false, customNoteAr: "القرار هيتاخد بكرة من غيرك أو بانطباع؛ الدقة المتأخرة لا قيمة قرارية لها هنا." },
        { id: "C", labelAr: "إرسال أرقام سريعة بلا افتراضات موثقة كأنها نهائية", isCorrect: false, customNoteAr: "السرعة بلا شفافية افتراضات تضليل مهني حتى لو الرقم قريب." },
      ],
      solutionExplain: tones(
        "الملاءمة والتوقيت بيكسبوا: تقدير صادق موثّق النهارده أنفع من كمال بعد فوات القرار.",
        "تسبق ملاءمة المعلومة وتوقيتها دقتها المطلقة في دعم القرارات، بشرط إفصاح الافتراضات والحدود.",
        "Relevant + timely + honestly bounded beats late perfection.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_man01_fin_vs_man",
        titleAr: "تمييز طبيعة معلومة",
        scenarioAr: "تقرير أسبوعي داخلي بيقارن تكلفة كل مركز إنتاج بخطته وبيوصي بنقل وردية. ده تقرير إداري ولا مالي ولماذا؟",
        hintAr: "اسأل عن المستخدم والزمن والتفصيل والإلزام الشكلي.",
        options: [
          { id: "A", labelAr: "إداري: داخلي ومفصّل بمراكز وللرقابة والقرار الفوري", isCorrect: true },
          { id: "B", labelAr: "مالي لأنه فيه أرقام تكاليف", isCorrect: false, customNoteAr: "وجود أرقام لا يكفي؛ المالية خارجية إجمالية تاريخية بمعايير وقوالب رسمية." },
          { id: "C", labelAr: "مالي لأنه أسبوعي ودوري", isCorrect: false, customNoteAr: "الدورية مش المعيار؛ تقارير إدارية ممكن تبقى يومية أو لحظية بحسب القرار." },
          { id: "D", labelAr: "لا ده ولا ده لأنه غير معتمد خارجيًا", isCorrect: false, customNoteAr: "عدم الاعتماد الخارجي صفة طبيعية للتقارير الإدارية الداخلية أصلًا." },
        ],
        verificationLines: ["المعايير: مستخدم داخلي + تفصيل قرار + رقابة فورية = إداري."],
        praise: tones("ميّزت بطبيعة المعلومة ومستخدمها.", "تمييز سليم بين التقرير الإداري والمالي.", "Correct: Internal, detailed, decision report = managerial."),
      },
      {
        contextId: "ctx_man01_ethics",
        titleAr: "موقف أخلاقي",
        scenarioAr: "مديرك طلب تخفي «انحراف خامات جوهري» من تقرير الرقابة الشهري عشان شكله قدام الإدارة العليا. التصرف المهني؟",
        hintAr: "الأخلاقيات بتحكم المعلومة قبل إرضاء أي مدير مباشر.",
        options: [
          { id: "A", labelAr: "إثبات الانحراف كاملًا بسبب وتوصية تصحيح وتصعيد عند الإصرار على الإخفاء", isCorrect: true },
          { id: "B", labelAr: "تخفيفه برقم تقريبي أخف حفاظًا على العلاقة", isCorrect: false, customNoteAr: "تليين رقم جوهري تضليل مكتمل الأركان مهما كانت النية حسنة." },
          { id: "C", labelAr: "حذفه الشهر ده وتعويضه لو اتكرر", isCorrect: false, customNoteAr: "الإخفاء المؤقت بيحوّل خطأ تشغيل لخطر رقابي ومسؤولية شخصية عليك." },
          { id: "D", labelAr: "تسريبه للزملاء بدل التقرير الرسمي", isCorrect: false, customNoteAr: "التسريب بيكسر السرية ولا يغني عن الإثبات الرسمي والتصعيد الموثّق." },
        ],
        verificationLines: ["موضوعية وعدم إخفاء جوهري + تصعيد موثّق عند الضغط."],
        praise: tones("ثبتّ على الموضوعية ووثّقت موقفك.", "تصرف أخلاقي مهني سليم تحت الضغط.", "Correct: Report fully, document, escalate if pressed."),
      },
    ],
    summary: tones(
      "الإدارية عين المدير: معلومة ملائمة في وقتها بتفصيل القرار، بأخلاقيات لا تتفاوض.",
      "تخدم المحاسبة الإدارية التخطيط والرقابة واتخاذ القرار بمعلومات داخلية ملائمة وموقوتة وموثوقة بدرجة كافية وملتزمة أخلاقيًا.",
      "Managerial = relevant, timely, decision-detailed, ethically clean.",
    ),
    relatedCoaCodes: ["5010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "المحاسبة الإدارية مفهومها أهدافها جودة المعلومات التخطيط الرقابة اتخاذ القرار",
  },

  /* --------------------- 02 · Advanced CVP additions --------------------- */
  {
    id: "lesson_man_02_advanced_cvp",
    level: 2,
    order: 36,
    skillId: "skill_man_02_advanced_cvp",
    skillTitleAr: "إضافات متقدمة في تحليل التكلفة والحجم والربح",
    skillTitleEn: "Advanced Cost-Volume-Profit Additions",
    titleAr: "إضافات متقدمة في التعادل: المربعات الصغرى والرافعة والمزيج والضريبة",
    titleEn: "Advanced Break-Even: Least Squares, Leverage, Mix, Tax & Indifference",
    estimatedMinutes: 14,
    prerequisites: ["lesson_cost_03_flow_theories"],
    objectivesAr: [
      "تفصل التكلفة المختلطة بطريقة المربعات الصغرى وتفحص صلاحية نموذج التكلفة قبل استخدامه.",
      "تحسب الرافعة التشغيلية وأثرها على حساسية الربح للمبيعات.",
      "تحلّل تعادل المزيج البيعي، والتعادل بعد الضريبة، ونقطة اللامبالاة بين بديلين.",
    ],
    objectivesEn: [
      "Separate mixed costs by least squares and validate the cost model before using it.",
      "Compute operating leverage and profit sensitivity to sales changes.",
      "Solve sales-mix break-even, after-tax break-even, and the indifference point between two alternatives.",
    ],
    intro: tones(
      "إحنا غطينا أساس التعادل وهامش المساهمة في مسار التكاليف فمش هنكرر نفسك. النهارده بنضيف أدوات الكبار: فصل مختلط بالمربعات الصغرى، ورافعة تشغيلية، ومزيج بيعي، وهدف بعد الضريبة، ومفاضلة بديلين بنقطة لامبالاة.",
      "يضيف هذا الدرس إلى أساسيات تحليل التكلفة والحجم والربح في مسار التكاليف: تقدير دالة التكلفة بالمربعات الصغرى وفحصها، ودرجة الرافعة التشغيلية، وتعادل المزيج البيعي متعدد المنتجات، والتعادل بعد ضريبة الدخل، ونقطة اللامبالاة التكاليفية.",
      "No Cost-track repetition: this adds least squares, leverage, mix, after-tax targets, and indifference points only.",
    ),
    corePointsAr: [
      "المربعات الصغرى بتقدّر خط التكلفة ص = أ + ب×س من كل المشاهدات معًا فبتقلل أثر شهر شاذ، وبعدها لازم فحص النموذج: معامل ارتباط/تحديد ومعقولية الثابت والسلوك داخل المدى الملائم فقط (وسنشرح High-Low كطريقة سريعة في مسار التكاليف كمرجع لا كإعادة هنا).",
      "درجة الرافعة التشغيلية = هامش المساهمة الكلي ÷ الربح التشغيلي الحالي؛ وبتضرب نسبة تغيّر المبيعات لتقدير تغيّر الربح: رافعة 3 تعني مبيعات +10% ≈ ربح +30% تقريبًا، والعكس بالمخاطرة نفسها.",
      "تعادل المزيج البيعي بيُحسب بحزمة مبيعات ثابتة النسب: هامش مساهمة الحزمة الموزون، وأي تغيّر في المزيج لصالح منتج أضعف هامشًا بيرفع التعادل حتى لو الإجمالي ثابت.",
      "للهدف بعد الضريبة: الربح قبل الضريبة المطلوب = المستهدف بعد الضريبة ÷ (1 − معدل الضريبة). ونقطة اللامبالاة بين بديلين هي حجم النشاط اللي تتساوى عنده تكلفتاهما الكلية وبعدها بينقلب التفضيل.",
    ],
    corePointsEn: [
      "Least squares fits Y = a + bX over all observations, muting one odd month; validate fit and stay inside the relevant range before trusting it.",
      "Degree of operating leverage = total contribution ÷ operating profit; it multiplies a sales % change into an estimated profit % change, both ways.",
      "Sales-mix break-even uses a fixed-proportion bundle contribution; mix shifting to weaker-margin products raises break-even at the same total volume.",
      "After-tax target: required pre-tax profit = target ÷ (1 − tax rate). Indifference point equalizes two alternatives' total costs and flips preference beyond it.",
    ],
    deskBridge: {
      studiedAr: "المربعات الصغرى والرافعة التشغيلية وتعادل المزيج وبعد الضريبة واللامبالاة.",
      inOfficeAr: "أي خطة توسع أو تسعير هتتسأل: الربح هيتحرك قد إيه لو المبيعات اتحركت 10%؟ دي الرافعة بتجاوبها.",
      documentHintAr: "سلسلة نشاط وتكلفة 8-12 فترة لفحص النموذج + نسب مزيج بيعي فعلية مخططة.",
      mistakeToAvoidAr: "استخدام خط تكلفة خارج مداه الملائم، أو تعادل منتج واحد لشركة متعددة المزيج، أو نسيان عكس الضريبة في الهدف.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الرافعة التشغيلية زي رافعة حديد: حركة صغيرة في المبيعات بترفع أو بتنزل الربح حركة كبيرة — قوة وخطورة في نفس الوقت.",
        "تضخّم الرافعة التشغيلية أثر تغيرات المبيعات على الربح بقدر ثقل التكاليف الثابتة في هيكل التكلفة.",
        "Operating leverage is a crowbar on profit: small sales moves, big profit swings.",
      ),
      simplerExample: tones(
        "هامش مساهمة 200,000 وربح 50,000: الرافعة 4. مبيعات تزيد 5% يبقى ربح متوقع +20% تقريبًا لو الهيكل ثابت.",
        "تُستخدم درجة الرافعة كتقدير سريع محلي حول مستوى النشاط الحالي لا كتنبؤ بعيد المدى.",
        "DOL 4 × sales +5% ≈ profit +20% nearby.",
      ),
      stepByStep: {
        colleague: ["اجمع سلسلة نشاط وتكلفة نظيفة من القيم الشاذة الموثقة.", "قدّر الثابت والمتغير بالمربعات الصغرى وافحص الملاءمة.", "ابنِ هامش مساهمة (حزمة لو مزيج) واشتقق التعادل/الهدف.", "حوّل الهدف لبعد الضريبة واختبر حساسية وبدائل بلامبالاة."],
        calm_lecturer: ["وثّق بيانات النشاط والتكلفة عبر فترات كافية.", "قدّر دالة التكلفة وتحقق من جودة توفيقها ومداها.", "احسب التعادل للمزيج والهدف قبل الضريبة.", "قيّم الرافعة ونقاط اللامبالاة بين البدائل المطروحة."],
        direct_pro: ["1. Clean activity-cost series.", "2. Least-squares fit + validation.", "3. Mix bundle CM → break-even / pre-tax target.", "4. Leverage & indifference tests."],
      },
      impactTable: [
        { label: "مزيج مال لمنتج أضعف هامشًا", effect: "down", note: "تعادل أعلى بنفس إجمالي الوحدات" },
        { label: "رافعة تشغيلية عالية قرب التعادل", effect: "up", note: "ربح شديد الحساسية لأي اهتزاز مبيعات" },
        { label: "نقطة لامبالاة اتجاوزت", effect: "up", note: "البديل الأعلى ثابتًا بقى الأرخص كليًا" },
      ],
    },
    workedExample: {
      titleAr: "مربعات صغرى ورافعة وتعادل مزيج وبعد ضريبة في EMG",
      scenarioLines: [
        "بيانات 5 شهور (نشاط بوحدات، تكلفة مختلطة): (100، 52,000) (200، 68,000) (300، 84,000) (400، 100,000) (500، 116,000).",
        "الشركة بتبيع منتجين بمزيج ثابت 2:1، هامش مساهمة الأول 30.00 والتاني 60.00، وثابتة إجمالية 90,000.00 وضريبة 22.5%.",
        "المطلوب: دالة التكلفة، والرافعة عند ربح تشغيلي حالي 30,000 بهامش مساهمة 120,000، وتعادل المزيج، وحجم هدف ربح بعد ضريبة 77,500.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "المربعات الصغرى وفحص النموذج", detailAr: "الميل ب = (5×(100×52+200×68+300×84+400×100+500×116) ألف − (1,500×420 ألف)) ÷ (5×550,000 − 1,500²) = 160.00/وحدة تقريبًا من انتظام البيانات، والثابت أ = (420,000 − 160×1,500) ÷ 5 = 36,000.00. النقاط على خط شبه مستقيم فالنموذج صالح داخل 100-500 وحدة.", visualTag: "Y=36,000+160X" },
        { stepNumber: 2, titleAr: "الرافعة وتعادل المزيج", detailAr: "الرافعة = 120,000 ÷ 30,000 = 4 (مبيعات +10% ≈ ربح +40%). حزمة المزيج (2+1): هامشها = 2×30 + 60 = 120.00؛ حزم التعادل = 90,000 ÷ 120 = 750 حزمة = 1,500 وحدة أول + 750 تاني.", visualTag: "DOL 4 · Mix BE" },
        { stepNumber: 3, titleAr: "حجم هدف بعد الضريبة", detailAr: "ربح قبل الضريبة = 77,500 ÷ (1 − 0.225) = 100,000.00. حجم الهدف بالحزم = (90,000 + 100,000) ÷ 120 ≈ 1,583.33 ← 1,584 حزمة (3,168 أول + 1,584 تاني) لأن الحزم لا تتجزأ عمليًا.", visualTag: "After-Tax" },
      ],
      verificationAr: "تحقق تسلسلي: نموذج مختلط موثّق أولًا، ورافعة 4 مفسّرة للحساسية، وتعادل مزيج 750 حزمة، وهدف بعد ضريبة اتعكس صح قبل قسمة الهامش.",
    },
    fadedExample: {
      promptAr: "بديلان لخط تعبئة: (أ) ثابتة 40,000 ومتغيرة 20/وحدة، (ب) ثابتة 90,000 ومتغيرة 10/وحدة. أين نقطة اللامبالاة وأي بديل بعدها؟",
      givenSummaryLines: ["البديل ب أثقل ثابتًا وأرخص متغيرًا.", "المطلوب حجم تساوي التكلفتين الكليتين."],
      missingLabelAr: "اختر نقطة اللامبالاة والتفضيل الصحيح:",
      options: [
        { id: "A", labelAr: "5,000 وحدة؛ فوقها البديل (ب) أرخص كليًا", isCorrect: true },
        { id: "B", labelAr: "500 وحدة؛ فوقها (أ) أرخص", isCorrect: false, customNoteAr: "حسبت الفرق غلط: فرق الثابتة 50,000 على فرق المتغيرة 10 = 5,000 مش 500." },
        { id: "C", labelAr: "لا توجد نقطة لامبالاة لأن (ب) أحدث دائمًا أفضل", isCorrect: false, customNoteAr: "الأحدث الأثقل ثابتًا بيخسر عند الأحجام الصغيرة لحد ما حجمه يبرر تكلفته." },
      ],
      solutionExplain: tones(
        "ساوي التكلفتين: 40,000 + 20س = 90,000 + 10س ← س = 5,000، وبعدها الأرخص متغيرًا بيكسب.",
        "تُشتق نقطة اللامبالاة بمساواة دالتي التكلفة الكلية للبديلين وحل حجم النشاط المجهول.",
        "40k+20X = 90k+10X → X = 5,000; B wins beyond it.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_man02_leverage_risk",
        titleAr: "قراءة مخاطرة الرافعة",
        scenarioAr: "شركة رافعتها التشغيلية 5 عند مستوى نشاطها الحالي. لو المبيعات قلّت 8% والهيكل ثابت، التقدير الأقرب لأثر الربح؟",
        hintAr: "اضرب نسبة تغير المبيعات في درجة الرافعة وبنفس الاتجاه.",
        options: [
          { id: "A", labelAr: "الربح ينقص حوالي 40%", isCorrect: true },
          { id: "B", labelAr: "الربح ينقص 8% بس زي المبيعات", isCorrect: false, customNoteAr: "دي قراءة من غير رافعة؛ الثابتة بتضخّم أثر أي حركة مبيعات على الربح." },
          { id: "C", labelAr: "الربح يزيد 40% لأن التكاليف هتقل", isCorrect: false, customNoteAr: "عكست الاتجاه: نقص المبيعات مع رافعة موجبة بيضغط الربح لتحت." },
          { id: "D", labelAr: "الربح لا يتأثر لثبات الأسعار", isCorrect: false, customNoteAr: "ثبات السعر مش بيحمي الربح من سقوط الحجم مع ثابتة ثقيلة." },
        ],
        verificationLines: ["أثر الربح ≈ 5 × (−8%) = −40% حول المستوى الحالي."],
        praise: tones("قرأت الرافعة كرافعة مخاطرة مش رقم محفوظ.", "استخدام صحيح لدرجة الرافعة في تقدير الحساسية.", "Correct: DOL 5 × −8% ≈ −40% profit."),
      },
      {
        contextId: "ctx_man02_mix_shift",
        titleAr: "أثر انحراف المزيج البيعي",
        scenarioAr: "مزيج مخطط 3 وحدات (هامش 20) مقابل وحدة (هامش 80)، وانحرف فعليًا لـ 4:1 مع ثبات إجمالي الحزم تقريبًا. أثر ذلك على التعادل؟",
        hintAr: "احسب هامش الحزمة قبل وبعد: الانحراف راح لصالح الأضعف ولا الأقوى؟",
        options: [
          { id: "A", labelAr: "التعادل بالوحدات يرتفع لأن متوسط هامش الوحدة قلّ من 35.00 إلى 32.00", isCorrect: true },
          { id: "B", labelAr: "التعادل ينخفض لأن عدد وحدات الحزمة زاد", isCorrect: false, customNoteAr: "عدد الوحدات مش الحكم؛ هامش الحزمة الموزون هو اللي بيقسم الثابتة." },
          { id: "C", labelAr: "لا أثر لأن إجمالي الوحدات ثابت", isCorrect: false, customNoteAr: "ثبات الإجمالي بيخفي إعادة توزيعه بين هامشين مختلفين جدًا." },
          { id: "D", labelAr: "التعادل يلغي نفسه مع أي مزيج", isCorrect: false, customNoteAr: "التعادل متعدد المنتجات معرّف على مزيج مفترض وثباته شرط في الحساب." },
        ],
        verificationLines: ["متوسط هامش الوحدة مخططًا = (3×20 + 80) ÷ 4 = 35.00؛ وفعليًا بانحراف 4:1 = (4×20 + 80) ÷ 5 = 32.00، فتعادل الوحدات = ثابتة ÷ متوسط أضعف = أعلى."],
        praise: tones("ربطت انحراف المزيج بهامش الحزمة مش بعدد الوحدات.", "تحليل سليم لأثر انحراف المزيج على التعادل.", "Correct: Weaker mix raises break-even."),
      },
    ],
    summary: tones(
      "بعد الأساسيات: نموذج متفحص بالمربعات الصغرى، ورافعة بتقرأ المخاطرة، ومزيج وضريبة ولامبالاة للمفاضلة.",
      "تُبنى قرارات الحجم المتقدمة على دالة تكلفة موثقة، وحساسية رافعة تشغيلية، وتعادل مزيج وهدف معكوس الضريبة، ونقاط لامبالاة بين البدائل.",
      "Fit it, lever it, mix it, gross it up for tax, then indifference-test the alternatives.",
    ),
    relatedCoaCodes: ["5010", "4010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "طريقة المربعات الصغرى فصل التكاليف الرافعة التشغيلية تعادل المزيج البيعي بعد الضريبة نقطة اللامبالاة",
  },

  /* --------------------- 03 · Short-term decisions --------------------- */
  {
    id: "lesson_man_03_decisions",
    level: 2,
    order: 37,
    skillId: "skill_man_03_decisions",
    skillTitleAr: "المعلومات المحاسبية وقرارات قصيرة الأجل",
    skillTitleEn: "Accounting Information & Short-Term Decisions",
    titleAr: "قرارات قصيرة الأجل: طلبية خاصة وصنع أو شراء وإيقاف وتشغيل إضافي",
    titleEn: "Short-Term Decisions: Special Orders, Make-or-Buy, Drop, Process Further",
    estimatedMinutes: 14,
    prerequisites: ["lesson_man_02_advanced_cvp"],
    objectivesAr: [
      "تطبّق قاعدة التكلفة الملائمة وتستبعد الغارقة وتُثمّن الفرصة البديلة في أي قرار.",
      "تحلّ قرارات: طلبية خاصة بطاقة عاطلة أو كاملة، وصنع أو شراء، وإيقاف خط بثابت قابل للتجنب.",
      "تقرّر التشغيل الإضافي والاستخدام الأمثل لمورد نادر بهامش مساهمة وحدة القيد النادر.",
    ],
    objectivesEn: [
      "Apply relevant-cost logic, excluding sunk costs and pricing opportunity costs.",
      "Solve special orders (idle vs full capacity), make-or-buy, and segment dropping with avoidable fixed costs.",
      "Decide further processing and optimal use of a scarce resource by contribution per limiting unit.",
    ],
    intro: tones(
      "مش كل تكلفة في الدفاتر تخص قرارك بكرة: فيه تكاليف غرقت وخلاص، وفيه تكلفة فرصة مش بتظهر في أي قيد. النهارده هنحل خمسة قرارات كلاسيكية بقاعدة واحدة: الملائم بس هو اللي يتحسب.",
      "يتناول هذا الدرس منطق التكلفة الملائمة للقرارات قصيرة الأجل وتمييزها عن التكاليف الغارقة وتكلفة الفرصة البديلة، مع تطبيقات محلولة على الطلبية الخاصة والصنع أو الشراء وإيقاف الخطوط والتشغيل الإضافي وتخصيص الموارد النادرة.",
      "Short-term decisions count only what changes: relevant future costs in, sunk out, opportunity always priced.",
    ),
    corePointsAr: [
      "التكلفة الملائمة مستقبلية وتتفاوت بين البدائل؛ والغارقة ماضية لا تتغير بأي قرار (دفترية أصل اتشترى خلاص)، وتكلفة الفرصة البديلة منفعة أفضل بديل اتساب ولازم تتسعّر حتى لو مفيش قيد لها.",
      "طلبية خاصة: بطاقة عاطلة نقارن سعرها بالمتغيرة الإضافية بس؛ وبطاقة كاملة لازم نضيف فرصة بيع عادي بيضيع (مساهمة مفقودة) فالسعر الأدنى بيعلى.",
      "صنع أو شراء: قارن تكلفة الصنع القابلة للتجنب (متغيرة + ثابت خاص قابل للتجنب) بسعر الشراء واستخدام الطاقة المحررة؛ والثابت المشترك المستمر في الحالتين غير ملائم.",
      "إيقاف منتج/خط: بنخسر هامش مساهمته وبنوفر بس الثابت القابل للتجنب فعلًا؛ ولو الطاقة النادرة قيد فالترتيب بهامش مساهمة وحدة المورد النادر (ساعة/خامة) لا وحدة المنتج. والتشغيل الإضافي بيكمل لو سعر البيع الإضافي غطى تكلفته الإضافية الصافية بعد قيمة الخردة/المنتج الحالي.",
    ],
    corePointsEn: [
      "Relevant = future and differential. Sunk is gone under every alternative; opportunity cost is the best forgone benefit and must be priced without any entry.",
      "Special order: with idle capacity compare price to incremental variable cost; at full capacity add lost regular contribution to the floor price.",
      "Make-or-buy: avoidable make cost vs purchase price plus released-capacity value; unavoidable common fixed is irrelevant.",
      "Drop a segment only if avoidable fixed saved exceeds lost contribution. Rank scarce-resource use by contribution per scarce unit; process further if incremental revenue beats incremental cost.",
    ],
    deskBridge: {
      studiedAr: "التكلفة الملائمة والغارقة والفرصة البديلة وقرارات قصيرة الأجل الخمسة.",
      inOfficeAr: "أي عرض سعر خاص أو قرار إيقاف خط بيعدي على مكتبك هيتسأل: الرقم ده ملائم للقرار ولا تكلفة دفترية قديمة؟",
      documentHintAr: "تحليل بدائل ببنود ملائمة فقط وافتراضات طاقة موثقة وفرص بديلة مسعّرة.",
      mistakeToAvoidAr: "تحميل طلبية خاصة بنصيب من ثابت مشترك مستمر، أو إنقاذ خط خاسر لمجرد إن تكلفته الكلية شكلها مغطاة بثابت موزع.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الغارقة زي تذكرة سينما دفعتها لفيلم وحش: قرارك تكمل ولا تخرج مش هيغيّر ثمن التذكرة، فمتخليهوش يجبرك على ساعتين ضايعين.",
        "لا تدخل التكاليف الماضية غير القابلة للاسترداد في مقارنة البدائل المستقبلية، وتدخل منافع البدائل المضحى بها كتكلفة فرصة.",
        "Sunk cost is the paid cinema ticket: it must not trap the next two hours.",
      ),
      simplerExample: tones(
        "آلة اتشرت بـ 100,000 وباقي دفتري 60,000: الـ 60,000 غارقة في قرار استبدالها؛ الملائم بس تكلفة الجديد ووفوراته وقيمة بيع القديمة.",
        "تستبعد القيم الدفترية الماضية من قرارات الاستبدال ويقارن التدفق المستقبلي وحده.",
        "Old book value is sunk. Compare future flows and disposal value only.",
      ),
      stepByStep: {
        colleague: ["اكتب البدائل صراحة وحدد أفق القرار.", "احذف أي بند ثابت في كل البدائل أو ماضي غارق.", "سعّر الفرصة البديلة لأي مورد هيتستخدم.", "قارن صافي أثر كل بديل ووثّق افتراض الطاقة."],
        calm_lecturer: ["عرّف البدائل المتنافسة وأفقها الزمني.", "استبعد التكاليف الغارقة والمشتركة غير المتفاوتة.", "قدّر تكلفة الفرصة البديلة للموارد المقيدة.", "احسب الأثر التفاضلي وقارن مع توثيق الافتراضات."],
        direct_pro: ["1. Alternatives + horizon.", "2. Kill sunk & common.", "3. Price opportunity cost.", "4. Differential bottom line."],
      },
      impactTable: [
        { label: "طلبية خاصة وطاقة عاطلة", effect: "up", note: "أي سعر فوق المتغيرة مساهمة إضافية" },
        { label: "طلبية خاصة وطاقة كاملة", effect: "down", note: "لازم تعوّض مساهمة بيع عادي ضائع" },
        { label: "خط هامشه موجب وثابته غير قابل للتجنب", effect: "up", note: "إيقافه هيخسر الشركة مساهمته" },
      ],
    },
    workedExample: {
      titleAr: "ثلاثة قرارات سريعة بأرقام EMG",
      scenarioLines: [
        "طلبية خاصة: 500 وحدة بسعر 45.00، متغيرة الوحدة 38.00، وفي طاقة عاطلة كافية، وثابتة قائمة لا تتغير.",
        "قطعة بنشتريها بـ 30.00 أو نصنعها بمتغيرة 22.00 وثابت خاص قابل للتجنب 40,000.00 على حجم 10,000 قطعة، والطاقة المحررة بلا استخدام بديل.",
        "خط منتج هامش مساهمته 25,000.00 وثابته المباشر 40,000.00 منه 18,000.00 بس قابل للتجنب عند الإيقاف.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "الطلبية الخاصة (طاقة عاطلة)", detailAr: "مساهمة إضافية = (45.00 − 38.00) × 500 = 3,500.00 موجبة، والثابت القائم غير ملائم. القرار: قبول الطلبية بسعرها ما دامت لا تفسد أسعار السوق العادية.", visualTag: "Accept +3,500" },
        { stepNumber: 2, titleAr: "الصنع أو الشراء", detailAr: "تكلفة صنع ملائمة = 22.00 × 10,000 + 40,000 = 260,000.00 مقابل شراء 300,000.00. القرار: الاستمرار في الصنع أوفر بـ 40,000.00، والثابت المشترك العام خارج المقارنة في الحالتين.", visualTag: "Make saves 40,000" },
        { stepNumber: 3, titleAr: "إيقاف الخط", detailAr: "أثر الإيقاف = − هامش مفقود 25,000.00 + ثابت متجنب 18,000.00 = −7,000.00 خسارة إضافية. القرار: لا توقف؛ فالخط بيغطي 7,000 من ثابت مشترك مستمر رغم شكله الخاسر محاسبيًا.", visualTag: "Keep the line" },
      ],
      verificationAr: "تحقق: كل قرار اتبنى على بنود مستقبلية متفاوتة بس، ومفيش ثابت مشترك أو غارق دخل المقارنة ولا مرة.",
    },
    fadedExample: {
      promptAr: "منتجان بيتنافسوا على 1,000 ساعة آلة نادرة: (أ) هامش وحدته 50 ويستهلك ساعتين، (ب) هامش وحدته 40 ويستهلك ساعة. كيف توزع الساعات؟",
      givenSummaryLines: ["القيد النادر هو ساعات الآلة لا عدد الوحدات.", "المطلوب أولوية تخصيص لا مقارنة هوامش وحدة خام."],
      missingLabelAr: "اختر قاعدة التخصيص الصحيحة:",
      options: [
        { id: "A", labelAr: "نبدأ بـ (ب) لأنه الأعلى هامشًا لكل ساعة نادرة (40 مقابل 25)", isCorrect: true },
        { id: "B", labelAr: "نبدأ بـ (أ) لأن هامش وحدته 50 أكبر", isCorrect: false, customNoteAr: "بتقارن وحدة منتج بوحدة منتج وتتجاهل إن (أ) بياكل ضعف المورد النادر." },
        { id: "C", labelAr: "نقسم الساعات مناصفة للعدالة بين المنتجين", isCorrect: false, customNoteAr: "العدالة الشكلية مش قاعدة اقتصادية؛ التخصيص الأمثل بهامش وحدة القيد." },
      ],
      solutionExplain: tones(
        "لما المورد نادر، البطل هو هامش كل ساعة منه مش هامش كل حتة منتج.",
        "يُرتّب استخدام المورد المقيّد بحسب هامش المساهمة لكل وحدة من المورد النادر المتاح.",
        "Rank by contribution per scarce hour: B 40/hr beats A 25/hr.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_man03_full_capacity_order",
        titleAr: "طلبية خاصة بطاقة كاملة",
        scenarioAr: "نفس طلبية الـ 500 وحدة بسعر 45.00 ومتغيرة 38.00، لكن الطاقة كاملة وكل وحدة هتزيح بيعًا عاديًا هامش مساهمته 12.00. القرار؟",
        hintAr: "ضيف تكلفة فرصة المساهمة الضائعة لسعر الأرضية قبل الحكم.",
        options: [
          { id: "A", labelAr: "ارفضها: الأثر = (45 − 38 − 12) × 500 = خسارة 2,500.00", isCorrect: true },
          { id: "B", labelAr: "اقبلها لأن 45 فوق المتغيرة 38 دايمًا", isCorrect: false, customNoteAr: "دي قاعدة الطاقة العاطلة بس؛ مع طاقة كاملة فيه بيع عادي بيضيع ولازم يتعوّض." },
          { id: "C", labelAr: "اقبلها وخفّض سعر العادي بدلًا منها", isCorrect: false, customNoteAr: "بتعالج عرضًا جانبيًا وبتفتح فوضى أسعار بدل رفض طلبية سالبة الأثر أصلًا." },
          { id: "D", labelAr: "علّق القرار لحد ما الطاقة تزيد", isCorrect: false, customNoteAr: "التعليق مش تحليل؛ بالأرقام الحالية أثرها سالب وقرارها الرفض أو إعادة تسعير." },
        ],
        verificationLines: ["صافي الأثر = (45.00 − 38.00 − 12.00) × 500 = −2,500.00 ← رفض/تفاوض أعلى."],
        praise: tones("ضفت الفرصة الضائعة قبل ما تحكم، فانقلب القرار صح.", "تحليل طلبية كاملة الطاقة بتكلفة فرصة سليمة.", "Correct: Full capacity turns it negative by 2,500."),
      },
      {
        contextId: "ctx_man03_process_further",
        titleAr: "بيع الآن أم تشغيل إضافي؟",
        scenarioAr: "منتج وسيط بيتباع حاليًا بـ 60.00، ولو اتشغّل إضافيًا بتكلفة 18.00 هيتباع بـ 85.00. القرار وقاعدته؟",
        hintAr: "قارن الإيراد الإضافي من التشغيل بتكلفته الإضافية بس، وسعر البيع الحالي فرصة ضائعة محسوبة ضمنيًا في المقارنة.",
        options: [
          { id: "A", labelAr: "شغّل إضافيًا: إيراد إضافي 25.00 فوق تكلفة إضافية 18.00 بصافي +7.00", isCorrect: true },
          { id: "B", labelAr: "بِع فورًا لأن 60 كاش أسرع دايمًا", isCorrect: false, customNoteAr: "سرعة الكاش مش القاعدة هنا؛ الفرق الإضافي موجب 7 لكل وحدة بلا قيد مذكور." },
          { id: "C", labelAr: "شغّل بس لو غطى تكلفة إنتاج المنتج الوسيط الأصلية كمان", isCorrect: false, customNoteAr: "تكلفة ما قبل نقطة الانفصال مشتركة وغارقة لقرار ما بعدها؛ الملائم إضافي بس." },
          { id: "D", labelAr: "ارفض لأن سعر 85 فيه مخاطرة سوق", isCorrect: false, customNoteAr: "المخاطرة تُذكر كافتراض لا كحكم رقمي بديل؛ بالأرقام المعطاة التشغيل رابح 7." },
        ],
        verificationLines: ["أثر التشغيل الإضافي = (85.00 − 60.00) − 18.00 = +7.00 للوحدة."],
        praise: tones("قارنت الإضافي بالإضافي وعدّيت نقطة الانفصال صح.", "قرار تشغيل إضافي مبني على تحليل تفاضلي سليم.", "Correct: Process further, +7 per unit."),
      },
    ],
    summary: tones(
      "أي قرار قصير بيسأل: إيه اللي هيتغير فعلًا؟ غارق بره، وفرصة بديلة جوّه الحساب دايمًا.",
      "تُبنى القرارات قصيرة الأجل على التكاليف والإيرادات الملائمة المستقبلية المتفاوتة مع تسعير تكلفة الفرصة البديلة واستبعاد الغارقة والمشتركة غير المتفاوتة.",
      "Future + differential only. Sunk out. Opportunity always in.",
    ),
    relatedCoaCodes: ["4010", "5010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "التكلفة الملائمة الغارقة الفرصة البديلة طلبية خاصة صنع أو شراء إيقاف منتج مورد نادر",
  },
];
