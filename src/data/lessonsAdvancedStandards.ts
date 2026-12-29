/* ==========================================================================
   ZeroSum — Advanced unit: توسّع في المعايير والتقرير المالي
   IFRS 15 revenue, IFRS 16 leases (lessee), FX differences, IAS 1 /
   IFRS 18 presentation readiness, deferred tax, and IAS 7 + statement
   analysis interview warnings. Original Egyptian content on EMG Trading.
   ========================================================================== */

import type { LessonDefinition, ToneCopy } from "../types/lesson";

function tones(colleague: string, calm_lecturer: string, direct_pro: string): ToneCopy {
  return { colleague, calm_lecturer, direct_pro };
}

export const LESSONS_ADVANCED_STANDARDS: LessonDefinition[] = [
  /* ------------------------------ IFRS 15 ------------------------------ */
  {
    id: "lesson_3_ifrs15_revenue",
    level: 4,
    order: 23,
    skillId: "skill_l3_ifrs15_revenue",
    skillTitleAr: "الاعتراف بالإيراد وفق IFRS 15",
    skillTitleEn: "Revenue Recognition under IFRS 15",
    titleAr: "الاعتراف بالإيراد (IFRS 15): متى يتحقق فعلًا؟",
    titleEn: "Revenue Recognition (IFRS 15): When Is It Really Earned?",
    estimatedMinutes: 13,
    prerequisites: ["lesson_3_statements"],
    objectivesAr: [
      "تثبت الإيراد عند الوفاء بالتزام الأداء وانتقال السيطرة، لا عند التحصيل أو الفاتورة أو عرض السعر.",
      "تعالج الدفعات المقدمة (التزام عقد) والإنجاز المنفذ قبل الفوترة (أصل عقد).",
      "تفصل العقود متعددة البنود وتوزع سعرها على التزامات الأداء بنسب قيمها المستقلة.",
    ],
    objectivesEn: [
      "Recognize revenue on satisfying a performance obligation, not on cash, invoice, or quotation.",
      "Account for advances (contract liability) and unbilled progress (contract asset).",
      "Unbundle multi-element contracts and allocate price by relative stand-alone prices.",
    ],
    intro: tones(
      "معيار الإيراد بيقولك: الفلوس مش هي الحدث، ولا الفاتورة هي الحدث. الحدث هو إنك سلّمت اللي وعدت بيه العميل وسيطرته بقت عنده. النهارده هنظبط توقيت الإيراد زي المحترفين.",
      "يركّز هذا الدرس على نموذج الخطوات الخمس في IFRS 15 وتوقيت الاعتراف بالإيراد عند انتقال السيطرة، مع حالات الدفعات المقدمة والإنجاز قبل الفوترة والعقود متعددة البنود.",
      "IFRS 15: Revenue when control transfers on satisfying a performance obligation — not on cash, invoice, or quote.",
    ),
    corePointsAr: [
      "الحدث المعترف به هو الوفاء بالتزام الأداء: العميل حصل على السيطرة على السلعة/الخدمة ويقدر يستخدمها ويستفيد منها.",
      "الكاش المستلم قبل التسليم التزام عقد (إيراد مقدم) مش إيراد؛ والإنجاز المنفذ قبل حق الفوترة أصل عقد لحد ما يبقى حقًا غير مشروط (عميل).",
      "العقد متعدد البنود (جهاز + تركيب + صيانة سنة) يُفكك لالتزامات أداء، ويُوزع إجمالي السعر عليها بنسب أسعار بيعها المستقلة، وكل بند يعترف بإيراده عند وفاته.",
      "عرض السعر والاتفاق الشفهي لا يخلقان إيرادًا ولا عميلًا محاسبيًا.",
    ],
    corePointsEn: [
      "Revenue event = satisfying a performance obligation: customer obtains control.",
      "Cash before delivery is a contract liability; performed-but-unbilled work is a contract asset until unconditional (receivable).",
      "Multi-element deals unbundle; allocate total price by relative stand-alone prices, recognize each on satisfaction.",
      "Quotes and verbal promises create neither revenue nor receivables.",
    ],
    deskBridge: {
      studiedAr: "نموذج IFRS 15 والتزامات الأداء وأصول والتزامات العقود.",
      inOfficeAr: "أي شركة بتقبض مقدمات صيانة أو بتنفذ مشاريع على مراحل هتسألك: ده إيراد ولا التزام عقد؟",
      documentHintAr: "عقد ببنود أداء واضحة + محضر تسليم/قبول + جدول إنجاز معتمد.",
      mistakeToAvoidAr: "إثبات دفعة مقدمة كإيراد كامل يوم قبضها، أو تأجيل إيراد سلعة اتسلمت فعلًا لحد التحصيل.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الإيراد زي أجرة سواق الأوبر: بتستحقها لما توصّل العميل مش لما يركب ولا لما يدفع مقدمًا في المحفظة.",
        "يرتبط الاعتراف بالإيراد بنقل السيطرة والمنفعة إلى العميل وفق التزام الأداء، بصرف النظر عن توقيت النقد أو الفوترة.",
        "Earn it by delivering control. Cash timing is a different question.",
      ),
      simplerExample: tones(
        "قبضت 12,000 مقدم صيانة سنة: النهارده التزام عقد 12,000، وكل شهر تعترف بـ 1,000 إيراد وانت بتقدم الخدمة.",
        "تُوزع الدفعات المقدمة على فترات الوفاء بالتزام الأداء ولا تُعترف دفعة واحدة عند القبض.",
        "12k advance = liability; recognize 1k/month as you serve.",
      ),
      stepByStep: {
        colleague: ["حدد العقد وبنود الأداء الموعودة.", "حدد سعر الصفقة الكلي.", "وزّع السعر على البنود بنسب قيمها المستقلة.", "اعترف بكل بند لما يتسلم/يتنفذ فعليًا."],
        calm_lecturer: ["عرّف العقد والتزامات الأداء المميزة.", "حدد مقابل الصفقة المتغير والثابت.", "خصّص المقابل بنسب أسعار البيع المستقلة.", "اعترف بالإيراد عند انتقال السيطرة لكل التزام."],
        direct_pro: ["1. Contract & obligations.", "2. Transaction price.", "3. Allocate by SSP.", "4. Recognize on control transfer."],
      },
      impactTable: [
        { label: "قبض دفعة مقدمة", effect: "up", note: "كاش والتزام عقد يزيدا؛ إيراد صفر" },
        { label: "تسليم بضاعة آجلة", effect: "up", note: "إيراد وعميل من غير أي كاش" },
        { label: "إصدار عرض سعر", effect: "none", note: "لا قيد إطلاقًا" },
      ],
    },
    workedExample: {
      titleAr: "عقد متعدد البنود في EMG Trading",
      scenarioLines: [
        "باعت EMG عقدًا بـ 120,000.00 جنيه يشمل: أجهزة (قيمتها المستقلة 100,000.00)، تركيب (20,000.00)، وصيانة سنة (30,000.00).",
        "اتسلمت الأجهزة واتركبت في يناير، والصيانة بتتقدم شهريًا على مدار السنة.",
        "المطلوب توزيع السعر والاعتراف عند كل وفاء.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "وزّع السعر بنسب القيم المستقلة", detailAr: "إجمالي المستقل = 150,000.00. الأجهزة: 120,000 × (100/150) = 80,000.00؛ التركيب: 16,000.00؛ الصيانة: 24,000.00.", visualTag: "Allocate" },
        { stepNumber: 2, titleAr: "الاعتراف عند التسليم والتركيب", detailAr: "في يناير يُعترف بإيراد أجهزة 80,000.00 + تركيب 16,000.00 = 96,000.00 عند انتقال السيطرة وإتمام التركيب.", visualTag: "96,000" },
        { stepNumber: 3, titleAr: "الصيانة على مدار السنة", detailAr: "الصيانة 24,000.00 ÷ 12 = 2,000.00 شهريًا من التزام العقد للإيراد مع تقديم الخدمة.", visualTag: "2,000/mo" },
      ],
      verificationAr: "تحقق: 80,000.00 + 16,000.00 + 24,000.00 = 120,000.00 سعر العقد كامل، وكل جزء اتعرف بيه وقت وفائه بس.",
    },
    fadedExample: {
      promptAr: "عميل دفع 30,000.00 مقدمًا لعقد خدمة يبدأ الشهر الجاي. ما المعالجة الصحيحة يوم القبض؟",
      givenSummaryLines: ["الكاش دخل فعليًا 30,000.00.", "الخدمة لم تُقدَّم بعد بأي جزء."],
      missingLabelAr: "اختر المعالجة الصحيحة:",
      options: [
        { id: "A", labelAr: "مدين البنك 30,000.00 / دائن التزام عقد (إيراد مقدم) 30,000.00", isCorrect: true },
        { id: "B", labelAr: "مدين البنك 30,000.00 / دائن إيراد خدمات 30,000.00", isCorrect: false, customNoteAr: "القبض مش وفاء بالأداء؛ الإيراد لما الخدمة تتنفذ فعلًا." },
        { id: "C", labelAr: "لا قيد حتى بدء الخدمة", isCorrect: false, customNoteAr: "الكاش دخل فعلًا ولازم يثبت، لكنه التزام مش إيراد." },
      ],
      solutionExplain: tones(
        "الفلوس دخلت بس الخدمة لسه عليك: دي التزام عقد، وبيتحول لإيراد حتة حتة وانت بتنفذ.",
        "تُثبت الدفعات المقدمة التزامَ عقد يُفرج عنه بالإيراد عند الوفاء بالتزام الأداء.",
        "Advance = Dr Bank / Cr Contract Liability. Release as you perform.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_ifrs15_unbilled",
        titleAr: "إنجاز منفذ قبل الفوترة",
        scenarioAr: "نفّذت EMG 40% من مشروع توريد وتركيب بـ 200,000.00، والتزام الأداء يُستوفى على مدار الزمن (Over Time)، ولم تصدر فاتورة بعد ولا يحق لها المطالبة إلا عند التسليم النهائي. ما الذي يُثبت الآن؟",
        hintAr: "الإنجاز اتحقق والفاتورة لا: الفرق بين أصل العقد والعميل هو شرط الحق في المطالبة.",
        options: [
          { id: "A", labelAr: "أصل عقد 80,000.00 مقابل إيراد 80,000.00", isCorrect: true },
          { id: "B", labelAr: "عميل (1030 العملاء) 80,000.00 مقابل إيراد 80,000.00", isCorrect: false, customNoteAr: "العملاء حق غير مشروط مستحق فورًا؛ هنا حقك مشروط بالتسليم النهائي فهو أصل عقد." },
          { id: "C", labelAr: "لا شيء حتى صدور الفاتورة", isCorrect: false, customNoteAr: "الفاتورة شكل إداري؛ الوفاء الجزئي بالأداء بيخلق إيرادًا وأصل عقد فورًا." },
          { id: "D", labelAr: "إيراد مقدم 80,000.00", isCorrect: false, customNoteAr: "الإيراد المقدم التزام لما تقبض قبل ما تنفذ، مش لما تنفذ قبل ما تقبض." },
        ],
        verificationLines: ["الإنجاز = 200,000.00 × 40% = 80,000.00 إيراد مع أصل عقد."],
        praise: tones("فرّقت بين أصل العقد والعميل زي المحترفين.", "تمييز صحيح بين أصل العقد والذمم المدينة غير المشروطة.", "Correct: Contract asset for performed-unbilled work."),
      },
      {
        contextId: "ctx_ifrs15_quote",
        titleAr: "عرض سعر واتفاق شفهي",
        scenarioAr: "أرسلت EMG عرض سعر بـ 90,000.00 ووافق العميل شفهيًا، ولم يُوقّع عقد ولا استلم أي شيء. أثر ذلك في الدفاتر؟",
        hintAr: "اسأل: حصل وفاء بأي التزام أداء أو انتقال سيطرة؟",
        options: [
          { id: "A", labelAr: "لا قيد إطلاقًا حتى يوجد عقد ووفاء بالأداء", isCorrect: true },
          { id: "B", labelAr: "إيراد وعميل 90,000.00 من باب الحيطة", isCorrect: false, customNoteAr: "الحيطة مش بتخلق إيراد؛ من غير عقد ووفاء مفيش حدث محاسبي." },
          { id: "C", labelAr: "إيراد مقدم 90,000.00", isCorrect: false, customNoteAr: "الإيراد المقدم بييجي من كاش مقبوض، ومفيش أي كاش هنا." },
          { id: "D", labelAr: "مخصص إيراد محتمل 90,000.00", isCorrect: false, customNoteAr: "مفيش حاجة اسمها مخصص إيراد؛ المخصصات للالتزامات والخسائر المحتملة." },
        ],
        verificationLines: ["لا عقد موقع ولا وفاء بالأداء = لا حدث معترفًا به."],
        praise: tones("تمام، ما خلقتش إيراد من الهوا.", "لا اعتراف دون عقد ووفاء بالتزام الأداء.", "Correct: No entry for a quote or verbal yes."),
      },
    ],
    summary: tones(
      "الإيراد بييجي مع التسليم والسيطرة، قبله الكاش التزام وبعده الإنجاز غير المفوتر أصل عقد.",
      "يعترف IFRS 15 بالإيراد عند الوفاء بالتزامات الأداء وانتقال السيطرة، مع فصل أصول والتزامات العقود عن الذمم والتحصيل.",
      "Control transfer earns revenue. Advances = liability; unbilled progress = contract asset.",
    ),
    relatedCoaCodes: ["4010", "1030", "2020"],
    relatedGlossaryIds: [],
    autoSearchQuery: "IFRS 15 الاعتراف بالإيراد التزام الأداء أصل العقد التزام العقد شرح",
  },

  /* ------------------------------ IFRS 16 ------------------------------ */
  {
    id: "lesson_3_ifrs16_leases",
    level: 4,
    order: 24,
    skillId: "skill_l3_ifrs16_leases",
    skillTitleAr: "عقود الإيجار من منظور المستأجر IFRS 16",
    skillTitleEn: "Leases — Lessee Accounting under IFRS 16",
    titleAr: "عقود الإيجار (IFRS 16): حق الاستخدام والتزام الإيجار",
    titleEn: "Leases (IFRS 16): Right-of-Use Asset & Lease Liability",
    estimatedMinutes: 13,
    prerequisites: ["lesson_3_statements"],
    objectivesAr: [
      "تفرّق بين إيجار يُرسمل (حق استخدام + التزام) ومصروف إيجار بسيط للعقود القصيرة أو منخفضة القيمة.",
      "تحسب التزام الإيجار بالقيمة الحالية وأصل حق الاستخدام عند بدء العقد.",
      "تبني جدول استهلاك مبسّطًا: قسط ثابت للإهلاك وفائدة متناقصة على الالتزام.",
    ],
    objectivesEn: [
      "Separate capitalized leases (ROU asset + liability) from simple rent expense (short-term/low-value).",
      "Measure the lease liability at present value and the ROU asset at commencement.",
      "Build a simple schedule: straight-line depreciation plus declining interest.",
    ],
    intro: tones(
      "زمان الإيجار كان بيعدّي مصروف وخلاص. IFRS 16 بيقولك: لو عقدك طويل وبتسيطر على أصل بعينه، فهو أصل والتزام في ميزانيتك حتى لو مش مالكه قانونًا.",
      "يعالج هذا الدرس محاسبة المستأجر وفق IFRS 16: الاعتراف بأصل حق الاستخدام والتزام الإيجار وقياسهما وجدول استهلاكهما، مع استثناءات العقود القصيرة ومنخفضة القيمة.",
      "IFRS 16 (lessee): Long-term controlled leases go on balance sheet — ROU asset + lease liability. No more simple rent for them.",
    ),
    corePointsAr: [
      "يُرسمل العقد إذا نقل السيطرة على أصل محدد لمدة مقابل مقابل مادي؛ الاستثناء: إيجار ≤ 12 شهرًا أو أصل منخفض القيمة يُترك مصروفًا.",
      "التزام الإيجار عند البدء = القيمة الحالية لدفعات الإيجار المتبقية بمعدل الاقتراض الإضافي للمستأجر عند غياب معدل العقد.",
      "أصل حق الاستخدام يبدأ غالبًا بقيمة الالتزام، ويُهلك على مدة العقد بينما تُحتسب فائدة على رصيد الالتزام فتنخفض الفائدة وتزيد حصة الأصل تدريجيًا.",
      "الإيجار الشهري النقدي الواحد بيتحول في القوائم لمصروفين: إهلاك حق استخدام + فائدة تمويلية، وده بيغيّر EBITDA والأرباح التشغيلية شكليًا.",
    ],
    corePointsEn: [
      "Capitalize when the contract controls an identified asset over time; short-term (<=12m) and low-value stay expensed.",
      "Lease liability starts at present value of remaining payments at the lessee's incremental borrowing rate.",
      "ROU asset starts near the liability amount, depreciated over the term while interest declines on the liability.",
      "One cash rent becomes depreciation + finance interest in the statements, shifting EBITDA presentation.",
    ],
    deskBridge: {
      studiedAr: "رسملة عقود الإيجار وأصل حق الاستخدام والتزام الإيجار وجدول الاستهلاك.",
      inOfficeAr: "مخازن ومقرات وفروع مؤجرة بعقود 3-5 سنين هي أول ما المراجع بيسأل عنه في IFRS 16.",
      documentHintAr: "عقد إيجار بمدة ودفعات واضحة + إثبات معدل الخصم المستخدم + جدول استهلاك معتمد.",
      mistakeToAvoidAr: "الاستمرار في تسجيل كل الإيجارات مصروفًا شهريًا رغم عقود طويلة مسيطرة، فتختفي التزامات حقيقية من الميزانية.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الإيجار الطويل زي شراء عربية بالتقسيط من غير نقل ملكية: العربية تحت إيدك (حق استخدام) وعليك أقساط (التزام).",
        "تعكس الرسملة جوهر السيطرة الاقتصادية على الأصل طوال مدة العقد وإن لم تنتقل الملكية القانونية.",
        "Long lease = car on installments without title: asset in hand, debt on books.",
      ),
      simplerExample: tones(
        "إيجار مخزن 3 سنين × 60,000 سنويًا: مش 60,000 مصروف وخلاص؛ عندك حق استخدام والتزام حوالين 160,000 بالقيمة الحالية.",
        "تُخصم الدفعات المستقبلية لقيمتها الحالية ليُعترف بالالتزام والأصل عند بدء العقد.",
        "3 × 60k lease ≈ 160k PV liability + ROU asset at start.",
      ),
      stepByStep: {
        colleague: ["حدد الأصل والمدة والدفعات الثابتة.", "اختر معدل الخصم (اقتراضك الإضافي).", "احسب القيمة الحالية وسجّل حق الاستخدام والالتزام.", "كل سنة: إهلاك ثابت + فائدة على الرصيد المتبقي."],
        calm_lecturer: ["تحقق من نقل السيطرة على أصل محدد.", "حدد مدة العقد والدفعات ومعدل الخصم.", "قِس الالتزام بالقيمة الحالية والأصل بتكلفته.", "ابنِ جدول إهلاك وفائدة حتى نهاية العقد."],
        direct_pro: ["1. Identified asset + term + payments.", "2. Discount at IBR.", "3. Book ROU & liability at PV.", "4. SL depreciation + interest on balance."],
      },
      impactTable: [
        { label: "عقد 6 شهور قابل للتجديد الشهري", effect: "none", note: "استثناء قصير الأجل: مصروف إيجار عادي" },
        { label: "مخزن 5 سنين بدفعات ثابتة", effect: "up", note: "يُرسمل أصلًا والتزامًا" },
        { label: "سنة أولى من الجدول", effect: "down", note: "الفائدة أعلى أولًا ثم تتناقص" },
      ],
    },
    workedExample: {
      titleAr: "رسملة إيجار مخزن EMG لمدة 3 سنوات",
      scenarioLines: [
        "عقد إيجار مخزن 3 سنوات بدفعة سنوية 60,000.00 جنيه تُدفع نهاية كل سنة.",
        "معدل الاقتراض الإضافي للشركة 10% سنويًا (عامل القيمة الحالية لـ 3 سنوات ≈ 2.4869).",
        "لا توجد تكاليف مباشرة أولية ولا حوافز إيجارية.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "القيمة الحالية والاعتراف", detailAr: "الالتزام = 60,000.00 × 2.4869 ≈ 149,214.00. القيد: مدين أصل حق استخدام 149,214.00 / دائن التزام إيجار 149,214.00.", visualTag: "PV" },
        { stepNumber: 2, titleAr: "سنة أولى: فائدة وإهلاك", detailAr: "فائدة = 149,214.00 × 10% ≈ 14,921.00؛ إهلاك سنوي = 149,214.00 ÷ 3 ≈ 49,738.00. الدفعة 60,000 تخفض الالتزام بعد الفائدة.", visualTag: "Year 1" },
        { stepNumber: 3, titleAr: "رصيد الالتزام بعد أول دفعة", detailAr: "149,214.00 + 14,921.00 − 60,000.00 ≈ 104,135.00، وتتناقص الفائدة في السنتين التاليتين تدريجيًا.", visualTag: "Schedule" },
      ],
      verificationAr: "تحقق: مجموع الدفعات 180,000.00 = أصل مستهلك 149,214.00 + فوائد كلية ≈ 30,786.00 على مدى العقد.",
    },
    fadedExample: {
      promptAr: "عقد إيجار معدّة مكتبية منخفضة القيمة لمدة 4 سنوات بدفعات شهرية صغيرة. ما المعالجة الأبسط المسموحة؟",
      givenSummaryLines: ["الأصل منخفض القيمة (طابعة صغيرة).", "الدفعات منتظمة وصغيرة."],
      missingLabelAr: "اختر المعالجة الصحيحة:",
      options: [
        { id: "A", labelAr: "مصروف إيجار دوري عادي باستثناء منخفض القيمة", isCorrect: true },
        { id: "B", labelAr: "رسملة إلزامية مهما صغرت القيمة", isCorrect: false, customNoteAr: "IFRS 16 بيستثني الأصول منخفضة القيمة أصلًا عشان تكلفة الرسملة ما تفوقش فايدتها." },
        { id: "C", labelAr: "لا يُسجّل شيء لأن الأصل مش ملكنا", isCorrect: false, customNoteAr: "الدفعات التزام تعاقدي وبتتسجل مصروفًا دوريًا في الاستثناء، مش بتختفي." },
      ],
      solutionExplain: tones(
        "الحاجات الصغيرة الرخيصة بتفضل مصروف عادي؛ الرسملة للعقود المؤثرة فعلًا.",
        "يجوز إبقاء عقود الأصول منخفضة القيمة على أساس المصروف الدوري ضمن استثناءات المعيار.",
        "Low-value exemption: keep it as periodic rent expense.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_ifrs16_capitalize",
        titleAr: "قرار الرسملة",
        scenarioAr: "عقد إيجار مقر إداري 4 سنوات بدفعات ثابتة وأصل محدد لا يمكن استبداله عمليًا. المعالجة وفق IFRS 16؟",
        hintAr: "اسأل: في سيطرة على أصل محدد لمدة طويلة ولا مجرد خدمة قصيرة؟",
        options: [
          { id: "A", labelAr: "رسملة حق استخدام والتزام إيجار بالقيمة الحالية", isCorrect: true },
          { id: "B", labelAr: "مصروف إيجار شهري بسيط لأننا مش مالكين", isCorrect: false, customNoteAr: "الملكية القانونية مش شرط؛ السيطرة الاقتصادية الطويلة هي الفيصل في المعيار." },
          { id: "C", labelAr: "أصل ثابت مملوك وإهلاك فقط بلا التزام", isCorrect: false, customNoteAr: "تجاهل الالتزام بيخفي دينًا تعاقديًا حقيقيًا من الميزانية." },
          { id: "D", labelAr: "إيراد مقدم للمؤجر عندنا", isCorrect: false, customNoteAr: "إحنا المستأجر الدافع مش المؤجر القابض." },
        ],
        verificationLines: ["أصل محدد + مدة 4 سنوات + دفعات ثابتة = عقد مؤهل للرسملة."],
        praise: tones("قرار رسملة سليم مبني على السيطرة.", "تطبيق صحيح لمعيار رسملة عقود الإيجار الطويلة.", "Correct: Capitalize ROU + liability."),
      },
      {
        contextId: "ctx_ifrs16_schedule",
        titleAr: "قراءة جدول الاستهلاك",
        scenarioAr: "التزام إيجار أول المدة 100,000.00 بمعدل 10% ودفعة سنوية 30,000.00 نهاية السنة. ما فائدة السنة الأولى ورصيد الالتزام آخرها؟",
        hintAr: "الفائدة على الرصيد الافتتاحي، والدفعة بتتوزع فائدة ثم أصل.",
        options: [
          { id: "A", labelAr: "فائدة 10,000.00 ورصيد آخر المدة 80,000.00", isCorrect: true },
          { id: "B", labelAr: "فائدة 30,000.00 ورصيد 100,000.00", isCorrect: false, customNoteAr: "الدفعة مش كلها فائدة؛ جزء منها بيطفئ أصل الالتزام." },
          { id: "C", labelAr: "فائدة صفر ورصيد 70,000.00", isCorrect: false, customNoteAr: "خصمت الدفعة كلها من الأصل وتجاهلت فائدة السنة على الرصيد." },
          { id: "D", labelAr: "فائدة 10,000.00 ورصيد 90,000.00", isCorrect: false, customNoteAr: "نسيت تخصم الدفعة 30,000 من الرصيد بعد إضافة الفائدة." },
        ],
        verificationLines: ["فائدة = 100,000.00 × 10% = 10,000.00.", "الرصيد = 100,000.00 + 10,000.00 − 30,000.00 = 80,000.00."],
        praise: tones("قرأت الجدول صح: فائدة الأول وبعدين إطفاء.", "حساب سليم لفائدة ورصيد التزام الإيجار.", "Correct schedule reading: interest 10k, balance 80k."),
      },
    ],
    summary: tones(
      "الإيجار الطويل المسيطر أصل والتزام في الميزانية، وكل دفعة بتتفكك فائدة متناقصة وإطفاء أصل.",
      "يرسمل IFRS 16 عقود المستأجر المؤهلة بأصل حق استخدام والتزام بالقيمة الحالية، مع استثناء القصير ومنخفض القيمة.",
      "Control over time = balance sheet. Payment = declining interest + principal.",
    ),
    relatedCoaCodes: ["1050", "2010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "IFRS 16 عقود الإيجار حق الاستخدام التزام الإيجار شرح مبسط",
  },

  /* ------------------------------- FX ------------------------------- */
  {
    id: "lesson_3_fx_differences",
    level: 4,
    order: 25,
    skillId: "skill_l3_fx_differences",
    skillTitleAr: "معالجة فروق أسعار الصرف والاستيراد",
    skillTitleEn: "Foreign Exchange Differences & Imports",
    titleAr: "فروق أسعار الصرف: من فاتورة الاستيراد حتى التسوية",
    titleEn: "FX Differences: From Import Invoice to Settlement",
    estimatedMinutes: 12,
    prerequisites: ["lesson_3_statements"],
    objectivesAr: [
      "تفرّق بين العملة الوظيفية للشركة والعملات الأجنبية في القيود.",
      "تسجّل استيرادًا بفاتورة دولارية بسعر تاريخ العملية وتسوّي الفرق عند الدفع.",
      "تعيد تقييم الأرصدة النقدية بالعملة الأجنبية نهاية الفترة وتثبت فروق التقييم.",
    ],
    objectivesEn: [
      "Separate the functional currency from foreign currencies in entries.",
      "Record a USD import at the transaction-date rate and settle the difference on payment.",
      "Revalue foreign-currency monetary balances at period end and book valuation differences.",
    ],
    intro: tones(
      "اشتريت بالدولار والجنيه اتحرك على ما دفعت: الفرق ده راح فين؟ النهارده هنمشي مع فاتورة استيراد من يوم الشراء ليوم السداد ونهاية الفترة.",
      "يعالج هذا الدرس قياس العمليات بالعملات الأجنبية وفق العملة الوظيفية، وفروق التسوية وفروق إعادة تقييم البنود النقدية في نهاية الفترة.",
      "FX rule: Book at transaction-date rate. Monetary items revalue at closing rate; differences hit P&L.",
    ),
    corePointsAr: [
      "العملة الوظيفية هي عملة البيئة الاقتصادية الأساسية للشركة (لـ EMG الجنيه المصري)؛ أي عملة غيرها أجنبية تُترجم للوظيفية.",
      "العملية الأجنبية تُثبت أولًا بسعر الصرف الفوري يوم العملية، والمخزون/الأصل غير النقدي بيحتفظ بسعره التاريخي ولا يُعاد تقييمه.",
      "عند سداد التزام دولاري بسعر مختلف ينشأ فرق تسوية (ربح أو خسارة فروق عملة) في قائمة الدخل، وكذلك إعادة تقييم البنود النقدية (بنوك وعملاء وموردون بالدولار) بسعر الإقفال.",
      "الفرق المحسوب دفتريًا عند التقييم قد يتحقق نقديًا لاحقًا أو ينعكس، وده فرق جوهري عن ربح تشغيلي فعلي.",
    ],
    corePointsEn: [
      "Functional currency (EGP for EMG) is home; everything else translates into it.",
      "Initial recognition at the transaction-date spot rate; non-monetary items keep historical rates.",
      "Settlement differences and closing-rate revaluation of monetary items go to profit or loss.",
      "Unrealized valuation gains can reverse later — they are not operating cash profits.",
    ],
    deskBridge: {
      studiedAr: "الترجمة الأولية وفروق التسوية وإعادة تقييم البنود النقدية بالعملات الأجنبية.",
      inOfficeAr: "أي مستورد مصري عايش مع سؤال: الدولار كان بكام يوم الفاتورة وبقى بكام يوم الدفع والنهاردة؟",
      documentHintAr: "فاتورة مورد أجنبي + إثبات سعر الصرف الرسمي في تاريخ العملية والتسوية والإقفال.",
      mistakeToAvoidAr: "إعادة تقييم المخزون المستورد نفسه مع كل حركة دولار؛ اللي بيُقيّم هي البنود النقدية لا البضاعة بسعرها التاريخي.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الدولار في دفاترك زي ضيف بسعر دخول مكتوب على التيكت يوم وصوله: لو سعره اتغير وانت بتودّعه عند الباب بتدفع الفرق، أما الهدايا اللي اشتريتها بيه فتفضل بسعر يوم شرائها.",
        "تُقاس البنود النقدية الأجنبية بسعر الإقفال الجاري لقابليتها للتحويل الفوري، بينما تحتفظ البنود غير النقدية بأسعارها التاريخية.",
        "Monetary items float with the closing rate; inventory keeps its historical ticket price.",
      ),
      simplerExample: tones(
        "فاتورة 10,000 دولار بسعر 48 = 480,000 جنيه التزام. دفعت والسعر 50 = دفعت 500,000: خسارة فروق 20,000.",
        "يُحتسب فرق التسوية بين القيمة الدفترية للالتزام ومبلغ السداد الفعلي بالعملة الوظيفية.",
        "Booked 480k, paid 500k → FX loss 20k.",
      ),
      stepByStep: {
        colleague: ["سجّل العملية بسعر يومها واحتفظ بالعملة الأصلية في التحليلي.", "عند السداد قارن الدفتري بالمدفوع والفرق للدخل.", "نهاية الفترة قيّم النقدي الأجنبي بسعر الإقفال.", "ما تلمسش تكلفة المخزون والأصول غير النقدية."],
        calm_lecturer: ["أثبت العملية الأجنبية بسعر تاريخها.", "احسب فرق التسوية عند الدفع الفعلي.", "أعد تقييم البنود النقدية بسعر الإقفال.", "اعرض فروق العملة منفصلة في قائمة الدخل."],
        direct_pro: ["1. Spot rate at transaction date.", "2. Settlement difference to P&L.", "3. Revalue monetary items at closing.", "4. Non-monetary stays historical."],
      },
      impactTable: [
        { label: "دولار ارتفع وعلينا التزام", effect: "down", note: "خسارة فروق عند التسوية/التقييم" },
        { label: "دولار ارتفع وعندنا رصيد بنكي دولاري", effect: "up", note: "ربح تقييم دفتري قد لا يتحقق نقديًا فورًا" },
        { label: "مخزون مستورد في المخزن", effect: "none", note: "يبقى بتكلفته التاريخية" },
      ],
    },
    workedExample: {
      titleAr: "استيراد أجهزة بالدولار في EMG",
      scenarioLines: [
        "استوردت EMG أجهزة بـ 20,000 دولار بسعر صرف يوم الاستلام 48.00 جنيه.",
        "سدّدت نصف الفاتورة لاحقًا والسعر 49.50 جنيه.",
        "في نهاية الفترة السعر 50.00 جنيه والمتبقي لم يُسدد بعد.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "الإثبات الأولي", detailAr: "المخزون والالتزام = 20,000 × 48.00 = 960,000.00 جنيه: مدين مخزون / دائن موردين أجانب.", visualTag: "48.00" },
        { stepNumber: 2, titleAr: "سداد النصف وفرق التسوية", detailAr: "النصف الدفتري 480,000.00 والمدفوع 10,000 × 49.50 = 495,000.00: خسارة فروق تسوية 15,000.00 في قائمة الدخل.", visualTag: "FX Loss" },
        { stepNumber: 3, titleAr: "تقييم المتبقي نهاية الفترة", detailAr: "المتبقي الدفتري 480,000.00 وبسعر الإقفال 500,000.00: خسارة تقييم إضافية 20,000.00، والمخزون يفضل بتكلفته التاريخية.", visualTag: "Closing" },
      ],
      verificationAr: "تحقق: إجمالي أثر الفروق في الدخل = 15,000.00 تسوية + 20,000.00 تقييم = 35,000.00 خسارة، وتكلفة المخزون ثابتة 960,000.00.",
    },
    fadedExample: {
      promptAr: "رصيد بنكي دولاري 5,000 دولار كان مسجلًا بـ 240,000.00 جنيه وسعر الإقفال صعد. ما المعالجة؟",
      givenSummaryLines: ["البنك الدولاري بند نقدي بالعملة الأجنبية.", "سعر الإقفال أعلى من السعر التاريخي."],
      missingLabelAr: "اختر المعالجة الصحيحة نهاية الفترة:",
      options: [
        { id: "A", labelAr: "إعادة تقييم البنك بسعر الإقفال وإثبات الفرق ربح فروق تقييم", isCorrect: true },
        { id: "B", labelAr: "ترك الرصيد تاريخيًا لأن الكاش لم يتحرك", isCorrect: false, customNoteAr: "البنود النقدية الأجنبية بتُقيّم دايمًا بسعر الإقفال حتى لو ما حصلش حركة." },
        { id: "C", labelAr: "تحويل الفرق لرأس المال مباشرة", isCorrect: false, customNoteAr: "فروق تقييم البنود النقدية بتروح لقائمة الدخل مش لحقوق الملكية." },
      ],
      solutionExplain: tones(
        "الكاش الدولاري بيتمسك بسعر النهارده في الميزانية، والفرق بيبان في الدخل حتى لو لسه ما اتصرفش.",
        "تُعاد ترجمة البنود النقدية بالعملات الأجنبية بسعر الإقفال وتُعترف بالفروق في الربح أو الخسارة.",
        "Monetary FX balances revalue at closing rate through P&L.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_fx_settlement",
        titleAr: "فرق تسوية مورد أجنبي",
        scenarioAr: "التزام مورد 8,000 دولار مسجل بـ 384,000.00 جنيه. اتسدد والسعر خلى المدفوع 376,000.00 جنيه. ما الفرق ومعالجته؟",
        hintAr: "قارن الدفتري بالمدفوع فعليًا: دفعت أقل من المسجل.",
        options: [
          { id: "A", labelAr: "ربح فروق عملة 8,000.00 في قائمة الدخل", isCorrect: true },
          { id: "B", labelAr: "خسارة فروق 8,000.00 لأن الدولار اتحرك", isCorrect: false, customNoteAr: "الاتجاه هنا في صالحنا: سددنا أقل من القيمة الدفترية فهو ربح فرق." },
          { id: "C", labelAr: "لا فرق لأن المبلغ الدولاري ثابت", isCorrect: false, customNoteAr: "ثبات الدولار لا يعني ثبات الجنيه؛ الفرق بيتحسب بالعملة الوظيفية." },
          { id: "D", labelAr: "تخفيض تكلفة المخزون 8,000.00", isCorrect: false, customNoteAr: "المخزون غير نقدي وبيفضل تاريخيًا؛ فرق التسوية للدخل." },
        ],
        verificationLines: ["الفرق = 384,000.00 − 376,000.00 = 8,000.00 ربح تسوية."],
        praise: tones("حسبت اتجاه الفرق صح المرة دي.", "فرق تسوية محسوب ومعالج في الاتجاه الصحيح.", "Correct: FX settlement gain 8,000."),
      },
      {
        contextId: "ctx_fx_nonmonetary",
        titleAr: "ما الذي لا يُعاد تقييمه؟",
        scenarioAr: "نهاية الفترة والدولار ارتفع. أي بند من دول يحتفظ بسعره التاريخي ولا يُعاد تقييمه؟",
        hintAr: "اسأل: هل البند ده مبلغ نقدي ثابت مستحق/مستلم ولا أصل عيني اتقاس يوم شرائه؟",
        options: [
          { id: "A", labelAr: "مخزون أجهزة مستوردة في المخزن", isCorrect: true },
          { id: "B", labelAr: "رصيد بنك بالدولار", isCorrect: false, customNoteAr: "البنك بند نقدي وبيتقيّم بسعر الإقفال دايمًا." },
          { id: "C", labelAr: "عملاء بفواتير دولارية", isCorrect: false, customNoteAr: "العملاء الأجانب بنود نقدية وبتتقيّم، والفرق للدخل." },
          { id: "D", labelAr: "موردون أجانب مستحقون", isCorrect: false, customNoteAr: "الالتزام الدولاري نقدي وبيتقيّم بسعر الإقفال." },
        ],
        verificationLines: ["غير النقدي (مخزون/أصول ثابتة) يُقاس تاريخيًا ولا يُعاد تقييمه بسعر الصرف."],
        praise: tones("فرّقت بين النقدي والعيني مظبوط.", "تمييز صحيح بين البنود النقدية وغير النقدية.", "Correct: Inventory stays at historical rate."),
      },
    ],
    summary: tones(
      "سجّل بسعر يوم العملية، سوّي وقيّم النقدي بسعر النهارده، وسيب العيني بتاريخه.",
      "تُترجم العمليات الأجنبية بسعر تاريخها، وتُعاد ترجمة البنود النقدية بسعر الإقفال مع إثبات الفروق في الربح أو الخسارة.",
      "Transaction rate first; monetary at closing; non-monetary frozen.",
    ),
    relatedCoaCodes: ["1020", "1040", "2010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "فروق أسعار الصرف العملة الوظيفية إعادة التقييم الاستيراد محاسبة IAS 21",
  },

  /* --------------------------- IAS 1 / IFRS 18 --------------------------- */
  {
    id: "lesson_3_ias1_presentation",
    level: 4,
    order: 26,
    skillId: "skill_l3_ias1_presentation",
    skillTitleAr: "العرض المالي وفق IAS 1 والاستعداد لـ IFRS 18",
    skillTitleEn: "Financial Presentation under IAS 1 & IFRS 18 Readiness",
    titleAr: "العرض المالي (IAS 1): الأرقام الصح محتاجة عرض صح",
    titleEn: "Presentation (IAS 1): Right Numbers Need Right Display",
    estimatedMinutes: 12,
    prerequisites: ["lesson_3_statements"],
    objectivesAr: [
      "تطبّق متطلبات العرض الأساسية: تبويب متداول/غير متداول، وعدم المقاصة، والمقارنة.",
      "تدرك أثر التجميع المفرط أو التفصيل الزائد على قرار مستخدم القوائم.",
      "تستعد لفكر IFRS 18: مجاميع فرعية محددة وتصنيف تشغيلي/استثماري/تمويلي منضبط.",
    ],
    objectivesEn: [
      "Apply core presentation rules: current/non-current split, no offsetting, comparatives.",
      "See how over-aggregation or clutter changes user decisions even with correct numbers.",
      "Prepare for IFRS 18 thinking: defined subtotals and disciplined operating/invest/finance categories.",
    ],
    intro: tones(
      "ممكن أرقامك تكون صح 100% وقوائمك تضلّل اللي بيقراها: دمج كل حاجة في سطر واحد بيخبي الحقيقة زي ما التفاصيل الزحمة بتخبيها. النهارده هنتعلم فن العرض.",
      "يتناول هذا الدرس متطلبات العرض والإفصاح الأساسية في IAS 1 وأثر قرارات التجميع والتبويب والمقاصة على قابلية المقارنة واتخاذ القرار، تمهيدًا لمتطلبات IFRS 18.",
      "IAS 1: Presentation is a decision tool — classification, aggregation, and offsetting change what users conclude.",
    ),
    corePointsAr: [
      "الأصول والالتزامات تُبوّب متداولة وغير متداولة حسب التحقق/السداد خلال 12 شهرًا ودورة التشغيل، والتصنيف الغلط يشوّه السيولة الظاهرة.",
      "المقاصة ممنوعة أصلًا: لا تُصغّر أصلًا بالتزام أو إيرادًا بمصروف إلا بمعيار يسمح صراحة، لأن الصافي بيخفي حجم النشاط والمخاطر.",
      "التجميع يوازن بين الإيجاز والإفصاح: بنود جوهرية مختلفة الطبيعة تُعرض منفصلة، وغير الجوهرية تُجمّع بلا إخفاء لمعلومة مؤثرة.",
      "فكر IFRS 18 القادم: مجاميع فرعية ملزمة (ربح تشغيلي) وتصنيف الدخل والمصروف لتشغيلي واستثماري وتمويلي، وتجميع/تفكيك أصدق — والاستعداد له يبدأ من نظافة التبويب الحالي.",
    ],
    corePointsEn: [
      "Current vs non-current follows the 12-month/operating-cycle test; wrong splits distort apparent liquidity.",
      "Offsetting is prohibited unless a standard permits it — netting hides activity scale and risk.",
      "Aggregate the immaterial, separate the material and dissimilar — clutter and over-merging both mislead.",
      "IFRS 18 direction: defined subtotals (operating profit) and operating/investing/financing categories.",
    ],
    deskBridge: {
      studiedAr: "تبويب وتصنيف وعرض القوائم المالية ومخاطر المقاصة والتجميع.",
      inOfficeAr: "البنك بيحكم على سيولتك من تبويبك قبل ما يقرأ أرقامك: التزام قرض طويل حطيته متداول هيخوفه بلا سبب حقيقي.",
      documentHintAr: "سياسة عرض وتبويب معتمدة + أرقام مقارنة للفترة السابقة بنفس الأساس.",
      mistakeToAvoidAr: "مقاصة أرصدة عملاء وموردين في رقم صافٍ واحد أو دمج إيرادات أخرى جوه المبيعات الأساسية.",
    },
    explainAnotherWay: {
      analogy: tones(
        "العرض زي ترتيب محل: نفس البضاعة، بس محل مرتب في أقسام واضحة بيبيع ومحل كركبة بيخوّف الزبون ويمشيه.",
        "تؤثر قرارات التجميع والتبويب في إدراك المستخدم للأداء والمخاطر وإن لم يتغير أي مبلغ في الدفاتر.",
        "Same goods, different shop layout — users decide from the display.",
      ),
      simplerExample: tones(
        "دمجت إيراد بيع أصل ثابت جوه مبيعاتك: المبيعات شكلها نمت 20% وهي واقفة، وده تضليل عرض لا خطأ حساب.",
        "يُعرض ربح استبعاد الأصول منفصلًا عن إيراد النشاط الأساسي حتى لا تُقرأ نموًا تشغيليًا زائفًا.",
        "Disposal gain inside sales fakes 20% growth. Present it separately.",
      ),
      stepByStep: {
        colleague: ["صنّف كل بند متداول ولا لأ باختبار 12 شهر.", "افصل الجوهري المختلف الطبيعة.", "ممنوع المقاصة إلا بنص معيار.", "اعرض مقارنة بنفس التبويب وراجع المجاميع الفرعية."],
        calm_lecturer: ["طبّق معيار التبويب الزمني على الأصول والالتزامات.", "قيّم جوهرية البنود وتجانس طبيعتها قبل التجميع.", "تحقق من حظر المقاصة واستثناءاته المعيارية.", "قدّم فترات مقارنة متسقة ومجاميع فرعية واضحة."],
        direct_pro: ["1. Current/non-current test.", "2. Separate material dissimilar items.", "3. No offsetting without permission.", "4. Consistent comparatives + subtotals."],
      },
      impactTable: [
        { label: "قرض طويل اتبوّب متداول", effect: "down", note: "سيولة ظاهرية منهارة وقرار ائتماني غلط" },
        { label: "مقاصة عملاء مع موردين", effect: "down", note: "حجم نشاط ومخاطر مخفيان" },
        { label: "فصل ربح الاستبعاد عن المبيعات", effect: "up", note: "قراءة تشغيلية صادقة" },
      ],
    },
    workedExample: {
      titleAr: "إعادة عرض قائمة مركز مالي مضلّلة",
      scenarioLines: [
        "قرض بنكي 300,000.00 يستحق بعد 3 سنوات ظهر كاملًا ضمن الالتزامات المتداولة.",
        "أرصدة عملاء 180,000.00 وموردين 150,000.00 معروضة برقم صافٍ 30,000.00.",
        "إيراد بيع سيارة مستعملة 90,000.00 مدموج داخل مبيعات البضاعة.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "صحّح تبويب القرض", detailAr: "الجزء المستحق خلال 12 شهرًا فقط متداول؛ باقي الـ 300,000.00 غير متداول، فتتحسن نسبة السيولة الظاهرة فورًا دون تغيير جنيه واحد.", visualTag: "Classify" },
        { stepNumber: 2, titleAr: "افكك المقاصة", detailAr: "اعرض العملاء 180,000.00 أصلًا والموردين 150,000.00 التزامًا منفصلين؛ الصافي المحاسبي ممنوع لأنه بيخفي حجم التعامل والمخاطر.", visualTag: "No Offset" },
        { stepNumber: 3, titleAr: "افصل ربح الاستبعاد", detailAr: "انقل 90,000.00 من المبيعات لبند إيرادات أخرى/ربح استبعاد، فيظهر نمو المبيعات الحقيقي بدل نمو وهمي.", visualTag: "Separate" },
      ],
      verificationAr: "تحقق: لم يتغيّر أي رصيد دفتري؛ اللي اتغيّر هو صدق الصورة أمام البنك والمستثمر وقابلية المقارنة.",
    },
    fadedExample: {
      promptAr: "شركة عندها أصل ضريبي مؤجل 40,000.00 والتزام ضريبي مؤجل 55,000.00 وعرضتهم صافٍ (15,000) التزامًا. تقييمك؟",
      givenSummaryLines: ["البندان من عائلة ضريبية واحدة لكن بطبيعة وتوقيت انعكاس مختلفين.", "العرض الحالي برقم صافٍ وحيد."],
      missingLabelAr: "اختر التقييم الصحيح:",
      options: [
        { id: "A", labelAr: "المقاصة هنا ليست تلقائية؛ تُعرض وفق شروط المعيار وبشفافية كافية عن طبيعة كل بند", isCorrect: true },
        { id: "B", labelAr: "سليم تمامًا لأن الصافي أبسط دائمًا", isCorrect: false, customNoteAr: "البساطة مش مبرر مقاصة؛ فيه شروط قانونية ومحاسبية محددة لأي تصفية عرض." },
        { id: "C", labelAr: "نضيفهم على بعض 95,000 التزام", isCorrect: false, customNoteAr: "جمع أصل والتزام في رقم واحد بيفقد الاتجاه والمعنى تمامًا." },
      ],
      solutionExplain: tones(
        "الصافي السريع مغري بس بيخبي طبيعة كل بند وتوقيته؛ العرض الصح بشروط وشفافية.",
        "لا تُجرى المقاصة إلا عند استيفاء شروط المعيار الصريحة مع إفصاح كافٍ عن مكونات البنود.",
        "Offset only when the standard's criteria are met — disclose components.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_ias1_classify",
        titleAr: "تبويب التزام على دفعات",
        scenarioAr: "قرض 500,000.00 يُسدد بأقساط سنوية 100,000.00 لمدة 5 سنوات. كيف يُعرض في مركز مالي اليوم؟",
        hintAr: "اسأل عن الجزء المستحق خلال الـ 12 شهر الجايين بس.",
        options: [
          { id: "A", labelAr: "100,000.00 متداول و400,000.00 غير متداول", isCorrect: true },
          { id: "B", labelAr: "500,000.00 كله متداول لأن السداد بدأ", isCorrect: false, customNoteAr: "التبويب بيتبع توقيت استحقاق كل جزء مش بداية السداد." },
          { id: "C", labelAr: "500,000.00 كله غير متداول حتى السنة الأخيرة", isCorrect: false, customNoteAr: "قسط السنة الجاية مستحق قريبًا ولازم يظهر متداولًا." },
          { id: "D", labelAr: "يُخفى حتى الاقتراب من السداد", isCorrect: false, customNoteAr: "الالتزام موجود تعاقديًا من اليوم ويُعرض كاملًا بتبويبه الزمني." },
        ],
        verificationLines: ["المتداول = أقساط 12 شهرًا القادمة = 100,000.00؛ والباقي غير متداول."],
        praise: tones("بوّبت القرض على دفعاته صح.", "تبويب زمني سليم للالتزام متعدد السنوات.", "Correct current/non-current split."),
      },
      {
        contextId: "ctx_ias1_aggregation",
        titleAr: "بند واحد يجمع مصروفات مختلفة الطبيعة",
        scenarioAr: "قائمة دخل فيها بند واحد «مصروفات أخرى 450,000.00» يضم رواتب 300,000 وإيجار 120,000 وغرامة ضريبية 30,000. أفضل عرض؟",
        hintAr: "اسأل: هل البنود دي متجانسة وغير جوهرية فعلًا ولا مختلفة ومؤثرة؟",
        options: [
          { id: "A", labelAr: "فصل الرواتب والإيجار والغرامة كبنود واضحة لاختلاف طبيعتها وجوهريتها", isCorrect: true },
          { id: "B", labelAr: "إبقاؤها مجمعة لأن الإجمالي صحيح حسابيًا", isCorrect: false, customNoteAr: "صحة المجموع لا تكفي؛ الغرامة طبيعتها ومخاطرها مختلفة تمامًا عن التشغيل المتكرر." },
          { id: "C", labelAr: "حذف الغرامة من القائمة لتشويهها النتيجة", isCorrect: false, customNoteAr: "الإخفاء أسوأ من التجميع؛ الحل عرض منفصل صادق مش حذف." },
          { id: "D", labelAr: "نقل الكل لإيرادات أخرى سالبة", isCorrect: false, customNoteAr: "خلط المصروفات بالإيرادات مقاصة عرضية مشوّهة للطرفين." },
        ],
        verificationLines: ["بنود جوهرية مختلفة الطبيعة تُعرض منفصلة وإن صحّ مجموعها."],
        praise: tones("فككت التجميع المضلّل من غير ما تحذف حاجة.", "قرار عرض سليم يفصل البنود الجوهرية المختلفة.", "Correct: Disaggregate material dissimilar items."),
      },
    ],
    summary: tones(
      "الأرقام الصح في عرض غلط بتكذب: بوّب صح، وممنوع المقاصة، وافصل الجوهري المختلف.",
      "يحكم IAS 1 التبويب والتجميع والمقاصة والمقارنة، ويتجه IFRS 18 لمجاميع فرعية وفئات عرض أكثر انضباطًا.",
      "Classify by timing, never net without permission, separate what matters.",
    ),
    relatedCoaCodes: ["2010", "3010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "IAS 1 عرض القوائم المالية التبويب متداول غير متداول المقاصة IFRS 18",
  },

  /* ---------------------------- Deferred tax ---------------------------- */
  {
    id: "lesson_3_deferred_tax",
    level: 4,
    order: 27,
    skillId: "skill_l3_deferred_tax",
    skillTitleAr: "الضريبة المؤجلة: أصول والتزامات ضريبية مؤجلة",
    skillTitleEn: "Deferred Tax: DTA & DTL",
    titleAr: "الضريبة المؤجلة: ليه ضريبة القوائم غير ضريبة الإقرار؟",
    titleEn: "Deferred Tax: Why Statement Tax Differs from the Return",
    estimatedMinutes: 13,
    prerequisites: ["lesson_3_statements", "lesson_2_depreciation"],
    objectivesAr: [
      "تفرّق بين مصروف الضريبة في قائمة الدخل والضريبة المستحقة في الإقرار (الحالية).",
      "تحسب الفرق المؤقت من مقارنة القيمة الدفترية بالأساس الضريبي لأصل أو التزام.",
      "تحدد اتجاه الفرق: أصل ضريبي مؤجل أم التزام ضريبي مؤجل، بمثال عددي كامل.",
    ],
    objectivesEn: [
      "Separate income-statement tax expense from current tax payable in the return.",
      "Compute temporary differences from carrying amount vs tax base.",
      "Decide the direction: deferred tax asset or liability, with a full numeric example.",
    ],
    intro: tones(
      "الشركة بتحسب ضريبتين بروحين مختلفتين: محاسبيًا على الربح الدفتري، وضريبيًا على قواعد مصلحة الضرائب. الفرق بينهما مش خطأ: هو الضريبة المؤجلة، وهنحسبها برقم ورقم.",
      "يشرح هذا الدرس نشأة الفروق المؤقتة بين القيمة الدفترية والأساس الضريبي، والاعتراف بأصول والتزامات الضريبة المؤجلة وأثرها على مصروف الضريبة الكلي.",
      "Deferred tax lives in one gap: carrying amount vs tax base. Temporary differences today are tax effects tomorrow.",
    ),
    corePointsAr: [
      "الضريبة الحالية هي المستحقة/القابلة للسداد عن الفترة وفق الإقرار الضريبي وقواعده، وتظهر التزامًا (أو أصلًا عند زيادة مسددة).",
      "الفرق المؤقت = القيمة الدفترية للأصل/الالتزام − أساسه الضريبي؛ وهو فرق هينعكس مستقبلًا لما الأصل يتحقق أو الالتزام يتسدد.",
      "أصل تجاوزت قيمته الدفترية أساسه الضريبي (هتدفع ضريبة أكتر بعدين) = التزام ضريبي مؤجل؛ والتزام تجاوز أساسه قيمته (خصم مستقبلي) أو أصل أقل من أساسه = أصل ضريبي مؤجل بشروط قابلية الاسترداد.",
      "مصروف الضريبة في قائمة الدخل = ضريبة حالية + حركة المؤجلة في الفترة، وعشان كده بيختلف عن شيك الضريبة المدفوع.",
    ],
    corePointsEn: [
      "Current tax is per the tax return rules; deferred tax is the future effect of today's book/tax gaps.",
      "Temporary difference = carrying amount − tax base, reversing when the asset settles or liability is paid.",
      "Asset CA > tax base (or liability CA < base) → deferred tax liability; the reverse → deferred tax asset if recoverable.",
      "Income tax expense = current tax ± deferred tax movement — not the cash cheque written.",
    ],
    deskBridge: {
      studiedAr: "الفروق المؤقتة وأصول والتزامات الضريبة المؤجلة ومصروف الضريبة الكلي.",
      inOfficeAr: "أي شركة بتُهلك ضريبيًا أسرع من دفتريًا أو بتكوّن مخصصات غير معترف بها ضريبيًا فورًا عندها مؤجلة.",
      documentHintAr: "جدول مقارنة أصل بأصل: قيمة دفترية مقابل أساس ضريبي وسعر ضريبة متوقع عند الانعكاس.",
      mistakeToAvoidAr: "اعتبار ضريبة الإقرار هي مصروف الضريبة النهائي، أو تسجيل فرق دائم (منحة غير خاضعة) كمؤجل لا ينعكس أبدًا.",
    },
    explainAnotherWay: {
      analogy: tones(
        "المؤجلة زي فرق توقيت بين عدادين: الدفاتر عدّت دلوقتي والضرائب هتعدّ بعدين (أو العكس) — الفرق هيتقابل في المستقبل.",
        "تنشأ الضريبة المؤجلة من اختلاف توقيت الاعتراف المحاسبي والضريبي لنفس الحدث، وتنعكس عند تحقق الأصل أو سداد الالتزام.",
        "Two clocks, same event: books now, tax later (or reverse). The gap reverses.",
      ),
      simplerExample: tones(
        "مخصص 100,000 الدفاتر خصمته والضرائب لسه: ده خصم مستقبلي لما يتحقق فعليًا = أصل مؤجل 22,500 بسعر 22.5%.",
        "لا يُعترف بالمصروف ضريبيًا إلا عند تحققه، فينشأ أصل ضريبي مؤجل بقيمة الفرق مضروبًا في السعر المتوقع.",
        "100k provision × 22.5% = 22.5k deferred tax asset.",
      ),
      stepByStep: {
        colleague: ["هات القيمة الدفترية للأصل/الالتزام.", "هات أساسه الضريبي بنفس التاريخ.", "اطرح: الفرق المؤقت وإشارة اتجاهه.", "اضرب في سعر الضريبة المتوقع وسجّل أصل/التزام مؤجل."],
        calm_lecturer: ["حدد القيمة الدفترية وفق المعايير.", "حدد الأساس الضريبي وفق قانون الضرائب.", "احسب الفرق المؤقت وصنّفه خاضعًا مستقبلًا أو قابلًا للخصم.", "قِس المؤجلة بسعر الانعكاس المتوقع واعترف بها بشروطها."],
        direct_pro: ["1. Carrying amount.", "2. Tax base.", "3. Temporary difference & direction.", "4. × expected rate → DTA/DTL."],
      },
      impactTable: [
        { label: "إهلاك ضريبي أسرع من الدفتري", effect: "down", note: "التزام مؤجل: ضريبة أقل الآن وأكتر لاحقًا" },
        { label: "مخصص غير معترف به ضريبيًا بعد", effect: "up", note: "أصل مؤجل: خصم مستقبلي عند التحقق" },
        { label: "منحة حكومية معفاة نهائيًا", effect: "none", note: "فرق دائم لا مؤجلة له" },
      ],
    },
    workedExample: {
      titleAr: "حساب مؤجلة EMG بسعر ضريبة 22.5%",
      scenarioLines: [
        "آلة تكلفتها 500,000.00: قيمتها الدفترية الآن 300,000.00 (إهلاك دفتري أبطأ) وأساسها الضريبي 200,000.00 (إهلاك ضريبي أسرع).",
        "مخصص ديون مشكوك فيها 40,000.00 معترف به دفتريًا وغير مقبول ضريبيًا إلا عند الإعدام الفعلي (أساسه الضريبي صفر).",
        "سعر الضريبة المتوقع عند الانعكاس 22.5%.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "فرق الآلة والتزامها المؤجل", detailAr: "الفرق = 300,000.00 − 200,000.00 = 100,000.00 خاضع مستقبلًا ← التزام ضريبي مؤجل = 100,000.00 × 22.5% = 22,500.00.", visualTag: "DTL 22,500" },
        { stepNumber: 2, titleAr: "فرق المخصص وأصله المؤجل", detailAr: "التزام دفتري 40,000.00 وأساس ضريبي 0: فرق قابل للخصم مستقبلًا 40,000.00 ← أصل ضريبي مؤجل = 40,000.00 × 22.5% = 9,000.00 (عند ترجيح أرباح مستقبلية).", visualTag: "DTA 9,000" },
        { stepNumber: 3, titleAr: "الصافي المعروض وأثر الدخل", detailAr: "صافي مركز مؤجل = التزام 22,500.00 − أصل 9,000.00 = التزام صافٍ 13,500.00 بشروط المقاصة والعرض، وحركته تدخل في مصروف ضريبة الفترة.", visualTag: "Net 13,500" },
      ],
      verificationAr: "تحقق: كل فرق مؤقت اتحسب من (دفتري − ضريبي) واتضرب في 22.5%، والاتجاهات: آلة متقدمة دفتريًا = التزام، ومخصص سابق ضريبيًا = أصل.",
    },
    fadedExample: {
      promptAr: "إيراد مقدم مقبوض وخاضع للضريبة فورًا عند القبض، لكنه دفتريًا التزام لم يُعترف بإيراده بعد بقيمة 60,000.00 وسعر الضريبة 22.5%. ما المؤجلة الناشئة؟",
      givenSummaryLines: ["الالتزام الدفتري (إيراد مقدم): 60,000.00.", "الأساس الضريبي للالتزام: صفر لأنه اتحاسب ضريبيًا خلاص."],
      missingLabelAr: "اختر التحليل الصحيح:",
      options: [
        { id: "A", labelAr: "أصل ضريبي مؤجل 13,500.00 لأن الضريبة اتدفعت قبل الاعتراف الدفتري", isCorrect: true },
        { id: "B", labelAr: "التزام ضريبي مؤجل 13,500.00", isCorrect: false, customNoteAr: "الاتجاه بالعكس: الشركة دفعت ضريبة بدري فليها خصم/استرداد مستقبلي مش عليها." },
        { id: "C", labelAr: "لا مؤجلة لأن الكاش اتحرك فعلًا", isCorrect: false, customNoteAr: "حركة الكاش مش الفيصل؛ الفيصل اختلاف توقيت الاعتراف بين الدفاتر والضرائب." },
      ],
      solutionExplain: tones(
        "دفعت الضريبة على دخل لسه ما دخلش دفاترك: ده حق مستقبلي = أصل مؤجل 13,500.",
        "ينشأ أصل ضريبي مؤجل عندما يسبق الاعتراف الضريبي الاعتراف المحاسبي بالدخل.",
        "Taxed before booked → DTA = 60k × 22.5% = 13,500.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_dtax_direction",
        titleAr: "اتجاه الفرق المؤقت",
        scenarioAr: "أصل قيمته الدفترية 250,000.00 وأساسه الضريبي 250,000.00 تمامًا. ما المؤجلة؟",
        hintAr: "المؤجلة بتتولد من الفرق بس؛ لو مفيش فرق مفيش مؤجلة.",
        options: [
          { id: "A", labelAr: "لا توجد ضريبة مؤجلة لانعدام الفرق المؤقت", isCorrect: true },
          { id: "B", labelAr: "أصل مؤجل 56,250.00 احتياطيًا", isCorrect: false, customNoteAr: "مفيش احتياطي من غير فرق؛ المؤجلة حساب دقيق مش تقدير عام." },
          { id: "C", labelAr: "التزام مؤجل 56,250.00", isCorrect: false, customNoteAr: "حسبت على كامل القيمة بدل الفرق اللي هو صفر أصلًا." },
          { id: "D", labelAr: "فرق دائم يُسجل فورًا", isCorrect: false, customNoteAr: "انعدام الفرق يعني لا مؤقت ولا دائم أصلًا في البند ده." },
        ],
        verificationLines: ["الفرق المؤقت = 250,000.00 − 250,000.00 = 0 ← لا مؤجلة."],
        praise: tones("تمام، المؤجلة من الفرق مش من القيمة.", "لا مؤجلة دون فرق مؤقت — قاعدة سليمة.", "Correct: Zero difference, zero deferred tax."),
      },
      {
        contextId: "ctx_dtax_expense",
        titleAr: "مصروف الضريبة الكلي",
        scenarioAr: "ضريبة حالية مستحقة بالإقرار 90,000.00، وزاد صافي الالتزام الضريبي المؤجل خلال السنة بـ 10,000.00. ما مصروف الضريبة في قائمة الدخل؟",
        hintAr: "مصروف القوائم = حالية + حركة المؤجلة في نفس الفترة.",
        options: [
          { id: "A", labelAr: "100,000.00 جنيه", isCorrect: true },
          { id: "B", labelAr: "90,000.00 جنيه", isCorrect: false, customNoteAr: "دي الحالية بس؛ زيادة المؤجلة مصروف إضافي على الفترة حتى لو ما اتدفعش كاش." },
          { id: "C", labelAr: "80,000.00 جنيه", isCorrect: false, customNoteAr: "طرحت حركة المؤجلة بدل إضافتها؛ زيادة الالتزام المؤجل عبء مستقبلي يُحمّل الآن." },
          { id: "D", labelAr: "10,000.00 جنيه", isCorrect: false, customNoteAr: "دي حركة المؤجلة وحدها من غير الضريبة الحالية الأساسية." },
        ],
        verificationLines: ["مصروف الضريبة = 90,000.00 + 10,000.00 = 100,000.00."],
        praise: tones("جمعت الحالية والمؤجلة صح في مصروف الفترة.", "تركيب صحيح لمصروف الضريبة الكلي بالقوائم.", "Correct: Tax expense = current + deferred movement."),
      },
    ],
    summary: tones(
      "ضريبة الإقرار نقدية اليوم، ومصروف القوائم بيضم حركة المؤجلة: الفرق بين الدفتري والضريبي مضروب في السعر.",
      "تنشأ الضريبة المؤجلة من الفروق المؤقتة بين القيمة الدفترية والأساس الضريبي وتُقاس بسعر الانعكاس المتوقع.",
      "Temporary difference × expected rate = DTA or DTL. Expense = current ± deferred.",
    ),
    relatedCoaCodes: ["2030", "1050"],
    relatedGlossaryIds: [],
    autoSearchQuery: "الضريبة المؤجلة أصل التزام ضريبي مؤجل فروق مؤقتة IAS 12 شرح",
  },

  /* ------------------------- IAS 7 + analysis ------------------------- */
  {
    id: "lesson_3_ias7_analysis",
    level: 4,
    order: 28,
    skillId: "skill_l3_ias7_analysis",
    skillTitleAr: "قائمة التدفقات النقدية IAS 7 وتحليل القوائم كقرارات",
    skillTitleEn: "IAS 7 Cash Flows & Statement Analysis as Decisions",
    titleAr: "تقوية IAS 7 وتحليل القوائم: أرقام بتقود قرارات مش نسب صماء",
    titleEn: "IAS 7 & Analysis: Numbers That Drive Decisions, Not Blind Ratios",
    estimatedMinutes: 13,
    prerequisites: ["lesson_3_cashflow_ratios"],
    objectivesAr: [
      "تبني قائمة التدفقات بالطريقة غير المباشرة وتصنّف الأنشطة تشغيلية واستثمارية وتمويلية.",
      "تكشف تحذيرات إنترفيو عملية: ربح عالٍ بلا سيولة، ونقد مرتفع مصدره قرض لا تشغيل.",
      "تقرأ السيولة والربحية ورأس المال العامل كقرارات مرتبطة ببعضها لا كنسب منعزلة.",
    ],
    objectivesEn: [
      "Build the indirect-method cash flow statement with operating/investing/financing classes.",
      "Spot interview traps: high profit with a liquidity crisis, and loan-funded (not operating) cash.",
      "Read liquidity, profitability, and working capital as connected decisions, not isolated ratios.",
    ],
    intro: tones(
      "آخر درس وده اللي بيفرق في الإنترفيو: مش هتحفظ نسب، هتقرأ شركة حية: بتكسب؟ عندها كاش؟ الكاش جاي منين؟ وده معناه قرار إيه؟",
      "يعمّق هذا الدرس إعداد قائمة التدفقات النقدية بالطريقة غير المباشرة وربط تحليل السيولة والربحية ورأس المال العامل بقرارات الإقراض والتشغيل والاستثمار.",
      "Final skill: Read a company alive — profit? cash? source of cash? decision? Ratios are servants, not masters.",
    ),
    corePointsAr: [
      "الطريقة غير المباشرة: صافي الربح + بنود غير نقدية (إهلاك ومخصصات) ± تغيرات رأس المال العامل (عملاء ومخزون وموردون) = تشغيلي.",
      "زيادة العملاء والمخزون بتاكل الكاش التشغيلي حتى مع ربح عالٍ، وزيادة الموردين بتموّله مؤقتًا — ودي أخطر قراءة في أي مقابلة.",
      "نقد آخر المدة المرتفع قد يكون مصدره قرضًا تمويليًا لا تشغيلًا صحيًا؛ مصدر الكاش أهم من رقمه.",
      "السيولة الجارية وحدها خادعة: مخزون راكد بيضخّمها، والأصدق ربطها بدورة التحصيل والمخزون والسداد (رأس المال العامل كمنظومة).",
    ],
    corePointsEn: [
      "Indirect method: Profit + non-cash items ± working-capital changes = operating cash flow.",
      "Rising receivables/inventory eat operating cash despite high profit; rising payables temporarily fund it.",
      "High closing cash may be loan-funded, not operating health — source beats size.",
      "Current ratio alone deceives (dead inventory inflates it); read the collection/inventory/payment cycle together.",
    ],
    deskBridge: {
      studiedAr: "بناء التدفقات النقدية غير المباشرة وتحليل السيولة والربحية ورأس المال العامل كقرارات.",
      inOfficeAr: "سؤال البنك الأول لأي شركة طالبة تمويل: ربحك كام؟ وتشغيلك جاب كاش كام؟ والفرق راح فين؟",
      documentHintAr: "قائمة دخل ومركز مالي مقارن + حركة قروض وتوزيعات + كشف أعمار عملاء ومخزون.",
      mistakeToAvoidAr: "الاحتفال بربح أو رصيد نقدي دون تتبّع مصدره وجودته واستمراريته.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الربح رأي المحاسب المدروس، والكاش حقيقة البنك: الشركة بتموت من نقص الكاش مش من نقص الربح الدفتري.",
        "تقيس قائمة الدخل الأداء الاستحقاقي بينما تثبت قائمة التدفقات القدرة الفعلية على السداد والاستمرار.",
        "Profit is an accrual opinion; cash is a bank fact. Companies die of no cash.",
      ),
      simplerExample: tones(
        "ربح 100,000 والعملاء زادوا 80,000 والمخزون زاد 50,000: التشغيلي ممكن يطلع سالب رغم الربح الست أصفار.",
        "تُخصم زيادات الأصول المتداولة التشغيلية من الربح عند اشتقاق التدفق التشغيلي بالطريقة غير المباشرة.",
        "Profit 100k − AR up 80k − Inv up 50k → operating cash can go negative.",
      ),
      stepByStep: {
        colleague: ["ابدأ بصافي الربح قبل الضريبة حسب المعيار المعروض.", "رجّع غير النقدي: إهلاك ومخصصات وفروق تقييم.", "عدّل بتغيرات العملاء والمخزون والموردين بإشاراتها الصح.", "صنّف الباقي استثماري وتمويلي وطابق حركة النقد الكلية."],
        calm_lecturer: ["انطلق من نتيجة الفترة الاستحقاقية.", "أضف البنود غير النقدية المحملة عليها.", "طبّق تغيرات رأس المال العامل بإشارات الاتجاه.", "اعرض الأنشطة الثلاثة واربطها بصافي حركة النقدية."],
        direct_pro: ["1. Start with profit.", "2. Add back non-cash.", "3. Working-capital deltas with right signs.", "4. Split investing/financing; tie to cash movement."],
      },
      impactTable: [
        { label: "عملاء زادت بقوة", effect: "down", note: "ربح آجل لم يتحول لكاش" },
        { label: "قرض جديد دخل البنك", effect: "up", note: "نقد تمويلي لا يعني تشغيلًا صحيًا" },
        { label: "موردون زادت باعتدال", effect: "up", note: "تمويل تشغيلي مؤقت من الموردين" },
      ],
    },
    workedExample: {
      titleAr: "من ربح EMG إلى تدفقها التشغيلي",
      scenarioLines: [
        "صافي ربح السنة قبل الضريبة: 220,000.00 جنيه، وإهلاك السنة 40,000.00.",
        "العملاء زادوا 90,000.00، والمخزون نقص 20,000.00، والموردون زادوا 30,000.00.",
        "اشترت الشركة معدات بـ 70,000.00 وحصلت على قرض جديد 100,000.00.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "عدّل الربح بغير النقدي", detailAr: "220,000.00 + إهلاك 40,000.00 = 260,000.00 أساس الاشتقاق.", visualTag: "Non-cash" },
        { stepNumber: 2, titleAr: "تغيرات رأس المال العامل", detailAr: "− عملاء 90,000.00 + نقص مخزون 20,000.00 + موردون 30,000.00 = التدفق التشغيلي 220,000.00.", visualTag: "Operating" },
        { stepNumber: 3, titleAr: "استثماري وتمويلي والخلاصة", detailAr: "استثماري (70,000.00) شراء معدات؛ تمويلي +100,000.00 قرض. صافي حركة النقد = 220,000.00 − 70,000.00 + 100,000.00 = 250,000.00 — جزء كبير منه قرض لا تشغيل.", visualTag: "Decision" },
      ],
      verificationAr: "تحقق: تشغيلي 220,000.00 رغم ربح 220,000.00 بالمصادفة الرقمية بعد التعديلات، ونمو النقد الكلي مصدره الأكبر التمويل — قراءة مختلفة تمامًا عن قراءة الربح وحده.",
    },
    fadedExample: {
      promptAr: "شركة ربحها 300,000.00 وتدفقها التشغيلي سالب (50,000.00) وعملاؤها تضاعفوا. ما أول تشخيص مهني؟",
      givenSummaryLines: ["الربح الاستحقاقي موجب وكبير.", "التشغيلي سالب والعملاء نمت بقوة."],
      missingLabelAr: "اختر التشخيص الأقوى:",
      options: [
        { id: "A", labelAr: "نمو مبيعات آجلة يبتلع الكاش: أزمة سيولة محتملة رغم الربح وتحتاج ضبط ائتمان وتحصيل", isCorrect: true },
        { id: "B", labelAr: "الشركة ممتازة لأن الربح هو الحكم النهائي", isCorrect: false, customNoteAr: "ربح بلا كاش بيهدد سداد الالتزامات؛ الحكم على التشغيل من تدفقه لا من قائمة الدخل وحدها." },
        { id: "C", labelAr: "نضيف الربح للتدفق ونعتبره موجبًا", isCorrect: false, customNoteAr: "خلط القائمتين بيلغي فايدة كل واحدة؛ كل قائمة بتجاوب سؤال مختلف." },
      ],
      solutionExplain: tones(
        "الشركة بتكبر على الورق وبتختنق كاش: أولوية فورية لسياسة الائتمان والتحصيل قبل أي توسع جديد.",
        "يشير تباعد الربح والتدفق التشغيلي مع نمو الذمم إلى ضغط رأس مال عامل يستوجب إجراءً ائتمانيًا وتحصيليًا عاجلًا.",
        "Profit up, operating cash down, AR ballooning = liquidity warning first.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_ias7_signs",
        titleAr: "إشارات رأس المال العامل",
        scenarioAr: "صافي ربح 150,000.00، إهلاك 10,000.00، مخزون زاد 45,000.00، موردون نقصوا 15,000.00، عملاء ثابتون. التدفق التشغيلي؟",
        hintAr: "زيادة المخزون خروج كاش ضمني، ونقص الموردين سداد بيقلل الكاش برضه.",
        options: [
          { id: "A", labelAr: "100,000.00 جنيه", isCorrect: true },
          { id: "B", labelAr: "150,000.00 جنيه", isCorrect: false, customNoteAr: "ده الربح قبل تعديلات غير النقدي ورأس المال العامل." },
          { id: "C", labelAr: "220,000.00 جنيه", isCorrect: false, customNoteAr: "عكست إشارات المخزون والموردين؛ زيادات الأصول التشغيلية بتخصم مش بتتضاف." },
          { id: "D", labelAr: "130,000.00 جنيه", isCorrect: false, customNoteAr: "نسيت نقص الموردين 15,000 كمان من التشغيلي." },
        ],
        verificationLines: ["150,000.00 + 10,000.00 − 45,000.00 − 15,000.00 = 100,000.00."],
        praise: tones("إشاراتك مظبوطة، وده قلب الطريقة غير المباشرة.", "تطبيق صحيح لإشارات تغيرات رأس المال العامل.", "Correct indirect-method signs: OCF 100k."),
      },
      {
        contextId: "ctx_ias7_loan_cash",
        titleAr: "قفزة في النقد مع تدفق تشغيلي سالب",
        scenarioAr: "رصيد نقد الشركة قفز من 20,000.00 إلى 320,000.00، وتدفقها التشغيلي سالب (30,000.00)، وأخذت قروضًا جديدة 330,000.00. القراءة المهنية؟",
        hintAr: "اسأل عن مصدر القفزة قبل ما تحتفل برقم الرصيد.",
        options: [
          { id: "A", labelAr: "السيولة الظاهرة تمويلية لا تشغيلية؛ الشركة تستهلك كاش من نشاطها وتعيش على القروض", isCorrect: true },
          { id: "B", labelAr: "وضع ممتاز لأن رصيد النقد هو الأعلى تاريخيًا", isCorrect: false, customNoteAr: "رقم الرصيد من غير مصدره بيضلّل؛ التشغيل نفسه بينزف كاش." },
          { id: "C", labelAr: "نضيف القروض للتدفق التشغيلي لتحسينه", isCorrect: false, customNoteAr: "القروض نشاط تمويلي بتصنيف المعيار وممنوع خلطها بالتشغيلي." },
          { id: "D", labelAr: "نكبّر التوسع فورًا ما دام الكاش متاح", isCorrect: false, customNoteAr: "توسيع نشاط سالب التدفق بقروض بيعمّق الأزمة مش بيحلها." },
        ],
        verificationLines: ["مصدر النقد: تمويلي +330,000 مقابل تشغيلي سالب — جودة السيولة ضعيفة رغم رقمها."],
        praise: tones("قرأت مصدر الكاش قبل رقمه، وده سؤال البنوك الأول.", "تحليل مهني يفرّق بين سيولة ممولة وتشغيل مولّد للنقد.", "Correct: Loan-funded cash is not operating health."),
      },
    ],
    summary: tones(
      "الربح بيقول كسبنا؟ والتدفق بيقول عندنا كاش ومنين؟ والتحليل الصح قرار مبني على التلاتة مع بعض.",
      "تُبنى قائمة التدفقات بالطريقة غير المباشرة من الربح معدلًا بغير النقدي ورأس المال العامل، ويُقرأ الأداء بجودة مصادر النقد لا بأرقام منعزلة.",
      "Profit asks earned? Cash flow asks funded by what? Decide on both.",
    ),
    relatedCoaCodes: ["1020", "1030", "1040"],
    relatedGlossaryIds: [],
    autoSearchQuery: "IAS 7 قائمة التدفقات النقدية الطريقة غير المباشرة تحليل السيولة رأس المال العامل",
  },
];
