import { parseMoneyToMinor } from "@/utils/money";
import { checkJournalAnswer } from "@/utils/questionPicker";
import type { IndependentQuestionType } from "@/types/lesson";
import type { JournalAnswerLine, JournalQuestionVariant, QuestionVariant } from "@/utils/questionBankTypes";

export interface PracticeEntryDraft { account: string; debit: string; credit: string }
export interface PracticeEntryVerdict { correct: boolean; reason: string; lines: JournalAnswerLine[] }

export function practiceQuestionType(question: QuestionVariant): IndependentQuestionType {
  if (question.type === "journal") return "entry";
  if (question.type === "numeric") return "numeric";
  return question.practiceType === "scenario" ? "scenario" : "theory";
}

export const PRACTICE_TYPE_LABELS: Record<IndependentQuestionType, string> = {
  theory: "نظري",
  entry: "عملي بقيود",
  numeric: "عملي بأرقام",
  scenario: "تحليلي",
};

export function gradePracticeEntry(question: JournalQuestionVariant, drafts: PracticeEntryDraft[]): PracticeEntryVerdict {
  const lines: JournalAnswerLine[] = [];
  const fail = (reason: string): PracticeEntryVerdict => ({ correct: false, reason, lines });
  const populated = drafts.filter(row => row.account || row.debit.trim() || row.credit.trim());
  if (!populated.length) return fail("مبلغ ناقص وحساب غير محدد: اختار الحسابات واكتب طرفي القيد.");
  for (const row of populated) {
    if (!row.account) return fail("حساب غلط أو ناقص: في سطر مبلغ من غير حساب محدد من الدليل.");
    const debit = row.debit.trim() ? parseMoneyToMinor(row.debit) : 0;
    const credit = row.credit.trim() ? parseMoneyToMinor(row.credit) : 0;
    if (debit === null || credit === null || debit < 0 || credit < 0) return fail("مبلغ غير صحيح: استخدم رقمًا موجبًا وبحد أقصى قرشين، من غير حروف.");
    if (debit > 0 && credit > 0) return fail("جانب مقلوب أو مزدوج: كل سطر حساب يحمل مبلغًا في المدين أو الدائن فقط، مش الاثنين.");
    if (debit === 0 && credit === 0) return fail("مبلغ ناقص: الحساب اتحدد لكن مفيش مبلغ موجب في أي جانب.");
    lines.push({ account: row.account, side: debit > 0 ? "debit" : "credit", amount: (debit || credit) / 100 });
  }
  const expected = question.correctLines;
  const counts = (items: JournalAnswerLine[]) => items.map(line => line.account).sort().join("|");
  if (counts(lines) !== counts(expected)) return fail("حساب غلط أو سطر ناقص: الحسابات المختارة أو عدد سطورها مش مطابقين لطبيعة المعاملة. راجع القيد الصحيح كاملًا تحت.");
  const sides = (items: JournalAnswerLine[]) => items.map(line => `${line.account}|${line.side}`).sort().join(";");
  if (sides(lines) !== sides(expected)) return fail("جانب مقلوب: الحسابات موجودة لكن واحد أو أكثر متسجل مدين بدل دائن أو العكس.");
  if (!checkJournalAnswer(question, lines)) return fail("مبلغ ناقص أو زائد: الحساب والجانب موجودان لكن مبلغ سطر أو أكثر مش مطابق للمعطيات.");
  return { correct: true, reason: "الحسابات والجانب والمبالغ صحيحة، ومجموع المدين يساوي مجموع الدائن.", lines };
}