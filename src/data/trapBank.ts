/* ==========================================================================
   EMG Accounting Academy — Trap Game bank (لعبة الفخ)
   Each question hides one accounting trap in a document, entry, definition
   or Excel formula. The learner spots the trap and picks the correction.
   Every round is exactly 6 questions: 2 easy, 2 medium, 2 hard, with no
   dedupKey repeated inside the round and recent rounds avoided first.
   ========================================================================== */

import type { MistakeCategory } from "@/utils/mistakeLog";

export type TrapDifficulty = "easy" | "medium" | "hard";

export interface TrapQuestion {
  id: string;
  dedupKey: string;
  category: MistakeCategory;
  difficulty: TrapDifficulty;
  titleAr: string;
  scenarioAr: string;
  scenarioLtr?: string;
  options: string[];
  correctIndex: number;
  trapExplanationAr: string;
  lessonId?: string;
  excelFunctionId?: string;
  termId?: string;
}

interface RawTrap {
  dedupKey: string;
  category: MistakeCategory;
  difficulty: TrapDifficulty;
  titleAr: string;
  scenarioAr: string;
  scenarioLtr?: string;
  options: [string, string, string, string];
  trapExplanationAr: string;
  lessonId?: string;
  excelFunctionId?: string;
  termId?: string;
}

function trap(
  dedupKey: string,
  category: MistakeCategory,
  difficulty: TrapDifficulty,
  titleAr: string,
  scenarioAr: string,
  options: [string, string, string, string],
  trapExplanationAr: string,
  links: { scenarioLtr?: string; lessonId?: string; excelFunctionId?: string; termId?: string } = {},
): RawTrap {
  return { dedupKey, category, difficulty, titleAr, scenarioAr, options, trapExplanationAr, ...links };
}

export const TRAP_QUESTIONS: RawTrap[] = [
  /* ------------------------------- easy ------------------------------ */
  trap("trap_easy_cash_sale_reversed", "entry", "easy", "قيد بيع نقدي معكوس",
    "قيد مسجّل في اليومية: مدين إيراد المبيعات 8,000.00 / دائن الخزينة 8,000.00 عن بيع نقدي.",
    ["الفخ: الطرفان معكوسان؛ الصحيح مدين الخزينة / دائن إيراد المبيعات", "القيد سليم تمامًا", "الفخ: كان يجب استخدام العملاء بدل الخزينة", "الفخ: المبلغ يجب أن يُسجّل مرتين"],
    "البيع النقدي يزيد الخزينة (مدين) والإيراد (دائن). عكس الطرفين يقلب أثر العملية بالكامل.",
    { lessonId: "lesson_2_journal_entries" }),
  trap("trap_easy_profit_cash_def", "term", "easy", "تعريف مضلل للربح",
    "زميلك كتب في مذكرة: «الربح هو الفلوس اللي باقية في الخزنة آخر الشهر».",
    ["الفخ: الربح ليس رصيد الخزينة؛ الربح = الإيرادات − المصروفات بالاستحقاق", "التعريف سليم تمامًا", "الفخ: الربح هو رصيد البنك فقط", "الفخ: الربح يُحسب من المشتريات فقط"],
    "الكاش قد ينقص رغم وجود ربح بسبب مبيعات آجلة أو سداد التزامات؛ الربح والكاش مفهومان مختلفان.",
    { lessonId: "lesson_0_profit_cash", termId: "financial_accounting" }),
  trap("trap_easy_debit_moral", "term", "easy", "فخ معنى مدين ودائن",
    "متدرب كتب: «أي حساب مدين معناه الشركة مدينة وغلط، والدائن دايمًا صح».",
    ["الفخ: مدين ودائن جانبان محاسبيان فقط بلا حكم أخلاقي؛ الجانب يتحدد بطبيعة الحساب", "الكلام سليم تمامًا", "الفخ: المدين يعني إيراد دائمًا", "الفخ: الدائن للأصول فقط"],
    "الأصول والمصروفات تزيد مدينًا، والخصوم والحقوق والإيرادات تزيد دائنًا — لا علاقة بالصواب والخطأ.",
    { lessonId: "lesson_1_debit_credit", termId: "debit_credit" }),
  trap("trap_easy_equation_side", "balance", "easy", "عنصر في جهة خطأ",
    "معادلة مكتوبة على السبورة: الأصول + الخصوم = حقوق الملكية، بأرقام: أصول 100,000.00 وخصوم 40,000.00 وحقوق 60,000.00.",
    ["الفخ: الصيغة مقلوبة؛ الصحيح الأصول = الخصوم + حقوق الملكية (100,000 = 40,000 + 60,000)", "المعادلة سليمة", "الفخ: الأرقام لا تتوازن أصلًا", "الفخ: يجب طرح الحقوق من الخصوم"],
    "الأرقام نفسها متوازنة بالصيغة الصحيحة؛ الخطأ الوحيد هو كتابة الجمع في الجهة الخطأ.",
    { lessonId: "lesson_1_equation", termId: "accounting_equation" }),
  trap("trap_easy_excel_sum_filtered", "excel", "easy", "جمع جدول مفلتر",
    "جدول مصروفات مفلتر على فرع القاهرة، وكتب المحاسب في الأعلى الصيغة التالية لإجمالي الفرع الظاهر:",
    ["الفخ: SUM تجمع الصفوف المخفية أيضًا؛ الصحيح SUBTOTAL(9, ...) للظاهرة فقط", "الصيغة سليمة تمامًا", "الفخ: يجب حذف الفلتر أولًا", "الفخ: النطاق قصير"],
    "بعد الفلترة، SUBTOTAL بالكود 9 هي التي تتجاهل الصفوف المخفية وتحدّث الإجمالي مع الفلتر.",
    { scenarioLtr: "=SUM(D2:D500)", excelFunctionId: "subtotal", lessonId: "lesson_2_ledgers_tb" }),
  trap("trap_easy_supplier_reversed", "entry", "easy", "قيد سداد مورد معكوس",
    "قيد مسجّل: مدين الخزينة 12,000.00 / دائن الموردين 12,000.00 ووصفه «سداد مستحق لمورد».",
    ["الفخ: عند السداد يُدين الموردون وتُدائن الخزينة؛ القيد مكتوب بالعكس", "القيد سليم", "الفخ: كان يجب إثبات إيراد", "الفخ: المبلغ يُسجّل كمصروف"],
    "السداد ينقص الالتزام (مدين الموردين) وينقص النقدية (دائن الخزينة)؛ المكتوب يزيد الاثنين خطأً.",
    { lessonId: "lesson_2_ar_ap" }),

  /* ------------------------------ medium ----------------------------- */
  trap("trap_medium_prepaid_expense", "entry", "medium", "تأمين سنة في شهر واحد",
    "دفعت الشركة 24,000.00 ج.م تأمين سنة كاملة في يناير، وسجّل المحاسب: مدين مصروف التأمين 24,000.00 / دائن الخزينة 24,000.00.",
    ["الفخ: المبلغ كله ليس مصروف يناير؛ الصحيح أصل «مصروفات مقدمة» يُستهلك 2,000.00 شهريًا", "القيد سليم", "الفخ: التأمين إيراد مقدم", "الفخ: كان يجب تقسيمه على سنتين"],
    "تحميل سنة كاملة على شهر الدفع يضخّم خسارة يناير؛ المقدم أصل يُوزّع على 12 شهرًا.",
    { lessonId: "lesson_2_adjustments" }),
  trap("trap_medium_dep_cash", "entry", "medium", "إهلاك مقابل خزينة",
    "قيد إهلاك شهري مسجّل: مدين مصروف الإهلاك 3,500.00 / دائن الخزينة 3,500.00.",
    ["الفخ: الإهلاك غير نقدي؛ الدائن الصحيح هو مجمع الإهلاك (1060) لا الخزينة", "القيد سليم", "الفخ: الإهلاك يُسجّل مرة واحدة سنويًا فقط نقدًا", "الفخ: الطرف المدين يجب أن يكون الأصل الثابت"],
    "لا توجد حركة خزينة في الإهلاك؛ يُثبت المصروف مقابل الحساب العكسي مجمع الإهلاك.",
    { lessonId: "lesson_2_depreciation" }),
  trap("trap_medium_contra_liability", "term", "medium", "تصنيف حساب عكسي",
    "في قائمة المركز المالي وُضع «مجمع الإهلاك» ضمن الالتزامات المتداولة لأنه حساب دائن.",
    ["الفخ: مجمع الإهلاك حساب عكسي للأصول يُطرح من تكلفة الأصل، وليس التزامًا لأنه دائن", "التصنيف سليم لأن كل دائن التزام", "الفخ: مكانه ضمن الإيرادات", "الفخ: يجب إظهاره برصيد مدين"],
    "الدائن لا يعني التزامًا دائمًا؛ الحسابات العكسية تأخذ عكس طبيعة فئتها الأم وتُعرض مطروحة منها.",
    { lessonId: "lesson_1_debit_credit", termId: "debit_credit" }),
  trap("trap_medium_tb_diff_side", "balance", "medium", "تشخيص فرق الميزان",
    "ميزان مراجعة: مجموع المدين 458,000.00 ومجموع الدائن 452,000.00، وكتب المراجع: «الدائن زائد 6,000.00 لازم نقلله».",
    ["الفخ: الدائن هو الناقص لا الزائد؛ الفرق 6,000.00 لصالح المدين الأكبر", "التشخيص سليم", "الفخ: الميزان متوازن فعليًا", "الفخ: الفرق 12,000.00"],
    "الجانب الأصغر هو الناقص دائمًا؛ هنا الدائن أقل بـ 6,000.00 ويجب تتبّع القيد الناقص أو المعكوس جزئيًا.",
    { lessonId: "lesson_2_ledgers_tb" }),
  trap("trap_medium_vlookup_true", "excel", "medium", "بحث تقريبي خفي",
    "صيغة تجلب اسم الحساب من دليل الحسابات حسب الكود المكتوب في A2:",
    ["الفخ: غياب FALSE يجعل البحث تقريبيًا وقد يعيد حسابًا خاطئًا؛ الصحيح إضافة , FALSE)", "الصيغة سليمة تمامًا", "الفخ: يجب حذف علامات الدولار", "الفخ: رقم العمود يجب أن يكون 1"],
    "الوضع الافتراضي في VLOOKUP بحث تقريبي خطير مع أكواد غير مرتبة؛ المطابقة التامة تحتاج FALSE أو 0.",
    { scenarioLtr: "=VLOOKUP(A2, CoA!$A$2:$C$50, 2)", excelFunctionId: "vlookup" }),
  trap("trap_medium_sumifs_order", "excel", "medium", "ترتيب معاملات SUMIFS",
    "صيغة أراد بها المحاسب جمع مبيعات عميل معيّن، فكتب نطاق الشروط أولًا ثم عمود الجمع أخيرًا:",
    ["الفخ: في SUMIFS عمود الجمع يأتي أول وسيط دائمًا، بعكس SUMIF", "الصيغة سليمة", "الفخ: لا يجوز أكثر من شرط واحد", "الفخ: يجب استخدام COUNTIFS بدلًا منها"],
    "اختلاف ترتيب الوسائط بين SUMIF وSUMIFS من أشهر أسباب نتائج صفرية أو أخطاء #VALUE!.",
    { scenarioLtr: "=SUMIFS(A2:A500, \"1030\", D2:D500)", excelFunctionId: "sumifs" }),

  /* ------------------------------- hard ------------------------------ */
  trap("trap_hard_disposal_revenue", "entry", "hard", "ثمن بيع أصل في الإيراد",
    "باعت الشركة سيارة مستعملة بـ 90,000.00 ج.م، وسجّل المحاسب كامل الثمن دائنًا في «إيراد المبيعات (4010)».",
    ["الفخ: ثمن الاستبعاد ليس إيراد مبيعات؛ يُقفل الأصل ومجمع إهلاكه والفرق ربح/خسارة استبعاد", "القيد سليم لأن أي بيع إيراد", "الفخ: كان يجب تسجيله مصروفًا", "الفخ: يُسجّل نصف الثمن فقط"],
    "خلط استبعاد الأصول بإيراد النشاط الأساسي يشوّه هامش الربح؛ المقارنة تكون بصافي القيمة الدفترية.",
    { lessonId: "lesson_2_depreciation" }),
  trap("trap_hard_delete_posted", "entry", "hard", "مسح قيد مرحّل",
    "بعد ترحيل قيد خاطئ واكتشافه، اقترح زميلك: «امسحه من اليومية وكأن شيئًا لم يكن».",
    ["الفخ: القيود المرحّلة لا تُمسح؛ الصحيح قيد عكسي موثّق ثم تسجيل القيد الصحيح", "الاقتراح سليم لتوفير الوقت", "الفخ: نكتبه فوقه بنفس الرقم", "الفخ: نتركه ونصحح الشهر القادم فقط بالكلام"],
    "المسح يكسر سلسلة التدقيق؛ العكس ثم التصحيح يترك أثرًا كاملًا ويمنع مضاعفة الأثر.",
    { lessonId: "lesson_2_journal_entries" }),
  trap("trap_hard_nbv_formula", "term", "hard", "صيغة قيمة دفترية مقلوبة",
    "مذكرة داخلية كتبت: «صافي القيمة الدفترية = مجمع الإهلاك − تكلفة الأصل» وحسبت لأصل تكلفته 200,000.00 ومجمعه 120,000.00 نتيجة موجبة 80,000.00.",
    ["الفخ: الصيغة مكتوبة بالعكس؛ الصحيح التكلفة − المجمع، والنتيجة 80,000.00 بالمصادفة الرقمية لا بصحة الصيغة", "الصيغة والحساب سليمان", "الفخ: النتيجة يجب أن تكون 320,000.00", "الفخ: القيمة الدفترية تساوي المجمع دائمًا"],
    "لو كان المجمع أكبر من التكلفة لظهرت قيمة سالبة مستحيلة؛ الترتيب الصحيح: NBV = التكلفة − مجمع الإهلاك.",
    { lessonId: "lesson_2_depreciation" }),
  trap("trap_hard_closing_assets", "balance", "hard", "تصفير حسابات المركز المالي",
    "في قيود إقفال ديسمبر صفّر المحاسب حسابات العملاء والمخزون والبنك ضمن «إقفال كل الحسابات».",
    ["الفخ: الإقفال للإيرادات والمصروفات فقط؛ الأصول والخصوم تُرحّل أرصدتها للفترة التالية", "الإجراء سليم نهاية كل سنة", "الفخ: كان يجب تصفير رأس المال أيضًا", "الفخ: تُقفل الأصول ولا تُقفل الخصوم"],
    "تصفير حسابات المركز المالي يمحو أرصدة حقيقية قائمة؛ الحسابات الاسمية وحدها تُقفل في ملخص الدخل.",
    { lessonId: "lesson_3_closing" }),
  trap("trap_hard_index_match_zero", "excel", "hard", "مطابقة تقريبية مقنّعة",
    "صيغة بحث عن كود حساب دقيق في ملف قديم، لكنها تعيد أحيانًا كودًا قريبًا بدل رسالة عدم وجود:",
    ["الفخ: غياب الصفر (0) في MATCH يجعلها مطابقة تقريبية؛ الصحيح MATCH(A2, النطاق, 0)", "الصيغة سليمة", "الفخ: INDEX لا تعمل في الإصدارات القديمة", "الفخ: يجب استبدالها بـ SUM"],
    "بدون 0 تبحث MATCH تقريبيًا في نطاق مفترض الترتيب؛ المطابقة التامة للأكواد تحتاج الوضع 0 صراحة.",
    { scenarioLtr: "=INDEX(CoA!$B$2:$B$50, MATCH(A2, CoA!$A$2:$A$50))", excelFunctionId: "index_match" }),
  trap("trap_hard_iferror_hide", "excel", "hard", "إخفاء خطأ حقيقي",
    "كشف مطابقة بنك يعرض أصفارًا كثيرة بعد تغليف كل بحث بالصيغة التالية، وتبيّن لاحقًا أن أكواد حسابات مفقودة من الدليل:",
    ["الفخ: IFERROR أخفت أخطاء بحث حقيقية قبل تشخيص سببها؛ تُستخدم للعرض بعد التأكد من السبب", "الصيغة أفضل ممارسة دائمًا بلا استثناء", "الفخ: الصفر نتيجة صحيحة حتمًا", "الفخ: المشكلة في تنسيق الأعمدة فقط"],
    "تغليف الخطأ قبل فهمه يحوّل بيانات مفقودة إلى أصفار مقنعة؛ شخّص #N/A أولًا ثم غلّف للعرض النهائي.",
    { scenarioLtr: "=IFERROR(VLOOKUP(A2, CoA!$A$2:$C$50, 2, FALSE), 0)", excelFunctionId: "iferror" }),
  trap("trap_medium_stakeholder_ceo_external", "term", "medium", "مستفيد في الجهة الخطأ",
    "تقرير داخلي كتب قائمة «المستفيدون الخارجيون»: المستثمرون، البنوك المقرضة، مصلحة الضرائب، المدير التنفيذي للشركة.",
    ["الفخ: المدير التنفيذي مستفيد داخلي لأنه يدير المنشأة؛ الباقون خارجيون فعلًا", "القائمة سليمة تمامًا", "الفخ: مصلحة الضرائب مستفيد داخلي", "الفخ: البنوك المقرضة داخلية لأنها تموّلنا"],
    "التصنيف بمعيار اتخاذ القرار من داخل المنشأة أو خارجها، لا بحجم العلاقة؛ الإدارة التنفيذية قمة الداخليين.",
    { lessonId: "lesson_1_principles" }),
  trap("trap_easy_bank_internal", "term", "easy", "بنك مقرض «داخلي»",
    "في عرض تقديمي وُصف «البنك المقرض» بأنه مستفيد داخلي لأنه بيموّل الشركة باستمرار.",
    ["الفخ: التمويل لا يجعله داخليًا؛ البنك المقرض مستفيد خارجي يقيّم مخاطر الإقراض", "الوصف سليم لأن التمويل مستمر", "الفخ: البنك لا يستفيد من القوائم أصلًا", "الفخ: المقرضون لا يهتمون بالسيولة"],
    "المستثمرون والمقرضون والحكومة والعملاء والموردون كلهم خارجيون مهما قويت علاقتهم بالشركة.",
    { lessonId: "lesson_1_principles" }),
  trap("trap_medium_general_vs_sub", "entry", "medium", "عام بدل الفرعي",
    "قيد شراء سيارة توزيع جديدة سُجّل: مدين «السيارات» (الحساب العام) بمبلغ 450,000.00 جنيه دون أي تفصيل إضافي.",
    ["الفخ: في اليومية يُسجّل الحساب الفرعي (سيارة رقم كذا) ليُتتبع كل أصل وأهلاكه واستبعاده منفصلًا", "القيد سليم لأن الحساب العام يكفي دائمًا", "الفخ: السيارات لا تُسجّل أصولًا", "الفخ: كان يجب تسجيلها مصروفًا"],
    "الحساب العام للتقارير المجمعة، أما القيد اليومي الفعلي فعلى الفرعي: سيارة محددة، عميل شركة النور، مورد بعينه.",
    { lessonId: "lesson_1_debit_credit" }),
  trap("trap_hard_tb_totals_vs_balances", "balance", "hard", "خلط نوعي ميزان المراجعة",
    "محاسب طلب «ميزان مراجعة بالأرصدة» فسلّمه زميله جدولًا فيه لكل حساب عمودا مجموع مدين ومجموع دائن عن الفترة.",
    ["الفخ: ده ميزان بالمجاميع لا بالأرصدة؛ بالأرصدة يعرض صافي رصيد كل حساب في جهة واحدة فقط", "المسلّم سليم تمامًا", "الفخ: النوعان اسمان لشيء واحد بلا فرق", "الفخ: بالأرصدة لا يحتاج توازن"],
    "بالمجاميع يعرض حركة الفترة كاملة لتتبّع الترحيل، وبالأرصدة يعرض الناتج الصافي الذي تُبنى عليه القوائم.",
    { lessonId: "lesson_2_ledgers_tb" }),
  trap("trap_easy_sales_cash_profit", "balance", "easy", "مبيعات وكاش وربح",
    "صاحب شركة قال: «بعنا بـ 300,000.00 جنيه وحصّلنا 300,000.00، يبقى ربحنا 300,000.00».",
    ["الفخ: المبيعات والكاش المحصّل ليسا الربح؛ الربح بعد طرح تكلفة البضاعة والمصروفات", "الكلام سليم تمامًا", "الفخ: الربح هو الكاش ناقص المشتريات فقط دائمًا", "الفخ: التحصيل الكامل يلغي التكلفة"],
    "حتى مع التحصيل الكامل، لا يُعرف الربح قبل خصم تكلفة ما بيع والمصروفات التشغيلية بالاستحقاق.",
    { lessonId: "lesson_0_profit_cash" }),
];

export const TRAP_STATIC_COUNT = TRAP_QUESTIONS.length;

/* ------------------------------------------------------------------ */

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function finalize(item: RawTrap): TrapQuestion {
  const correctText = item.options[0];
  const options = shuffle([...item.options]);
  return {
    id: item.dedupKey,
    dedupKey: item.dedupKey,
    category: item.category,
    difficulty: item.difficulty,
    titleAr: item.titleAr,
    scenarioAr: item.scenarioAr,
    scenarioLtr: item.scenarioLtr,
    options,
    correctIndex: options.indexOf(correctText),
    trapExplanationAr: item.trapExplanationAr,
    lessonId: item.lessonId,
    excelFunctionId: item.excelFunctionId,
    termId: item.termId,
  };
}

const DIFFICULTY_SEQUENCE: TrapDifficulty[] = [
  "easy", "easy",
  "medium", "medium",
  "hard", "hard",
];

/** Builds exactly 6 questions: 2 easy, 2 medium, 2 hard, no repeats. */
export function buildTrapRound(recentDedupKeys: string[] = []): TrapQuestion[] {
  const recent = new Set(recentDedupKeys);
  const used = new Set<string>();
  const round: TrapQuestion[] = [];

  for (const difficulty of DIFFICULTY_SEQUENCE) {
    const candidates = shuffle(TRAP_QUESTIONS.filter((item) => item.difficulty === difficulty));
    const tiers: RawTrap[][] = [
      candidates.filter((item) => !used.has(item.dedupKey) && !recent.has(item.dedupKey)),
      candidates.filter((item) => !used.has(item.dedupKey)),
      candidates,
    ];
    let picked: RawTrap | undefined;
    for (const tier of tiers) {
      if (tier.length > 0) {
        picked = tier[0];
        break;
      }
    }
    if (!picked) continue;
    used.add(picked.dedupKey);
    round.push(finalize(picked));
  }

  return round;
}
