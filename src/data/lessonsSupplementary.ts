/* ==========================================================================
   EMG Accounting Academy — Supplementary financial lessons (Part 1)
   Financing operations, applied trading-company statements (COGS), and
   accounting errors & correction. Full original Egyptian content on
   EMG Trading with numbered examples and two solo mastery tasks each.
   ========================================================================== */

import type { LessonDefinition, ToneCopy } from "../types/lesson";

function tones(colleague: string, calm_lecturer: string, direct_pro: string): ToneCopy {
  return { colleague, calm_lecturer, direct_pro };
}

export const LESSONS_SUPPLEMENTARY: LessonDefinition[] = [
  /* ------------------------- Financing operations ------------------------ */
  {
    id: "lesson_2_financing_ops",
    level: 2,
    order: 7,
    skillId: "skill_l2_financing_ops",
    skillTitleAr: "العمليات التمويلية: رأس المال والمسحوبات والقروض",
    skillTitleEn: "Financing Operations: Capital, Drawings & Loans",
    titleAr: "العمليات التمويلية: رأس المال والمسحوبات والقروض",
    titleEn: "Financing Operations: Capital, Drawings & Loans",
    estimatedMinutes: 12,
    prerequisites: ["lesson_1_equation"],
    objectivesAr: [
      "تسجّل تأسيس رأس المال نقديًا وعينيًا ومع وجود التزامات على الأصل المقدَّم.",
      "تفرّق بين المسحوبات الشخصية (تخفيض حقوق) والمصروف التشغيلي.",
      "تفصل أصل القرض عن فائدة التمويل، وتصنّف القروض قصيرة وطويلة الأجل.",
    ],
    objectivesEn: [
      "Record capital contributed in cash, in kind, and with liabilities attached.",
      "Separate owner drawings (equity reduction) from operating expenses.",
      "Split loan principal from finance cost and classify short vs long term.",
    ],
    intro: tones(
      "قبل ما الشركة تشتغل لازم تتموّل: مالك حط فلوس أو أصول، ويمكن قرض بنك. النهارده هنفصل بين فلوس المالك وفلوس الغير، ونعرف ليه سحب المالك الشخصي مش مصروف شركة.",
      "يتناول هذا الدرس عمليات التمويل الأولى للمنشأة: تكوين رأس المال بصوره، ومعالجة المسحوبات الشخصية، والتمييز بين أصل القرض وتكلفة التمويل وتبويبهما زمنيًا.",
      "Financing first: Owner capital (cash/in-kind) increases Equity. Drawings reduce Equity, never expense. Loan principal is a liability; interest is finance cost.",
    ),
    corePointsAr: [
      "رأس المال النقدي: مدين الخزينة/البنك ودائن رأس المال (3010) بقيمة ما دخل فعليًا للشركة.",
      "رأس المال العيني: أصل مقدَّم (سيارة/معدات) يُقيَّم بقيمة عادلة متفق عليها ويُقيد مدين الأصل ودائن رأس المال، ولو عليه التزام مرتبط يُثبت الالتزام طرفًا دائنًا منفصلًا ويُحمّل رأس المال بالصافي فقط.",
      "المسحوبات الشخصية للمالك تخفض حقوق الملكية (حساب مسحوبات يُقفل في رأس المال) ولا تُعد مصروفًا تشغيليًا أبدًا، لأنها ليست ثمن منفعة للنشاط.",
      "القرض: أصله التزام لا إيراد؛ والفائدة وحدها تكلفة تمويل تُستحق زمنيًا. الجزء المستحق خلال 12 شهرًا قصير الأجل، وما زاد طويل الأجل.",
    ],
    corePointsEn: [
      "Cash capital: Dr Cash/Bank, Cr Capital (3010).",
      "In-kind capital is recorded at agreed fair value; any attached liability is credited separately and equity takes the net.",
      "Owner drawings reduce equity and are never an operating expense.",
      "Loan principal is a liability, not income; only interest is finance cost, split current (<=12m) vs non-current.",
    ],
    deskBridge: {
      studiedAr: "رأس المال النقدي والعيني والمسحوبات الشخصية والقروض والفوائد.",
      inOfficeAr: "أول سؤال في أي شركة جديدة: الفلوس دي بتاعة مين؟ مالك ولا بنك ولا مورد؟ لأن مصدر التمويل بيحدد القيد والحقوق والالتزامات.",
      documentHintAr: "عقد تأسيس/إيداع بنكي + محضر تقييم أصل عيني + عقد قرض وجدول سداد.",
      mistakeToAvoidAr: "تسجيل مسحوبات المالك الشخصية مصروفًا إداريًا لتخفيض الربح، أو تسجيل أصل القرض إيرادًا.",
    },
    explainAnotherWay: {
      analogy: tones(
        "رأس المال زي ما تحط بذرة من جيبك في مشروعك، والقرض زي سلفة من صاحبك لازم ترجع، والمسحوبات إنك تاخد من حصاد المشروع لنفسك مش تشتري بيه للمشروع.",
        "رأس المال تمويل ذاتي دائم نسبيًا، والقرض تمويل خارجي مؤقت بفائدة، والمسحوبات توزيع مبكر لحق المالك وليست تكلفة نشاط.",
        "Capital = owner's seed. Loan = repayable debt. Drawings = owner taking his share early.",
      ),
      simplerExample: tones(
        "مالك حط 300,000.00 كاش وسيارة بـ 120,000.00: رأس المال 420,000.00. سحب 5,000.00 لنفسه: الحقوق نقصت 5,000 والربح ما اتمسش.",
        "يُجمع النقدي والعيني المقيّم في رأس المال، وتُخصم المسحوبات من الحقوق مباشرة دون المرور بقائمة الدخل.",
        "Capital 300k cash + 120k car = 420k. Drawings 5k hit Equity only.",
      ),
      stepByStep: {
        colleague: ["حدد مصدر التمويل: مالك ولا غير؟", "قيّم العيني بقيمة متفق عليها موثقة.", "سجّل الأصل مدينًا ومصدره دائنًا (رأس مال أو قرض).", "أي سحب شخصي للمالك على المسحوبات مش المصروفات."],
        calm_lecturer: ["صنّف مصدر التمويل ملكية أم التزامًا.", "وثّق تقييم الأصول العينية بمحضر.", "أثبت القيد المتوازن لكل مصدر.", "افصل الفائدة المستحقة عن أصل القرض دوريًا."],
        direct_pro: ["1. Identify source: equity or liability.", "2. Value in-kind at agreed fair value.", "3. Dr Asset / Cr Capital or Loan.", "4. Drawings to Equity, never P&L."],
      },
      impactTable: [
        { label: "إيداع رأس مال نقدي", effect: "up", note: "أصول وحقوق ملكية يزيدا معًا" },
        { label: "مسحوبات شخصية", effect: "down", note: "حقوق تنقص والربح لا يتأثر" },
        { label: "استلام قرض بنكي", effect: "up", note: "كاش والتزام يزيدا؛ ليس إيرادًا" },
      ],
    },
    workedExample: {
      titleAr: "تأسيس EMG Trading بخليط تمويلي",
      scenarioLines: [
        "أودع المالك 400,000.00 جنيه نقدًا في بنك الشركة.",
        "قدّم سيارة توزيع قيمتها المتفق عليها 150,000.00 جنيه وعليها قسط بنكي متبقٍّ 50,000.00 التزمت به الشركة.",
        "حصلت الشركة على قرض بنكي 200,000.00 جنيه لمدة 3 سنوات بفائدة سنوية 10%.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "رأس المال النقدي", detailAr: "مدين البنك (1020) 400,000.00 / دائن رأس المال (3010) 400,000.00.", visualTag: "Cash" },
        { stepNumber: 2, titleAr: "رأس المال العيني مع التزام", detailAr: "مدين سيارات (1050) 150,000.00 / دائن التزام أقساط 50,000.00 ودائن رأس المال (3010) بالصافي 100,000.00.", visualTag: "In-kind" },
        { stepNumber: 3, titleAr: "القرض وفصل الفائدة", detailAr: "مدين البنك 200,000.00 / دائن قروض طويلة الأجل 200,000.00. الفائدة السنوية 20,000.00 تُستحق شهريًا كمصروف تمويلي ولا تُخلط بالأصل.", visualTag: "Loan" },
      ],
      verificationAr: "تحقق: رأس المال الكلي = 400,000.00 + 100,000.00 (صافي العيني) = 500,000.00، والقرض التزام مستقل 200,000.00 وليس دخلًا.",
    },
    fadedExample: {
      promptAr: "سحب مالك EMG مبلغ 7,000.00 جنيه من خزينة الشركة لمصاريف بيته. اختر القيد الصحيح:",
      givenSummaryLines: ["السحب لاستخدام شخصي لا علاقة له بنشاط البيع أو التشغيل.", "الخزينة نقصت فعليًا 7,000.00."],
      missingLabelAr: "القيد الصحيح للمسحوبات:",
      options: [
        { id: "A", labelAr: "مدين مسحوبات المالك 7,000.00 / دائن الخزينة 7,000.00", isCorrect: true },
        { id: "B", labelAr: "مدين مصروفات إدارية 7,000.00 / دائن الخزينة 7,000.00", isCorrect: false, customNoteAr: "المسحوبات الشخصية مش مصروف شركة؛ تسجيلها مصروفًا بيقلل الربح ظلمًا ويشوّه نتيجة النشاط." },
        { id: "C", labelAr: "مدين الخزينة 7,000.00 / دائن إيراد 7,000.00", isCorrect: false, customNoteAr: "الخزينة نقصت مش زادت، ومفيش أي إيراد في سحب المالك لنفسه." },
      ],
      solutionExplain: tones(
        "ده سحب مالك من حقه، بيقلل الحقوق على طول من غير ما يعدّي على قائمة الدخل.",
        "تُعالج المسحوبات الشخصية كتخفيض مباشر لحقوق الملكية ولا تُدرج ضمن مصروفات الفترة.",
        "Drawings: Dr Owner Drawings / Cr Cash. Equity down, P&L untouched.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_fin_capital_mix",
        titleAr: "تأسيس برأس مال مختلط",
        scenarioAr: "مالك قدّم معدات قيمتها 180,000.00 جنيه وسدّدت الشركة عنه التزامًا مرتبطًا بها 30,000.00. كم يُثبت في رأس المال؟",
        hintAr: "رأس المال بالصافي: قيمة الأصل ناقص الالتزام اللي تحمّلته الشركة عنه.",
        options: [
          { id: "A", labelAr: "150,000.00 جنيه", isCorrect: true },
          { id: "B", labelAr: "180,000.00 جنيه", isCorrect: false, customNoteAr: "نسيت الالتزام المرتبط بالأصل؛ الحقوق تاخد الصافي بس." },
          { id: "C", labelAr: "210,000.00 جنيه", isCorrect: false, customNoteAr: "جمعت الالتزام على القيمة بدل طرحه؛ الالتزام بيقلل مساهمة المالك الصافية." },
          { id: "D", labelAr: "30,000.00 جنيه", isCorrect: false, customNoteAr: "ده مبلغ الالتزام وحده مش صافي المساهمة." },
        ],
        verificationLines: ["رأس المال = 180,000.00 − 30,000.00 = 150,000.00."],
        praise: tones("صح يا بشمحاسب، الصافي هو اللي بيروح لرأس المال.", "أحسنت إثبات المساهمة العينية بصافي الالتزام المرتبط.", "Correct: Equity credited net of the attached liability."),
      },
      {
        contextId: "ctx_fin_loan_interest",
        titleAr: "فصل الفائدة عن أصل القرض",
        scenarioAr: "قرض 240,000.00 جنيه بفائدة 12% سنويًا يُسدد أصله بعد سنتين. ما مصروف الفائدة المستحق عن أول شهر، وكيف يُصنّف أصل القرض؟",
        hintAr: "الفائدة السنوية 12% من الأصل، والشهري جزء من 12. الأصل المستحق بعد أكثر من سنة طويل الأجل.",
        options: [
          { id: "A", labelAr: "مصروف شهري 2,400.00، وأصل القرض التزام طويل الأجل", isCorrect: true },
          { id: "B", labelAr: "مصروف شهري 28,800.00، والأصل إيراد مؤجل", isCorrect: false, customNoteAr: "28,800 دي فائدة السنة كلها مش الشهر، والقرض التزام مش إيراد." },
          { id: "C", labelAr: "لا مصروف حتى سداد القرض كله بعد سنتين", isCorrect: false, customNoteAr: "الفائدة بتستحق مع مرور الوقت شهريًا بمبدأ الاستحقاق حتى لو الدفع آخر المدة." },
          { id: "D", labelAr: "مصروف شهري 2,400.00 يُخصم من أصل القرض مباشرة", isCorrect: false, customNoteAr: "الفائدة المستحقة التزام فائدة منفصل؛ أصل القرض بيقل بس بالسداد الفعلي." },
        ],
        verificationLines: ["فائدة شهر = 240,000.00 × 12% ÷ 12 = 2,400.00.", "الأصل مستحق بعد سنتين ← طويل الأجل."],
        praise: tones("تمام، فصلت تكلفة التمويل عن أصله وصنّفته صح.", "فصل دقيق بين الفائدة المستحقة وأصل القرض وتبويبه الزمني.", "Correct: Monthly interest 2,400; principal is non-current."),
      },
    ],
    summary: tones(
      "التمويل له 3 وجوه: فلوس مالك بتزود الحقوق، وقرض بيخلق التزام وفائدته مصروف لوحدها، وسحب شخصي بيقلل الحقوق ومش مصروف أبدًا.",
      "رأس المال يُثبت بصافي ما قدّمه المالك نقدًا وعينًا، والمسحوبات تخفيض حقوق لا مصروف، والقرض التزام تُفصل فائدته وتُبوّب زمنيًا.",
      "Equity in = net owner contribution. Drawings cut Equity. Loan principal ≠ income; interest is the cost.",
    ),
    relatedCoaCodes: ["3010", "1020", "1050"],
    relatedGlossaryIds: [],
    autoSearchQuery: "العمليات التمويلية رأس المال العيني المسحوبات الشخصية القروض محاسبة",
  },

  /* ------------------- Applied trading statements (COGS) ------------------ */
  {
    id: "lesson_2_trading_cogs",
    level: 2,
    order: 20,
    skillId: "skill_l2_trading_cogs",
    skillTitleAr: "قوائم المنشآت التجارية وتكلفة البضاعة المباعة",
    skillTitleEn: "Trading Company Statements & COGS",
    titleAr: "القوائم في المنشآت التجارية: من المشتريات إلى تكلفة البضاعة المباعة",
    titleEn: "Trading Company Statements: From Purchases to COGS",
    estimatedMinutes: 12,
    prerequisites: ["lesson_2_inventory"],
    objectivesAr: [
      "تحسب تكلفة البضاعة المباعة: مخزون أول المدة + صافي المشتريات − مخزون آخر المدة.",
      "تحسب صافي المشتريات بعد المردودات والخصومات ومصاريف النقل للداخل.",
      "تكسر فكرة إن كل المشتريات مصروف فترة وتبني قائمة دخل تجارية سليمة.",
    ],
    objectivesEn: [
      "Compute COGS: Opening inventory + Net purchases − Ending inventory.",
      "Compute net purchases after returns, allowances, discounts, and freight-in.",
      "Break the myth that all purchases are a period expense and build a trading income statement.",
    ],
    intro: tones(
      "أخطر غلطة عند المبتدئ: يحط مشتريات الشهر كلها مصروف. النهارده هنبني جسر البضاعة من أول المدة لآخرها ونطلّع تكلفة اللي اتباع بس.",
      "يركّز هذا الدرس التطبيقي على بنية قائمة الدخل في المنشآت التجارية وحساب تكلفة البضاعة المباعة وصافي المشتريات بعناصرهما الكاملة.",
      "COGS = Opening + Net Purchases − Ending. Purchases are inventory first; expense only when sold.",
    ),
    corePointsAr: [
      "صافي المشتريات = إجمالي المشتريات − مردودات وخصومات المشتريات + مصاريف نقل للداخل (لأنها جزء من تكلفة جلب البضاعة).",
      "تكلفة البضاعة المتاحة للبيع = مخزون أول المدة + صافي المشتريات، ومنها نخصم مخزون آخر المدة (بالجرد الفعلي) لنصل لتكلفة البضاعة المباعة.",
      "المشتريات ليست مصروف فترة: الجزء غير المباع أصل متداول (مخزون) يظهر في المركز المالي، والمباع وحده يذهب لقائمة الدخل.",
      "في الجرد المستمر تُحسب التكلفة مع كل بيعة، وفي الدوري تُستخرج بالمعادلة آخر الفترة — والنتيجة واحدة لو الجرد سليم.",
    ],
    corePointsEn: [
      "Net purchases = Gross purchases − returns/allowances − purchase discounts + freight-in.",
      "Goods available = Opening inventory + Net purchases; COGS = Available − Ending inventory (physical count).",
      "Unsold purchases stay an asset (inventory); only sold goods hit the income statement.",
      "Perpetual tracks COGS per sale; periodic derives it by the equation — same result with a clean count.",
    ],
    deskBridge: {
      studiedAr: "صافي المشتريات وتكلفة البضاعة المباعة وقائمة الدخل التجارية.",
      inOfficeAr: "نهاية الشهر المدير بيسأل: بضاعة أول الشهر بكام واشترينا بكام وبعنا تكلفة كام وفضل في المخزن بكام — دي معادلتك اليومية.",
      documentHintAr: "جرد فعلي معتمد لمخزون آخر المدة + فواتير مشتريات ومردوداتها ونواليين الشحن.",
      mistakeToAvoidAr: "اعتبار كل مشتريات الفترة مصروفًا، أو إهمال مصاريف النقل للداخل من تكلفة البضاعة.",
    },
    explainAnotherWay: {
      analogy: tones(
        "المخزون زي مخزن بيتك: اللي كان موجود + اللي اشتريته − اللي فضل = اللي استهلكته فعلًا.",
        "تُبنى تكلفة البضاعة المباعة على تدفق البضاعة عبر الفترة لا على قيمة المشتريات وحدها.",
        "Opening + In − Left on shelf = Actually consumed (sold).",
      ),
      simplerExample: tones(
        "أول المدة 20,000 واشتريت صافي 80,000 وفضل آخر المدة 25,000: التكلفة = 75,000 مش 80,000.",
        "تُخصم قيمة المخزون المتبقي من البضاعة المتاحة للوصول إلى تكلفة ما بيع فعليًا.",
        "20k + 80k − 25k = COGS 75k.",
      ),
      stepByStep: {
        colleague: ["هات مخزون أول المدة من ميزان آخر السنة اللي فاتت.", "احسب صافي المشتريات بعد المردودات والخصم والنقل.", "اجمع المتاح للبيع واطرح جرد آخر المدة الفعلي.", "الفرق هو تكلفة البضاعة المباعة لقائمة الدخل."],
        calm_lecturer: ["حدد رصيد مخزون أول المدة.", "احسب صافي المشتريات بعناصره الأربعة.", "اعتمد جردًا فعليًا موثقًا لآخر المدة.", "طبّق معادلة تكلفة البضاعة المباعة وتحقق من مجمل الربح."],
        direct_pro: ["1. Opening inventory.", "2. Net purchases (returns, discounts, freight-in).", "3. Minus physical ending count.", "4. COGS to income statement."],
      },
      impactTable: [
        { label: "مردودات مشتريات", effect: "down", note: "تخفّض صافي المشتريات والتكلفة" },
        { label: "نقل للداخل", effect: "up", note: "جزء من تكلفة البضاعة لا مصروف إداري" },
        { label: "مخزون آخر مدة أكبر", effect: "down", note: "تكلفة مباعة أقل وربح أعلى" },
      ],
    },
    workedExample: {
      titleAr: "قائمة دخل EMG Trading لشهر يناير",
      scenarioLines: [
        "مخزون أول المدة: 60,000.00 جنيه.",
        "مشتريات إجمالية 340,000.00، مردودات مشتريات 15,000.00، خصم مشتريات 5,000.00، نقل للداخل 10,000.00.",
        "مخزون آخر المدة بالجرد الفعلي: 80,000.00. ومبيعات الفترة: 500,000.00.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "صافي المشتريات", detailAr: "340,000.00 − 15,000.00 − 5,000.00 + 10,000.00 = 330,000.00 جنيه.", visualTag: "Net Purchases" },
        { stepNumber: 2, titleAr: "البضاعة المتاحة وتكلفة المباعة", detailAr: "المتاحة = 60,000.00 + 330,000.00 = 390,000.00؛ تكلفة البضاعة المباعة = 390,000.00 − 80,000.00 = 310,000.00 جنيه.", visualTag: "COGS" },
        { stepNumber: 3, titleAr: "مجمل الربح", detailAr: "500,000.00 − 310,000.00 = 190,000.00 جنيه. ولو اعتبرنا المشتريات كلها مصروفًا لظهرت خسارة وهمية.", visualTag: "Gross Profit" },
      ],
      verificationAr: "تحقق: 60,000.00 + 330,000.00 = 390,000.00 = تكلفة مباعة 310,000.00 + مخزون متبقٍّ 80,000.00.",
    },
    fadedExample: {
      promptAr: "مخزون أول المدة 10,000.00 وصافي مشتريات 50,000.00 ومخزون آخر المدة 12,000.00. ما تكلفة البضاعة المباعة؟",
      givenSummaryLines: ["البضاعة المتاحة = 10,000.00 + 50,000.00.", "آخر المدة يُطرح لأنه لم يُبع بعد."],
      missingLabelAr: "اختر تكلفة البضاعة المباعة الصحيحة:",
      options: [
        { id: "A", labelAr: "48,000.00 جنيه", isCorrect: true },
        { id: "B", labelAr: "50,000.00 جنيه", isCorrect: false, customNoteAr: "دي صافي المشتريات وحدها؛ نسيت أول المدة وآخرها." },
        { id: "C", labelAr: "72,000.00 جنيه", isCorrect: false, customNoteAr: "جمعت آخر المدة بدل طرحه؛ المتبقي في المخزن مش تكلفة مباعة." },
      ],
      solutionExplain: tones(
        "المتاحة 60,000 ناقص اللي فضل 12,000 يبقى اللي اتباع تكلفته 48,000.",
        "تكلفة البضاعة المباعة = (أول المدة + صافي المشتريات) − مخزون آخر المدة.",
        "(10k + 50k) − 12k = COGS 48k.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_cogs_net_purchases",
        titleAr: "حساب صافي المشتريات",
        scenarioAr: "مشتريات 200,000.00، مردودات 8,000.00، خصم مكتسب 2,000.00، نقل للداخل 6,000.00. ما صافي المشتريات؟",
        hintAr: "المردودات والخصم بيقللوا، والنقل للداخل بيزوّد تكلفة جلب البضاعة.",
        options: [
          { id: "A", labelAr: "196,000.00 جنيه", isCorrect: true },
          { id: "B", labelAr: "186,000.00 جنيه", isCorrect: false, customNoteAr: "طرحت النقل بدل إضافته؛ النقل للداخل جزء من تكلفة البضاعة." },
          { id: "C", labelAr: "200,000.00 جنيه", isCorrect: false, customNoteAr: "ده الإجمالي قبل المردودات والخصم والنقل." },
          { id: "D", labelAr: "204,000.00 جنيه", isCorrect: false, customNoteAr: "أضفت الخصم بدل طرحه؛ خصم المشتريات بيخفّض التكلفة." },
        ],
        verificationLines: ["صافي المشتريات = 200,000.00 − 8,000.00 − 2,000.00 + 6,000.00 = 196,000.00."],
        praise: tones("صح، عناصر صافي المشتريات اتظبطت.", "حساب سليم لصافي المشتريات بعناصره الأربعة.", "Correct net purchases computation."),
      },
      {
        contextId: "ctx_cogs_full_chain",
        titleAr: "من المشتريات إلى مجمل الربح",
        scenarioAr: "أول المدة 30,000.00، صافي مشتريات 170,000.00، آخر المدة 40,000.00، مبيعات 260,000.00. ما مجمل الربح؟",
        hintAr: "الأول هات تكلفة البضاعة المباعة بالمعادلة، وبعدين اطرحها من المبيعات.",
        options: [
          { id: "A", labelAr: "100,000.00 جنيه", isCorrect: true },
          { id: "B", labelAr: "90,000.00 جنيه", isCorrect: false, customNoteAr: "ده الفرق بين المبيعات وصافي المشتريات بس؛ نسيت حركة المخزون أول وآخر." },
          { id: "C", labelAr: "60,000.00 جنيه", isCorrect: false, customNoteAr: "دي تكلفة البضاعة المباعة نفسها (160,000) مطروحة غلط من رقم تاني؛ راجع خطواتك." },
          { id: "D", labelAr: "130,000.00 جنيه", isCorrect: false, customNoteAr: "أضفت مخزون آخر المدة للتكلفة بدل طرحه من المتاحة." },
        ],
        verificationLines: ["تكلفة مباعة = 30,000.00 + 170,000.00 − 40,000.00 = 160,000.00.", "مجمل الربح = 260,000.00 − 160,000.00 = 100,000.00."],
        praise: tones("الله عليك، مشيت بالسلسلة كاملة لحد مجمل الربح.", "تسلسل صحيح من حركة المخزون إلى مجمل الربح.", "Correct: COGS 160k, gross profit 100k."),
      },
    ],
    summary: tones(
      "مش كل اللي اشتريناه اتباع: أول المدة + صافي المشتريات − آخر المدة = تكلفة اللي اتباع بس، وهي دي اللي تقابل المبيعات.",
      "تُبنى قائمة الدخل التجارية على تكلفة البضاعة المباعة المستخرجة من حركة المخزون، لا على إجمالي المشتريات.",
      "COGS = Opening + Net Purchases − Ending. Purchases ≠ period expense.",
    ),
    relatedCoaCodes: ["1040", "5010", "4010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "تكلفة البضاعة المباعة صافي المشتريات مخزون أول المدة آخر المدة قائمة الدخل التجارية",
  },

  /* ---------------------- Accounting errors & correction ---------------------- */
  {
    id: "lesson_2_errors_correction",
    level: 2,
    order: 10,
    skillId: "skill_l2_errors_correction",
    skillTitleAr: "الأخطاء المحاسبية ومنهج تصحيحها دون مسح",
    skillTitleEn: "Accounting Errors & Correction Method",
    titleAr: "الأخطاء المحاسبية وتصحيحها: منهج المقارنة وعدم المسح",
    titleEn: "Accounting Errors & Correction: Compare, Reverse, Document",
    estimatedMinutes: 12,
    prerequisites: ["lesson_2_ledgers_tb"],
    objectivesAr: [
      "تصنّف أي خطأ: يخلّ بتوازن الميزان أو يُبقيه متوازنًا شكليًا.",
      "تطبّق منهج المقارنة بين القيد المسجل والقيد الصحيح لاستخراج قيد التصحيح.",
      "تلتزم بقاعدة عدم مسح القيد المرحّل وتوثيق المرجع والسبب في كل تصحيح.",
    ],
    objectivesEn: [
      "Classify any error: breaks trial-balance equality or keeps it formally balanced.",
      "Apply the compare-recorded-vs-correct method to derive the correcting entry.",
      "Follow the never-erase-a-posted-entry rule with documented reference and reason.",
    ],
    intro: tones(
      "كل محاسب بيغلط، والمحترف مش اللي ما بيغلطش: هو اللي بيكتشف الغلط بدري وبيصححه بقيد موثّق من غير ما يمسح أثره. النهارده هنبنيلك منهج ثابت لأي خطأ يقابلك.",
      "يقدّم هذا الدرس تصنيفًا عمليًا للأخطاء المحاسبية حسب أثرها على توازن ميزان المراجعة، ومنهجًا من ثلاث خطوات لاشتقاق قيد التصحيح مع ضوابط التوثيق.",
      "Errors split by one test: does TB still balance? Correct by comparing recorded vs correct entry — never erase posted history.",
    ),
    corePointsAr: [
      "أخطاء تخلّ بالتوازن: إغفال طرف واحد، ترحيل مبلغ مختلف بين الطرفين، أو جمع/ترحيل في جهة خاطئة لطرف واحد — يكشفها فرق ميزان المراجعة مباشرة.",
      "أخطاء تُبقي الميزان متوازنًا: إغفال قيد كامل، حساب خاطئ بنفس الجهة والقيمة، خطأ مبدأ (أصل كمصروف)، مبلغ خاطئ في الطرفين، أو أخطاء متكافئة — لا يكشفها الميزان وتحتاج مطابقة ومراجعة مستندية.",
      "منهج التصحيح: اكتب القيد كما سُجّل فعلًا، واكتب القيد كما كان يجب، والفرق بينهما هو قيد التصحيح أو القيد العكسي ثم الصحيح.",
      "ممنوع مسح أو تعديل قيد مرحّل في أي نظام معتمد: يُصحّح بقيد جديد بتاريخ اكتشافه مع مرجع للقيد الأصلي وسبب مكتوب واعتماد مراجع.",
    ],
    corePointsEn: [
      "TB-breaking errors: one-sided omission, unequal posting, one-sided wrong side — caught by the TB difference.",
      "TB-preserving errors: complete omission, wrong account same side/amount, principle errors, equal wrong amounts, compensating errors — need matching and document review.",
      "Correction method: write the recorded entry, write the correct entry, the difference is your correcting (or reversing + correct) entry.",
      "Never erase a posted entry: correct with a new dated entry referencing the original, with written reason and reviewer approval.",
    ],
    deskBridge: {
      studiedAr: "تصنيف الأخطاء ومنهج المقارنة وقاعدة عدم مسح القيد المرحّل.",
      inOfficeAr: "المراجع الخارجي أول ما يلاقي قيد تصحيح بلا مرجع أو سبب بيعتبره نقطة خطر رقابية حتى لو الرقم صح.",
      documentHintAr: "مذكرة تصحيح موقعة تربط قيد التصحيح برقم القيد الأصلي وسبب الخطأ واعتماد المراجع.",
      mistakeToAvoidAr: "مسح القيد الغلط أو تعديله في مكانه بعد الترحيل وكأن شيئًا لم يكن.",
    },
    explainAnotherWay: {
      analogy: tones(
        "القيد المرحّل زي حبر اتكتب في دفتر رسمي: التصحيح بسطر جديد تحت بيشرح، مش بتمسح وتعيد كتابة الصفحة.",
        "سلامة سلسلة التدقيق تقتضي بقاء الخطأ وتصحيحه ظاهرين معًا بحيث يستطيع أي مراجع إعادة بناء ما حدث.",
        "Posted entries are ink. Correct on a new line with a reference, never rewrite history.",
      ),
      simplerExample: tones(
        "سجّلت إيجار 6,000 على مصروف كهرباء: الميزان متوازن، والتصحيح تحويل 6,000 من الكهرباء للإيجار بقيد موثّق.",
        "خطأ الحساب مع تساوي الطرفين لا يظهر في ميزان المراجعة ويُكتشف بمطابقة طبيعة المصروف بالمستند.",
        "Wrong account, balanced TB. Fix: Dr Rent 6k / Cr Electricity 6k with memo.",
      ),
      stepByStep: {
        colleague: ["اكتب القيد الغلط زي ما اتسجل بالظبط.", "اكتب القيد الصح اللي كان لازم يتم.", "الفرق بينهم هو قيد التصحيح (أو عكسي + صحيح).", "وثّق المرجع والسبب وخد اعتماد المراجع."],
        calm_lecturer: ["وثّق صورة القيد المسجل فعليًا.", "حدد القيد الصحيح وفق المستند.", "اشتق قيد التصحيح من المقارنة بينهما.", "أثبت المرجع والسبب والاعتماد قبل الترحيل."],
        direct_pro: ["1. Recorded entry as-is.", "2. Correct entry as-should-be.", "3. Difference = correcting entry.", "4. Reference, reason, approval."],
      },
      impactTable: [
        { label: "إغفال طرف واحد", effect: "down", note: "يخلّ بالتوازن ويكشفه فرق الميزان" },
        { label: "حساب خاطئ بنفس الجهة", effect: "none", note: "الميزان متوازن والخطأ مستمر" },
        { label: "مسح قيد مرحّل", effect: "down", note: "يكسر سلسلة التدقيق ويثير شبهة تلاعب" },
      ],
    },
    workedExample: {
      titleAr: "تصحيح خطأ مبلغ معكوس الخانات",
      scenarioLines: [
        "سُجّل شراء أثاث نقدًا بمبلغ 9,600.00 جنيه بينما الفاتورة الفعلية 6,900.00 جنيه.",
        "القيد المسجل: مدين أثاث (1050) 9,600.00 / دائن الخزينة 9,600.00.",
        "الميزان متوازن شكليًا لأن الخطأ بنفس القيمة في الطرفين.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "صنّف الخطأ", detailAr: "خطأ مبلغ أصلي بنفس القيمة في الطرفين: لا يكشفه ميزان المراجعة، ويُكتشف بمطابقة الفاتورة.", visualTag: "Balanced error" },
        { stepNumber: 2, titleAr: "قارن المسجل بالصحيح", detailAr: "المسجل أثاث 9,600 والصحيح 6,900: الفرق الزائد 2,700 في الطرفين.", visualTag: "Compare" },
        { stepNumber: 3, titleAr: "قيد التصحيح الموثّق", detailAr: "مدين الخزينة 2,700.00 / دائن أثاث (1050) 2,700.00 مع بيان: «تصحيح قيد رقم ... لخطأ مبلغ الفاتورة الفعلية 6,900 بدل 9,600».", visualTag: "Correct" },
      ],
      verificationAr: "تحقق بعد التصحيح: رصيد الأثاث 6,900.00 مطابق للفاتورة، والخزينة زادت بالفرق 2,700.00، وبقي أثر الخطأ وتصحيحه ظاهرًا للمراجعة.",
    },
    fadedExample: {
      promptAr: "اكتشفت أن قيد رواتب 20,000.00 اترحّل مرة واحدة لكن بمبلغ 2,000.00 في الطرف المدين فقط و20,000.00 في الدائن. ما تصنيف الخطأ وأسرع كشف له؟",
      givenSummaryLines: ["المدين المسجل: 2,000.00 والدائن: 20,000.00.", "القيد الصحيح كان يجب أن يكون 20,000.00 في الطرفين."],
      missingLabelAr: "اختر التشخيص الصحيح:",
      options: [
        { id: "A", labelAr: "خطأ يخلّ بالتوازن؛ فرق الميزان 18,000.00 ويوجّه البحث مباشرة", isCorrect: true },
        { id: "B", labelAr: "خطأ متوازن لا يظهر إلا بمراجعة الرواتب", isCorrect: false, customNoteAr: "الطرفان مش متساويين أصلًا، فالميزان لازم يفرق بـ 18,000." },
        { id: "C", labelAr: "لا يوجد خطأ لأن الدائن صحيح", isCorrect: false, customNoteAr: "صحة طرف واحد لا تكفي؛ القيد لازم يتوازن في طرفيه." },
      ],
      solutionExplain: tones(
        "أي فرق بين مجموع المدين والدائن بيصرخ في الميزان على طول، وهو أول مؤشر لخطأ ترحيل جزئي.",
        "اختلال تساوي الطرفين يجعل الخطأ من النوع المكشوف بفرق ميزان المراجعة مباشرة.",
        "Unequal posting breaks TB by 18,000 — visible immediately.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_err_classify_balanced",
        titleAr: "تصنيف خطأ حساب خاطئ",
        scenarioAr: "سُجّلت صيانة سيارة 4,500.00 على حساب مصروف الإيجار بنفس المبلغ والجهة الصحيحة. ميزان المراجعة متوازن. ما وصف الخطأ؟",
        hintAr: "اسأل نفسك: هل اختلّ تساوي الطرفين ولا الخطأ في اختيار الحساب بس؟",
        options: [
          { id: "A", labelAr: "خطأ حساب يُبقي الميزان متوازنًا ويحتاج مطابقة مستندية", isCorrect: true },
          { id: "B", labelAr: "خطأ يخلّ بالتوازن ويظهر من فرق الميزان", isCorrect: false, customNoteAr: "الطرفان متساويان بالكامل؛ الميزان مش هيكشف اختيار حساب غلط." },
          { id: "C", labelAr: "لا يوجد خطأ طالما الميزان متوازن", isCorrect: false, customNoteAr: "توازن الميزان لا يعني صحة التصنيف؛ طبيعة المصروف غلط وهتفسد تحليل البنود." },
          { id: "D", labelAr: "خطأ إغفال كامل", isCorrect: false, customNoteAr: "القيد موجود ومرحّل، الخطأ في الحساب المختار مش في غيابه." },
        ],
        verificationLines: ["التصنيف: خطأ حساب متوازن الأثر على الميزان.", "التصحيح: قيد تحويل من الإيجار للصيانة بمرجع وسبب."],
        praise: tones("صنّفتها صح، الميزان مش بيكشف كل حاجة.", "تصنيف دقيق لخطأ لا يكشفه توازن الميزان.", "Correct: balanced-TB account error."),
      },
      {
        contextId: "ctx_err_correction_method",
        titleAr: "اشتقاق قيد التصحيح بالمقارنة",
        scenarioAr: "سُجّل تحصيل عميل 15,000.00: مدين الخزينة 15,000.00 / دائن إيراد المبيعات 15,000.00. الصحيح كان يجب أن يكون دائن العملاء. ما قيد التصحيح؟",
        hintAr: "قارن المسجل بالصحيح: الخزينة سليمة في الاتنين، الفرق في الطرف الدائن بس.",
        options: [
          { id: "A", labelAr: "مدين إيراد المبيعات 15,000.00 / دائن العملاء 15,000.00", isCorrect: true },
          { id: "B", labelAr: "مسح القيد الأصلي وإعادة كتابته", isCorrect: false, customNoteAr: "ممنوع مسح قيد مرحّل في أي نظام معتمد؛ التصحيح بقيد جديد موثّق." },
          { id: "C", labelAr: "مدين العملاء 15,000.00 / دائن الخزينة 15,000.00", isCorrect: false, customNoteAr: "ده بيلغي التحصيل نفسه من الخزينة، والتحصيل حصل فعلًا وسليم." },
          { id: "D", labelAr: "لا تصحيح لأن الميزان متوازن", isCorrect: false, customNoteAr: "التوازن شكلي؛ الإيراد اتضخّم ورصيد العميل لسه مفتوح غلط." },
        ],
        verificationLines: ["المقارنة: الطرف المدين سليم، الدائن الصحيح العملاء بدل الإيراد.", "التصحيح يبدّل الطرف الدائن فقط بقيد موثّق بالمرجع والسبب."],
        praise: tones("اشتقّيت التصحيح بالمقارنة زي المحترفين.", "منهج مقارنة سليم أوصلك لقيد التصحيح الأدق.", "Correct correcting entry derived by comparison."),
      },
    ],
    summary: tones(
      "اسأل الأول: الميزان لسه متوازن؟ وبعدين قارن الغلط بالصح، والفرق هو تصحيحك — والمسح ممنوع دايمًا.",
      "تُصنّف الأخطاء بأثرها على توازن الميزان، ويُشتق التصحيح بمقارنة القيد المسجل بالقيد الصحيح مع توثيق كامل ودون مسح أي قيد مرحّل.",
      "Classify by TB effect. Compare recorded vs correct. Never erase posted entries.",
    ),
    relatedCoaCodes: ["1030", "4010", "1050"],
    relatedGlossaryIds: [],
    autoSearchQuery: "الأخطاء المحاسبية أنواعها وتصحيحها القيد العكسي عدم مسح القيد المرحل",
  },
];
