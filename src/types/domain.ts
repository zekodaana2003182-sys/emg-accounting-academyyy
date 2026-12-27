/* ==========================================================================
   ZeroSum — Domain Schema (Phase 1A + 2A, forward-compatible)
   ========================================================================== */

import type { JournalEntry } from "./accounting";
import type { SimulatorState } from "./simulator";
import type { IndependentQuestionType } from "./lesson";
import type { ExamResult } from "./exam";

export type AccountCategory = 1 | 2 | 3 | 4 | 5;

export type NormalBalance = "debit" | "credit";

export type ExplanationTone = "colleague" | "calm_lecturer" | "direct_pro";

export type LearningLanguageMode = "ar_egy_ar_terms" | "ar_egy_en_terms";

export type UserStartingTrack = "absolute_beginner" | "rusty_grad" | "working_accountant";

export type JourneyPathway = "pre_employment" | "post_employment";

export type DailyTimeOption = 15 | 30 | 60;

export type DemoRole = "OWNER" | "ADMIN" | "INSTRUCTOR" | "STUDENT" | "REVIEWER";

export type TaxTreatment = "standard" | "zero_rated" | "exempt" | "special";

export type MasteryStatus =
  | "not_started"
  | "learning"
  | "practicing"
  | "needs_revision"
  | "demonstrated_competence";

export type StatementGroup =
  | "balance_sheet_current"
  | "balance_sheet_non_current"
  | "balance_sheet_liability"
  | "balance_sheet_equity"
  | "income_revenue"
  | "income_cogs"
  | "income_expense";

export interface Account {
  code: string;
  nameAr: string;
  nameEn: string;
  category: AccountCategory;
  normalBalance: NormalBalance;
  isContra: boolean;
  parentCode: string | null;
  active: boolean;
  isSystemBaseline: boolean;
  isReservedExpansion?: boolean;
  trainingTaxOnly?: boolean;
  synonymsAr: string[];
  descriptionAr: string;
  descriptionEn: string;
  statementGroup: StatementGroup;
}

export interface TaxConfig {
  enabled: boolean;
  defaultRatePercent: number;
  defaultTreatment: TaxTreatment;
  lastUpdatedAt: string;
}

/* Snapshot kept on future posted entries so later tax edits never rewrite history. */
export interface TaxSnapshot {
  taxEnabledSnapshot: boolean;
  taxRateSnapshot: number;
  taxTreatmentSnapshot: TaxTreatment | "none";
}

export interface SkillAttempt {
  id: string;
  skillId: string;
  contextId: string;
  /** Optional on legacy saves; every new independent attempt records its type. */
  type?: IndependentQuestionType;
  correct: boolean;
  usedHint: boolean;
  usedGuidedSolution: boolean;
  revealedAnswer: boolean;
  timestamp: string;
  feedback: string;
}

export interface SkillProgress {
  skillId: string;
  titleAr: string;
  titleEn: string;
  status: MasteryStatus;
  demonstratedContextIds: string[];
  attempts: SkillAttempt[];
  reviewDueAt?: string;
  /** Spaced-repetition interval in days; advances 1 -> 3 -> 7 -> 14. */
  reviewIntervalDays?: number;
  lastErrorTag?: string;
  consecutiveWrongUnassisted?: number;
  lastPracticedAt?: string;
}

export interface SkillAttemptInput {
  contextId: string;
  type?: IndependentQuestionType;
  correct: boolean;
  usedHint: boolean;
  usedGuidedSolution: boolean;
  revealedAnswer: boolean;
  errorTag?: string;
  feedback: string;
  nowISO: string;
}

export interface RecordSkillAttemptResult {
  updated: SkillProgress;
  justMastered: boolean;
  statusReasonAr: string;
}

export type ExperienceTag =
  | "مستندات"
  | "قيود"
  | "بنك وخزينة"
  | "برامج"
  | "موقف شغل"
  | "أخرى";

export interface ExperienceLogEntry {
  id: string;
  dateISO: string;
  title: string;
  situation: string;
  mistakeOrChallenge: string;
  solutionLearned: string;
  tag: ExperienceTag;
  createdAt: string;
}

export type AuditActionType =
  | "tax_toggle"
  | "tax_rate_change"
  | "tax_treatment_change"
  | "account_created"
  | "account_toggled"
  | "role_preview_changed"
  | "tone_changed"
  | "language_changed"
  | "journey_pathway_changed"
  | "backup_imported"
  | "data_reset"
  | "onboarding_completed"
  | "preview_lesson_answered"
  | "experience_added"
  | "experience_deleted"
  | "experience_updated"
  | "target_role_selected"
  | "glossary_review_toggled"
  | "first_month_checklist_toggled"
  | "journal_draft_saved"
  | "journal_draft_deleted"
  | "journal_posted"
  | "journal_reversed"
  | "sample_entries_seeded"
  | "skill_attempt_recorded"
  | "skill_mastered"
  | "review_completed"
  | "lesson_completed"
  | "period_closed"
  | "period_reopened"
  | "simulator_started"
  | "simulator_step_completed"
  | "simulator_reset"
  | "simulator_codes_activated"
  | "simulator_doc_rejected"
  | "simulator_error_fixed"
  | "simulator_bank_reconciled"
  | "simulator_completed";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorRole: DemoRole;
  actionType: AuditActionType;
  summaryAr: string;
  beforeValue?: string;
  afterValue?: string;
}

export interface AppStateV1 {
  schemaVersion: 1;
  onboardingCompleted: boolean;
  learnerName: string;
  startingTrack: UserStartingTrack | null;
  /** Selected academy track (tracks.ts). Optional so older emg_academy_v1 saves and backups keep loading. */
  selectedTrackId?: string;
  activeJourneyPathway: JourneyPathway;
  diagnosticScore: number | null;
  recommendedStartLevel: 0 | 1 | 2;
  dailyMinutes: DailyTimeOption;
  beginnerMode: boolean;
  explanationTone: ExplanationTone;
  languageMode: LearningLanguageMode;
  reducedMotion: boolean;
  demoRole: DemoRole;
  targetRoleId: string | null;
  taxConfig: TaxConfig;
  customAccounts: Account[];
  baselineActiveOverrides: Record<string, boolean>;
  previewLessonCompleted: boolean;
  previewLessonLastAnswerCorrect: boolean | null;
  skillProgress: Record<string, SkillProgress>;
  reviewQueueIds: string[];
  /** Phase 1B: persisted checklist IDs from the First 30 Days hub. Optional so
   *  Phase 1A stored states and backups keep loading without error. */
  firstMonthCheckedIds?: string[];
  /** Phase 2A journal lab — optional for backward compatibility with 1A/1B backups. */
  journalEntries?: JournalEntry[];
  /** Closed financial periods as "YYYY-MM". Optional for backward compatibility. */
  closedPeriods?: string[];
  /** Next manual journal entry sequence. Optional for backward compatibility. */
  nextEntrySeq?: number;
  /** Completed lesson IDs — optional for backward compatibility with 1A–3A backups. */
  completedLessonIds?: string[];
  /** Isolated simulator slice — optional for backward compatibility. */
  simulatorState?: SimulatorState;
  /** Local final-assessment history; optional for pre-exam v1 backups. */
  examResults?: ExamResult[];
  examLastQuestionIds?: string[];
  experienceLog: ExperienceLogEntry[];
  auditLog: AuditLogEntry[];
  savedAtISO: string;
}
