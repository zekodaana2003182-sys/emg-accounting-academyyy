/* ==========================================================================
   EMG Accounting Academy — Egyptian Taxes Track, Units 01-03
   VAT foundations & entries, registration & compliance file, and timing /
   place of supply / debit-credit notes. Egyptian ETA rules only, with
   every rate referenced to src/config/taxPayrollConfig.ts (educational
   snapshot, January 2025 — update before real use).
   ========================================================================== */

import type { LessonDefinition, ToneCopy } from "../types/lesson";

function tones(colleague: string, calm_lecturer: string, direct_pro: string): ToneCopy {
  return { colleague, calm_lecturer, direct_pro };
}

export const LESSONS_TAX_PART_A: LessonDefinition[] = [
  /* --------------------------- 01 · VAT basics --------------------------- */
  {
    id: "lesson_tax_01_vat_basics",
    level: 1,
    order: 40,
    skillId: "skill_tax_01_vat_basics",
    skillTitleAr: "أساسيات ضريبة القيمة المضافة وقيودها",
    skillTitleEn: "VAT Foundations & Entries (Egypt)",
    titleAr: "أساسيات ضريبة القيمة المضافة VAT: مدخلات ومخرجات وقيود",
    titleEn: "Egyptian VAT Foundations: Inputs, Outputs & Entries",
    estimatedMinutes: 13,
    prerequisites: ["lesson_2_ar_ap"],
    objectivesAr: [
      "تشرح دورة تحصيل VAT: الشركة تحصلها من العميل وتخصم منها ضريبة مدخلاتها وتورّد الصافي.",
      "تفرّق بين ضريبة مدخلات قابلة للخصم ومخرجات مستحقة وتحسب صافي مركز الضريبة الدائن أو المدين.",
      "تسجّل قيود الشامل وغير الشامل للطرفين، وتقارن النسبة الأساسية وسعر الصفر والمعفى وخارج النطاق وحق الخصم في كل منها.",
    ],
    objectivesEn: [
      "Explain the VAT collection cycle: charge outputs, deduct creditable inputs, remit the net.",
      "Separate creditable input VAT from output VAT and compute a payable or credit position.",
      "Post inclusive/exclusive entries on both sides and compare standard rate, zero rate, exempt, and out of scope for input credit.",
    ],
    intro: tones(
      "ضريبة القيمة المضافة مش تكلفة الشركة ولا إيرادها: إحنا بنحصّلها من العميل لحساب مصلحة الضرائب وبنخصم اللي دفعناه للموردين. النهارده هنمشي مع الجنيه الضريبي من الفاتورة للإقرار.",
      "يتناول هذا الدرس مفهوم ضريبة القيمة المضافة المصرية ودورة تحصيلها وخصم المدخلات، وقيود البيع والشراء الشاملة وغير الشاملة للضريبة، والتمييز بين أوضاع التوريد الأربعة وأثرها على حق خصم ضريبة المدخلات.",
      "VAT is never the company's money: outputs collected for the ETA minus creditable inputs equals what you remit — or carry as credit.",
    ),
    corePointsAr: [
      "دورة التحصيل: بائع مسجل يضيف VAT على توريداته الخاضعة (مخرجات)، ويخصم VAT مدفوعًا على مشتريات نشاطه الخاضع (مدخلات)، والفرق الشهري يُورّد للمصلحة أو يُرحّل رصيدًا دائنًا لصالحه.",
      "البيع غير الشامل: إيراد صافي + مخرجات مستحقة. والبيع الشامل بيُفكك: الصافي = الشامل ÷ (1 + النسبة). والشراء بالمثل: مخزون/مصروف صافي + مدخلات قابلة للخصم بحساب أصل ضريبي منفصل لا تُدفن في التكلفة إن كانت قابلة للخصم.",
      "النسبة الأساسية حاليًا وفق مثالنا التعليمي (يناير 2025) 14% في ملف الإعدادات. وسعر الصفر (تصدير بشروطه) توريد خاضع بنسبة صفر مع بقاء حق خصم المدخلات واستردادها، أما المعفى فلا ضريبة على مخرجاته ولا خصم لمدخلاته، وخارج النطاق أصلًا بره قانون الضريبة (مثل معاملات لا تعد توريدًا).",
      "لا تُخصم مدخلات إلا بمستند ضريبي سليم ونشاط خاضع وارتباط مباشر بتوريدات خاضعة؛ ومدخلات نشاط معفى بتتحول لتكلفة فلا تُسترد.",
    ],
    corePointsEn: [
      "Cycle: registered seller charges output VAT, deducts input VAT on taxable-activity purchases, remits net monthly or carries a credit forward.",
      "Exclusive sale: net revenue + output VAT payable. Inclusive amounts split by ÷ (1 + rate). Purchases mirror: net cost plus a separate recoverable input-VAT asset when creditable.",
      "Educational snapshot (Jan 2025 config): standard 14%. Zero-rated (documented exports) keeps input credit/refund; exempt blocks input credit; out-of-scope sits outside VAT law entirely.",
      "Input credit needs a valid tax document, a taxable activity, and a direct link to taxable supplies; exempt-activity inputs become cost.",
    ],
    deskBridge: {
      studiedAr: "دورة VAT والمدخلات والمخرجات والشامل وغير الشامل وأوضاع التوريد الأربعة.",
      inOfficeAr: "حساب الضريبة عندك (2030) لازم يتصفى كل شهر: مخرجات ناقص مدخلات سليمة، وأي فرق بيبان سببه فورًا.",
      documentHintAr: "فاتورة ضريبية إلكترونية سارية برقم فريد + إقرار شهري مطابق لدفاتر المبيعات والمشتريات.",
      mistakeToAvoidAr: "تسجيل إجمالي فاتورة شامل إيرادًا كاملًا أو دفن ضريبة مدخلات قابلة للخصم داخل تكلفة المخزون.",
    },
    explainAnotherWay: {
      analogy: tones(
        "VAT زي أمانة بتتنقل: العميل بيدفعها لك، وانت بتخصم اللي دفعته قبل ما توصل، وتورّد الفرق لصاحب الأمانة — المصلحة.",
        "تقوم ضريبة القيمة المضافة على الخصم المتسلسل لضريبة المدخلات من المخرجات بحيث يتحمل المستهلك النهائي العبء وحده.",
        "VAT is a pass-through trust: collect outputs, deduct inputs, remit the difference.",
      ),
      simplerExample: tones(
        "بعت بـ 10,000 صافي فحصّلت 1,400 مخرجات، واشتريت مدخلات عليها 700 ضريبة: تورّد 700 بس، مش 1,400 كلها.",
        "يُورّد صافي المركز الضريبي بعد خصم المدخلات المستوفية لشروط الخصم من المخرجات المحصلة.",
        "Outputs 1,400 − inputs 700 = remit 700 only.",
      ),
      stepByStep: {
        colleague: ["حدد وضع التوريد: أساسي ولا صفر ولا معفى ولا خارج النطاق.", "فكك أي مبلغ شامل بقسمة (1 + النسبة).", "سجّل المخرجات مستحقة والمدخلات السليمة أصلًا قابلًا للخصم.", "اقفل الشهر: مخرجات − مدخلات = توريد أو رصيد مرحّل."],
        calm_lecturer: ["صنّف التوريد ونسبته القانونية أولًا.", "فصل صافي القيمة عن الضريبة في كل مستند.", "أثبت المدخلات المستوفية منفصلة عن التكلفة.", "سوِّ المركز الضريبي الشهري ووثّق رصيده المرحل."],
        direct_pro: ["1. Classify the supply & rate.", "2. Split inclusive by ÷(1+rate).", "3. Book outputs payable, inputs recoverable.", "4. Net monthly: remit or carry credit."],
      },
      impactTable: [
        { label: "توريد بسعر الصفر (تصدير موثق)", effect: "up", note: "لا مخرجات وحق خصم/استرداد مدخلات باقٍ" },
        { label: "نشاط معفى يشتري بمدخلات", effect: "down", note: "لا خصم: الضريبة بتبقى تكلفة فعلية" },
        { label: "مدخلات أكبر من مخرجات الشهر", effect: "up", note: "رصيد دائن ضريبي يُرحّل للشهر الجاي" },
      ],
    },
    workedExample: {
      titleAr: "شهر VAT كامل في EMG Trading (نسبة تعليمية 14%)",
      scenarioLines: [
        "مبيعات خاضعة صافية في يناير: 200,000.00 جنيه (غير شاملة).",
        "مشتريات نشاط خاضع صافية: 120,000.00 جنيه عليها فواتير ضريبية إلكترونية سليمة.",
        "المطلوب قيود البيع والشراء وصافي التوريد الشهري.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "قيد البيع والمخرجات", detailAr: "مخرجات = 200,000.00 × 14% = 28,000.00. القيد: مدين عملاء/بنك 228,000.00 / دائن إيراد مبيعات 200,000.00 ودائن ضريبة مخرجات مستحقة (2030) 28,000.00.", visualTag: "Output 28,000" },
        { stepNumber: 2, titleAr: "قيد الشراء والمدخلات", detailAr: "مدخلات = 120,000.00 × 14% = 16,800.00. القيد: مدين مخزون/مصروف 120,000.00 ومدين ضريبة مدخلات قابلة للخصم 16,800.00 / دائن موردين 136,800.00.", visualTag: "Input 16,800" },
        { stepNumber: 3, titleAr: "صافي مركز الشهر", detailAr: "صافي مستحق = 28,000.00 − 16,800.00 = 11,200.00 يُورّد مع إقرار يناير. ولو انعكست الأرقام لبقي رصيد دائن يُرحّل بدل التوريد.", visualTag: "Remit 11,200" },
      ],
      verificationAr: "تحقق بحاسبة VAT في المرجع الفني بنفس الأرقام: صافي 200,000 يعطي ضريبة 28,000 وإجمالي 228,000 — والإقرار بياخد صافي المركز بس.",
    },
    fadedExample: {
      promptAr: "فاتورة بيع إجماليها الشامل 57,000.00 جنيه بنسبة 14%. ما الإيراد وضريبة المخرجات؟",
      givenSummaryLines: ["المبلغ شامل الضريبة مش صافيها.", "النسبة التعليمية السارية في المثال 14%."],
      missingLabelAr: "اختر الفك الصحيح للمبلغ الشامل:",
      options: [
        { id: "A", labelAr: "إيراد 50,000.00 وضريبة 7,000.00", isCorrect: true },
        { id: "B", labelAr: "إيراد 57,000.00 وضريبة 7,980.00 بضرب الشامل في 14%", isCorrect: false, customNoteAr: "ضرب الشامل في 14% بيحسب ضريبة على ضريبة؛ الصافي بيطلع بالقسمة على 1.14 الأول." },
        { id: "C", labelAr: "إيراد 49,020.00 بخصم 14% من الشامل", isCorrect: false, customNoteAr: "خصم نسبة من الشامل مش هو عكس الإضافة؛ القسمة على (1 + النسبة) هي الفك الصحيح." },
      ],
      solutionExplain: tones(
        "الشامل بيتحل بالقسمة على 1.14: الصافي 50,000 والضريبة 7,000 بالظبط.",
        "تُستخرج القيمة الخاضعة من المبلغ الشامل بقسمته على (1 + نسبة الضريبة) لا بضربه فيها.",
        "Net = 57,000 ÷ 1.14 = 50,000; VAT = 7,000.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_tax01_input_credit_position",
        titleAr: "مركز ضريبي دائن مرحّل",
        scenarioAr: "مخرجات شهر 9,800.00 ومدخلات سليمة قابلة للخصم 14,000.00. ما مركز الشهر؟",
        hintAr: "قارن المخرجات المحصلة بالمدخلات القابلة للخصم وشوف مين أكبر.",
        options: [
          { id: "A", labelAr: "رصيد دائن ضريبي 4,200.00 يُرحّل لخصمه من مخرجات الشهر الجاي", isCorrect: true },
          { id: "B", labelAr: "توريد فوري 4,200.00 لأن فيه ضريبة اتدفعت", isCorrect: false, customNoteAr: "لما المدخلات تكسب المخرجات مفيش توريد؛ الفرق حق للشركة بيترحل." },
          { id: "C", labelAr: "خسارة ضريبية 4,200.00 في قائمة الدخل", isCorrect: false, customNoteAr: "الفرق مش خسارة تشغيل؛ هو رصيد ضريبي قابل للاستخدام أو الاسترداد بشروطه." },
          { id: "D", labelAr: "نلغي المدخلات الزائدة لأنها فوق المخرجات", isCorrect: false, customNoteAr: "المدخلات السليمة حق قانوني بيترحل مش بيتلغي بسقفه الشهري." },
        ],
        verificationLines: ["المركز = 9,800.00 − 14,000.00 = −4,200.00 رصيد دائن مرحّل."],
        praise: tones("قرأت المركز الدائن صح ورحّلته.", "تسوية مركز ضريبي سليمة باتجاه الترحيل.", "Correct: 4,200 VAT credit carried forward."),
      },
      {
        contextId: "ctx_tax01_exempt_input",
        titleAr: "مدخلات نشاط معفى",
        scenarioAr: "قسم نشاطه معفى من VAT اشترى مستلزمات عليها ضريبة مدخلات 3,000.00. معالجة الضريبة؟",
        hintAr: "اسأل: هل مخرجات النشاط ده خاضعة أصلًا عشان يتولد حق خصم؟",
        options: [
          { id: "A", labelAr: "تُحمّل تكلفة كاملة على النشاط المعفى ولا تُخصم ولا تُسترد", isCorrect: true },
          { id: "B", labelAr: "تُخصم من مخرجات أقسام خاضعة تانية تلقائيًا", isCorrect: false, customNoteAr: "الخصم مربوط بنشاط التوريدات الخاضعة؛ مدخلات المعفى لا تتسرب لأنشطة تانية بلا أساس توزيع قانوني." },
          { id: "C", labelAr: "تُسترد نقدًا فورًا لأن الشركة دفعتها", isCorrect: false, customNoteAr: "الاسترداد والخصم حق مرتبط بتوريدات خاضعة (أو صفرية بشروطها) مش بأي دفع." },
          { id: "D", labelAr: "تُسجّل أصلًا ضريبيًا دائمًا لحد ما النشاط يبقى خاضعًا", isCorrect: false, customNoteAr: "تغيّر مستقبلي محتمل لا يخلق أصلًا ضريبيًا حاليًا بلا حق قانوني قائم." },
        ],
        verificationLines: ["معفى = لا مخرجات ولا خصم مدخلات؛ الضريبة جزء من التكلفة."],
        praise: tones("ربطت حق الخصم بخضوع النشاط نفسه.", "معالجة صحيحة لمدخلات النشاط المعفى.", "Correct: Exempt activity input VAT becomes cost."),
      },
    ],
    summary: tones(
      "VAT أمانة متسلسلة: مخرجات ناقص مدخلات سليمة يساوي توريد أو رصيد مرحّل، والشامل بيتفك بالقسمة.",
      "تقوم ضريبة القيمة المضافة المصرية على خصم ضريبة المدخلات المستوفية من ضريبة المخرجات المحصلة مع تسوية شهرية، وتختلف أوضاع التوريد في النسبة وحق الخصم جذريًا.",
      "Outputs − creditable inputs = remit or carry. Inclusive splits by ÷(1+rate).",
    ),
    relatedCoaCodes: ["2030", "4010", "1040"],
    relatedGlossaryIds: [],
    autoSearchQuery: "ضريبة القيمة المضافة مصر مدخلات مخرجات خصم الضريبة الشامل وغير الشامل قيود",
  },

  /* ------------------------ 02 · Registration ------------------------ */
  {
    id: "lesson_tax_02_registration",
    level: 1,
    order: 41,
    skillId: "skill_tax_02_registration",
    skillTitleAr: "التسجيل الضريبي وملف الامتثال في مصر",
    skillTitleEn: "VAT Registration & Tax Compliance File (Egypt)",
    titleAr: "التسجيل وملف الامتثال الضريبي: إلزامي واختياري وتحديث وإلغاء",
    titleEn: "Registration & the Tax Compliance File: Mandatory, Voluntary, Updates, Deregistration",
    estimatedMinutes: 12,
    prerequisites: ["lesson_tax_01_vat_basics"],
    objectivesAr: [
      "تطبّق اختبار التسجيل الإلزامي بحد المبيعات الخاضعة وتقدّر توقيت وجوب التسجيل.",
      "توازن قرار التسجيل الاختياري قبل بلوغ الحد: مزايا خصم المدخلات مقابل التزامات الامتثال.",
      "تجهّز ملف امتثال ضريبي منظم وتدير تحديث البيانات وإلغاء التسجيل بأمان.",
    ],
    objectivesEn: [
      "Apply the mandatory registration test on taxable sales and time the obligation correctly.",
      "Weigh voluntary registration before the threshold: input-credit benefits vs compliance duties.",
      "Build an organized tax compliance file and handle data updates and deregistration safely.",
    ],
    intro: tones(
      "قبل أول فاتورة ضريبية لازم تجاوب: أنا ملزم أتسجل ولا لسه؟ ولو اتسجلت، ملفي الضريبي شكله إيه عشان أي فحص يعدي بهدوء؟ النهارده هنبني ملف الامتثال من الصفر.",
      "يتناول هذا الدرس قواعد التسجيل في ضريبة القيمة المضافة المصرية بين الإلزامي بحد التوريدات الخاضعة والاختياري بشروطه، وإجراءات تحديث البيانات وإلغاء التسجيل، ومكونات ملف الامتثال الضريبي السليم.",
      "Registration is a threshold test with a paper trail: know when you must, when you may, and keep the file inspection-ready.",
    ),
    corePointsAr: [
      "التسجيل الإلزامي بيقوم على بلوغ/تجاوز توريدات خاضعة حد التسجيل الساري (في مثالنا التعليمي 500,000 جنيه سنويًا بملف الإعدادات) خلال الفترة القانونية، وبيترتب عليه تحصيل ضريبة وإقرارات دورية من تاريخ الوجوب لا من تاريخ اكتشاف التأخير.",
      "التسجيل الاختياري قبل الحد قرار اقتصادي: بيفتح خصم مدخلات وفوترة ضريبية لعملاء مسجلين، قصاده التزامات فواتير إلكترونية وإقرارات وفحص محتمل — بيتاخد بحساب هيكل عملائك (شركات بتطلب خصم ولا مستهلك نهائي).",
      "ملف الامتثال المنظم بيضم: شهادة تسجيل وبطاقة ضريبية وسجل تجاري، ودفاتر مبيعات ومشتريات ضريبية، وفواتير إلكترونية وإيصالات، وإقرارات وإيصالات سداد، ومراسلات المصلحة — كل فترة في مجلدها برقمها.",
      "أي تغيير جوهري (نشاط/عنوان/شكل قانوني/إيقاف نشاط) بيستلزم تحديث بيانات التسجيل في مواعيده، وإلغاء التسجيل عند زوال سببه بيحتاج تسوية مخزون وأصول ومركز ضريبي أخير موثقة بدل الاختفاء الصامت.",
    ],
    corePointsEn: [
      "Mandatory registration triggers on reaching the taxable-supplies threshold in force (educational config: EGP 500,000 a year) and creates charging/return duties from the obligation date.",
      "Voluntary registration trades input credit and business-customer credibility against returns, e-invoicing, and inspection readiness — decide by your customer mix.",
      "A clean compliance file holds registration and tax card, commercial register, sales/purchase tax ledgers, e-invoices/receipts, filed returns, payment receipts, and ETA correspondence — period by period.",
      "Material changes need timely registration updates; deregistration on cessation needs a documented final stock/assets and tax-position settlement.",
    ],
    deskBridge: {
      studiedAr: "اختبار التسجيل الإلزامي والاختياري وملف الامتثال وتحديث البيانات وإلغاؤها.",
      inOfficeAr: "أول ملف أي مأمورية بتطلبه مش الإقرار: هو ملف التسجيل وحدّك اتجاوز إمتى وازاي عرفت.",
      documentHintAr: "شهادة تسجيل ضريبية + بطاقة ضريبية وسجل تجاري سارٍ + سجل متابعة حد التسجيل الشهري.",
      mistakeToAvoidAr: "تجاوز حد التسجيل والاستمرار بفوترة بلا ضريبة لحد ما الفحص يكتشف التأخير بغراماته.",
    },
    explainAnotherWay: {
      analogy: tones(
        "التسجيل زي رخصة عربية: فوق حد معيّن القيادة من غيرها مخالفة، وقبل الحد ممكن تطلعها بدري لو شغلك بيحتاجها — بس الرخصة عليها التزامات متابعة دايمًا.",
        "يربط التسجيل الضريبي بين حجم النشاط الخاضع ونشوء واجبات التحصيل والإقرار والفوترة المنظومية.",
        "Registration is a licence with duties: mandatory past the limit, strategic before it.",
      ),
      simplerExample: tones(
        "شركة مبيعاتها الخاضعة عدّت 500,000 في أكتوبر: ملزمة تتسجل وتحصّل من تاريخ التجاوز، وملفها لازم يثبت تاريخ بلوغ الحد من دفاترها.",
        "يُقاس حد التسجيل على التوريدات الخاضعة التراكمية وفق القاعدة السارية لا على صافي الربح.",
        "Cross EGP 500k taxable sales in October: register and charge from crossing.",
      ),
      stepByStep: {
        colleague: ["راقب مبيعاتك الخاضعة شهريًا ضد الحد الساري.", "عند الاقتراب جهّز مستندات التسجيل قبل التجاوز.", "سجّل وحصّل وأقرّ من تاريخ الوجوب ووثّقه.", "حدّث أي تغيير بيانات فورًا واعمل ملف فترة فترة."],
        calm_lecturer: ["تتبّع تراكم التوريدات الخاضعة مقابل حد التسجيل.", "استيفِ مستندات وإجراءات التسجيل في مواعيدها.", "فعّل واجبات التحصيل والفوترة والإقرار من تاريخ التسجيل.", "حافظ على ملف امتثال محدّث البيانات وقابل للفحص."],
        direct_pro: ["1. Track taxable sales vs threshold.", "2. Register before/with crossing.", "3. Charge + file from obligation date.", "4. Update changes; keep a per-period file."],
      },
      impactTable: [
        { label: "تجاوز حد بلا تسجيل", effect: "down", note: "ضريبة وغرامات بأثر رجعي من تاريخ الوجوب" },
        { label: "تسجيل اختياري لعملاء شركات", effect: "up", note: "خصم مدخلات وفوترة مقبولة تجاريًا" },
        { label: "ملف امتثال مرتب لكل فترة", effect: "up", note: "فحص أسرع ونزاعات أقل" },
      ],
    },
    workedExample: {
      titleAr: "اختبار تسجيل شركة نامية وتجهيز ملفها",
      scenarioLines: [
        "شركة خدمات بدأت في يناير، مبيعاتها الخاضعة التراكمية وصلت 480,000.00 بنهاية سبتمبر.",
        "في أكتوبر باعت بـ 45,000.00 إضافية، وكل عملائها شركات مسجلة بتطلب فواتير ضريبية.",
        "حد التسجيل التعليمي الساري: 500,000.00 سنويًا.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "اختبار الحد والتوقيت", detailAr: "التراكمي بعد أكتوبر = 525,000.00 > الحد: التسجيل واجب من تاريخ بلوغ الحد داخل أكتوبر، والتحصيل والإقرار بيبدأ من التاريخ ده لا من يناير الجاي.", visualTag: "Crossed in Oct" },
        { stepNumber: 2, titleAr: "قرار ما قبل الحد كان هيبقى اختياريًا رشيدًا", detailAr: "لأن عملاءها شركات مسجلة، التسجيل الاختياري من بدري كان هيفتح خصم مدخلاتها ويقوّي موقفها التجاري مقابل التزام إقرارات منتظمة.", visualTag: "Voluntary Logic" },
        { stepNumber: 3, titleAr: "تجهيز ملف الامتثال", detailAr: "مجلدات شهرية: فواتير مبيعات ومشتريات إلكترونية، وإقرار ومحضر تسوية مركز (2030)، وإيصال سداد، ومراسلات، مع سجل متابعة حد التسجيل موقّع من المحاسب.", visualTag: "File Ready" },
      ],
      verificationAr: "تحقق: الحد اتقاس على توريدات خاضعة متراكمة لا على ربح، والتسجيل اتفعّل بتاريخ التجاوز، والملف بيقدر يثبت التوقيت ده مستنديًا.",
    },
    fadedExample: {
      promptAr: "شركة أوقفت نشاطها الخاضع نهائيًا وعندها مخزون أخير ومركز ضريبي دائن. التصرف السليم مع التسجيل؟",
      givenSummaryLines: ["النشاط الخاضع توقف بصورة نهائية وموثقة.", "يوجد مخزون ومركز ضريبي لم يُسوّى بعد."],
      missingLabelAr: "اختر إجراء إلغاء التسجيل الآمن:",
      options: [
        { id: "A", labelAr: "طلب إلغاء موثق مع تسوية ضريبة المخزون/الأصول والمركز الأخير قبل القبول", isCorrect: true },
        { id: "B", labelAr: "التوقف عن تقديم الإقرارات بصمت لحد ما الملف يتقفل لوحده", isCorrect: false, customNoteAr: "الاختفاء الصامت بيولّد تقديرات وغرامات؛ الإلغاء إجراء رسمي بتسوياته." },
        { id: "C", labelAr: "بيع المخزون المتبقي بلا أي معالجة ضريبية لأنه أخير", isCorrect: false, customNoteAr: "المخزون عند الإلغاء له معالجة ضريبية موثقة ضمن التسوية النهائية." },
      ],
      solutionExplain: tones(
        "الإلغاء ملف تسوية مش زرار اختفاء: بنقفل المخزون والمركز وناخد قبول رسمي.",
        "يستلزم إلغاء التسجيل تسوية نهائية موثقة للمركز الضريبي والمخزون والأصول قبل انتهاء صفة المسجل.",
        "Deregistration is a documented final settlement, not silent disappearance.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_tax02_threshold_timing",
        titleAr: "توقيت وجوب التسجيل",
        scenarioAr: "توريدات خاضعة متراكمة: بنهاية يونيو 390,000.00، ويوليو باعت الشركة 130,000.00، والحد 500,000.00. متى يجب التسجيل؟",
        hintAr: "اجمع التراكمي وشوف الشهر اللي اتكسر فيه الحد فعلًا.",
        options: [
          { id: "A", labelAr: "خلال يوليو عند بلوغ التراكمي 520,000.00 وتجاوزه الحد", isCorrect: true },
          { id: "B", labelAr: "في يناير الجاي مع بداية سنة مالية جديدة", isCorrect: false, customNoteAr: "الوجوب مرتبط ببلوغ الحد في أي وقت مش ببدايات السنين المالية." },
          { id: "C", labelAr: "لما صافي الربح يتجاوز 500,000.00", isCorrect: false, customNoteAr: "الاختبار على قيمة التوريدات الخاضعة لا على الربح المحاسبي." },
          { id: "D", labelAr: "لا يجب لأن شهرًا واحدًا كبيرًا لا يكفي", isCorrect: false, customNoteAr: "التراكم القانوني بيتحقق بالتجاوز الفعلي مهما كان توزيع الشهور." },
        ],
        verificationLines: ["390,000.00 + 130,000.00 = 520,000.00 > 500,000.00 في يوليو."],
        praise: tones("حددت شهر الوجوب من التراكمي صح.", "اختبار حد تسجيل سليم بالتوقيت الصحيح.", "Correct: Obligation triggered in July on crossing."),
      },
      {
        contextId: "ctx_tax02_voluntary_decision",
        titleAr: "قرار تسجيل اختياري",
        scenarioAr: "شركة تحت الحد لكن 90% من عملائها شركات مسجلة بتخصم ضريبتها، ومدخلاتها الضريبية كبيرة. أنسب تقييم للتسجيل الاختياري؟",
        hintAr: "وازن خصم مدخلات ومقبولية تجارية ضد التزام إقرارات وفوترة منظومية.",
        options: [
          { id: "A", labelAr: "غالبًا رشيد: بيفتح خصم مدخلات وفوترة ضريبية مطلوبة من عملائها مقابل امتثال منتظم تقدر عليه", isCorrect: true },
          { id: "B", labelAr: "مرفوض دائمًا لأن أي تسجيل قبل الحد خسارة", isCorrect: false, customNoteAr: "التسجيل الاختياري أداة اقتصادية مش عقوبة؛ الحكم من هيكل عملاء ومدخلات الشركة." },
          { id: "C", labelAr: "بيتم تلقائيًا بمجرد أول فاتورة لشركة مسجلة", isCorrect: false, customNoteAr: "الاختياري قرار وإجراء رسمي مش حدث تلقائي مع أول عملية." },
          { id: "D", labelAr: "بيسمح بتحصيل ضريبة من غير إقرارات", isCorrect: false, customNoteAr: "التحصيل والإقرار توأم في أي تسجيل إلزامي أو اختياري." },
        ],
        verificationLines: ["القرار = منفعة خصم ومقبولية سوقية مقابل تكلفة امتثال قابلة للإدارة."],
        praise: tones("وزنت القرار اقتصاديًا مش بالخوف من التسجيل.", "تقييم رشيد للتسجيل الاختياري بهيكل العملاء.", "Correct: Voluntary registration likely pays here."),
      },
    ],
    summary: tones(
      "راقب حدّك بالتوريادات الخاضعة، وسجّل في وقته، وخلّي ملف كل فترة جاهز للفحص قبل ما يطلبوه.",
      "يقوم الامتثال الضريبي المصري على تسجيل موقوت بحد التوريدات وملف مستندي منظم وتحديثات بيانات وإلغاء موثق عند زوال السبب.",
      "Threshold on taxable supplies, file per period, deregister by settlement.",
    ),
    relatedCoaCodes: ["2030"],
    relatedGlossaryIds: [],
    autoSearchQuery: "التسجيل في ضريبة القيمة المضافة مصر حد التسجيل الإلزامي الاختياري إلغاء التسجيل ملف ضريبي",
  },

  /* --------------------- 03 · Timing, place, notes --------------------- */
  {
    id: "lesson_tax_03_timing_place",
    level: 2,
    order: 42,
    skillId: "skill_tax_03_timing_place",
    skillTitleAr: "التوقيت ومكان التوريد والإشعارات الدائنة والمدينة",
    skillTitleEn: "Tax Timing, Place of Supply & Debit/Credit Notes",
    titleAr: "التوقيت ومكان التوريد والإشعارات الدائنة: إمتى وفين وليه؟",
    titleEn: "When & Where Tax Falls Due: Timing, Place of Supply & Notes",
    estimatedMinutes: 13,
    prerequisites: ["lesson_tax_02_registration"],
    objectivesAr: [
      "تحدد تاريخ الاستحقاق الضريبي والفترة الضريبية وأثر الدفعات المقدمة عليها.",
      "تصنّف مكان توريد خدمة لعميل غير مقيم ومتى تخرج عن النطاق أو تُعامل تصدير خدمة بشروطه.",
      "تعالج خصومات ومردودات ما بعد البيع بإشعارات دائنة ومدينة موثقة الأثر الضريبي.",
    ],
    objectivesEn: [
      "Set the tax due date and tax period and the effect of advance payments on both.",
      "Place services supplied to non-resident customers: out of scope vs zero-rated service export conditions.",
      "Handle post-sale discounts and returns through documented credit and debit notes with correct VAT effect.",
    ],
    intro: tones(
      "نفس الفاتورة بنفس الرقم ممكن ضريبتها تقع في شهر أو اللي بعده حسب حدث الاستحقاق، وخدمة لعميل بره مصر ممكن تتغير معاملتها بمكان توريدها. النهارده هنضبط «إمتى» و«فين» قبل ما نحسب «كام».",
      "يتناول هذا الدرس قواعد توقيت استحقاق ضريبة القيمة المضافة وفتراتها الضريبية وأثر المقدمات، وقواعد مكان توريد الخدمات لغير المقيمين، والمعالجة الضريبية للخصومات والمردودات اللاحقة بالإشعارات الدائنة والمدينة.",
      "Before how much: when does VAT fall due, and where is the supply taxed? Advances and returns move both answers.",
    ),
    corePointsAr: [
      "تاريخ الاستحقاق الضريبي بيتربط بأسبق حدث معتمد قانونًا من (إصدار الفاتورة، تسليم السلعة/أداء الخدمة، أو تحصيل المقابل/مقدم) بحسب طبيعة التوريد، وهو اللي بيحدد الفترة الضريبية اللي تدخل فيها العملية في الإقرار.",
      "الدفعة المقدمة قبل التوريد ممكن تنشئ واقعة ضريبية مبكرة على قيمتها المحصلة — وده مختلف جوهريًا عن IFRS 15: المحاسبي بيستنى الوفاء بالأداء للإيراد، والضريبي ممكن يستحق عند القبض المقدم.",
      "مكان التوريد بيحدد خضوع الخدمة لمصر: خدمات مؤداة لعميل غير مقيم ومستفاد منها خارج مصر بشروط موثقة ممكن تتعامل كتصدير خدمة بسعر الصفر مع بقاء خصم المدخلات، وخدمات مرتبطة بعقار/حضور فعلي داخل مصر بتفضل خاضعة هنا غالبًا.",
      "أي تعديل لاحق على قيمة توريد (خصم، مردودات، إلغاء جزئي) لا بيتم بتعديل الفاتورة الأصلية ولا بحذفها: بيتم بإشعار دائن (تخفيض) أو مدين (زيادة) برقم وسبب وربط بالفاتورة الأصلية وبيظهر أثره في فترة اكتشافه/اعتماده.",
    ],
    corePointsEn: [
      "Tax due date follows the earliest legally relevant event (invoice, delivery/performance, or payment/advance) for that supply type, and it fixes the return period.",
      "An advance received before supply can trigger an early VAT point on the amount received — unlike IFRS 15 revenue, which waits for performance.",
      "Place-of-supply decides Egyptian taxing rights: services used abroad by non-residents may zero-rate as service exports when documented; Egypt-located property/presence services usually stay taxable here.",
      "Post-sale value changes never edit the original invoice: issue a referenced credit note (decrease) or debit note (increase) and take the effect in its proper period.",
    ],
    deskBridge: {
      studiedAr: "تاريخ الاستحقاق والفترة الضريبية ومكان توريد الخدمات والإشعارات الدائنة والمدينة.",
      inOfficeAr: "أكتر نزاعات الإقرارات مش على النسبة: على الشهر اللي دخلت فيه العملية وسبب تعديلها بعد البيع.",
      documentHintAr: "إشعار دائن/مدين برقم ومرجع فاتورة أصلية وسبب تعديل واعتماد عميل عند اللزوم.",
      mistakeToAvoidAr: "تعديل أو حذف فاتورة إلكترونية صادرة لتصحيح خصم لاحق بدل إشعار دائن موثّق.",
    },
    explainAnotherWay: {
      analogy: tones(
        "التوقيت الضريبي زي ساعة بوابة: أول حدث من (فاتورة/تسليم/قبض مقدم) بيعدي بيختم العملية في شهره. والمحاسبة المالية بوابة تانية خالص بتستنى التسليم للإيراد.",
        "يستقل توقيت الاستحقاق الضريبي عن توقيت الاعتراف المحاسبي بالإيراد وإن اجتمعا أحيانًا على عملية واحدة.",
        "Two gates: tax may stamp at advance cash; accounting stamps at delivery. Same deal, different clocks.",
      ),
      simplerExample: tones(
        "قبضت مقدم 11,400 شامل في ديسمبر ولسه الخدمة في فبراير: ضريبيًا ممكن تستحق 1,400 في ديسمبر، ومحاسبيًا الإيراد صفر لحد التنفيذ.",
        "تُفصل معالجة المقدمات ضريبيًا عن الاعتراف بالإيراد وفق الأداء في الدفاتر.",
        "December advance: VAT may be due; revenue still zero until February service.",
      ),
      stepByStep: {
        colleague: ["حدد نوع التوريد وحدثه الأسبق قانونًا.", "ثبّت تاريخ الاستحقاق وفترته الضريبية.", "لخدمة أجنبية: حدد مكان التوريد ومستنداته.", "أي تعديل بعد كده بإشعار مرجعي لا بتعديل فاتورة."],
        calm_lecturer: ["عرّف واقعة التوريد وأحداثها المرشحة للاستحقاق.", "طبّق قاعدة الأسبقية لتحديد الفترة الضريبية.", "وثّق مكان التوريد وشروط أي سعر صفر.", "عالج التعديلات اللاحقة بإشعارات دائنة ومدينة مرجعية."],
        direct_pro: ["1. Earliest tax event wins the period.", "2. Place-of-supply for cross-border services.", "3. Advances can trigger VAT early.", "4. Credit/debit notes, never edits."],
      },
      impactTable: [
        { label: "مقدم مقبوض قبل التوريد", effect: "up", note: "استحقاق ضريبي مبكر محتمل بلا إيراد محاسبي" },
        { label: "خصم لاحق بلا إشعار", effect: "down", note: "تعديل مرفوض فحصيًا ومركز ضريبي مشوّه" },
        { label: "خدمة مستفادة بالخارج وموثقة", effect: "up", note: "سعر صفر محتمل مع بقاء خصم المدخلات" },
      ],
    },
    workedExample: {
      titleAr: "مقدم وخصم لاحق على عملية واحدة",
      scenarioLines: [
        "في 20 ديسمبر قبضت EMG مقدم 22,800.00 جنيه شامل (بنسبة 14%) لعقد صيانة يبدأ يناير.",
        "في فبراير نُفّذت أعمال بـ 60,000.00 صافي واتفق على خصم لاحق 5,000.00 صافي لعميل لعيب توقيت.",
        "المطلوب التوقيت الضريبي لكل حدث ومعالجة الخصم.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "استحقاق المقدم في ديسمبر", detailAr: "ضريبة المقدم = 22,800.00 − (22,800.00 ÷ 1.14 = 20,000.00) = 2,800.00 بتستحق في فترة ديسمبر (على فرض قاعدة القبض المقدم السارية)، بينما إيراد ديسمبر المحاسبي صفر لحد التنفيذ.", visualTag: "Dec VAT 2,800" },
        { stepNumber: 2, titleAr: "تنفيذ فبراير وتسوية المقدم", detailAr: "إيراد فبراير المحاسبي 60,000.00 ومخرجاته 8,400.00، بيُخصم منها ضريبة المقدم المستحقة سلفًا 2,800.00 في تسوية المركز حتى لا تتضاعف الضريبة على نفس القيمة.", visualTag: "Avoid Double" },
        { stepNumber: 3, titleAr: "الخصم اللاحق بإشعار دائن", detailAr: "إشعار دائن صافي 5,000.00 بضريبة 700.00 مرجعًا لفاتورة فبراير وسبب الخصم، بيخفّض مخرجات فترة اعتماده ولا تُعدّل فاتورة فبراير الأصلية ولا تُحذف.", visualTag: "Credit Note −700" },
      ],
      verificationAr: "تحقق: كل حدث دخل فترته بسبب واضح (قبض مقدم/تنفيذ/إشعار لاحق)، ولا عملية اتحسبت مرتين ولا فاتورة اتعدلت بأثر رجعي صامت.",
    },
    fadedExample: {
      promptAr: "عميل رجّع بضاعة بـ 11,400.00 شامل بعد شهرين من شرائها، والمحاسب حذف فاتورة البيع الأصلية من النظام. تقييم التصرف؟",
      givenSummaryLines: ["الفاتورة الأصلية صدرت إلكترونيًا واعتُمدت في إقرار شهرها.", "المردود حقيقي وموثق باستلام مخزني."],
      missingLabelAr: "اختر التقييم والمعالجة الصحيحة:",
      options: [
        { id: "A", labelAr: "الحذف مرفوض؛ الصحيح إشعار دائن مرجعي يخفّض المخرجات في فترة المردود", isCorrect: true },
        { id: "B", labelAr: "الحذف سليم لأنه بيلغي عملية اتعكست فعليًا", isCorrect: false, customNoteAr: "الفاتورة المعتمدة وثيقة ضريبية لا تُحذف؛ الانعكاس بيتم بمستند عكسي مرجعي قابل للتتبع." },
        { id: "C", labelAr: "نسيب الفاتورة ونسجل شراء جديد من العميل", isCorrect: false, customNoteAr: "تكييف المردود كشراء بيخلق موردًا ومخزونًا وهميين وبيضلّل المطابقة الثلاثية." },
      ],
      solutionExplain: tones(
        "الأصلية بتفضل شاهدة على البيع، والإشعار الدائن بيشهد على رجوعه — شاهدين برقمين لا حذف صامت.",
        "تُعالج المردودات والخصومات اللاحقة بإشعارات دائنة مرجعية تحفظ سلسلة التتبع الضريبي والمحاسبي.",
        "Returns adjust by referenced credit notes. Original invoices are never deleted.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_tax03_advance_vs_ifrs15",
        titleAr: "مقدم: ضريبة وإيراد بتوقيتين",
        scenarioAr: "قبضت شركة في مارس مقدم عقد 34,200.00 شامل (14%) لخدمة هتتنفذ في يونيو. الوصف الأدق في مارس؟",
        hintAr: "افصل ساعة الضريبة (قبض مقدم) عن ساعة IFRS 15 (وفاء بالأداء).",
        options: [
          { id: "A", labelAr: "ضريبة مستحقة محتملة 4,200.00 في مارس وإيراد محاسبي صفر حتى التنفيذ", isCorrect: true },
          { id: "B", labelAr: "إيراد وضريبة معًا 34,200.00 في مارس لأن الكاش دخل", isCorrect: false, customNoteAr: "خلطت الساعتين: القبض ممكن يحرّك الضريبة لكن الإيراد بيستنى تنفيذ الخدمة." },
          { id: "C", labelAr: "لا ضريبة ولا إيراد حتى يونيو بأي حال", isCorrect: false, customNoteAr: "أجّلت الاستحقاق الضريبي كمان رغم حدث القبض المقدم المرشح للاستحقاق المبكر." },
          { id: "D", labelAr: "إيراد 30,000.00 في مارس وضريبة مؤجلة ليونيو دايمًا", isCorrect: false, customNoteAr: "عكست التوقيتين: الإيراد هو اللي بيستنى التنفيذ هنا." },
        ],
        verificationLines: ["الشامل 34,200.00 ÷ 1.14 = صافي 30,000.00 وضريبة 4,200.00 بتوقيت القبض المرشح."],
        praise: tones("فصلت ساعة الضريبة عن ساعة الإيراد مظبوط.", "تمييز دقيق بين الاستحقاق الضريبي والاعتراف المحاسبي.", "Correct: Tax clock ≠ revenue clock on advances."),
      },
      {
        contextId: "ctx_tax03_service_export",
        titleAr: "خدمة لعميل غير مقيم",
        scenarioAr: "شركة مصرية قدّمت استشارة تحليل بيانات عن بُعد لعميل أجنبي بيستخدم النتائج كلها خارج مصر، بعقد وحوالة بنكية موثقة. أقرب معالجة؟",
        hintAr: "اسأل عن مكان الاستفادة الفعلية من الخدمة ومستندات إثبات التصدير الخدمي.",
        options: [
          { id: "A", labelAr: "مرشحة لتصدير خدمة بسعر الصفر بشروطها الموثقة مع بقاء خصم المدخلات", isCorrect: true },
          { id: "B", labelAr: "خاضعة 14% دائمًا لأن المؤدي في مصر", isCorrect: false, customNoteAr: "مكان المؤدي وحده مش الفيصل دايمًا؛ الاستفادة الفعلية ومكان العميل وشروط التصدير الخدمي بيحرّكوا المعاملة." },
          { id: "C", labelAr: "معفاة فبتفقد خصم مدخلاتها تلقائيًا", isCorrect: false, customNoteAr: "خلطت الصفر بالإعفاء: الصفر بيحافظ على الخصم والإعفاء بيحرقه." },
          { id: "D", labelAr: "خارج أي تتبع ضريبي فلا تُفوتر ولا تُقرّ", isCorrect: false, customNoteAr: "سعر الصفر معاملة ضريبية موثقة بتتفوتر وتتقرّ وتتحفظ مستنداتها مش بتختفي." },
        ],
        verificationLines: ["عميل غير مقيم + استفادة خارجية موثقة = مسار سعر صفر مش إعفاء."],
        praise: tones("ميّزت تصدير الخدمة عن الإعفاء ومكان الاستفادة.", "تصنيف مكان توريد خدمة عابرة سليم بشروطه.", "Correct: Documented service export path, zero rate not exemption."),
      },
    ],
    summary: tones(
      "قبل كام اسأل إمتى وفين: أسبق حدث بيختم الفترة، والمقدم بيحرّك الضريبة قبل الإيراد، والتعديل بإشعار لا بحذف.",
      "تُضبط ضريبة القيمة المضافة بتاريخ استحقاق وفترة ضريبية ومكان توريد موثقين، وتُعالج كل تعديلات لاحقة بإشعارات دائنة ومدينة مرجعية حافظة للتتبع.",
      "Earliest event sets the period. Advances split tax from revenue. Notes, never edits.",
    ),
    relatedCoaCodes: ["2030", "4010", "1030"],
    relatedGlossaryIds: [],
    autoSearchQuery: "تاريخ الاستحقاق الضريبي الفترة الضريبية الدفعات المقدمة مكان التوريد إشعار دائن مدين ضريبة القيمة المضافة مصر",
  },
];
