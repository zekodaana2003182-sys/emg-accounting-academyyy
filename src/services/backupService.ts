/* ==========================================================================
   ZeroSum — Versioned Local Backup & Safety Service (Phase 8)
   - Bundles:
     1) emg_academy_v1 (validated via dataRepository.ts)
     2) emg_interview_checked_v1 (string[])
     3) emg_workplace_checklists_v1 (Record<string, number[]>)
     4) emg_career_checklist_v1 (Record<string, number[]>, optional for older v1 backups)
   - Strict runtime validation on import; never crashes or corrupts storage.
   - Zero external URLs or APIs; Latin numerals only in summary text.
   ========================================================================== */

import {
  clearStoredState,
  isAppStateV1,
  loadState,
  migrateLegacyLanguageMode,
  normalizeAppState,
  persistState,
} from "./dataRepository";
import { downloadJson } from "../utils/helpers";
import { todayISODate } from "../utils/money";
import {
  readCareerChecklists,
  sanitizeCareerChecklists,
  writeCareerChecklists,
  type CareerChecklistsMap,
} from "../utils/careerChecklist";
import { CAREER_CHECKLIST_STORAGE_KEY } from "../data/careerDossiers";
import { clearQuestionHistory, isQuestionHistory, readQuestionHistory, sanitizeQuestionHistory, writeQuestionHistory } from "../utils/questionPicker";
import type { QuestionHistory } from "../utils/questionBankTypes";
import { clearSkipUnlocks, isSkipUnlocks, readSkipUnlocks, sanitizeSkipUnlocks, writeSkipUnlocks } from "../utils/skipUnlockStorage";
import type { SkipUnlocks } from "../utils/skipUnlockStorage";
import { clearMistakes, getMistakes, isMistakesLog, sanitizeMistakes, writeMistakes } from "../utils/mistakeLog";
import type { MistakeLogEntry } from "../utils/mistakeLog";
import { clearDaily, isDaily, readDaily, sanitizeDaily, writeDaily } from "../utils/dailyProgress";
import type { DailyData } from "../utils/dailyProgress";
import type { AppStateV1 } from "../types/domain";

export const INTERVIEW_STORAGE_KEY = "emg_interview_checked_v1";
export const CHECKLIST_STORAGE_KEY = "emg_workplace_checklists_v1";
export { CAREER_CHECKLIST_STORAGE_KEY };
export const BACKUP_FORMAT = "zerosum_backup" as const;
/** Legacy format written by older builds — still accepted on import. */
export const LEGACY_BACKUP_FORMAT = "emg_academy_backup" as const;
export const BACKUP_SCHEMA_VERSION = 1 as const;

export type WorkplaceChecklistsMap = Record<string, number[]>;

export interface EmgBackupPayloadV1 {
  format: typeof BACKUP_FORMAT;
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  exportedAtIso: string;
  appState: AppStateV1;
  interviewCheckedIds: string[];
  workplaceChecklists: WorkplaceChecklistsMap;
  careerChecklists?: CareerChecklistsMap;
  questionVariants?: QuestionHistory;
  skippedUnlocks?: SkipUnlocks;
  mistakesLog?: MistakeLogEntry[];
  /** emg_daily_v1 — daily goal minutes + streak. Optional: older backups do not carry it. */
  dailyProgress?: DailyData;
}

export interface BackupSummary {
  completedLessons: number;
  masteredSkills: number;
  simulatorPostedCount: number;
  interviewCheckedCount: number;
  checklistTicksCount: number;
  careerChecklistTicksCount: number;
}

export type ParseBackupResult =
  | { ok: true; payload: EmgBackupPayloadV1; summary: BackupSummary }
  | { ok: false; errorAr: string };

export interface ShareableSummaryInput {
  learnerName: string;
  completedLessons: number;
  totalLessons: number;
  masteredSkills: number;
  simulatorCompletedTasks: number;
  simulatorTotalTasks: number;
  interviewChecked: number;
  interviewTotal: number;
  checklistDone: number;
  checklistTotal: number;
  priorityTopicsAr: string[];
  dateIso?: string;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readInterviewCheckedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(INTERVIEW_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique = new Set<string>();
    for (const item of parsed) {
      if (typeof item === "string" && item.trim().length > 0) {
        unique.add(item);
      }
    }
    return Array.from(unique);
  } catch {
    return [];
  }
}

export function readWorkplaceChecklists(): WorkplaceChecklistsMap {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return {};
    const clean: WorkplaceChecklistsMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!Array.isArray(value)) continue;
      const uniqueNums = new Set<number>();
      for (const idx of value) {
        if (typeof idx === "number" && Number.isSafeInteger(idx) && idx >= 0) {
          uniqueNums.add(idx);
        }
      }
      clean[key] = Array.from(uniqueNums).sort((a, b) => a - b);
    }
    return clean;
  } catch {
    return {};
  }
}

export function summarizeBackup(payload: EmgBackupPayloadV1): BackupSummary {
  const completedSet = new Set(payload.appState.completedLessonIds ?? []);
  const masteredSkills = Object.values(payload.appState.skillProgress ?? {}).filter(
    (skill) => skill.status === "demonstrated_competence",
  ).length;
  const simulatorPostedCount =
    payload.appState.simulatorState?.entries?.filter(
      (entry) => entry.status === "posted",
    ).length ?? 0;
  const interviewCheckedCount = payload.interviewCheckedIds.length;
  const checklistTicksCount = Object.values(payload.workplaceChecklists).reduce(
    (sum, items) => sum + items.length,
    0,
  );
  const careerChecklistTicksCount = Object.values(
    payload.careerChecklists ?? {},
  ).reduce((sum, items) => sum + items.length, 0);

  return {
    completedLessons: completedSet.size,
    masteredSkills,
    simulatorPostedCount,
    interviewCheckedCount,
    checklistTicksCount,
    careerChecklistTicksCount,
  };
}

export function buildBackupPayload(currentState?: AppStateV1): EmgBackupPayloadV1 {
  const appState = currentState ? normalizeAppState(currentState) : loadState();
  return {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAtIso: new Date().toISOString(),
    appState,
    interviewCheckedIds: readInterviewCheckedIds(),
    workplaceChecklists: readWorkplaceChecklists(),
    careerChecklists: readCareerChecklists(),
    questionVariants: readQuestionHistory(),
    skippedUnlocks: readSkipUnlocks(),
    mistakesLog: getMistakes(),
    dailyProgress: readDaily(),
  };
}

export function downloadBackupFile(currentState?: AppStateV1): {
  ok: boolean;
  filename: string;
  payload: EmgBackupPayloadV1;
} {
  const payload = buildBackupPayload(currentState);
  const filename = `zerosum-backup-${todayISODate()}.json`;
  const ok = downloadJson(payload, filename);
  return { ok, filename, payload };
}

export function parseAndValidateBackup(rawJson: string): ParseBackupResult {
  if (typeof rawJson !== "string" || !rawJson.trim()) {
    return {
      ok: false,
      errorAr: "الملف فارغ — اختر ملف نسخة احتياطية JSON صالح.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      errorAr: "تعذّرت قراءة الملف كـ JSON سليم. تأكد أنه ملف نسخة احتياطية غير تالف.",
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      errorAr: "بنية الملف غير صالحة — المتوقع كائن JSON لنسخة ZeroSum.",
    };
  }

  if (parsed.format !== BACKUP_FORMAT && parsed.format !== LEGACY_BACKUP_FORMAT) {
    return {
      ok: false,
      errorAr:
        "هذا الملف ليس نسخة احتياطية بصيغة zerosum_backup. لم تتغير بياناتك الحالية.",
    };
  }

  if (parsed.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    return {
      ok: false,
      errorAr: `إصدار النسخة غير مدعوم (${String(parsed.schemaVersion ?? "غير معروف")}). الإصدار المدعوم هو 1.`,
    };
  }

  if (typeof parsed.exportedAtIso !== "string" || !parsed.exportedAtIso.trim()) {
    return {
      ok: false,
      errorAr: "حقل تاريخ التصدير (exportedAtIso) مفقود أو غير صالح.",
    };
  }

  // Backups made while the removed English (LTR) mode was active stay importable.
  parsed.appState = migrateLegacyLanguageMode(parsed.appState);

  if (!isAppStateV1(parsed.appState)) {
    return {
      ok: false,
      errorAr:
        "بيانات التقدّم الأساسية (appState) ناقصة أو غير مطابقة للمخطط v1. لم يتم استبدال بياناتك.",
    };
  }

  if (
    !Array.isArray(parsed.interviewCheckedIds) ||
    !parsed.interviewCheckedIds.every((item) => typeof item === "string")
  ) {
    return {
      ok: false,
      errorAr: "حقل مراجعة أسئلة الإنترفيو (interviewCheckedIds) غير صالح.",
    };
  }

  if (!isPlainObject(parsed.workplaceChecklists)) {
    return {
      ok: false,
      errorAr: "حقل قوائم تحقق قوالب العمل (workplaceChecklists) غير صالح.",
    };
  }

  const sanitizedChecklists: WorkplaceChecklistsMap = {};
  for (const [key, value] of Object.entries(parsed.workplaceChecklists)) {
    if (
      !Array.isArray(value) ||
      !value.every(
        (idx) => typeof idx === "number" && Number.isSafeInteger(idx) && idx >= 0,
      )
    ) {
      return {
        ok: false,
        errorAr: `قائمة تحقق القالب (${key}) تحتوي على قيم غير صالحة.`,
      };
    }
    sanitizedChecklists[key] = Array.from(new Set(value)).sort((a, b) => a - b);
  }

  let sanitizedCareerChecklists: CareerChecklistsMap | undefined;
  if (parsed.careerChecklists !== undefined) {
    if (!isPlainObject(parsed.careerChecklists)) {
      return {
        ok: false,
        errorAr: "حقل قوائم أول 90 يوم (careerChecklists) غير صالح.",
      };
    }
    for (const [key, value] of Object.entries(parsed.careerChecklists)) {
      if (
        !Array.isArray(value) ||
        !value.every(
          (idx) => typeof idx === "number" && Number.isSafeInteger(idx) && idx >= 0,
        )
      ) {
        return {
          ok: false,
          errorAr: `قائمة أول 90 يوم (${key}) تحتوي على قيم غير صالحة.`,
        };
      }
    }
    sanitizedCareerChecklists = sanitizeCareerChecklists(parsed.careerChecklists);
  }

  if (parsed.questionVariants !== undefined && !isQuestionHistory(parsed.questionVariants)) {
    return { ok: false, errorAr: "حقل سجل الأسئلة المتجددة غير صالح." };
  }
  if (parsed.skippedUnlocks !== undefined && !isSkipUnlocks(parsed.skippedUnlocks)) {
    return { ok: false, errorAr: "حقل الدروس المفتوحة باختبار التخطي غير صالح." };
  }
  if (parsed.mistakesLog !== undefined && !isMistakesLog(parsed.mistakesLog)) {
    return { ok: false, errorAr: "حقل سجل الأخطاء الموحّد غير صالح." };
  }

  if (parsed.dailyProgress !== undefined && !isDaily(parsed.dailyProgress)) {
    return { ok: false, errorAr: "حقل الهدف اليومي والسلسلة غير صالح." };
  }

  const payload: EmgBackupPayloadV1 = {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAtIso: parsed.exportedAtIso,
    appState: normalizeAppState(parsed.appState),
    interviewCheckedIds: Array.from(
      new Set(parsed.interviewCheckedIds.filter((id) => id.trim().length > 0)),
    ),
    workplaceChecklists: sanitizedChecklists,
    ...(sanitizedCareerChecklists !== undefined
      ? { careerChecklists: sanitizedCareerChecklists }
      : {}),
    ...(parsed.questionVariants !== undefined
      ? { questionVariants: sanitizeQuestionHistory(parsed.questionVariants) }
      : {}),
    ...(parsed.skippedUnlocks !== undefined ? { skippedUnlocks: sanitizeSkipUnlocks(parsed.skippedUnlocks) } : {}),
    ...(parsed.mistakesLog !== undefined ? { mistakesLog: sanitizeMistakes(parsed.mistakesLog) } : {}),
    ...(parsed.dailyProgress !== undefined ? { dailyProgress: sanitizeDaily(parsed.dailyProgress) } : {}),
  };

  return {
    ok: true,
    payload,
    summary: summarizeBackup(payload),
  };
}

export function restoreBackupPayload(payload: EmgBackupPayloadV1): {
  ok: boolean;
  normalizedState: AppStateV1;
} {
  const normalizedState = normalizeAppState(payload.appState);
  let ok = persistState(normalizedState);

  try {
    window.localStorage.setItem(
      INTERVIEW_STORAGE_KEY,
      JSON.stringify(payload.interviewCheckedIds),
    );
  } catch {
    ok = false;
  }

  try {
    window.localStorage.setItem(
      CHECKLIST_STORAGE_KEY,
      JSON.stringify(payload.workplaceChecklists),
    );
  } catch {
    ok = false;
  }

  // Only overwrite emg_career_checklist_v1 when present in backup (older v1 backups stay compatible)
  if (payload.careerChecklists !== undefined) {
    if (!writeCareerChecklists(payload.careerChecklists)) {
      ok = false;
    }
  }

  // Backups made before question rotation leave the current history untouched.
  if (payload.questionVariants !== undefined && !writeQuestionHistory(payload.questionVariants)) {
    ok = false;
  }
  if (payload.skippedUnlocks !== undefined && !writeSkipUnlocks(payload.skippedUnlocks)) ok = false;
  // Backups made before the mistake log leave the current log untouched.
  if (payload.mistakesLog !== undefined && !writeMistakes(payload.mistakesLog)) ok = false;
  // Backups made before the daily goal existed leave today's progress untouched.
  if (payload.dailyProgress !== undefined && !writeDaily(payload.dailyProgress)) ok = false;

  return { ok, normalizedState };
}

export function clearAllEmgLocalData(): void {
  clearStoredState();
  clearQuestionHistory();
  clearSkipUnlocks();
  clearMistakes();
  clearDaily();
  try {
    window.localStorage.removeItem(INTERVIEW_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors gracefully.
  }
  try {
    window.localStorage.removeItem(CHECKLIST_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors gracefully.
  }
  try {
    window.localStorage.removeItem(CAREER_CHECKLIST_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors gracefully.
  }
}

export function buildShareableProgressSummaryText(
  input: ShareableSummaryInput,
): string {
  const dateIso = input.dateIso ?? todayISODate();
  const displayName = input.learnerName.trim() || "متعلّم EMG";
  const priorityBlock =
    input.priorityTopicsAr.length > 0
      ? input.priorityTopicsAr.map((topic, idx) => `${idx + 1}. ${topic}`).join("\n")
      : "لا توجد موضوعات متعثرة حاليًا — استمر في المراجعة الدورية.";

  return [
    "ملخص تقدّمي في منصة ZeroSum المحاسبية",
    `الاسم: ${displayName}`,
    `التاريخ: ${dateIso}`,
    "",
    `- الدروس المتقنة: ${input.completedLessons} / ${input.totalLessons}`,
    `- المهارات المثبتة بكفاءة: ${input.masteredSkills}`,
    `- مهام محاكي EMG المكتملة: ${input.simulatorCompletedTasks} / ${input.simulatorTotalTasks}`,
    `- أسئلة الإنترفيو المراجَعة: ${input.interviewChecked} / ${input.interviewTotal}`,
    `- بنود قوالب العمل المنجزة: ${input.checklistDone} / ${input.checklistTotal}`,
    "",
    "أولوية المراجعة الآن:",
    priorityBlock,
  ].join("\n");
}
