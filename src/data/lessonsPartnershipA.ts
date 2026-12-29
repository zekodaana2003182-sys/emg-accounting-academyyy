/* ==========================================================================
   ZeroSum — Corporate Track, Section 1 (Partnerships) 01-04
   Introduction, formation capital, current accounts & distributions,
   and closing adjustments & final accounts. One clean comprehensive
   case per unit, original Egyptian content.
   ========================================================================== */

import type { LessonDefinition, ToneCopy } from "../types/lesson";

function tones(colleague: string, calm_lecturer: string, direct_pro: string): ToneCopy {
  return { colleague, calm_lecturer, direct_pro };
}

export const LESSONS_PARTNERSHIP_A: LessonDefinition[] = [
  /* --------------------------- 01 · Introduction --------------------------- */
  {
    id: "lesson_corp_01_introduction",
    level: 8,
    order: 46,
    skillId: "skill_corp_01_introduction",
    skillTitleAr: "مدخل شركات الأشخاص وأنواعها ومقارنتها بشركات الأموال",
    skillTitleEn: "Partnership Companies: Nature, Types & Comparison",
    titleAr: "مدخل إلى محاسبة الشركات: شركات الأشخاص وأنواعها",
    titleEn: "Introduction to Company Accounting: Partnership Forms",
    estimatedMinutes: 12,
    prerequisites: ["lesson_1_equation"],
    objectivesAr: [
      "تعرّف شركة الأشخاص وشروط قيامها وشخصيتها الاعتبارية وحدود انفصالها عن الشركاء.",
      "تفرّق بين التضامن والتوصية البسيطة والمحاصة في المسؤولية والإدارة والظهور للغير.",
      "تقارن شركات الأشخاص بشركات الأموال: اعتبار شخصي مقابل مالي في الثقة والمسؤولية ونقل الحصص.",
    ],
    objectivesEn: [
      "Define a partnership, its formation conditions, and the limits of its separate legal personality.",
      "Separate general, limited (commandite), and joint-venture (mahasa) partnerships by liability, management, and publicity.",
      "Compare partnerships with capital companies: personal vs financial consideration in trust, liability, and transferability.",
    ],
    intro: tones(
      "قبل ما الشريك الأول يحط جنيه لازم نفهم إحنا بنبني كيان شكله إيه: مين مسؤول عن ديون الشركة لآخر جنيه في جيبه ومين مسؤول على قد حصته بس؟ النهارده خريطة عالم الشركات قبل أي قيد.",
      "يتناول هذا الدرس مفهوم شركات الأشخاص وشروط قيامها وشخصيتها الاعتبارية المستقلة نسبيًا، وأنواعها الثلاثة في القانون المصري، ومقارنتها البنيوية بشركات الأموال من حيث الاعتبار الشخصي والمالي.",
      "Before the first pound: who is liable to their last pound, and who only up to their share? Map the company forms first.",
    ),
    corePointsAr: [
      "شركة الأشخاص عقد بين شريكين أو أكثر لممارسة نشاط بأموال/عمل مشترك واقتسام نتيجة؛ ولها شخصية اعتبارية وذمة مالية مستقلة إجرائيًا عن الشركاء، لكن مسؤولية الشريك المتضامن عن ديونها شخصية وغير محدودة بأمواله كلها.",
      "التضامن: كل الشركاء متضامنون ومسؤولون بلا حدود ولهم الإدارة افتراضيًا. والتوصية البسيطة: فريق متضامن يدير ويسأل بلا حدود وفريق موصٍ يموّل ومسؤوليته بحدود حصته وممنوع من الإدارة الظاهرة. والمحاصة: شركة مستترة بلا شخصية اعتبارية ظاهرة للغير ويديرها شريك باسمه الشخصي غالبًا.",
      "الاعتبار في الأشخاص شخصي: الثقة والأهلية والاسم التجاري من أسماء الشركاء، ودخول/خروج شريك بيهزّ الكيان؛ وفي الأموال مالي: رأس مال مقسم أسهمًا قابلة للتداول ومسؤولية محدودة وشخصية مستقلة تمامًا وعمر مستمر بمعزل عن الأشخاص.",
      "شروط القيام العامة: رضا ومحل وسبب مشروع وأهلية، وشكلية كتابية وشهر بحسب النوع، وحصص نقدية/عينية/عمل تتقيم وتُسجل في عقد الشركة الأصلي.",
    ],
    corePointsEn: [
      "A partnership is a contract to run an activity with shared money/work and shared results; it has procedural separate personality, yet a general partner's liability is personal and unlimited.",
      "General: all partners jointly liable and managing. Simple limited (tawsiya baseeta): general partners manage with unlimited liability; limited partners fund up to their share and must not appear as managers. Mahasa: a hidden venture with no outward personality, run in a partner's own name.",
      "Partnerships rest on personal consideration (trust, names, fragile continuity); capital companies rest on financial consideration (tradable shares, limited liability, full separate perpetual personality).",
      "Formation needs consent, lawful object and cause, capacity, written/publicized form by type, and valued cash/in-kind/labor contributions in the articles.",
    ],
    deskBridge: {
      studiedAr: "طبيعة شركات الأشخاص وأنواعها ومسؤوليتها ومقارنتها بشركات الأموال.",
      inOfficeAr: "أول ورقة في أي ملف شركة مش الميزانية: هي عقد الشركة ونوعها، لأن نوعها بيحدد مين هيتسأل عن الدين لحد فين.",
      documentHintAr: "عقد شركة موثق ومشهر + سجل تجاري يوضح النوع والشركاء ونسبهم وصلاحيات التوقيع.",
      mistakeToAvoidAr: "معاملة شريك موصٍ كمتضامن في التزامات أو إدارة ظاهرة، أو افتراض محدودية مسؤولية المتضامن بحصته.",
    },
    explainAnotherWay: {
      analogy: tones(
        "التضامن زي مشروع عيلة باسم العيلة: الدائن يقدر يرجع على أي واحد فيهم بكل الدين. والتوصية فيها ناس حاطة فلوس بس من غير ما تدير ولا تظهر. والأموال شركة مجهولة الوجوه: الأسهم بتتباع والشركة عايشة.",
        "يتمحور الفرق البنيوي حول مصدر ثقة الغير: أشخاص الشركاء وذممهم الشخصية أم رأس مال الشركة وأسهمها القابلة للتداول.",
        "General partnership = family-name liability. Capital company = tradable shares outlive the people.",
      ),
      simplerExample: tones(
        "دين شركة 300,000 وأصولها 180,000: في التضامن الدائن بيكمل 120,000 من أموال الشركاء الشخصية، وفي مساهمة بيقف عند أصول الشركة غالبًا.",
        "تظهر لا محدودية مسؤولية الشريك المتضامن عند عجز أصول الشركة عن سداد ديونها.",
        "Shortfall 120k: general partners pay personally; shareholders usually stop at the company.",
      ),
      stepByStep: {
        colleague: ["اقرأ عقد الشركة ونوعها من السجل الأول.", "حدد مين متضامن ومين موصٍ وصلاحية كل واحد.", "ارسم حدود المسؤولية لكل شريك عن ديون الشركة.", "قارن قابلية نقل الحصص واستمرارية الكيان."],
        calm_lecturer: ["عرّف نوع الشركة وشروط قيامها وشهرها.", "صنّف الشركاء بمسؤولياتهم وسلطات إدارتهم.", "حدد مدى رجوع الدائنين على الأموال الشخصية.", "قارن بالاعتبار المالي لشركات الأموال بنيويًا."],
        direct_pro: ["1. Read the articles & type first.", "2. Classify partners by liability/power.", "3. Map creditor recourse.", "4. Contrast with share-capital logic."],
      },
      impactTable: [
        { label: "شريك موصٍ ظهر كمدير للغير", effect: "down", note: "بيخاطر بمعاملته كمتضامن في مواجهة الغير" },
        { label: "محاصة بلا إشهار", effect: "none", note: "لا شخصية ظاهرة؛ التعامل باسم المدير شخصيًا" },
        { label: "وفاة شريك متضامن", effect: "down", note: "بيهز استمرارية الأشخاص ما لم ينص العقد عكسًا" },
      ],
    },
    workedExample: {
      titleAr: "حالة شاملة: اختيار شكل شركة لثلاثة مؤسسين",
      scenarioLines: [
        "أحمد وباسم عايزين يديرا ورشة تجميع بنفسهما ويتحملا مخاطرة كاملة مقابل تحكم كامل.",
        "صديقهما كريم عايز يموّل بـ 200,000.00 جنيه بس، ولا يدير ولا يظهر اسمه في الإدارة، ومسؤوليته بحدود تمويله.",
        "ومشروع جانبي موسمي واحد اتفقوا ينفذوه باسم أحمد الشخصي دون كيان ظاهر مستقل.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "صنّف كل مشارك ومسؤوليته", detailAr: "أحمد وباسم: شريكان متضامنان (إدارة ومسؤولية غير محدودة متضامنة). كريم: شريك موصٍ بحدود 200,000.00 وممنوع من أعمال الإدارة الظاهرة وإلا عرّض مركزه للمساءلة كمتضامن أمام الغير.", visualTag: "Classify" },
        { stepNumber: 2, titleAr: "ركّب الشكل القانوني الأم", detailAr: "الكيان الأم الأنسب: شركة توصية بسيطة (متضامنان + موصٍ)، باسم تجاري من أسماء المتضامنين لا اسم الموصي، وعقد موثق ومشهر بنسب حصص وصلاحيات توقيع صريحة.", visualTag: "Tawsiya Baseeta" },
        { stepNumber: 3, titleAr: "اعزل المشروع الموسمي", detailAr: "المشروع الجانبي باسم أحمد الشخصي وبلا ظهور كيان مستقل = محاصة داخلية بينهم بعقد داخلي يوزع نتيجتها، ودائنوها بيرجعوا ظاهريًا على أحمد المتعامل باسمه.", visualTag: "Mahasa" },
      ],
      verificationAr: "تحقق: كل شخص اتصنف بمسؤوليته وسلطته قبل أي تمويل، والشكل الأم جمع الإدارة والتمويل المحدود، والموسمي اتعزل كمحاصة لا كشركة ظاهرة.",
    },
    fadedExample: {
      promptAr: "شريك موصٍ بدأ يوقّع عقود شراء باسم الشركة ويتعامل مع الموردين كمدير فعلي. أقرب أثر قانوني ومحاسبي؟",
      givenSummaryLines: ["الشريك موصٍ بحصة مالية فقط في العقد.", "ظهر للغير بمظهر المدير المتضامن المتكرر."],
      missingLabelAr: "اختر التوصيف الأدق:",
      options: [
        { id: "A", labelAr: "بيعرّض نفسه لمعاملة المتضامن أمام الغير حسن النية ولازم يوقف الظهور الإداري فورًا", isCorrect: true },
        { id: "B", labelAr: "لا أثر طالما حصته المالية ثابتة في الدفاتر", isCorrect: false, customNoteAr: "المسؤولية تجاه الغير بتتبع الظهور والإدارة الفعلية لا النية الداخلية وحدها." },
        { id: "C", labelAr: "بيتحول تلقائيًا لشريك متضامن داخليًا بكل المزايا", isCorrect: false, customNoteAr: "مفيش تحول تلقائي مريح؛ فيه خطر مساءلة خارجية وفوضى صلاحيات لازم تتوقف وتتوثق." },
      ],
      solutionExplain: tones(
        "الموصي قوته في اختفائه الإداري: أول ما يظهر كمدير بيهدد حدود مسؤوليته قدام الناس.",
        "يُعرّض تدخل الشريك الموصي الظاهر في الإدارة مركزه المحدود للخطر في مواجهة الغير حسن النية.",
        "A limited partner who manages in public risks general-partner treatment.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_corp01_liability_compare",
        titleAr: "حدود مسؤولية عند عجز الشركة",
        scenarioAr: "شركة تضامن ديونها المستحقة 500,000.00 وأصولها القابلة للسداد 320,000.00. ما مصير العجز 180,000.00؟",
        hintAr: "افتكر طبيعة مسؤولية الشريك المتضامن الشخصية والتضامنية.",
        options: [
          { id: "A", labelAr: "يُستكمل من الأموال الشخصية للشركاء المتضامنين بالتضامن بحسب الرجوع بينهم", isCorrect: true },
          { id: "B", labelAr: "بيسقط العجز لأن الشركة شخصية اعتبارية مستقلة", isCorrect: false, customNoteAr: "استقلال الأشخاص إجرائي نسبي؛ مسؤولية المتضامن الشخصية غير محدودة بديون الشركة." },
          { id: "C", labelAr: "بيتوزع على الدائنين كخسارة نهائية فورًا", isCorrect: false, customNoteAr: "الدائن له الرجوع على ذمم المتضامنين الشخصية قبل تحمل أي عجز." },
          { id: "D", labelAr: "بيتغطى من رأس المال الاسمي المسجل بس", isCorrect: false, customNoteAr: "رأس المال المسجل مش سقف مسؤولية في شركات التضامن." },
        ],
        verificationLines: ["عجز 180,000.00 يُستكمل شخصيًا من الشركاء المتضامنين."],
        praise: tones("حددت سقف المسؤولية الحقيقي في التضامن.", "فهم سليم للا محدودية مسؤولية الشريك المتضامن.", "Correct: General partners cover the shortfall personally."),
      },
      {
        contextId: "ctx_corp01_personal_vs_capital",
        titleAr: "الاعتبار الشخصي مقابل المالي",
        scenarioAr: "أي وصف يعبّر بدقة عن انتقال الحصص واستمرارية الكيان في شركات الأشخاص مقارنة بالأموال؟",
        hintAr: "اسأل: الكيان مبني على مين الأشخاص ولا على كتلة مال قابلة للتداول؟",
        options: [
          { id: "A", labelAr: "في الأشخاص انتقال الحصة مقيد بموافقات وقد يهز الكيان، وفي الأموال الأسهم تتداول والشركة مستمرة بمعزل عن حامليها", isCorrect: true },
          { id: "B", labelAr: "الاتنين متماثلين تمامًا في نقل الحصص والاستمرارية", isCorrect: false, customNoteAr: "دي نقطة الانفصال البنيوي الأهم بين عائلتي الشركات أصلًا." },
          { id: "C", labelAr: "في الأشخاص الأسهم حرة التداول في بورصة دايمًا", isCorrect: false, customNoteAr: "مفيش أسهم قابلة للتداول الحر كمبدأ في شركات الأشخاص؛ الحصص مقيدة بالاعتبار الشخصي." },
          { id: "D", labelAr: "في الأموال وفاة مساهم بتنهي الشركة غالبًا", isCorrect: false, customNoteAr: "استمرارية الأموال منفصلة عن الأشخاص؛ الوفاة بتنقل الأسهم للورثة لا الكيان للقبر." },
        ],
        verificationLines: ["أشخاص = ثقة مقيدة واستمرارية هشة؛ أموال = أسهم متداولة واستمرارية مستقلة."],
        praise: tones("لقطت جوهر الاعتبارين من أول سؤال.", "مقارنة بنيوية دقيقة بين عائلتي الشركات.", "Correct: Personal trust vs tradable capital logic."),
      },
    ],
    summary: tones(
      "نوع الشركة بيحدد مين يدير ومين يدفع لحد فين قبل أي رقم يتحرك في الدفاتر.",
      "تقوم شركات الأشخاص على الاعتبار الشخصي بمسؤولية متضامنة غير محدودة للمتضامنين وحدود خاصة للموصين والمحاصة، مقابل اعتبار مالي ومسؤولية محدودة واستمرارية مستقلة في شركات الأموال.",
      "Form first: liability, management, and continuity all flow from the company type.",
    ),
    relatedCoaCodes: ["3010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "شركات الأشخاص التضامن التوصية البسيطة المحاصة المسؤولية غير المحدودة مقارنة شركات الأموال",
  },

  /* --------------------------- 02 · Formation --------------------------- */
  {
    id: "lesson_corp_02_formation",
    level: 8,
    order: 47,
    skillId: "skill_corp_02_formation",
    skillTitleAr: "تكوين رأسمال شركة التضامن والمركز الافتتاحي",
    skillTitleEn: "Partnership Formation Capital & Opening Position",
    titleAr: "تكوين رأسمال شركة التضامن: نقدي وعيني ومنشأة قائمة",
    titleEn: "Forming Partnership Capital: Cash, In-Kind & Going Concerns",
    estimatedMinutes: 13,
    prerequisites: ["lesson_corp_01_introduction"],
    objectivesAr: [
      "تسجّل تكوين رأس المال نقدًا وبشيكات مؤجلة/مقبولة وبنكيًا بقيود افتتاحية سليمة.",
      "تعالج الحصص العينية وإعادة تقدير أصول والتزامات منشأة فردية قائمة قبل إدخالها شركة.",
      "تبني مركزًا ماليًا افتتاحيًا وتسوّي فروق الحصص بين الشركاء نقدًا أو بجاري.",
    ],
    objectivesEn: [
      "Record capital formation in cash and by cheques/bank with clean opening entries.",
      "Handle in-kind contributions and revaluation of an existing sole proprietorship before admission.",
      "Build the opening financial position and settle share differences in cash or through current accounts.",
    ],
    intro: tones(
      "يوم التكوين هو أصعب يوم محاسبي: فلوس داخلة وشيكات لسه ما اتحصّلتش وأصول جاية من منشأة قديمة بقيّم لازم تتعاد. النهارده هنبني المركز الافتتاحي حتة حتة من غير ما جنيه يضيع.",
      "يتناول هذا الدرس قيود تكوين رأس مال شركة التضامن بالحصص النقدية والعينية، ومعالجة تقديم منشأة فردية قائمة بعد إعادة تقدير أصولها والتزاماتها، وبناء المركز المالي الافتتاحي وتسوية فروق الحصص بين الشركاء.",
      "Formation day mixes cash, pending cheques, and old assets at yesterday's values. Revalue first, then open the books.",
    ),
    corePointsAr: [
      "الحصة النقدية المودعة بنكًا/خزينة بتزيد الأصل ورأس مال صاحبها فورًا؛ والشيك المستلم كحصة لا يُعامل كنقد محقق إلا بحسب طبيعته واعتماده البنكي (شيكات تحت التحصيل/أوراق قبض لحين التحصيل) مع متابعة ارتداده على حساب الشريك.",
      "الحصة العينية (أصل/مخزون/منشأة كاملة) بتدخل بالقيمة المتفق عليها بعد إعادة تقدير عادلة موثقة عند التكوين، وأي التزامات مرتبطة بيها بتتخصم من مساهمة صاحبها الصافية كما في المالية العامة.",
      "عند تقديم منشأة فردية قائمة: بنعيد تقدير أصولها والتزاماتها أولًا (مخصصات ديون، إهلاك متراكم واقعي، مخزون فعلي)، وفرق إعادة التقدير بيروح لصاحب المنشأة الأصلي (رأس ماله الافتتاحي)، وبعدين بتتوزع النسب على الصافي المتفق عليه.",
      "تسوية فروق الحصص عن النسب المتفق عليها بتتم بجعل الفروق نقدًا داخل/خارج الشركة أو بترحيلها لحسابات جارية للشركاء بحسب العقد، وبيظهر المركز الافتتاحي: أصول بأنواعها = التزامات خارجية + رؤوس أموال الشركاء بصافي مساهماتهم.",
    ],
    corePointsEn: [
      "Cash deposited capital increases assets and that partner's capital at once; a cheque contribution stays cheques-under-collection/receivable until bank clearance, with bounce-back charged to the partner.",
      "In-kind contributions enter at documented agreed fair value at formation; attached liabilities reduce the contributor's net credited capital.",
      "A contributed going concern is revalued first (doubtful debts, realistic accumulated depreciation, counted stock); revaluation differences belong to the original owner before agreed capital ratios apply.",
      "Share differences from agreed ratios settle in cash or via partners' current accounts per the articles, producing the opening position: assets = outside liabilities + net partner capitals.",
    ],
    deskBridge: {
      studiedAr: "قيود تكوين رأس المال والحصص العينية وإعادة التقدير والمركز الافتتاحي.",
      inOfficeAr: "أخطر رقم في أول ميزانية هو قيمة أصل عيني داخل من غير محضر تقييم: كل نزاع شركاء مستقبلي بيبدأ من هنا.",
      documentHintAr: "عقد شركة بنسب حصص + محضر إعادة تقدير موقع + كشوف بنكية وشيكات تحت التحصيل مفصلة بأسماء الشركاء.",
      mistakeToAvoidAr: "إدخال أصول منشأة قديمة بدفتريتها القديمة دون إعادة تقدير، أو اعتبار شيك حصة نقدًا محققًا قبل تحصيله.",
    },
    explainAnotherWay: {
      analogy: tones(
        "التكوين زي دمج شنط سفر في شنطة شركة واحدة: لازم تعدّ كل شنطة وتقيّم اللي فيها بسعر النهارده قبل ما تكتب على كل واحد نصيبه في الشنطة الكبيرة.",
        "تقتضي سلامة المركز الافتتاحي تقييم كل مساهمة بقيمتها العادلة عند التكوين حتى لا تتنقل فروق خفية بين الشركاء من اليوم الأول.",
        "Count and reprice every suitcase before merging them into the company bag.",
      ),
      simplerExample: tones(
        "منشأة أصولها الدفترية 120,000 وبعد إعادة التقدير بقت 100,000 (ديون مشكوك ومخزون تالف): رأس مال صاحبها الافتتاحي 100,000 مش 120,000.",
        "تُحتسب مساهمة المنشأة القائمة بصافي قيمتها المعاد تقديرها عند تاريخ التكوين لا بقيم دفاترها التاريخية.",
        "Book 120k revalued to 100k: opening capital is 100k, not history.",
      ),
      stepByStep: {
        colleague: ["اجمع كل حصة نقدية/شيك باسم صاحبها وحالتها البنكية.", "قيّم العيني والمنشآت القائمة بعد إعادة تقدير موثقة.", "اخصم أي التزام مرتبط من مساهمة صاحبه.", "سوِّ فروق النسب كاش أو جاري وابنِ المركز الافتتاحي."],
        calm_lecturer: ["وثّق الحصص النقدية وحالة تحصيل شيكاتها.", "أعد تقدير الأصول والالتزامات المقدمة عينيًا.", "حدد صافي مساهمة كل شريك بعد الالتزامات المرتبطة.", "سوِّ الفروق واعرض المركز المالي الافتتاحي المتوازن."],
        direct_pro: ["1. Cash/cheque status per partner.", "2. Revalue in-kind & going concerns.", "3. Net each contribution.", "4. Settle differences; open balanced."],
      },
      impactTable: [
        { label: "شيك حصة ارتد عند التحصيل", effect: "down", note: "بيتخصم من حساب الشريك ورأس ماله فعليًا" },
        { label: "إعادة تقدير تخفض مخزون منشأة داخلة", effect: "down", note: "الفرق على صاحب المنشأة الأصلي قبل التوزيع" },
        { label: "تسوية فرق حصة بجاري شريك", effect: "none", note: "بيغيّر تركيبة الحقوق لا إجمالي المركز" },
      ],
    },
    workedExample: {
      titleAr: "حالة شاملة: تكوين شركة تضامن بمنشأة قائمة وحصص مختلطة",
      scenarioLines: [
        "اتفق أحمد وباسم وكريم على شركة تضامن برأس مال مستهدف 600,000.00 بنسب متساوية (200,000 لكل شريك).",
        "أحمد قدّم منشأته الفردية القائمة: أصول دفترية 260,000.00 والتزامات 60,000.00، وبعد إعادة التقدير (تخفيض مخزون وديون مشكوك فيها) صافي أصولها العادل 170,000.00.",
        "باسم أودع 150,000.00 نقدًا بالبنك و50,000.00 بشيك تحت التحصيل. وكريم أودع 230,000.00 نقدًا مع اتفاق تسوية أي فروق نقدًا.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "صافي مساهمات كل شريك", detailAr: "أحمد: صافي منشأة معاد تقديرها 170,000.00. باسم: 150,000.00 نقد محقق + 50,000.00 شيك تحت التحصيل (يُتابع ولا يُعامل كنقد نهائي). كريم: 230,000.00 نقد.", visualTag: "Net Contributions" },
        { stepNumber: 2, titleAr: "تسوية فروق النسب المتساوية", detailAr: "المستهدف 200,000.00 لكل: أحمد ناقص 30,000.00 (يودعها نقدًا أو تُقيد بجاريه بحسب العقد)، وباسم مكتمل بشيكه عند تحصيله، وكريم زائد 30,000.00 (يُرد له نقدًا أو يبقى بجاريه دائن). باختيار التسوية النقدية: أحمد يودع 30,000 وكريم يسحب 30,000.", visualTag: "Settle 30,000" },
        { stepNumber: 3, titleAr: "المركز المالي الافتتاحي", detailAr: "بعد التسوية: أصول والتزامات المنشأة بصافي 170,000.00 + نقد بنكي صافٍ داخل (150,000 + 230,000 + 30,000 − 30,000 = 380,000.00) + شيك تحت التحصيل 50,000.00 = إجمالي أصول 600,000.00 = رؤوس أموال الشركاء 600,000.00 بلا التزامات خارجية متبقية ظاهرة غير التزامات المنشأة المخصومة أصلًا من صافيها.", visualTag: "Opening 600,000" },
      ],
      verificationAr: "تحقق: كل شريك على 200,000.00 بالظبط بعد التسوية، وإعادة التقدير اتحملها أحمد وحده قبل المقارنة، والشيك لسه موسوم تحت التحصيل لا كنقد نهائي.",
    },
    fadedExample: {
      promptAr: "شريك قدّم سيارة للشركة قيمتها المتفق عليها 120,000.00 وعليها أقساط بنكية متبقية 45,000.00 التزمت بها الشركة. كم تُقيد حصته في رأس المال؟",
      givenSummaryLines: ["قيمة الأصل المتفق عليها: 120,000.00.", "التزام مرتبط التزمت به الشركة: 45,000.00."],
      missingLabelAr: "اختر حصة رأس المال الصحيحة:",
      options: [
        { id: "A", labelAr: "75,000.00 صافي بعد خصم الالتزام المرتبط", isCorrect: true },
        { id: "B", labelAr: "120,000.00 كاملة والالتزام تفصيلة جانبية", isCorrect: false, customNoteAr: "إهمال الالتزام المرتبط بيضخّم حصة الشريك وبيظلم باقي الشركاء من أول يوم." },
        { id: "C", labelAr: "45,000.00 قيمة الالتزام وحده", isCorrect: false, customNoteAr: "ده الالتزام مش صافي المساهمة؛ رأس المال = قيمة الأصل ناقص التزامه." },
      ],
      solutionExplain: tones(
        "الشركة خدت أصل والتزام مع بعض: نصيب الشريك هو الفرق الصافي بينهم بس.",
        "تُقيد المساهمة العينية في رأس المال بصافي الالتزامات المرتبطة بها عند التكوين.",
        "In-kind capital credited net: 120k − 45k = 75k.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_corp02_cheque_bounce",
        titleAr: "ارتداد شيك حصة شريك",
        scenarioAr: "شريك قدّم شيك حصة بـ 60,000.00 وسُجّل تحت التحصيل، ثم ارتد الشيك لعدم كفاية الرصيد قبل إقفال فترة التكوين. المعالجة الصحيحة؟",
        hintAr: "اسأل: هل دخلت فلوس فعلية للشركة أصلًا ولا التزام الشريك لسه قائم؟",
        options: [
          { id: "A", labelAr: "تخفيض شيكات تحت التحصيل ورأس مال/جاري الشريك بنفس المبلغ مع إبقاء مطالبته بالسداد", isCorrect: true },
          { id: "B", labelAr: "اعتباره نقدًا محققًا لأن القيد اتسجل خلاص", isCorrect: false, customNoteAr: "التسجيل الأولي تحت التحصيل مش تحصيل؛ الارتداد بيلغي وهم التحقق النقدي." },
          { id: "C", labelAr: "توزيع مبلغ الشيك المرتد على باقي الشركاء تلقائيًا", isCorrect: false, customNoteAr: "التزام الحصة شخصي على مقدم الشيك ما لم يتفق الشركاء كتابة على غير ذلك." },
          { id: "D", labelAr: "تسجيله مصروف تأسيس على الشركة", isCorrect: false, customNoteAr: "فشل سداد حصة شريك مش مصروف شركة؛ هو نقص في مساهمته المستحقة." },
        ],
        verificationLines: ["الشيك المرتد بيرجع عبء الحصة على الشريك وبيتصفى رصيد تحت التحصيل."],
        praise: tones("عالجت الارتداد على صاحب الشيك نفسه.", "معالجة سليمة لشيك حصة مرتد عند التكوين.", "Correct: Bounced contribution cheque charges back to the partner."),
      },
      {
        contextId: "ctx_corp02_revalue_owner",
        titleAr: "من يتحمل فرق إعادة التقدير؟",
        scenarioAr: "منشأة فردية داخلة الشركة اتخفّض مخزونها عند إعادة التقدير بـ 25,000.00 واترفعت قيمة عقارها بـ 40,000.00. على مين يقع صافي فرق إعادة التقدير +15,000.00؟",
        hintAr: "إعادة التقدير بتتم على أصول منشأة قبل ما تبقى شركة مشتركة أصلًا.",
        options: [
          { id: "A", labelAr: "صاحب المنشأة الأصلي وحده في رأس ماله الافتتاحي", isCorrect: true },
          { id: "B", labelAr: "كل الشركاء بنسب رأس المال الجديد تلقائيًا", isCorrect: false, customNoteAr: "توزيع فرق ما قبل التكوين على الجميع بينقل ثروة/خسارة قديمة لناس ما كانتش موجودة وقت نشوئها." },
          { id: "C", labelAr: "بيتجاهل الفرق ونبدأ بالقيم الدفترية القديمة", isCorrect: false, customNoteAr: "تجاهل إعادة التقدير بيزرع فروق خفية ونزاعات توزيع من أول فترة." },
          { id: "D", labelAr: "الشركة كشخص جديد بلا صاحب محدد", isCorrect: false, customNoteAr: "الفرق نشأ في أصول مالك بعينه قبل المشاركة فبيستقر في حسابه الافتتاحي." },
        ],
        verificationLines: ["صافي إعادة التقدير قبل التكوين من حق/عبء صاحب المنشأة وحده."],
        praise: tones("حمّلت الفرق على صاحبه الأصلي قبل المشاركة.", "إسناد صحيح لفروق إعادة تقدير ما قبل التكوين.", "Correct: Pre-formation revaluation belongs to the original owner."),
      },
    ],
    summary: tones(
      "يوم التكوين بيتحسب بالصافي بعد إعادة تقدير موثقة، والشيك مش كاش لحد ما يتحصّل، وفروق النسب بتتسوى قبل أول عملية.",
      "يُبنى رأس مال شركة التضامن من صافي مساهمات معاد تقديرها عند التكوين مع متابعة خاصة للشيكات تحت التحصيل وتسوية فروق الحصص نقدًا أو بالحسابات الجارية.",
      "Revalue first, net every contribution, settle differences, then open balanced.",
    ),
    relatedCoaCodes: ["3010", "1020", "1040"],
    relatedGlossaryIds: [],
    autoSearchQuery: "تكوين شركة تضامن رأس المال حصة عينية إعادة تقدير مركز مالي افتتاحي محاسبة شركات",
  },

  /* --------------------- 03 · Current accounts & distributions --------------------- */
  {
    id: "lesson_corp_03_current_distributions",
    level: 8,
    order: 48,
    skillId: "skill_corp_03_current_distributions",
    skillTitleAr: "الحسابات الجارية للشركاء وفوائدها وقواعد التوزيع",
    skillTitleEn: "Partners' Current Accounts, Interest & Distributions",
    titleAr: "الحسابات الجارية والتوزيعات: فوائد ومسحوبات ومكافآت وقروض شركاء",
    titleEn: "Current Accounts & Distributions: Interest, Drawings, Salaries & Loans",
    estimatedMinutes: 14,
    prerequisites: ["lesson_corp_02_formation"],
    objectivesAr: [
      "تفرّق بين رأس المال الثابت والحساب الجاري المتحرك لكل شريك وطبيعة أرصدتهما.",
      "تحسب فائدة المسحوبات بحساب المدة (متوسط فترة السحب) وفائدة رأس المال ومكافأة الشريك المدير كتوزيعات ربح لا مصروفات غالبًا.",
      "تعالج قروض الشركاء للشركة وفوائد الحسابات الجارية مدينة ودائنة، وتقارن طرق بوليصة التأمين على حياة الشركاء الثلاث (جامعي اختياري).",
    ],
    objectivesEn: [
      "Separate fixed capital from the fluctuating current account of each partner.",
      "Compute interest on drawings by average period, plus interest on capital and managing-partner salary as appropriations.",
      "Handle partner loans and current-account interest, and compare the three joint-life policy treatments (optional university depth).",
    ],
    intro: tones(
      "رأس المال هو أساس البيت، والحساب الجاري هو جيب كل شريك اللي بيتحرك طول السنة: بيسحب وبياخد فائدة وبيتحاسب آخر السنة. النهارده هنفكك الجاري والفوائد والتوزيع من غير ما نلخبط الربح نفسه.",
      "يتناول هذا الدرس نظامي رأس المال الثابت والحسابات الجارية للشركاء، وحساب فائدة المسحوبات بطريقة المدة وفائدة رأس المال ومكافأة الشريك المدير وقروض الشركاء، مع تعمّق اختياري في معالجات بوليصة التأمين المشتركة على حياة الشركاء.",
      "Capital is the house foundation; the current account is each partner's moving pocket. Interest and appropriations settle there — not in profit itself.",
    ),
    corePointsAr: [
      "بنظام رأس المال الثابت: رأس مال كل شريك ثابت تعاقديًا، وكل الحركات (أرباح/خسائر، فوائد، مسحوبات، مكافآت، رواتب شركاء) بتتم في حساب جارٍ منفصل ممكن يبقى مدينًا أو دائنًا؛ وبنظام الجاري المدمج كل حاجة على حساب رأس مال متحرك واحد.",
      "فائدة المسحوبات بتُحسب على مبالغ السحب × مدتها الفعلية لنهاية السنة (أو بمتوسط مدة 6 شهور للسحوبات المنتظمة مجهولة التواريخ باتفاق)، وهي عبء على الشريك الساحب لصالح الشركة/التوزيع. وفائدة رأس المال تعويض اختياري تعاقدي للشريك الممول أكتر، ومكافأة/راتب الشريك المدير مقابل إدارة فعلية — والتلاتة توزيعات من الربح القابل للتوزيع لا مصروفات تشغيل في شركات الأشخاص غالبًا (إلا لو نص العقد/قاعدة على غيرها تعليميًا).",
      "قروض الشريك للشركة التزام عليه كدائن خارجي بحقوقه، وفائدتها مصروف تمويلي على الشركة غالبًا وتُسدد قبل توزيعات الأرباح عند التصفية بعد الدائنين الخارجيين وقبل رؤوس الأموال. وفائدة الجاري المدين على الشريك والدائن له بتتبع نص العقد وطبيعة الرصيد ومدته.",
      "(تعمّق جامعي اختياري) بوليصة التأمين المشتركة على حياة الشركاء بتتعالج بثلاث طرق: (1) قسطها مصروف سنوي بالكامل فلا أصل يظهر، (2) أو الاعتراف بقيمة الاسترداد/الاسمية كأصل بيتراكم لحد الوفاة/الاستحقاق، (3) أو بالقيمة الحالية/الاستردادية الفعلية سنويًا فالفرق السنوي مصروف — والمقارنة بينهم في أثرها على الربح الموزع ورصيد الأصل عند وفاة شريك وسيولة تسوية حقوقه.",
    ],
    corePointsEn: [
      "Fixed-capital system: capital stays contractual while profits, interest, drawings, and partner salaries flow through a separate current account (debit or credit). Fluctuating system merges everything into one moving capital account.",
      "Interest on drawings charges each withdrawal for its actual period to year-end (or a 6-month average for regular undated drawings by agreement). Interest on capital and managing-partner salary are normally profit appropriations in partnerships, not operating expenses, unless the articles teach otherwise.",
      "A partner's loan is an external-like creditor claim with finance interest, ranking after outside creditors and before capitals on liquidation. Current-account interest follows the articles and the balance's nature/duration.",
      "(Optional depth) Joint-life policy: expense premiums fully; or carry nominal/surrender value as an accumulating asset; or carry actual surrender value yearly with the yearly difference expensed — differing profit and asset effects at a partner's death settlement.",
    ],
    deskBridge: {
      studiedAr: "الحسابات الجارية وفوائد المسحوبات ورأس المال والمكافآت وقروض الشركاء وبوليصة حياة الشركاء.",
      inOfficeAr: "أكتر نزاعات الشركاء آخر السنة مش على الربح: على فائدة سحب اتحسبت غلط أو مكافأة مدير اتاخدت من غير ما العقد يقول.",
      documentHintAr: "عقد شركة ببنود فوائد ومكافآت صريحة + كشف مسحوبات مؤرخ + اتفاقات قروض شركاء موقعة.",
      mistakeToAvoidAr: "معاملة راتب الشريك المدير أو فائدة رأس المال كمصروف تشغيل يخفض صافي ربح النشاط قبل التوزيع دون سند عقدي/تعليمي واضح.",
    },
    explainAnotherWay: {
      analogy: tones(
        "رأس المال الثابت زي أسهمك في البيت مش بتتغير كل يوم، والجاري زي محفظتك مع البيت: بتحط وبتاخد وبتتحاسب على اللي أخدته بدري بفائدة مدة.",
        "يفصل نظام رأس المال الثابت الاستقرار التعاقدي للملكية عن حركة التسويات السنوية في حسابات جارية قابلة للمديونية والدائنية.",
        "Fixed capital is your house share. Current account is the house wallet with time-based settlement.",
      ),
      simplerExample: tones(
        "سحب 12,000 في أول يوليو والسنة بتخلص ديسمبر وبفائدة 12%: مدته 6 شهور ففائدته 12,000 × 12% × 6/12 = 720 عليه مش على الكل.",
        "تُحسب فائدة المسحوبات على المبلغ مضروبًا في مدته الفعلية حتى نهاية الفترة المالية.",
        "Drawn 12k for 6 months at 12% = interest 720 on that partner alone.",
      ),
      stepByStep: {
        colleague: ["ثبّت نظام رأس المال من العقد (ثابت + جاري ولا مدمج).", "اجمع مسحوبات كل شريك بتواريخها واحسب مددها.", "طبّق فوائد رأس مال ومسحوبات ومكافآت العقد على الربح القابل للتوزيع.", "رحّل صافي كل شريك لجاريه وقارن أرصدة مدينة/دائنة قبل القفل."],
        calm_lecturer: ["حدد بنية حسابات الشركاء التعاقدية أولًا.", "وثّق المسحوبات والقروض بتواريخ ومبالغ.", "احسب الفوائد والمكافآت كتوزيعات معلنة الأساس.", "سوِّ الحسابات الجارية واعرض أرصدتها الختامية منفصلة عن رؤوس الأموال."],
        direct_pro: ["1. Read capital system from articles.", "2. Date every drawing/loan.", "3. Interest & salary as appropriations.", "4. Settle currents, keep capitals clean."],
      },
      impactTable: [
        { label: "مسحوبات بدري كبيرة بلا فائدة عقدية", effect: "down", note: "شريك ممول بيتحمل عبء سحب غيره زمنيًا" },
        { label: "قرض شريك بفائدة موثقة", effect: "none", note: "التزام دائن ومصروف تمويلي لا توزيع ربح" },
        { label: "بوليصة حياة بقيمة استردادية متنامية", effect: "up", note: "أصل بيظهر وبيساعد سيولة تسوية وفاة" },
      ],
    },
    workedExample: {
      titleAr: "حالة شاملة: سنة جارية كاملة لشريكين",
      scenarioLines: [
        "شركة تضامن برأس مال ثابت: أحمد 300,000.00 وباسم 200,000.00، والعقد بينص على فائدة رأس مال 10% وفائدة مسحوبات 12% ومكافأة إدارة لباسم 24,000.00 سنويًا، وتوزيع باقي الربح بنسبة رأس المال 3:2.",
        "صافي ربح النشاط قبل أي توزيعات: 180,000.00. وسحب أحمد 20,000.00 في أول أكتوبر (3 شهور لنهاية السنة)، وباسم سحب 10,000.00 في أول يوليو (6 شهور).",
        "المطلوب التوزيع الكامل وأرصدة الجاري الافتتاحية (صفر) الختامية.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "فوائد رأس المال والمسحوبات والمكافأة", detailAr: "فائدة رأس مال: أحمد 30,000.00 وباسم 20,000.00. فائدة مسحوبات: أحمد 20,000 × 12% × 3/12 = 600.00 وباسم 10,000 × 12% × 6/12 = 600.00. مكافأة باسم: 24,000.00.", visualTag: "Interest & Salary" },
        { stepNumber: 2, titleAr: "الربح القابل للتوزيع النهائي", detailAr: "180,000.00 − فوائد رأس مال 50,000.00 − مكافأة 24,000.00 + فوائد مسحوبات 1,200.00 = 107,200.00. بتتوزع 3:2: أحمد 64,320.00 وباسم 42,880.00.", visualTag: "Distributable 107,200" },
        { stepNumber: 3, titleAr: "أرصدة الجاري الختامية", detailAr: "جاري أحمد دائن: 30,000 − 600 − سحب 20,000 + 64,320 = 73,720.00. جاري باسم دائن: 20,000 + 24,000 − 600 − سحب 10,000 + 42,880 = 76,280.00. والمجموع 150,000.00 بيتقفل مع المركز الختامي.", visualTag: "Currents 73,720 / 76,280" },
      ],
      verificationAr: "تحقق حسابي: 73,720 + 76,280 = 150,000 = ربح 180,000 − صافي مسحوبات نقدية خارجة 30,000 (والفوائد والمكافأة إعادة توزيع داخلية لا تخرج كاش بنفسها).",
    },
    fadedExample: {
      promptAr: "شريك سحب 6,000.00 شهريًا بانتظام طول السنة من غير تواريخ موثقة في الدفاتر، والعقد بينص على فائدة مسحوبات 10% وطريقة متوسط المدة للسحوبات المنتظمة. أقرب فائدة سنوية؟",
      givenSummaryLines: ["إجمالي سحوبات السنة: 72,000.00 موزعة بانتظام شهريًا.", "العقد يجيز حساب المدة بمتوسط 6 شهور للمنتظم مجهول التاريخ."],
      missingLabelAr: "اختر فائدة المسحوبات الأقرب تعاقديًا:",
      options: [
        { id: "A", labelAr: "3,600.00 على أساس متوسط مدة 6 شهور للإجمالي", isCorrect: true },
        { id: "B", labelAr: "7,200.00 كأن كل السحوبات من أول يناير", isCorrect: false, customNoteAr: "ده بيظلم الشريك بمدة سنة كاملة لسحوبات حصلت تدريجيًا آخرها في ديسمبر تقريبًا." },
        { id: "C", labelAr: "صفر لأن التواريخ مش موثقة فلا فائدة", isCorrect: false, customNoteAr: "غياب التواريخ لا يلغي الفائدة العقدية؛ عشان كده وُجدت طريقة متوسط المدة للمنتظم." },
      ],
      solutionExplain: tones(
        "المنتظم بيتعامل كأنه اتسحب في نص السنة في المتوسط: 72,000 × 10% × 6/12 = 3,600.",
        "تُحسب فائدة السحوبات المنتظمة غير المؤرخة على متوسط فترة ستة أشهر وفق الاتفاق التعاقدي الشائع تعليميًا.",
        "Regular undated drawings: average 6 months → 72k × 10% × 6/12 = 3,600.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_corp03_profit_vs_distribution",
        titleAr: "فائدة رأس المال ومكافأة المدير قبل التوزيع",
        scenarioAr: "صافي ربح نشاط شركة تضامن 100,000.00، والعقد فيه فائدة رأس مال ومكافأة مدير مجموعها 35,000.00 قبل توزيع الباقي بنسب متفق عليها. ما الذي يُوزع بالنسب؟",
        hintAr: "افصل نتيجة النشاط التشغيلية عن بنود التوزيع التعاقدية اللي بعدها.",
        options: [
          { id: "A", labelAr: "65,000.00 بس بعد فوائد ومكافآت العقد، والـ 100,000.00 هي صافي الربح قبل التوزيع", isCorrect: true },
          { id: "B", labelAr: "100,000.00 كلها بنسب التوزيع والفوائد والمكافأة مصروفات إضافية فوقها", isCorrect: false, customNoteAr: "هتحسب الربح مرتين: فوائد الشركاء ومكافآتهم في التضامن توزيعات من الربح مش مصروفات نشاط فوقه." },
          { id: "C", labelAr: "35,000.00 بس والباقي احتياطي إجباري دائمًا", isCorrect: false, customNoteAr: "مفيش قاعدة عامة بتحجز الباقي كله؛ التوزيع بيكمل بنسب العقد بعد بنوده." },
          { id: "D", labelAr: "لا يوجد ربح قابل للتوزيع إلا بعد بيع أصول الشركة", isCorrect: false, customNoteAr: "التوزيع بيتم من ربح الفترة المحقق محاسبيًا مش من تصفية الأصول." },
        ],
        verificationLines: ["قابل التوزيع النهائي = 100,000.00 − 35,000.00 = 65,000.00 بنسب العقد."],
        praise: tones("فصلت صافي الربح عن قابل التوزيع مظبوط.", "تمييز سليم بين نتيجة النشاط وتوزيعات الشركاء.", "Correct: Profit first, appropriations second, remainder by ratio."),
      },
      {
        contextId: "ctx_corp03_partner_loan_rank",
        titleAr: "قرض شريك أم زيادة رأس مال؟",
        scenarioAr: "شريك أودع 80,000.00 إضافية باتفاق مكتوب إنه قرض بفائدة 8% يُرد عند الطلب ولا يغيّر نسب رأس المال. معالجته ومركزه عند التصفية؟",
        hintAr: "اسأل عن نية العقد الموثقة: ملكية دائمة ولا دين مسترد بفائدة؟",
        options: [
          { id: "A", labelAr: "التزام قرض شريك بفائدة مصروف تمويلي، ويُسدد بعد الدائنين الخارجيين وقبل توزيع رؤوس الأموال", isCorrect: true },
          { id: "B", labelAr: "زيادة رأس مال تلقائية بتغيّر نسب الملكية فورًا", isCorrect: false, customNoteAr: "تسمية العقد قرضًا بفائدة ورد عند الطلب بتنفي صفة رأس المال الدائم ونسبه." },
          { id: "C", labelAr: "إيراد تمويلي للشركة لأنه من شريك", isCorrect: false, customNoteAr: "فلوس الشريك المقرضة التزام عليه كدائن مش مكسب تشغيل للشركة." },
          { id: "D", labelAr: "مسحوبات عكسية تُقفل في أول أرباح دايمًا", isCorrect: false, customNoteAr: "القرض مستقل عن حساب الأرباح والمسحوبات وبيتسدد بترتيبه الائتماني الموثق." },
        ],
        verificationLines: ["قرض شريك = دائن ممول بفائدة، ترتيبه بعد الخارجيين وقبل رؤوس الأموال."],
        praise: tones("قرأت نية العقد: دين لا ملكية.", "تصنيف صحيح لقرض الشريك وترتيبه عند التصفية.", "Correct: Partner loan is debt with finance interest, ranked before capital."),
      },
    ],
    summary: tones(
      "رأس المال ثابت تعاقديًا والجاري هو ميدان السنة: فوائد بمدد حقيقية، ومكافآت وفوائد توزيعات من الربح، وقرض الشريك دين بترتيبه.",
      "تُدار حقوق شركاء التضامن عبر حسابات جارية تستوعب التوزيعات والفوائد المحسوبة بالمدة والمسحوبات والقروض، مع بقاء صافي ربح النشاط مرحلة سابقة ومستقلة عن قابل التوزيع النهائي.",
      "Profit is earned first; appropriations split it second. Loans are debt, currents settle the year.",
    ),
    relatedCoaCodes: ["3010", "1020"],
    relatedGlossaryIds: [],
    autoSearchQuery: "الحسابات الجارية للشركاء فائدة المسحوبات حساب المدة فائدة رأس المال مكافأة الشريك المدير قروض الشركاء",
  },

  /* --------------------- 04 · Closing & final accounts --------------------- */
  {
    id: "lesson_corp_04_closing_final",
    level: 8,
    order: 49,
    skillId: "skill_corp_04_closing_final",
    skillTitleAr: "التسويات الجردية والحسابات الختامية لشركة التضامن",
    skillTitleEn: "Closing Adjustments & Final Accounts of a Partnership",
    titleAr: "التسويات الجردية والحسابات الختامية: من المتاجرة لتوزيع الربح",
    titleEn: "Closing Adjustments & Final Accounts: Trading to Appropriation",
    estimatedMinutes: 13,
    prerequisites: ["lesson_corp_03_current_distributions"],
    objectivesAr: [
      "ترسم خريطة إقفال شركة تضامن: جرد وتسويات ثم متاجرة/دخل ثم توزيع ثم مركز ختامي.",
      "تسوّي حسابات المدينين وأوراق القبض والاستحقاقات والمقدمات قبل استخراج نتيجة النشاط.",
      "تفرّق بين حساب المتاجرة التقليدي وقائمة الدخل الحديثة بمنطق COGS، وتربط توزيع الربح بحسابات الشركاء والمركز الختامي.",
    ],
    objectivesEn: [
      "Map a partnership close: count and adjustments, trading/income result, appropriation, closing position.",
      "Adjust receivables, notes receivable, accruals, and prepayments before measuring activity profit.",
      "Separate the traditional trading account from the modern COGS income statement while tying appropriation to partners' accounts and the closing position.",
    ],
    intro: tones(
      "آخر السنة في شركة الأشخاص مش قفل دفتر وخلاص: بنجرد وبنسوّي وبنطلع نتيجة النشاط وبعدين بنوزعها على الشركاء وبنعرض مركز الشركة الختامي. النهارده هنمشي بالخريطة كلها بحالة واحدة.",
      "يتناول هذا الدرس تسلسل الحسابات الختامية في شركات التضامن من الجرد والتسويات الجردية للمدينين وأوراق القبض والاستحقاقات، إلى حساب المتاجرة وصافي ربح النشاط وتوزيعه على الشركاء والمركز المالي الختامي.",
      "Close in order: count, adjust, measure activity profit, appropriate it, then present the closing position.",
    ),
    corePointsAr: [
      "خريطة الإقفال: (1) جرد فعلي وتسويات (مخزون آخر، ديون مشكوك/معدومة، مستحق ومقدم، إهلاك ومخصصات)، (2) نتيجة نشاط (متاجرة/قائمة دخل)، (3) حساب توزيع/أرباح وخسائر توزيعية ببنود العقد، (4) ترحيل لحسابات شركاء ومركز مالي ختامي بأرصدة حقيقية فقط.",
      "تسوية المدينين: مخصص ديون مشكوك فيها على الرصيد الختامي بعد شطب المعدوم فعليًا، وأوراق القبض بتتابع بمحلها (محصلة/مخصومة/مظهرة/مرتدة) لأن كل حالة بتغيّر الأصل والالتزام الاحتمالي، والاستحقاقات بتكمل مصروفات وإيرادات الفترة ولو بلا فواتير نهائية.",
      "حساب المتاجرة التقليدي بيعزل مجمل الربح بضلعين (مبيعات ومردوداتها مقابل أول مخزون ومشتريات ومصاريف إنتاج مباشرة وآخر مخزون) وهو نفس منطق COGS الحديث بثوب قائمة دخل: أول + صافي مشتريات − آخر = تكلفة مبيعات، وبعده المصروفات التشغيلية لصافي ربح النشاط قبل أي توزيع شركاء.",
      "صافي ربح النشاط رقم مستقل عن قابل التوزيع: بيعدي على حساب توزيع الأرباح والخسائر (فوائد ومكافآت ورواتب شركاء تعاقدية) وبعدين يرحل صافي كل شريك لجاريه/رأس ماله، والمركز الختامي بيعرض أصول والتزامات خارجية وحقوق شركاء بأقسامها (رأس مال وحسابات جارية وقروض شركاء).",
    ],
    corePointsEn: [
      "Close map: (1) physical count + adjustments (ending stock, doubtful/bad debts, accruals/prepayments, depreciation/provisions), (2) activity result, (3) appropriation account with contract items, (4) partners' accounts and a closing position of real balances only.",
      "Receivables close needs allowance on the post-write-off balance; notes receivable follow their fate (collected/discounted/endorsed/dishonored) since each changes assets and contingent exposure differently.",
      "The traditional trading account isolates gross profit exactly as modern COGS logic does: opening + net purchases − closing = cost of sales, then operating expenses to activity net profit before any partner appropriation.",
      "Activity net profit is independent from distributable profit: it passes through appropriation (interest, salaries, bonuses per articles) into partners' current/capital accounts, and the closing position presents outside liabilities before partner equity sections.",
    ],
    deskBridge: {
      studiedAr: "خريطة الإقفال والتسويات وحساب المتاجرة والتوزيع والمركز الختامي للتضامن.",
      inOfficeAr: "أي شريك بيسأل آخر السنة سؤالين منفصلين: الشركة كسبت كام؟ وأنا نصيبي وحسابي بقوا كام؟ وخلطهم بداية النزاع.",
      documentHintAr: "محضر جرد موقع + كشف تسويات بمراجعها + عقد شركة ببنود توزيع لتطبيقها حرفيًا.",
      mistakeToAvoidAr: "توزيع الربح قبل إقفال التسويات الجردية، أو ترحيل نتيجة التوزيع لرأس المال في نظام ثابت مخصص للجاري.",
    },
    explainAnotherWay: {
      analogy: tones(
        "حساب المتاجرة زي ما توزن بضاعة المحل أول وآخر وتشوف بعت بكام، وقائمة الدخل الحديثة نفس الميزان بس معروضة كشف مرتب مش عمودين متقابلين.",
        "يعبّر حساب المتاجرة تقليديًا وقائمة الدخل حديثًا عن منطق محاسبي واحد لتكلفة المبيعات ومجمل الربح باختلاف شكل العرض لا الجوهر.",
        "Trading account and modern income statement weigh the same goods two display ways.",
      ),
      simplerExample: tones(
        "أول مخزون 20 + صافي مشتريات 80 − آخر 25 = تكلفة 75؛ مبيعات 120 يبقى مجمل 45 قبل أي مصروف تشغيل أو توزيع شريك.",
        "تُستخرج تكلفة المبيعات من حركة المخزون والمشتريات قبل أي بنود تشغيلية أو توزيعية لاحقة.",
        "20 + 80 − 25 = COGS 75; sales 120 → gross profit 45.",
      ),
      stepByStep: {
        colleague: ["اعمل جرد وسوِّ المدينين والأوراق والاستحقاقات أولًا.", "ابنِ متاجرة/دخل لحد صافي ربح النشاط.", "مرّر النتيجة على حساب توزيع ببنود العقد.", "رحّل الأنصبة للجاري وابنِ المركز الختامي."],
        calm_lecturer: ["أتمم الجرد الفعلي وتسويات الفترة كاملة.", "قِس مجمل الربح وصافي ربح النشاط بمنطق COGS.", "طبّق بنود حساب التوزيع التعاقدية بالترتيب.", "اعرض حقوق الشركاء والالتزامات في المركز الختامي."],
        direct_pro: ["1. Count & adjust everything first.", "2. Trading/IS to activity profit.", "3. Appropriation per articles.", "4. Currents + closing position."],
      },
      impactTable: [
        { label: "مخصص ديون اتنسى قبل التوزيع", effect: "down", note: "ربح موزع وهمي وحقوق شركاء مضخمة" },
        { label: "ورقة قبض مخصومة اتعاملت كمحصلة نهائية", effect: "down", note: "التزام احتمالي مختفي لحد ارتدادها" },
        { label: "توزيع قبل تسويات جردية", effect: "down", note: "أنصبة هتتعدل ونزاع شركاء شبه مؤكد" },
      ],
    },
    workedExample: {
      titleAr: "حالة شاملة: إقفال سنة كاملة لشركة تضامن",
      scenarioLines: [
        "بيانات قبل التسويات: مبيعات 400,000.00، مردودات مبيعات 10,000.00، مخزون أول 50,000.00، مشتريات 230,000.00، مصاريف تشغيل مدفوعة 60,000.00.",
        "تسويات لازمة: مخزون آخر فعلي 70,000.00، ومصروف مستحق 5,000.00، وإيراد مقدم لم يُكتسب 8,000.00 (كان داخل المبيعات خطأ)، ومدينون ختاميون 80,000.00 يلزم مخصص مشكوك 5%.",
        "العقد: فائدة رأس مال إجمالية 20,000.00 ومكافأة مدير 10,000.00، والباقي بنسبة 3:2 بين شريكين، وربح النشاط قبل التوزيع هو المطلوب أولًا.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "صافي المبيعات وتكلفة المبيعات (متاجرة = COGS)", detailAr: "صافي مبيعات = 400,000.00 − 10,000.00 − 8,000.00 (إيراد مقدم مستبعد) = 382,000.00. تكلفة مبيعات = 50,000.00 + 230,000.00 − 70,000.00 = 210,000.00. مجمل الربح = 172,000.00.", visualTag: "GP 172,000" },
        { stepNumber: 2, titleAr: "صافي ربح النشاط بعد التسويات", detailAr: "مصاريف تشغيل معدلة = 60,000.00 + مستحق 5,000.00 = 65,000.00؛ ومخصص ديون = 80,000.00 × 5% = 4,000.00 مصروف/تخفيض عملاء. صافي ربح النشاط = 172,000.00 − 65,000.00 − 4,000.00 = 103,000.00.", visualTag: "Activity NP 103,000" },
        { stepNumber: 3, titleAr: "التوزيع والترحيل للشركاء", detailAr: "قابل التوزيع = 103,000.00 − 20,000.00 − 10,000.00 = 73,000.00 بنسبة 3:2 = 43,800.00 و29,200.00، وبتترحل مع الفوائد والمكافأة لحسابات الجاري/رأس المال بحسب نظام الشركة، والمركز الختامي بيعرض المخزون 70,000.00 وصافي مدينين 76,000.00 ومستحقات ومقدمات في أماكنها.", visualTag: "Appropriate 73,000" },
      ],
      verificationAr: "تحقق بفصل المراحل: مجمل 172,000 ← نشاط 103,000 ← قابل توزيع 73,000، ومفيش جنيه توزيع اتحسب قبل تسوياته الجردية.",
    },
    fadedExample: {
      promptAr: "ورقة قبض عند الشركة تم تظهيرها لمورد قبل نهاية السنة ولسه ما استحقت. كيف تظهر في التسويات الختامية؟",
      givenSummaryLines: ["الورقة خرجت من حيازة الشركة بتظهير ناقل لمورد.", "تاريخ استحقاقها بعد نهاية السنة المالية."],
      missingLabelAr: "اختر المعالجة الختامية الصحيحة:",
      options: [
        { id: "A", labelAr: "تخرج من أوراق القبض الظاهرة مع إفصاح/متابعة لالتزام احتمالي لحين التحصيل النهائي", isCorrect: true },
        { id: "B", labelAr: "تفضل أصلًا كاملًا كأنها لسه في المحفظة بلا أي ملاحظة", isCorrect: false, customNoteAr: "إخفاء التظهير بيضخّم الأصول وبيخفي خطر رجوع الورقة على الشركة لو ارتدت." },
        { id: "C", labelAr: "تتلغي من الدفاتر والذاكرة كأن لم تكن", isCorrect: false, customNoteAr: "الالتزام الاحتمالي قائم لحد التحصيل النهائي ولازم متابعة وإفصاح بحسب الحال." },
      ],
      solutionExplain: tones(
        "التظهير بيحوّل الحيازة وبيسيب ظل التزام احتمالي لحد ما البنك/المسحوب عليه يدفع فعلًا.",
        "تُستبعد أوراق القبض المظهرة من رصيد الأوراق الظاهر مع متابعة التزامها الاحتمالي حتى التحصيل النهائي.",
        "Endorsed notes leave the visible balance but keep a tracked contingency.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_corp04_trading_vs_cogs",
        titleAr: "حساب متاجرة أمام قائمة الدخل الحديثة",
        scenarioAr: "حساب متاجرة أظهر مجمل ربح 90,000.00. أي عبارة أدق عن علاقته بقائمة الدخل الحديثة؟",
        hintAr: "قارن منطق أول + مشتريات صافية − آخر في الشكلين قبل الحكم على الفرق.",
        options: [
          { id: "A", labelAr: "نفس منطق تكلفة المبيعات ومجمل الربح، والفرق شكل عرض (أعمدة متقابلة مقابل قائمة متسلسلة)", isCorrect: true },
          { id: "B", labelAr: "المتاجرة بتحسب ربحًا مختلفًا جوهريًا عن COGS دايمًا", isCorrect: false, customNoteAr: "اختلاف الشكل لا يغير جوهر حركة المخزون والمشتريات عند سلامة البيانات." },
          { id: "C", labelAr: "قائمة الدخل الحديثة بتلغي الحاجة لمخزون آخر المدة", isCorrect: false, customNoteAr: "آخر المدة ركن في معادلة التكلفة في أي شكل عرض قديم أو حديث." },
          { id: "D", labelAr: "المتاجرة بتضم بنود توزيع الشركاء داخل مجمل الربح", isCorrect: false, customNoteAr: "التوزيع مرحلة لاحقة مستقلة بعد صافي ربح النشاط في الحالتين." },
        ],
        verificationLines: ["مجمل الربح = صافي مبيعات − (أول + صافي مشتريات − آخر) في الشكلين."],
        praise: tones("فصلت الشكل عن الجوهر في عرض النتيجة.", "فهم دقيق لوحدة منطق المتاجرة وCOGS.", "Correct: Same COGS logic, different presentation dress."),
      },
      {
        contextId: "ctx_corp04_adjust_before_distribute",
        titleAr: "توزيع ربح قبل المخصص وجرد آخر المدة",
        scenarioAr: "شركاء عايزين توزيع ربح سريع قبل عمل مخصص ديون مشكوك فيها وجرد مخزون آخر المدة. أثر التوزيع المتعجل المتوقع؟",
        hintAr: "اسأل عن ربح اتوزع وبعدين التسويات خفضته: هيتسترد من مين وازاي؟",
        options: [
          { id: "A", labelAr: "أنصبة مضخمة هتتطلب عكس/استرداد من حسابات الشركاء ونزاعًا شبه مؤكد", isCorrect: true },
          { id: "B", labelAr: "لا أثر لأن التوزيع بيتظبط لوحده السنة الجاية", isCorrect: false, customNoteAr: "أنصبة اترحلت واتسحبت نقدًا ممكن ما ترجعش بسهولة، والخطأ بيترحل لحقوق ومركز ختامي." },
          { id: "C", labelAr: "المخصص والجرد بيأثروا على الشركاء الجدد بس", isCorrect: false, customNoteAr: "تسويات فترة التوزيع من مسؤولية شركاء نفس الفترة تعاقديًا ومحاسبيًا." },
          { id: "D", labelAr: "بنوزع على وعد إن محدش يسحب نصيبه", isCorrect: false, customNoteAr: "الوعد الشفهي لا يغني عن ترتيب الإقفال المحاسبي الصحيح والموثق." },
        ],
        verificationLines: ["ترتيب إلزامي: جرد وتسويات ← نتيجة نشاط ← توزيع ← مركز ختامي."],
        praise: tones("ثبّت ترتيب الإقفال قبل حماس التوزيع.", "انضباط إقفال سليم يحمي حقوق الشركاء.", "Correct: Adjust fully before appropriating anything."),
      },
    ],
    summary: tones(
      "الإقفال خريطة بترتيب: سوّي، وقيس نشاط، ووزّع، واعرض — ومفيش قفز فوق أي محطة.",
      "تُقفل شركات التضامن بتسويات جردية كاملة تستخرج صافي ربح النشاط بمنطق المتاجرة/COGS ثم توزعه تعاقديًا على حسابات الشركاء قبل عرض المركز الختامي الحقيقي.",
      "Adjust, measure, appropriate, present — in that order, every year.",
    ),
    relatedCoaCodes: ["1040", "1030", "4010", "3010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "الحسابات الختامية شركة تضامن حساب المتاجرة توزيع الأرباح التسويات الجردية المدينين أوراق القبض",
  },
];
