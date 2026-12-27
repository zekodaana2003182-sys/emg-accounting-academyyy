/* ==========================================================================
   Single persistence layer — localStorage key "emg_academy_v1"
   - schema validation on every read / import
   - try/catch everywhere, clean in-memory fallback
   - never wipes current state on a corrupted backup
   ========================================================================== */

import { BASELINE_ACCOUNTS, RESERVED_EXPANSION_ACCOUNTS, TAX_DEFAULTS } from "../config/emgConfig";
import type {
  AppStateV1,
  AuditLogEntry,
  DemoRole,
  ExperienceLogEntry,
  MasteryStatus,
  SkillAttempt,
  SkillProgress,
  TaxTreatment,
} from "../types/domain";
import type { JournalEntry } from "../types/accounting";
import type { Task15Decision } from "../types/simulator";
import { normalizeExamResults } from "../utils/examResults";

export const STORAGE_KEY = "emg_academy_v1";
export const SCHEMA_VERSION = 1;

let memoryState: AppStateV1 | null = null;

const DEMO_ROLES: DemoRole[] = ["OWNER", "ADMIN", "INSTRUCTOR", "STUDENT", "REVIEWER"];
const TONES = ["colleague", "calm_lecturer", "direct_pro"] as const;
const LANGUAGE_MODES = ["ar_egy_ar_terms", "ar_egy_en_terms"] as const;
const TRACKS = ["absolute_beginner", "rusty_grad", "working_accountant"] as const;
const PATHWAYS = ["pre_employment", "post_employment"] as const;
const TAX_TREATMENTS: TaxTreatment[] = ["standard", "zero_rated", "exempt", "special"];
const MASTERY_STATUSES: MasteryStatus[] = [
  "not_started",
  "learning",
  "practicing",
  "needs_revision",
  "demonstrated_competence",
];
const EXPERIENCE_TAGS: ExperienceLogEntry["tag"][] = [
  "مستندات",
  "قيود",
  "بنك وخزينة",
  "برامج",
  "موقف شغل",
  "أخرى",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function oneOf<T>(value: unknown, allowed: readonly T[]): value is T {
  return allowed.includes(value as T);
}

export function createInitialState(nowISO = new Date().toISOString()): AppStateV1 {
  return {
    schemaVersion: SCHEMA_VERSION,
    onboardingCompleted: false,
    learnerName: "",
    startingTrack: null,
    selectedTrackId: "core",
    activeJourneyPathway: "pre_employment",
    diagnosticScore: null,
    recommendedStartLevel: 0,
    dailyMinutes: 30,
    beginnerMode: true,
    explanationTone: "colleague",
    languageMode: "ar_egy_ar_terms",
    reducedMotion: false,
    demoRole: "STUDENT",
    targetRoleId: null,
    taxConfig: {
      enabled: TAX_DEFAULTS.enabled,
      defaultRatePercent: TAX_DEFAULTS.defaultRatePercent,
      defaultTreatment: TAX_DEFAULTS.defaultTreatment,
      lastUpdatedAt: nowISO,
    },
    customAccounts: [],
    baselineActiveOverrides: {},
    previewLessonCompleted: false,
    previewLessonLastAnswerCorrect: null,
    skillProgress: {},
    reviewQueueIds: [],
    firstMonthCheckedIds: [],
    journalEntries: [],
    closedPeriods: [],
    nextEntrySeq: 1,
    completedLessonIds: [],
    examResults: [],
    examLastQuestionIds: [],
    experienceLog: [],
    auditLog: [],
    savedAtISO: nowISO,
  };
}

/* --------------------------------------------------------------------------
   Runtime validator
   -------------------------------------------------------------------------- */

function isValidAccountShape(value: unknown): boolean {
  if (!isRecord(value)) return false;
  const category = value.category;
  const normalBalance = value.normalBalance;
  return (
    isString(value.code) &&
    isString(value.nameAr) &&
    isString(value.nameEn) &&
    isFiniteNumber(category) &&
    (category === 1 || category === 2 || category === 3 || category === 4 || category === 5) &&
    oneOf(normalBalance, ["debit", "credit"] as const) &&
    isBoolean(value.isContra) &&
    (value.parentCode === null || isString(value.parentCode)) &&
    isBoolean(value.active) &&
    isBoolean(value.isSystemBaseline) &&
    isString(value.descriptionAr) &&
    isString(value.descriptionEn) &&
    isString(value.statementGroup) &&
    Array.isArray(value.synonymsAr) &&
    value.synonymsAr.every(isString)
  );
}

function isValidExperienceEntry(value: unknown): value is ExperienceLogEntry {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.dateISO) &&
    isString(value.title) &&
    isString(value.situation) &&
    isString(value.mistakeOrChallenge) &&
    isString(value.solutionLearned) &&
    oneOf(value.tag, EXPERIENCE_TAGS) &&
    isString(value.createdAt)
  );
}

function isValidAuditEntry(value: unknown): value is AuditLogEntry {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.timestamp) &&
    oneOf(value.actorRole, DEMO_ROLES) &&
    isString(value.actionType) &&
    isString(value.summaryAr) &&
    (value.beforeValue === undefined || isString(value.beforeValue)) &&
    (value.afterValue === undefined || isString(value.afterValue))
  );
}

function isValidSkillProgress(value: unknown): value is SkillProgress {
  if (!isRecord(value)) return false;
  return (
    isString(value.skillId) &&
    isString(value.titleAr) &&
    isString(value.titleEn) &&
    oneOf(value.status, MASTERY_STATUSES) &&
    Array.isArray(value.demonstratedContextIds) &&
    value.demonstratedContextIds.every(isString) &&
    Array.isArray(value.attempts)
  );
}

/** Validate an individual skill attempt. Invalid attempts are filtered out
 *  during normalization rather than rejecting the whole backup. */
function isValidSkillAttempt(value: unknown): value is SkillAttempt {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.skillId) &&
    isString(value.contextId) &&
    isBoolean(value.correct) &&
    isBoolean(value.usedHint) &&
    isBoolean(value.usedGuidedSolution) &&
    isBoolean(value.revealedAnswer) &&
    isString(value.timestamp) &&
    isString(value.feedback)
  );
}

/* --------------------------------------------------------------------------
   Phase 2A journal entry validation (for JSON import / stored payloads)
   -------------------------------------------------------------------------- */

const ENTRY_STATUSES = ["draft", "posted"] as const;
const ENTRY_SOURCE_MODULES = ["manual", "simulator", "closing", "adjustment"] as const;
const PARTY_TYPES = ["customer", "supplier", "employee"] as const;
const SNAPSHOT_TREATMENTS = [...TAX_TREATMENTS, "none"] as const;

function isValidJournalLine(value: unknown): boolean {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.accountCode) &&
    value.accountCode.length > 0 &&
    isFiniteNumber(value.debitMinor) &&
    Number.isSafeInteger(value.debitMinor) &&
    value.debitMinor >= 0 &&
    isFiniteNumber(value.creditMinor) &&
    Number.isSafeInteger(value.creditMinor) &&
    value.creditMinor >= 0 &&
    isString(value.lineMemo) &&
    (value.partyType === undefined || oneOf(value.partyType, PARTY_TYPES)) &&
    (value.partyName === undefined || isString(value.partyName))
  );
}

function isValidJournalEntry(value: unknown): value is JournalEntry {
  if (!isRecord(value)) return false;
  return (
    isString(value.id) &&
    isString(value.entryNumber) &&
    isString(value.dateISO) &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.dateISO) &&
    isString(value.description) &&
    (value.referenceDoc === undefined || isString(value.referenceDoc)) &&
    oneOf(value.status, ENTRY_STATUSES) &&
    Array.isArray(value.lines) &&
    value.lines.every(isValidJournalLine) &&
    isString(value.idempotencyKey) &&
    isFiniteNumber(value.totalDebitMinor) &&
    Number.isSafeInteger(value.totalDebitMinor) &&
    value.totalDebitMinor >= 0 &&
    isFiniteNumber(value.totalCreditMinor) &&
    Number.isSafeInteger(value.totalCreditMinor) &&
    value.totalCreditMinor >= 0 &&
    isBoolean(value.taxEnabledSnapshot) &&
    isFiniteNumber(value.taxRateSnapshot) &&
    Number.isFinite(value.taxRateSnapshot) &&
    oneOf(value.taxTreatmentSnapshot, SNAPSHOT_TREATMENTS) &&
    isString(value.periodKey) &&
    /^\d{4}-\d{2}$/.test(value.periodKey) &&
    isString(value.createdAt) &&
    isString(value.updatedAt) &&
    (value.postedAt === undefined || isString(value.postedAt)) &&
    (value.reversesEntryId === undefined || isString(value.reversesEntryId)) &&
    (value.reversedByEntryId === undefined || isString(value.reversedByEntryId)) &&
    oneOf(value.sourceModule, ENTRY_SOURCE_MODULES) &&
    (value.attachmentsMeta === undefined ||
      (Array.isArray(value.attachmentsMeta) && value.attachmentsMeta.every(isString)))
  );
}

/** Strict structural validation of an AppStateV1 candidate. */
export function isAppStateV1(value: unknown): value is AppStateV1 {
  if (!isRecord(value)) return false;

  if (value.schemaVersion !== SCHEMA_VERSION) return false;
  if (!isBoolean(value.onboardingCompleted)) return false;
  if (!isString(value.learnerName)) return false;
  if (!(value.startingTrack === null || oneOf(value.startingTrack, TRACKS))) return false;
  if (!oneOf(value.activeJourneyPathway, PATHWAYS)) return false;
  if (!(value.diagnosticScore === null || (isFiniteNumber(value.diagnosticScore) && value.diagnosticScore >= 0 && value.diagnosticScore <= 5))) return false;
  if (!(value.recommendedStartLevel === 0 || value.recommendedStartLevel === 1 || value.recommendedStartLevel === 2)) return false;
  if (!(value.dailyMinutes === 15 || value.dailyMinutes === 30 || value.dailyMinutes === 60)) return false;
  if (!isBoolean(value.beginnerMode)) return false;
  if (!oneOf(value.explanationTone, TONES)) return false;
  if (!oneOf(value.languageMode, LANGUAGE_MODES)) return false;
  if (!isBoolean(value.reducedMotion)) return false;
  if (!oneOf(value.demoRole, DEMO_ROLES)) return false;
  if (!(value.targetRoleId === null || isString(value.targetRoleId))) return false;

  if (!isRecord(value.taxConfig)) return false;
  if (!isBoolean(value.taxConfig.enabled)) return false;
  if (!isFiniteNumber(value.taxConfig.defaultRatePercent)) return false;
  if (value.taxConfig.defaultRatePercent < 0 || value.taxConfig.defaultRatePercent > 100) return false;
  if (!oneOf(value.taxConfig.defaultTreatment, TAX_TREATMENTS)) return false;
  if (!isString(value.taxConfig.lastUpdatedAt)) return false;

  if (!Array.isArray(value.customAccounts) || !value.customAccounts.every(isValidAccountShape)) return false;
  if (!isRecord(value.baselineActiveOverrides)) return false;
  if (!isBoolean(value.previewLessonCompleted)) return false;
  if (!(value.previewLessonLastAnswerCorrect === null || isBoolean(value.previewLessonLastAnswerCorrect))) return false;

  if (!isRecord(value.skillProgress)) return false;
  if (!Object.values(value.skillProgress).every(isValidSkillProgress)) return false;

  if (!Array.isArray(value.reviewQueueIds) || !value.reviewQueueIds.every(isString)) return false;
  // Phase 1B optional field: missing in 1A backups is valid and defaults to [].
  if (
    value.firstMonthCheckedIds !== undefined &&
    (!Array.isArray(value.firstMonthCheckedIds) || !value.firstMonthCheckedIds.every(isString))
  )
    return false;
  // Phase 2A optional fields: missing in 1A/1B backups is valid and defaults safely.
  if (
    value.journalEntries !== undefined &&
    (!Array.isArray(value.journalEntries) || !value.journalEntries.every(isValidJournalEntry))
  )
    return false;
  if (
    value.closedPeriods !== undefined &&
    (!Array.isArray(value.closedPeriods) ||
      !value.closedPeriods.every((period) => isString(period) && /^\d{4}-\d{2}$/.test(period)))
  )
    return false;
  if (
    value.nextEntrySeq !== undefined &&
    !(isFiniteNumber(value.nextEntrySeq) &&
      Number.isSafeInteger(value.nextEntrySeq) &&
      value.nextEntrySeq >= 1)
  )
    return false;
  if (
    value.completedLessonIds !== undefined &&
    (!Array.isArray(value.completedLessonIds) || !value.completedLessonIds.every(isString))
  )
    return false;
  if (!Array.isArray(value.experienceLog) || !value.experienceLog.every(isValidExperienceEntry)) return false;
  if (!Array.isArray(value.auditLog) || !value.auditLog.every(isValidAuditEntry)) return false;
  if (!isString(value.savedAtISO)) return false;

  return true;
}

/* --------------------------------------------------------------------------
   Read / write
   -------------------------------------------------------------------------- */

/** Phase 1B-safe normalization: a Phase 1A backup without the optional
 *  firstMonthCheckedIds field is accepted and defaults to []. */
export function normalizeAppState(state: AppStateV1): AppStateV1 {
  // Sanitize optional SkillProgress fields and filter invalid attempts so an
  // older or partially corrupted backup never wipes existing learner data.
  const skillProgress: Record<string, SkillProgress> = {};
  for (const [key, skill] of Object.entries(state.skillProgress ?? {})) {
    const safeInterval =
      typeof skill.reviewIntervalDays === "number" &&
      Number.isSafeInteger(skill.reviewIntervalDays) &&
      skill.reviewIntervalDays >= 0
        ? skill.reviewIntervalDays
        : undefined;
    const safeWrong =
      typeof skill.consecutiveWrongUnassisted === "number" &&
      Number.isSafeInteger(skill.consecutiveWrongUnassisted) &&
      skill.consecutiveWrongUnassisted >= 0
        ? skill.consecutiveWrongUnassisted
        : undefined;
    skillProgress[key] = {
      ...skill,
      attempts: Array.isArray(skill.attempts)
        ? skill.attempts.filter(isValidSkillAttempt)
        : [],
      demonstratedContextIds: Array.isArray(skill.demonstratedContextIds)
        ? skill.demonstratedContextIds.filter(isString)
        : [],
      reviewIntervalDays: safeInterval,
      lastErrorTag:
        typeof skill.lastErrorTag === "string" ? skill.lastErrorTag : undefined,
      consecutiveWrongUnassisted: safeWrong,
      lastPracticedAt:
        typeof skill.lastPracticedAt === "string"
          ? skill.lastPracticedAt
          : undefined,
    };
  }

  const rawSim = state.simulatorState;
  const safeTask15Decisions: Record<string, Task15Decision> = {};
  if (rawSim && isRecord(rawSim.task15Decisions)) {
    for (const [docId, dec] of Object.entries(rawSim.task15Decisions)) {
      if (
        isRecord(dec) &&
        dec.action === "rejected" &&
        isString(dec.reasonCode) &&
        isString(dec.note) &&
        isString(dec.completedAt)
      ) {
        safeTask15Decisions[docId] = {
          action: "rejected",
          reasonCode: dec.reasonCode,
          note: dec.note,
          completedAt: dec.completedAt,
        };
      }
    }
  }

  return {
    ...state,
    skillProgress,
    firstMonthCheckedIds: state.firstMonthCheckedIds ?? [],
    journalEntries: state.journalEntries ?? [],
    closedPeriods: state.closedPeriods ?? [],
    nextEntrySeq: state.nextEntrySeq ?? 1,
    completedLessonIds: state.completedLessonIds ?? [],
    examResults: normalizeExamResults(state.examResults),
    examLastQuestionIds: Array.isArray(state.examLastQuestionIds) ? [...new Set(state.examLastQuestionIds.filter((id): id is string => typeof id === "string"))] : [],
    simulatorState: rawSim
      ? {
          ...rawSim,
          activatedReservedCodes: Array.isArray(rawSim.activatedReservedCodes)
            ? rawSim.activatedReservedCodes.filter(isString)
            : [],
          entries: Array.isArray(rawSim.entries)
            ? rawSim.entries.filter(isValidJournalEntry)
            : [],
          closedPeriods: Array.isArray(rawSim.closedPeriods)
            ? rawSim.closedPeriods.filter(isString)
            : [],
          nextEntrySeq:
            typeof rawSim.nextEntrySeq === "number" &&
            Number.isSafeInteger(rawSim.nextEntrySeq) &&
            rawSim.nextEntrySeq >= 1
              ? rawSim.nextEntrySeq
              : 1,
          taskProgress: isRecord(rawSim.taskProgress) ? rawSim.taskProgress : {},
          task15Decisions: safeTask15Decisions,
          task16ErrorSeeded: Boolean(rawSim.task16ErrorSeeded),
          task16ErrorEntryId: isString(rawSim.task16ErrorEntryId)
            ? rawSim.task16ErrorEntryId
            : undefined,
          task16ReversedEntryId: isString(rawSim.task16ReversedEntryId)
            ? rawSim.task16ReversedEntryId
            : undefined,
          task16CorrectionEntryId: isString(rawSim.task16CorrectionEntryId)
            ? rawSim.task16CorrectionEntryId
            : undefined,
          task16Identified: Boolean(rawSim.task16Identified),
          task16ManagerMemo: isString(rawSim.task16ManagerMemo)
            ? rawSim.task16ManagerMemo
            : undefined,
          task17MatchedIds: Array.isArray(rawSim.task17MatchedIds)
            ? rawSim.task17MatchedIds.filter(isString)
            : [],
          task17FeesPosted: Boolean(rawSim.task17FeesPosted),
          task17DepositPosted: Boolean(rawSim.task17DepositPosted),
          completedAt: isString(rawSim.completedAt)
            ? rawSim.completedAt
            : undefined,
          badgeEarned: Boolean(rawSim.badgeEarned),
        }
      : {
          started: false,
          taxSnapshot: {
            enabled: state.taxConfig.enabled,
            ratePercent: state.taxConfig.defaultRatePercent,
            treatment: state.taxConfig.defaultTreatment,
          },
          activatedReservedCodes: [],
          entries: [],
          closedPeriods: [],
          nextEntrySeq: 1,
          taskProgress: {},
          task15Decisions: {},
          task16ErrorSeeded: false,
          task16Identified: false,
          task17MatchedIds: [],
          task17FeesPosted: false,
          task17DepositPosted: false,
          badgeEarned: false,
        },
  };
}

/**
 * One-way legacy migration: the removed English (LTR) interface mode is mapped
 * to "ar_egy_en_terms" (Arabic RTL interface + English accounting terms).
 * Applied to stored state and to imported backups BEFORE validation.
 */
export function migrateLegacyLanguageMode<T>(value: T): T {
  if (isRecord(value) && (value.languageMode as unknown) === "en_core") {
    return { ...value, languageMode: "ar_egy_en_terms" } as T;
  }
  return value;
}

export function loadState(): AppStateV1 {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = migrateLegacyLanguageMode(JSON.parse(raw));
      if (isAppStateV1(parsed)) {
        memoryState = normalizeAppState(parsed);
        return memoryState;
      }
      // Corrupted stored payload: fall back safely, do not crash.
      memoryState = createInitialState();
      return memoryState;
    }
  } catch {
    // localStorage unavailable or unreadable → use memory fallback.
  }

  if (memoryState) return memoryState;
  memoryState = createInitialState();
  return memoryState;
}

export function persistState(state: AppStateV1): boolean {
  memoryState = state;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    // Quota exceeded / blocked storage: keep working in memory.
    return false;
  }
}

export function clearStoredState(): void {
  memoryState = null;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/** Read-only snapshot of the last successfully loaded/persisted state. */
export function getMemoryState(): AppStateV1 | null {
  return memoryState;
}

/** Safe JSON export for ErrorBoundary fallback. */
export function safeExportSnapshot(): Record<string, unknown> {
  const snapshot: Record<string, unknown> = {
    schemaVersion: SCHEMA_VERSION,
    exportedAtISO: new Date().toISOString(),
    source: "emg-academy-fallback",
    companyAccounts: BASELINE_ACCOUNTS.length,
    reservedAccounts: RESERVED_EXPANSION_ACCOUNTS.length,
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isAppStateV1(parsed)) return { ...snapshot, appState: parsed };
      snapshot.storedPayload = "invalid";
    } else {
      snapshot.storedPayload = "empty";
    }
  } catch {
    snapshot.storedPayload = "unreadable";
  }
  if (memoryState) snapshot.memoryState = memoryState;
  return snapshot;
}
