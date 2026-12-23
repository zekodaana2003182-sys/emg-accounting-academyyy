/* ==========================================================================
   EMG Accounting Academy — Corporate Track, Section 1 (Partnerships) 05-07
   Capital adjustment, admission/retirement/death of a partner, and
   partnership dissolution & liquidation. One clean comprehensive case
   per unit, original Egyptian content.
   ========================================================================== */

import type { LessonDefinition, ToneCopy } from "../types/lesson";

function tones(colleague: string, calm_lecturer: string, direct_pro: string): ToneCopy {
  return { colleague, calm_lecturer, direct_pro };
}

export const LESSONS_PARTNERSHIP_B: LessonDefinition[] = [
  /* --------------------------- 05 · Capital adjustment --------------------------- */
  {
    id: "lesson_corp_05_capital_adjustment",
    level: 2,
    order: 50,
    skillId: "skill_corp_05_capital_adjustment",
    skillTitleAr: "تعديل رأس مال شركة التضامن وإعادة التقدير",
    skillTitleEn: "Partnership Capital Adjustment & Revaluation",
    titleAr: "تعديل رأس المال: إعادة تقدير وزيادة وتخفيض",
    titleEn: "Capital Adjustment: Revaluation, Increase & Reduction",
    estimatedMinutes: 13,
    prerequisites: ["lesson_corp_04_closing_final"],
    objectivesAr: [
      "ترسم خريطة تعديل رأس المال: إعادة تقدير أصول والتزامات قبل أي تغيير نسب أو مبالغ.",
      "تعالج زيادة رأس المال بمصادرها (نقد جديد، رسملة احتياطيات/أرباح، أصول عينية) وجدول تسويتها بين الشركاء.",
      "تفرّق بين تخفيض رأس مال برد أموال فائضة وتخفيض بامتصاص خسائر متراكمة وأثر كل منهما على الحقوق والسيولة.",
    ],
    objectivesEn: [
      "Map capital adjustment starting with revaluation of assets and liabilities before any ratio or amount change.",
      "Handle capital increases by source (new cash, capitalized reserves/profits, in-kind assets) with a settlement schedule.",
      "Separate capital reduction by cash refund from reduction by absorbing accumulated losses and their equity/liquidity effects.",
    ],
    intro: tones(
      "رأس مال الشركة مش رقم مقدس: بيكبر وبيقل وبيتعدل، بس كل تعديل لازم يبدأ بإعادة تقدير صادقة للأصول والديون عشان محدش يدخل أو ياخد على حساب حد. النهارده خريطة التعديل كاملة.",
      "يتناول هذا الدرس تعديلات رأس مال شركات التضامن بدءًا بإعادة تقدير الأصول والالتزامات، وزيادات رأس المال بمصادرها المختلفة وجداول تسويتها بين الشركاء، وتخفيض رأس المال برد الأموال أو بامتصاص الخسائر المتراكمة.",
      "Capital changes start with honest revaluation — otherwise every increase or cut quietly robs one partner for another.",
    ),
    corePointsAr: [
      "قبل أي تعديل نسب أو دخول أو زيادة/تخفيض: تُعاد تقديرات الأصول (أراضٍ ومخزون ومدينين بمخصصاتها) والالتزامات الخفية، وفرق إعادة التقدير يُوزع بنسب توزيع الربح القديمة قبل التعديل لأنه ثروة/عبء فترة ما قبل التغيير.",
      "زيادة رأس المال ممكن تكون نقدًا جديدًا بيدخل سيولة حقيقية، أو رسملة احتياطيات/أرباح متراكمة (تحويل حقوق قائمة لرأس مال بلا كاش جديد)، أو أصولًا عينية مقيمة — وكل مصدر بيغيّر سيولة الشركة وحقوق الشركاء بشكل مختلف ولازم جدول تسوية يوضح مين دفع إيه وبقى على كام.",
      "تخفيض رأس المال برد الأموال بيخرج كاش فعلي للشركاء عند وجود فائض آمن بعد حماية الدائنين، أما التخفيض بامتصاص خسائر فعملية دفترية بتقفل خسائر متراكمة في رؤوس الأموال بنسبها من غير أي كاش بيتحرك، وهدفه إظهار رأس مال واقعي قابل لتوزيعات مستقبلية.",
      "أي تعديل بيستلزم تعديل عقد وشهر وإثبات أثره على نسب توزيع لاحقة وحقوق عند أي انضمام/انفصال قادم، وإلا بقى مصدر نزاع مؤجل.",
    ],
    corePointsEn: [
      "Before any ratio/amount change, revalue assets (land, stock, receivables with allowances) and hidden liabilities; revaluation differences allocate by the OLD profit ratio as pre-change wealth/burden.",
      "Increases: fresh cash (real liquidity), capitalized reserves/retained profits (equity relabeling, no new cash), or valued in-kind assets — each source changes liquidity and rights differently and needs a settlement schedule.",
      "Reduction by refund pays real cash out only with creditor-safe surplus; reduction by loss absorption is a book write-off of accumulated losses against capitals with zero cash movement.",
      "Every adjustment needs amended/publicized articles and recorded effects on future ratios and admission/retirement bases.",
    ],
    deskBridge: {
      studiedAr: "إعادة التقدير قبل التعديل وزيادات رأس المال بمصادرها وتخفيضه بنوعيه.",
      inOfficeAr: "أي اجتماع شركاء على «نزوّد رأس المال» لازم أول ورقة فيه ميزان إعادة تقدير موقع، مش أرقام حماسية.",
      documentHintAr: "محضر إعادة تقدير بأدلة قيم عادلة + عقد معدل ومشهر + جدول تسوية حصص موقع من كل شريك.",
      mistakeToAvoidAr: "زيادة/تخفيض رؤوس أموال على قيم دفترية قديمة فيها أصول مضخمة أو ديون خفية.",
    },
    explainAnotherWay: {
      analogy: tones(
        "إعادة التقدير زي إعادة وزن الشركاء على ميزان صادق قبل ما تقسم كيكة جديدة: اللي خسر قبل التعديل يخسر بنسبته القديمة، واللي كسب ياخد بنسبته القديمة.",
        "تُعزل آثار فترات ما قبل التعديل بتوزيعها بالنسب السارية وقت نشوئها حتى لا تنتقل بين الشركاء بلا سبب.",
        "Reweigh everyone honestly on the old scale before baking a new cake.",
      ),
      simplerExample: tones(
        "عقار دفتري 100,000 وقيمته 160,000 قبل زيادة رأس مال: الـ 60,000 الزيادة بتتوزع بالنسب القديمة الأول، وبعدين نتكلم في فلوس جديدة.",
        "تُسوى فروق إعادة التقدير السابقة للتعديل وفق نسب الربح السارية قبل إجرائه.",
        "Land uplift 60k goes by old ratio before any new money talks.",
      ),
      stepByStep: {
        colleague: ["اعمل ميزان إعادة تقدير موقع بأدلة.", "وزّع الفرق بالنسب القديمة وحدّث الحقوق.", "حدد مصدر أي زيادة (كاش/رسملة/عيني) وجدول تسويتها.", "نفّذ التخفيض بنوعه الصح (رد كاش أو امتصاص خسائر) وعدّل العقد."],
        calm_lecturer: ["أعد تقدير الأصول والالتزامات قبل التعديل.", "سوِّ فروق التقدير بنسب ما قبل التغيير.", "وثّق مصادر الزيادة وتسويات الحصص النقدية والعينية.", "نفّذ التخفيض بطبيعته النقدية أو الدفترية وحدّث العقد والشهر."],
        direct_pro: ["1. Revalue with evidence first.", "2. Settle differences by old ratio.", "3. Source & settle the increase.", "4. Cut by refund or absorption; amend articles."],
      },
      impactTable: [
        { label: "رسملة احتياطي كزيادة رأس مال", effect: "none", note: "لا كاش جديد: إعادة تسمية حقوق قائمة" },
        { label: "تخفيض برد أموال مع ديون قائمة", effect: "down", note: "سيولة وحماية دائنين على المحك" },
        { label: "تخفيض بامتصاص خسائر متراكمة", effect: "none", note: "تنظيف دفتري بلا جنيه بيتحرك" },
      ],
    },
    workedExample: {
      titleAr: "حالة شاملة: إعادة تقدير ثم زيادة وتخفيض في سنة واحدة",
      scenarioLines: [
        "شريكان (أ:ب = 2:1) رؤوس أموالهما 300,000.00 و150,000.00، واتفقا على تعديلات السنة.",
        "إعادة تقدير: أرض من 120,000.00 إلى 200,000.00 (+80,000)، ومدينون يلزم مخصص إضافي 15,000.00، والتزام ضريبي خفي 5,000.00.",
        "بعده: زيادة رأس مال 90,000.00 نقدًا مناصفة، ثم تخفيض بامتصاص خسارة تصفية نشاط قديم متراكمة 30,000.00 بنسب التوزيع الحالية بعد التعديل (2:1).",
      ],
      steps: [
        { stepNumber: 1, titleAr: "تسويد إعادة التقدير بالنسب القديمة", detailAr: "صافي إعادة التقدير = +80,000.00 − 15,000.00 − 5,000.00 = +60,000.00 بنسبة 2:1: أ +40,000.00 وب +20,000.00. رؤوس جديدة مؤقتة: أ 340,000.00 وب 170,000.00.", visualTag: "Revalue +60,000" },
        { stepNumber: 2, titleAr: "زيادة نقدية مناصفة وجدول التسوية", detailAr: "كل شريك يدفع 45,000.00: أ يبقى 385,000.00 وب يبقى 215,000.00، وإجمالي رأس مال نقدي فعلي زاد 90,000.00 بدخول بنكي موثق (مش رسملة ورقية).", visualTag: "Increase 90,000" },
        { stepNumber: 3, titleAr: "تخفيض بامتصاص خسارة بلا كاش", detailAr: "خسارة نشاط قديم متراكمة 30,000.00 بنسبة 2:1: أ −20,000.00 وب −10,000.00. رؤوس نهائية: أ 365,000.00 وب 205,000.00، ومفيش جنيه خرج من البنك في خطوة التخفيض دي.", visualTag: "Absorb 30,000" },
      ],
      verificationAr: "تحقق: 300+150 ألف بداية + 60 إعادة تقدير + 90 زيادة نقدية − 30 امتصاص = 570,000.00 = أ 365,000 + ب 205,000 بالظبط.",
    },
    fadedExample: {
      promptAr: "شركة قررت «تخفيض رأس مال» ووزعت على الشركاء كاش 100,000.00 رغم وجود دائنين مستحقين 140,000.00 وسيولة حالية 110,000.00. تقييم القرار؟",
      givenSummaryLines: ["التخفيض المقترح نقدي برد أموال للشركاء.", "التزامات خارجية قائمة أكبر من السيولة المتاحة تقريبًا."],
      missingLabelAr: "اختر التقييم المهني الأدق:",
      options: [
        { id: "A", labelAr: "رد الأموال بهذا الحجم يهدد حقوق الدائنين والسيولة ولازم يتوقف/يتقيد بفائض آمن موثق ومتطلبات قانونية", isCorrect: true },
        { id: "B", labelAr: "سليم لأن رأس المال ملك الشركاء يتصرفوا فيه بحرية", isCorrect: false, customNoteAr: "حرية الشركاء في رأس المال مقيدة بحماية الدائنين وبقاء سيولة سداد كافية." },
        { id: "C", labelAr: "نسميه امتصاص خسائر عشان يعدي من غير كاش", isCorrect: false, customNoteAr: "تغيير الاسم لا يغير طبيعة خروج كاش فعلي من الشركة للداخل الشخصي." },
      ],
      solutionExplain: tones(
        "رد الكاش وقت ديون مستحقة وسيولة ضعيفة بيعرّض الشركة والدائنين والشركاء أنفسهم لمسؤولية.",
        "يُقيّد تخفيض رأس المال النقدي بفائض آمن موثق وحماية حقوق الدائنين وإجراءات قانونية معلنة.",
        "Cash-out capital cuts stop at creditor protection and safe liquidity.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_corp05_capitalize_reserve",
        titleAr: "رسملة احتياطي ليست ربحًا جديدًا",
        scenarioAr: "حوّلت شركة احتياطيًا وأرباحًا متراكمة 60,000.00 لرأس مال الشركاء بنسبهم. أثر ذلك على ثروة كل شريك وسيولة الشركة؟",
        hintAr: "اسأل: دخلت فلوس جديدة ولا اتبدل اسم حق موجود أصلًا؟",
        options: [
          { id: "A", labelAr: "لا ثروة جديدة ولا كاش جديد: إعادة تبويب داخل حقوق الملكية بنفس النسب", isCorrect: true },
          { id: "B", labelAr: "ربح جديد 60,000.00 يتوزع مرة تانية كاش", isCorrect: false, customNoteAr: "الرسملة مش بيع ولا نشاط؛ هي قفل حق قائم في رأس مال دائم." },
          { id: "C", labelAr: "زيادة أصول الشركة 60,000.00 فورًا", isCorrect: false, customNoteAr: "مفيش أصل دخل؛ التغيير في تسمية وتركيب الحقوق بس." },
          { id: "D", labelAr: "تخفيض التزامات خارجية تلقائيًا", isCorrect: false, customNoteAr: "الدائنون الخارجيون بره عملية رسملة داخلية تمامًا." },
        ],
        verificationLines: ["الرسملة: حقوق قائمة ← رأس مال، بمجموع حقوق وسيولة ثابتين."],
        praise: tones("فصلت إعادة التسمية عن الثروة الجديدة.", "فهم سليم لرسملة الاحتياطيات والأرباح.", "Correct: Capitalization relabels equity; it creates nothing."),
      },
      {
        contextId: "ctx_corp05_refund_vs_absorb",
        titleAr: "نوعا تخفيض رأس المال",
        scenarioAr: "شركتان خفضتا رأس مالهما 50,000.00: الأولى ردّت نقدًا للشركاء، والتانية أقفلت خسارة متراكمة بنفس الرقم. الفرق الجوهري؟",
        hintAr: "تتبع حركة البنك وحقوق الملكية في كل حالة لوحدها.",
        options: [
          { id: "A", labelAr: "الأولى خرج كاش فعلي وقلّت الأصول والحقوق، والتانية عملية دفترية بلا كاش أظهرت رأس مال واقعيًا", isCorrect: true },
          { id: "B", labelAr: "الاتنين متماثلين تمامًا لأن الرقم واحد", isCorrect: false, customNoteAr: "تساوي الرقم الاسمي بيخفي اختلافًا كاملًا في السيولة والأصول." },
          { id: "C", labelAr: "التانية خرّجت كاش أكتر لأنها خسائر", isCorrect: false, customNoteAr: "امتصاص الخسائر لا يحرّك نقدًا إطلاقًا؛ هو إقفال دفتري في الحقوق." },
          { id: "D", labelAr: "الأولى بلا أثر على الحقوق لأن الكاش من البنك", isCorrect: false, customNoteAr: "رد رأس مال بيقلل أصول وحقوق معًا بنفس المبلغ." },
        ],
        verificationLines: ["رد = أصول ↓ وحقوق ↓ وكاش خارج؛ امتصاص = إعادة ترتيب حقوق فقط."],
        praise: tones("فرّقت بين تخفيض بيحرّك كاش وواحد دفتري.", "تمييز سليم بين ردي وامتصاصي تخفيض رأس المال.", "Correct: Refund moves cash; absorption only cleans the books."),
      },
    ],
    summary: tones(
      "أي تعديل رأس مال بيبدأ بإعادة تقدير بالنسب القديمة، وبيتصنف بمصدر زيادته وطبيعة تخفيضه كاش ولا دفتري.",
      "تُدار تعديلات رأس مال التضامن بإعادة تقدير سابقة عادلة وزيادات موثقة المصدر والتسوية وتخفيضات مفرّقة بين الرد النقدي المقيد بحماية الدائنين وامتصاص الخسائر الدفتري.",
      "Revalue by old ratio first. Increases have sources; cuts are cash or book — never confuse them.",
    ),
    relatedCoaCodes: ["3010", "1020"],
    relatedGlossaryIds: [],
    autoSearchQuery: "تعديل رأس مال شركة التضامن إعادة التقدير زيادة رأس المال تخفيض رأس المال امتصاص الخسائر",
  },

  /* --------------------- 06 · Admission, retirement, death --------------------- */
  {
    id: "lesson_corp_06_admission_retirement",
    level: 2,
    order: 51,
    skillId: "skill_corp_06_admission_retirement",
    skillTitleAr: "انضمام وانفصال ووفاة شريك وتسوية الحقوق",
    skillTitleEn: "Partner Admission, Retirement & Death Settlements",
    titleAr: "انضمام وانفصال ووفاة شريك: الشهرة والتضحية وتسوية الحقوق",
    titleEn: "Admission, Retirement & Death: Goodwill, Sacrifice & Settlements",
    estimatedMinutes: 14,
    prerequisites: ["lesson_corp_05_capital_adjustment"],
    objectivesAr: [
      "تفرّق بين انضمام بمساهمة جديدة للشركة وشراء حصة شخصيًا من شريك قائم وأثر كل منهما.",
      "تعالج الانضمام مع إعادة التقدير والشهرة الضمنية/الصريحة ونسب التضحية والاحتياطي القائم بنسب قديمة.",
      "تسوّي خروج شريك منفصل وحقوق ورثة شريك متوفى: إعادة تقدير وشهرة وأرباح جزئية وقروض وأقساط تسوية.",
    ],
    objectivesEn: [
      "Separate admission by new contribution to the firm from personally buying an existing partner's share.",
      "Handle admission with revaluation, explicit/implicit goodwill, sacrificing ratios, and pre-existing reserves.",
      "Settle a retiring partner and a deceased partner's estate: revaluation, goodwill, partial profits, loans, and installment settlements.",
    ],
    intro: tones(
      "أصعب لحظات شركة الأشخاص هي لحظات تغيير الأشخاص نفسهم: واحد داخل وواحد خارج وواحد اتوفى. النهارده هنعرف كل لحظة بتتحاسب إزاي من غير ما قديم ياكل حق جديد ولا العكس.",
      "يتناول هذا الدرس انضمام الشريك بصوره ومساهمته وإعادة التقدير والشهرة ونسب التضحية والاحتياطيات القائمة، وانفصال الشريك وتسوية مستحقاته نقدًا أو تقسيطًا، ووفاة الشريك وتسوية حقوق ورثته حتى تاريخ الوفاة.",
      "People changes are the hardest partnership moments: protect old rights, price new entry, settle exits and estates fairly.",
    ),
    corePointsAr: [
      "الانضمام بمساهمة جديدة: فلوس/أصول بتدخل الشركة وبتزوّد أصولها ورأس مال الداخل. أما شراء حصة من شريك قائم فصفقة شخصية بينهما غالبًا بره دفاتر الشركة (إلا نقل الحصة وتعليم الحقوق)، ومفيش أصل جديد دخل الكيان.",
      "عند الانضمام: إعادة تقدير أولًا بنسب قديمة، والاحتياطيات والأرباح المتراكمة القائمة حق للقدماء بنسبهم القديمة قبل دخول الجديد. والشهرة بتتقيم: صريحة لو الداخل دفع علاوة شهرة للشركة/للقدماء بحسب الاتفاق، أو ضمنية لو حصته المشتراة أقل من قيمة مساهمته الصافية فالفرق شهرة بيستفيد منها القدماء بنسب تضحيتهم.",
      "نسبة التضحية = نسبة قديمة − نسبة جديدة لكل شريك قديم، وهي أساس توزيع أي علاوة/شهرة قادمة من الداخل عليهم؛ ونسبة الكسب عند خروج شريك هي مرآتها للباقين.",
      "الانفصال/الوفاة: تسوية شاملة بتاريخ الحدث (إعادة تقدير + شهرة بنسب قديمة + أرباح لحد تاريخ الخروج/الوفاة + فوائد وقروض وجاري) وبتتحول لمستحق للمنفصل/الورثة بيُسدد نقدًا أو أقساطًا بفائدة اتفاقية كقرض مستقل، وحساب المنفصل بيُقفل تمامًا من الملكية.",
    ],
    corePointsEn: [
      "Admission by new contribution brings fresh assets into the firm; personally buying an existing partner's share is a private deal outside firm assets (books only transfer the share).",
      "On admission: revalue by old ratio first; existing reserves/retained profits belong to old partners by old ratio. Goodwill is explicit (a premium paid per agreement) or implicit (new partner pays more than his net-asset share), credited to old partners by sacrificing ratio.",
      "Sacrificing ratio = old share − new share per old partner; gaining ratio mirrors it on retirement.",
      "Retirement/death settlement at the event date bundles revaluation, goodwill by old ratio, profit to the event date, interest and loans into one payable — settled in cash or as an interest-bearing installment loan — then the partner's equity accounts close fully (to the estate on death).",
    ],
    deskBridge: {
      studiedAr: "صور الانضمام والشهرة ونسب التضحية وتسويات الانفصال والوفاة.",
      inOfficeAr: "أي دخول أو خروج بلا إعادة تقدير وشهرة مكتوبة بيتحول لنزاع عائلي/قضائي بعد أول سنة ناجحة.",
      documentHintAr: "عقد انضمام/انفصال معدل ومشهر + محضر إعادة تقدير وشهرة + جدول تسوية أقساط موقع من المنفصل/الورثة.",
      mistakeToAvoidAr: "توزيع احتياطي قائم على شريك داخل جديد، أو تسوية منفصل بقيم دفترية قبل إعادة التقدير، أو خلط شراء حصة شخصي بمساهمة للشركة.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الداخل الجديد زي واحد بيشتري مكان في عربية ماشية أصلًا: لازم نعرف العربية تسوى كام النهارده (إعادة تقدير وشهرة) قبل ما نقول مقعده بكام ومين ضحى بجزء من مقعده عشانه.",
        "تحمي إعادة التقدير ونسب التضحية حقوق الشركاء القدماء في الثروة المتراكمة قبل مشاركتها مع شريك داخل لم يصنعها.",
        "Price the moving car today before selling the new seat — and credit who gave up seat space.",
      ),
      simplerExample: tones(
        "شريكان 2:1 وداخل هياخد ربع الشركة: تضحية الأول = حصته القديمة ناقص الجديدة، وعلى قد التضحية دي بتتوزع علاوة دخوله.",
        "تُحسب نسب التضحية بطرح الحصص الجديدة من القديمة لكل شريك قديم على حدة لا بنسبة إجمالية واحدة.",
        "Sacrifice per partner = old share minus new share. Premiums follow sacrifice.",
      ),
      stepByStep: {
        colleague: ["أعد تقدير ووزّع الاحتياطيات بالنسب القديمة الأول.", "حدد صورة الدخول: مساهمة للشركة ولا شراء شخصي.", "قيّم الشهرة صريحة/ضمنية ووزّعها بالتضحية.", "عند خروج/وفاة: سوِّ لحد التاريخ وحوّل المستحق لقرض أقساط موثق."],
        calm_lecturer: ["سوِّ حقوق ما قبل التغيير بإعادة التقدير والاحتياطيات القديمة.", "وثّق طبيعة مقابل الانضمام ومستقبِله القانوني.", "احسب الشهرة ونسب التضحية/الكسب بدقة فردية.", "أقفل حسابات الخارج/المتوفى في مستحق مستقل بجدول سداد معتمد."],
        direct_pro: ["1. Settle the old world by old ratio.", "2. Name the entry: firm money or private deal.", "3. Goodwill by sacrificing ratio.", "4. Exit/death becomes a documented payable."],
      },
      impactTable: [
        { label: "احتياطي قديم اتوزع على داخل جديد", effect: "down", note: "سرقة محاسبية صامتة لحق القدماء" },
        { label: "شراء حصة شخصي اتسجل كأصل جديد للشركة", effect: "up", note: "أصول وحقوق مضخمة بلا تدفق حقيقي للكيان" },
        { label: "تسوية وفاة بأقساط موثقة بفائدة", effect: "none", note: "حق ورثة محفوظ وسيولة شركة محمية" },
      ],
    },
    workedExample: {
      titleAr: "حالة شاملة: انضمام بشهرة ضمنية ثم انفصال لاحق",
      scenarioLines: [
        "شريكان س وص (نسب 3:2)، رؤوس أموالهما بعد إعادة تقدير موقعة 300,000.00 و200,000.00، واحتياطي قائم 50,000.00 لم يُوزع بعد.",
        "انضم ع بدفعه 200,000.00 نقدًا مقابل حصة ربع (1/4) الشركة بعد دخوله، واتفق أن أي شهرة ضمنية للقدماء بنسب تضحيتهم.",
        "المطلوب معالجة الانضمام كاملة، وبعدها بفترة انفصل ص اختياريًا وحقوقه تُسوّى بنفس مبادئ إعادة التقدير والاحتياطي.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "حقوق القدماء قبل الدخول", detailAr: "الاحتياطي 50,000.00 بنسبة 3:2 للقدماء فقط: س +30,000.00 وص +20,000.00. حقوق ما قبل الدخول: س 330,000.00 وص 220,000.00 (إجمالي 550,000.00).", visualTag: "Old Rights 550,000" },
        { stepNumber: 2, titleAr: "الشهرة الضمنية ونسب التضحية", detailAr: "بعد دخول ع بـ 200,000.00: صافي أصول الشركة الضمني لحصة الربع = 200,000.00 تعني قيمة كلية 800,000.00؛ والموجود الفعلي 750,000.00 (550,000 + 200,000) فالشهرة الضمنية = 50,000.00. نسب جديدة: ع 1/4 والباقي 3/4 بنسبة 3:2 (س 9/20 وص 6/20). التضحية: س = 3/5 − 9/20 = 3/20، وص = 2/5 − 6/20 = 2/20 ← نسبة تضحية 3:2. الشهرة للقدماء: س 30,000.00 وص 20,000.00 بجاريهما.", visualTag: "Goodwill 50,000" },
        { stepNumber: 3, titleAr: "انفصال ص لاحقًا وتحويل مستحقه", detailAr: "افترض عند انفصال ص لاحقًا بلغت حقوقه المُسواة (رأس مال + جارٍ + شهرة وتقديرات لاحقة موثقة) 260,000.00، وسُدد له 100,000.00 نقدًا والباقي 160,000.00 قرض انفصال بأقساط سنوية وفائدة اتفاقية 10%: بيخرج من الملكية تمامًا ويبقى دائنًا ممولًا لحد آخر قسط.", visualTag: "Retire 260,000" },
      ],
      verificationAr: "تحقق: الداخل ما لمسش احتياطي القدماء، والشهرة الضمنية اتقاست من قيمة حصته واتوزعت بتضحية فردية (3:2 صدفة رقمية هنا لا قاعدة عامة)، والمنفصل اتحول من شريك لدائن بجدول.",
    },
    fadedExample: {
      promptAr: "شريك جديد دفع 100,000.00 لشريك قائم شخصيًا خارج الشركة مقابل نصف حصته، ولم يدخل الشركة أي نقد جديد. ما الذي يتغير في دفاتر الشركة؟",
      givenSummaryLines: ["المقابل اتدفع بين شخصين خارج حسابات الشركة.", "نسب الحصص بين الشركاء اتغيرت تعاقديًا واتشهرت."],
      missingLabelAr: "اختر أثر الصفقة دفتريًا:",
      options: [
        { id: "A", labelAr: "نقل حصة رأس مال بين الشريكين بنفس قيمتها الدفترية دون أي أصل أو نقد جديد للشركة", isCorrect: true },
        { id: "B", labelAr: "زيادة أصول الشركة 100,000.00 كمساهمة جديدة", isCorrect: false, customNoteAr: "الفلوس ما دخلتش الشركة أصلًا؛ دي تصفية شخصية بين شريكين لا تمويل للكيان." },
        { id: "C", labelAr: "إيراد بيع حصص للشركة 100,000.00", isCorrect: false, customNoteAr: "الشركة مش طرف بائع هنا؛ تكييفها إيراد بيخترع دخل وهمي للكيان." },
      ],
      solutionExplain: tones(
        "الصفقة الشخصية بتنقل ملكية حصة بس؛ دفاتر الشركة بتسجل النقل لا قيمة الصفقة الخاصة.",
        "لا يترتب على شراء الحصة الشخصي أي تدفق أصول للشركة، ويقتصر الأثر الدفتري على إعادة تسمية حقوق الشركاء.",
        "Private share purchase: books transfer the share, firm assets unchanged.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_corp06_reserve_old_partners",
        titleAr: "احتياطي قائم عند الانضمام",
        scenarioAr: "احتياطي عام قائم 90,000.00 قبل انضمام شريك ثالث اليوم بنسب قدماء 2:1، والداخل هيشارك من بكرة. لمَن الاحتياطي؟",
        hintAr: "اسأل: الاحتياطي ده اتكون من أرباح أنهي فترة ومين كان شريك وقتها؟",
        options: [
          { id: "A", labelAr: "للشريكين القدماء فقط بنسبة 2:1 لأنه ثروة ما قبل الدخول", isCorrect: true },
          { id: "B", labelAr: "للثلاثة بالتساوي لأنه بقى مال شركة مشترك", isCorrect: false, customNoteAr: "تساوي لاحق بيهدي الداخل ثروة ما شاركش في صنعها وبيظلم القدماء فورًا." },
          { id: "C", labelAr: "بيتلغي الاحتياطي وبيبدأ الكل من صفر", isCorrect: false, customNoteAr: "إلغاء حق متراكم موثق مش خطوة انضمام؛ الاحتياطي بيُسوّى لأصحابه القدماء." },
          { id: "D", labelAr: "بيفضل معلقًا بلا أصحاب لحد أول توزيع", isCorrect: false, customNoteAr: "التعليق بيخلي نزاعًا مؤجلًا؛ الانضمام لحظة تسوية حقوق قديمة صراحة." },
        ],
        verificationLines: ["احتياطيات ما قبل الانضمام = حق قدماء بنسبهم القديمة حصرًا."],
        praise: tones("حميت ثروة القدماء من التوزيع الغلط.", "إسناد صحيح لاحتياطي ما قبل الانضمام.", "Correct: Pre-admission reserves belong to old partners only."),
      },
      {
        contextId: "ctx_corp06_death_settlement",
        titleAr: "تسوية وفاة شريك للورثة",
        scenarioAr: "توفي شريك في منتصف السنة وحقوقه المُسواة لحد تاريخ الوفاة (بعد تقدير وشهرة وأرباح جزئية) 180,000.00، واتفق على سدادها للورثة على 3 أقساط سنوية متساوية بفائدة اتفاقية. الوصف الصحيح للمبلغ بعد التسوية؟",
        hintAr: "بعد تاريخ الوفاة الشخص بيخرج من الملكية وبيفضل صاحب حق مالي بس.",
        options: [
          { id: "A", labelAr: "مستحق/قرض ورثة مستقل 180,000.00 يُسدد بأقساط وفائدة، وحسابات ملكيته اتقفلت", isCorrect: true },
          { id: "B", labelAr: "بيفضل شريكًا بحصة تصويت للورثة تلقائيًا بنفس النسبة", isCorrect: false, customNoteAr: "الوفاة بتنهي صفة الشريك الشخصية؛ الورثة أصحاب حق مالي مُسوى لا شركاء تلقائيين بلا اتفاق جديد." },
          { id: "C", labelAr: "بيتوزع مبلغه فورًا أرباحًا على الباقين", isCorrect: false, customNoteAr: "حقوق المتوفى محفوظة لورثته بتسوية موثقة مش غنيمة انقسام للباقين." },
          { id: "D", labelAr: "بيتجمد بلا فوائد ولا جدول لحد تصفية الشركة كلها", isCorrect: false, customNoteAr: "التجميد الأبدي بيظلم الورثة وسيولة التخطيط؛ التسوية بأقساط وفائدة اتفاقية هي المسار المهني." },
        ],
        verificationLines: ["بعد الوفاة: ملكية تُقفل ← مستحق ورثة بجدول سداد وفائدة اتفاقية."],
        praise: tones("حوّلت حق الورثة لمستحق موثق بجدول عادل.", "تسوية وفاة سليمة تحفظ الحق والسيولة معًا.", "Correct: Estate becomes a documented installment payable."),
      },
    ],
    summary: tones(
      "أي تغيير أشخاص بيبدأ بتسوية العالم القديم: تقدير واحتياطي للقدماء، وشهرة بتضحية، وخارج/متوفى بيبقى دائن بجدول لا شريك وهمي.",
      "تُدار انضمامات وانفصالات ووفيات شركاء التضامن بإعادة تقدير وشهرة موزعة بنسب التضحية وحقوق ما قبل التغيير محفوظة لأصحابها، مع تحويل مستحقات الخارجين والورثة لالتزامات تسوية موثقة.",
      "Settle the old world first. Goodwill follows sacrifice. Exits become payables, not ghosts.",
    ),
    relatedCoaCodes: ["3010", "1020"],
    relatedGlossaryIds: [],
    autoSearchQuery: "انضمام شريك جديد الشهرة نسبة التضحية انفصال شريك وفاة شريك تسوية الحقوق شركات التضامن",
  },

  /* --------------------------- 07 · Liquidation --------------------------- */
  {
    id: "lesson_corp_07_liquidation",
    level: 3,
    order: 52,
    skillId: "skill_corp_07_liquidation",
    skillTitleAr: "انقضاء وتصفية شركات التضامن وتوزيع ناتجها",
    skillTitleEn: "Partnership Dissolution & Liquidation Distribution",
    titleAr: "انقضاء وتصفية شركات التضامن: من المصفي لآخر جنيه",
    titleEn: "Partnership Liquidation: Realization, Insolvency & Final Distribution",
    estimatedMinutes: 14,
    prerequisites: ["lesson_corp_06_admission_retirement"],
    objectivesAr: [
      "ترسم دور المصفي وخريطة التصفية: جرد وبيع أصول وسداد خارجيين ثم شركاء بحسب ترتيب الحقوق.",
      "تعدّ حساب التصفية/التحقيق وتربط حركة البنك بحقوق الشركاء حتى التوزيع النهائي.",
      "تعالج خسارة تصفية وعجز شريك موسر/معسر وإعسار شريك أو كل الشركاء وحقوق الدائنين، مع تعمّق التصفية التدريجية والدفعات الآمنة.",
    ],
    objectivesEn: [
      "Map the liquidator's sequence: realize assets, pay outside creditors, then partners by right ranking.",
      "Build the realization/liquidation account and tie bank movements to partners' entitlements to the final pound.",
      "Handle liquidation losses, a solvent partner's deficit contribution, insolvency of one or all partners and creditor rights, with piecemeal liquidation and safe payments depth.",
    ],
    intro: tones(
      "نهاية الشركة مش إطفاء نور: أصول بتتباع وديون بتتسدد وشركاء بيتحاسبوا على آخر جنيه، ولو واحد فيهم معسر الحساب بيتلخبط أكتر. النهارده هنصفّي شركة كاملة بترتيب لا يظلم دائن ولا شريك.",
      "يتناول هذا الدرس انقضاء شركات التضامن وإجراءات تصفيتها بتعيين المصفي وحساب التصفية/التحقيق وتوزيع ناتجها النهائي، ومعالجة خسائر التصفية وعجز الشركاء وإعسارهم وحقوق الدائنين، مع تعمّق اختياري في التصفية التدريجية والدفعات الآمنة.",
      "Closing a firm is a ranked waterfall: realize, pay outsiders, settle partners — and insolvency rewrites the last steps.",
    ),
    corePointsAr: [
      "الانقضاء بيحصل بأسباب اتفاقية/قانونية/قضائية (انتهاء مدة/غرض، اتفاق، وفاة/إعسار مؤثر بحسب العقد والقانون، حكم)، وبتدخل الشركة دور تصفية بشخصية مقيدة لغرض التصفية بس وبتعيين مصفٍّ مسؤول عن الجرد والتحصيل والبيع والسداد والتوزيع الموثق.",
      "حساب التصفية (التحقيق) بيجمع بيع الأصول وتسوية الالتزامات ومصروفات التصفية ويطلع ربح/خسارة تصفية بتتوزع بنسب توزيع الأرباح على الشركاء قبل التوزيع النقدي النهائي، وحركة البنك لازم تطابق كل خطوة (متحصلات بيع، سداد دائنين، دفعات شركاء).",
      "ترتيب الحقوق الصارم: مصروفات تصفية ودائنون خارجيون أولًا، ثم قروض الشركاء، ثم رؤوس أموال وحسابات جارية الشركاء بحقوقهم المعدلة بخسارة/ربح التصفية؛ وأي شريك رصيده مدين (عجز) لازم يورّد عجزه نقدًا لو موسر، ولو معسر بيتحمل الشركاء الموسرون حصته بنسب رؤوس أموالهم الثابتة غالبًا (قاعدة توزيع عجز المعسر الشهيرة تعليميًا) مع بقاء رجوعهم عليه قانونًا.",
      "(تعمّق اختياري) التصفية التدريجية عند بيع الأصول على دفعات: لا يُوزع نقد إلا بدفعات آمنة بعد حجز احتياطي للالتزامات ومصروفات متبقية وافتراض أسوأ سيناريو لباقي الأصول، وأولوية عملية لحماية الشريك الأقل تغطية/الأكثر عرضة لاسترجاع ما قبضه.",
    ],
    corePointsEn: [
      "Dissolution arises by term/object completion, agreement, legally effective death/insolvency events, or court order; the firm enters liquidation with purpose-limited personality under a liquidator who inventories, collects, sells, pays, and distributes on record.",
      "The realization account aggregates asset sales, liability settlements, and liquidation expenses into a liquidation profit/loss shared by profit ratio before cash distribution; bank movements must mirror every step.",
      "Strict waterfall: liquidation expenses and outside creditors, then partners' loans, then partner capitals/currents as adjusted by liquidation result. A debit-balance (deficit) partner contributes cash if solvent; if insolvent, solvent partners absorb his deficiency broadly by fixed-capital ratio (the classic Garner v Murray teaching rule) with legal recourse preserved.",
      "(Optional depth) Piecemeal liquidation distributes only safe payments: retain reserves for remaining liabilities/expenses and worst-case realization of unsold assets, prioritizing protection of the most exposed partner against clawback.",
    ],
    deskBridge: {
      studiedAr: "انقضاء التضامن وحساب التصفية وترتيب الحقوق وعجز وإعسار الشركاء والتصفية التدريجية.",
      inOfficeAr: "المصفي الشاطر بيخاف من آخر دفعة أكتر من أول دفعة: أي توزيع بدري غلط بيترجع من جيوب الشركاء شخصيًا.",
      documentHintAr: "قرار انقضاء وتعيين مصفٍّ + محاضر بيع أصول ومزادات/فواتير + كشوف سداد دائنين وجداول دفعات آمنة موقعة.",
      mistakeToAvoidAr: "توزيع متحصلات بيع أول أصل على الشركاء قبل حسم كل الالتزامات ومصروفات التصفية المتبقية.",
    },
    explainAnotherWay: {
      analogy: tones(
        "التصفية زي تقسيم تركة على مراحل: بنبيع العزال وندفع ديون بره الأول، وبعدين نشوف كل وارث (شريك) حسابه موجب ولا عليه يورّد، والمعسر فيهم بيتحمله الموسرين مؤقتًا بنسبة رؤوس أموالهم.",
        "يحكم توزيع ناتج التصفية ترتيب استحقاق صارم وقواعد تحميل عجز الشريك المعسر على الشركاء الموسرين مع بقاء الرجوع القانوني عليه.",
        "Liquidation is an estate waterfall: outsiders first, deficit partners pay or get carried pro-rata.",
      ),
      simplerExample: tones(
        "خسارة تصفية 30,000 بنسب 2:1 بقت عجز عند شريك معسر 10,000 بعد ما صفّر حسابه: الموسرون بيتحملوها بنسب رؤوس أموالهم الثابتة مش بنسب الربح.",
        "يُوزع عجز الشريك المعسر على الشركاء الموسرين بنسبة رؤوس الأموال الثابتة وفق القاعدة التعليمية الشهيرة مع حفظ الرجوع عليه.",
        "Insolvent deficit shifts to solvent partners by fixed-capital ratio, with recourse kept.",
      ),
      stepByStep: {
        colleague: ["وثّق سبب الانقضاء وعيّن المصفي وصلاحياته.", "اجرّد وقيّم وبِع الأصول وسدّد الخارجيين بترتيبهم.", "اقفل حساب التصفية ووزّع نتيجته بنسب الربح.", "سوِّ عجز المدينين نقدًا/بقاعدة الإعسار ووزّع الأخير بالبنك."],
        calm_lecturer: ["أثبت واقعة الانقضاء وتعيين المصفي نظاميًا.", "نفّذ التحقيق والسداد الخارجي بمستندات متسلسلة.", "حدد نتيجة التصفية وعدّل حقوق الشركاء بها.", "عالج العجز والإعسار بقواعدهما ثم وزّع المتحصل النهائي وطابقه بالبنك."],
        direct_pro: ["1. Dissolve & appoint liquidator.", "2. Realize + pay outsiders in rank.", "3. Liquidation result by profit ratio.", "4. Deficits/insolvency rules, final bank tie-out."],
      },
      impactTable: [
        { label: "توزيع بدري قبل اكتمال البيع", effect: "down", note: "استرجاع دفعات من شركاء عند ظهور عجز لاحق" },
        { label: "شريك مدين موسر رفض التوريد", effect: "down", note: "بيعين التصفية وبيعرضه لمسؤولية شخصية مباشرة" },
        { label: "دفعات آمنة باحتياطي محسوب", effect: "up", note: "سيولة بتتوزع بدري من غير مخاطرة رجوع" },
      ],
    },
    workedExample: {
      titleAr: "حالة شاملة: تصفية كاملة بعجز شريك معسر",
      scenarioLines: [
        "شركة شريكين أ وب (ربح 2:1)، رؤوس أموال أخيرة قبل التصفية: أ 120,000.00 وب 60,000.00، وقرض شريك أ للشركة 20,000.00، ودائنون خارجيون 50,000.00.",
        "بيعت كل الأصول بمتحصلات 210,000.00 بينما صافي قيمتها الدفترية بعد التسويات 190,000.00، ومصروفات تصفية 5,000.00 نقدًا، ولا أصول متبقية.",
        "بعد سداد الخارجيين وقرض الشريك، اتضح أن حساب ب النهائي مدين (عجز) وهو معسر تمامًا لا يملك أي سداد.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "نتيجة حساب التصفية", detailAr: "ربح تحقيق = متحصلات 210,000.00 − دفتري 190,000.00 − مصروفات تصفية 5,000.00 = 15,000.00 بنسبة 2:1: أ +10,000.00 وب +5,000.00. حقوق قبل النقد: أ 130,000.00 وب 65,000.00 بالإضافة لقرض أ 20,000.00 مستقل.", visualTag: "Realization +15,000" },
        { stepNumber: 2, titleAr: "شلال السداد بالبنك", detailAr: "متاح نقدي من البيع 210,000.00: بنسدد مصروفات 5,000.00 (داخلة في النتيجة ومدفوعة)، ودائنين خارجيين 50,000.00، وقرض شريك أ 20,000.00، وبيفضل 135,000.00 لحقوق رؤوس الأموال المعدلة نظريًا (130,000 + 65,000 = 195,000.00) — فيه فجوة لازم تتفسر من أرصدة نقدية افتتاحية/أصول أخرى بالحالة الفعلية، وبفرض وجود رصيد بنكي افتتاحي 60,000.00 بيكتمل المتاح 195,000.00 بالظبط.", visualTag: "Waterfall" },
        { stepNumber: 3, titleAr: "عجز ب المعسر وقاعدة التحميل", detailAr: "بفرض بعد كل التسويات ظهر رصيد ب مدينًا بعجز 12,000.00 (من سحوبات وتسويات لاحقة موثقة) وهو معسر: بيتحمله أ الموسر باعتباره الشريك الموسر الوحيد هنا فعليًا (بنسبة رأس ماله الثابت 100% عمليًا في ثنائية موسر واحد)، مع بقاء حق رجوع أ على ب قانونًا لو أيسر لاحقًا، وبيُخفّض ما يقبضه أ النهائي بنفس 12,000.00.", visualTag: "Insolvency Rule" },
      ],
      verificationAr: "تحقق: الترتيب اتحترم (خارجيون ← قرض شريك ← رؤوس أموال)، ونتيجة التصفية اتوزعت 2:1 قبل النقد، وعجز المعسر اتحمّل بقاعدة رأس المال الثابت لا بنسبة الربح.",
    },
    fadedExample: {
      promptAr: "في تصفية تدريجية اتباعت أول مجموعة أصول بـ 80,000.00 ولسه أصول غير مباعة قيمتها الدفترية 100,000.00 والتزامات خارجية متبقية 30,000.00. ما الدفعة الآمنة القصوى دلوقتي كمبدأ؟",
      givenSummaryLines: ["لسه التزامات ومصروفات تصفية متوقعة لم تُحسم.", "قيمة باقي الأصول عند البيع الفعلي غير مؤكدة."],
      missingLabelAr: "اختر مبدأ الدفعة الآمنة الصحيح:",
      options: [
        { id: "A", labelAr: "نحتجز 30,000.00 للالتزامات + احتياطي مصروفات/خسارة بيع باقي الأصول بأسوأ افتراض، والفائض بس يتوزع", isCorrect: true },
        { id: "B", labelAr: "نوزع الـ 80,000.00 كلها بنسب الربح فورًا لأنها اتباعت خلاص", isCorrect: false, customNoteAr: "توزيع كامل بدري ممكن يترجع من الشركاء لو باقي الأصول خسرت أو الالتزامات ظهرت أكبر." },
        { id: "C", labelAr: "نوزع على قد رؤوس الأموال بس ونتجاهل ترتيب الدائنين مؤقتًا", isCorrect: false, customNoteAr: "حقوق الدائنين الخارجيين سابقة دايمًا على أي توزيع شركاء ولو تدريجي." },
      ],
      solutionExplain: tones(
        "الدفعة الآمنة بتتحسب كأن باقي الأصول هتجيب أسوأ حاجة: اللي يفضل بعد الاحتياطي الصارم بس هو اللي يخرج.",
        "تُبنى الدفعات الآمنة في التصفية التدريجية على احتياطيات كافية للالتزامات والمصروفات وخسائر التحقيق المحتملة قبل أي توزيع.",
        "Safe payment = cash left after worst-case reserves. Nothing more moves.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_corp07_waterfall_order",
        titleAr: "ترتيب حقوق التصفية الصارم",
        scenarioAr: "متحصلات تصفية متاحة وتوجد: مصروفات تصفية مستحقة، دائنون خارجيون، قرض شريك موثق، وأرصدة رؤوس أموال موجبة. ما ترتيب السداد الصحيح؟",
        hintAr: "برّه قبل جوّه، والدين قبل الملكية، في كل مرحلة.",
        options: [
          { id: "A", labelAr: "مصروفات التصفية والخارجيون، ثم قروض الشركاء، ثم رؤوس الأموال والجاري بحقوقهم المعدلة", isCorrect: true },
          { id: "B", labelAr: "رؤوس الأموال أولًا لأنهم أصحاب الشركة، وبعدهم أي دائنين", isCorrect: false, customNoteAr: "الملكية آخر الحقوق دايمًا في التصفية؛ تقديمها على الدائنين باطل الخطر والترتيب." },
          { id: "C", labelAr: "الكل بنسب متساوية في دفعة واحدة للتبسيط", isCorrect: false, customNoteAr: "التساوي الشكلي بيهدم أولويات قانونية ومحاسبية صارمة بين فئات الحقوق." },
          { id: "D", labelAr: "قروض الشركاء قبل الدائنين الخارجيين لأنهم من جوه الشركة", isCorrect: false, customNoteAr: "قرب الشريك لا يقدّمه على دائن خارجي؛ ترتيبه بعد الخارجيين دايمًا." },
        ],
        verificationLines: ["الشلال: مصروفات/خارجيون ← قروض شركاء ← حقوق ملكية معدلة."],
        praise: tones("رتّبت الشلال من بره لجوه صح.", "ترتيب حقوق تصفية سليم قانونًا ومحاسبيًا.", "Correct liquidation waterfall ranking."),
      },
      {
        contextId: "ctx_corp07_insolvency_absorb",
        titleAr: "تحميل عجز شريك معسر",
        scenarioAr: "بعد إقفال حساب التصفية ظهر شريك برصيد عجز نهائي 20,000.00 وهو معسر، وباقي شريكان موسرين رؤوس أموالهما الثابتة 150,000.00 و50,000.00. كيف يُتحمّل العجز تعليميًا؟",
        hintAr: "اسأل عن نسبة التحميل عند الإعسار تحديدًا: ربح ولا رأس مال ثابت؟",
        options: [
          { id: "A", labelAr: "على الموسرين بنسبة رؤوس أموالهما الثابتة 3:1 (15,000.00 و5,000.00) مع بقاء رجوعهم على المعسر", isCorrect: true },
          { id: "B", labelAr: "بنسب توزيع الأرباح أيًا كانت لأن الخسارة ربحية", isCorrect: false, customNoteAr: "عجز الإعسار النهائي له قاعدة تحميل خاصة برؤوس الأموال الثابتة لا بنسب الربح التشغيلية." },
          { id: "C", labelAr: "بيتحمله الدائنون الخارجيون لأن الشريك معسر", isCorrect: false, customNoteAr: "الدائنون الخارجيون اتسددوا/محميون بترتيبهم الأعلى؛ العجز الداخلي بين الشركاء أنفسهم." },
          { id: "D", labelAr: "بيتلغي العجز محاسبيًا وخلاص", isCorrect: false, customNoteAr: "الإلغاء الوهمي بيكسر توازن التصفية؛ العجز بيتحوّل لعبء موسرين أو مطالبة قائمة." },
        ],
        verificationLines: ["عجز معسر 20,000.00 × نسب رأس مال ثابت 150:50 = 15,000.00 و5,000.00."],
        praise: tones("طبّقت قاعدة تحميل عجز المعسر بنسب رأس المال الثابت.", "معالجة إعسار شريك سليمة مع حفظ الرجوع.", "Correct: Solvent partners absorb by fixed-capital ratio."),
      },
    ],
    summary: tones(
      "التصفية ترتيب قبل ما تكون حساب: بره الأول وبعدين قروض الشركاء وبعدين الملكية، والمعسر بيتحمله الموسرون بقاعدة رأس المال.",
      "تُدار تصفية شركات التضامن بمصفٍّ وحساب تحقيق موثق وشلال حقوق صارم ومعالجة خاصة لعجز وإعسار الشركاء ودفعات آمنة عند التدرج في البيع.",
      "Realize, rank, settle deficits by insolvency rules, then tie the last pound to the bank.",
    ),
    relatedCoaCodes: ["3010", "1020", "2010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "تصفية شركات التضامن حساب التصفية إعسار الشريك التصفية التدريجية الدفعات الآمنة جارنر ضد موراي",
  },
];
