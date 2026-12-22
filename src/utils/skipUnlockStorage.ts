import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";

export const SKIPPED_UNLOCKS_STORAGE_KEY = "emg_skipped_unlocks_v1";
export interface SkipUnlockRecord { previousLessonId: string; unlockedAtISO: string }
export type SkipUnlocks = Record<string, SkipUnlockRecord>;

let memoryUnlocks: SkipUnlocks = Object.create(null);
let storageUnavailable = false;

function validRecord(targetId: string, value: unknown): value is SkipUnlockRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  const index = ALL_AVAILABLE_LESSONS.findIndex((lesson) => lesson.id === targetId);
  return index > 0 && item.previousLessonId === ALL_AVAILABLE_LESSONS[index - 1].id &&
    typeof item.unlockedAtISO === "string" && item.unlockedAtISO.length <= 40 && Number.isFinite(Date.parse(item.unlockedAtISO));
}

export function isSkipUnlocks(value: unknown): value is SkipUnlocks {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const entries = Object.entries(value);
  return entries.length <= ALL_AVAILABLE_LESSONS.length && entries.every(([key, item]) => validRecord(key, item));
}

export function sanitizeSkipUnlocks(value: unknown): SkipUnlocks {
  const clean: SkipUnlocks = Object.create(null);
  if (!value || typeof value !== "object" || Array.isArray(value)) return clean;
  for (const [key, item] of Object.entries(value)) if (validRecord(key, item)) clean[key] = { previousLessonId: item.previousLessonId, unlockedAtISO: item.unlockedAtISO };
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

export function saveSkipUnlock(targetId: string, previousLessonId: string): { ok: boolean; persisted: boolean } {
  const record = { previousLessonId, unlockedAtISO: new Date().toISOString() };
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