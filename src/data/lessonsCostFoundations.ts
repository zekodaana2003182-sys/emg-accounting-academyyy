/* ==========================================================================
   EMG Accounting Academy — Cost Accounting Track, Units 01-03
   Foundations of cost accounting, cost element classification & behavior,
   and production cost flow with absorption/variable/throughput-style
   capacity comparison. Original Egyptian content on EMG Trading.
   ========================================================================== */

import type { LessonDefinition, ToneCopy } from "../types/lesson";

function tones(colleague: string, calm_lecturer: string, direct_pro: string): ToneCopy {
  return { colleague, calm_lecturer, direct_pro };
}

export const LESSONS_COST_FOUNDATIONS: LessonDefinition[] = [
  /* --------------------- 01 · Nature & system design --------------------- */
  {
    id: "lesson_cost_01_foundations",
    level: 1,
    order: 29,
    skillId: "skill_cost_01_foundations",
    skillTitleAr: "ماهية محاسبة التكاليف وتصميم نظامها",
    skillTitleEn: "Nature of Cost Accounting & System Design",
    titleAr: "ماهية محاسبة التكاليف وتصميم نظام التكاليف",
    titleEn: "What Cost Accounting Is & Designing the Cost System",
    estimatedMinutes: 12,
    prerequisites: ["lesson_1_equation"],
    objectivesAr: [
      "تعرّف محاسبة التكاليف ووظائفها وعلاقتها بالمحاسبة المالية والإدارية.",
      "تفرّق بدقة بين التكلفة والأصل والمصروف والخسارة والضياع.",
      "تصمّم هيكل نظام تكاليف: موضوع تكلفة ووحدات تكلفة ومراكز تكلفة ودورة مستندية قبل أي برنامج.",
    ],
    objectivesEn: [
      "Define cost accounting, its functions, and its relation to financial and managerial accounting.",
      "Distinguish cost, asset, expense, loss, and waste precisely.",
      "Design a cost system skeleton: cost object, cost units, cost centers, and document cycle before any software.",
    ],
    intro: tones(
      "المحاسبة المالية بتقول الشركة كسبت كام، لكن محاسبة التكاليف بتقول الكسب ده جه منين بالتفصيل: المنتج ده كلّف كام وليه. النهارده هنبني عقلية نظام التكاليف قبل أي برنامج أو شاشات.",
      "يتناول هذا الدرس طبيعة محاسبة التكاليف ووظائفها وحدودها مع المحاسبتين المالية والإدارية، والتمييز المفاهيمي بين التكلفة والأصل والمصروف والخسارة والضياع، وعناصر تصميم نظام التكاليف.",
      "Cost accounting answers: what did each product/order/center really cost — and why. Design the system before the software.",
    ),
    corePointsAr: [
      "محاسبة التكاليف نظام معلومات داخلي بيقيس تكلفة موضوع محدد (منتج/أمر/خدمة/مركز) لأغراض التسعير والرقابة وتقييم المخزون وقرارات الإدارة، وهي جسر بين المالية (تقارير خارجية إجمالية) والإدارية (قرارات مستقبلية).",
      "التكلفة تضحية اقتصادية مقابل منفعة: لو المنفعة لسه جاية فهي أصل (مخزون/معدات)، ولو استُهلكت في توليد إيراد الفترة فهي مصروف، ولو راحت من غير منفعة أصلًا فهي خسارة، أما الضياع فهدر كان ممكن تجنّبه أصلًا (تلف زائد/وقت عاطل).",
      "تصميم النظام يبدأ بثلاثة أسئلة قبل أي برنامج: بنحسب تكلفة إيه (موضوع التكلفة)؟ وبنقيسها بإيه (وحدة التكلفة: وحدة منتج/كيلو/ساعة خدمة)؟ وهنحمّلها فين وبمسؤولية مين (مراكز التكلفة إنتاجية وخدمية)؟",
      "الدورة المستندية للتكاليف (طلب مواد، إذن صرف، بطاقة شغل، تقارير إتمام) هي العمود الفقري؛ أي برنامج فوق مستندات فوضوية هينتج أرقام فوضوية أسرع بس.",
    ],
    corePointsEn: [
      "Cost accounting is an internal information system measuring the cost of a defined object for pricing, control, inventory valuation, and decisions.",
      "Cost is a sacrifice for benefit: future benefit = asset, consumed for revenue = expense, no benefit = loss, avoidable waste = spoilage/idle loss.",
      "Design starts with cost object, cost unit, and cost centers (production vs service) before choosing any software.",
      "The cost document cycle (requisitions, issue notes, job cards, completion reports) is the backbone; software only accelerates it.",
    ],
    deskBridge: {
      studiedAr: "ماهية محاسبة التكاليف وتصميم نظامها ومراكز ووحدات التكلفة.",
      inOfficeAr: "أول مشروع تكاليف حقيقي مش شراء برنامج: هو الاتفاق على مراكز التكلفة والمستندات اللي هتغذي أي نظام بعد كده.",
      documentHintAr: "خريطة مراكز تكلفة معتمدة + نماذج طلب وصرف مواد وبطاقات شغل موقعة.",
      mistakeToAvoidAr: "بدء مشروع التكاليف من شاشات البرنامج قبل حسم موضوع ووحدات ومراكز التكلفة والمستندات.",
    },
    explainAnotherWay: {
      analogy: tones(
        "المالية صورة الشركة من بره للبنوك والضرائب، والتكاليف كاميرا مراقبة جوه المصنع على كل منتج ومركز: مين صرف إيه وليه.",
        "تتجه المحاسبة المالية لتقارير إجمالية تاريخية لمستخدمين خارجيين، بينما تتعمق التكاليف في وحدات داخلية أصغر لخدمة الرقابة والقرار.",
        "Financial = outside photo. Costing = inside cameras per product and center.",
      ),
      simplerExample: tones(
        "مصنع EMG بينتج صنفين: المالية تقول ربحنا 50,000، والتكاليف تقول الصنف الأول كسبان 70,000 والتاني خسران 20,000 — هنا قرار التسعير أو الإيقاف بيتبني.",
        "تظهر قيمة التكاليف في تفكيك النتيجة الإجمالية إلى نتائج وحدات قابلة للإدارة والتصحيح.",
        "Total profit 50k hides +70k and −20k products. Costing separates them.",
      ),
      stepByStep: {
        colleague: ["حدد موضوع التكلفة اللي عايز تديره.", "اختار وحدة قياسه الطبيعية.", "قسّم المصنع/الشركة لمراكز تكلفة بمسؤولين.", "ارسم الدورة المستندية المغذية قبل أي برنامج."],
        calm_lecturer: ["عرّف موضوع التكلفة ووحدة قياسها.", "صمّم هيكل مراكز التكلفة الإنتاجية والخدمية.", "حدد المستندات والتدفقات المغذية لكل مركز.", "اربط مخرجات النظام بتقارير التسعير والرقابة والمخزون."],
        direct_pro: ["1. Cost object.", "2. Cost unit.", "3. Cost centers with owners.", "4. Document cycle before software."],
      },
      impactTable: [
        { label: "تكلفة بمنفعة مستقبلية", effect: "up", note: "أصل في الميزانية (مخزون/معدات)" },
        { label: "تكلفة استُهلكت لإيراد الفترة", effect: "down", note: "مصروف في قائمة الدخل" },
        { label: "تلف زائد عن الطبيعي", effect: "down", note: "ضياع/خسارة لا يُحمّل على المنتج السليم" },
      ],
    },
    workedExample: {
      titleAr: "تصميم نظام تكاليف مصغّر لخط تجميع EMG",
      scenarioLines: [
        "EMG بتجمّع أجهزة إلكترونية في خطين: تجميع منزلي وتجميع احترافي.",
        "الإدارة عايزة تعرف تكلفة كل جهاز عشان تسعّر وتراقب الهدر.",
        "المطلوب تصميم هيكل النظام قبل شراء أي برنامج.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "موضوع ووحدة التكلفة", detailAr: "موضوع التكلفة: الجهاز الواحد من كل موديل. وحدة التكلفة: جهاز تام واحد، مع ساعة تجميع كوحدة مساعدة لقياس العمل.", visualTag: "Object/Unit" },
        { stepNumber: 2, titleAr: "مراكز التكلفة", detailAr: "مراكز إنتاجية: تجميع منزلي (C1) وتجميع احترافي (C2). مراكز خدمية: صيانة (S1) ومخازن (S2) وجودة (S3) هتتوزع لاحقًا على الإنتاجية.", visualTag: "Centers" },
        { stepNumber: 3, titleAr: "الدورة المستندية", detailAr: "طلب مواد من الإنتاج ← إذن صرف مخزني بسعر التكلفة ← بطاقة شغل بزمن كل أمر ← تقرير إتمام وحدات تامة وتالفة، وكل مستند برقم واعتماد قبل ما يدخل أي نظام.", visualTag: "Cycle" },
      ],
      verificationAr: "تحقق: بقى عندك موضوع ووحدة ومراكز ومستندات محددة — أي برنامج بعد كده هيشتغل على هيكل جاهز مش هيخترعه.",
    },
    fadedExample: {
      promptAr: "شركة اشترت خامة بـ 10,000.00 جنيه، استخدمت منها 6,000.00 في إنتاج اتباع، وتلف 500.00 زيادة عن الطبيعي بسبب إهمال. صنّف المبالغ:",
      givenSummaryLines: ["خامة مشتراة: 10,000.00.", "مستهلك في منتج مباع: 6,000.00 وتالف زائد: 500.00."],
      missingLabelAr: "اختر التصنيف الصحيح:",
      options: [
        { id: "A", labelAr: "أصل (مخزون) 3,500.00، ومصروف تكلفة مبيعات 6,000.00، وضياع/خسارة 500.00", isCorrect: true },
        { id: "B", labelAr: "مصروف كامل 10,000.00 لأن الخامة خرجت من المشتريات", isCorrect: false, customNoteAr: "اللي لسه في المخزن أصل مش مصروف، والتالف الزائد مش تكلفة منتج سليم." },
        { id: "C", labelAr: "أصل 10,000.00 كله لحد ما نبيع حاجة", isCorrect: false, customNoteAr: "الجزء المستهلك في مباع خلاص بقى مصروف، والتالف اتفصل خسارة." },
      ],
      solutionExplain: tones(
        "بنفرز كل جنيه حسب منفعته: لسه موجود أصل، اتباع مصروف، وراح هدر ضياع.",
        "يُصنف المبلغ الواحد بحسب حالة المنفعة: باقية أصلًا، مستهلكة مصروفًا، أو مفقودة بلا منفعة خسارة.",
        "Remaining = asset. Sold-consumed = expense. Abnormal waste = loss.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_cost01_cost_asset_expense",
        titleAr: "تكلفة أم أصل أم مصروف؟",
        scenarioAr: "دفعت الشركة 24,000.00 جنيه تأمين مصنع عن سنة كاملة مقدمًا في أول يناير. بعد مرور شهر واحد، التصنيف الصحيح للمبلغ؟",
        hintAr: "اسأل عن الجزء المستهلك في شهر واحد مقابل الجزء اللي لسه منفعته جاية.",
        options: [
          { id: "A", labelAr: "مصروف شهر 2,000.00 وأصل مقدم متبقٍّ 22,000.00", isCorrect: true },
          { id: "B", labelAr: "مصروف 24,000.00 كامل في يناير لأنه اتدفع", isCorrect: false, customNoteAr: "الدفع مش الاستهلاك؛ 11 شهر لسه منفعتهم مستقبلية أصل مقدم." },
          { id: "C", labelAr: "أصل 24,000.00 طول السنة لحد آخر ديسمبر", isCorrect: false, customNoteAr: "كل شهر بيستهلك حصته وبيتحول لمصروف تباعًا." },
          { id: "D", labelAr: "خسارة 24,000.00 لأنها خرجت من الخزينة", isCorrect: false, customNoteAr: "الخسارة لما تروح المنفعة بلا مقابل، والتأمين منفعته شغالة." },
        ],
        verificationLines: ["شهريًا: 24,000.00 ÷ 12 = 2,000.00 مصروف، والمتبقي أصل مقدم."],
        praise: tones("فرزت المنفعة المستهلكة من الجاية صح.", "تصنيف سليم بين المصروف المستهلك والأصل المقدم.", "Correct: 2,000 expense, 22,000 prepaid asset."),
      },
      {
        contextId: "ctx_cost01_system_design",
        titleAr: "بداية تصميم النظام الصحيحة",
        scenarioAr: "مدير عايز «برنامج تكاليف» فورًا ومفيش اتفاق على مراكز تكلفة ولا مستندات صرف مواد. أول خطوة مهنية؟",
        hintAr: "البرنامج أداة فوق هيكل؛ الهيكل بيتبني بالمفاهيم والمستندات الأول.",
        options: [
          { id: "A", labelAr: "تصميم موضوع ووحدات ومراكز التكلفة والدورة المستندية قبل اختيار البرنامج", isCorrect: true },
          { id: "B", labelAr: "شراء أشهر برنامج وترك الإعدادات الافتراضية", isCorrect: false, customNoteAr: "الافتراضي مش تصميم شركتك؛ هينتج أرقام سريعة وغلط بثقة." },
          { id: "C", labelAr: "تكليف المحاسب بجمع التكاليف آخر الشهر من الفواتير بس", isCorrect: false, customNoteAr: "من غير مستندات حركة داخلية هتضيع تكلفة المراكز والهدر تمامًا." },
          { id: "D", labelAr: "إلغاء فكرة التكاليف لأن المالية بتكفي", isCorrect: false, customNoteAr: "المالية إجمالية خارجية ومش هتقولك تكلفة المنتج ولا مركز الهدر." },
        ],
        verificationLines: ["تسلسل التصميم: موضوع ← وحدة ← مراكز ← مستندات ← برنامج."],
        praise: tones("بنيت الهيكل قبل الشاشات، وده شغل محترفين.", "بداية تصميم صحيحة تسبق أي اختيار برمجي.", "Correct: Design the system before the software."),
      },
    ],
    summary: tones(
      "التكاليف كاميرا جوه الشركة: بتقيس موضوع محدد، وبتفرز كل تضحية أصل ولا مصروف ولا خسارة، ونظامها بيتبني قبل برنامجها.",
      "محاسبة التكاليف نظام معلومات داخلي لقياس تكلفة موضوع محدد للرقابة والتسعير والقرار، ويُصمم بهيكل مراكز ومستندات قبل الأدوات البرمجية.",
      "Costing = per-object truth. Sacrifice splits into asset, expense, or loss by benefit.",
    ),
    relatedCoaCodes: ["1040", "5010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "محاسبة التكاليف تعريفها وظائفها تصميم نظام التكاليف مراكز التكلفة",
  },

  /* --------------------- 02 · Classification & behavior --------------------- */
  {
    id: "lesson_cost_02_classification",
    level: 1,
    order: 30,
    skillId: "skill_cost_02_classification",
    skillTitleAr: "تبويب عناصر التكاليف وسلوكها مع حجم النشاط",
    skillTitleEn: "Cost Classification & Behavior",
    titleAr: "تبويب عناصر التكاليف وسلوكها: طبيعة ووظيفة ومباشرة وسلوك",
    titleEn: "Classifying Costs: Nature, Function, Traceability & Behavior",
    estimatedMinutes: 12,
    prerequisites: ["lesson_cost_01_foundations"],
    objectivesAr: [
      "تبوّب أي عنصر تكلفة بالطبيعة (مواد/عمل/أخرى) وبالوظيفة (إنتاجي/تسويقي/إداري).",
      "تفرّق بين المباشر وغير المباشر دائمًا بالنسبة لموضوع تكلفة محدد لا مطلقًا.",
      "تصنّف سلوك التكلفة مع النشاط: متغيرة وثابتة ومختلطة، وتقرأ أثرها على تكلفة الوحدة.",
    ],
    objectivesEn: [
      "Classify any cost by nature (materials/labor/overhead) and by function (production/marketing/admin).",
      "Judge direct vs indirect always relative to a chosen cost object, never absolutely.",
      "Classify cost behavior: variable, fixed, and mixed, and read unit-cost effects.",
    ],
    intro: tones(
      "نفس الجنيه ممكن يتلبس أربع طواقي: بطبيعته خامة، وبوظيفته إنتاجي، وبعلاقته بالمنتج مباشر، وبسلوكه متغير. النهارده هنتعلم نقرأ أي تكلفة من الأربع زوايا من غير لخبطة.",
      "يتناول هذا الدرس تبويب عناصر التكاليف بالطبيعة والوظيفة وقابلية التتبع المباشر لموضوع التكلفة، وسلوك التكاليف المتغيرة والثابتة والمختلطة مع تغير حجم النشاط.",
      "One pound, four lenses: nature, function, traceability to the object, and behavior with volume.",
    ),
    corePointsAr: [
      "بالطبيعة: مواد وعمل بشري ومصروفات أخرى (خدمات وإهلاك وطاقة). وبالوظيفة: تكاليف إنتاجية تدخل تكلفة المنتج، وتسويقية وإدارية وتمويلية تُعد تكاليف فترة غالبًا.",
      "المباشر وغير المباشر حكم نسبي مربوط بموضوع التكلفة: راتب مشرف خط إنتاج مباشر على الخط لكنه غير مباشر على الوحدة الواحدة؛ واستهلاك آلة خاصة بمنتج واحد مباشر عليه.",
      "المتغيرة تتغير إجمالًا مع النشاط وثبتت للوحدة (خامات)، والثابتة ثابتة إجمالًا في المدى الملائم وتنقص للوحدة مع زيادة الحجم (إيجار)، والمختلطة فيها شقان (كهرباء فيها اشتراك ثابت + استهلاك متغير) وتُفصل بطرق لاحقة في وحدة التعادل.",
      "تكلفة الوحدة الإجمالية تنقص مع زيادة الإنتاج بسبب توزيع الثابتة، وده أساس فهم التعادل والطاقة لاحقًا.",
    ],
    corePointsEn: [
      "By nature: materials, labor, other expenses. By function: production (product cost) vs marketing/admin/finance (period costs).",
      "Direct/indirect is always relative to the cost object: a line supervisor is direct to the line, indirect to one unit.",
      "Variable costs move in total and stay per unit; fixed stay in total (relevant range) and fall per unit; mixed costs carry both parts.",
      "Total unit cost falls as volume rises because fixed costs spread — the seed of break-even thinking.",
    ],
    deskBridge: {
      studiedAr: "تبويب التكاليف بالطبيعة والوظيفة والمباشرة وسلوكها مع النشاط.",
      inOfficeAr: "أي تقرير تكاليف محترم بيبدأ بسؤال: التكلفة دي مباشرة على إيه بالظبط؟ لأن الإجابة بتتغير بتغير موضوع التكلفة.",
      documentHintAr: "بطاقة صنف بمواد مباشرة + بطاقة شغل بأزمنة + سجل مراكز للتكاليف المشتركة.",
      mistakeToAvoidAr: "وصف عنصر بأنه «مباشر» أو «ثابت» مطلقًا من غير تحديد موضوع التكلفة والمدى الملائم.",
    },
    explainAnotherWay: {
      analogy: tones(
        "التكلفة المتغيرة زي بنزين العربية: كل كيلو زيادة بيزود الإجمالي بنفس معدل الوحدة. والثابتة زي قسط العربية الشهري: ثابت مهما مشيت، وبيقل نصيب الكيلو لما تسافر أكتر.",
        "يصف سلوك التكلفة استجابة إجماليها ونصيب وحدتها لتغير حجم النشاط داخل المدى الملائم للطاقة.",
        "Variable = fuel per km. Fixed = monthly installment spread over km.",
      ),
      simplerExample: tones(
        "خامة الوحدة 30 ثابتة للوحدة، وإيجار 60,000 ثابت: على 1,000 وحدة نصيبه 60، وعلى 3,000 وحدة نصيبه 20 — الوحدة رخصت والثابت ما اتغيرش.",
        "ينخفض نصيب الوحدة من التكاليف الثابتة بزيادة حجم الإنتاج مع ثبات الإجمالي في المدى الملائم.",
        "Fixed 60k: 60/unit at 1k, 20/unit at 3k. Total unchanged.",
      ),
      stepByStep: {
        colleague: ["سمِّ موضوع التكلفة الأول صراحة.", "بوّب العنصر طبيعة ووظيفة.", "اسأل: بيتنسب للموضوع مباشرة ولا بيتوزع؟", "راقب استجابته لحجم النشاط في المدى الملائم."],
        calm_lecturer: ["حدد موضوع التكلفة محل الحكم.", "صنّف العنصر بالطبيعة والوظيفة.", "قيّم قابلية التتبع الاقتصادي المباشر.", "حلّل سلوك الإجمالي ونصيب الوحدة مع النشاط."],
        direct_pro: ["1. Name the cost object.", "2. Nature + function.", "3. Traceable or allocated?", "4. Behavior in relevant range."],
      },
      impactTable: [
        { label: "إنتاج أكتر (ثابتة)", effect: "down", note: "تكلفة وحدة أقل وإجمالي ثابت" },
        { label: "إنتاج أكتر (متغيرة)", effect: "up", note: "إجمالي أعلى ووحدة ثابتة" },
        { label: "فاتورة كهرباء المصنع", effect: "none", note: "مختلطة: اشتراك ثابت + استهلاك متغير" },
      ],
    },
    workedExample: {
      titleAr: "تبويب تكاليف شهر في مصنع EMG",
      scenarioLines: [
        "مواد خام دخلت منتجات الشهر: 180,000.00 جنيه، وأجور عمال خطوط الإنتاج: 90,000.00.",
        "راتب مشرف المصنع: 12,000.00، وإيجار المصنع: 30,000.00، وكهرباء مصنع: 9,000.00 (منها 3,000 اشتراك ثابت).",
        "مرتبات إدارة المبيعات: 25,000.00 ومصروف إعلان: 8,000.00.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "بالطبيعة والوظيفة", detailAr: "مواد 180,000 (إنتاجية)، عمل إنتاجي 90,000 (إنتاجي)، مشرف وإيجار وكهرباء (إنتاجية غير مباشرة)، مبيعات وإعلان 33,000 (تكاليف فترة تسويقية).", visualTag: "Nature/Function" },
        { stepNumber: 2, titleAr: "مباشر وغير مباشر على الوحدة", detailAr: "مباشر على الوحدة: المواد 180,000 + أجور الخطوط 90,000 = 270,000. غير مباشر إنتاجي: 12,000 + 30,000 + 9,000 = 51,000 هيتوزع بأساس مناسب.", visualTag: "Traceability" },
        { stepNumber: 3, titleAr: "بالسلوك", detailAr: "متغيرة تقريبًا: المواد وأجور القطعة من العمل. ثابتة: الإيجار والرواتب الشهرية الثابتة. مختلطة: الكهرباء (3,000 ثابت + 6,000 متغير تقريبًا حسب التشغيل).", visualTag: "Behavior" },
      ],
      verificationAr: "تحقق: نفس عناصر الشهر اتقرأت بثلاثة تبويبات متوازية من غير ما رقم يتكرر كتكلفة إضافية — التبويب زوايا قراءة مش جمع جديد.",
    },
    fadedExample: {
      promptAr: "راتب مدير مصنع EMG الشهري الثابت 20,000.00. كيف تصنّفه بالنسبة لوحدة منتج واحدة، وبالنسبة للمصنع كله؟",
      givenSummaryLines: ["الراتب ثابت شهريًا ولا يتغير بعدد الوحدات.", "المدير مسؤول عن المصنع كله لا منتج بعينه."],
      missingLabelAr: "اختر التصنيف الأصدق:",
      options: [
        { id: "A", labelAr: "غير مباشر على الوحدة وثابت السلوك، ومباشر على مركز المصنع كموضوع تكلفة", isCorrect: true },
        { id: "B", labelAr: "مباشر على الوحدة لأنه راتب إنتاج", isCorrect: false, customNoteAr: "المباشرة بتتنسب لموضوع محدد؛ راتب المصنع كله بيتوزع ولا يتنسب لوحدة بعينها اقتصاديًا." },
        { id: "C", labelAr: "متغير لأنه بيتصرف كل شهر", isCorrect: false, customNoteAr: "التكرار الشهري مش تغيّر مع النشاط؛ الإجمالي ثابت مهما زاد أو قل الإنتاج في المدى الملائم." },
      ],
      solutionExplain: tones(
        "الحكم بيتبدل بتبدل الموضوع: على الوحدة موزّع، وعلى المصنع نفسه مباشر — وثابت في الحالتين.",
        "تصنيف التكلفة نسبي لموضوع التكلفة المختار، وسلوكها يوصف استجابتها لحجم النشاط.",
        "Indirect to the unit, direct to the plant center, fixed in behavior.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_cost02_behavior_unit",
        titleAr: "أثر الحجم على تكلفة الوحدة",
        scenarioAr: "تكاليف ثابتة شهرية 120,000.00 ومتغيرة للوحدة 40.00. ما تكلفة الوحدة الكلية عند 2,000 وحدة وعند 4,000 وحدة؟",
        hintAr: "المتغيرة للوحدة ثابتة، والثابتة بتتوزع على عدد الوحدات.",
        options: [
          { id: "A", labelAr: "100.00 عند 2,000 و70.00 عند 4,000", isCorrect: true },
          { id: "B", labelAr: "100.00 في الحالتين لأن التكاليف ثابتة", isCorrect: false, customNoteAr: "الثابت إجمالًا مش للوحدة؛ لما الوحدات تتضاعف نصيبها بيقل للنصف." },
          { id: "C", labelAr: "40.00 في الحالتين ودي التكلفة الكلية", isCorrect: false, customNoteAr: "دي المتغيرة بس؛ الكلية بتضم نصيب الثابتة كمان." },
          { id: "D", labelAr: "160.00 و280.00 بالترتيب", isCorrect: false, customNoteAr: "ضربت بدل القسمة في توزيع الثابتة على الوحدات." },
        ],
        verificationLines: ["عند 2,000: 40 + (120,000 ÷ 2,000) = 100.00.", "عند 4,000: 40 + 30.00 = 70.00."],
        praise: tones("حسبت توزيع الثابتة على الحجم صح.", "قراءة سليمة لسلوك تكلفة الوحدة مع الحجم.", "Correct: Unit cost falls as fixed spreads."),
      },
      {
        contextId: "ctx_cost02_direct_relative",
        titleAr: "نسبية المباشر وغير المباشر",
        scenarioAr: "آلة خاصة بخط منتج (أ) فقط وإهلاكها الشهري 5,000.00. تصنيف الإهلاك بالنسبة للخط (أ) وبالنسبة للوحدة الواحدة منه؟",
        hintAr: "غيّر موضوع التكلفة بين الخط والوحدة وشوف الحكم بيتبدل ولا لأ.",
        options: [
          { id: "A", labelAr: "مباشر على الخط (أ) وغير مباشر على الوحدة الواحدة", isCorrect: true },
          { id: "B", labelAr: "مباشر على الاتنين لأنه خاص بالمنتج", isCorrect: false, customNoteAr: "الوحدة الواحدة مش بتستهلك الآلة لوحدها؛ نصيبها بييجي بتوزيع لا بتتبع مباشر." },
          { id: "C", labelAr: "غير مباشر على الاتنين لأنه إهلاك", isCorrect: false, customNoteAr: "نوع العنصر مش بيحسم المباشرة؛ التخصيص الكامل لخط واحد بيخليه مباشرًا عليه." },
          { id: "D", labelAr: "تكلفة فترة لا تدخل المنتج أصلًا", isCorrect: false, customNoteAr: "إهلاك آلة إنتاج جزء من التكلفة الصناعية للمنتج لا مصروف فترة." },
        ],
        verificationLines: ["المباشرة حكم على علاقة العنصر بموضوع محدد لا صفة ذاتية للعنصر."],
        praise: tones("أيوة كده: المباشرة بتتغير بتغيّر الموضوع.", "فهم دقيق لنسبية تصنيف المباشر وغير المباشر.", "Correct: Direct to the line, indirect to the unit."),
      },
    ],
    summary: tones(
      "أي تكلفة بتتقري من أربع زوايا، والمباشرة والثبات أحكام على موضوع ومدى مش صفات مطلقة.",
      "تُبوّب التكاليف بالطبيعة والوظيفة وقابلية التتبع النسبية لموضوع التكلفة وسلوكها المتغير والثابت والمختلط مع حجم النشاط.",
      "Classify by nature, function, traceability to the object, and behavior in range.",
    ),
    relatedCoaCodes: ["5010", "5020"],
    relatedGlossaryIds: [],
    autoSearchQuery: "تبويب عناصر التكاليف مباشر غير مباشر متغيرة ثابتة مختلطة محاسبة تكاليف",
  },

  /* --------------------- 03 · Cost flow & theories --------------------- */
  {
    id: "lesson_cost_03_flow_theories",
    level: 2,
    order: 31,
    skillId: "skill_cost_03_flow_theories",
    skillTitleAr: "تدفق تكلفة الإنتاج ونظريات تحميل التكاليف",
    skillTitleEn: "Production Cost Flow & Costing Theories",
    titleAr: "تدفق تكلفة الإنتاج وقوائم التكاليف: الكلية والمتغيرة والمستغلة",
    titleEn: "Production Cost Flow & Cost Statements: Absorption, Variable & Capacity",
    estimatedMinutes: 13,
    prerequisites: ["lesson_cost_02_classification"],
    objectivesAr: [
      "تتبّع تدفق التكلفة: مواد ← إنتاج تحت التشغيل ← تام ← تكلفة مبيعات.",
      "تعدّ قائمة تكاليف إنتاج وقائمة دخل بأرقام واحدة تحت الكلية والمتغيرة والمستغلة.",
      "تفسّر ليه الربح بيختلف بين النظريات عند تغيّر المخزون رغم ثبات المبيعات والأسعار.",
    ],
    objectivesEn: [
      "Trace cost flow: Materials → WIP → Finished Goods → Cost of Sales.",
      "Build production-cost and income statements on one data set under absorption, variable, and utilized-capacity views.",
      "Explain why profit differs across theories when inventory changes, with identical sales.",
    ],
    intro: tones(
      "نفس المصنع ونفس الأرقام ممكن يطلعوا ربحين مختلفين على الورق: السر في التكاليف الثابتة الصناعية راحت فين — دخلت المخزون ولا اتحملت على الفترة؟ النهارده هنقارن النظريات الثلاث برقم واحد.",
      "يتناول هذا الدرس تدفق تكاليف الإنتاج عبر حسابات المواد والتشغيل والتام، ومقارنة نظريات التحميل الكلية والمتغيرة والمستغلة للطاقة وأثر تغير مخزون آخر المدة على ربح الفترة.",
      "Same factory, different profit: the game is where fixed production overhead goes — into inventory or straight to the period.",
    ),
    corePointsAr: [
      "تدفق التكلفة الصناعية: مواد مباشرة + عمل مباشر + تكاليف صناعية غير مباشرة = تكلفة إنتاج الفترة؛ + تشغيل أول المدة − تشغيل آخرها = تكلفة التام؛ + تام أول المدة − تام آخرها = تكلفة المبيعات.",
      "النظرية الكلية (الامتصاص): كل التكاليف الصناعية ثابتة ومتغيرة تدخل تكلفة المنتج والمخزون، وهي أساس التقارير الخارجية والمخزون وفق IAS 2.",
      "النظرية المتغيرة (هامش المساهمة): المتغيرة الصناعية فقط في المنتج، والثابتة الصناعية تكلفة فترة كاملة — ممتازة لقرارات التعادل والتسعير قصير الأجل لكنها لا تُستخدم لتقييم مخزون القوائم الخارجية.",
      "النظرية المستغلة (الطاقة): يُحمّل المنتج بالثابتة بمعدل الطاقة العادية/المستغلة فقط، وتكلفة الطاقة غير المستغلة (تعطل) تُعرض خسارة فترة ولا تُرسمل في المخزون.",
    ],
    corePointsEn: [
      "Flow: DM + DL + production overhead = production cost; adjust WIP, then finished-goods opening/closing to cost of sales.",
      "Absorption: all production costs (fixed + variable) into product and inventory — the external-reporting basis (IAS 2).",
      "Variable: only variable production cost in product; fixed production overhead is a full period cost — great for CVP, not for external inventory.",
      "Utilized-capacity: fixed overhead loads at normal-capacity rate; idle capacity cost is a period loss, never inventoried.",
    ],
    deskBridge: {
      studiedAr: "تدفق تكلفة الإنتاج ونظريات الكلية والمتغيرة والمستغلة وأثر المخزون على الربح.",
      inOfficeAr: "أي مقارنة ربح بين شهرين بمخزون مختلف لازم تبدأ بسؤال: بأي نظرية اتحسبت التكلفة؟",
      documentHintAr: "تقرير إنتاج بوحدات منتجة ومباعة + بطاقات مخزون أول وآخر المدة بالتكاليف.",
      mistakeToAvoidAr: "مقارنة ربح نظرية كلية بربح متغيرة كأن أحدهما «غلط»، أو رسملة تعطل طاقة في مخزون آخر المدة.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الثابتة الصناعية زي إيجار عنبر: الكلية بتوزعه على كل كرسي اتعمل وقعد في المخزون، والمتغيرة بتحمله على الشهر كله مهما عملت، والمستغلة بتحملك على قد الكراسي المشغولة والفاضية خسارة لوحدها.",
        "يركز الخلاف بين النظريات على توقيت الاعتراف بالتكاليف الصناعية الثابتة: داخل أصل المخزون أو مباشرة في نتيجة الفترة.",
        "Fixed overhead: into the chairs (absorption), into the month (variable), idle chairs expensed (capacity).",
      ),
      simplerExample: tones(
        "أنتجت 1,000 وبعت 800 وثابتة 20,000: الكلية هتشيل 4,000 منها في مخزون 200 وحدة، والمتغيرة هتحمل الـ 20,000 كلها دلوقتي — ربح المتغيرة أقل بـ 4,000.",
        "يعادل الفرق بين ربحي النظريتين ثابتةَ الوحدات المتبقية في مخزون آخر المدة مضروبة في معدل الثابتة للوحدة.",
        "Profit gap = fixed rate × change in inventory units.",
      ),
      stepByStep: {
        colleague: ["ابنِ تكلفة الإنتاج: مواد + عمل + غير مباشرة.", "عدّل بالتشغيل أول وآخر لحد التام.", "عدّل بالتام أول وآخر لحد تكلفة المبيعات.", "حدد معالجة الثابتة حسب النظرية قبل ما تحكم على الربح."],
        calm_lecturer: ["احسب تكلفة الإنتاج للفترة بعناصرها.", "اشتق تكلفة الإنتاج التام بحركة التشغيل.", "اشتق تكلفة المبيعات بحركة التام.", "قارن الربح بين النظريات وفسّر فرق المخزون."],
        direct_pro: ["1. Production cost.", "2. Adjust WIP → finished cost.", "3. Adjust FG → cost of sales.", "4. Fixed treatment decides profit gap."],
      },
      impactTable: [
        { label: "مخزون آخر المدة زاد (كلية)", effect: "up", note: "ثابتة اترحلت للمخزون وربح أعلى" },
        { label: "مخزون آخر المدة زاد (متغيرة)", effect: "down", note: "الثابتة كلها عبء الفترة الحالية" },
        { label: "طاقة عاطلة كبيرة", effect: "down", note: "تُعرض خسارة فترة ولا تختبئ في المخزون" },
      ],
    },
    workedExample: {
      titleAr: "مقارنة النظريات الثلاث بأرقام واحدة في EMG",
      scenarioLines: [
        "إنتاج الشهر: 1,000 وحدة، والمبيعات: 800 وحدة بسعر 100.00 جنيه للوحدة.",
        "متغيرة صناعية للوحدة: مواد 20.00 + عمل 10.00 + غير مباشرة متغيرة 5.00 = 35.00.",
        "تكاليف صناعية ثابتة الشهر: 20,000.00. ومخزون أول المدة صفر. والطاقة العادية 1,250 وحدة.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "الكلية (الامتصاص)", detailAr: "تكلفة الوحدة = 35.00 + (20,000 ÷ 1,000) = 55.00. تكلفة مبيعات 800 × 55 = 44,000.00؛ الربح = 80,000.00 − 44,000.00 = 36,000.00. ومخزون آخر 200 × 55 = 11,000.00.", visualTag: "Absorption" },
        { stepNumber: 2, titleAr: "المتغيرة (هامش المساهمة)", detailAr: "تكلفة الوحدة 35.00 بس. هامش المساهمة = 80,000.00 − (800 × 35 = 28,000.00) = 52,000.00؛ ناقص ثابتة الفترة 20,000.00 = ربح 32,000.00. الفرق عن الكلية 4,000 = 200 وحدة × 20.00 ثابتة مرحلة بالمخزون.", visualTag: "Variable" },
        { stepNumber: 3, titleAr: "المستغلة (الطاقة العادية)", detailAr: "معدل ثابتة بالطاقة العادية = 20,000 ÷ 1,250 = 16.00/وحدة. المحمّل على الإنتاج = 16,000، وتكلفة وحدة 51.00؛ تكلفة مبيعات 40,800.00 وربح قبل التعطل 39,200.00، وطاقة غير مستغلة 4,000.00 خسارة فترة ← صافي 35,200.00.", visualTag: "Capacity" },
      ],
      verificationAr: "تحقق: مبيعات ثابتة 80,000.00 في الثلاثة؛ والأرباح 36,000.00 و32,000.00 و35,200.00 اختلفت فقط من معالجة الثابتة والتعطل — وده لبّ المقارنة.",
    },
    fadedExample: {
      promptAr: "أنتجت 1,200 وحدة وبعت 1,000، وثابتة صناعية 24,000.00 ومعدل الثابتة بالكلية 20.00/وحدة. كم الفرق بين ربح الكلية والمتغيرة؟",
      givenSummaryLines: ["زيادة مخزون آخر المدة: 200 وحدة.", "الثابتة المحملة بالمخزون بالكلية لا تُحمّل بالمتغيرة."],
      missingLabelAr: "اختر فرق الربح الصحيح:",
      options: [
        { id: "A", labelAr: "ربح الكلية أعلى بـ 4,000.00", isCorrect: true },
        { id: "B", labelAr: "الربحان متساويان لثبات المبيعات", isCorrect: false, customNoteAr: "تساوي المبيعات لا يلغي فرق توقيت الثابتة المرحلة بالمخزون المتزايد." },
        { id: "C", labelAr: "ربح المتغيرة أعلى بـ 4,000.00", isCorrect: false, customNoteAr: "عكست الاتجاه: الكلية بتأجل ثابتة في المخزون فبتعلي ربح فترة النمو." },
      ],
      solutionExplain: tones(
        "الفرق = وحدات الزيادة في المخزون × معدل الثابتة = 200 × 20 = 4,000 لصالح الكلية.",
        "يُعادل فرق الربح بين النظريتين التغير في وحدات المخزون مضروبًا في معدل التكلفة الثابتة للوحدة.",
        "ΔProfit = ΔInventory units × fixed rate = 200 × 20 = 4,000.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_cost03_flow_chain",
        titleAr: "سلسلة تدفق التكلفة",
        scenarioAr: "مواد مباشرة 100,000.00، عمل مباشر 60,000.00، غير مباشرة صناعية 40,000.00، تشغيل أول المدة 15,000.00 وآخرها 25,000.00، تام أول المدة 30,000.00 وآخره 20,000.00. ما تكلفة المبيعات؟",
        hintAr: "امشِ بالسلسلة: إنتاج الفترة، عدّل بالتشغيل، وبعدين عدّل بالتام.",
        options: [
          { id: "A", labelAr: "200,000.00 جنيه", isCorrect: true },
          { id: "B", labelAr: "190,000.00 جنيه", isCorrect: false, customNoteAr: "دي تكلفة التام بعد التشغيل بس؛ لسه تعديل مخزون التام أول وآخر." },
          { id: "C", labelAr: "180,000.00 جنيه", isCorrect: false, customNoteAr: "طرحت تشغيل آخر المدة من غير ما تضيف أولها في خطوة الإنتاج." },
          { id: "D", labelAr: "210,000.00 جنيه", isCorrect: false, customNoteAr: "عكست إشارة مخزون التام: آخر المدة بيُطرح مش بيُضاف." },
        ],
        verificationLines: ["إنتاج = 200,000.00؛ تام = 200,000 + 15,000 − 25,000 = 190,000.00.", "مبيعات = 190,000 + 30,000 − 20,000 = 200,000.00."],
        praise: tones("مشيت بالتدفق مركز مركز لحد تكلفة المبيعات.", "تتبع سليم لسلسلة تدفق تكلفة الإنتاج كاملة.", "Correct full cost-flow chain: 200,000."),
      },
      {
        contextId: "ctx_cost03_inventory_profit",
        titleAr: "أثر تناقص المخزون على الربح",
        scenarioAr: "في شهر تانٍ باعت الشركة أكتر مما أنتجت فقلّ مخزون آخر المدة 300 وحدة عن أولها، ومعدل الثابتة 20.00. قارن ربحي الكلية والمتغيرة:",
        hintAr: "لما المخزون يقل، الكلية بتفرّغ ثابتة قديمة من المخزون لقائمة الدخل.",
        options: [
          { id: "A", labelAr: "ربح المتغيرة أعلى من الكلية بـ 6,000.00", isCorrect: true },
          { id: "B", labelAr: "ربح الكلية أعلى دائمًا مهما اتحرك المخزون", isCorrect: false, customNoteAr: "أفضلية الكلية مرتبطة بزيادة المخزون بس؛ مع التناقص بتنعكس." },
          { id: "C", labelAr: "متساويان لأن المبيعات واحدة", isCorrect: false, customNoteAr: "تساوي المبيعات مش كفاية؛ ثابتة مخزون قديم دخلت نتيجة الكلية دلوقتي." },
          { id: "D", labelAr: "الفرق 300.00 بس", isCorrect: false, customNoteAr: "الفرق بعدد الوحدات مضروب في معدل الثابتة مش بعدد الوحدات لوحده." },
        ],
        verificationLines: ["الفرق = 300 وحدة × 20.00 = 6,000.00 لصالح المتغيرة عند تناقص المخزون."],
        praise: tones("قرأت اتجاه المخزون قبل ما تحكم على الربح.", "تفسير صحيح لانعكاس فرق النظريتين مع تناقص المخزون.", "Correct: Variable profit higher by 6,000 as inventory falls."),
      },
    ],
    summary: tones(
      "التكلفة بتمشي مواد لتشغيل لتام لمبيعات، وربح النظريات بيفرق بس من مكان الثابتة والتعطل.",
      "يتدفق عنصر التكلفة الصناعية عبر مخزون التشغيل والتام إلى تكلفة المبيعات، ويتحدد فرق أرباح نظريات التحميل بمعالجة الثابتة الصناعية والطاقة غير المستغلة.",
      "Materials → WIP → FG → COGS. Profit gaps are fixed-overhead timing, nothing else.",
    ),
    relatedCoaCodes: ["1040", "5010", "4010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "تدفق تكلفة الإنتاج النظرية الكلية المتغيرة المستغلة هامش المساهمة مخزون",
  },
];
