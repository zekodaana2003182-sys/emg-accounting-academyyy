import type {
  AppStateV1,
  AuditLogEntry,
  DemoRole,
  RecordSkillAttemptResult,
  SkillAttemptInput,
  SkillProgress,
  TaxTreatment,
} from "./domain";
import type {
  JournalEntry,
  JournalLine,
  JournalValidationResult,
} from "./accounting";

export type TabId = "home" | "workspace" | "references" | "challenges" | "profile";

export type ReferencesSection =
  | "roles"
  | "cycle"
  | "calculators"
  | "glossary"
  | "roadmap"
  | "software"
  | "postgrad"
  | "excel"
  | "templates"
  | "cv"
  | "guide";

export type SaveStatus = "saved" | "saving";

export type ToastKind = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  message: string;
  kind: ToastKind;
}

export type StatePatch = Partial<AppStateV1> | ((previous: AppStateV1) => Partial<AppStateV1>);

export type AuditDraft = Omit<AuditLogEntry, "id" | "timestamp" | "actorRole"> & {
  actorRole?: DemoRole;
};

export interface AppApi {
  state: AppStateV1;
  isEn: boolean;
  saveStatus: SaveStatus;
  patchState: (patch: StatePatch) => void;
  addAudit: (draft: AuditDraft) => void;
  openTab: (tab: TabId) => void;
  showToast: (message: string, kind?: ToastKind) => void;
  openSkipChallenge: (lessonId: string) => void;
  openPreviewLesson: () => void;
  retakeDiagnostic: () => void;
  openReferencesSection: (section: ReferencesSection) => void;
  saveJournalDraft: (draft: JournalEntry, options?: { logAudit?: boolean }) => void;
  deleteJournalDraft: (id: string) => void;
  postJournalDraft: (
    draft: JournalEntry,
    chosenTreatment?: TaxTreatment,
  ) => {
    ok: boolean;
    validation?: JournalValidationResult;
    entry?: JournalEntry;
  };
  reverseJournalEntry: (entryId: string, reversalDateISO: string, reason: string) => {
    ok: boolean;
    error?: string;
  };
  seedSampleEntries: () => { ok: boolean; message: string };
  recordSkillAttempt: (
    skillMeta: { skillId: string; titleAr: string; titleEn: string },
    input: SkillAttemptInput,
  ) => RecordSkillAttemptResult;
  completeGlossaryReview: (termId: string, mastered: boolean) => void;
  completeSpacedReview: (skillId: string, passed: boolean) => SkillProgress | undefined;
  markLessonCompleted: (lessonId: string) => void;
  toggleGlossaryReview: (termId: string) => void;
  closePeriodWithEntry: (periodKey: string) => { ok: boolean; error?: string };
  reopenPeriod: (periodKey: string, reason: string) => { ok: boolean; error?: string };
  startSimulator: () => void;
  submitSimulatorStepEntry: (
    taskId: string,
    stepId: string,
    lines: JournalLine[],
  ) => { ok: boolean; error?: string };
  completeSimulatorTaskCheck: (
    taskId: string,
    stepId: string,
    summaryAr: string,
  ) => { ok: boolean; error?: string };
  rejectSimulatorInboxDoc: (
    docId: string,
    reasonCode: string,
    note: string,
  ) => { ok: boolean; error?: string };
  seedSimulatorTask16Error: () => void;
  identifySimulatorTask16Error: (errorType: string) => { ok: boolean; error?: string };
  reverseSimulatorTask16Error: () => { ok: boolean; error?: string };
  postSimulatorTask16Correction: (
    lines: JournalLine[],
    managerMemo: string,
  ) => { ok: boolean; error?: string };
  toggleSimulatorTask17Match: (itemId: string) => void;
  postSimulatorTask17Adjustment: (
    itemId: "br_fee" | "br_dep",
  ) => { ok: boolean; error?: string };
  completeSimulatorTask17: () => { ok: boolean; error?: string };
  closeSimulatorJanuary: () => { ok: boolean; error?: string };
  resetSimulatorOnly: () => void;
}

export interface TabProps {
  api: AppApi;
}
