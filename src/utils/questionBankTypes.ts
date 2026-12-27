import type { IndependentQuestionType, LessonOption, ToneCopy } from "@/types/lesson";

export interface QuestionVariantBase {
  id: string;
  titleAr: string;
  scenarioAr: string;
  hintAr: string;
  verificationLines: string[];
  praise: ToneCopy;
  audit?: QuestionAudit;
  practiceType?: IndependentQuestionType;
  whyCommonAr?: string;
}

export interface QuestionAudit {
  model: string;
  inputs: Record<string, number>;
  result: number[];
  optionValues?: Record<string, number[]>;
  journalOptions?: Record<string, JournalAnswerLine[][]>;
  supportingEntries?: JournalAnswerLine[][];
}

export interface McqQuestionVariant extends QuestionVariantBase {
  type: "mcq";
  options: LessonOption[];
}

export interface NumericQuestionVariant extends QuestionVariantBase {
  type: "numeric";
  correctValue: number;
  tolerance?: number;
}

export interface JournalAnswerLine {
  account: string;
  side: "debit" | "credit";
  amount: number;
}

export interface JournalQuestionVariant extends QuestionVariantBase {
  type: "journal";
  correctLines: JournalAnswerLine[];
}

export type QuestionVariant = McqQuestionVariant | NumericQuestionVariant | JournalQuestionVariant;
export type QuestionBank = Record<string, Record<string, QuestionVariant[]>>;

export interface QuestionHistoryItem {
  seen: string[];
  lastId: string;
  attempts: number;
}

export type QuestionHistory = Record<string, QuestionHistoryItem>;

export interface PickedQuestion {
  question: QuestionVariant;
  attempt: number;
  hasAlternative: boolean;
}