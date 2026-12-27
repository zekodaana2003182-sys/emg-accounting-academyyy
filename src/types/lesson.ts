/* ==========================================================================
   ZeroSum — Reusable Structured Lesson Schema (Phase 3B)
   Designed so Prompts 6A–6C can plug in lesson arrays without UI changes.
   ========================================================================== */

export type ToneCopy = {
  colleague: string;
  calm_lecturer: string;
  direct_pro: string;
};

export type MisconceptionId =
  | "cash_equals_revenue"
  | "cash_equals_profit"
  | "credit_is_bad_debit_is_good"
  | "bank_statement_perspective_swap"
  | "forgot_cogs_perpetual"
  | "contra_account_wrong_side"
  | "asset_vs_expense"
  | "prepaid_vs_accrued"
  | "unbalanced_entry";

export interface ExplainAnotherWay {
  analogy: ToneCopy;
  simplerExample: ToneCopy;
  stepByStep: {
    colleague: string[];
    calm_lecturer: string[];
    direct_pro: string[];
  };
  impactTable: {
    label: string;
    effect: "up" | "down" | "none";
    note: string;
  }[];
}

export interface LessonOption {
  id: string;
  labelAr: string;
  labelEn?: string;
  isCorrect: boolean;
  misconceptionId?: MisconceptionId;
  customNoteAr?: string;
}

export interface WorkedStep {
  stepNumber: number;
  titleAr: string;
  detailAr: string;
  visualTag?: string;
}

export interface FadedQuestion {
  promptAr: string;
  givenSummaryLines: string[];
  missingLabelAr: string;
  options: LessonOption[];
  solutionExplain: ToneCopy;
}

export type IndependentQuestionType = "theory" | "entry" | "numeric" | "scenario";

export interface GuidedTask extends FadedQuestion {
  type: "guided";
  contextId: string;
}

export interface SoloTask {
  contextId: string;
  titleAr: string;
  scenarioAr: string;
  hintAr: string;
  options: LessonOption[];
  verificationLines: string[];
  praise: ToneCopy;
  type?: IndependentQuestionType;
  correctLines?: { account: string; side: "debit" | "credit"; amount: number }[];
  correctValue?: number;
  tolerance?: number;
  whyCommonAr?: string;
}

export interface LessonDefinition {
  id: string;
  level: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  order: number;
  skillId: string;
  skillTitleAr: string;
  skillTitleEn: string;
  titleAr: string;
  titleEn: string;
  estimatedMinutes: number;
  prerequisites: string[];
  objectivesAr: string[];
  objectivesEn: string[];
  intro: ToneCopy;
  corePointsAr: string[];
  corePointsEn: string[];
  deskBridge: {
    studiedAr: string;
    inOfficeAr: string;
    documentHintAr: string;
    mistakeToAvoidAr: string;
  };
  explainAnotherWay: ExplainAnotherWay;
  workedExample: {
    titleAr: string;
    scenarioLines: string[];
    steps: WorkedStep[];
    verificationAr: string;
  };
  fadedExample: FadedQuestion;
  soloTasks: SoloTask[];
  guidedTasks?: GuidedTask[];
  summary: ToneCopy;
  relatedCoaCodes: string[];
  relatedGlossaryIds: string[];
  autoSearchQuery: string;
}
