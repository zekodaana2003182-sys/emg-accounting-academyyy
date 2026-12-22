import type { LessonOption, ToneCopy } from "@/types/lesson";
import type { JournalAnswerLine, McqQuestionVariant, QuestionAudit } from "@/utils/questionBankTypes";

export type Entry = JournalAnswerLine[];

interface QuestionBase {
  id: string;
  title: string;
  scenario: string;
  hint: string;
  explanation: string[];
  wrongReasons: [string, string, string];
}

const optionIds = ["A", "B", "C", "D"] as const;
const numberFormatter = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function roundMoney(value: number): number {
  const magnitude = Math.abs(value);
  const rounded = Math.round((magnitude + Number.EPSILON * Math.max(1, magnitude)) * 100) / 100;
  return rounded === 0 ? 0 : value < 0 ? -rounded : rounded;
}

export function money(value: number): string {
  return numberFormatter.format(roundMoney(value));
}

function assertUnique(labels: string[]): void {
  if (labels.length !== 4 || new Set(labels.map((label) => label.trim().replace(/\s+/g, " "))).size !== 4) {
    throw new Error("A question must have four distinct answer options");
  }
}

function optionsFor(labels: string[], wrongReasons: [string, string, string]): LessonOption[] {
  assertUnique(labels);
  if (wrongReasons.some((reason) => !reason.trim())) throw new Error("Every distractor needs an explanation");
  return labels.map((labelAr, index) => ({
    id: optionIds[index],
    labelAr,
    isCorrect: index === 0,
    ...(index === 0 ? {} : { customNoteAr: wrongReasons[index - 1] }),
  }));
}

function result(base: QuestionBase, options: LessonOption[], audit?: QuestionAudit): McqQuestionVariant {
  const praise: ToneCopy = {
    colleague: base.explanation.join(" "),
    calm_lecturer: base.explanation.join(" "),
    direct_pro: base.explanation.join(" "),
  };
  return {
    id: base.id,
    type: "mcq",
    titleAr: base.title,
    scenarioAr: base.scenario,
    hintAr: base.hint,
    options,
    verificationLines: base.explanation,
    praise,
    audit,
  };
}

export function numericQuestion(base: QuestionBase & {
  model: string;
  inputs: Record<string, number>;
  choices: [number[], number[], number[], number[]];
  label: (values: number[]) => string;
  supportingEntries?: Entry[];
}): McqQuestionVariant {
  if (!base.explanation.length || Object.values(base.inputs).some((value) => !Number.isFinite(value)) ||
      base.choices.some((values) => !values.length || values.length !== base.choices[0].length || values.some((value) => !Number.isFinite(value)))) {
    throw new Error("Numeric questions require finite inputs, consistent results and an explanation");
  }
  const choices = base.choices.map((values) => values.map(roundMoney));
  const labels: string[] = [];
  const reasons: [string, string, string] = [...base.wrongReasons];
  const seenValues = new Set<string>();
  const seenLabels = new Set<string>();
  for (let index = 0; index < choices.length; index++) {
    let label = base.label(choices[index]);
    let step = 0;
    while (seenLabels.has(label.trim().replace(/\s+/g, " ")) || seenValues.has(JSON.stringify(choices[index]))) {
      step++;
      if (step > 100) throw new Error("Could not create distinct numeric choices");
      const offset = Math.max(0.01, roundMoney(Math.abs(choices[0][0]) * 0.1));
      choices[index] = [...choices[0]];
      choices[index][0] = roundMoney(choices[0][0] + step * offset);
      label = base.label(choices[index]);
      reasons[index - 1] = `القيمة لا تطابق القاعدة: ${base.explanation[0]}`;
    }
    labels.push(label);
    seenLabels.add(label.trim().replace(/\s+/g, " "));
    seenValues.add(JSON.stringify(choices[index]));
  }
  if (base.supportingEntries) base.supportingEntries.forEach(assertBalanced);
  return result(base, optionsFor(labels, reasons), {
    model: base.model,
    inputs: base.inputs,
    result: choices[0],
    optionValues: Object.fromEntries(choices.map((values, index) => [optionIds[index], values])),
    supportingEntries: base.supportingEntries,
  });
}

export function entry(debits: [string, number][], credits: [string, number][]): Entry {
  const lines: Entry = [
    ...debits.map(([account, amount]) => ({ account, side: "debit" as const, amount: roundMoney(amount) })),
    ...credits.map(([account, amount]) => ({ account, side: "credit" as const, amount: roundMoney(amount) })),
  ];
  assertBalanced(lines);
  return lines;
}

export function assertBalanced(lines: Entry): void {
  const total = (side: "debit" | "credit") => lines.filter((line) => line.side === side).reduce((sum, line) => sum + Math.round(line.amount * 100), 0);
  if (lines.some((line) => !line.account || !Number.isFinite(line.amount) || line.amount <= 0) || total("debit") === 0 || total("debit") !== total("credit")) {
    throw new Error("Journal entries must have positive amounts and balanced debits and credits");
  }
}

export function formatEntries(entries: Entry[]): string {
  return entries.map((lines, index) => {
    const prefix = entries.length > 1 ? `القيد ${index + 1}: ` : "";
    return prefix + lines.map((line) => `${line.side === "debit" ? "مدين" : "دائن"} ${line.account} ${money(line.amount)}`).join(" | ");
  }).join(" ؛ ");
}

export function journalQuestion(base: QuestionBase & {
  model: string;
  inputs: Record<string, number>;
  result: number[];
  choices: [Entry[], Entry[], Entry[], Entry[]];
}): McqQuestionVariant {
  if (!base.explanation.length || Object.values(base.inputs).some((value) => !Number.isFinite(value)) || base.result.some((value) => !Number.isFinite(value))) {
    throw new Error("Journal questions require finite inputs and an explanation");
  }
  base.choices.forEach((entries) => entries.forEach(assertBalanced));
  const labels = base.choices.map(formatEntries);
  return result(base, optionsFor(labels, base.wrongReasons), {
    model: base.model,
    inputs: base.inputs,
    result: base.result.map(roundMoney),
    journalOptions: Object.fromEntries(base.choices.map((entries, index) => [optionIds[index], entries])),
  });
}

export function conceptQuestion(base: QuestionBase & { answers: [string, string, string, string] }): McqQuestionVariant {
  return result(base, optionsFor(base.answers, base.wrongReasons), { model: "concept", inputs: {}, result: [] });
}