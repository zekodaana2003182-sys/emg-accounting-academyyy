/* ==========================================================================
   EMG Accounting Academy — Practical Excel Guide for Junior Accountants
   Phase 7B: 12 essential formulas, 5 common errors, 4 formula-selection
   drills, and a 5-step PivotTable monthly summary checklist.
   Zero external URLs, strict Latin numerals, honest version notes.
   ========================================================================== */

export type ExcelFormulaCategory =
  | "summing"
  | "lookup"
  | "dates_text"
  | "audit_cleanup";

export interface ExcelFormulaItem {
  id: string;
  name: string;
  category: ExcelFormulaCategory;
  titleAr: string;
  whenToUseAr: string;
  formulaSyntaxLtr: string;
  egExampleAr: string;
  commonTrapAr: string;
  versionNoteAr?: string;
}

export interface ExcelErrorItem {
  code: string;
  meaningAr: string;
  commonCauseAr: string;
  fastestFixAr: string;
}

export interface ExcelDrillItem {
  id: string;
  scenarioAr: string;
  options: string[];
  correctIndex: number;
  explanationAr: string;
  trapAr: string;
}

export interface PivotChecklistStep {
  step: number;
  titleAr: string;
  detailAr: string;
}

export const EXCEL_FORMULA_CATEGORIES: {
  id: "all" | ExcelFormulaCategory;
  ar: string;
  en: string;
}[] = [
  { id: "all", ar: "الكل", en: "All" },
  { id: "summing", ar: "الجمع والعد", en: "Sum & Count" },
  { id: "lookup", ar: "البحث والربط", en: "Lookup" },
  { id: "dates_text", ar: "تواريخ وتنظيف", en: "Dates & Text" },
  { id: "audit_cleanup", ar: "رقابة ومراجعة", en: "Audit & Check" },
];

export const EXCEL_SEPARATOR_NOTE_AR =
  "ملاحظة إعدادات الجهاز: استخدم الفاصلة (,) في الإعدادات الإنجليزية أو الفاصلة المنقوطة (;) في بعض الأجهزة ذات الإعدادات الأوروبية/العربية.";

export const EXCEL_SEPARATOR_NOTE_EN =
  "Locale note: use commas (,) in US/EN Excel settings, or semicolons (;) on regional setups that expect them.";

export const EXCEL_FORMULAS: ExcelFormulaItem[] = [
  {
    id: "sum",
    name: "SUM",
    category: "summing",
    titleAr: "إجمالي العمود وميزان المراجعة",
    whenToUseAr:
      "لجمع عمود أرقام كامل في يومية، أو كشف مصروفات، أو التأكد من إجمالي المدين والدائن في ميزان المراجعة.",
    formulaSyntaxLtr: "=SUM(D2:D150)",
    egExampleAr:
      "في ميزان مراجعة EMG Trading: اجمع عمود المدين =SUM(C2:C20) وعمود الدائن =SUM(D2:D20) للتحقق من تساوي 1,014,750.00.",
    commonTrapAr:
      "إضافة صف الإجمالي داخل نطاق الجمع فيُحسب الرقم مرتين (Double Counting)، أو استخدام SUM مع جدول مفلتر فتجمع الصفوف المخفية!",
  },
  {
    id: "sumifs",
    name: "SUMIFS",
    category: "summing",
    titleAr: "جمع بأكثر من شرط (عميل + شهر)",
    whenToUseAr:
      "عندما تريد إجمالي المبيعات أو المصروفات لحساب محدد وفي شهر معين أو لعميل محدد من جدول بيانات ضخم.",
    formulaSyntaxLtr:
      '=SUMIFS(D2:D500, A2:A500, "1030", B2:B500, ">=2026-01-01", B2:B500, "<=2026-01-31")',
    egExampleAr:
      "حساب إجمالي مبيعات العميل (أ) خلال شهر يناير 2026 فقط دون الحاجة لفرز الجدول يدويًا.",
    commonTrapAr:
      "عكس ترتيب الوسائط عن SUMIF (في SUMIFS عمود الجمع يأتي أولًا دائمًا!)، أو اختلاف طول النطاقات فيظهر خطأ #VALUE!.",
  },
  {
    id: "countifs",
    name: "COUNTIFS",
    category: "summing",
    titleAr: "اكتشاف تكرار رقم الفاتورة",
    whenToUseAr:
      "للرقابة على المشتريات والمبيعات وكشف أي فاتورة أو قيد أُدخل مرتين بنفس الرقم أو لنفس المورد ونفس المبلغ.",
    formulaSyntaxLtr: "=COUNTIFS(A2:A500, A2, B2:B500, B2)",
    egExampleAr:
      "لو فحصت عمود رقم فاتورة المورد + اسم المورد وظهرت النتيجة 2 بدل 1، إذن الفاتورة مكررة ويجب إيقاف صرفها فورًا.",
    commonTrapAr:
      "فحص رقم الفاتورة وحده بدون اسم المورد: قد يستخدم موردان مختلفان نفس الرقم مثل INV-101 فتظهر إنذارات خاطئة.",
  },
  {
    id: "if",
    name: "IF",
    category: "audit_cleanup",
    titleAr: "التحقق الآلي من توازن القيد",
    whenToUseAr:
      "لبناء خانة فحص تلقائية في شيت اليومية أو التسوية تكتب «متوازن» أو «غير متوازن» دون فحص بصري متعب.",
    formulaSyntaxLtr:
      '=IF(ROUND(C2-D2, 2)=0, "متوازن", "غير متوازن")',
    egExampleAr:
      "في شيت يومية: لو إجمالي المدين 25,000.00 والدائن 24,900.00، الخلية تُظهر فورًا «غير متوازن» قبل الترحيل.",
    commonTrapAr:
      "مقارنة C2-D2 مباشرة بدون ROUND: أحيانًا ينتج Excel فرقًا وهميًا مثل 0.0000000001 فيكتب «غير متوازن» خطأً!",
  },
  {
    id: "iferror",
    name: "IFERROR",
    category: "audit_cleanup",
    titleAr: "تنظيف أخطاء #N/A و#DIV/0! في التقارير",
    whenToUseAr:
      "لتغليف معادلات القسمة والبحث بحيث يظهر 0.00 أو رسالة واضحة بدل تشويه شكل التقرير المالي المرسل للمدير.",
    formulaSyntaxLtr: "=IFERROR(C2/D2, 0)",
    egExampleAr:
      "عند حساب هامش الربح لفرع مبيعاته 0.00 في أحد الشهور، تمنع الدالة ظهور #DIV/0! وتُظهر 0.00% بشكل أنيق.",
    commonTrapAr:
      "إساءة استخدامها لإخفاء أخطاء بحث حقيقية مثل كود حساب مفقود في دليل الحسابات! راجع سبب الخطأ أولًا قبل تغليفه.",
  },
  {
    id: "xlookup",
    name: "XLOOKUP",
    category: "lookup",
    titleAr: "البحث الحديث والأكثر مرونة في دليل الحسابات",
    whenToUseAr:
      "لربط كود الحساب باسمه، أو جلب رصيد عميل من كشف آخر، مع البحث في أي اتجاه (يمين أو يسار) وبحث مطابق افتراضيًا.",
    formulaSyntaxLtr:
      '=XLOOKUP(A2, CoA!A2:A50, CoA!B2:B50, "غير موجود")',
    egExampleAr:
      "اكتب 1030 في A2 لتظهر «العملاء» تلقائيًا، وإذا كُتب كود خاطئ 1099 تظهر رسالة «غير موجود» مباشرة.",
    commonTrapAr:
      "إرسال الملف لزميل يعمل على Excel 2016/2019 بدون التأكد: ستظهر المعادلة كخطأ #NAME?!",
    versionNoteAr:
      "تنبيه إصدار: XLOOKUP متاحة في Excel 365 وExcel 2021+ فقط. للإصدارات الأقدم استخدم INDEX + MATCH أو VLOOKUP.",
  },
  {
    id: "vlookup",
    name: "VLOOKUP",
    category: "lookup",
    titleAr: "ربط كود الحساب باسمه (توافق مع كل الإصدارات)",
    whenToUseAr:
      "عند العمل مع ملفات قديمة أو شركات لا تستخدم Excel 365، بشرط أن يكون عمود الكود هو العمود الأول يسارًا في جدول البحث.",
    formulaSyntaxLtr: "=VLOOKUP(A2, CoA!$A$2:$C$50, 2, FALSE)",
    egExampleAr:
      "جلب اسم الحساب من العمود الثاني (2) في ورقة دليل الحسابات CoA باستخدام الكود 5010 في A2 مع التثبيت بـ $.",
    commonTrapAr:
      "نسيان كتابة FALSE (أو 0) في نهاية المعادلة! الافتراضي هو بحث تقريبي وقد يجلب اسم حساب خاطئ تمامًا.",
  },
  {
    id: "index_match",
    name: "INDEX + MATCH",
    category: "lookup",
    titleAr: "البديل الأقوى والآمن للبحث يسارًا في الإصدارات القديمة",
    whenToUseAr:
      "عندما تريد جلب قيمة من عمود يقع يسار عمود البحث، أو حماية تقاريرك من التلف لو أضاف زميل عمودًا جديدًا في المنتصف.",
    formulaSyntaxLtr:
      "=INDEX(CoA!$B$2:$B$50, MATCH(A2, CoA!$A$2:$A$50, 0))",
    egExampleAr:
      "استرجاع كود الحساب من عمود الكود حتى لو كان اسم الحساب هو عمود البحث الأول في التقرير المصدّر من البرنامج.",
    commonTrapAr:
      "نسيان الصفر (0) في دالة MATCH للمطابقة التامة، أو عدم تثبيت النطاقين بعلامة $ قبل السحب لأسفل.",
  },
  {
    id: "subtotal",
    name: "SUBTOTAL",
    category: "summing",
    titleAr: "جمع الصفوف الظاهرة فقط بعد عمل Filter",
    whenToUseAr:
      "في أعلى جدول المصروفات أو العملاء المفلتر بحيث يتحدث الإجمالي تلقائيًا حسب الشهر أو المورد الذي تختاره في الفلتر.",
    formulaSyntaxLtr: "=SUBTOTAL(9, D2:D500)",
    egExampleAr:
      "استخدم الكود 9 (أو 109 لتجاهل الصفوف المخفية يدويًا أيضًا)؛ عند فلترة «مورد A» ترى إجماليه وحده فورًا.",
    commonTrapAr:
      "استخدام SUM بدل SUBTOTAL أعلى الجدول المفلتر: يظل يعرض إجمالي كل الصفوف فتظن أن المبلغ يخص المورد المفلتر فقط!",
  },
  {
    id: "round",
    name: "ROUND",
    category: "audit_cleanup",
    titleAr: "تجنب فروق القروش الوهمية الناتجة عن الكسور العشرية",
    whenToUseAr:
      "بعد حساب نسب الخصم أو الضريبة التدريبية (14%) أو تقسيم الإهلاك الشهري لضمان تطابق العرض مع القيمة المخزنة بالملّيم.",
    formulaSyntaxLtr: "=ROUND(A2*0.14, 2)",
    egExampleAr:
      "حساب ضريبة تدريبية 14% على فاتورة 1,333.33 ينتج 186.6662؛ دالة ROUND تقربها فعليًا إلى 186.67 لمنع فروق التوازن.",
    commonTrapAr:
      "الاكتفاء بزر تقليل الخانات العشرية في الشريط العلوي: هذا يغيّر الشكل الظاهري فقط بينما تبقى الكسور المخفية وتفسد الإجمالي!",
  },
  {
    id: "eomonth",
    name: "EOMONTH",
    category: "dates_text",
    titleAr: "تحديد نهاية الشهر لتسويات الإيجار وتواريخ الاستحقاق",
    whenToUseAr:
      "لإنشاء جدول إطفاء المصروفات المقدمة أو الإهلاك الشهري أو حساب تاريخ استحقاق فاتورة بنهاية الشهر التالي تلقائيًا.",
    formulaSyntaxLtr: "=EOMONTH(A2, 0)",
    egExampleAr:
      "إذا كانت الفاتورة في 2026-01-12 فإن =EOMONTH(A2, 0) يعطي 2026-01-31، و =EOMONTH(A2, 1) يعطي 2026-02-28.",
    commonTrapAr:
      "جمع 30 يومًا يدويًا (A2+30) فتختل نهايات الشهور بين 28 و30 و31 يومًا! EOMONTH تعالج ذلك بدقة.",
  },
  {
    id: "trim",
    name: "TRIM",
    category: "dates_text",
    titleAr: "تنظيف المسافات المخفية قبل مطابقة كشف البنك",
    whenToUseAr:
      "قبل تشغيل XLOOKUP أو VLOOKUP أو COUNTIFS بين ملف مصدّر من البرنامج وكشف حساب البنك للتخلص من المسافات الزائدة.",
    formulaSyntaxLtr: "=TRIM(A2)",
    egExampleAr:
      "قيمة «INV-101 » (بمسافة مخفية في الآخر) لا تطابق «INV-101» وتُعطي #N/A؛ TRIM توحد النصين فورًا.",
    commonTrapAr:
      "عدم لصق النتيجة كقيم (Paste Values) بعد التنظيف، أو بقاء أرقام مخزنة كنص تحتاج تحويلًا بجانب TRIM.",
  },
];

export const EXCEL_ERRORS: ExcelErrorItem[] = [
  {
    code: "#N/A",
    meaningAr: "القيمة المطلوبة غير موجودة في جدول البحث.",
    commonCauseAr:
      "كود حساب ناقص من الدليل، أو مسافة مخفية في أحد الكودين، أو رقم مخزن كنص.",
    fastestFixAr:
      "استخدم TRIM أو تأكد من تطابق تنسيق الرقم/النص بين الجدولين، وتحقق من وجود الكود في الدليل.",
  },
  {
    code: "#VALUE!",
    meaningAr: "نوع البيانات غير مناسب للعملية الحسابية.",
    commonCauseAr:
      "محاولة جمع أو ضرب خلية تحتوي نصًا مثل «1,200 ج.م» أو مسافة فارغة، أو اختلاف أطوال نطاقات SUMIFS.",
    fastestFixAr:
      "افصل العملة عن الرقم (استخدم Number Format بدل كتابة ج.م)، وطابق أطوال نطاقات الدالة.",
  },
  {
    code: "#REF!",
    meaningAr: "مرجع خلية مفقود أو محذوف.",
    commonCauseAr:
      "حذف صف أو عمود أو ورقة عمل كانت المعادلة تعتمد عليها في الحساب.",
    fastestFixAr:
      "اضغط Ctrl+Z فورًا إن كان الحذف حديثًا، أو أعد ربط المرجع الصحيح داخل شريط الصيغة.",
  },
  {
    code: "#DIV/0!",
    meaningAr: "محاولة القسمة على صفر أو خلية فارغة.",
    commonCauseAr:
      "حساب هامش ربح أو نسبة سيولة عندما تكون المبيعات أو الخصوم المتداولة تساوي 0.00.",
    fastestFixAr:
      "تحقق أولًا أن القيمة ليست خطأ إدخال، ثم غلّف المعادلة بـ =IFERROR(البسط/المقام, 0).",
  },
  {
    code: "###",
    meaningAr: "الخطأ بصري فقط وليس خطأً في الحساب.",
    commonCauseAr:
      "عرض العمود أضيق من عرض الرقم المنسق (مثل 1,014,750.00) أو وجود تاريخ سالب غير صالح.",
    fastestFixAr:
      "وسّع العمود بالنقر المزدوج على حافته اليمنى (AutoFit) وتأكد من صحة التواريخ.",
  },
];

export const EXCEL_DRILLS: ExcelDrillItem[] = [
  {
    id: "drill_1",
    scenarioAr:
      "عندك شيت مصروفات فيه 500 صف مفلتر على «فرع القاهرة» فقط، وعايز تحسب إجمالي الصفوف الظاهرة أمامك فقط. تختار أي دالة؟",
    options: [
      "=SUM(D2:D501)",
      "=SUBTOTAL(9, D2:D501)",
      "=COUNTIFS(D2:D501, \">0\")",
      "=ROUND(D2:D501, 2)",
    ],
    correctIndex: 1,
    explanationAr:
      "دالة SUBTOTAL(9, ...) تجمع الصفوف الظاهرة بعد الفلتر فقط وتتجاهل المخفية تلقائيًا.",
    trapAr:
      "دالة SUM بتجمع الجدول كله بما فيه الصفوف المخفية فتديك رقمًا مضللًا!",
  },
  {
    id: "drill_2",
    scenarioAr:
      "مديرك بيشتغل على Excel 2016 وعايز تبحث عن كود الحساب الموجود على يسار عمود الاسم بدون ما الملف يضرب #NAME?. تختار إيه؟",
    options: [
      "=XLOOKUP(...)",
      "=VLOOKUP(A2, A:C, 1, TRUE)",
      "=INDEX(كود, MATCH(اسم, عمود_الأسماء, 0))",
      "=TRIM(A2)",
    ],
    correctIndex: 2,
    explanationAr:
      "INDEX + MATCH تعمل على جميع إصدارات Excel القديمة والحديثة، وتبحث يسارًا أو يمينًا بأمان.",
    trapAr:
      "XLOOKUP مش مدعومة في Excel 2016/2019 وتظهر #NAME?، وVLOOKUP مع TRUE تعطي بحثًا تقريبيًا خاطئًا!",
  },
  {
    id: "drill_3",
    scenarioAr:
      "عايز تكتشف لو في محاسب سجّل نفس رقم فاتورة المورد لنفس المورد مرتين قبل ما تصرف الشيك. أي دالة هي الأسرع؟",
    options: [
      "=COUNTIFS(عمود_المورد, A2, عمود_رقم_الفاتورة, B2)",
      "=SUM(C2:C100)",
      "=EOMONTH(A2, 0)",
      "=IFERROR(A2/B2, 0)",
    ],
    correctIndex: 0,
    explanationAr:
      "COUNTIFS بشرطي المورد ورقم الفاتورة معًا تعطيك 2 أو أكثر لأي فاتورة مكررة فعلًا.",
    trapAr:
      "فحص رقم الفاتورة وحده بدون اسم المورد قد يخلط بين موردين مختلفين تصادف أن لديهما نفس رقم الفاتورة!",
  },
  {
    id: "drill_4",
    scenarioAr:
      "سحبت معادلة VLOOKUP للبحث عن أرقام فواتير مطابقة تمامًا بس بتديك #N/A رغم إن الرقم ظاهر بعينك في الجدولين. إيه أول فحص تعمله؟",
    options: [
      "تمسح الفاتورة من التقرير",
      "تتأكد من وجود FALSE واستخدام TRIM وتوحيد تنسيق الرقم/النص",
      "توسع عرض العمود عشان تشيل ###",
      "تستخدم ROUND(A2, 0)",
    ],
    correctIndex: 1,
    explanationAr:
      "أغلب أخطاء #N/A في المطابقات سببها مسافات مخفية أو اختلاف التنسيق (نص مقابل رقم) أو نسيان FALSE.",
    trapAr:
      "إخفاء الخطأ بـ IFERROR قبل فحص السبب يخفي فواتير حقيقية غير مطابقة!",
  },
];

export const PIVOT_CHECKLIST: PivotChecklistStep[] = [
  {
    step: 1,
    titleAr: "نظّف جدول البيانات الخام (Tabular Data)",
    detailAr:
      "تأكد من وجود صف عناوين واحد بدون خلايا مدمجة (Merged Cells)، ولا صفوف فارغة أو صفوف إجمالي وسط الجدول.",
  },
  {
    step: 2,
    titleAr: "حوّل النطاق إلى جدول رسمي (Ctrl + T)",
    detailAr:
      "تحويل البيانات لجدول (Excel Table) يضمن أن PivotTable يتحدث تلقائيًا عند إضافة فواتير شهر جديد بالضغط على Refresh.",
  },
  {
    step: 3,
    titleAr: "أدرج PivotTable في ورقة منفصلة",
    detailAr:
      "من Insert → PivotTable → New Worksheet لتفادي تداخل التقرير مع بيانات اليومية الأصلية.",
  },
  {
    step: 4,
    titleAr: "اسحب الحقول الأربعة الصحيحة",
    detailAr:
      "ضع «اسم الحساب» في Rows، و«الشهر/التاريخ» في Columns، و«المبلغ» في Values (اضبطه Sum وليس Count!)، و«الفرع أو القسم» في Filters.",
  },
  {
    step: 5,
    titleAr: "نسّق الأرقام وتحقق من الإجمالي (Control Check)",
    detailAr:
      "طبّق تنسيق 1,250.00، وطابق إجمالي PivotTable مع =SUM(عمود المبلغ في البيانات الخام) للتأكد من فرق 0.00 قبل الإرسال.",
  },
];
