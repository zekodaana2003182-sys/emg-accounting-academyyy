/* ==========================================================================
   ZeroSum — 20 Bilingual Foundational Accounting Terms
   Each term has a simple Egyptian explanation, an academic explanation,
   and a concrete EMG Trading example. Used by the GlossaryView + HomeTab
   quick review drawer.
   ========================================================================== */

export type GlossaryCategory =
  | "أساسيات"
  | "الحسابات"
  | "الدورة اليومية"
  | "المخزون والأصول"
  | "القوائم والتسويات";

export interface GlossaryTerm {
  id: string;
  termAr: string;
  termEn: string;
  category: GlossaryCategory;
  synonymsAr: string[];
  simpleAr: string;
  academicAr: string;
  exampleAr: string;
  relatedCoaCodes: string[];
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: "financial_accounting",
    termAr: "المحاسبة المالية",
    termEn: "Financial Accounting",
    category: "أساسيات",
    synonymsAr: ["محاسبة القوائم", "Financial Reporting"],
    simpleAr:
      "بتسجل كل العمليات المالية للشركة على أساس الاستحقاق (مش بس الفلوس اللي دخلت وطلعت)، وتطلع منها قائمة الدخل والمركز المالي والتدفقات النقدية في آخر الفترة.",
    academicAr:
      "فرع من المحاسبة يسجّل العمليات المالية ويلخّصها على أساس الاستحقاق لإعداد القوائم المالية للمستخدمين الخارجيين وفق معايير معترف بها.",
    exampleAr:
      "في EMG Trading: قيد بيع لابتوب بالآجل يزيد الإيراد (4010) ويزيد العملاء (1030).",
    relatedCoaCodes: [],
  },
  {
    id: "accounting_equation",
    termAr: "المعادلة المحاسبية",
    termEn: "Accounting Equation",
    category: "أساسيات",
    synonymsAr: ["الأصول = الخصوم + الحقوق", "Balance Sheet Equation"],
    simpleAr:
      "الأصول = الخصوم + حقوق الملكية. كل حاجة في الشركة منين جايز وطلعت فين.",
    academicAr:
      "الأصول تساوي مجموع الخصوم وحقوق الملكية في كل لحظة.",
    exampleAr:
      "في D1: كاش 30,000.00 + عملاء 25,000.00 = 55,000.00 أصول؛ رأس مال 30,000.00 + ربح 5,000.00 + موردون 20,000.00 = 55,000.00.",
    relatedCoaCodes: [],
  },
  {
    id: "double_entry",
    termAr: "القيد المزدوج",
    termEn: "Double-Entry Bookkeeping",
    category: "أساسيات",
    synonymsAr: ["القيد المزدوج", "Two-sided entries"],
    simpleAr:
      "كل مبلغ له جانبين: مدين ودائن بنفس القيمة. مش ممكن تسجل حاجة من غير مقابل.",
    academicAr:
      "كل معاملة لها أثر مزدوج في حسابين على الأقل، ومجموع المدين يساوي مجموع الدائن.",
    exampleAr:
      "شراء لابتوب كاش: مدين 1040 بـ18,000.00 ودائن 1010 بـ18,000.00.",
    relatedCoaCodes: [],
  },
  {
    id: "debit_credit",
    termAr: "المدين والدائن",
    termEn: "Debit & Credit",
    category: "أساسيات",
    synonymsAr: ["Dr / Cr", "جانبا القيد"],
    simpleAr:
      "المدين جانب الزيادة للأصول والمصروفات، والدائن جانب الزيادة للخصوم والحقوق والإيرادات.",
    academicAr:
      "المدين هو الجانب الأيسر في القيد، والدائن الجانب الأيمن، ويحدد الجانب حسب طبيعة الحساب.",
    exampleAr:
      "زيادة البنك (1020) → مدين. زيادة الموردين (2010) → دائن.",
    relatedCoaCodes: [],
  },
  {
    id: "chart_of_accounts",
    termAr: "دليل الحسابات",
    termEn: "Chart of Accounts — CoA",
    category: "الحسابات",
    synonymsAr: ["الدفتر المحاسبي", "CoA"],
    simpleAr:
      "قائمة بالحسابات اللي بتتعامل معها الشركة، كل حساب بكود واسمه وطبيعة رصيده.",
    academicAr:
      "مجموعة الحسابات المنظمة التي تُستخدم لتصنيف المعاملات في الدفاتر.",
    exampleAr:
      "في EMG Trading: 1010 صندوق، 1020 بنك، 2010 موردون، 4010 إيرادات.",
    relatedCoaCodes: [],
  },
  {
    id: "contra_account",
    termAr: "الحساب العكسي",
    termEn: "Contra Account",
    category: "الحسابات",
    synonymsAr: ["Contra", "حساب سالب"],
    simpleAr:
      "حساب بيده رصيد معاكس لطبيعة فئته، وبيقلل قيمة حساب تاني بدال ما يزيده.",
    academicAr:
      "حساب له رصيد طبيعي معاكس لطبيعة فئته الأساسية ويُستخدم لتخفيض حساب مرتبط.",
    exampleAr:
      "مجمع الإهلاك (1060) دائن ويقلل الأصول الثابتة (1050).",
    relatedCoaCodes: ["1060", "4020"],
  },
  {
    id: "assets",
    termAr: "الأصول",
    termEn: "Assets",
    category: "الحسابات",
    synonymsAr: ["موجودات", "ما تملكه الشركة"],
    simpleAr:
      "كل حاجة تملكها الشركة ولها قيمة: كاش، بنك، مخزون، أصول ثابتة.",
    academicAr:
      "الموارد الاقتصادية التي تسيطر عليها الشركة وتُنتظر أن تحقق منافع مستقبلية.",
    exampleAr:
      "في EMG Trading: 1010 كاش + 1020 بنك + 1040 مخزون + 1050 أصول ثابتة.",
    relatedCoaCodes: ["1010–1060"],
  },
  {
    id: "liabilities",
    termAr: "الخصوم / الالتزامات",
    termEn: "Liabilities",
    category: "الحسابات",
    synonymsAr: ["ديون", "ما على الشركة"],
    simpleAr:
      "كل حاجة عليك للآخرين: موردين، مصروفات مستحقة، ضرائب مستحقة.",
    academicAr:
      "الالتزامات الحالية التي تتطلب من الشركة تحويل موارد مستقبلية.",
    exampleAr:
      "موردون 2010 + مصروفات مستحقة 2020 + ضرائب مستحقة 2030.",
    relatedCoaCodes: ["2010–2030"],
  },
  {
    id: "equity",
    termAr: "حقوق الملكية",
    termEn: "Equity",
    category: "الحسابات",
    synonymsAr: ["حقوق المالك", "صافي الأصول"],
    simpleAr:
      "الجزء اللي يخص المالك بعد خصم ديون الشركة: رأس المال والأرباح.",
    academicAr:
      "الاهتمام المتبقي في أصول الشركة بعد طرح جميع الخصوم.",
    exampleAr:
      "رأس مال 3010 + أرباح محتجزة 3020 + ربح الفترة.",
    relatedCoaCodes: ["3010–3020"],
  },
  {
    id: "revenue_expenses",
    termAr: "الإيرادات والمصروفات",
    termEn: "Revenue & Expenses",
    category: "الحسابات",
    synonymsAr: ["الدخل والمصاريف", "Performance"],
    simpleAr:
      "الإيراد هو اللي دخلته من البيع، والمصروف هو التكلفة اللي صرفتها عشان تحقق إيراد.",
    academicAr:
      "الإيرادات تزيد حقوق الملكية، والمصروفات تخفضها خلال الفترة.",
    exampleAr:
      "مبيعات 4010 +2,500.00؛ تكلفة بضاعة 5010 −1,800.00؛ كهرباء 5040 −200.00.",
    relatedCoaCodes: ["4010", "5010–5060"],
  },
  {
    id: "profit_vs_cash",
    termAr: "الربح مقابل الكاش",
    termEn: "Profit vs. Cash Flow",
    category: "الدورة اليومية",
    synonymsAr: ["الربح والكاش", "Accrual vs cash"],
    simpleAr:
      "الربح هو الفرق بين الإيراد والتكلفة، والكاش هو الفلوس اللي دخلت الصندوق فعليًا.",
    academicAr:
      "الربح المحاسبي قد يختلف عن التدفق النقدي بسبب المبيعات الآجلة والمصروفات المستحقة.",
    exampleAr:
      "في D1: ربح 5,000.00 وكاش باقي 10,000.00 لأن المبيعات لسه بالآجل.",
    relatedCoaCodes: [],
  },
  {
    id: "accrual_basis",
    termAr: "مبدأ الاستحقاق",
    termEn: "Accrual Basis",
    category: "الدورة اليومية",
    synonymsAr: ["Accrual", "استحقاق المصروف"],
    simpleAr:
      "تسجل المصروف في الشهر اللي خدمه، حتى لو الفلوس لسه طالعوش.",
    academicAr:
      "تعترف بالإيراد والمصروف في الفترة التي يحدث فيها الحدث الاقتصادي.",
    exampleAr:
      "فاتورة كهرباء يناير 1,500.00 تتسجل يناير مقابل مصروفات مستحقة 2020.",
    relatedCoaCodes: ["2020"],
  },
  {
    id: "trial_balance",
    termAr: "ميزان المراجعة",
    termEn: "Trial Balance",
    category: "القوائم والتسويات",
    synonymsAr: ["ميزان المراجعة", "Trial Balance"],
    simpleAr:
      "قائمة كل الحسابات ورصيدها؛ مجموع المدين يساوي مجموع الدائن.",
    academicAr:
      "كشف يوضح أرصدة كافة الحسابات قبل إعداد القوائم المالية.",
    exampleAr: "مدين: 35,000.00 = دائن: 35,000.00.",
    relatedCoaCodes: [],
  },
  {
    id: "general_ledger",
    termAr: "دفتر الأستاذ العام",
    termEn: "General Ledger",
    category: "القوائم والتسويات",
    synonymsAr: ["الأستاذ العام", "GL"],
    simpleAr:
      "دفتر فيه كل القيود المفصلة لكل حساب، وبيطلع منه رصيد كل حساب.",
    academicAr:
      "التسجيل الكامل والمعاملات لجميع الحسابات التي تشكل الدفاتر المحاسبية.",
    exampleAr:
      "حساب 1010 فيه كل حركة نقدية بتاريخها ومبلغها.",
    relatedCoaCodes: [],
  },
  {
    id: "depreciation",
    termAr: "الإهلاك ومجمع الإهلاك",
    termEn: "Depreciation & Accumulated Dep.",
    category: "المخزون والأصول",
    synonymsAr: ["اهتلاك", "Depreciation"],
    simpleAr:
      "توزيع تكلفة الأصل على عمره، ومجمع الإهلاك هو مجموع اللي اتستهلك.",
    academicAr:
      "تخصيص تدريجي لتكلفة الأصل الثابت على عمره الإنتاجي.",
    exampleAr:
      "أصل 50,000.00 بعمر 5 سنين → إهلاك سنوي 10,000.00، ومجمعه يزيد كل سنة.",
    relatedCoaCodes: ["5050", "1060"],
  },
  {
    id: "cogs",
    termAr: "تكلفة البضاعة المباعة",
    termEn: "Cost of Goods Sold — COGS",
    category: "المخزون والأصول",
    synonymsAr: ["تكلفة المبيعات", "COGS"],
    simpleAr:
      "تكلفة البضاعة اللي بعتها فعليًا: في الجرد المستمر بتتسجل مع كل بيعة، وفي الجرد الدوري بتتحسب آخر المدة (مخزون أول المدة + المشتريات − مخزون آخر المدة).",
    academicAr:
      "التكلفة الأصلية للمخزون الذي تم بيعه خلال الفترة.",
    exampleAr:
      "لابتوب تكلفته 15,000.00 بيع بـ20,000.00 → COGS 15,000.00 والمخزون ينخفض.",
    relatedCoaCodes: ["5010"],
  },
  {
    id: "perpetual_vs_periodic",
    termAr: "الجرد المستمر مقابل الدوري",
    termEn: "Perpetual vs. Periodic Inventory",
    category: "المخزون والأصول",
    synonymsAr: ["Perpetual", "Periodic"],
    simpleAr:
      "المستمر بيحدّث المخزون مع كل عملية، والدوري بيتحسب آخر المدة.",
    academicAr:
      "طريقتان لتحديد تكلفة المخزون وتكلفة البضاعة المباعة.",
    exampleAr:
      "في EMG Trading: كل بيع بيخفض 1040 ويثبت 5010 فورًا.",
    relatedCoaCodes: ["1040", "5010"],
  },
  {
    id: "petty_cash",
    termAr: "العُهدة النقدية",
    termEn: "Petty Cash",
    category: "المخزون والأصول",
    synonymsAr: ["النقدية الصغيرة", "Petty Cash"],
    simpleAr:
      "مبلغ صغير في العُهد للمصروفات النثرية، بيتجدد بعد ما ينقص.",
    academicAr:
      "مبلغ نقدي محجوز لتغطية المصروفات النثرية الصغيرة.",
    exampleAr:
      "عُهد 2,000.00، صرف 300.00، يبقى 1,700.00 قبل التجديد.",
    relatedCoaCodes: ["1011"],
  },
  {
    id: "notes_rec_pay",
    termAr: "أوراق القبض وأوراق الدفع",
    termEn: "Notes Receivable & Payable",
    category: "الحسابات",
    synonymsAr: ["شيكات تحت التحصيل", "شيكات صادرة"],
    simpleAr:
      "أوراق قبض: كمبيالات وسندات إذنية (أوراق تجارية) ليك على العملاء بتاريخ استحقاق. أوراق دفع: كمبيالات وسندات عليك للموردين. والشيك مختلف: أمر دفع للبنك واجب الدفع بمجرد تقديمه.",
    academicAr:
      "أوراق تجارية مكتوبة (كمبيالات وسندات إذنية) تُثبت حقًا للشركة (أوراق قبض) أو التزامًا عليها (أوراق دفع) بمبلغ وتاريخ استحقاق محددين؛ وتختلف عن الشيك الذي هو أمر دفع للبنك واجب الدفع عند الاطلاع.",
    exampleAr:
      "كمبيالة من عميل تستحق بعد 90 يومًا → أوراق قبض. سند إذني لمورد → أوراق دفع. (في دليل EMG التدريبي يُستخدم 1035 و2015 أيضًا للشيكات المؤجلة تحت التحصيل والصادرة.)",
    relatedCoaCodes: ["1035", "2015"],
  },
  {
    id: "reversing_entry",
    termAr: "القيد العكسي",
    termEn: "Reversing Entry",
    category: "الدورة اليومية",
    synonymsAr: ["Reversal", "القيد المعاكس"],
    simpleAr:
      "قيد بتعمله أول الفترة الجديدة يعكس قيد تسوية (استحقاق أو مقدم) من آخر الفترة اللي فاتت، عشان التسجيل العادي بعدها ما يتكررش. أما تصحيح قيد غلط فاسمه قيد تصحيحي (Correcting Entry).",
    academicAr:
      "قيد يُسجَّل في بداية الفترة اللاحقة بعكس قيد تسوية الاستحقاق المسجّل في نهاية الفترة السابقة لإلغاء أثره (Reversing Entry)، بينما يُسمّى القيد الذي يعالج خطأً مسجّلًا قيدًا تصحيحيًا (Correcting Entry).",
    exampleAr:
      "31 ديسمبر: رواتب مستحقة 3,000.00 (مدين 5020 / دائن 2020). 1 يناير: قيد عكسي (مدين 2020 / دائن 5020)، فلما تتدفع الرواتب في يناير تتسجل عادي من غير تكرار المصروف. أما مصروف اتسجل على حساب غلط فيتعالج بقيد تصحيحي.",
    relatedCoaCodes: [],
  },
];

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  "أساسيات",
  "الحسابات",
  "الدورة اليومية",
  "المخزون والأصول",
  "القوائم والتسويات",
];
