import type { GuidedTask, LessonDefinition, LessonOption, SoloTask, ToneCopy } from "@/types/lesson";
import type { JournalAnswerLine } from "@/utils/questionBankTypes";
import { LESSON_PRACTICE_CATALOG } from "./lessonPracticeCatalog";
import { getPracticeAccounts, practiceAccountName } from "./practiceAccounts";
import { NUMERIC_PRACTICE_DISTRACTORS } from "./numericPracticeDistractors";
import { ANALYTICAL_PRACTICE_DISTRACTORS } from "./analyticalPracticeDistractors";

const copy = (text: string): ToneCopy => ({ colleague: text, calm_lecturer: text, direct_pro: text });
const amount = (value: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
const options = (labels: string[], note: string): LessonOption[] => labels.map((labelAr, index) => ({
  id: String.fromCharCode(97 + index), labelAr, isCorrect: index === 0,
  ...(index ? { customNoteAr: note } : {}),
}));

export function formatPracticeEntry(lines: JournalAnswerLine[]): string {
  return lines.map(line => `${line.side === "debit" ? "مدين" : "دائن"} ${line.account} ${practiceAccountName(line.account)} ${amount(line.amount)}`).join(" / ");
}

/* Accounts a learner really confuses with each other (wrong-account distractor). */
const CONFUSABLE: Record<string, string[]> = {
  "1010": ["1020", "1011"], "1011": ["1010", "5060"], "1020": ["1010", "1035"], "1030": ["1035", "4010"], "1035": ["1030", "1020"],
  "1040": ["5010", "1050"], "1050": ["5050", "1040"], "1060": ["5050", "1050"], "2010": ["2015", "1030"], "2015": ["2010", "1035"],
  "2020": ["2010", "1070"], "2030": ["2031", "2010"], "2031": ["2030", "1030"], "3010": ["3020", "2050"], "3020": ["3010", "3050"],
  "4010": ["1030", "2040"], "4020": ["4010", "5010"], "4030": ["5015", "4020"], "5010": ["1040", "4020"], "5015": ["4030", "5010"],
  "5020": ["2020", "5060"], "5030": ["2020", "1070"], "5040": ["2020", "5030"], "5050": ["1060", "1050"], "5060": ["5040", "5030"],
};
const FALLBACK_WRONG = ["1020", "2010", "4010", "3010", "5040", "1030", "2020", "5030"];

function wrongAccountFor(lines: JournalAnswerLine[], seed: string): string {
  const used = new Set(lines.map(line => line.account));
  const offset = [...seed].reduce((sum, char) => sum + char.charCodeAt(0), 0) % FALLBACK_WRONG.length;
  const rotated = [...FALLBACK_WRONG.slice(offset), ...FALLBACK_WRONG.slice(0, offset)];
  return [...(CONFUSABLE[lines[0].account] ?? []), ...rotated].find(code => !used.has(code)) ?? (lines[0].account === "5060" ? "1050" : "5060");
}

/* Balanced amount slip: 14% tax added by mistake on every line (totals stay equal). */
function taxSlipLines(lines: JournalAnswerLine[]): JournalAnswerLine[] {
  const scaled = lines.map(line => ({ ...line, amount: Math.round(line.amount * 114) / 100 }));
  const debit = scaled.filter(line => line.side === "debit").reduce((sum, line) => sum + line.amount, 0);
  const credit = scaled.filter(line => line.side === "credit").reduce((sum, line) => sum + line.amount, 0);
  const lastCredit = scaled.map(line => line.side).lastIndexOf("credit");
  if (lastCredit >= 0) scaled[lastCredit] = { ...scaled[lastCredit], amount: Math.round((scaled[lastCredit].amount + debit - credit) * 100) / 100 };
  return scaled;
}

function journalOptions(lines: JournalAnswerLine[], rule: string, seed = ""): LessonOption[] {
  const reversed = lines.map(line => ({ ...line, side: line.side === "debit" ? "credit" as const : "debit" as const }));
  const wrongAmount = taxSlipLines(lines);
  const confusedAccount = wrongAccountFor(lines, seed);
  const wrongAccount = lines.map((line, index) => ({ ...line, account: index === 0 ? confusedAccount : line.account }));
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

/* Realistic numeric distractors (see numericPracticeDistractors.ts); generic tax/sign slips as a safe fallback. */
function numericDistractors(lessonId: string, answer: number): number[] {
  const authored = NUMERIC_PRACTICE_DISTRACTORS[lessonId];
  if (authored) return authored;
  const round = (value: number) => Math.round(value * 100) / 100;
  return [round(answer * 1.14), round(answer * 0.86), round(-answer)];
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
    options: journalOptions(entry.lines, entry.rule, contexts[index]),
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
    options: options([spec.numeric.answer, ...numericDistractors(lesson.id, spec.numeric.answer)].map(amount), spec.numeric.steps.join(" ")),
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
    // Correct choice unchanged; balanced distractors (same length/detail) replace the short originals.
    options: options([spec.scenario.choices[0], ...(ANALYTICAL_PRACTICE_DISTRACTORS[lesson.id] ?? spec.scenario.choices.slice(1))], spec.scenario.reason),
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