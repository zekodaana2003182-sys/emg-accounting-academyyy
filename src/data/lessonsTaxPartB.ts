/* ==========================================================================
   EMG Accounting Academy — Egyptian Taxes Track, Units 04-06
   Integrated returns & the e-invoicing system, imports/exports/deemed
   supplies, and income tax / withholding / real-estate taxes. Egyptian
   ETA rules only; rates live in src/config/taxPayrollConfig.ts.
   ========================================================================== */

import type { LessonDefinition, ToneCopy } from "../types/lesson";

function tones(colleague: string, calm_lecturer: string, direct_pro: string): ToneCopy {
  return { colleague, calm_lecturer, direct_pro };
}

export const LESSONS_TAX_PART_B: LessonDefinition[] = [
  /* --------------------- 04 · Integrated return & e-system --------------------- */
  {
    id: "lesson_tax_04_return_esystem",
    level: 2,
    order: 43,
    skillId: "skill_tax_04_return_esystem",
    skillTitleAr: "الإقرار الضريبي المتكامل والمنظومة الإلكترونية المصرية",
    skillTitleEn: "Integrated VAT Return & Egyptian E-System",
    titleAr: "الإقرار المتكامل والمنظومة الإلكترونية: من الدفتر للإقرار",
    titleEn: "The Integrated Return & E-System: From Ledgers to Filing",
    estimatedMinutes: 14,
    prerequisites: ["lesson_tax_03_timing_place"],
    objectivesAr: [
      "تبني إقرار فترة من دفاتر مبيعات ومشتريات ضريبية مطابقة للدفاتر المحاسبية.",
      "تفرّق بين الفاتورة الضريبية الإلكترونية والإيصال الإلكتروني ودور كل منهما وشروط سلامتهما.",
      "تعالج أنشطة مختلطة (خاضع ومعفى) في خصم المدخلات، وتصحح أخطاء إقرار وغرامات واعتراضات بمسارها، وتحل حالة فترتين برصيد دائن مرحّل.",
    ],
    objectivesEn: [
      "Build a period return from sales/purchase tax ledgers reconciled to the accounting books.",
      "Separate the electronic tax invoice from the electronic receipt and their validity conditions.",
      "Handle mixed activities in input credit, error correction, penalties and objections, and a two-period case with carried credit.",
    ],
    intro: tones(
      "الإقرار مش نموذج بيتملى آخر الشهر: هو صورة من دفاترك لو منظمة، وكابوس لو مشوشة. النهارده هنمشي من سجل المبيعات والمشتريات للفاتورة والإيصال الإلكتروني للإقرار نفسه، وهنقفل فترتين ورا بعض برصيد مرحّل.",
      "يتناول هذا الدرس بناء إقرار ضريبة القيمة المضافة المتكامل ومطابقته مع الدفاتر، ومنظومتي الفاتورة والإيصال الإلكترونيين المصريين، ومعالجة الأنشطة المختلطة وتصحيح الأخطاء والغرامات والاعتراضات الضريبية.",
      "A return is a photograph of your ledgers. E-invoice, e-receipt, books, and filing must all tell the same story.",
    ),
    corePointsAr: [
      "رحلة الإقرار: فواتير مبيعات إلكترونية مجمعة في سجل مبيعات ضريبي (مخرجات بصافي وتصنيف نسب)، وفواتير مشتريات ومدخلات مستوفية في سجل مشتريات، وتسوية بخصم/ترحيل/استرداد بحسب الحال، وكل رقم في الإقرار لازم يترجع لسطر دفتري ومستند.",
      "الفاتورة الضريبية الإلكترونية مستند B2B/B2G بمنظومة مصلحة الضرائب بتوقيع/ختم إلكتروني ورقم فريد وحالة سارية؛ والإيصال الإلكتروني لمبيعات المستهلك النهائي غالبًا (B2C) بشروط انضمام وتكامل نقاط بيع — والخلط بينهما أو قبول صورة ورقية/‏PDF بلا تحقق منظومة بيهدد الخصم والاعتماد.",
      "الأنشطة المختلطة: مدخلات مرتبطة مباشرة بخاضع تُخصم، وبمعفى لا تُخصم، والمشتركة بتتوزع بنسبة موضوعية موثقة (مثل نسبة توريدات خاضعة لإجمالي التوريدات) وبتتراجع دوريًا.",
      "خطأ الإقرار بيتصحح بمساره (إقرار معدل/تسوية بحسب نوعه واكتشافه)، والغرامات بتتناسب مع نوع المخالفة وتوقيت المبادرة بالتصحيح، والاعتراض بيحتاج ملف مستندي كامل لا مجرد رفض رقمي.",
    ],
    corePointsEn: [
      "Return journey: e-invoices into a sales tax ledger (outputs by rate), eligible purchase invoices into an inputs ledger, then net/remit/carry/refund — every filed number traces to a book line and a document.",
      "The e-tax invoice is the B2B/B2G ETA-system document (unique ID, e-signature/seal, valid status); the e-receipt mainly serves final-consumer (B2C) sales via integrated points of sale — a plain PDF proves neither.",
      "Mixed activities: directly-linked inputs follow their activity; shared inputs apportion by a documented objective ratio (e.g., taxable share of supplies) reviewed periodically.",
      "Return errors correct through their proper channel (amended return/settlement by type and discovery), penalties scale with the violation and self-correction timing, and objections stand on a full document file.",
    ],
    deskBridge: {
      studiedAr: "بناء الإقرار الضريبي ومطابقته والفاتورة والإيصال الإلكترونيان والأنشطة المختلطة والتصحيح.",
      inOfficeAr: "أي فاحص بيبدأ بثلاثية: إقرارك وسجل مبيعاتك ودفترك المحاسبي لو اختلفوا في رقم واحد بدأ التقدير.",
      documentHintAr: "مطابقة شهرية موقعة: إقرار ↔ سجلات ضريبية ↔ حساب 2030 دفتريًا بفروق مفسّرة.",
      mistakeToAvoidAr: "إدخال أرقام إقرار يدويًا من ذاكرة الشهر أو قبول PDF فاتورة دون تحقق حالتها على المنظومة.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الفاتورة الإلكترونية هي مستندك الرسمي المختوم عند الحكومة لحظة بلحظة، والإيصال الإلكتروني هو كعب بيع المستهلك المنظومي — واحد لشركات وواحد لجمهور، والاتنين أونلاين مش ورق متصور.",
        "تتكامل منظومة التحول الرقمي الضريبي المصري بين مستندات الأعمال البينية وإيصالات المستهلك النهائي في إطار تحقق لحظي من مصلحة الضرائب.",
        "E-invoice is the state's live-stamped B2B document; e-receipt is its B2C sibling. Screenshots are not proof.",
      ),
      simplerExample: tones(
        "فاتورة مخرجات عندك ومشتريات عند موردك الاتنين على المنظومة بأرقام فريدة: خصمك بيتبني على تطابق منظومي مش على ورقة وصلتك واتساب.",
        "يعتمد خصم المدخلات واعتماد المخرجات على مستندات إلكترونية سارية قابلة للتحقق على منظومة المصلحة.",
        "Valid unique-ID system documents carry the credit — chat photos do not.",
      ),
      stepByStep: {
        colleague: ["اجمع مخرجات الفترة من سجل مبيعاتك مصنفة بالنسب.", "افحص مدخلاتك مستند مستند على المنظومة واربطها بنشاطها.", "وزّع المشتركة بنسبة موثقة واعمل تسوية المركز.", "طابق الإقرار مع 2030 ومع الدفاتر ووثّق أي فرق بسبب."],
        calm_lecturer: ["لخّص توريدات الفترة الخاضعة والصفرية والمعفاة من سجلاتها.", "تحقق من أهلية كل مدخلة للخصم الكلي أو النسبي.", "احسب المركز الصافي والتوريد أو الترحيل أو الاسترداد المستحق.", "أجرِ مطابقة ثلاثية بين الإقرار والسجلات والدفاتر قبل التقديم."],
        direct_pro: ["1. Outputs by rate from sales ledger.", "2. Verify each input on the system.", "3. Apportion shared, settle position.", "4. Reconcile return ↔ ledgers ↔ GL 2030."],
      },
      impactTable: [
        { label: "فاتورة شراء PDF بلا تحقق منظومة", effect: "down", note: "خصم مهدد بالرفض عند الفحص" },
        { label: "مدخلات مشتركة بلا نسبة موثقة", effect: "down", note: "خصم كلي مرفوض غالبًا عند النزاع" },
        { label: "مطابقة شهرية موقعة قبل الإقرار", effect: "up", note: "فروق بتتكشف رخيصة بدري" },
      ],
    },
    workedExample: {
      titleAr: "حالة إقرار متكاملة على فترتين برصيد دائن مرحّل",
      scenarioLines: [
        "يناير: مخرجات 30,000.00، مدخلات خاضعة سليمة 42,000.00 (منها مشتركة 10,000.00 لنشاط مختلط بنسبة خاضع 80%).",
        "فبراير: مخرجات 50,000.00، مدخلات سليمة جديدة 20,000.00 بلا مشتركة جديدة.",
        "المطلوب إقرارا الفترتين وتسلسل الرصيد المرحّل بينهما.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "يناير: خصم مختلط ومركز دائن", detailAr: "مدخلات مباشرة خاضعة = 32,000.00 + مشتركة قابلة = 10,000.00 × 80% = 8,000.00 ← إجمالي خصم 40,000.00. المركز = 30,000.00 − 40,000.00 = رصيد دائن مرحّل 10,000.00 ولا توريد.", visualTag: "Jan Credit 10,000" },
        { stepNumber: 2, titleAr: "فبراير: امتصاص الرصيد المرحّل", detailAr: "مركز فبراير قبل الترحيل = 50,000.00 − 20,000.00 = 30,000.00 مستحق؛ بيُخصم منه الرصيد الدائن المرحّل 10,000.00 فيُورّد فعليًا 20,000.00 بس.", visualTag: "Feb Remit 20,000" },
        { stepNumber: 3, titleAr: "مطابقة دفترية للفترتين", detailAr: "حساب 2030 لازم يطابق القصة: يناير أغلق بمدين ضريبي (رصيد لصالحنا) 10,000.00 اترحل، وفبراير حركة مخرجات ومدخلات وسداد 20,000.00 موثقة بإيصاله — أي رقم إقرار بلا مقابل دفتري نقطة فحص فورية.", visualTag: "Reconciled" },
      ],
      verificationAr: "تحقق عبر الفترتين: إجمالي المخرجات 80,000.00 − إجمالي الخصم المسموح 60,000.00 = 20,000.00 وهو بالضبط ما اتورد كاش مرة واحدة في فبراير.",
    },
    fadedExample: {
      promptAr: "اكتشفت بعد تقديم إقرار مارس إن فاتورة مشتريات سليمة بـ 2,800.00 ضريبة لم تُخصم سهوًا. التصرف السليم؟",
      givenSummaryLines: ["الفاتورة إلكترونية سارية ومرتبطة بنشاط خاضع.", "الإقرار اتقدم فعلًا واتقفلت فترته إجرائيًا."],
      missingLabelAr: "اختر مسار التصحيح الصحيح:",
      options: [
        { id: "A", labelAr: "تصحيح بالمسار الرسمي للإقرارات (معدل/تسوية بحسب الحال) مع حفظ الفاتورة وسبب السهو", isCorrect: true },
        { id: "B", labelAr: "نضيفها صامتة في إقرار الشهر الجاي كأنها بتاعته", isCorrect: false, customNoteAr: "نقل خصم بين الفترات بلا مسار تصحيح بيخلق فرق مطابقة وفترة مفتعلة عند الفحص." },
        { id: "C", labelAr: "ننساها لأن مبلغها صغير نسبيًا", isCorrect: false, customNoteAr: "الإهمال الاختياري لحق موثق خسارة مالية وقرار بيحتاج توثيق مش نسيان." },
      ],
      solutionExplain: tones(
        "كل فترة ليها إقرارها: بنصحح بالمسار الرسمي ونوثّق السبب بدل ترحيل صامت بين الفترات.",
        "تُصحح أخطاء الإقرارات عبر قنوات التعديل والتسوية الرسمية مع توثيق المستند وسبب الخطأ وتوقيته.",
        "Correct through the official amendment path — never smuggle across periods.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_tax04_mixed_apportion",
        titleAr: "توزيع مدخلات مشتركة لنشاط مختلط",
        scenarioAr: "مدخلات مشتركة 50,000.00 (كهرباء وإيجار منشأة مختلطة)، ونسبة التوريدات الخاضعة الموثقة 70% من الإجمالي. كم يُخصم منها؟",
        hintAr: "المشترك بيتوزع بنسبة موضوعية موثقة لا بيُخصم كله ولا بيتلغي كله.",
        options: [
          { id: "A", labelAr: "35,000.00 بنسبة الـ 70% الخاضعة", isCorrect: true },
          { id: "B", labelAr: "50,000.00 كاملة لأن أغلب النشاط خاضع", isCorrect: false, customNoteAr: "الأغلبية لا تلغي حصة النشاط المعفى من المدخلات المشتركة." },
          { id: "C", labelAr: "صفر لأنها غير مرتبطة مباشرة", isCorrect: false, customNoteAr: "غياب الارتباط المباشر بيحوّلها لتوزيع نسبي مش لإلغاء كلي." },
          { id: "D", labelAr: "25,000.00 بالنصف دايمًا", isCorrect: false, customNoteAr: "النصف قاعدة وهمية؛ النسبة من واقع توريدات الفترة الموثق." },
        ],
        verificationLines: ["الخصم المشترك = 50,000.00 × 70% = 35,000.00."],
        praise: tones("وزّعت المشترك بنسبته الموثقة مظبوط.", "توزيع مدخلات مختلطة سليم بنسبة موضوعية.", "Correct: Apportioned input credit 35,000."),
      },
      {
        contextId: "ctx_tax04_ereceipt_vs_invoice",
        titleAr: "فاتورة إلكترونية أم إيصال إلكتروني؟",
        scenarioAr: "بيع محل تجزئة لمستهلك نهائي من نقطة بيع مرتبطة بالمنظومة، وبيع شركة لشركة أخرى بعقد توريد. التوصيف الصحيح للمستندين؟",
        hintAr: "اسأل عن طبيعة الطرف المستلم: مستهلك نهائي ولا منشأة بخصم وتتبع B2B؟",
        options: [
          { id: "A", labelAr: "بيع المستهلك بإيصال إلكتروني، وبين الشركات بفاتورة ضريبية إلكترونية", isCorrect: true },
          { id: "B", labelAr: "الاتنين إيصال إلكتروني لأنه أسرع", isCorrect: false, customNoteAr: "معاملات الشركات تحتاج فاتورة ضريبية إلكترونية كاملة البيانات لسلسلة الخصم والاعتماد." },
          { id: "C", labelAr: "الاتنين ورقي طالما فيه ختم حي", isCorrect: false, customNoteAr: "الختم الحي مش بديل منظومي؛ الاعتماد والخصم بيتبنوا على مستندات المنظومة السارية." },
          { id: "D", labelAr: "بيع المستهلك لا يحتاج أي مستند منظومي غالبًا", isCorrect: false, customNoteAr: "نقاط البيع المرتبطة بتصدر إيصالات إلكترونية لمعاملات المستهلك وفق منظومتها." },
        ],
        verificationLines: ["B2C بنقطة بيع = إيصال إلكتروني؛ B2B = فاتورة ضريبية إلكترونية."],
        praise: tones("فرّقت بين مستند المستهلك ومستند الشركات صح.", "توصيف منظومي سليم للفاتورة والإيصال الإلكترونيين.", "Correct: E-receipt for B2C, e-invoice for B2B."),
      },
    ],
    summary: tones(
      "إقرارك صورة دفاترك: طابق التلاتة كل شهر، ووثّق كل خصم بمستند منظومي ونسبة مختلطة معلنة.",
      "يُبنى الإقرار الضريبي المتكامل على سجلات ضريبية مطابقة للدفاتر مع منظومة فوترة إلكترونية موثقة ومعالجة نسبية للأنشطة المختلطة وتصحيح رسمي للأخطاء.",
      "Return = ledgers = GL, verified on-system, apportioned where mixed.",
    ),
    relatedCoaCodes: ["2030", "4010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "الإقرار الضريبي ضريبة القيمة المضافة الفاتورة الإلكترونية الإيصال الإلكتروني أنشطة مختلطة خصم المدخلات مصر",
  },

  /* --------------------- 05 · Imports, exports, deemed --------------------- */
  {
    id: "lesson_tax_05_imports_exports",
    level: 2,
    order: 44,
    skillId: "skill_tax_05_imports_exports",
    skillTitleAr: "الاستيراد والتصدير والتوريد المفترض والتالف",
    skillTitleEn: "Imports, Exports, Deemed Supplies & Damaged Goods (Egypt VAT)",
    titleAr: "الاستيراد والتصدير والتالف: حدود الخضوع وسعر الصفر",
    titleEn: "Imports, Exports & Damaged Goods: Scope Edges & Zero Rating",
    estimatedMinutes: 13,
    prerequisites: ["lesson_tax_04_return_esystem"],
    objectivesAr: [
      "تعالج التوريد المفترض: استخدام أصول/سلع النشاط لأغراض خاصة أو توزيع مجاني وحدوده.",
      "تحل حالة استيراد سلعي كاملة: وعاء جمركي وتكلفة وضريبة مدخلات وهامش بيع.",
      "تطبّق الاحتساب العكسي على خدمات مستوردة، ومعالجة التصدير والمشتريات المسجلة والتالف بأنواعه.",
    ],
    objectivesEn: [
      "Account for deemed supplies: business assets/goods diverted to private or free use.",
      "Solve a full goods-import case: customs base, landed cost, input VAT, and selling margin.",
      "Apply reverse charge to imported services, and treat exports, recorded purchases, and damaged goods.",
    ],
    intro: tones(
      "الضريبة بتحب الحدود: سلعة دخلت من بره، وخدمة جات من شركة أجنبية، وبضاعة من مخزنك راحت لاستخدام شخصي أو تلفت. النهارده هنمشي على حدود الخضوع واحدة واحدة بحالات محسوبة.",
      "يتناول هذا الدرس المعالجات الحدّية في ضريبة القيمة المضافة المصرية: التوريد المفترض لأصول وسلع النشاط، وضريبة الاستيراد السلعي والاحتساب العكسي للخدمات المستوردة، ونظام التصدير بسعر الصفر، ومعالجة التالف والمشتريات المسجلة.",
      "Scope edges decide tax: imports in, services reverse-charged, private use deemed supplied, exports zero-rated, damage classified.",
    ),
    corePointsAr: [
      "التوريد المفترض: تحويل سلع/أصول النشاط لاستخدام شخصي أو توزيع مجاني ترويجي خارج مسار بيع عادي ممكن يُعامل توريدًا خاضعًا بقيمة سوقية عادلة لأنه استهلك خصم مدخلات من قبل، والاستثناءات والحدود بحسب طبيعة الاستخدام والتوثيق.",
      "الاستيراد السلعي: ضريبة بتتحسب على وعاء جمركي (قيمة جمركية + رسوم وضرائب جمركية مستحقة بحسب الحال) عند الإفراج، وبتتخصم كمدخلات للمسجل المرتبط بنشاط خاضع، وبتدخل في تكلفة الوارد المحاسبية بحسب قابليتها للخصم من عدمه.",
      "الخدمات المستوردة من غير مقيم لمسجل مصري بيطبق عليها غالبًا الاحتساب العكسي: المستفيد المصري بيحسب الضريبة على نفسه كمخرجات وبيخصمها كمدخلات لو نشاطه خاضع، فالأثر النقدي صفر غالبًا والأثر الإقراري إلزامي الظهور.",
      "التصدير الموثق بسعر الصفر مع استرداد/خصم مدخلاته، والمشتريات المسجلة (شراء من مسجل بفاتورة سليمة) أساس أي خصم، والتالف: تلف قبل/أثناء الإنتاج ضمن طبيعة التشغيل بيعالج عبر تكلفته ومدخلاته بحسب سببه وتوثيقه، وتلف بيعي/هدايا ترويجية ممكن يقلب توريدًا مفترضًا لو خرج من مسار البيع الخاضع.",
    ],
    corePointsEn: [
      "Deemed supply: diverting business goods/assets to private or free promotional use can be taxed at open-market value because input credit was claimed on them.",
      "Goods imports: VAT on the customs base at release, creditable for a registered taxable business; its cost treatment follows creditability.",
      "Imported services by a non-resident to an Egyptian registrant usually reverse-charge: self-assess output and (if taxable) deduct input — often cash-neutral, never invisible.",
      "Documented exports zero-rate with input recovery; recorded purchases from registrants ground any credit; damage treatment follows cause and documentation, and promotional giveaways may become deemed supplies.",
    ],
    deskBridge: {
      studiedAr: "التوريد المفترض وضريبة الاستيراد والاحتساب العكسي والتصدير والتالف.",
      inOfficeAr: "أي حركة مخزون بلا فاتورة بيع (هدية، عينة، استخدام داخلي، تلف) لازم تسأل: دي ليها ظل ضريبي ولا لأ؟",
      documentHintAr: "مستند إفراج جمركي + فاتورة مورد أجنبي + إثبات احتساب عكسي بالإقرار + محاضر تلف موثقة.",
      mistakeToAvoidAr: "اعتبار أي خروج مخزون غير بيعي «خارج الضريبة» تلقائيًا، أو نسيان إظهار الاحتساب العكسي لأنه صفر نقديًا غالبًا.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الاحتساب العكسي زي ما تمسك ميكروفونين: بتعلن الضريبة كمورد أجنبي وهمي وبتخصمها كمصري في نفس اللحظة — الصوت بيعدي عشان الفحص يشوفه مش عشان تدفع مرتين.",
        "ينقل الاحتساب العكسي واجب المحاسبة عن ضريبة الخدمات المستوردة إلى المستفيد المحلي لضمان ظهورها في منظومة الخصم والإقرار.",
        "Reverse charge: announce it as output, deduct it as input — visible, usually cash-neutral.",
      ),
      simplerExample: tones(
        "خدمة أجنبية بـ 100,000: بتحسب 14,000 مخرجات احتساب عكسي وبتخصم 14,000 مدخلات لو نشاطك خاضع: الكاش صفر والإقرار شاف العملية.",
        "يتعادل أثر الاحتساب العكسي نقديًا للأنشطة الخاضعة بالكامل مع بقاء واجب الإظهار والمستندات.",
        "100k imported service: +14k output, −14k input, zero cash, full visibility.",
      ),
      stepByStep: {
        colleague: ["صنّف الحركة: استيراد ولا تصدير ولا مفترض ولا تلف.", "للاستيراد: ابنِ الوعاء الجمركي واحسب ضريبته وخصمها.", "للخدمة المستوردة: احتسب عكسيًا وأظهر الطرفين.", "للتلف والمجاني: وثّق السبب وحدد لو فيه توريد مفترض."],
        calm_lecturer: ["حدد طبيعة العملية العابرة أو الحدّية وقاعدتها.", "احسب وعاء وضريبة الاستيراد أو الاحتساب العكسي.", "تحقق من شروط سعر صفر التصدير وخصم مدخلاته.", "وثّق معالجة التالف والمفترض بمحاضر ومستندات."],
        direct_pro: ["1. Classify the edge case first.", "2. Import base & credit, or reverse charge both sides.", "3. Evidence zero-rated exports.", "4. Document damage deemed-supply calls."],
      },
      impactTable: [
        { label: "هدايا ترويجية من مخزون مخصوم", effect: "down", note: "مرشحة لتوريد مفترض بقيمة عادلة" },
        { label: "خدمة مستوردة بنشاط خاضع كليًا", effect: "none", note: "احتساب عكسي متعادل نقديًا وواجب الظهور" },
        { label: "تصدير موثق بمستندات شحن", effect: "up", note: "سعر صفر مع استرداد/خصم مدخلات" },
      ],
    },
    workedExample: {
      titleAr: "حالة استيراد محلولة: وعاء وتكلفة وضريبة وهامش",
      scenarioLines: [
        "استوردت EMG أجهزة بقيمة جمركية معادلة 400,000.00 جنيه، ورسوم جمركية وضرائب إفراج مستحقة 40,000.00 (لأغراض المثال).",
        "ضريبة قيمة مضافة على الوعاء الجمركي بنسبة 14%، ومصاريف تخليص ونقل داخلي 10,000.00.",
        "المطلوب ضريبة الاستيراد، وتكلفة الوارد للهامش، وسعر بيع بهامش مستهدف 25% على التكلفة.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "الوعاء وضريبة الاستيراد", detailAr: "الوعاء = 400,000.00 + 40,000.00 = 440,000.00؛ ضريبة الاستيراد = 440,000.00 × 14% = 61,600.00، وبتتخصم كمدخلات لنشاط EMG الخاضع فلا تدخل تكلفة المخزون.", visualTag: "Import VAT 61,600" },
        { stepNumber: 2, titleAr: "تكلفة الوارد المحاسبية", detailAr: "تكلفة الوارد = 400,000.00 + 40,000.00 + 10,000.00 = 450,000.00 (من غير الضريبة القابلة للخصم). ولو كانت غير قابلة للخصم لنشاط معفى لدخلت التكلفة ورفعتها.", visualTag: "Landed 450,000" },
        { stepNumber: 3, titleAr: "سعر البيع بهامش مستهدف", detailAr: "لهامش 25% على السعر: السعر الصافي = 450,000.00 ÷ (1 − 0.25) = 600,000.00، وبهامش ربح 150,000.00 قبل أي مصاريف تشغيل، وضريبة بيعه بتتحسب مخرجات منفصلة على المشتري.", visualTag: "Price 600,000" },
      ],
      verificationAr: "تحقق: الضريبة 61,600 اتفصلت كأصل قابل للخصم مش تكلفة، والتكلفة 450,000 اتبنت من جمركي ورسوم ونقل، والسعر اتحقق عكسيًا: (600,000 − 450,000) ÷ 600,000 = 25% هامش فعلي.",
    },
    fadedExample: {
      promptAr: "مدير سحب من مخزون الشركة أجهزة بـ 30,000.00 تكلفة ووزعها هدايا ترويجية على عملاء من غير أي معالجة، وكانت مدخلاتها مخصومة قبل كده. تقييمك؟",
      givenSummaryLines: ["الأجهزة خرجت من مخزون نشاط خاضع بلا بيع.", "ضريبة مدخلاتها اتخصمت وقت شرائها."],
      missingLabelAr: "اختر التقييم الضريبي الأقرب:",
      options: [
        { id: "A", labelAr: "مرشحة لتوريد مفترض خاضع بقيمة سوقية عادلة لأنها استهلاك نهائي بلا مقابل بعد خصم مدخلات", isCorrect: true },
        { id: "B", labelAr: "خارج الضريبة تمامًا لأن مفيش فاتورة بيع", isCorrect: false, customNoteAr: "غياب فاتورة بيع لا يلغي التوريد المفترض لسلع خرجت من مسار الخضوع بعد خصم ضريبي." },
        { id: "C", labelAr: "تُعالج كمردودات مشتريات للمورد", isCorrect: false, customNoteAr: "مفيش رجوع لمورد أصلًا؛ دي هدايا لعملاء من مخزون الشركة نفسه." },
      ],
      solutionExplain: tones(
        "اللي اتخصم وهو داخل بيرجع يتحاسب وهو خارج لاستخدام نهائي مجاني: ده قلب فكرة التوريد المفترض.",
        "قد يُعامل تحويل سلع النشاط لاستخدام نهائي غير بيعي توريدًا مفترضًا خاضعًا حفاظًا على سلسلة الخصم.",
        "Credited goods diverted to free final use can be deemed supplied.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_tax05_reverse_charge",
        titleAr: "احتساب عكسي لخدمة مستوردة",
        scenarioAr: "شركة مصرية مسجلة نشاطها خاضع بالكامل استلمت خدمة استشارية من مقدّم غير مقيم بـ 150,000.00. المعالجة والأثر النقدي؟",
        hintAr: "المستفيد المصري بيحاسب نفسه بالطرفين لو نشاطه خاضع.",
        options: [
          { id: "A", labelAr: "مخرجات احتساب عكسي 21,000.00 ومدخلات بنفس القيمة قابلة للخصم، والأثر النقدي غالبًا صفر مع واجب إظهار", isCorrect: true },
          { id: "B", labelAr: "لا إظهار لأن المورد أجنبي ومفيش فاتورة مصرية", isCorrect: false, customNoteAr: "غياب فاتورة مصرية هو سبب الاحتساب العكسي نفسه مش سبب اختفائه." },
          { id: "C", labelAr: "دفع 21,000.00 إضافية نقدًا فوق أتعاب الخدمة دايمًا", isCorrect: false, customNoteAr: "لنشاط خاضع بالكامل الخصم المقابل بيعادل المخرجات فمفيش تكلفة ضريبية صافية غالبًا." },
          { id: "D", labelAr: "تُعامل الخدمة معفاة فتُحظر أي مدخلات مرتبطة", isCorrect: false, customNoteAr: "الاحتساب العكسي آلية خضوع وإظهار مش إعفاء ولا حظر خصم تلقائي." },
        ],
        verificationLines: ["150,000.00 × 14% = 21,000.00 بطرفين متعادلين لنشاط خاضع."],
        praise: tones("طبّقت الاحتساب العكسي بطرفيه وبأثره الصح.", "معالجة خدمة مستوردة سليمة إظهارًا وخصمًا.", "Correct: Reverse charge both sides, cash-neutral here."),
      },
      {
        contextId: "ctx_tax05_export_zero",
        titleAr: "تصدير موثق ومخزون تالف",
        scenarioAr: "صدّرت EMG بضاعة بمستندات شحن كاملة، وفي نفس الشهر تلف مخزون 12,000.00 بحريق موثّق بمحضر رسمي قبل بيعه. أقرب وصف للمعالجتين؟",
        hintAr: "افصل عملية التصدير الموثقة عن واقعة التلف الموثقة وسببها.",
        options: [
          { id: "A", labelAr: "التصدير بسعر الصفر مع خصم/استرداد مدخلاته، والتلف الموثق يُعالج عبر تكلفته ومحضره دون بيعه أو خصم مكرر", isCorrect: true },
          { id: "B", labelAr: "التصدير معفى فلا خصم، والتلف يُباع تقديريًا لتوليد مخرجات", isCorrect: false, customNoteAr: "خلطت الصفر بالإعفاء، واخترعت بيعًا لتلف محروق موثّق لا يصلح توريدًا بيعيًا." },
          { id: "C", labelAr: "الاتنين خارج الضريبة فلا إظهار لأي منهما", isCorrect: false, customNoteAr: "الصفر معاملة داخل المنظومة بمستندات وإقرار، والتلف له أثر مخزون ومدخلات موثق." },
          { id: "D", labelAr: "نضيف التالف لقيمة الصادرات تعويضًا", isCorrect: false, customNoteAr: "دمج واقعتين مختلفتين في رقم واحد بيضلّل الإقرار والمخزون معًا." },
        ],
        verificationLines: ["تصدير موثق = صفر بخصم؛ وتلف موثق = معالجة تكلفة/مدخلات بسببها لا بيع وهمي."],
        praise: tones("فصلت التصدير عن التلف وعالجت كل واحد بقاعدته.", "معالجتان حدّيتان سليمتان وموثقتان.", "Correct: Zero-rated export; documented damage on its own track."),
      },
    ],
    summary: tones(
      "على الحدود اسأل: دخلت ولا خرجت ولا اتحوّلت ولا تلفت؟ وكل إجابة ليها وعاء وإظهار ومستند.",
      "تُضبط المعالجات الحدّية في VAT المصرية بتصنيف دقيق للاستيراد والاحتساب العكسي والتصدير الموثق والتوريد المفترض والتالف بحسب سببه وتوثيقه.",
      "Classify the edge first: import, reverse charge, export, deemed, or damage — then tax it.",
    ),
    relatedCoaCodes: ["2030", "1040", "4010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "الاستيراد ضريبة القيمة المضافة الاحتساب العكسي التصدير سعر الصفر التوريد المفترض التالف مصر",
  },

  /* --------------------- 06 · Income tax & withholding --------------------- */
  {
    id: "lesson_tax_06_income_withholding",
    level: 3,
    order: 45,
    skillId: "skill_tax_06_income_withholding",
    skillTitleAr: "ضريبة الدخل والخصم والتحصيل وضرائب العقارات في مصر",
    skillTitleEn: "Egyptian Income Tax, Withholding & Real-Estate Taxes",
    titleAr: "ضريبة الدخل والخصم والتحصيل والعقارات: منظومة أوسع من VAT",
    titleEn: "Beyond VAT: Income Tax, Withholding at Source & Real-Estate Taxes",
    estimatedMinutes: 14,
    prerequisites: ["lesson_tax_05_imports_exports", "lesson_3_deferred_tax"],
    objectivesAr: [
      "تفرّق بين الربح المحاسبي والوعاء الضريبي الخاضع ومصروفات واجبة الخصم وأخرى مرفوضة ضريبيًا وتربطها بالمؤجلة.",
      "تطبّق فكرة الخصم والتحصيل تحت حساب الضريبة بقيود البائع والمشتري وتسويتها مع المستحق النهائي.",
      "تفرّق بين ضريبة إيراد تأجير العقار وضريبة التصرف في العقار وعلاقة كل منهما بـ VAT في مصر، مع إحالة كسب عمل الأفراد لمسار الرواتب.",
    ],
    objectivesEn: [
      "Separate accounting profit from the taxable base, deductible vs non-deductible expenses, tied to deferred tax.",
      "Apply withholding/collection at source with seller and buyer entries and final settlement.",
      "Distinguish rental-income tax from real-estate disposal tax and each one's VAT relation in Egypt, deferring employment income to the Payroll track.",
    ],
    intro: tones(
      "VAT كانت ضريبة واحدة في منظومة أكبر: دخل شركات بيتظبط من ربح محاسبي لوعاء ضريبي، وفلوس بتتخصم تحت الحساب وانت بتدفع، وعقار بيأجر غير عقار بيتباع. النهارده هنختم المسار بخريطة المنظومة المصرية كاملة من غير خلط.",
      "يتناول هذا الدرس ضريبة دخل الأشخاص الاعتبارية في مصر من الربح المحاسبي إلى الوعاء الخاضع والمصروفات المقبولة والمرفوضة وصلتها بالضريبة المؤجلة، ونظام الخصم والتحصيل تحت حساب الضريبة بقيوده وتسويته، والفرق بين ضريبة إيراد التأجير وضريبة التصرفات العقارية وعلاقتهما بضريبة القيمة المضافة.",
      "Egyptian tax is a system: income-tax base adjustments, withholding as advance collection, and rent-vs-disposal property taxes — each in its own lane.",
    ),
    corePointsAr: [
      "الوعاء الضريبي للشركات بيبدأ من الربح المحاسبي وبيتعدل: بنضيف مصروفات مرفوضة ضريبيًا (غير موثقة/غير مرتبطة بالنشاط/غرامات ومخالفات بحسب الحال) وبنخصم إيرادات معفاة أو معالجة خاصة، وبسعر الشركات التعليمي في إعداداتنا 22.5% — وأي فرق توقيت بين الاعترافين بيولّد ضريبة مؤجلة (راجع درسها في المالية).",
      "ضريبة دخل الأشخاص الطبيعيين على المرتبات والأجور هي «كسب العمل» بتفاصيل إعفاءاتها وشرائحها، ومكانها المخصص مسار الرواتب والتأمينات؛ وضريبة المهن الحرة والنشاط التجاري للأفراد ليها قواعد إقرار ودفاتر/تقدير بحسب الحال لا تُختزل في نسبة واحدة.",
      "الخصم والتحصيل تحت حساب الضريبة: المشتري/الدافع المؤهل بيخصم نسبة مقررة بحسب طبيعة المعاملة من مستحق المورد/المستفيد وبيورّدها للمصلحة لحسابه، فهي دفعة مقدمة من ضريبته مش إيراد للمشتري ولا خصم تعاقدي من حق المورد؛ وبتتسوى في إقرار/تسوية المستفيد النهائية مقابل مستحقه الكلي بشهادات خصم موثقة.",
      "تأجير العقار بيخضع إيراده لضريبة دخل (إيراد ثروة عقارية/نشاط بحسب الصورة) مع قواعد خصم تكاليف بنسب/إثبات بحسب الحال، أما التصرف في العقار (بيع) فله ضريبة تصرفات عقارية بنسبة مقررة على قيمة التصرف بشروط وإعفاءات قانونية، وعلاقتهما بـ VAT منفصلة: التأجير السكني غالبًا خارج/معفى بحسب القانون، والتصرفات ليست توريد VAT في ذاتها، بينما أنشطة تطوير/بيع تجاري منظمة ممكن تدخل منظومات مختلفة بحسب طبيعتها — فلا تُدمج الضرائب الثلاث في رقم واحد.",
    ],
    corePointsEn: [
      "Corporate taxable base starts from accounting profit: add back non-deductible items (undocumented, non-business, penalties as applicable), deduct exempt/specially-treated income, at the educational 22.5% corporate rate — timing gaps feed deferred tax (see Financial track).",
      "Individuals' salary tax is employment income (كسب العمل) with its own exemptions and brackets, owned by the Payroll track; freelance/business individuals follow their own filing and books/assessment routes.",
      "Withholding/collection at source: a qualified payer deducts a transaction-specific statutory percentage from the payee, remits it to the ETA for the payee's account — an advance tax payment, not buyer income nor a contractual discount — settled against final liability with withholding certificates.",
      "Renting property taxes its income (real-estate wealth/activity lanes as applicable), while selling property carries a separate disposal tax on the transaction value with its own conditions/exemptions; residential letting is generally outside/exempt from VAT and disposals are not VAT supplies in themselves — never blend the three taxes.",
    ],
    deskBridge: {
      studiedAr: "الوعاء الضريبي للشركات والخصم والتحصيل تحت الحساب وضريبتا التأجير والتصرف العقاري.",
      inOfficeAr: "ثلاثة أسئلة بتتخلط يوميًا: دي ضريبة دخل ولا خصم تحت الحساب؟ والعقار ده إيجار ولا تصرف؟ والإجابة بتغيّر النسبة والوعاء والمستند كليًا.",
      documentHintAr: "تسوية ربح محاسبي لوعاء ضريبي موقعة + شهادات خصم تحت الحساب + عقود إيجار/تصرف موثقة بطبيعتها.",
      mistakeToAvoidAr: "اعتبار أي مبلغ مخصوم من مورد إيرادًا للمشتري، أو معاملة بيع عقار كأنه إيراد تأجير شهري، أو خلط أي منهما بفاتورة VAT.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الخصم تحت الحساب زي ما تحجز جزء من مرتب مقاول عندك وتدفعه للضرائب باسمه: الفلوس مش بتاعتك ولا خصم من أجره، دي دفعة من حساب ضريبته هيتصفى بيها آخر السنة.",
        "يعمل الخصم والتحصيل كآلية تحصيل مقدم لحساب المستفيد الضريبي يورّدها الدافع للمصلحة وتُسوّى مقابل مستحقه النهائي الموثق.",
        "Withholding is paying part of his tax in his name — never your income, never his discount.",
      ),
      simplerExample: tones(
        "مورد مستحق 100,000 وخصم تحت الحساب 3,000 كمثال تعليمي: بياخد 97,000 كاش وشهادة خصم 3,000 هتتخصم من ضريبته النهائية، وانت بتورّد الـ 3,000 للمصلحة.",
        "يُدفع للمستفيد صافي المستحق بعد الخصم المقرر مع شهادة تثبت الدفعة المقدمة لحسابه الضريبي.",
        "Owed 100k, withheld 3k: pay 97k cash + 3k certificate toward his final tax.",
      ),
      stepByStep: {
        colleague: ["حدد نوع الضريبة الأول: دخل ولا خصم تحت حساب ولا عقارية ولا VAT.", "للدخل: امشِ من ربح محاسبي لتعديلات وعاء موثقة.", "للخصم: احسب النسبة بحسب المعاملة وورّد وادّي شهادة.", "للعقار: فرّق إيراد تأجير متكرر من تصرف بيع نهائي."],
        calm_lecturer: ["صنّف الواقعة في منظومتها الضريبية الصحيحة قبل أي نسبة.", "سوِّ الربح المحاسبي إلى الوعاء الخاضع بتعديلات موثقة.", "طبّق الخصم والتحصيل كدفعة مقدمة موثقة الشهادات.", "عالج إيرادات وتصرفات العقارات كلٍّ بقاعدتها المستقلة عن VAT."],
        direct_pro: ["1. Name the tax before the rate.", "2. Book profit → taxable base by adjustments.", "3. Withhold, remit, certify, settle.", "4. Rent income ≠ disposal ≠ VAT."],
      },
      impactTable: [
        { label: "مصروف غرامة مرفوض ضريبيًا", effect: "up", note: "بيتضاف للوعاء فوق الربح المحاسبي" },
        { label: "خصم تحت الحساب من مورد", effect: "none", note: "لا إيراد للمشتري ولا نقصًا من حق المورد الكلي" },
        { label: "بيع عقار اتعامل كإيجار", effect: "down", note: "وعاء ونسبة ومستندات كلها غلط" },
      ],
    },
    workedExample: {
      titleAr: "من الربح المحاسبي للوعاء وتسوية خصم تحت الحساب",
      scenarioLines: [
        "ربح محاسبي لشركة EMG قبل الضريبة: 800,000.00 جنيه.",
        "مصروفات مرفوضة ضريبيًا موثقة في التسوية: 60,000.00، وإيراد معفى قانونًا: 20,000.00. وسعر الشركات التعليمي 22.5%.",
        "وخلال السنة اتخصم على الشركة تحت الحساب بشهادات موثقة: 25,000.00.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "الوعاء الضريبي الخاضع", detailAr: "الوعاء = 800,000.00 + 60,000.00 − 20,000.00 = 840,000.00 جنيه بعد تعديلات الرفض والإعفاء الموثقة بندًا بندًا.", visualTag: "Base 840,000" },
        { stepNumber: 2, titleAr: "الضريبة المستحقة الكلية", detailAr: "المستحق = 840,000.00 × 22.5% = 189,000.00 جنيه هو ضريبة السنة الكلية قبل أي دفعات مقدمة.", visualTag: "Tax 189,000" },
        { stepNumber: 3, titleAr: "التسوية بالخصم تحت الحساب", detailAr: "الباقي عند التسوية = 189,000.00 − 25,000.00 شهادات خصم = 164,000.00 يُسدد/يُسوّى، والـ 25,000.00 لم تكن إيرادًا لحد ولا خصمًا تعاقديًا من مستحق مورد.", visualTag: "Settle 164,000" },
      ],
      verificationAr: "تحقق: التسوية بدأت من ربح محاسبي وعدّلته لوعاء، والخصم تحت الحساب دخل كدفعة مقدمة في آخر خطوة بس — وكل تعديل له بند ومستند.",
    },
    fadedExample: {
      promptAr: "شركة باعت شقة مملوكة لها بمبلغ كبير، والمحاسب سجّل العملية «إيراد تأجير سنوي» وحسب عليها VAT كمبيعات عادية. عدد الأخطاء المفاهيمية؟",
      givenSummaryLines: ["العملية بيع نهائي لعقار لا تأجير متكرر.", "اتحسبت عليها معاملة مبيعات VAT عادية."],
      missingLabelAr: "اختر التوصيف الأصح للأخطاء:",
      options: [
        { id: "A", labelAr: "خطآن متسلسلان: التصرف العقاري له ضريبته المستقلة عن إيراد التأجير، وليس توريد VAT كمبيعات بضاعة", isCorrect: true },
        { id: "B", labelAr: "لا خطأ طالما اتدفعت أي ضريبة في النهاية", isCorrect: false, customNoteAr: "نوع الضريبة الغلط بيغيّر الوعاء والنسبة والمستند والجهة حتى لو اتدفع مبلغ ما." },
        { id: "C", labelAr: "الخطأ بس في توقيت الاعتراف بالإيراد", isCorrect: false, customNoteAr: "المشكلة تصنيف منظومة كاملة (تصرف مقابل تأجير مقابل VAT) مش توقيت بس." },
      ],
      solutionExplain: tones(
        "بيع العقار له ضريبة تصرفات بمنطقها، والإيجار دخل دوري بمنطقه، وVAT منظومة تالتة — الخلط بين التلاتة بيبوّظ كل حاجة.",
        "تستقل ضريبة التصرفات العقارية وضريبة إيراد التأجير وضريبة القيمة المضافة في الوعاء والمستند والمعالجة.",
        "Disposal tax ≠ rent income tax ≠ VAT. Three lanes, three logics.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_tax06_withholding_entries",
        titleAr: "قيود الخصم تحت الحساب للطرفين",
        scenarioAr: "مورد مستحق له 50,000.00 واتخصم منه تحت حساب الضريبة 1,500.00 (كمثال تعليمي بالنسبة) بشهادة خصم. ما قيد المشتري عند السداد؟",
        hintAr: "المورد بياخد صافي كاش + شهادة، والمشتري عليه التزام توريد المخصوم للمصلحة.",
        options: [
          { id: "A", labelAr: "مدين الموردين 50,000.00 / دائن الخزينة 48,500.00 ودائن خصم تحت الحساب مستحق التوريد 1,500.00", isCorrect: true },
          { id: "B", labelAr: "مدين الموردين 48,500.00 / دائن الخزينة 48,500.00 وننسى الباقي", isCorrect: false, customNoteAr: "إطفاء كامل مستحق المورد من غير إثبات الخصم بيخفي التزام التوريد وشهادة المورد." },
          { id: "C", labelAr: "مدين الموردين 50,000.00 / دائن إيراد خصومات 1,500.00 ودائن خزينة 48,500.00", isCorrect: false, customNoteAr: "الخصم تحت الحساب مش إيراد للمشتري بأي حال؛ هو مبلغ لحساب ضريبة المورد." },
          { id: "D", labelAr: "مدين مصروف خصم 1,500.00 فوق مستحق المورد كاملًا", isCorrect: false, customNoteAr: "حوّلت دفعة المورد الضريبية لمصروف إضافي على المشتري وضخّمت التزامه." },
        ],
        verificationLines: ["إجمالي إطفاء المورد 50,000.00 = كاش 48,500.00 + خصم موثق 1,500.00 واجب التوريد."],
        praise: tones("قيّدت الخصم كالتزام توريد وشهادة مش كإيراد.", "معالجة خصم تحت الحساب سليمة للطرفين.", "Correct: Withholding is payable to ETA, never income."),
      },
      {
        contextId: "ctx_tax06_rent_vs_disposal",
        titleAr: "تأجير عقار مقابل بيعه",
        scenarioAr: "شركة عندها وحدتان: واحدة مؤجرة شهريًا بعائد ثابت، وواحدة اتباعت نهائيًا بعقد بيع. الوصف الضريبي الأدق للعمليتين في مصر؟",
        hintAr: "افصل الدخل الدوري المتكرر من التصرف النهائي، وحط VAT في لينها المستقل.",
        options: [
          { id: "A", labelAr: "الإيجار إيراد ثروة عقارية/تأجير بضريبته الدخلية، والبيع تصرف عقاري بضريبته المستقلة على قيمة التصرف، وكلاهما لا يُعامل تلقائيًا كمبيعات VAT", isCorrect: true },
          { id: "B", labelAr: "الاتنين إيراد مبيعات خاضع VAT بنفس النسبة", isCorrect: false, customNoteAr: "دمجت ثلاث منظومات في واحدة: دخل تأجير وتصرف عقاري وVAT لكل منهم قاعدته." },
          { id: "C", labelAr: "الاتنين خارج أي ضريبة لأنهم عقارات", isCorrect: false, customNoteAr: "خارج VAT غالبًا لا يعني خارج ضريبة الدخل أو التصرفات أبدًا." },
          { id: "D", labelAr: "الإيجار تصرفات والبيع دخل ثروة عقارية بالتبادل", isCorrect: false, customNoteAr: "عكست التصنيفين: المتكرر دخل تأجير والنهائي تصرف." },
        ],
        verificationLines: ["تأجير = دخل دوري بضريبته؛ بيع = تصرف بضريبته؛ وVAT لين مستقل لا يبتلع أيًا منهما."],
        praise: tones("فصلت التأجير عن التصرف عن VAT من غير خلط.", "تصنيف عقاري ضريبي سليم بثلاث منظومات مستقلة.", "Correct: Rent income, disposal tax, and VAT stay separate."),
      },
    ],
    summary: tones(
      "سمِّ الضريبة قبل نسبتها: وعاء دخل معدّل، وخصم تحت الحساب دفعة باسم صاحبها، وعقار بيأجر غير عقار بيتباع.",
      "تتكامل منظومة الضرائب المصرية بين ضريبة دخل بوعاء معدّل من الربح المحاسبي وخصم وتحصيل مقدم موثق وضرائب عقارية مستقلة عن ضريبة القيمة المضافة.",
      "Name the tax first: adjusted income base, certified withholding advances, rent ≠ disposal ≠ VAT.",
    ),
    relatedCoaCodes: ["2030", "4010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "ضريبة الدخل الشركات الوعاء الضريبي الخصم والتحصيل تحت حساب الضريبة ضريبة التصرفات العقارية مصر",
  },
];
