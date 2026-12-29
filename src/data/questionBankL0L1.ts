import { accountNameWithKind, annotateAccountCodes } from "@/utils/accountLabels";
import { conceptQuestion, entry, journalQuestion, money, numericQuestion, roundMoney } from "@/data/questionBankGenerators";
import type { QuestionBank } from "@/utils/questionBankTypes";

const firms = ["النور", "الأفق", "البيان", "الرواد"];
const goods = ["أجهزة عرض", "أثاث مكتب", "طابعات", "شاشات"];
const id = (prefix: string, index: number) => `${prefix}_${index + 1}`;

const profitCreditSale = [
  [32000, 21000, 2000], [45000, 28000, 3000], [26000, 15000, 1000], [56000, 34000, 4000],
].map(([sale, cost, expense], i) => {
  const profit = sale - cost - expense;
  return numericQuestion({
    id: id("l0_profit_sale", i), title: "الربح والكاش في بيع آجل",
    scenario: `باعت شركة ${firms[i]} ${goods[i]} بالآجل بمبلغ ${money(sale)}، وتكلفتها ${money(cost)}، ودفعت نقلًا نقدًا ${money(expense)}. لم يُحصّل أي مبلغ من العميل. ما الربح وأثر الكاش؟`,
    hint: "اطرح التكلفة والمصروف من الإيراد، وسجّل حركة النقد الفعلية فقط.",
    explanation: [`الربح = ${money(sale)} - ${money(cost)} - ${money(expense)} = ${money(profit)}.`, `الكاش لم يدخل من البيع الآجل، وينخفض ${money(expense)} بسبب النقل.`],
    wrongReasons: ["البيع الآجل ليس تحصيلًا نقديًا، كما أن الإيراد ليس صافي الربح.", "المصروف المدفوع يخفض الربح أيضًا.", "تكلفة البضاعة المباعة جزء من حساب الربح."],
    model: "profit_credit_sale", inputs: { sale, cost, expense },
    choices: [[profit, -expense], [sale, 0], [sale - cost, -expense], [sale - expense, -expense]],
    label: ([p, cash]) => `الربح ${money(p)} | أثر الكاش ${money(cash)}`,
  });
});

const profitCollection = [
  [14000, 1800], [22000, 3500], [9500, 1250], [30000, 4200],
].map(([collection, expense], i) => numericQuestion({
  id: id("l0_profit_collection", i), title: "تحصيل قديم ومصروف مستحق",
  scenario: `حصّلت شركة ${firms[i]} من عميل ${money(collection)} عن فاتورة بيع سابقة، وسجّلت فاتورة مرافق تخص هذا الشهر ${money(expense)} لم تُدفع بعد. ما أثر العمليتين على ربح الشهر والكاش؟`,
  hint: "تحصيل دين سابق ليس إيرادًا جديدًا، والمصروف يخص فترة استحقاقه.",
  explanation: [`التحصيل يزيد الكاش ${money(collection)} دون إيراد جديد.`, `المصروف المستحق يخفض ربح الشهر ${money(expense)} ولا يخفض الكاش حتى السداد.`],
  wrongReasons: ["تحصيل رصيد عميل سبق إثبات إيراده لا يولّد إيرادًا جديدًا.", "المصروف يُثبت في الفترة التي يخصها ولو لم يُدفع.", "المصروف غير المدفوع لا يغيّر الكاش الآن."],
  model: "profit_collection", inputs: { collection, expense },
  choices: [[-expense, collection], [collection - expense, collection], [0, collection], [-expense, collection - expense]],
  label: ([p, cash]) => `أثر الربح ${money(p)} | أثر الكاش ${money(cash)}`,
}));

const discountTax = [
  [5, 1000, 10, 14], [4, 2500, 20, 10], [8, 750, 10, 20], [6, 2000, 15, 10],
].map(([qty, price, discount, tax], i) => {
  const gross = qty * price;
  const net = roundMoney(gross * (100 - discount) / 100);
  const total = roundMoney(net * (100 + tax) / 100);
  return numericQuestion({
    id: id("l0_invoice", i), title: "الخصم ثم الضريبة التدريبية",
    scenario: `اشترت شركة ${firms[i]} عدد ${qty} من ${goods[i]} بسعر ${money(price)} للوحدة، بخصم تجاري ${discount}% ثم ضريبة تدريبية افتراضية ${tax}%. ما الصافي بعد الخصم والإجمالي؟`,
    hint: "احسب الخصم من الإجمالي أولًا، ثم احسب الضريبة على الصافي.",
    explanation: [`الإجمالي قبل الخصم ${money(gross)}، والصافي بعد الخصم ${money(net)}.`, `الضريبة التدريبية على الصافي ${money(total - net)}، والإجمالي ${money(total)}. النسبة افتراضية للتدريب وليست معالجة قانونية.`],
    wrongReasons: ["لم يُخصم الخصم التجاري قبل احتساب الضريبة.", "الضريبة تُحسب على الصافي بعد الخصم، لا قبل الخصم.", "الصافي يجب أن ينخفض بقيمة الخصم قبل عرض الإجمالي."],
    model: "discount_tax", inputs: { qty, price, discount, tax },
    choices: [[net, total], [gross, gross * (100 + tax) / 100], [net, net + gross * tax / 100], [gross, total]],
    label: ([n, t]) => `الصافي ${money(n)} | الإجمالي ${money(t)}`,
  });
});

const grossNet = [
  [5000, 3000, 14], [8000, 5000, 10], [12000, 8500, 20], [6000, 4200, 10],
].map(([net, cost, tax], i) => {
  const gross = roundMoney(net * (100 + tax) / 100);
  const profit = net - cost;
  const wrongNet = roundMoney(gross * (100 - tax) / 100);
  return numericQuestion({
    id: id("l0_gross_net", i), title: "صافي الإيراد ومجمل الربح",
    scenario: `باعت شركة ${firms[i]} ${goods[i]} مقابل ${money(gross)} شاملًا ضريبة تدريبية افتراضية ${tax}%، وكانت التكلفة ${money(cost)}. احسب صافي الإيراد ومجمل الربح.`,
    hint: "المبلغ الشامل يُقسم على 1 + نسبة الضريبة، ثم تُطرح التكلفة.",
    explanation: [`صافي الإيراد = ${money(gross)} / ${(1 + tax / 100).toFixed(2)} = ${money(net)}.`, `مجمل الربح = ${money(net)} - ${money(cost)} = ${money(profit)}. النسبة افتراضية للتدريب.`],
    wrongReasons: ["المبلغ الشامل يتضمن الضريبة وليس كله إيرادًا.", "طرح النسبة من الإجمالي الشامل لا يعادل فصل الضريبة بالقسمة.", "مجمل الربح يساوي صافي الإيراد ناقص التكلفة."],
    model: "gross_net", inputs: { gross, cost, tax },
    choices: [[net, profit], [gross, gross - cost], [wrongNet, wrongNet - cost], [net, net]],
    label: ([revenue, p]) => `صافي الإيراد ${money(revenue)} | مجمل الربح ${money(p)}`,
  });
});

const equationSwap = [
  [120000, 40000, 10000], [250000, 90000, 20000], [180000, 60000, 15000], [320000, 110000, 30000],
].map(([assets, liabilities, purchase], i) => {
  const equity = assets - liabilities;
  return numericQuestion({
    id: id("l1_swap", i), title: "مبادلة أصل بأصل",
    scenario: `قبل شراء ${goods[i]} كأصل ثابت، أصول شركة ${firms[i]} ${money(assets)} وخصومها ${money(liabilities)}. دُفع ${money(purchase)} من البنك للأصل. ما إجمالي الأصول والخصوم والحقوق بعد العملية؟`,
    hint: "زاد أصل ونقص أصل آخر بالمبلغ نفسه.",
    explanation: [`شراء أصل مقابل البنك يغيّر تركيب الأصول لا إجماليها.`, `الحقوق = ${money(assets)} - ${money(liabilities)} = ${money(equity)}.`],
    wrongReasons: ["لم ينخفض إجمالي الأصول؛ زاد الأصل الجديد مقابل نقص البنك.", "لا تزيد الأصول إجمالًا لأن النقد انخفض بالمقدار نفسه.", "العملية لا تنشئ التزامًا أو تخفض حقوق الملكية."],
    model: "equation_swap", inputs: { assets, liabilities, purchase },
    choices: [[assets, liabilities, equity], [assets - purchase, liabilities, equity - purchase], [assets + purchase, liabilities, equity], [assets, liabilities + purchase, equity - purchase]],
    label: ([a, l, e]) => `الأصول ${money(a)} | الخصوم ${money(l)} | الحقوق ${money(e)}`,
  });
});

const equationAccrual = [
  [150000, 50000, 10000, 4000], [280000, 90000, 20000, 6000], [210000, 70000, 15000, 5000], [400000, 140000, 30000, 8000],
].map(([assets, liabilities, payment, expense], i) => {
  const equity = assets - liabilities;
  return numericQuestion({
    id: id("l1_accrual", i), title: "دفع مورد ومصروف مستحق",
    scenario: `أصول شركة ${firms[i]} ${money(assets)} وخصومها ${money(liabilities)}. دفعت للمورد ${money(payment)} نقدًا وأثبتت مصروف إيجار مستحقًا ${money(expense)} لم يُدفع. ما المعادلة بعد العمليتين؟`,
    hint: "سداد المورد يخفض الأصول والخصوم، والاستحقاق يزيد الخصوم ويخفض الحقوق.",
    explanation: [`الأصول ${money(assets - payment)}، والخصوم ${money(liabilities - payment + expense)}.`, `الحقوق ${money(equity - expense)}، ويتساوى طرفا المعادلة.`],
    wrongReasons: ["تجاهلت إثبات الالتزام والمصروف المستحق.", "المصروف المستحق يزيد الخصوم ولا يخفض النقد فورًا.", "الإيجار لم يُدفع، فلا ينخفض النقد به الآن."],
    model: "equation_accrual", inputs: { assets, liabilities, payment, expense },
    choices: [[assets - payment, liabilities - payment + expense, equity - expense], [assets - payment, liabilities - payment, equity], [assets - payment, liabilities, equity - payment], [assets - payment - expense, liabilities - payment + expense, equity - expense]],
    label: ([a, l, e]) => `الأصول ${money(a)} | الخصوم ${money(l)} | الحقوق ${money(e)}`,
  });
});

const salesReturns = [3000, 4500, 7200, 9600].map((amount, i) => journalQuestion({
  id: id("l1_return", i), title: "مردودات بيع آجل",
  scenario: `أعاد عميل شركة ${firms[i]} ${goods[i]} بقيمة بيع ${money(amount)} من فاتورة آجلة غير مسددة. ما قيد تخفيض مديونية العميل وإثبات مردود المبيعات فقط؟`,
  hint: "مردود المبيعات حساب عكسي مدين، والعميل ينخفض دائنًا.",
  explanation: [`مدين مردودات المبيعات 4020 ودائن العملاء 1030 بمبلغ ${money(amount)}.`, "أي قيد مخزون للتكلفة يُبحث منفصلًا إذا انطبقت شروطه."],
  wrongReasons: ["عكست اتجاه المردود ورصيد العميل.", "البضاعة مرتجعة من بيع آجل؛ لا يوجد رد نقدي في المعطيات.", "المردود يخفض المبيعات ولا يُسجل مصروفًا إداريًا."],
  model: "sales_return", inputs: { amount }, result: [amount],
  choices: [
    [entry([["4020 مردودات المبيعات", amount]], [["1030 العملاء", amount]])],
    [entry([["1030 العملاء", amount]], [["4020 مردودات المبيعات", amount]])],
    [entry([["4020 مردودات المبيعات", amount]], [["1010 الصندوق", amount]])],
    [entry([["5060 مصروف إداري", amount]], [["1030 العملاء", amount]])],
  ],
}));

const accountSides = [
  [18000, 1200, "معدات"], [24000, 1800, "سيارات"], [35000, 2500, "أجهزة"], [42000, 3200, "أثاث"],
].map(([payment, dep, asset], i) => conceptQuestion({
  id: id("l1_sides", i), title: "طبيعة المورد ومجمع الإهلاك",
  scenario: `دفعت شركة ${firms[i]} للمورد ${money(Number(payment))} من البنك، وأثبتت إهلاك ${asset} قدره ${money(Number(dep))}. ما طرف المورد 2010 وطرف مجمع الإهلاك 1060 في القيدين؟`,
  hint: "نقص الالتزام مدين، وزيادة الحساب العكسي للأصل دائنة.",
  explanation: ["يُجعل المورد 2010 مدينًا عند سداده، ومجمع الإهلاك 1060 دائنًا عند زيادته."],
  wrongReasons: ["مجمع الإهلاك يزيد دائنًا لا مدينًا.", "سداد المورد يخفض الالتزام بجعله مدينًا.", "سداد الالتزام مدين وزيادة المجمع دائنة."],
  answers: ["المورد 2010 مدين | مجمع الإهلاك 1060 دائن", "المورد 2010 مدين | مجمع الإهلاك 1060 مدين", "المورد 2010 دائن | مجمع الإهلاك 1060 دائن", "المورد 2010 دائن | مجمع الإهلاك 1060 مدين"],
}));

const threeWay = [
  [10, 8, 2000], [12, 9, 1500], [8, 6, 2500], [15, 12, 1200],
].map(([ordered, received, price], i) => {
  const accepted = received * price;
  const credit = (ordered - received) * price;
  return numericQuestion({
    id: id("l1_match", i), title: "مطابقة أمر الشراء والاستلام والفاتورة",
    scenario: `طلبت شركة ${firms[i]} عدد ${ordered} من ${goods[i]} بسعر ${money(price)} للوحدة، وفوتر المورد كامل الكمية، لكن إذن الاستلام أثبت ${received} سليمة فقط وأُرجع الباقي. ما قيمة المستلم وإشعار الدائن المطلوب قبل الصرف؟`,
    hint: "المستلم السليم في السعر، والفرق في السعر لإشعار الدائن.",
    explanation: [`المستلم = ${received} × ${money(price)} = ${money(accepted)}.`, `فرق الفاتورة = ${ordered - received} × ${money(price)} = ${money(credit)}؛ تُراجع الفاتورة قبل الصرف.`],
    wrongReasons: ["الفاتورة تشمل وحدات غير مقبولة ويجب طلب تصحيحها.", "إشعار الدائن يخص الوحدات المرجعة لا قيمة كل المستلم.", "لا تُلغى الوحدات السليمة المستلمة بسبب الفرق."],
    model: "three_way", inputs: { ordered, received, price },
    choices: [[accepted, credit], [ordered * price, 0], [accepted, accepted], [0, credit]],
    label: ([a, c]) => `قيمة المستلم ${money(a)} | إشعار الدائن ${money(c)}`,
  });
});

const classifications: [string, string, string, string, string, string][] = [
  ["شيك عميل محفوظ للتحصيل، ومصروف كهرباء مستحق، وخصم سداد مكتسب من مورد", "1035 | 2020 | 5015", "1020 | 5040 | 4030", "2015 | 2020 | 5015", "1035 | 2010 | 4030", "الشيك الوارد أوراق قبض، والكهرباء غير المدفوعة التزام، والخصم المكتسب يخفض التكلفة."],
  ["رصيد البنك، ومبلغ مستحق على عميل، وفاتورة مورد آجلة", "1020 | 1030 | 2010", "1010 | 2010 | 1030", "1030 | 1020 | 2010", "1020 | 2015 | 4010", "البنك أصل نقدي، والعميل أصل مدين، وفاتورة المورد التزام."],
  ["عهدة موظف، وشيك صادر مؤجل، ومجمع إهلاك معدات", "1011 | 2015 | 1060", "1010 | 1035 | 1050", "2010 | 2015 | 5050", "1011 | 1035 | 1060", "العهدة أصل على الموظف، والشيك الصادر ورقة دفع، ومجمع الإهلاك حساب عكسي للأصل."],
  ["بضاعة للمخزن، ومعدات تستخدمها الشركة، وإيجار الفترة", "1040 | 1050 | 5030", "1050 | 1040 | 2020", "1040 | 1060 | 3010", "5010 | 1050 | 4010", "البضاعة مخزون، والمعدات أصل ثابت، والإيجار مصروف فترة."],
];
const coaClassification = classifications.map(([scenario, correct, wrong1, wrong2, wrong3, explanation], i) => conceptQuestion({
  id: id("l1_coa", i), title: "تصنيف الحسابات والمستندات",
  scenario: `في شركة ${firms[i]} تظهر بالترتيب: ${scenario}. اختر الحساب الصحيح لكل بند بالترتيب.`,
  hint: "حدّد طبيعة كل بند: أصل أو التزام أو حساب عكسي أو مصروف.",
  explanation: [explanation, `الأكواد بالترتيب: ${annotateAccountCodes(correct)}.`],
  wrongReasons: ["راجع طبيعة كل بند قبل اختيار الكود.", "أحد الأكواد لا يطابق طبيعة البند المذكور.", "لا تخلط الأصل أو المصروف بالالتزام أو بالحساب العكسي."],
  // Choices show "اسم الحساب (نوعه)" instead of bare codes; the codes stay in the feedback above.
  answers: [correct, wrong1, wrong2, wrong3].map((value) => value.replace(/\b(\d{4})\b/g, (_match, code: string) => accountNameWithKind(code))) as [string, string, string, string],
}));

const accrualPrinciple = [
  [24000, 3000, "إيجار"], [36000, 4500, "كهرباء"], [50000, 6000, "رواتب"], [18000, 2000, "اتصالات"],
].map(([promise, expense, kind], i) => numericQuestion({
  id: id("l1_principle_accrual", i), title: "الاستحقاق والاعتراف بالإيراد",
  scenario: `تلقت شركة ${firms[i]} وعدًا بشراء بضاعة بقيمة ${money(Number(promise))} في الشهر المقبل ولم تسلّمها بعد، واستحقت ${kind} هذا الشهر ${money(Number(expense))} ولم تُدفع. ما إيراد الوعد ومصروف الشهر؟`,
  hint: "الوعد غير المنفذ ليس بيعًا، والمصروف يُنسب للفترة المستفيدة.",
  explanation: [`إيراد الوعد الآن ${money(0)} لعدم التسليم، ومصروف ${kind} المستحق ${money(Number(expense))}.`],
  wrongReasons: ["لا يثبت الإيراد على وعد لم يُنفّذ، ويجب إثبات المصروف المستحق.", "لا يُعترف بإيراد بضاعة لم تُسلّم بناءً على وعد فقط.", "عدم الدفع لا يؤخر إثبات مصروف يخص الفترة."],
  model: "recognition_accrual", inputs: { promise: Number(promise), expense: Number(expense) },
  choices: [[0, Number(expense)], [Number(promise), 0], [Number(promise), Number(expense)], [0, 0]],
  label: ([revenue, e]) => `الإيراد ${money(revenue)} | مصروف الفترة ${money(e)}`,
}));

const entityItems = [
  ["دباسة", 80, "هاتف شخصي للمالك", 9000], ["آلة حاسبة بسيطة", 120, "إيجار منزل المالك", 8000],
  ["ملفات مكتبية", 60, "مشتريات شخصية للمالك", 6500], ["لوحة مفاتيح منخفضة القيمة", 150, "رحلة شخصية للمالك", 12000],
].map(([officeItem, small, personalItem, personal], i) => conceptQuestion({
  id: id("l1_entity", i), title: "الأهمية النسبية والكيان المستقل",
  scenario: `دفعت شركة ${firms[i]} ${money(Number(small))} مقابل ${officeItem} تعدّها سياستها منخفضة الأهمية، و${money(Number(personal))} مقابل ${personalItem}. ما المعالجة وفق السياسة المذكورة؟`,
  hint: "افصل إنفاق المالك الشخصي عن أعمال الشركة وطبّق سياسة الأهمية النسبية.",
  explanation: [`يُحمّل ${officeItem} مصروفًا وفق سياسة الأهمية النسبية المحددة.`, `المبلغ الشخصي ${money(Number(personal))} يُعالج جاري مالك أو مسحوبات، لا مصروف تشغيل.`],
  wrongReasons: ["الإنفاق الشخصي للمالك ليس مصروفًا تشغيليًا للشركة.", "لا يجوز تحميل البند الشخصي على مصروفات الشركة.", "لا تتحول نفقات المالك الشخصية إلى أصل للشركة."],
  answers: ["البند المكتبي مصروف وفق السياسة | البند الشخصي مسحوبات مالك", "البند المكتبي أصل ثابت | البند الشخصي مصروف إداري", "البندان مصروفات تشغيل للشركة", "البندان أصول ثابتة للشركة"],
}));

export const QUESTION_BANK_L0L1: QuestionBank = {
  lesson_0_profit_cash: { ctx_l0_pc_credit_sale: profitCreditSale, ctx_l0_pc_unpaid_expense: profitCollection },
  lesson_0_daily_math: { ctx_l0_dm_discount_vat: discountTax, ctx_l0_dm_gross_to_net_margin: grossNet },
  lesson_1_equation: { ctx_l1_eq_asset_swap: equationSwap, ctx_l1_eq_pay_debt_and_accrue: equationAccrual },
  lesson_1_debit_credit: { ctx_l1_dc_return_entry: salesReturns, ctx_l1_dc_bank_and_depreciation: accountSides },
  lesson_1_coa_documents: { ctx_l1_coa_3way_match: threeWay, ctx_l1_coa_classification: coaClassification },
  lesson_1_principles: { ctx_l1_pr_matching_accrual: accrualPrinciple, ctx_l1_pr_entity_materiality: entityItems },
};