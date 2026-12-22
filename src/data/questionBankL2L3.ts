import { conceptQuestion, entry, journalQuestion, money, numericQuestion, roundMoney } from "@/data/questionBankGenerators";
import type { QuestionBank } from "@/utils/questionBankTypes";

const firms = ["النور", "الأفق", "البيان", "الرواد"];
const goods = ["معدات مكتبية", "طابعات", "شاشات", "أجهزة عرض"];
const id = (prefix: string, index: number) => `${prefix}_${index + 1}`;

const compoundSales = [[60000, 24000], [80000, 30000], [50000, 20000], [75000, 25000]].map(([sale, cash], i) => {
  const receivable = sale - cash;
  return journalQuestion({
    id: id("l2_compound_sale", i), title: "بيع مركب: نقد وآجل",
    scenario: `باعت شركة ${firms[i]} ${goods[i]} بقيمة ${money(sale)} دون ضريبة، قبضت ${money(cash)} بالصندوق والباقي على العميل. اختر قيد الإيراد فقط.`,
    hint: "جزّئ المقابل بين النقد والعملاء واجعل الإيراد بإجمالي البيع.",
    explanation: [`العملاء = ${money(sale)} - ${money(cash)} = ${money(receivable)}.`, `الصندوق ${money(cash)} + العملاء ${money(receivable)} = الإيراد ${money(sale)}؛ القيد متوازن.`],
    wrongReasons: ["المقبوض نقدًا جزء من البيع فقط؛ الباقي ذمة على العميل.", "هناك مبلغ قُبض نقدًا فلا يكون البيع كله على العميل.", "قيمة النقد والآجل في هذا الاختيار معكوستان."],
    model: "compound_sale", inputs: { sale, cash }, result: [cash, receivable, sale],
    choices: [
      [entry([["1010 الصندوق", cash], ["1030 العملاء", receivable]], [["4010 المبيعات", sale]])],
      [entry([["1010 الصندوق", sale]], [["4010 المبيعات", sale]])],
      [entry([["1030 العملاء", sale]], [["4010 المبيعات", sale]])],
      [entry([["1010 الصندوق", receivable], ["1030 العملاء", cash]], [["4010 المبيعات", sale]])],
    ],
  });
});

const reversals = [
  [3200, "كهرباء", "5040 الكهرباء"], [4500, "إيجار", "5030 الإيجار"], [2700, "اتصالات", "5040 المرافق"], [6000, "صيانة دورية", "5060 المصروفات الإدارية"],
].map(([value, kind, expenseAccount], i) => {
  const amount = Number(value);
  const reverse = entry([["1020 البنك", amount]], [["1050 المعدات", amount]]);
  const correct = entry([[String(expenseAccount), amount]], [["1020 البنك", amount]]);
  const old = entry([["1050 المعدات", amount]], [["1020 البنك", amount]]);
  return journalQuestion({
    id: id("l2_reverse", i), title: "عكس قيد وتصحيحه",
    scenario: `رحّلت شركة ${firms[i]} فاتورة ${kind} مدفوعة ${money(amount)} بالخطأ مدين معدات 1050 ودائن بنك 1020. لا يُحذف القيد المرحّل؛ اختر العكس ثم القيد الصحيح.`,
    hint: "اعكس طرفي القيد المرحّل ثم أثبت المصروف المناسب مقابل البنك.",
    explanation: [`القيد العكسي يلغي أثر المعدات والبنك القديم، ثم يثبت قيد ${kind} الصحيح ${money(amount)}.`, "كل قيد مستقل متوازن ولا يُحذف سجل الترحيل."],
    wrongReasons: ["إضافة الصحيح وحده تترك الأصل الخاطئ والقيد القديم في الدفاتر.", "العكس وحده يلغي الخطأ لكنه لا يثبت المصروف الصحيح.", "إعادة القيد الخاطئ بعد عكسه تعيد الخطأ نفسه."],
    model: "reverse_entry", inputs: { amount }, result: [amount],
    choices: [[reverse, correct], [correct], [reverse], [reverse, old]],
  });
});

const ledgerDifferences = [[52000, 30000, 17000], [78000, 41000, 29000], [45000, 26000, 15000], [97000, 53000, 36000]].map(([control, first, second], i) => {
  const difference = control - first - second;
  return numericQuestion({
    id: id("l2_subledger", i), title: "مطابقة الأستاذ المساعد",
    scenario: `رصيد رقابة الموردين في شركة ${firms[i]} ${money(control)} دائن. أرصدة الموردين في الأستاذ المساعد ${money(first)} و${money(second)} دائن. كم يزيد حساب الرقابة عن المساعد؟`,
    hint: "اجمع أرصدة الموردين ثم اطرحها من حساب الرقابة.",
    explanation: [`المساعد = ${money(first)} + ${money(second)} = ${money(first + second)}.`, `الفرق الدائن = ${money(control)} - ${money(first + second)} = ${money(difference)}، ويُراجع مصدره قبل التسوية.`],
    wrongReasons: ["لم تجمع رصيدي الموردين قبل المقارنة.", "أُهمل أحد رصيدي الأستاذ المساعد.", "هذا مجموع المساعد وليس الفرق مع الرقابة."],
    model: "subledger_difference", inputs: { control, first, second },
    choices: [[difference], [control - first], [control - second], [first + second]],
    label: ([value]) => `فرق حساب الرقابة الدائن ${money(value)}`,
  });
});

const omittedTransactions = [
  [9000, "بيع آجل لعميل", "العملاء والإيرادات أقل", "العملاء فقط أقل"],
  [12000, "شراء مخزون آجل من مورد", "المخزون والموردون أقل", "المخزون فقط أقل"],
  [5000, "استحقاق رواتب غير مدفوعة", "مصروف الرواتب والالتزام أقل", "مصروف الرواتب فقط أقل"],
  [7000, "سداد لمورد قائم عبر البنك", "البنك والموردون أعلى", "البنك فقط أعلى"],
].map(([value, transaction, effect, partial], i) => {
  const amount = Number(value);
  return conceptQuestion({
    id: id("l2_omission", i), title: "خطأ سهو كامل وميزان المراجعة",
    scenario: `أغفلت شركة ${firms[i]} تسجيل ${transaction} بمبلغ ${money(amount)} تمامًا في اليومية. ما الأثر قبل التصحيح؟`,
    hint: "إذا سقط طرفا القيد معًا فقد يظل الميزان متساويًا رغم الخطأ.",
    explanation: [`لم يُرحّل أي من الطرفين، فيبقى ميزان المراجعة متساويًا من هذه العملية، لكن ${effect} بمبلغ ${money(amount)}.`],
    wrongReasons: ["سقوط الطرفين معًا لا يسبب فرقًا حسابيًا بين طرفي الميزان.", "التوازن لا يعني أن الأرصدة والإيرادات والالتزامات صحيحة.", "أثر القيد المحذوف يطال طرفيه لا طرفًا واحدًا فقط."],
    answers: [`الميزان متوازن | ${effect} ${money(amount)}`, `فرق ميزان ${money(amount)} | الأرصدة صحيحة`, "الميزان متوازن | لا تتأثر أي أرصدة", `الميزان متوازن | ${partial} ${money(amount)}`],
  });
});

const imprests = [[4000, 1100, 650], [7000, 1800, 1200], [5000, 1500, 500], [9000, 2400, 1600]].map(([advance, admin, utilities], i) => {
  const returned = advance - admin - utilities;
  return journalQuestion({
    id: id("l2_imprest", i), title: "تسوية عهدة وإرجاع المتبقي",
    scenario: `لدى موظف في شركة ${firms[i]} عهدة ${money(advance)}، وقدّم مستند مصروف إداري ${money(admin)} ومرافق ${money(utilities)} وأعاد الباقي للصندوق. اختر قيد إقفال العهدة بالكامل.`,
    hint: "المتبقي = العهدة ناقص المصروفات المثبتة بالمستندات.",
    explanation: [`المتبقي للصندوق ${money(advance)} - ${money(admin)} - ${money(utilities)} = ${money(returned)}.`, `إجمالي المدين ${money(advance)} يساوي دائن العهدة ${money(advance)}.`],
    wrongReasons: ["المتبقي عاد للصندوق لا إلى حساب العملاء.", "إقفال عهدة الموظف يكون دائن العهدة، لا الموردين.", "المبلغ أُعيد للصندوق لا للبنك."],
    model: "imprest_settlement", inputs: { advance, admin, utilities }, result: [admin, utilities, returned, advance],
    choices: [
      [entry([["5060 إداري", admin], ["5040 مرافق", utilities], ["1010 الصندوق", returned]], [["1011 العهدة", advance]])],
      [entry([["5060 إداري", admin], ["5040 مرافق", utilities], ["1030 العملاء", returned]], [["1011 العهدة", advance]])],
      [entry([["5060 إداري", admin], ["5040 مرافق", utilities], ["1010 الصندوق", returned]], [["2010 الموردون", advance]])],
      [entry([["5060 إداري", admin], ["5040 مرافق", utilities], ["1020 البنك", returned]], [["1011 العهدة", advance]])],
    ],
  });
});

const cashShortages = [[18400, 250], [26000, 400], [15200, 300], [48000, 650]].map(([book, shortage], i) => journalQuestion({
  id: id("l2_cash_short", i), title: "عجز جرد الصندوق",
  scenario: `أظهر جرد شركة ${firms[i]} رصيدًا دفتريًا للصندوق ${money(book)} وعدًا فعليًا ${money(book - shortage)}. بعد محضر الجرد تقرر تحميل الفرق مصروف عجز، وليس ذمة على الموظف. ما القيد؟`,
  hint: "العجز = الدفتري ناقص الفعلي؛ خفّض الصندوق واجعل المصروف مدينًا.",
  explanation: [`العجز = ${money(book)} - ${money(book - shortage)} = ${money(shortage)}.`, "يُثبت مصروف عجز مدينًا والصندوق دائنًا بالمبلغ نفسه بعد توثيق الجرد."],
  wrongReasons: ["هذا يعالج زيادة صندوق، بينما العد الفعلي أقل من الدفتري.", "العجز يخص الصندوق لا رصيد البنك.", "المعطيات قررت تحميله مصروفًا لا ذمة على موظف."],
  model: "cash_shortage", inputs: { book, actual: book - shortage }, result: [shortage],
  choices: [
    [entry([["مصروف عجز الصندوق", shortage]], [["1010 الصندوق", shortage]])],
    [entry([["1010 الصندوق", shortage]], [["مصروف عجز الصندوق", shortage]])],
    [entry([["مصروف عجز الصندوق", shortage]], [["1020 البنك", shortage]])],
    [entry([["1011 عهدة موظف", shortage]], [["1010 الصندوق", shortage]])],
  ],
}));

export function makeBankReconciliationQuestion(i: number, book: number, fee: number, direct: number, outstanding: number, transit: number) {
  const adjusted = book - fee + direct;
  const statement = adjusted + outstanding - transit;
  return numericQuestion({
    id: id("l2_bank_rec", i), title: "تسوية البنك من الجانبين",
    scenario: `لشركة ${firms[i]} رصيد دفاتر ${money(book)} ورصيد كشف ${money(statement)}. رسوم بنكية غير مسجلة ${money(fee)}، وتحصيل مباشر غير مسجل من عميل لدين سابق ${money(direct)}، وشيك معلق ${money(outstanding)}، وإيداع بالطريق ${money(transit)}. احسب الرصيد المعدل المتطابق.`,
    hint: "عدّل الدفاتر بالرسوم والتحصيل، والكشف بالشيك المعلق والإيداع بالطريق.",
    explanation: [`الدفاتر: ${money(book)} - ${money(fee)} + ${money(direct)} = ${money(adjusted)}.`, `الكشف: ${money(statement)} - ${money(outstanding)} + ${money(transit)} = ${money(adjusted)}.`, "تُسجّل الرسوم والتحصيل بالدفاتر؛ فروق التوقيت المسجلة لا تُرحّل مرة أخرى."],
    wrongReasons: ["رصيد الدفاتر يحتاج تعديل الرسوم والتحصيل المباشر.", "رصيد الكشف يحتاج تعديل الشيك المعلق والإيداع بالطريق.", "خُصم الشيك المعلق ولكن الإيداع بالطريق لم يُضف."],
    model: "bank_reconciliation", inputs: { book, fee, direct, outstanding, transit, statement },
    choices: [[adjusted], [book], [statement], [statement - outstanding]],
    label: ([value]) => `الرصيد المعدل ${money(value)}`,
    supportingEntries: [entry([["5060 رسوم بنكية", fee]], [["1020 البنك", fee]]), entry([["1020 البنك", direct]], [["1030 العملاء", direct]])],
  });
}

const bankReconciliations = [
  [120000, 300, 2600, 5000, 3000], [80000, 200, 1800, 3500, 1000],
  [95000, 500, 4000, 7000, 2500], [150000, 450, 3450, 8000, 2000],
].map(([book, fee, direct, outstanding, transit], i) => makeBankReconciliationQuestion(i, book, fee, direct, outstanding, transit));

const bankTiming = [
  [7500, "شيك إيجار صادر سُجّل بالدفاتر ولم يصرفه البنك بعد", "يُطرح من رصيد الكشف مؤقتًا دون قيد جديد", "يُضاف لرصيد الكشف", "يُسجّل مصروف الإيجار مرة أخرى", "يُخفض البنك في الدفاتر مرة أخرى", "الشيك المسجل يظهر فرق توقيت في جانب البنك فقط حتى صرفه."],
  [4200, "إيداع سجّلته الدفاتر ولم يظهر في كشف البنك بعد", "يُضاف لرصيد الكشف مؤقتًا دون قيد جديد", "يُطرح من رصيد الكشف", "يُسجّل الإيداع مرة أخرى بالدفاتر", "تُثبت مصروفات بنكية", "الإيداع بالطريق مسجّل في الدفاتر ويُضاف مؤقتًا إلى رصيد الكشف."],
  [600, "رسوم خصمها البنك ولم تُسجّل في الدفاتر", "تُخفض الدفاتر وتُثبت الرسوم بقيد", "تُضاف إلى رصيد الكشف", "يُترك الفرق دون تحديث الدفاتر", "تُسجّل إيرادات مبيعات", "رسوم كشف البنك غير المسجلة تستلزم قيد مصروف مقابل البنك في الدفاتر."],
  [3600, "تحصيل لدين عميل سابق أضافه البنك ولم تُسجّله الدفاتر", "تُزاد الدفاتر ويُخفض رصيد العميل بقيد", "يُطرح من رصيد الكشف", "لا يُعمل أي قيد لأن العميل دفع", "يُثبت إيراد مبيعات جديد", "تحصيل رصيد عميل قائم يزيد البنك ويخفض العملاء؛ لا يُنشئ إيرادًا جديدًا."],
].map(([value, situation, correct, wrong1, wrong2, wrong3, explanation], i) => conceptQuestion({
  id: id("l2_bank_timing", i), title: "فروق توقيت أم قيد دفاتر؟",
  scenario: `في تسوية بنك شركة ${firms[i]}: ${situation} بمبلغ ${money(Number(value))}. ما الإجراء الصحيح؟`,
  hint: "ميّز بين بند مسجل بالفعل بالدفاتر وبند ظهر في الكشف ولم يُسجل بعد.",
  explanation: [String(explanation)],
  wrongReasons: ["هذا الاتجاه لا يطابق مكان الفرق أو طبيعته.", "لا تُكرر قيدًا مسجلًا، ولا تترك حركة كشف غير مسجلة.", "المعالجة المقترحة لا تعكس طبيعة المعاملة المذكورة."],
  answers: [String(correct), String(wrong1), String(wrong2), String(wrong3)],
}));

const returnedChecks = [[15000, 150], [22000, 200], [8500, 100], [30000, 300]].map(([amount, fee], i) => {
  const feeEntry = entry([["5060 رسوم ارتداد", fee]], [["1020 البنك", fee]]);
  return journalQuestion({
    id: id("l2_bounced", i), title: "شيك عميل مرتد ورسوم البنك",
    scenario: `شيك عميل شركة ${firms[i]} المسجل بأوراق القبض 1035 بقيمة ${money(amount)} رُفض عند تقديمه للتحصيل، ولم يُثبت كتحصيل في البنك. خصم البنك رسومًا ${money(fee)} تتحملها الشركة. اختر القيدين.`,
    hint: "أعد مديونية العميل وأقفل ورقة القبض، وسجّل رسوم البنك منفصلة.",
    explanation: [`يعود العميل مدينًا ${money(amount)} مقابل إقفال ورقة القبض، وتُثبت الرسوم ${money(fee)} مصروفًا مقابل البنك.`, "كل قيد متوازن مستقلًا."],
    wrongReasons: ["رفض الشيك لا يعني شطب دين العميل مباشرة كمصروف.", "الشيك ما زال في أوراق القبض ولم يثبت تحصيله بالبنك.", "أُعيد القيد في الاتجاه العكسي بدل إعادة المديونية للعميل."],
    model: "bounced_check", inputs: { amount, fee }, result: [amount, fee],
    choices: [
      [entry([["1030 العملاء", amount]], [["1035 أوراق القبض", amount]]), feeEntry],
      [entry([["5060 مصروف", amount]], [["1035 أوراق القبض", amount]]), feeEntry],
      [entry([["1030 العملاء", amount]], [["1020 البنك", amount]]), feeEntry],
      [entry([["1035 أوراق القبض", amount]], [["1030 العملاء", amount]]), feeEntry],
    ],
  });
});

const issuedChecks = [12000, 18500, 26000, 32000].map((amount, i) => journalQuestion({
  id: id("l2_check_payment", i), title: "صرف شيك مورد مؤجل",
  scenario: `ظهر في كشف بنك شركة ${firms[i]} صرف شيك مورد ${money(amount)} كان مسجلًا من قبل في 2015 أوراق الدفع. اختر قيد الصرف دون تكرار تخفيض الموردين.`,
  hint: "التزام ورقة الدفع ينخفض مدينًا عند صرف البنك.",
  explanation: [`مدين أوراق الدفع 2015 ودائن البنك 1020، كل منهما ${money(amount)}.`, "المورد خُفّض عند إصدار الشيك فلا يُخفض ثانية."],
  wrongReasons: ["المورد خُفّض عند إصدار الشيك؛ لا يُخفض مرة أخرى.", "الصرف يخفض البنك ويغلق ورقة الدفع، لا العكس.", "الشيك الصادر التزام وليس ورقة قبض من عميل."],
  model: "issued_check", inputs: { amount }, result: [amount],
  choices: [
    [entry([["2015 أوراق الدفع", amount]], [["1020 البنك", amount]])],
    [entry([["2010 الموردون", amount]], [["1020 البنك", amount]])],
    [entry([["1020 البنك", amount]], [["2015 أوراق الدفع", amount]])],
    [entry([["1035 أوراق القبض", amount]], [["1020 البنك", amount]])],
  ],
}));

const customerDiscounts = [[50000, 3], [40000, 5], [30000, 2], [80000, 4]].map(([debt, rate], i) => {
  const discount = debt * rate / 100;
  const received = debt - discount;
  return journalQuestion({
    id: id("l2_customer_discount", i), title: "تحصيل عميل بخصم نقدي",
    scenario: `على عميل شركة ${firms[i]} دين ${money(debt)}. سدد مبكرًا بالبنك وحصل على خصم نقدي ${rate}%، دون ضريبة. اختر القيد الذي يقفل الدين كاملًا.`,
    hint: "الخصم المسموح مدين، والبنك يستلم الدين ناقص الخصم.",
    explanation: [`الخصم ${money(debt)} × ${rate}% = ${money(discount)}، والمحصّل ${money(received)}.`, `مدين البنك والخصم ${money(debt)} يساوي دائن العملاء ${money(debt)}.`],
    wrongReasons: ["الخصم المسموح للعميل ليس خصمًا مكتسبًا من المورد.", "إثبات التحصيل دون الخصم يترك جزءًا من الدين مفتوحًا.", "الخصم المسموح يُصنف في حسابه العكسي، لا كمصروف إداري."],
    model: "customer_discount", inputs: { debt, rate }, result: [discount, received, debt],
    choices: [
      [entry([["1020 البنك", received], ["4030 خصم مسموح", discount]], [["1030 العملاء", debt]])],
      [entry([["1020 البنك", received], ["5015 خصم مكتسب", discount]], [["1030 العملاء", debt]])],
      [entry([["1020 البنك", received]], [["1030 العملاء", received]])],
      [entry([["1020 البنك", received], ["5060 مصروف إداري", discount]], [["1030 العملاء", debt]])],
    ],
  });
});

const purchaseReturns = [10000, 16000, 22000, 28000].map((amount, i) => journalQuestion({
  id: id("l2_purchase_return", i), title: "مرتجع شراء آجل في الجرد المستمر",
  scenario: `أعادت شركة ${firms[i]} ${goods[i]} بقيمة ${money(amount)} إلى المورد من فاتورة آجلة غير مدفوعة. لا توجد ضريبة ويُطبق الجرد المستمر. ما القيد؟`,
  hint: "ينخفض التزام المورد مدينًا وينخفض المخزون دائنًا.",
  explanation: [`الموردون 2010 مدين ${money(amount)}، والمخزون 1040 دائن ${money(amount)}.`, "لا تُثبت مبيعات ولا حركة نقدية عند تسوية المرتجع على الحساب."],
  wrongReasons: ["عكست اتجاه انخفاض المورد والمخزون.", "إرجاع مشتريات لا ينشئ إيراد مبيعات.", "لم يُسترد نقد؛ يُخفض رصيد المورد على الحساب."],
  model: "purchase_return", inputs: { amount }, result: [amount],
  choices: [
    [entry([["2010 الموردون", amount]], [["1040 المخزون", amount]])],
    [entry([["1040 المخزون", amount]], [["2010 الموردون", amount]])],
    [entry([["2010 الموردون", amount]], [["4010 المبيعات", amount]])],
    [entry([["1010 الصندوق", amount]], [["1040 المخزون", amount]])],
  ],
}));

export function makeFifoQuestion(i: number, q1: number, p1: number, q2: number, p2: number, sold: number) {
  const total = q1 * p1 + q2 * p2;
  const cogs = Math.min(sold, q1) * p1 + Math.max(0, sold - q1) * p2;
  const ending = total - cogs;
  const lifo = Math.min(sold, q2) * p2 + Math.max(0, sold - q2) * p1;
  const average = roundMoney(total / (q1 + q2) * sold);
  return numericQuestion({
    id: id("l2_fifo", i), title: "تكلفة المبيعات والمخزون بطريقة FIFO",
    scenario: `لدى شركة ${firms[i]} طبقة أولى ${q1} وحدات من ${goods[i]} بسعر ${money(p1)}، ثم طبقة ثانية ${q2} وحدات بسعر ${money(p2)}. بِيعت ${sold} وحدات؛ احسب التكلفة والمخزون المتبقي وفق الوارد أولًا يصرف أولًا.`,
    hint: "اصرف من الطبقة الأقدم أولًا ثم انتقل للطبقة التالية.",
    explanation: [`إجمالي التكلفة ${money(total)}، وتكلفة الوحدات المباعة من الطبقات الأقدم ${money(cogs)}.`, `مخزون آخر المدة = ${money(total)} - ${money(cogs)} = ${money(ending)}.`],
    wrongReasons: ["استُخدمت الطبقة الأحدث أولًا بدل FIFO.", "استُخدم متوسط التكلفة بدل طبقات FIFO.", "لم تُطرح تكلفة المبيعات من إجمالي المخزون."],
    model: "fifo", inputs: { q1, p1, q2, p2, sold },
    choices: [[cogs, ending], [lifo, total - lifo], [average, total - average], [cogs, total]],
    label: ([cost, stock]) => `تكلفة المبيعات ${money(cost)} | المخزون المتبقي ${money(stock)}`,
  });
}

const fifoQuestions = [
  [4, 10000, 6, 11000, 5], [3, 2000, 5, 2500, 4],
  [5, 1500, 5, 2000, 6], [6, 3000, 4, 3500, 7],
].map(([q1, p1, q2, p2, sold], i) => makeFifoQuestion(i, q1, p1, q2, p2, sold));

const perpetualSales = [[9000, 6200], [15000, 9000], [22000, 14000], [18000, 11000]].map(([sale, cost], i) => {
  const salesEntry = entry([["1030 العملاء", sale]], [["4010 المبيعات", sale]]);
  return journalQuestion({
    id: id("l2_perpetual", i), title: "قيدا البيع بالجرد المستمر",
    scenario: `باعت شركة ${firms[i]} ${goods[i]} بالآجل بمبلغ ${money(sale)} دون ضريبة، وتكلفتها الدفترية ${money(cost)}. اختر قيدي البيع والتكلفة في نظام الجرد المستمر.`,
    hint: "أثبت الإيراد أولًا، ثم حمّل تكلفة البضاعة مقابل تخفيض المخزون.",
    explanation: [`قيد البيع: العملاء مدين والمبيعات دائن ${money(sale)}.`, `قيد التكلفة: تكلفة المبيعات مدين والمخزون دائن ${money(cost)}؛ كل قيد متوازن.`],
    wrongReasons: ["إثبات البيع وحده يهمل قيد تكلفة المخزون في الجرد المستمر.", "عكست قيد التكلفة: المخزون يجب أن ينخفض دائنًا.", "تكلفة البضاعة تُخفض المخزون، لا البنك."],
    model: "perpetual_sale", inputs: { sale, cost }, result: [sale, cost],
    choices: [
      [salesEntry, entry([["5010 تكلفة المبيعات", cost]], [["1040 المخزون", cost]])],
      [salesEntry],
      [salesEntry, entry([["1040 المخزون", cost]], [["5010 تكلفة المبيعات", cost]])],
      [salesEntry, entry([["5010 تكلفة المبيعات", cost]], [["1020 البنك", cost]])],
    ],
  });
});

export function makeUnearnedQuestion(i: number, total: number, periods: number, elapsed: number) {
  const earned = roundMoney(total * elapsed / periods);
  const remaining = roundMoney(total - earned);
  return journalQuestion({
    id: id("l2_unearned", i), title: "تسوية إيراد مقدم",
    scenario: `قبضت شركة ${firms[i]} مقدمًا ${money(total)} عن عقد خدمة متساوٍ لمدة ${periods} أشهر وأثبتته التزام إيراد مقدم. أُنجزت خدمة ${elapsed} شهر/أشهر. اختر قيد التسوية للمكتسب فقط.`,
    hint: "الإيراد المكتسب = المبلغ المقدم × الأشهر المنجزة / مدة العقد.",
    explanation: [`المكتسب ${money(total)} × ${elapsed} / ${periods} = ${money(earned)}.`, `المتبقي التزام ${money(remaining)}، ويُخفض الإيراد المقدم مدينًا مقابل الإيراد دائنًا.`],
    wrongReasons: ["القبض سُجّل سابقًا، فلا يُثبت البنك مرة ثانية عند التسوية.", "المكتسب يخفض الالتزام ويزيد الإيراد، وليس العكس.", "المكتسب إيراد خدمة، وليس تخفيضًا لحساب العملاء."],
    model: "unearned_revenue", inputs: { total, periods, elapsed }, result: [earned, remaining],
    choices: [
      [entry([["إيراد مقدم - التزام", earned]], [["4010 إيراد الخدمة", earned]])],
      [entry([["1020 البنك", earned]], [["4010 إيراد الخدمة", earned]])],
      [entry([["4010 إيراد الخدمة", earned]], [["إيراد مقدم - التزام", earned]])],
      [entry([["إيراد مقدم - التزام", earned]], [["1030 العملاء", earned]])],
    ],
  });
}

const unearnedQuestions = [[12000, 3, 1], [24000, 6, 2], [30000, 5, 1], [36000, 12, 3]].map(([total, periods, elapsed], i) => makeUnearnedQuestion(i, total, periods, elapsed));

export function makePrepaidQuestion(i: number, total: number, periods: number, elapsed: number) {
  const used = roundMoney(total * elapsed / periods);
  const remaining = roundMoney(total - used);
  const revenueTotal = total * 2;
  const earned = roundMoney(revenueTotal * elapsed / periods);
  const unearned = roundMoney(revenueTotal - earned);
  const revenueEntry = entry([["إيراد مقدم - التزام", earned]], [["4010 إيراد الخدمة", earned]]);
  const prepaidEntry = entry([["مصروف التأمين", used]], [["تأمين مدفوع مقدمًا - أصل", used]]);
  return journalQuestion({
    id: id("l2_prepaid", i), title: "تسوية إيراد مقدم وتأمين مقدم",
    scenario: `سجلت شركة ${firms[i]} إيراد خدمة مقدمًا ${money(revenueTotal)} كالتزام، وتأمينًا مدفوعًا مقدمًا ${money(total)} كأصل. يغطي كل منهما ${periods} أشهر متساوية، وانقضت ${elapsed} شهر/أشهر. اختر قيدي تسوية الإيراد المكتسب والتأمين المستهلك.`,
    hint: "خفّض الإيراد المقدم بالجزء المكتسب، والأصل المقدم بجزء التأمين المستهلك.",
    explanation: [`الإيراد المكتسب ${money(revenueTotal)} × ${elapsed} / ${periods} = ${money(earned)}، والمتبقي التزام ${money(unearned)}.`, `مصروف التأمين ${money(total)} × ${elapsed} / ${periods} = ${money(used)}، والمتبقي أصل ${money(remaining)}.`],
    wrongReasons: ["دفع التأمين سُجل مسبقًا؛ لا يُخفض البنك ثانية في التسوية.", "مصروف التأمين المستهلك مدين والأصل المقدم دائن.", "الإيراد المكتسب يخفض الالتزام مدينًا ويزيد الإيراد دائنًا."],
    model: "prepaid_unearned", inputs: { total, periods, elapsed, revenueTotal }, result: [earned, unearned, used, remaining],
    choices: [
      [revenueEntry, prepaidEntry],
      [revenueEntry, entry([["مصروف التأمين", used]], [["1020 البنك", used]])],
      [revenueEntry, entry([["تأمين مدفوع مقدمًا - أصل", used]], [["مصروف التأمين", used]])],
      [entry([["4010 إيراد الخدمة", earned]], [["إيراد مقدم - التزام", earned]]), prepaidEntry],
    ],
  });
}

const prepaidQuestions = [[12000, 12, 1], [18000, 6, 2], [24000, 12, 3], [30000, 10, 2]].map(([total, periods, elapsed], i) => makePrepaidQuestion(i, total, periods, elapsed));

const accruedPayments = [
  [3000, "رواتب", "5020 الرواتب"], [4500, "إيجار", "5030 الإيجار"], [2500, "كهرباء", "5040 الكهرباء"], [6000, "صيانة دورية", "5060 المصروفات الإدارية"],
].map(([value, kind, account], i) => {
  const amount = Number(value);
  return journalQuestion({
    id: id("l2_pay_accrual", i), title: "سداد مصروف مثبت سابقًا",
    scenario: `أثبتت شركة ${firms[i]} مصروف ${kind} الشهر الماضي مقابل 2020 مصروفات مستحقة بمبلغ ${money(amount)}. دفعته الآن من البنك؛ ما قيد السداد؟`,
    hint: "المصروف أُثبت في الشهر السابق؛ أغلق الالتزام مقابل البنك.",
    explanation: [`مدين المصروفات المستحقة 2020 ودائن البنك 1020 بمبلغ ${money(amount)}.`, "لا تُثبت مصروف الفترة السابقة مرة ثانية."],
    wrongReasons: ["تكرار المصروف عند السداد يضاعف المصروف المسجل سابقًا.", "السداد يخفض الالتزام والبنك، لا يزيدهما.", "الموردون ليسوا حساب المصروف المستحق المحدد في المسألة."],
    model: "pay_accrual", inputs: { amount }, result: [amount],
    choices: [
      [entry([["2020 مصروفات مستحقة", amount]], [["1020 البنك", amount]])],
      [entry([[String(account), amount]], [["1020 البنك", amount]])],
      [entry([["1020 البنك", amount]], [["2020 مصروفات مستحقة", amount]])],
      [entry([["2010 الموردون", amount]], [["1020 البنك", amount]])],
    ],
  });
});

export function makeDepreciationQuestion(i: number, cost: number, salvage: number, years: number) {
  const annual = roundMoney((cost - salvage) / years);
  const monthly = roundMoney(annual / 12);
  const nbv = roundMoney(cost - annual);
  const wrongAnnual = roundMoney(cost / years);
  return numericQuestion({
    id: id("l2_depreciation", i), title: "القسط الثابت وصافي القيمة الدفترية",
    scenario: `اشترت شركة ${firms[i]} أصلًا تكلفته ${money(cost)}، وقيمته التخريدية ${money(salvage)}، وعمره ${years} سنوات. بافتراض الإهلاك بالقسط الثابت وسنة كاملة دون إضافات، احسب القسط السنوي والشهري وصافي القيمة بعد سنة.`,
    hint: "اطرح التخريدية من التكلفة قبل القسمة على العمر، ثم اقسم السنوي على 12.",
    explanation: [`السنوي = (${money(cost)} - ${money(salvage)}) / ${years} = ${money(annual)}.`, `الشهري ${money(monthly)}، وصافي القيمة بعد سنة ${money(cost)} - ${money(annual)} = ${money(nbv)}.`],
    wrongReasons: ["لم تُطرح القيمة التخريدية قبل حساب الإهلاك.", "بعد سنة واحدة يخصم قسط سنوي واحد فقط من التكلفة.", "القسط الشهري يساوي السنوي مقسومًا على 12."],
    model: "depreciation", inputs: { cost, salvage, years },
    choices: [[annual, monthly, nbv], [wrongAnnual, wrongAnnual / 12, cost - wrongAnnual], [annual, monthly, cost - 2 * annual], [annual, annual, nbv]],
    label: ([a, m, n]) => `سنوي ${money(a)} | شهري ${money(m)} | صافي القيمة ${money(n)}`,
  });
}

const depreciationQuestions = [[54000, 6000, 4], [120000, 12000, 6], [84000, 12000, 6], [150000, 30000, 5]].map(([cost, salvage, years], i) => makeDepreciationQuestion(i, cost, salvage, years));

export function makeAllowanceQuestion(i: number, receivables: number, rate: number, opening: number, cost: number, salvage: number, years: number) {
  const target = roundMoney(receivables * rate / 100);
  const expense = roundMoney(target - opening);
  if (receivables <= 0 || rate <= 0 || opening < 0 || expense <= 0 || years <= 0 || cost <= salvage || salvage < 0) {
    throw new RangeError("Allowance increase and depreciable asset inputs must be positive and valid");
  }
  const annual = roundMoney((cost - salvage) / years);
  const rawWrongAnnual = roundMoney(cost / years);
  const wrongAnnual = rawWrongAnnual === annual ? roundMoney(annual + Math.max(0.01, annual * 0.1)) : rawWrongAnnual;
  const wrongAllowance = target === expense ? roundMoney(target + Math.max(0.01, target * 0.1)) : target;
  const depEntry = entry([["5050 مصروف الإهلاك", annual]], [["1060 مجمع الإهلاك", annual]]);
  const allowanceEntry = entry([["مصروف ديون مشكوك فيها", expense]], [["مخصص ديون مشكوك فيها", expense]]);
  return journalQuestion({
    id: id("l2_allowance", i), title: "إهلاك الأصل ومخصص الديون",
    scenario: `لشركة ${firms[i]} أصل تكلفته ${money(cost)} وقيمته التخريدية ${money(salvage)} وعمره ${years} سنوات. رصيد العملاء ${money(receivables)} ومخصص الديون القائم دائن ${money(opening)}، والمطلوب ${rate}% من العملاء في دليل موسّع. اختر قيدي الإهلاك السنوي وزيادة المخصص.`,
    hint: "الإهلاك السنوي = (التكلفة - التخريدية) / العمر؛ وزيادة المخصص = المطلوب - رصيده الدائن الحالي.",
    explanation: [`الإهلاك السنوي = (${money(cost)} - ${money(salvage)}) / ${years} = ${money(annual)}.`, `المخصص المطلوب ${money(target)}، والزيادة ${money(target)} - ${money(opening)} = ${money(expense)}؛ صافي العملاء ${money(receivables - target)}.`],
    wrongReasons: [opening > 0 ? "إثبات كامل المخصص المطلوب يتجاهل الرصيد الدائن الموجود سابقًا." : `زيادة المخصص المطلوبة ${money(expense)} وليست المبلغ المختار.`, salvage > 0 ? "لا بد من طرح القيمة التخريدية قبل حساب الإهلاك." : `القسط السنوي الصحيح ${money(annual)} وفق التكلفة والعمر.`, "مصروف الإهلاك مدين وزيادة مجمع الإهلاك دائنة، وليس العكس."],
    model: "allowance_depreciation", inputs: { receivables, rate, opening, cost, salvage, years }, result: [annual, target, expense, receivables - target],
    choices: [
      [depEntry, allowanceEntry],
      [depEntry, entry([["مصروف ديون مشكوك فيها", wrongAllowance]], [["مخصص ديون مشكوك فيها", wrongAllowance]])],
      [entry([["5050 مصروف الإهلاك", wrongAnnual]], [["1060 مجمع الإهلاك", wrongAnnual]]), allowanceEntry],
      [entry([["1060 مجمع الإهلاك", annual]], [["5050 مصروف الإهلاك", annual]]), allowanceEntry],
    ],
  });
}

const allowanceQuestions = [
  [100000, 5, 2000, 54000, 6000, 4], [80000, 4, 1200, 120000, 12000, 6],
  [150000, 3, 1500, 84000, 12000, 6], [200000, 2, 1000, 150000, 30000, 5],
].map(([receivables, rate, opening, cost, salvage, years], i) => makeAllowanceQuestion(i, receivables, rate, opening, cost, salvage, years));

export function makeDisposalQuestion(i: number, cost: number, accumulated: number, proceeds: number) {
  const nbv = cost - accumulated;
  const gain = proceeds - nbv;
  return journalQuestion({
    id: id("l2_disposal", i), title: "استبعاد أصل ثابت بربح",
    scenario: `باعت شركة ${firms[i]} معدات تكلفتها ${money(cost)} ومجمع إهلاكها ${money(accumulated)} عبر البنك مقابل ${money(proceeds)}. جميع أرقام الإهلاك محدّثة حتى البيع. اختر قيد الاستبعاد وربح العملية.`,
    hint: "صافي القيمة = التكلفة ناقص المجمع؛ ربح الاستبعاد = المتحصلات ناقص الصافي.",
    explanation: [`صافي القيمة ${money(cost)} - ${money(accumulated)} = ${money(nbv)}، والربح ${money(proceeds)} - ${money(nbv)} = ${money(gain)}.`, `المدين ${money(proceeds + accumulated)} يساوي الدائن ${money(cost + gain)}، وأرباح الاستبعاد في حساب منفصل بدليل موسّع.`],
    wrongReasons: ["ربح استبعاد أصل ثابت لا يُصنف إيراد مبيعات البضاعة.", "الفرق ربح استبعاد وليس التزامًا للموردين.", "المتحصلات أُودعت في البنك لا الصندوق."],
    model: "disposal_gain", inputs: { cost, accumulated, proceeds }, result: [nbv, gain],
    choices: [
      [entry([["1020 البنك", proceeds], ["1060 مجمع الإهلاك", accumulated]], [["1050 المعدات", cost], ["أرباح استبعاد أصول", gain]])],
      [entry([["1020 البنك", proceeds], ["1060 مجمع الإهلاك", accumulated]], [["1050 المعدات", cost], ["4010 المبيعات", gain]])],
      [entry([["1020 البنك", proceeds], ["1060 مجمع الإهلاك", accumulated]], [["1050 المعدات", cost], ["2010 الموردون", gain]])],
      [entry([["1010 الصندوق", proceeds], ["1060 مجمع الإهلاك", accumulated]], [["1050 المعدات", cost], ["أرباح استبعاد أصول", gain]])],
    ],
  });
}

const disposals = [[20000, 8000, 13500], [50000, 20000, 35000], [80000, 30000, 55000], [30000, 10000, 22500]].map(([cost, accumulated, proceeds], i) => makeDisposalQuestion(i, cost, accumulated, proceeds));

const closingClassifications = [
  ["إيراد مبيعات ومصروف رواتب ورصيد بنك وموردين", "المبيعات والرواتب مؤقتان؛ البنك والموردون دائمون", "البنك والموردون مؤقتان؛ المبيعات والرواتب دائمان", "كل الحسابات مؤقتة", "كل الحسابات دائمة"],
  ["مردودات مبيعات وتكلفة بضاعة ومخزون ورأس مال", "المردودات والتكلفة مؤقتتان؛ المخزون ورأس المال دائمان", "المخزون ورأس المال مؤقتان؛ المردودات والتكلفة دائمتان", "المخزون وحده مؤقت", "المردودات وحدها دائمة"],
  ["إيراد فائدة ومصروف فائدة ومعدات ومصروفات مستحقة", "الإيراد والمصروف مؤقتان؛ المعدات والمستحقات دائمان", "المعدات والمستحقات مؤقتان؛ الإيراد والمصروف دائمان", "المعدات ومصروف الفائدة مؤقتان", "كل الحسابات تُصفّر"],
  ["مصروف ديون مشكوك فيها وإيراد خدمة وعملاء ومخصص ديون", "المصروف والإيراد مؤقتان؛ العملاء والمخصص دائمان", "العملاء والمخصص مؤقتان؛ المصروف والإيراد دائمان", "المخصص وحده مصروف مؤقت", "إيراد الخدمة حساب دائم"],
].map(([scenario, correct, wrong1, wrong2, wrong3], i) => conceptQuestion({
  id: id("l3_closing_class", i), title: "الحسابات المؤقتة والدائمة",
  scenario: `عند إقفال فترة شركة ${firms[i]}، تظهر الحسابات الآتية: ${scenario}. أيها يُصفّر للإقفال وأيها يُرحّل للفترة التالية؟`,
  hint: "الإيرادات والمصروفات مؤقتة، وحسابات المركز المالي دائمة.",
  explanation: [String(correct), "تُقفل حسابات النشاط في نتيجة الفترة، بينما تستمر أرصدة الأصول والخصوم والحقوق."],
  wrongReasons: ["تبادلت الحسابات المؤقتة مع حسابات المركز المالي الدائمة.", "ليست كل الحسابات من النوع نفسه؛ الإيرادات والمصروفات مؤقتة.", "راجع طبيعة كل حساب: نشاط الفترة أم رصيد مركز مالي مرحّل."],
  answers: [String(correct), String(wrong1), String(wrong2), String(wrong3)],
}));

export function makeClosingQuestion(i: number, capital: number, retained: number, revenue: number, expenses: number) {
  const loss = expenses - revenue;
  const newRetained = retained - loss;
  const equity = capital + newRetained;
  return numericQuestion({
    id: id("l3_close_loss", i), title: "إقفال خسارة الفترة والأرباح المحتجزة",
    scenario: `رأس مال شركة ${firms[i]} ${money(capital)}، وأرباحها المحتجزة أول المدة دائن ${money(retained)}. إيرادات الفترة ${money(revenue)} والمصروفات ${money(expenses)}، دون توزيعات أو تغيرات أخرى. ما الأرباح المحتجزة والحقوق بعد الإقفال؟`,
    hint: "الخسارة = المصروفات ناقص الإيرادات وتخفض الأرباح المحتجزة.",
    explanation: [`الخسارة ${money(expenses)} - ${money(revenue)} = ${money(loss)}.`, `الأرباح المحتجزة ${money(retained)} - ${money(loss)} = ${money(newRetained)}، وإجمالي الحقوق ${money(equity)}.`],
    wrongReasons: ["تجاهلت أثر خسارة الفترة على الأرباح المحتجزة.", "الخسارة تخفض الأرباح المحتجزة ولا تزيدها.", "إجمالي الحقوق يجمع رأس المال مع الرصيد المعدل بعد الخسارة."],
    model: "closing_loss", inputs: { capital, retained, revenue, expenses },
    choices: [[newRetained, equity], [retained, capital + retained], [retained + loss, capital + retained + loss], [newRetained, capital + retained]],
    label: ([r, e]) => `الأرباح المحتجزة ${money(r)} | إجمالي الحقوق ${money(e)}`,
    supportingEntries: [entry([["3020 الأرباح المحتجزة", loss]], [["ملخص الدخل", loss]])],
  });
}

const closingLosses = [
  [500000, 40000, 110000, 125000], [250000, 30000, 80000, 90000],
  [400000, 50000, 150000, 170000], [300000, 25000, 95000, 105000],
].map(([capital, retained, revenue, expenses], i) => makeClosingQuestion(i, capital, retained, revenue, expenses));

export function makeIncomeStatementQuestion(i: number, sales: number, returns: number, cogs: number, expenses: number) {
  const netSales = sales - returns;
  const gross = netSales - cogs;
  const net = gross - expenses;
  return numericQuestion({
    id: id("l3_income_statement", i), title: "صافي المبيعات ومجمل وصافي الربح",
    scenario: `لشركة ${firms[i]} مبيعات ${money(sales)} ومردودات ${money(returns)} وتكلفة بضاعة ${money(cogs)} ومصروفات تشغيل ${money(expenses)}، دون بنود أخرى. احسب صافي المبيعات ومجمل الربح وصافي الربح.`,
    hint: "اطرح المردودات، ثم التكلفة، ثم المصروفات التشغيلية.",
    explanation: [`صافي المبيعات ${money(sales)} - ${money(returns)} = ${money(netSales)}.`, `مجمل الربح ${money(netSales)} - ${money(cogs)} = ${money(gross)}؛ وصافي الربح ${money(gross)} - ${money(expenses)} = ${money(net)}.`],
    wrongReasons: ["لم تُخصم مردودات المبيعات قبل حساب الربح.", "المصروفات التشغيلية تُطرح من مجمل الربح ولا تُضاف.", "مجمل الربح يتطلب خصم تكلفة البضاعة المباعة."],
    model: "income_statement", inputs: { sales, returns, cogs, expenses },
    choices: [[netSales, gross, net], [sales, sales - cogs, sales - cogs - expenses], [netSales, gross, gross + expenses], [netSales, netSales, netSales - expenses]],
    label: ([n, g, p]) => `صافي المبيعات ${money(n)} | مجمل الربح ${money(g)} | صافي الربح ${money(p)}`,
  });
}

const incomeStatements = [
  [215000, 15000, 130000, 45000], [120000, 10000, 70000, 20000],
  [180000, 20000, 100000, 30000], [300000, 25000, 160000, 50000],
].map(([sales, returns, cogs, expenses], i) => makeIncomeStatementQuestion(i, sales, returns, cogs, expenses));

export function makeBalanceSheetQuestion(i: number, cash: number, otherAssets: number, liabilities: number, capital: number) {
  const assets = cash + otherAssets;
  const retained = assets - liabilities - capital;
  return numericQuestion({
    id: id("l3_balance_sheet", i), title: "ربط قائمة المركز المالي بالأرباح المحتجزة",
    scenario: `لشركة ${firms[i]} نقدية ${money(cash)} وأصول أخرى ${money(otherAssets)} وخصوم ${money(liabilities)} ورأس مال ${money(capital)}. لا توجد بنود حقوق أخرى غير الأرباح المحتجزة الدائنة. كم رصيدها؟`,
    hint: "الأصول = الخصوم + رأس المال + الأرباح المحتجزة.",
    explanation: [`إجمالي الأصول ${money(assets)}.`, `الأرباح المحتجزة = ${money(assets)} - ${money(liabilities)} - ${money(capital)} = ${money(retained)} دائن.`],
    wrongReasons: ["لم يُطرح رأس المال عند حساب رصيد الأرباح المحتجزة.", "لم تُطرح الخصوم من إجمالي الأصول.", "أُضيف جزء من الأصول مرة ثانية بعد احتسابه."],
    model: "balance_sheet", inputs: { cash, otherAssets, liabilities, capital },
    choices: [[retained], [assets - liabilities], [assets - capital], [retained + cash]],
    label: ([r]) => `الأرباح المحتجزة ${money(r)} دائن`,
  });
}

const balanceSheets = [
  [100000, 250000, 120000, 200000], [60000, 140000, 70000, 100000],
  [90000, 210000, 110000, 150000], [80000, 320000, 150000, 200000],
].map(([cash, other, liabilities, capital], i) => makeBalanceSheetQuestion(i, cash, other, liabilities, capital));

export function makeCashFlowQuestion(i: number, loss: number, depreciation: number, inventoryDecrease: number, arIncrease: number) {
  const operating = -loss + depreciation + inventoryDecrease - arIncrease;
  return numericQuestion({
    id: id("l3_cashflow", i), title: "التدفق التشغيلي بالطريقة غير المباشرة",
    scenario: `لشركة ${firms[i]} صافي خسارة ${money(loss)}، وإهلاك غير نقدي ${money(depreciation)}، ونقص مخزون ${money(inventoryDecrease)}، وزيادة عملاء ${money(arIncrease)}. لا توجد تعديلات أخرى. كم صافي التدفق التشغيلي؟`,
    hint: "ابدأ بالخسارة السالبة، أضف الإهلاك ونقص المخزون، واطرح زيادة العملاء.",
    explanation: [`التدفق = -${money(loss)} + ${money(depreciation)} + ${money(inventoryDecrease)} - ${money(arIncrease)} = ${money(operating)}.`, "الإهلاك غير نقدي، ونقص المخزون يضاف، وزيادة العملاء تُطرح."],
    wrongReasons: ["الإهلاك مصروف غير نقدي يُضاف إلى صافي النتيجة.", "نقص المخزون يضاف عند استخدام الطريقة غير المباشرة.", "زيادة العملاء تُطرح لأنها إيراد لم يُحصّل بعد."],
    model: "cash_flow", inputs: { loss, depreciation, inventoryDecrease, arIncrease },
    choices: [[operating], [-loss - depreciation + inventoryDecrease - arIncrease], [-loss + depreciation - inventoryDecrease - arIncrease], [-loss + depreciation + inventoryDecrease + arIncrease]],
    label: ([value]) => `صافي التدفق التشغيلي ${money(value)}`,
  });
}

const cashFlows = [[10000, 4000, 5000, 3000], [18000, 6000, 4000, 2000], [12000, 3000, 7000, 1500], [20000, 5000, 8000, 4000]].map(([loss, depreciation, inventoryDecrease, arIncrease], i) => makeCashFlowQuestion(i, loss, depreciation, inventoryDecrease, arIncrease));

export function makeRatiosQuestion(i: number, currentAssets: number, currentLiabilities: number, sales: number, grossProfit: number) {
  const currentRatio = roundMoney(currentAssets / currentLiabilities);
  const margin = roundMoney(grossProfit / sales * 100);
  return numericQuestion({
    id: id("l3_ratios", i), title: "السيولة الجارية وهامش مجمل الربح",
    scenario: `في شركة ${firms[i]} الأصول المتداولة ${money(currentAssets)} والخصوم المتداولة ${money(currentLiabilities)}، وصافي المبيعات ${money(sales)} ومجمل الربح ${money(grossProfit)}. احسب نسبة السيولة الجارية وهامش مجمل الربح.`,
    hint: "السيولة = الأصول المتداولة / الخصوم المتداولة؛ الهامش = مجمل الربح / صافي المبيعات × 100.",
    explanation: [`السيولة ${money(currentAssets)} / ${money(currentLiabilities)} = ${currentRatio.toFixed(2)} مرة.`, `هامش مجمل الربح ${money(grossProfit)} / ${money(sales)} × 100 = ${margin.toFixed(2)}%.`],
    wrongReasons: ["نسبة السيولة تقسم الأصول المتداولة على الخصوم المتداولة، لا العكس.", "هامش مجمل الربح يستخدم صافي المبيعات مقامًا لا الأصول.", "المطلوب هامش الربح، لا نسبة التكلفة إلى المبيعات."],
    model: "ratios", inputs: { currentAssets, currentLiabilities, sales, grossProfit },
    choices: [[currentRatio, margin], [currentLiabilities / currentAssets, margin], [currentRatio, grossProfit / currentAssets * 100], [currentRatio, (sales - grossProfit) / sales * 100]],
    label: ([ratio, m]) => `السيولة ${ratio.toFixed(2)} مرة | هامش مجمل الربح ${m.toFixed(2)}%`,
  });
}

const ratioQuestions = [
  [180000, 90000, 100000, 35000], [150000, 100000, 200000, 50000],
  [240000, 80000, 160000, 48000], [280000, 140000, 200000, 80000],
].map(([assets, liabilities, sales, profit], i) => makeRatiosQuestion(i, assets, liabilities, sales, profit));

export const QUESTION_BANK_L2L3: QuestionBank = {
  lesson_2_journal_entries: { ctx_l2_je_compound_sale: compoundSales, ctx_l2_je_reversal: reversals },
  lesson_2_ledgers_tb: { ctx_l2_tb_subledger_diff: ledgerDifferences, ctx_l2_tb_error_not_caught: omittedTransactions },
  lesson_2_cash_petty: { ctx_l2_cash_imprest_settle: imprests, ctx_l2_cash_count_short: cashShortages },
  lesson_2_bank_rec: { ctx_l2_br_two_sides: bankReconciliations, ctx_l2_br_timing_trap: bankTiming },
  lesson_2_checks: { ctx_l2_chk_bounced: returnedChecks, ctx_l2_chk_np_clear: issuedChecks },
  lesson_2_ar_ap: { ctx_l2_ar_cash_discount: customerDiscounts, ctx_l2_ap_purchase_return: purchaseReturns },
  lesson_2_inventory: { ctx_l2_inv_fifo_cogs: fifoQuestions, ctx_l2_inv_perpetual_sale: perpetualSales },
  lesson_2_adjustments: { ctx_l2_adj_unearned_rev: [...unearnedQuestions, ...prepaidQuestions], ctx_l2_adj_pay_accrued: accruedPayments },
  lesson_2_depreciation: { ctx_l2_dep_salvage_nbv: [...depreciationQuestions, ...allowanceQuestions], ctx_l2_dep_disposal_gain: disposals },
  lesson_3_closing: { ctx_l3_cl_which_accounts: closingClassifications, ctx_l3_cl_net_loss_equity: closingLosses },
  lesson_3_statements: { ctx_l3_fs_gross_vs_net: incomeStatements, ctx_l3_fs_bs_link: balanceSheets },
  lesson_3_cashflow_ratios: { ctx_l3_cf_indirect: cashFlows, ctx_l3_ratios_liq_margin: ratioQuestions },
};