/* ==========================================================================
   EMG Accounting Academy — Cost Accounting Track, Units 04-06
   Materials cost & control, labor cost (costing angle), and production
   overhead with service-center allocation. Original Egyptian content.
   ========================================================================== */

import type { LessonDefinition, ToneCopy } from "../types/lesson";

function tones(colleague: string, calm_lecturer: string, direct_pro: string): ToneCopy {
  return { colleague, calm_lecturer, direct_pro };
}

export const LESSONS_COST_OPERATIONS: LessonDefinition[] = [
  /* --------------------- 04 · Materials cost & control --------------------- */
  {
    id: "lesson_cost_04_materials",
    level: 2,
    order: 32,
    skillId: "skill_cost_04_materials",
    skillTitleAr: "تكلفة المواد والرقابة عليها وتسعير المنصرف",
    skillTitleEn: "Materials Cost, Control & Issue Pricing",
    titleAr: "تكلفة المواد والرقابة عليها: من الشراء لتسعير المنصرف",
    titleEn: "Materials Cost & Control: Purchase to Issue Pricing",
    estimatedMinutes: 13,
    prerequisites: ["lesson_cost_03_flow_theories"],
    objectivesAr: [
      "تحسب تكلفة الوارد الفعلية بعد الخصم التجاري والنقل والتأمين والرسوم والمناولة.",
      "تسعّر المنصرف بثلاث طرق: التمييز الفعلي وFIFO والمتوسط المرجّح، وتقرأ جدول حركة صنف.",
      "تسجّل قيود المواد والمرتجعات والتالف والعجز الطبيعي وغير الطبيعي وتصنّف أثرهم.",
    ],
    objectivesEn: [
      "Compute landed material cost after trade discount, freight, insurance, fees, and handling.",
      "Price issues by specific identification, FIFO, and weighted average from a stock movement card.",
      "Record materials, returns, and normal vs abnormal spoilage/shortage entries correctly.",
    ],
    intro: tones(
      "الخامة بتدخل المخزن بسعر وبتخرج للإنتاج بسعر تاني ممكن: لأن الوارد على دفعات مختلفة والمنصرف لازم يتسعّر بقاعدة ثابتة. النهارده هنحسب تكلفة الوارد صح ونسعّر المنصرف بثلاث طرق على جدول حركة واحد.",
      "يتناول هذا الدرس دورة المواد ومستنداتها ورقابتها، وحساب تكلفة الوارد الصافية، وطرق تسعير المنصرف الثلاث مع جدول حركة صنف محلول، ومعالجة المرتجعات والتالف والعجز الطبيعي وغير الطبيعي.",
      "Materials arrive at one price and leave at a priced rule. Landed cost first, then FIFO vs average vs specific ID.",
    ),
    corePointsAr: [
      "تكلفة الوارد للوحدة = (إجمالي الفاتورة − الخصم التجاري + نقل + تأمين + رسوم جمركية/تخليص + مناولة) ÷ عدد الوحدات؛ والخصم النقدي لتعجيل الدفع معاملة تمويلية لا يخفض تكلفة المخزون غالبًا.",
      "دورة رقابة المواد: طلب شراء ← أمر شراء ← استلام وفحص (GRN) ← تخزين ببطاقة صنف ← صرف بإذن معتمد ← مرتجعات موثقة، وبكل خطوة مستند ومسؤول منفصل.",
      "تسعير المنصرف: التمييز الفعلي لوحدات معروفة بعينها (سيارات/معدات مرقمة)، وFIFO بيصرف الأقدم سعرًا أولًا، والمتوسط المرجّح بيحسب متوسطًا متحركًا أو دوريًا — واختيار الطريقة بيغيّر تكلفة المبيعات ومخزون آخر المدة عكسيًا.",
      "التالف والعجز الطبيعي في حدود المعيار بيتحمّل على الإنتاج كجزء من التكلفة، أما غير الطبيعي (إهمال/سرقة/حادث) فخسارة فترة منفصلة ولا يُرسمل في وحدات سليمة.",
    ],
    corePointsEn: [
      "Landed unit cost = (invoice − trade discount + freight + insurance + duties + handling) ÷ units; cash discounts are financing, usually not inventory cost.",
      "Materials control cycle: requisition → PO → GRN inspection → bin card → approved issue → documented returns, separated duties at each step.",
      "Issue pricing: specific identification for uniquely tracked items, FIFO (oldest first), weighted average — method choice moves COGS vs ending inventory oppositely.",
      "Normal spoilage within standard loads on production; abnormal loss (negligence/theft) is a separate period loss, never capitalized into good units.",
    ],
    deskBridge: {
      studiedAr: "تكلفة الوارد الصافية وتسعير المنصرف والرقابة المستندية على المواد.",
      inOfficeAr: "أمين المخزن والمحاسب بيتخانقوا دايمًا على سؤال واحد: المنصرف ده يتسعّر بكام؟ القاعدة المكتوبة المعتمدة هي الحكم.",
      documentHintAr: "أمر شراء + GRN + بطاقة صنف (وارد/منصرف/رصيد) + إذن صرف ومرتجع موقعة.",
      mistakeToAvoidAr: "تسعير المنصرف بسعر آخر فاتورة شراء عشوائيًا أو تحميل تالف غير طبيعي على تكلفة الوحدات السليمة.",
    },
    explainAnotherWay: {
      analogy: tones(
        "المخزون زي صواني فرن دخلت بأسعار مختلفة: FIFO بيقدم الصينية الأقدم الأول، والمتوسط بيخلط الكل في سعر واحد، والتمييز الفعلي بيطلع الصينية برقمها.",
        "تحدد طريقة تسعير المنصرف أي طبقات التكلفة تغادر المخزون إلى الإنتاج وأيها يبقى في رصيد آخر المدة.",
        "FIFO serves the oldest tray first. Average blends all trays. Specific ID calls the tray by number.",
      ),
      simplerExample: tones(
        "دفعتين: 100 وحدة × 10 و100 × 14. صرفت 120: FIFO تكلفتها 1,000 + 20×14 = 1,280، والمتوسط (12) × 120 = 1,440.",
        "مع ارتفاع الأسعار يعطي FIFO تكلفة منصرف أقل ومخزونًا أخيرًا أعلى من المتوسط المرجّح.",
        "Rising prices: FIFO COGS 1,280 < Average 1,440; ending inventory reverses.",
      ),
      stepByStep: {
        colleague: ["احسب صافي تكلفة كل واردة بعناصرها.", "سجّل الوارد والمنصرف في بطاقة الصنف فورًا.", "طبّق قاعدة التسعير المعتمدة بثبات.", "افصل الطبيعي عن غير الطبيعي قبل التحميل."],
        calm_lecturer: ["حدد تكلفة الوارد الشاملة حتى المخزن.", "وثّق حركة الصنف واردًا ومنصرفًا ورصيدًا.", "سعّر المنصرف بالطريقة المعتمدة دون تبديل اعتباطي.", "عالج التالف والعجز بتصنيفهما المعياري."],
        direct_pro: ["1. Landed cost per receipt.", "2. Bin-card every movement.", "3. Apply one pricing rule consistently.", "4. Split normal vs abnormal loss."],
      },
      impactTable: [
        { label: "خصم تجاري على الفاتورة", effect: "down", note: "يخفّض تكلفة الوارد والمخزون" },
        { label: "نقل وتأمين على الشحنة", effect: "up", note: "جزء من تكلفة الوصول للمخزن" },
        { label: "تالف غير طبيعي 5,000", effect: "down", note: "خسارة فترة لا تُحمّل على السليم" },
      ],
    },
    workedExample: {
      titleAr: "جدول حركة صنف محلول: وارد ومنصرف بثلاث طرق",
      scenarioLines: [
        "رصيد أول المدة: 50 وحدة × 10.00 = 500.00 جنيه.",
        "وارد خلال الشهر: 100 وحدة، فاتورتها 1,260.00 بعد خصم تجاري، ونقل وتأمين عليها 140.00.",
        "منصرف للإنتاج: 90 وحدة. والمطلوب تكلفة المنصرف بكل طريقة.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "تكلفة الوارد للوحدة", detailAr: "(1,260.00 + 140.00) ÷ 100 = 14.00 جنيه للوحدة الواردة. المتاح: 50 × 10 + 100 × 14 = 1,900.00.", visualTag: "Landed 14.00" },
        { stepNumber: 2, titleAr: "FIFO مقابل المتوسط", detailAr: "FIFO: أول 50 × 10 + 40 × 14 = 500 + 560 = 1,060.00. المتوسط المرجّح: 1,900 ÷ 150 = 12.6667 × 90 = 1,140.00. والتمييز الفعلي لو الوحدات مرقّمة بيتبع دفعاتها الفعلية.", visualTag: "FIFO 1,060 vs Avg 1,140" },
        { stepNumber: 3, titleAr: "الرصيد آخر المدة والقيود", detailAr: "مخزون أخير FIFO: 60 × 14 = 840.00؛ وبالمتوسط: 60 × 12.6667 = 760.00. قيد المنصرف: مدين إنتاج تحت التشغيل بقيمة الطريقة المعتمدة / دائن مخزون مواد بنفس القيمة.", visualTag: "Closing" },
      ],
      verificationAr: "تحقق بطريقتين: منصرف + رصيد أخير = 1,900.00 (FIFO: 1,060 + 840؛ متوسط: 1,140 + 760). اختلاف التوزيع فقط مع ارتفاع الأسعار.",
    },
    fadedExample: {
      promptAr: "أثناء الجرد ظهر عجز 20 وحدة × 12.00 = 240.00، والتحقيق أثبت سرقة من مخزن مفتوح بلا قفل. ما المعالجة؟",
      givenSummaryLines: ["العجز مثبت بمحضر جرد وتحقيق.", "السبب إهمال رقابي لا طبيعة تشغيل عادية."],
      missingLabelAr: "اختر معالجة العجز الصحيحة:",
      options: [
        { id: "A", labelAr: "خسارة عجز غير طبيعي 240.00 في قائمة الدخل منفصلة عن تكلفة الإنتاج", isCorrect: true },
        { id: "B", labelAr: "توزيع 240.00 على تكلفة الوحدات السليمة المنتجة", isCorrect: false, customNoteAr: "تحميل سرقة على منتج سليم بيضخّم تكلفته وبيخفي فشل الرقابة." },
        { id: "C", labelAr: "تجاهله لأن المبلغ صغير", isCorrect: false, customNoteAr: "العجز الموثّق بيتسجل مهما صغر، والتصنيف حسب سببه مش حجمه." },
      ],
      solutionExplain: tones(
        "السرقة مش تكلفة إنتاج: دي خسارة رقابة بتتعرض لوحدها عشان الإدارة تشوفها وتعالج سببها.",
        "يُعترف بالعجز غير الطبيعي خسارة فترة مستقلة ولا يُرسمل ضمن تكلفة الوحدات السليمة.",
        "Abnormal shortage = separate period loss, never into good units.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_cost04_landed_cost",
        titleAr: "تكلفة الوارد الفعلية",
        scenarioAr: "فاتورة مواد 50,000.00، خصم تجاري 2,000.00، نقل 1,500.00، تأمين 500.00، والكمية 2,000 وحدة. تكلفة الوحدة الواردة؟",
        hintAr: "اجمع كل تكلفة الوصول للمخزن بعد الخصم التجاري واقسم على الوحدات.",
        options: [
          { id: "A", labelAr: "25.00 جنيه", isCorrect: true },
          { id: "B", labelAr: "24.00 جنيه", isCorrect: false, customNoteAr: "نسيت النقل والتأمين؛ تكلفة الوارد بتشمل الوصول للمخزن." },
          { id: "C", labelAr: "26.00 جنيه", isCorrect: false, customNoteAr: "أضفت الخصم التجاري بدل طرحه من سعر الشراء." },
          { id: "D", labelAr: "50.00 جنيه", isCorrect: false, customNoteAr: "قسمت على نص الكمية تقريبًا؛ راجع عدد الوحدات 2,000." },
        ],
        verificationLines: ["(50,000.00 − 2,000.00 + 1,500.00 + 500.00) ÷ 2,000 = 25.00."],
        praise: tones("جبت تكلفة الوارد من عناصرها كلها.", "حساب شامل سليم لتكلفة الوصول للمخزن.", "Correct landed cost per unit: 25.00."),
      },
      {
        contextId: "ctx_cost04_returns_entry",
        titleAr: "قيد مرتجع مواد للمورد",
        scenarioAr: "أرجعت EMG للمورد مواد تالفة عند الاستلام قيمتها بسعر الوارد 3,000.00 قبل صرفها للإنتاج. القيد الصحيح؟",
        hintAr: "المواد دخلت المخزون بالوارد، ورجوعها بيقلل المخزون وحق المورد مع بعض.",
        options: [
          { id: "A", labelAr: "مدين الموردين 3,000.00 / دائن مخزون المواد 3,000.00", isCorrect: true },
          { id: "B", labelAr: "مدين مخزون المواد 3,000.00 / دائن الموردين 3,000.00", isCorrect: false, customNoteAr: "ده قيد استلام جديد بالعكس؛ المرتجع بيقلل الطرفين مش بيزودهم." },
          { id: "C", labelAr: "مدين مصروف تالف 3,000.00 / دائن الخزينة 3,000.00", isCorrect: false, customNoteAr: "مفيش خزينة اتحركت ولا خسارة على الشركة؛ الحق بيرجع للمورد." },
          { id: "D", labelAr: "لا قيد لأن المواد لم تُستخدم", isCorrect: false, customNoteAr: "دخولها اتسجل بالوارد فلازم خروجها المرتجع يتسجل عكسه." },
        ],
        verificationLines: ["المرتجع قبل الاستخدام: Dr موردين / Cr مخزون مواد بقيمة الوارد."],
        praise: tones("قيد المرتجع مظبوط ومتزن مع حركة المخزون.", "معالجة صحيحة لمرتجع مواد قبل الاستخدام.", "Correct returns entry against the supplier."),
      },
    ],
    summary: tones(
      "تكلفة الوارد بتشمل الوصول للمخزون، والمنصرف بيتسعّر بقاعدة ثابتة، والطبيعي على الإنتاج وغير الطبيعي خسارة لوحده.",
      "تُبنى رقابة المواد على دورة مستندية منفصلة المهام، ويُسعّر المنصرف بالتمييز الفعلي أو FIFO أو المتوسط المرجّح بثبات، مع فصل الخسائر غير الطبيعية عن تكلفة المنتج.",
      "Landed cost in, one pricing rule out, abnormal loss never into good units.",
    ),
    relatedCoaCodes: ["1040", "2010", "5010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "تكلفة المواد تسعير المنصرف FIFO المتوسط المرجح بطاقة الصنف التالف الطبيعي",
  },

  /* --------------------- 05 · Labor cost (costing angle) --------------------- */
  {
    id: "lesson_cost_05_labor",
    level: 2,
    order: 33,
    skillId: "skill_cost_05_labor",
    skillTitleAr: "تكلفة العمل البشري والأجور من زاوية التكاليف",
    skillTitleEn: "Labor Cost & Wages — The Costing Angle",
    titleAr: "تكلفة العمل البشري: قياس الوقت والضائع والإضافي",
    titleEn: "Labor Cost: Time Measurement, Idle Time & Overtime",
    estimatedMinutes: 12,
    prerequisites: ["lesson_cost_04_materials"],
    objectivesAr: [
      "تقيس وقت العمل الفعّال والضائع وتفرّق بين الضائع العادي وغير العادي محاسبيًا.",
      "تعالج علاوة العمل الإضافي: متى تُحمّل على الأمر ومتى على الفترة.",
      "تسجّل قيود إثبات الأجور وسدادها وتحميلها على الإنتاج، مع إشارة واضحة لمسار الرواتب للتأمينات المصرية.",
    ],
    objectivesEn: [
      "Measure productive vs idle time and treat normal vs abnormal idle time correctly.",
      "Handle overtime premium: job-charged vs period overhead by its cause.",
      "Record wage accrual, payment, and production charging — with a clear pointer to the payroll track for Egyptian insurance detail.",
    ],
    intro: tones(
      "الأجر مش رقم واحد: فيه وقت اشتغل فعلًا، ووقت ضاع لأسباب عادية أو غلطات، وساعات إضافية بعلاوة. النهارده هنقيس الوقت ونحمّل كل جزء في مكانه من زاوية التكاليف بس.",
      "يركّز هذا الدرس على قياس تكلفة العمل البشري لأغراض التكاليف: بطاقات الوقت، والوقت الضائع العادي وغير العادي، وعلاوة العمل الإضافي، وقيود الإثبات والسداد والتحميل على أوامر الإنتاج.",
      "Wages split by time truth: productive hours to jobs, normal idle to overhead, abnormal idle to loss.",
    ),
    corePointsAr: [
      "قياس الوقت ببطاقة حضور (إجمالي) وبطاقة شغل لكل أمر (تفصيلي)، والفرق بينهما وقت ضائع لازم يتفسّر ويتصنّف لا يختفي.",
      "الوقت الضائع العادي (انقطاع كهرباء قصير/صيانة دورية متوقعة) تكلفة غير مباشرة تُحمّل على الإنتاج عمومًا، وغير العادي (عطل إهمال/حادث) خسارة فترة منفصلة.",
      "علاوة العمل الإضافي (الفرق فوق الأجر العادي): لو الإضافي بسبب أمر عميل مستعجل بعينه تُحمّل على أمره، ولو بسبب ضغط عام أو سوء تخطيط فهي تكلفة فترة/غير مباشرة لا تُظلم بيها أوامر عادية.",
      "للتفاصيل القانونية للتأمينات الاجتماعية وكسب العمل وشرائحها المصرية راجع مسار «الرواتب والتأمينات المصرية»؛ هنا بنركّز على أثر الأجر في تكلفة المنتج. وملحوظة خفيفة اختيارية: أنظمة الحوافز التاريخية (تايلور بالقطعة التفاضلية، وهلسي وروان بتقاسم وفر الوقت) فكرتها واحدة: ربط جزء من الأجر بوفر زمني موثّق.",
    ],
    corePointsEn: [
      "Clock time (attendance) vs job time (per order): the gap is idle time that must be explained and classified.",
      "Normal idle (short power cuts, routine maintenance) is production overhead; abnormal idle (negligence/accident) is a separate period loss.",
      "Overtime premium follows its cause: a rush customer order bears it; general pressure or bad planning makes it overhead/period cost.",
      "Egyptian social-insurance and employment-tax detail lives in the Payroll track; here wages are analyzed as product cost. (Taylor/Halsey/Rowan are historical time-saved bonus schemes.)",
    ],
    deskBridge: {
      studiedAr: "قياس وقت العمل والضائع العادي وغير العادي وعلاوة الإضافي وتحميل الأجور.",
      inOfficeAr: "بطاقة الشغل هي مستند التكلفة الأول: من غير زمن موثّق لكل أمر، تحميل العمل المباشر بيبقى تخمين.",
      documentHintAr: "بطاقة حضور + بطاقة شغل لكل أمر + تقرير وقت ضائع بسبب موقع من المشرف.",
      mistakeToAvoidAr: "تحميل كل أجر العامل (بما فيه ضائع غير عادي وعلاوات عامة) على الأمر اللي كان شغال عليه وقتها.",
    },
    explainAnotherWay: {
      analogy: tones(
        "العامل زي تاكسي بعدّاد: وقت ماشي بميل (شغل فعلي)، ووقت واقف في إشارة عادية (ضائع عادي)، ووقت العربية عطلت فيه من إهمال (ضائع غير عادي) — كل حالة ليها مين يدفع.",
        "يُوزع زمن العمل المدفوع بحسب سببه الاقتصادي بين تكلفة أوامر محددة وتكلفة إنتاج عامة وخسارة فترة.",
        "Taxi meter: driving = job cost, normal lights = overhead, negligent breakdown = loss.",
      ),
      simplerExample: tones(
        "عامل أجره 60/ساعة اشتغل 7 ساعات إنتاج وساعة كهرباء قطعت: الـ 7 على الأوامر والساعة غير مباشرة. لو الساعة عطل إهماله الشخصي الموثّق: خسارة لوحدها.",
        "يتناسب تحميل زمن العمل مع طبيعة السبب المثبت في تقرير الوقت الضائع.",
        "7 productive hours to jobs; 1 normal idle hour to overhead; negligence hour expensed as loss.",
      ),
      stepByStep: {
        colleague: ["اجمع وقت الحضور الكلي للعامل.", "وزّع الشغل الفعلي على الأوامر ببطاقات الشغل.", "فسّر الباقي: عادي ولا غير عادي بسبب موقع.", "حمّل كل جزء لمكانه وسجّل الأجور وسدادها منفصلين."],
        calm_lecturer: ["قِس إجمالي الزمن المدفوع من سجلات الحضور.", "وثّق الزمن المنتج على كل أمر إنتاج.", "صنّف الوقت الضائع بسببه الاعتيادي أو الاستثنائي.", "أثبت الاستحقاق والسداد والتحميل بحسب التصنيف."],
        direct_pro: ["1. Clock time total.", "2. Job time per order.", "3. Classify the idle gap by cause.", "4. Accrue, pay, and charge by class."],
      },
      impactTable: [
        { label: "وقت ضائع عادي (صيانة دورية)", effect: "none", note: "غير مباشر يُوزع على الإنتاج" },
        { label: "وقت ضائع غير عادي (حادث إهمال)", effect: "down", note: "خسارة فترة منفصلة" },
        { label: "إضافي لأمر مستعجل بعينه", effect: "up", note: "علاوته على أمر العميل المسبب" },
      ],
    },
    workedExample: {
      titleAr: "توزيع أجر أسبوع لعامل إنتاج في EMG",
      scenarioLines: [
        "عامل أجره 50.00 جنيه/ساعة، حضر 48 ساعة في الأسبوع.",
        "بطاقات الشغل: 40 ساعة على أوامر إنتاج فعلية، و3 ساعات انقطاع كهرباء عام، و5 ساعات توقف بسبب عطل ناتج عن إهمال موثّق.",
        "لا يوجد عمل إضافي هذا الأسبوع.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "إجمالي الأجر المستحق", detailAr: "48 × 50.00 = 2,400.00 جنيه: مدين أجور مستحقة التحميل / دائن أجور مستحقة للعامل لحين السداد.", visualTag: "Accrual 2,400" },
        { stepNumber: 2, titleAr: "التحميل بحسب السبب", detailAr: "شغل فعلي 40 × 50 = 2,000.00 تكلفة عمل مباشر على الأوامر؛ ضائع عادي 3 × 50 = 150.00 تكاليف غير مباشرة؛ ضائع غير عادي 5 × 50 = 250.00 خسارة فترة.", visualTag: "Split" },
        { stepNumber: 3, titleAr: "السداد والتحقق", detailAr: "عند الدفع: مدين أجور مستحقة 2,400.00 / دائن الخزينة 2,400.00. والتحقق: 2,000 + 150 + 250 = 2,400.00 إجمالي متحقق بالكامل.", visualTag: "Paid" },
      ],
      verificationAr: "تحقق: كل ساعة مدفوعة اتصنّفت مرة واحدة بس بحسب سببها، ومجموع التحميلات يساوي إجمالي الأجر المستحق بالقرش.",
    },
    fadedExample: {
      promptAr: "عامل اشتغل ساعتين إضافي بأجر ساعة 50.00 وعلاوة إضافي 50% عشان طلب عميل مستعجل لازم يتسلم بكرة. كيف تُحمّل العلاوة؟",
      givenSummaryLines: ["أجر الساعتين العادي: 100.00، والعلاوة: 50.00.", "سبب الإضافي موثق: أمر العميل المستعجل بعينه."],
      missingLabelAr: "اختر تحميل العلاوة الصحيح:",
      options: [
        { id: "A", labelAr: "العلاوة 50.00 تُحمّل على أمر العميل المستعجل لأنه سببها المباشر", isCorrect: true },
        { id: "B", labelAr: "العلاوة دايمًا تكلفة فترة حتى لو سببها أمر محدد", isCorrect: false, customNoteAr: "لما السبب أمر عميل بعينه ومُثبت، تحميلها على غيره بيظلم تكلفة باقي الأوامر وبيخفي تكلفة الاستعجال الحقيقية." },
        { id: "C", labelAr: "تُخصم العلاوة من أجر العامل لأنه وافق يشتغل", isCorrect: false, customNoteAr: "العلاوة حق تعاقدي للعامل عن وقت إضافي، مش خصمًا منه." },
      ],
      solutionExplain: tones(
        "اللي طلب الاستعجال يتحمّل علاوته: العميل المستعجل أمره يتشال بالـ 50 الزيادة.",
        "تتبع علاوة العمل الإضافي سببها الاقتصادي الموثق؛ فتُحمّل على الأمر المسبب عند تحديده.",
        "Cause-based premium: rush order bears its own overtime premium.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_cost05_idle_classify",
        titleAr: "تصنيف وقت ضائع",
        scenarioAr: "توقف خط إنتاج ساعتين بسبب انقطاع كهرباء عام عن المنطقة الصناعية كلها، وأجور فترة التوقف 400.00. التصنيف والتحميل؟",
        hintAr: "اسأل: السبب خارج عن إرادة التشغيل ومتوقع الحدوث عمومًا ولا إهمال داخلي؟",
        options: [
          { id: "A", labelAr: "وقت ضائع عادي يُحمّل تكاليف صناعية غير مباشرة", isCorrect: true },
          { id: "B", labelAr: "خسارة غير عادية منفصلة فورًا", isCorrect: false, customNoteAr: "انقطاع عام خارجي من أحداث التشغيل المعتادة، مش إهمال موثّق من جوه." },
          { id: "C", labelAr: "يُحمّل على آخر أمر كان شغالًا وقت الانقطاع", isCorrect: false, customNoteAr: "الأمر ده مش سبب التوقف؛ تحميله بيظلم تكلفته بحدث عام." },
          { id: "D", labelAr: "يُخصم من أجور العمال لأنهم لم ينتجوا", isCorrect: false, customNoteAr: "الأجر المستحق تعاقديًا بيتدفع، والتصنيف بيأثر على التحميل لا على استحقاق العامل." },
        ],
        verificationLines: ["سبب عام خارجي معتاد = ضائع عادي ضمن غير المباشرة الصناعية."],
        praise: tones("صنّفت الضائع بسببه الحقيقي.", "تصنيف صحيح للوقت الضائع العادي.", "Correct: Normal idle time to production overhead."),
      },
      {
        contextId: "ctx_cost05_wage_entries",
        titleAr: "قيود الأجور الثلاثة",
        scenarioAr: "أجور إنتاج مستحقة آخر الشهر 80,000.00، اتدفع منها 75,000.00 والباقي مستحق. ما تسلسل القيود الصحيح؟",
        hintAr: "الاستحقاق أولًا بأطرافه، والسداد بيقفل جزء من المستحق، والتحميل بيوزع على الأوامر.",
        options: [
          { id: "A", labelAr: "إثبات: مدين أجور إنتاج / دائن أجور مستحقة 80,000؛ سداد: مدين أجور مستحقة 75,000 / دائن خزينة؛ ويبقى مستحق 5,000", isCorrect: true },
          { id: "B", labelAr: "مدين خزينة 80,000 / دائن إيراد أجور لأن العمال اشتغلوا", isCorrect: false, customNoteAr: "الأجور تكلفة على الشركة مش إيراد، والخزينة بتنقص بالدفع مش بتزيد." },
          { id: "C", labelAr: "لا قيد إلا عند دفع كل المبلغ كاملًا", isCorrect: false, customNoteAr: "الاستحقاق الشهري بيتثبت بمبدأ الاستحقاق حتى لو السداد جزئي أو مؤجل." },
          { id: "D", labelAr: "مدين أجور مستحقة 80,000 / دائن أجور إنتاج عند الإثبات", isCorrect: false, customNoteAr: "عكست طرفي الإثبات: المصروف/التحميل مدين والاستحقاق دائن." },
        ],
        verificationLines: ["الإثبات بالاستحقاق، والسداد جزئي، والمستحق المتبقي 5,000.00 يظهر التزامًا."],
        praise: tones("رتّبت الإثبات والسداد والباقي المستحق صح.", "تسلسل قيود أجور سليم بالاستحقاق والسداد الجزئي.", "Correct accrual, partial payment, 5,000 still payable."),
      },
    ],
    summary: tones(
      "الأجر بيتحمّل على قد سببه: شغل فعلي على الأوامر، عادي على غير المباشرة، وغير العادي خسارة لوحده.",
      "تُقاس تكلفة العمل ببطاقات الحضور والشغل، ويُصنف الوقت الضائع وعلاوة الإضافي بحسب سببهما الاقتصادي قبل التحميل على الإنتاج.",
      "Charge time by its cause: jobs, overhead, or loss. Premium follows the rush that caused it.",
    ),
    relatedCoaCodes: ["5020", "2020", "1010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "تكلفة العمل البشري الوقت الضائع العادي غير العادي علاوة العمل الإضافي محاسبة تكاليف",
  },

  /* --------------------- 06 · Overhead & service centers --------------------- */
  {
    id: "lesson_cost_06_overhead",
    level: 2,
    order: 34,
    skillId: "skill_cost_06_overhead",
    skillTitleAr: "التكاليف غير المباشرة وتوزيع مراكز الخدمات",
    skillTitleEn: "Production Overhead & Service Center Allocation",
    titleAr: "التكاليف غير المباشرة: من التوزيع الأولي لمراكز الخدمات لمعدل التحميل",
    titleEn: "Overhead: Primary Distribution, Service Centers & Absorption Rates",
    estimatedMinutes: 14,
    prerequisites: ["lesson_cost_05_labor"],
    objectivesAr: [
      "تفرّق بين بنود غير مباشرة خاصة بمركز وبنود مشتركة تُوزع بأسس منطقية (مساحة/قوى/عدد عمال).",
      "تنفّذ التوزيع الأولي ثم توزيع مراكز الخدمات بالطرق: المباشر والتنازلي والتبادلي بمثال عددي.",
      "تحسب معدلات تحميل (على ساعات عمل/آلة) وتكلفة وحدة، وتقرأ أثر الطاقة المستغلة على المعدل.",
    ],
    objectivesEn: [
      "Separate center-specific overhead from shared items allocated on logical bases (area/power/headcount).",
      "Run primary distribution then service-center allocation by direct, step-down, and reciprocal methods numerically.",
      "Compute absorption rates (labor/machine hours) and unit cost, reading capacity effects on the rate.",
    ],
    intro: tones(
      "غير المباشرة هي أصعب جزء في التكلفة لأنها فلوس حقيقية مش لابسة اسم منتج. النهارده هنوزعها على مرحلتين: الأول على المراكز، وبعدين من مراكز الخدمات للإنتاج، وبعدين بمعدل تحميل على الوحدة.",
      "يتناول هذا الدرس طبيعة التكاليف الصناعية غير المباشرة والتوزيع الأولي على مراكز التكلفة، وطرق توزيع مراكز الخدمات الثلاث (المباشر والتنازلي والتبادلي)، واشتقاق معدلات التحميل وتكلفة الوحدة وعلاقتها بالطاقة المستغلة.",
      "Overhead has no product name tag. Two-stage allocation: to centers first, then from service to production, then one rate to units.",
    ),
    corePointsAr: [
      "بنود خاصة بمركز (إهلاك آلة مركز بعينه، مشرف خط) بتروح له مباشرة في التوزيع الأولي، وبنود مشتركة (إيجار مصنع، كهرباء عامة، تأمين) بتتوزع بأساس عادل معلن: مساحة للأرضيات، قوى محركة/قيمة أصول للإهلاك المشترك، عدد عمال لخدمات الأفراد.",
      "التوزيع المباشر لمراكز الخدمات بيوزع كل مركز خدمي على الإنتاجية بس وبيتجاهل خدمته للمراكز الخدمية التانية (أبسط وأقل دقة)، والتنازلي بيرتّب المراكز تنازليًا وبيقفل كل مركز بعد توزيعه دون رجوع، والتبادلي بيحلّ معادلات متزامنة للخدمات المتبادلة وده الأدق.",
      "معدل التحميل = إجمالي غير مباشرة المركز الإنتاجي ÷ أساس التحميل (ساعات عمل مباشر أو ساعات آلة)، وبيتضرب في استهلاك الوحدة من الأساس لتكلفة وحدتها غير المباشرة.",
      "ثبات جزء كبير من غير المباشرة بيخلي المعدل حسّاس للطاقة: على طاقة أقل المعدل يعلى والوحدة تغلى دفتريًا، فالمعدل المخطط بالطاقة العادية أصدق للمقارنة من الفعلي المتقلب.",
    ],
    corePointsEn: [
      "Primary distribution: center-specific items go direct; shared items follow declared fair bases (floor area, asset value, headcount).",
      "Service allocation methods: direct (ignores inter-service), step-down (ordered, one-way), reciprocal (simultaneous equations, most accurate).",
      "Absorption rate = center overhead ÷ allocation base (direct labor or machine hours), applied per unit's base consumption.",
      "Mostly-fixed overhead makes rates volume-sensitive; a normal-capacity planned rate compares cleaner than a volatile actual rate.",
    ],
    deskBridge: {
      studiedAr: "التوزيع الأولي وتوزيع مراكز الخدمات ومعدلات التحميل وتكلفة الوحدة.",
      inOfficeAr: "أي نزاع على تكلفة منتج بيبدأ من هنا: أساس التوزيع والمعدل هما الحكم، فلازم يكونوا معلنين وثابتين قبل النتيجة.",
      documentHintAr: "جدول توزيع أولي بأسسه + سجل ساعات عمل/آلة لكل مركز وترتيب توزيع معتمد.",
      mistakeToAvoidAr: "تغيير أساس التوزيع أو ترتيب التنازلي من شهر لشهر للوصول لرقم مرغوب، أو استخدام معدل فعلي بطاقة منهارة فتتضخم تكلفة الوحدة.",
    },
    explainAnotherWay: {
      analogy: tones(
        "المباشر زي ما تقسم فاتورة مطعم على اللي طلبوا بس وتتجاهل إن المطبخ خدم الكل، والتنازلي زي صف بيعدي واحد ورا التاني من غير رجوع، والتبادلي زي حسابات شبكة أصحاب بيسوّوا مع بعض في نفس الوقت.",
        "تختلف طرق توزيع مراكز الخدمات في درجة الاعتراف بالخدمات المتبادلة بين المراكز الخدمية نفسها قبل الوصول للإنتاجية.",
        "Direct splits the bill ignoring the kitchen. Step-down is a one-way queue. Reciprocal settles everyone simultaneously.",
      ),
      simplerExample: tones(
        "صيانة 10,000 بتخدم إنتاج أ 70% وإنتاج ب 20% ومخزن 10%: المباشر هيوزع 7,000 و2,000 ويتجاهل المخزن خالص؛ التنازلي والتبادلي بيعترفوا بحصة المخزن الأول قبل إقفاله.",
        "يظهر فرق الطرق في مصير حصة المراكز الخدمية من خدمات بعضها البعض قبل التوزيع النهائي للإنتاج.",
        "Direct drops the store's 10% share; step/reciprocal route it first.",
      ),
      stepByStep: {
        colleague: ["اجمع البنود الخاصة بكل مركز عليه مباشرة.", "وزّع المشتركة بأسس معلنة (مساحة/قيمة/عدد).", "وزّع مراكز الخدمات بالطريقة المعتمدة وبالترتيب المعلن.", "اقسم إجمالي كل مركز إنتاجي على أساس تحميله وطلّع تكلفة الوحدة."],
        calm_lecturer: ["نفّذ التوزيع الأولي بالبنود الخاصة والأسس العادلة للمشتركة.", "حدد مراكز الخدمات ونسب خدمتها للإنتاجية وللبعض.", "طبّق طريقة التوزيع المعتمدة (مباشر/تنازلي/تبادلي).", "اشتقق معدلات التحميل وتكلفة الوحدة وقارن بالطاقة العادية."],
        direct_pro: ["1. Primary: specific direct, shared by bases.", "2. Service centers by chosen method.", "3. Rate = center total ÷ base hours.", "4. Unit cost = rate × unit base use."],
      },
      impactTable: [
        { label: "تغيير أساس التوزيع كل شهر", effect: "down", note: "تكاليف منتجات غير قابلة للمقارنة أو الدفاع" },
        { label: "طاقة فعلية منهارة بمعدل فعلي", effect: "up", note: "وحدة مكلفة دفتريًا رغم ثبات كفاءتها" },
        { label: "طريقة تبادلية عند خدمات متبادلة كبيرة", effect: "up", note: "أدق توزيع وأقرب لتكلفة حقيقية" },
      ],
    },
    workedExample: {
      titleAr: "توزيع أولي وتنازلي ومعدل تحميل في مصنع EMG",
      scenarioLines: [
        "مراكز إنتاجية: تجميع (P1) وتشطيب (P2). مراكز خدمية: صيانة (S1) ومخازن (S2).",
        "غير مباشرة بعد التوزيع الأولي: P1 = 40,000.00، P2 = 30,000.00، S1 = 12,000.00، S2 = 8,000.00.",
        "خدمات S1: ‏70% لـ P1 و20% لـ P2 و10% لـ S2. وخدمات S2: ‏50% لـ P1 و50% لـ P2. والترتيب التنازلي: S1 أولًا ثم S2.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "التوزيع التنازلي لـ S1 ثم S2", detailAr: "S1 ‏(12,000): ‏P1 ياخد 8,400 وP2 ‏2,400 وS2 ‏1,200 فيبقى S2 = ‏9,200. بعدين S2 بيتوزع 4,600 و4,600. النواتج: P1 = ‏53,000.00 وP2 = ‏37,000.00 (الإجمالي محفوظ 90,000).", visualTag: "Step-Down" },
        { stepNumber: 2, titleAr: "قارن بالمباشر", detailAr: "بالمباشر: S1 على P1/P2 بنسب 70/90 و20/90 ≈ ‏9,333 و2,667؛ وS2 بالنصف 4,000 و4,000: النواتج P1 ≈ ‏53,333 وP2 ≈ ‏36,667 — فرق صغير هنا لكنه بيكبر مع خدمات متبادلة أثقل (وهنا التبادلي بيحل المعادلتين معًا).", visualTag: "Direct vs" },
        { stepNumber: 3, titleAr: "معدل التحميل وتكلفة الوحدة", detailAr: "ساعات عمل مباشر: P1 ‏2,000 ساعة وP2 ‏1,000 ساعة. المعدلان: P1 = ‏53,000 ÷ 2,000 = ‏26.50/ساعة، وP2 = ‏37.00/ساعة. وحدة بتستهلك 0.5 ساعة P1 و0.25 ساعة P2: غير مباشرتها = 13.25 + 9.25 = ‏22.50 جنيه.", visualTag: "Rate 26.50/37.00" },
      ],
      verificationAr: "تحقق: مجموع ما قبل التوزيع = ما بعده = 90,000.00 في الطريقتين، والفرق في التوزيع بين P1 وP2 بس بحسب الاعتراف بخدمات S1 لـ S2.",
    },
    fadedExample: {
      promptAr: "مركز إنتاجي غير مباشرته بعد كل التوزيعات 66,000.00 وساعات آلته الفعلية 3,000 ساعة، لكن طاقته العادية 3,300 ساعة. أي معدل أصدق لتكلفة وحدة مستقرة؟",
      givenSummaryLines: ["المعدل الفعلي على 3,000 ساعة = 22.00/ساعة.", "المعدل بالطاقة العادية على 3,300 = 20.00/ساعة."],
      missingLabelAr: "اختر المعدل الأنسب ولماذا:",
      options: [
        { id: "A", labelAr: "معدل الطاقة العادية 20.00 لأنه يعزل أثر تقلب الحجم عن كفاءة التشغيل", isCorrect: true },
        { id: "B", labelAr: "المعدل الفعلي 22.00 دايمًا لأنه حدث فعلًا", isCorrect: false, customNoteAr: "الفعلي بيحمّل الوحدة ذنب انخفاض طاقة الفترة فتتقلب التكلفة بلا تغير كفاءة حقيقي." },
        { id: "C", labelAr: "نستخدم الأعلى دايمًا من باب الحيطة", isCorrect: false, customNoteAr: "الحيطة مش قاعدة قياس؛ المعدل لازم يعكس طاقة عادية قابلة للمقارنة." },
      ],
      solutionExplain: tones(
        "المعدل المخطط بالطاقة العادية بيخلي مقارنة الشهور نضيفة: الفرق بيروح لفروق طاقة مش لتكلفة وحدة.",
        "يُفضّل معدل التحميل المخطط على أساس الطاقة العادية لعزل أثر حجم النشاط عن كفاءة استخدام الموارد.",
        "Normal-capacity rate isolates volume noise from real efficiency.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_cost06_primary_basis",
        titleAr: "اختيار أساس التوزيع الأولي",
        scenarioAr: "عندك بند مشترك: إيجار مبنى المصنع، وتأمين على آلات المراكز، وخدمة عيادة العمال. أنسب أسس توزيع بالترتيب؟",
        hintAr: "اسأل عن محرك كل بند: مين بيستهلكه فعلًا وبأي مقياس طبيعي.",
        options: [
          { id: "A", labelAr: "إيجار بالمساحة، تأمين آلات بقيمة أصول كل مركز، عيادة بعدد العمال", isCorrect: true },
          { id: "B", labelAr: "الكل بعدد العمال لأنه الأسهل", isCorrect: false, customNoteAr: "تسهيل بلا علاقة سببية بيظلم مراكز كثيفة رأس المال أو المساحة." },
          { id: "C", labelAr: "الكل بالتساوي على المراكز مهما اختلفت", isCorrect: false, customNoteAr: "التساوي الشكلي مش عدالة توزيع لما الاستهلاك مختلف جذريًا." },
          { id: "D", labelAr: "إيجار بقيمة الآلات وعيادة بالمساحة", isCorrect: false, customNoteAr: "عكست الأسس: الإيجار بيقاس بالمكان والعيادة بعدد المستفيدين." },
        ],
        verificationLines: ["الأساس العادل يتبع محرك استهلاك البند: مساحة، قيمة أصول، عدد عمال."],
        praise: tones("ربطت كل بند بمحركه الطبيعي.", "اختيار أسس توزيع أولي سببية سليمة.", "Correct causal bases for shared overhead."),
      },
      {
        contextId: "ctx_cost06_reciprocal_logic",
        titleAr: "ليه التبادلي أدق؟",
        scenarioAr: "مركزا صيانة ومخازن كل واحد فيهم بيخدم التاني بنسبة معتبرة (15-20%). أي طريقة توزيع تعترف بالواقع كاملًا؟",
        hintAr: "دور على الطريقة اللي بتحل خدمة المراكز لبعضها في نفس الوقت مش بتتجاهلها أو بتقفل باب الرجوع.",
        options: [
          { id: "A", labelAr: "التبادلي لأنه بيحل معادلات الخدمات المتبادلة معًا قبل الوصول للإنتاجية", isCorrect: true },
          { id: "B", labelAr: "المباشر لأنه الأسرع حسابيًا", isCorrect: false, customNoteAr: "السرعة بتتجاهل 15-20% خدمة متبادلة فبتشوّه نصيب كل مركز إنتاجي." },
          { id: "C", labelAr: "التنازلي مهما كان الترتيب لأنه بيقفل المراكز", isCorrect: false, customNoteAr: "التنازلي بيعترف باتجاه واحد بس؛ اللي اتقفل مش بيرجع ياخد خدمة اللي بعده." },
          { id: "D", labelAr: "نلغي مراكز الخدمات من التوزيع أصلًا", isCorrect: false, customNoteAr: "إلغاؤها بيخفي تكلفة حقيقية استهلكها الإنتاج فعلًا." },
        ],
        verificationLines: ["التبادلي: معادلات متزامنة لتكاليف المراكز الخدمية الشاملة لخدمات بعضها."],
        praise: tones("اخترت الدقة على الاختصار في مكانها الصح.", "فهم سليم لتفوق الطريقة التبادلية عند تبادل معتبر.", "Correct: Reciprocal method for significant inter-service flows."),
      },
    ],
    summary: tones(
      "غير المباشرة بتتوزع على مرحلتين بأسس معلنة، والخدمات على الإنتاج بطريقة معتمدة، وبعدين معدل واحد نضيف على الوحدة.",
      "تُعالج التكاليف الصناعية غير المباشرة بتوزيع أولي سببي على المراكز ثم توزيع مراكز الخدمات بالمباشر أو التنازلي أو التبادلي، وتُحمّل على الوحدات بمعدلات امتصاص مبنية على طاقة عادية مستقرة.",
      "Two-stage allocation, causal bases, one clean rate per center to the unit.",
    ),
    relatedCoaCodes: ["5020", "5010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "التكاليف غير المباشرة التوزيع الأولي مراكز الخدمات المباشر التنازلي التبادلي معدل التحميل",
  },
];
