/* ==========================================================================
   EMG Accounting Academy — "اختبر ذاكرتك المحاسبية" question bank
   Internal ids keep the 'millionaire' prefix for forward compatibility.
   - Static authored bank balanced across term / excel / entry / balance.
   - Data-driven variants from the glossary (20 terms) and the Excel
     formula library (12 formulas, linked by excelFunctionId).
   - Dynamic numeric generators create fresh numbers every round.
   - Every round is exactly 12 questions: 4 easy, 4 medium, 4 hard.
   ========================================================================== */

import { EXCEL_FORMULAS } from "@/data/excelAccountingData";
import { GLOSSARY_TERMS } from "@/data/glossaryTerms";
import { money, roundMoney } from "@/data/questionBankGenerators";

export type MillionaireCategoryFilter = "random" | "term" | "excel" | "entry" | "balance";
export type MillionaireCategory = Exclude<MillionaireCategoryFilter, "random">;
export type MillionaireDifficulty = "easy" | "medium" | "hard";

export interface MillionaireQuestion {
  id: string;
  dedupKey: string;
  category: MillionaireCategory;
  difficulty: MillionaireDifficulty;
  titleAr: string;
  questionAr: string;
  options: string[];
  correctIndex: number;
  explanationAr: string;
  lessonId?: string;
  excelFunctionId?: string;
  termId?: string;
}

interface RawQuestion {
  dedupKey: string;
  category: MillionaireCategory;
  difficulty: MillionaireDifficulty;
  titleAr: string;
  questionAr: string;
  options: [string, string, string, string];
  explanationAr: string;
  lessonId?: string;
  excelFunctionId?: string;
  termId?: string;
}

function raw(
  dedupKey: string,
  category: MillionaireCategory,
  difficulty: MillionaireDifficulty,
  titleAr: string,
  questionAr: string,
  options: [string, string, string, string],
  explanationAr: string,
  links: { lessonId?: string; excelFunctionId?: string; termId?: string } = {},
): RawQuestion {
  return { dedupKey, category, difficulty, titleAr, questionAr, options, explanationAr, ...links };
}

/* ------------------------------------------------------------------ */
/* Static authored bank — 24 questions (2 per category per difficulty) */
/* ------------------------------------------------------------------ */

export const MILLIONAIRE_STATIC_QUESTIONS: RawQuestion[] = [
  /* ------------------------------ term ------------------------------ */
  raw("term_easy_equation", "term", "easy", "المعادلة المحاسبية",
    "ما الصيغة الصحيحة للمعادلة المحاسبية؟",
    ["الأصول = الخصوم + حقوق الملكية", "الأصول + الخصوم = حقوق الملكية", "الإيراد = الكاش المحصّل", "الربح = رصيد الخزينة"],
    "المعادلة المحاسبية: الأصول = الخصوم + حقوق الملكية، وتظل متوازنة بعد كل قيد.",
    { lessonId: "lesson_1_equation", termId: "accounting_equation" }),
  raw("term_easy_debit", "term", "easy", "المدين والدائن",
    "زيادة حساب الأصول (مثل الخزينة) تُسجّل عادة في الجانب:",
    ["المدين", "الدائن", "لا تُسجّل", "حسب مزاج المحاسب"],
    "الأصول والمصروفات تزيد بالمدين، بينما الخصوم وحقوق الملكية والإيرادات تزيد بالدائن.",
    { lessonId: "lesson_1_debit_credit", termId: "debit_credit" }),
  raw("term_medium_contra", "term", "medium", "الحسابات العكسية",
    "مجمع الإهلاك (1060) حساب عكسي للأصول الثابتة، فطبيعته:",
    ["دائن ويُطرح من تكلفة الأصل", "مدين ويُضاف لتكلفة الأصل", "التزام مستقل للموردين", "إيراد مؤجل"],
    "الحساب العكسي يأخذ عكس طبيعة فئته الأم: مجمع الإهلاك دائن ويُطرح من الأصل للوصول لصافي القيمة الدفترية.",
    { lessonId: "lesson_2_depreciation", termId: "debit_credit" }),
  raw("term_medium_accrual", "term", "medium", "أساس الاستحقاق",
    "وفق أساس الاستحقاق، يُثبت الإيراد عندما:",
    ["يتحقق ويُسلّم بغض النظر عن التحصيل", "يدخل الكاش الخزينة فقط", "يصدر عرض السعر", "ينتهي الشهر فقط"],
    "الاستحقاق يفصل بين تحقق الإيراد وتوقيت التحصيل النقدي؛ البيع الآجل إيراد مع حساب عملاء.",
    { lessonId: "lesson_1_principles" }),
  raw("term_hard_nbv", "term", "hard", "صافي القيمة الدفترية",
    "صافي القيمة الدفترية للأصل الثابت (NBV) يساوي:",
    ["التكلفة التاريخية − مجمع الإهلاك", "التكلفة + مجمع الإهلاك", "ثمن البيع − الربح", "الإهلاك السنوي × العمر"],
    "NBV = التكلفة − مجمع الإهلاك المتراكم، وهو الرقم الذي يظهر في قائمة المركز المالي.",
    { lessonId: "lesson_2_depreciation" }),
  raw("term_hard_going", "term", "hard", "فرض الاستمرارية",
    "فرض الاستمرارية (Going Concern) يعني افتراض أن الشركة:",
    ["ستواصل نشاطها في المستقبل المنظور", "ستصفّي أصولها نهاية الشهر", "تغيّر نشاطها كل سنة", "لا تحتاج قوائم مالية"],
    "الاستمرارية تعني إعداد القوائم بافتراض استمرار النشاط، ولذلك تُرحّل الأصول بتكلفتها وتُهلَك على عمرها الإنتاجي.",
    { lessonId: "lesson_1_principles" }),

  raw("term_easy_stakeholders_internal", "term", "easy", "المستفيدون الداخليون",
    "أي مما يلي يُعد مستفيدًا داخليًا من المعلومات المحاسبية؟",
    ["الإدارة العليا ومجلس الإدارة", "البنك المقرض", "مصلحة الضرائب", "المستثمرون من خارج الشركة"],
    "المستفيدون الداخليون هم من يديرون المنشأة: الإدارة العليا ومجلس الإدارة والموظفون والمحاسبون؛ البنوك والضرائب والمستثمرون خارجيون.",
    { lessonId: "lesson_1_principles" }),
  raw("term_medium_stakeholders_external", "term", "medium", "المستفيدون الخارجيون",
    "أي قائمة تضم مستفيدين خارجيين فقط؟",
    ["المستثمرون والبنوك والمقرضون ومصلحة الضرائب والعملاء والموردون", "المدير التنفيذي وموظفو المبيعات والمحاسبون", "مجلس الإدارة والإدارة العليا فقط", "المحاسبون وموظفو المبيعات فقط"],
    "الخارجي من يتخذ قراره من خارج المنشأة: مستثمر ومقرض وحكومة وعملاء وموردون؛ المدير التنفيذي وموظف المبيعات داخليون مهما كبر منصبهما.",
    { lessonId: "lesson_1_principles" }),
  raw("term_medium_financing_stages", "term", "medium", "أنشطة المنشأة الثلاثة",
    "ما الترتيب الصحيح لأنشطة أي منشأة منذ إنشائها؟",
    ["تمويل ← استثمار ← تشغيل", "تشغيل ← تمويل ← استثمار", "استثمار ← تشغيل ← تمويل", "تمويل ← تشغيل ← استثمار"],
    "نبدأ بالتمويل (مصادر الفلوس: ملكية أو التزام)، ثم الاستثمار في الأصول، ثم تشغيلها لتحقيق الإيراد.",
    { lessonId: "lesson_1_equation" }),
  raw("balance_easy_asset_source", "balance", "easy", "مصدر تمويل الأصل",
    "اشترت شركة معدات بمبلغ كبير. القاعدة التي تحكم هذه العملية دائمًا:",
    ["كل أصل في الشركة لازم يكون ليه مصدر: فلوس المالك أو التزام/قرض", "الأصول تظهر دون أي مصدر تمويل", "الأصل يُموَّل من الإيرادات المستقبلية فقط دائمًا", "لا علاقة بين الأصول والخصوم"],
    "جهة الاستخدامات (الأصول) لا توجد بلا جهة مصادر (حقوق ملكية أو التزامات) بنفس المبلغ في الميزانية.",
    { lessonId: "lesson_1_equation", termId: "accounting_equation" }),
  raw("balance_hard_sales_vs_profit", "balance", "hard", "إجمالي المبيعات والربح",
    "شركة إجمالي مبيعاتها 900,000.00 جنيه والكاش المحصّل فعليًا 500,000.00 جنيه. ما صافي ربحها؟",
    ["لا يمكن معرفته من الرقمين وحدهما؛ نحتاج تكلفة البضاعة والمصروفات، والكاش المحصّل ليس الربح", "400,000.00 جنيه (الفرق بينهما)", "500,000.00 جنيه (الكاش هو الربح)", "900,000.00 جنيه (المبيعات هي الربح)"],
    "صافي الربح = الإيرادات − تكلفة البضاعة − المصروفات بالاستحقاق؛ إجمالي المبيعات والكاش المحصّل رقمان مختلفان تمامًا عنه.",
    { lessonId: "lesson_0_profit_cash" }),

  /* ------------------------------ excel ----------------------------- */
  raw("excel_easy_sum", "excel", "easy", "دالة الجمع الأساسية",
    "لجمع عمود المدين كاملًا في ميزان مراجعة Excel تستخدم:",
    ["=SUM(C2:C20)", "=COUNTIFS(C2:C20)", "=TRIM(C2)", "=EOMONTH(C2, 0)"],
    "SUM تجمع نطاقًا رقميًا كاملًا، وهي أساس التحقق من إجمالي المدين والدائن.",
    { excelFunctionId: "sum" }),
  raw("excel_easy_if", "excel", "easy", "فحص التوازن التلقائي",
    "لبناء خلية تكتب «متوازن» عندما يتساوى المدين والدائن تستخدم:",
    ["=IF(ROUND(C2-D2, 2)=0, \"متوازن\", \"غير متوازن\")", "=SUM(C2:D2)", "=VLOOKUP(C2, A:B, 2)", "=TRIM(D2)"],
    "IF مع ROUND تمنع فروق الكسور الوهمية وتحوّل فحص التوازن إلى تنبيه تلقائي قبل الترحيل.",
    { excelFunctionId: "if" }),
  raw("excel_medium_subtotal", "excel", "medium", "جمع الصفوف الظاهرة فقط",
    "جدول مصروفات مفلتر على فرع واحد، وتريد إجمالي الصفوف الظاهرة فقط:",
    ["=SUBTOTAL(9, D2:D500)", "=SUM(D2:D500)", "=COUNTIFS(D2:D500, \">0\")", "=ROUND(D2, 2)"],
    "SUBTOTAL بالكود 9 تجمع الصفوف الظاهرة بعد الفلتر وتتجاهل المخفية، بينما SUM تجمع الكل.",
    { excelFunctionId: "subtotal" }),
  raw("excel_medium_vlookup_false", "excel", "medium", "فخ البحث التقريبي",
    "أهم عنصر لا يجب نسيانه أبدًا في نهاية VLOOKUP للبحث المطابق تمامًا:",
    ["FALSE (أو 0) للمطابقة التامة", "TRUE للبحث التقريبي", "اسم الورقة", "علامة الدولار فقط"],
    "بدون FALSE تستخدم VLOOKUP بحثًا تقريبيًا وقد تجلب اسم حساب خاطئ تمامًا رغم أن الصيغة تبدو سليمة.",
    { excelFunctionId: "vlookup" }),
  raw("excel_hard_xlookup_version", "excel", "hard", "توافق إصدارات Excel",
    "زميلك يعمل على Excel 2019 وتريد بحثًا يسارًا آمنًا دون خطأ #NAME?. الأنسب:",
    ["INDEX + MATCH", "XLOOKUP", "SUMIFS", "EOMONTH"],
    "XLOOKUP غير مدعومة قبل Excel 2021/365 فتظهر #NAME?؛ بينما INDEX + MATCH تعمل على كل الإصدارات وتبحث في أي اتجاه.",
    { excelFunctionId: "index_match" }),
  raw("excel_hard_countifs_dup", "excel", "hard", "كشف الفاتورة المكررة",
    "لكشف فاتورة مورد سُجّلت مرتين قبل صرف الشيك، الفحص الأدق:",
    ["COUNTIFS بشرطي المورد ورقم الفاتورة معًا", "فحص رقم الفاتورة وحده", "SUM لعمود المبالغ", "IFERROR حول نتيجة البحث"],
    "رقم الفاتورة وحده قد يتصادف بين موردين مختلفين؛ شرطا المورد والرقم معًا يكشفان التكرار الحقيقي فقط.",
    { excelFunctionId: "countifs" }),

  /* ------------------------------ entry ----------------------------- */
  raw("entry_easy_cash_sale", "entry", "easy", "بيع نقدي",
    "باعت الشركة بضاعة نقدًا بمبلغ 5,000.00 ج.م. القيد الصحيح:",
    ["مدين الخزينة 5,000.00 / دائن إيراد المبيعات 5,000.00", "مدين إيراد المبيعات / دائن الخزينة", "مدين العملاء / دائن الخزينة", "مدين المصروفات / دائن رأس المال"],
    "البيع النقدي: الكاش أصل زاد (مدين)، والإيراد زاد (دائن).",
    { lessonId: "lesson_2_journal_entries" }),
  raw("entry_easy_pay_supplier", "entry", "easy", "سداد مورد",
    "سددت الشركة لمورد مبلغًا مستحقًا من الخزينة. القيد الصحيح:",
    ["مدين الموردين / دائن الخزينة", "مدين الخزينة / دائن الموردين", "مدين المشتريات / دائن رأس المال", "مدين الموردين / دائن إيراد المبيعات"],
    "سداد الالتزام ينقص الخصوم (مدين الموردين) وينقص الأصل النقدي (دائن الخزينة).",
    { lessonId: "lesson_2_ar_ap" }),
  raw("entry_medium_rent_accrual", "entry", "medium", "مصروف مستحق",
    "إيجار شهر ديسمبر لم يُدفع حتى نهاية الشهر. قيد التسوية الصحيح:",
    ["مدين مصروف الإيجار / دائن مصروفات مستحقة (2020)", "لا قيد حتى الدفع", "مدين الخزينة / دائن الإيجار", "مدين مصروفات مقدمة / دائن الإيجار"],
    "الاستحقاق يثبت المصروف في شهره مقابل التزام مستحق، وعند الدفع لاحقًا يُقفل الالتزام لا المصروف.",
    { lessonId: "lesson_2_adjustments" }),
  raw("entry_medium_prepaid", "entry", "medium", "مصروف مقدم",
    "دفعت الشركة تأمين سنة مقدمًا نقدًا. القيد عند الدفع:",
    ["مدين مصروفات مقدمة (أصل) / دائن الخزينة", "مدين مصروف التأمين فورًا بكامل السنة", "دائن إيراد مقدم", "مدين العملاء / دائن الخزينة"],
    "المبلغ المدفوع مقدمًا أصل يُستهلك شهريًا؛ تحميله كله على شهر الدفع يضخّم مصروف ذلك الشهر خطأً.",
    { lessonId: "lesson_2_adjustments" }),
  raw("entry_hard_return", "entry", "hard", "مردودات مبيعات",
    "عميل ردّ بضاعة كان اشتراها بالآجل. قيد المردودات لدى البائع (بسعر البيع):",
    ["مدين مردودات المبيعات (4020) / دائن العملاء", "مدين العملاء / دائن المبيعات", "مدين الخزينة / دائن المبيعات", "مدين تكلفة البضاعة / دائن العملاء"],
    "مردودات المبيعات حساب عكسي للإيراد (مدين) وتخفيض مستحق العميل (دائن)، إضافة لقيد التكلفة والمخزون في الجرد المستمر.",
    { lessonId: "lesson_2_ar_ap" }),
  raw("entry_hard_disposal", "entry", "hard", "استبعاد أصل ثابت",
    "عند بيع أصل ثابت مستعمل، ثمن البيع يُسجّل:",
    ["مقابل إقفال الأصل ومجمع إهلاكه والفرق ربح/خسارة استبعاد", "داخل إيراد المبيعات الأساسي (4010)", "كله ربحًا دون إقفال المجمع", "مصروفًا إداريًا"],
    "يُقفل الأصل بتكلفته ومجمع إهلاكه، والفرق بين صافي القيمة الدفترية وثمن البيع ربح أو خسارة استبعاد — وليس إيراد مبيعات.",
    { lessonId: "lesson_2_depreciation" }),

  raw("entry_easy_capital", "entry", "easy", "إيداع رأس المال",
    "أودع المالك مبلغًا نقديًا في خزينة الشركة كرأس مال. القيد الصحيح:",
    ["مدين الخزينة / دائن رأس المال", "مدين رأس المال / دائن الخزينة", "مدين المصروفات / دائن الخزينة", "مدين العملاء / دائن رأس المال"],
    "دخول نقدية للشركة يزيد الأصل (مدين الخزينة) ويزيد حقوق الملكية (دائن رأس المال).",
    { lessonId: "lesson_2_journal_entries" }),
  raw("entry_medium_credit_purchase", "entry", "medium", "شراء بالآجل",
    "اشترت الشركة بضاعة بالآجل من مورد (جرد مستمر). القيد الصحيح:",
    ["مدين المخزون / دائن الموردين", "مدين المخزون / دائن الخزينة", "مدين تكلفة البضاعة / دائن الموردين", "مدين الموردين / دائن المخزون"],
    "الشراء الآجل يزيد المخزون (مدين) وينشئ التزامًا للمورد (دائن) دون حركة خزينة.",
    { lessonId: "lesson_2_ar_ap" }),
  raw("entry_hard_depreciation_entry", "entry", "hard", "قيد الإهلاك الشهري",
    "قيد إثبات إهلاك شهر لآلة إنتاج:",
    ["مدين مصروف الإهلاك / دائن مجمع الإهلاك (1060)", "مدين مجمع الإهلاك / دائن الخزينة", "مدين الأصل الثابت / دائن مصروف الإهلاك", "لا قيد لأن الإهلاك غير نقدي"],
    "الإهلاك مصروف يُثبت شهريًا مقابل الحساب العكسي مجمع الإهلاك، ولا علاقة له بالخزينة.",
    { lessonId: "lesson_2_depreciation" }),
  raw("entry_hard_reversing", "entry", "hard", "عكس قيد خاطئ",
    "اكتشفت أن قيدًا سُجّل بحساب خاطئ ورُحّل فعلًا. التصرف المحاسبي الصحيح:",
    ["تسجيل قيد عكسي يلغي أثره ثم القيد الصحيح", "مسح القيد من الدفاتر نهائيًا", "تجاهله لأنه رُحّل", "تسجيل القيد الصحيح فوقه دون عكس"],
    "القيود المرحّلة لا تُمسح؛ يُسجّل قيد عكسي موثّق ثم القيد الصحيح، وإلا تضاعف الأثر في الدفاتر.",
    { lessonId: "lesson_2_journal_entries" }),

  /* ----------------------------- balance ---------------------------- */
  raw("balance_easy_profit_cash", "balance", "easy", "الربح ليس كاش",
    "شركة حققت ربحًا هذا الشهر لكن رصيد الخزينة نقص. التفسير الصحيح غالبًا:",
    ["الربح والكاش مختلفان؛ مبيعات آجلة أو سداد التزامات ينقص الكاش دون أن يلغي الربح", "مستحيل، الربح يعني كاش زاد حتمًا", "خطأ في المعادلة المحاسبية", "يجب حذف قيود الشهر"],
    "الربح يُحسب بالاستحقاق، والكاش يتحرك بالتحصيل والدفع الفعلي؛ قد يزيد الربح وينقص الكاش في نفس الشهر.",
    { lessonId: "lesson_0_profit_cash" }),
  raw("balance_easy_tb", "balance", "easy", "ميزان المراجعة المتوازن",
    "تساوي مجموع المدين والدائن في ميزان المراجعة يعني بالضرورة:",
    ["لا يعني خلو القوائم من كل الأخطاء؛ أخطاء كاملة الطرفين قد لا تظهر", "عدم وجود أي خطأ إطلاقًا", "أن الربح محسوب صح حتمًا", "أن الإقفال تم فعلًا"],
    "الميزان المتوازن يثبت تساوي الطرفين فقط؛ قيد منسي بالكامل أو حساب خاطئ بنفس الجانب قد يمر دون أن يكشفه.",
    { lessonId: "lesson_2_ledgers_tb" }),
  raw("balance_medium_current_ratio", "balance", "medium", "السيولة الجارية",
    "نسبة السيولة الجارية تُحسب بقسمة:",
    ["الأصول المتداولة ÷ الخصوم المتداولة", "الخصوم ÷ الأصول", "صافي الربح ÷ المبيعات", "المبيعات ÷ المخزون"],
    "السيولة الجارية تقارن ما يتحول لنقد قريبًا بما يُدفع قريبًا: أصول متداولة ÷ خصوم متداولة.",
    { lessonId: "lesson_3_cashflow_ratios" }),
  raw("balance_medium_gross_margin", "balance", "medium", "هامش مجمل الربح",
    "هامش مجمل الربح يساوي:",
    ["(المبيعات − تكلفة البضاعة المباعة) ÷ المبيعات", "صافي الربح ÷ الأصول", "المبيعات ÷ تكلفة البضاعة", "إجمالي الأصول ÷ المبيعات"],
    "مجمل الربح = صافي المبيعات − تكلفة البضاعة المباعة، وهامشه يُقاس نسبة إلى المبيعات نفسها.",
    { lessonId: "lesson_3_statements" }),
  raw("balance_hard_closing", "balance", "hard", "قيود الإقفال",
    "في نهاية الفترة تُقفل حسابات الإيرادات والمصروفات بينما حسابات الأصول والخصوم:",
    ["تُرحّل أرصدتها للفترة التالية ولا تُصفّر", "تُصفّر كلها أيضًا", "تتحول كلها لإيرادات", "تُلغى من الدليل"],
    "الإقفال يصفّر الحسابات الاسمية (إيراد ومصروف) في ملخص الدخل، أما حسابات المركز المالي فتستمر أرصدتها.",
    { lessonId: "lesson_3_closing" }),
  raw("balance_hard_dep_cash", "balance", "hard", "الإهلاك والتدفق النقدي",
    "مصروف الإهلاك في قائمة التدفقات النقدية (الطريقة غير المباشرة):",
    ["يُضاف مرة أخرى لصافي الربح لأنه مصروف غير نقدي", "يُخصم كتدفق نقدي خارج", "يُلغي صافي الربح", "يُسجّل إيرادًا"],
    "الإهلاك خفّض الربح دون خروج كاش فعلي، لذلك يُعاد إضافته عند تحويل الربح إلى تدفق نقدي تشغيلي.",
    { lessonId: "lesson_3_cashflow_ratios" }),
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function finalize(item: RawQuestion): MillionaireQuestion {
  const correctText = item.options[0];
  const options = shuffle([...item.options]);
  return {
    id: item.dedupKey,
    dedupKey: item.dedupKey,
    category: item.category,
    difficulty: item.difficulty,
    titleAr: item.titleAr,
    questionAr: item.questionAr,
    options,
    correctIndex: options.indexOf(correctText),
    explanationAr: item.explanationAr,
    lessonId: item.lessonId,
    excelFunctionId: item.excelFunctionId,
    termId: item.termId,
  };
}

function randInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function uniqueOptions(values: number[]): [string, string, string, string] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const text = money(roundMoney(value));
    if (!seen.has(text)) {
      seen.add(text);
      out.push(text);
    }
  }
  let filler = 100;
  while (out.length < 4) {
    const text = money(filler);
    if (!seen.has(text)) {
      seen.add(text);
      out.push(text);
    }
    filler += 137;
  }
  return [out[0], out[1], out[2], out[3]];
}

/* ------------------------------------------------------------------ */
/* Data-driven pools from glossary terms and Excel formulas            */
/* ------------------------------------------------------------------ */

function difficultyByIndex(index: number): MillionaireDifficulty {
  if (index % 3 === 0) return "easy";
  if (index % 3 === 1) return "medium";
  return "hard";
}

function termPool(): RawQuestion[] {
  return GLOSSARY_TERMS.map((term, index) => {
    const others = shuffle(GLOSSARY_TERMS.filter((item) => item.id !== term.id)).slice(0, 3);
    return raw(
      `term_gloss_${term.id}`,
      "term",
      difficultyByIndex(index),
      term.termAr,
      `ما المصطلح المحاسبي الذي يعبّر عن: «${term.simpleAr}»`,
      [term.termAr, others[0].termAr, others[1].termAr, others[2].termAr],
      `${term.termAr}: ${term.academicAr} مثال: ${term.exampleAr}`,
      { termId: term.id },
    );
  });
}

function excelPool(): RawQuestion[] {
  return EXCEL_FORMULAS.map((formula, index) => {
    const others = shuffle(EXCEL_FORMULAS.filter((item) => item.id !== formula.id)).slice(0, 3);
    return raw(
      `excel_lib_${formula.id}`,
      "excel",
      difficultyByIndex(index),
      `دالة ${formula.name}`,
      `تريد ${formula.whenToUseAr} أي دالة تستخدم؟`,
      [formula.name, others[0].name, others[1].name, others[2].name],
      `${formula.name}: ${formula.formulaSyntaxLtr} — تنبيه: ${formula.commonTrapAr}`,
      { excelFunctionId: formula.id },
    );
  });
}

/* ------------------------------------------------------------------ */
/* Dynamic numeric generators — fresh numbers on every round           */
/* ------------------------------------------------------------------ */

function genVatTotal(): RawQuestion {
  const net = randInt(20, 200) * 50;
  const total = roundMoney(net * 1.14);
  return raw("gen_vat_total", "balance", "easy", "إجمالي فاتورة مع الضريبة",
    `فاتورة صافي قيمتها قبل الضريبة ${money(net)} ج.م وضريبة القيمة المضافة التدريبية 14%. ما الإجمالي المستحق على العميل؟`,
    uniqueOptions([total, net, roundMoney(net * 1.4), total + 100]),
    `الإجمالي = الصافي × 1.14 = ${money(total)} ج.م. لا تجمع الضريبة مرتين ولا تستخدم 40% بدل 14%.`,
    { lessonId: "lesson_0_daily_math" });
}

function genVatInside(): RawQuestion {
  const net = randInt(20, 160) * 50;
  const gross = roundMoney(net * 1.14);
  const tax = roundMoney(gross - net);
  return raw("gen_vat_inside", "balance", "medium", "استخراج الضريبة من الشامل",
    `فاتورة إجماليها الشامل للضريبة ${money(gross)} ج.م (ضريبة 14%). ما قيمة الضريبة وحدها؟`,
    uniqueOptions([tax, roundMoney(gross * 0.14), roundMoney(gross * 0.86), roundMoney(tax / 2)]),
    `نستخرج الصافي أولًا: الشامل ÷ 1.14 = ${money(net)}، والضريبة = الشامل − الصافي = ${money(tax)}. ضرب الشامل في 14% مباشرة خطأ شائع.`,
    { lessonId: "lesson_0_daily_math" });
}

function genEquity(): RawQuestion {
  const equity = randInt(30, 120) * 1000;
  const liabilities = randInt(10, 80) * 1000;
  const assets = equity + liabilities;
  return raw("gen_equity", "balance", "easy", "حساب حقوق الملكية",
    `إجمالي أصول شركة ${money(assets)} ج.م وإجمالي خصومها ${money(liabilities)} ج.م. ما حقوق الملكية؟`,
    uniqueOptions([equity, assets, liabilities, assets + liabilities]),
    `حقوق الملكية = الأصول − الخصوم = ${money(equity)} ج.م من المعادلة المحاسبية.`,
    { lessonId: "lesson_1_equation", termId: "accounting_equation" });
}

function genLiabilities(): RawQuestion {
  const equity = randInt(40, 150) * 1000;
  const liabilities = randInt(15, 90) * 1000;
  const assets = equity + liabilities;
  return raw("gen_liabilities", "balance", "medium", "حساب الخصوم",
    `أصول شركة ${money(assets)} ج.م وحقوق ملكيتها ${money(equity)} ج.م. ما إجمالي خصومها؟`,
    uniqueOptions([liabilities, equity, assets, assets - liabilities]),
    `الخصوم = الأصول − حقوق الملكية = ${money(liabilities)} ج.م.`,
    { lessonId: "lesson_1_equation", termId: "accounting_equation" });
}

function genNetProfit(): RawQuestion {
  const cogs = randInt(30, 90) * 1000;
  const revenue = cogs + randInt(40, 120) * 1000;
  const expenses = randInt(10, 50) * 1000;
  const profit = revenue - cogs - expenses;
  return raw("gen_net_profit", "balance", "medium", "صافي الربح",
    `مبيعات ${money(revenue)} ج.م، تكلفة بضاعة مباعة ${money(cogs)} ج.م، ومصروفات تشغيل ${money(expenses)} ج.م. ما صافي الربح؟`,
    uniqueOptions([profit, revenue - cogs, revenue - expenses, revenue]),
    `صافي الربح = المبيعات − تكلفة البضاعة − المصروفات = ${money(profit)} ج.م. مجمل الربح وحده ليس الصافي.`,
    { lessonId: "lesson_3_statements" });
}

function genDiscountNet(): RawQuestion {
  const qty = randInt(5, 40);
  const price = randInt(4, 30) * 25;
  const rate = [5, 10, 15, 20][randInt(0, 3)];
  const gross = qty * price;
  const net = roundMoney(gross * (1 - rate / 100));
  return raw("gen_discount_net", "balance", "hard", "صافي فاتورة بعد الخصم",
    `فاتورة ${qty} وحدة بسعر ${money(price)} ج.م للوحدة وخصم تجاري ${rate}%. ما صافي الفاتورة قبل الضريبة؟`,
    uniqueOptions([net, gross, roundMoney(gross * (1 - (rate + 5) / 100)), roundMoney(net * 1.14)]),
    `الإجمالي = ${money(gross)}، والصافي بعد خصم ${rate}% = ${money(net)} ج.م قبل أي ضريبة.`,
    { lessonId: "lesson_0_daily_math" });
}

function genCreditSaleEntry(): RawQuestion {
  const amount = randInt(8, 90) * 250;
  const text = money(amount);
  return raw("gen_credit_sale_entry", "entry", "medium", "قيد بيع بالآجل",
    `باعت الشركة بضاعة بالآجل بمبلغ ${text} ج.م. ما القيد الصحيح؟`,
    [
      `مدين العملاء ${text} / دائن إيراد المبيعات ${text}`,
      `مدين الخزينة ${text} / دائن إيراد المبيعات ${text}`,
      `مدين إيراد المبيعات ${text} / دائن العملاء ${text}`,
      `مدين المصروفات ${text} / دائن العملاء ${text}`,
    ],
    "البيع بالآجل يزيد العملاء (مدين) والإيراد (دائن)؛ الخزينة لا تتحرك حتى التحصيل الفعلي.",
    { lessonId: "lesson_2_ar_ap" });
}

function genCashPurchaseEntry(): RawQuestion {
  const amount = randInt(6, 60) * 250;
  const text = money(amount);
  return raw("gen_cash_purchase_entry", "entry", "easy", "قيد شراء نقدي",
    `اشترت الشركة بضاعة نقدًا بمبلغ ${text} ج.م (جرد مستمر). ما القيد الصحيح؟`,
    [
      `مدين المخزون ${text} / دائن الخزينة ${text}`,
      `مدين الخزينة ${text} / دائن المخزون ${text}`,
      `مدين الموردين ${text} / دائن الخزينة ${text}`,
      `مدين تكلفة البضاعة المباعة ${text} / دائن الخزينة ${text}`,
    ],
    "شراء المخزون يزيد أصل المخزون (مدين) وينقص الخزينة (دائن)؛ التكلفة تُسجّل عند البيع لا الشراء في الجرد المستمر.",
    { lessonId: "lesson_2_inventory" });
}

function genSlnDepreciation(): RawQuestion {
  const life = [4, 5, 8, 10][randInt(0, 3)];
  const annual = randInt(6, 30) * 500;
  const salvage = randInt(0, 20) * 500;
  const cost = annual * life + salvage;
  return raw("gen_sln_depreciation", "balance", "hard", "إهلاك القسط الثابت SLN",
    `أصل تكلفته ${money(cost)} ج.م وقيمته التخريدية ${money(salvage)} ج.م وعمره ${life} سنوات. ما قسط الإهلاك السنوي الثابت (SLN)؟`,
    uniqueOptions([annual, roundMoney(annual / 12), roundMoney(cost / life), cost - salvage]),
    `القسط السنوي = (التكلفة − التخريدية) ÷ العمر = ${money(annual)} ج.م. تجاهل القيمة التخريدية يضخّم القسط.`,
    { lessonId: "lesson_2_depreciation" });
}

function genTrialBalanceDiff(): RawQuestion {
  const diff = randInt(2, 40) * 125;
  const credit = randInt(400, 900) * 1000;
  const debit = credit + diff;
  return raw("gen_trial_balance_diff", "balance", "hard", "فرق ميزان المراجعة",
    `مجموع مدين ميزان المراجعة ${money(debit)} ج.م ومجموع دائنه ${money(credit)} ج.م. ما وصف الفرق الصحيح؟`,
    [
      `الجانب الدائن ناقص بمقدار ${money(diff)}`,
      `الجانب المدين ناقص بمقدار ${money(diff)}`,
      "الميزان متوازن تمامًا",
      `الفرق ${money(diff * 2)} في الجانبين`,
    ],
    `الفرق = المدين − الدائن = ${money(diff)}، والجانب الأصغر (الدائن) هو الناقص. لا ترحّل أي قيد تسوية قبل تتبّع سبب الفرق.`,
    { lessonId: "lesson_2_ledgers_tb" });
}

export const MILLIONAIRE_GENERATORS: { id: string; difficulties: MillionaireDifficulty[]; make: () => RawQuestion }[] = [
  { id: "gen_vat_total", difficulties: ["easy"], make: genVatTotal },
  { id: "gen_vat_inside", difficulties: ["medium"], make: genVatInside },
  { id: "gen_equity", difficulties: ["easy"], make: genEquity },
  { id: "gen_liabilities", difficulties: ["medium"], make: genLiabilities },
  { id: "gen_net_profit", difficulties: ["medium"], make: genNetProfit },
  { id: "gen_discount_net", difficulties: ["hard"], make: genDiscountNet },
  { id: "gen_credit_sale_entry", difficulties: ["medium"], make: genCreditSaleEntry },
  { id: "gen_cash_purchase_entry", difficulties: ["easy"], make: genCashPurchaseEntry },
  { id: "gen_sln_depreciation", difficulties: ["hard"], make: genSlnDepreciation },
  { id: "gen_trial_balance_diff", difficulties: ["hard"], make: genTrialBalanceDiff },
];

export const MILLIONAIRE_STATIC_COUNT = MILLIONAIRE_STATIC_QUESTIONS.length;
export const MILLIONAIRE_GENERATOR_COUNT = MILLIONAIRE_GENERATORS.length;

/* ------------------------------------------------------------------ */
/* Round builder — exactly 12: 4 easy, 4 medium, 4 hard                */
/* ------------------------------------------------------------------ */

const ALL_CATEGORIES: MillionaireCategory[] = ["term", "excel", "entry", "balance"];
const DIFFICULTY_SEQUENCE: MillionaireDifficulty[] = [
  "easy", "easy", "easy", "easy",
  "medium", "medium", "medium", "medium",
  "hard", "hard", "hard", "hard",
];

function buildPool(category: MillionaireCategoryFilter): RawQuestion[] {
  const categories = category === "random" ? ALL_CATEGORIES : [category];
  const pool: RawQuestion[] = [
    ...MILLIONAIRE_STATIC_QUESTIONS.filter((item) => categories.includes(item.category)),
    ...termPool().filter((item) => categories.includes(item.category)),
    ...excelPool().filter((item) => categories.includes(item.category)),
  ];
  for (const generator of MILLIONAIRE_GENERATORS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const generated = generator.make();
      if (categories.includes(generated.category)) pool.push(generated);
    }
  }
  return pool;
}

export function buildMillionaireRound(
  category: MillionaireCategoryFilter,
  recentDedupKeys: string[] = [],
): MillionaireQuestion[] {
  const pool = buildPool(category);
  const recent = new Set(recentDedupKeys);
  const used = new Set<string>();
  const round: MillionaireQuestion[] = [];

  for (const difficulty of DIFFICULTY_SEQUENCE) {
    const candidates = shuffle(pool.filter((item) => item.difficulty === difficulty));
    const tiers: RawQuestion[][] = [
      candidates.filter((item) => !used.has(item.dedupKey) && !recent.has(item.dedupKey)),
      candidates.filter((item) => !used.has(item.dedupKey)),
      candidates,
    ];
    let picked: RawQuestion | undefined;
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
