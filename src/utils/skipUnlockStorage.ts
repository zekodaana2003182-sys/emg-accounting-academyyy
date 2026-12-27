import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";

export const SKIPPED_UNLOCKS_STORAGE_KEY = "emg_skipped_unlocks_v1";

/**
 * One record per UNLOCKED lesson (the key is that lesson's id):
 *   { date, score, total, passed: true, testedLessonId }
 * `testedLessonId` is the direct previous lesson whose questions were answered.
 * Records saved by older versions ({ previousLessonId, unlockedAtISO }) are read and normalised.
 */
export interface SkipUnlockRecord {
  date: string;
  testedLessonId: string;
  score?: number;
  total?: number;
  passed?: boolean;
}
export type SkipUnlocks = Record<string, SkipUnlockRecord>;

let memoryUnlocks: SkipUnlocks = Object.create(null);
let storageUnavailable = false;

const testedIdOf = (item: Record<string, unknown>): unknown => item.testedLessonId ?? item.previousLessonId;
const dateOf = (item: Record<string, unknown>): unknown => item.date ?? item.unlockedAtISO;
const smallInt = (value: unknown): boolean =>
  value === undefined || (Number.isSafeInteger(value) && (value as number) >= 0 && (value as number) <= 50);

function validRecord(targetId: string, value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  const index = ALL_AVAILABLE_LESSONS.findIndex((lesson) => lesson.id === targetId);
  const date = dateOf(item);
  return index > 0 && testedIdOf(item) === ALL_AVAILABLE_LESSONS[index - 1].id &&
    typeof date === "string" && date.length <= 40 && Number.isFinite(Date.parse(date)) &&
    smallInt(item.score) && smallInt(item.total) && (item.passed === undefined || typeof item.passed === "boolean");
}

export function isSkipUnlocks(value: unknown): value is SkipUnlocks {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const entries = Object.entries(value);
  return entries.length <= ALL_AVAILABLE_LESSONS.length && entries.every(([key, item]) => validRecord(key, item));
}

export function sanitizeSkipUnlocks(value: unknown): SkipUnlocks {
  const clean: SkipUnlocks = Object.create(null);
  if (!value || typeof value !== "object" || Array.isArray(value)) return clean;
  for (const [key, item] of Object.entries(value)) {
    if (!validRecord(key, item)) continue;
    const record: SkipUnlockRecord = {
      date: dateOf(item) as string,
      testedLessonId: testedIdOf(item) as string,
    };
    if (item.score !== undefined) record.score = item.score as number;
    if (item.total !== undefined) record.total = item.total as number;
    // A record only ever exists after the challenge was passed (older records have no flag).
    record.passed = item.passed === undefined ? true : (item.passed as boolean);
    clean[key] = record;
  }
  return clean;
}

export function readSkipUnlocks(): SkipUnlocks {
  if (storageUnavailable) return sanitizeSkipUnlocks(memoryUnlocks);
  try {
    const raw = window.localStorage.getItem(SKIPPED_UNLOCKS_STORAGE_KEY);
    memoryUnlocks = raw ? sanitizeSkipUnlocks(JSON.parse(raw)) : Object.create(null);
    return memoryUnlocks;
  } catch {
    storageUnavailable = true;
    return sanitizeSkipUnlocks(memoryUnlocks);
  }
}

export function writeSkipUnlocks(value: SkipUnlocks): boolean {
  memoryUnlocks = sanitizeSkipUnlocks(value);
  try {
    window.localStorage.setItem(SKIPPED_UNLOCKS_STORAGE_KEY, JSON.stringify(memoryUnlocks));
    storageUnavailable = false;
    return true;
  } catch {
    storageUnavailable = true;
    return false;
  }
}

export function saveSkipUnlock(
  targetId: string,
  testedLessonId: string,
  result?: { score: number; total: number },
): { ok: boolean; persisted: boolean } {
  const record: SkipUnlockRecord = { date: new Date().toISOString(), testedLessonId, passed: true };
  if (result) { record.score = result.score; record.total = result.total; }
  if (!validRecord(targetId, record)) return { ok: false, persisted: false };
  const next = readSkipUnlocks();
  next[targetId] = record;
  return { ok: true, persisted: writeSkipUnlocks(next) };
}

export function clearSkipUnlocks(): void {
  memoryUnlocks = Object.create(null);
  try {
    window.localStorage.removeItem(SKIPPED_UNLOCKS_STORAGE_KEY);
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
}
