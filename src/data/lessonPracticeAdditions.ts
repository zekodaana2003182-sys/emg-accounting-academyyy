import type { GuidedTask, LessonDefinition, LessonOption, SoloTask, ToneCopy } from "@/types/lesson";
import type { JournalAnswerLine } from "@/utils/questionBankTypes";
import { LESSON_PRACTICE_CATALOG } from "./lessonPracticeCatalog";
import { getPracticeAccounts, practiceAccountName } from "./practiceAccounts";

const copy = (text: string): ToneCopy => ({ colleague: text, calm_lecturer: text, direct_pro: text });
const amount = (value: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
const options = (labels: string[], note: string): LessonOption[] => labels.map((labelAr, index) => ({
  id: String.fromCharCode(97 + index), labelAr, isCorrect: index === 0,
  ...(index ? { customNoteAr: note } : {}),
}));

export function formatPracticeEntry(lines: JournalAnswerLine[]): string {
  return lines.map(line => `${line.side === "debit" ? "مدين" : "دائن"} ${line.account} ${practiceAccountName(line.account)} ${amount(line.amount)}`).join(" / ");
}

function journalOptions(lines: JournalAnswerLine[], rule: string): LessonOption[] {
  const reversed = lines.map(line => ({ ...line, side: line.side === "debit" ? "credit" as const : "debit" as const }));
  const wrongAmount = lines.map((line, index) => ({ ...line, amount: line.amount + (index === 0 ? 100 : 0) }));
  const wrongAccount = lines.map((line, index) => ({ ...line, account: index === 0 ? (line.account === "5060" ? "1050" : "5060") : line.account }));
  // The fallback options keep existing self-review consumers compatible. The
  // independent lesson player always renders these as real journal inputs.
  return options([lines, reversed, wrongAmount, wrongAccount].map(formatPracticeEntry), rule);
}

function secondGuided(lesson: LessonDefinition, entry: SoloTask): GuidedTask {
  const lines = entry.correctLines!;
  const expected = lines.find(line => line.side === "credit")!;
  const allCreditAccounts = new Set(lines.filter(line => line.side === "credit").map(line => line.account));
  const distractors = [...new Set([...lines.filter(line => line.side === "debit").map(line => line.account), "4010", "3010", "2010", "1010", ...getPracticeAccounts().map(account => account.code)])]
    .filter(code => !allCreditAccounts.has(code)).slice(0, 3);
  return {
    type: "guided",
    contextId: `guided_${lesson.id}_account_side`,
    promptAr: `تدريب موجّه 2: ${entry.scenarioAr}`,
    givenSummaryLines: ["اقرأ المعاملة وحدد ما زاد وما نقص قبل اختيار الجانب.", entry.hintAr, `مجموع الطرف الدائن لازم يساوي مجموع الطرف المدين؛ ركّز هنا على مبلغ ${amount(expected.amount)}.`],
    missingLabelAr: `اختار الحساب المطلوب في الطرف الدائن بمبلغ ${amount(expected.amount)}.`,
    options: options([expected.account, ...distractors].map(code => `${code} - ${practiceAccountName(code)}`), entry.verificationLines.join(" ")),
    solutionExplain: copy(entry.verificationLines.join(" ")),
  };
}

export function withLessonPractice(lesson: LessonDefinition): LessonDefinition {
  const spec = LESSON_PRACTICE_CATALOG[lesson.id];
  if (!spec) return lesson;
  const prefix = lesson.id.replace(/^lesson_/, "ctx_");
  const contexts = lesson.id === "lesson_0_profit_cash"
    ? ["ctx_l0_pc_collection", "ctx_l0_pc_inventory_buy", "ctx_l0_pc_cash_sale", "ctx_l0_pc_prepaid_rent"]
    : [`${prefix}_entry_record`, `${prefix}_entry_apply`, `${prefix}_numeric_compute`, `${prefix}_scenario_decide`];
  const taxNote = lesson.level === 7 || lesson.id === "lesson_0_daily_math"
    ? "النسب والوقائع هنا للتدريب وفق فرضيات الدرس، وليست تحديدًا لمعاملة ضريبية قانونية حالية."
    : "";
  const entries: SoloTask[] = spec.entries.map((entry, index) => ({
    type: "entry",
    contextId: contexts[index],
    titleAr: index === 0 ? "عملي بقيود: اعمل القيد" : "عملي بقيود: طبّق أو صحّح",
    scenarioAr: [entry.prompt, taxNote].filter(Boolean).join("\n"),
    hintAr: "حدد الحسابات من دليل التدريب، ثم اكتب المبلغ في مدين أو دائن. الأصل والمصروف يزيدان مدينًا؛ الالتزام وحقوق الملكية والإيراد يزيدون دائنًا، مع مراعاة الحسابات العكسية.",
    options: journalOptions(entry.lines, entry.rule),
    correctLines: entry.lines.map(line => ({ ...line })),
    verificationLines: [entry.rule, `القيد الصحيح: ${formatPracticeEntry(entry.lines)}`],
    whyCommonAr: "سهل تحفظ المبلغ وتنسى طبيعة الحساب أو تعكس جانب الزيادة والنقص؛ توازن القيد وحده مش كفاية.",
    praise: copy(`تمام، الحساب والجانب والمبلغ مطابقون. ${entry.rule}`),
  }));
  const numeric: SoloTask = {
    type: "numeric",
    contextId: contexts[2],
    titleAr: "عملي بأرقام: احسب الناتج",
    scenarioAr: [spec.numeric.prompt, taxNote].filter(Boolean).join("\n"),
    hintAr: "حدد المطلوب ووحدته، اكتب المعادلة، وعوض بالأرقام قبل تقريب الناتج إلى قرشين.",
    options: options([spec.numeric.answer, spec.numeric.answer + 1, spec.numeric.answer - 1, spec.numeric.answer + 100].map(amount), spec.numeric.steps.join(" ")),
    correctValue: spec.numeric.answer,
    tolerance: 0.01,
    verificationLines: spec.numeric.steps,
    whyCommonAr: "الخلط بين أساس النسبة أو إشارة الزيادة والنقص، والتقريب المبكر، ممكن يغير الناتج حتى لو الفكرة واضحة.",
    praise: copy(`حسابك صحيح. ${spec.numeric.steps.join(" ")}`),
  };
  const scenario: SoloTask = {
    type: "scenario",
    contextId: contexts[3],
    titleAr: "تحليلي: اختار أفضل تصرف",
    scenarioAr: [spec.scenario.prompt, taxNote].filter(Boolean).join("\n"),
    hintAr: "اربط القرار بالحدث الحقيقي والمستند وطبيعة الحساب أو التكلفة، مش بشكل الرقم وحده.",
    options: options(spec.scenario.choices, spec.scenario.reason),
    verificationLines: [spec.scenario.reason],
    whyCommonAr: "ضغط الشغل أو الحكم من رقم واحد ممكن يخلينا نختار إجراء سريع يخالف جوهر المعاملة أو يكرر أثرها.",
    praise: copy(`اختيارك هو الأفضل بالمعطيات. ${spec.scenario.reason}`),
  };
  return {
    ...lesson,
    // Preserve every original property, option, tag, ID, and variant. Only
    // metadata and four new distinct contexts are appended to the old tasks.
    soloTasks: [...lesson.soloTasks.map(task => ({ ...task, type: task.type ?? "theory" as const })), ...entries, numeric, scenario],
    guidedTasks: [
      { ...lesson.fadedExample, type: "guided", contextId: `guided_${lesson.id}_original` },
      secondGuided(lesson, entries[0]),
    ],
  };
}