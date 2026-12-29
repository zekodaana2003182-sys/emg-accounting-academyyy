/* ==========================================================================
   ZeroSum — Unified Mistake Log (emg_mistakes_log_v1)
   - Independent safe storage key wrapped in try/catch with memory fallback.
   - Dedup by dedupKey: repeating the same mistake bumps count, refreshes
     lastWrongAt, and flips resolved back to false.
   - Integrated into backupService export/import without breaking older
     backups that do not contain this key.
   ========================================================================== */

export const MISTAKES_LOG_STORAGE_KEY = "emg_mistakes_log_v1";

export type MistakeSource = "millionaire" | "trap" | "review";
export type MistakeCategory = "term" | "excel" | "entry" | "balance";

export interface MistakeLogEntry {
  id: string;
  dedupKey: string;
  source: MistakeSource;
  category: MistakeCategory;
  titleAr: string;
  wrongChoiceText: string;
  correctAnswerText: string;
  explanationAr: string;
  lessonId?: string;
  excelFunctionId?: string;
  termId?: string;
  count: number;
  lastWrongAt: string;
  resolved: boolean;
}

export interface LogMistakeInput {
  dedupKey: string;
  source: MistakeSource;
  category: MistakeCategory;
  titleAr: string;
  wrongChoiceText: string;
  correctAnswerText: string;
  explanationAr: string;
  lessonId?: string;
  excelFunctionId?: string;
  termId?: string;
}

const MAX_ENTRIES = 200;
const SOURCES: MistakeSource[] = ["millionaire", "trap", "review"];
const CATEGORIES: MistakeCategory[] = ["term", "excel", "entry", "balance"];

let memoryEntries: MistakeLogEntry[] = [];
let storageUnavailable = false;

function stableId(dedupKey: string): string {
  let hash = 0;
  for (let i = 0; i < dedupKey.length; i++) {
    hash = (hash * 31 + dedupKey.charCodeAt(i)) >>> 0;
  }
  return `mk_${hash.toString(36)}_${dedupKey.length}`;
}

function cleanText(value: unknown, max = 500): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function cleanOptional(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 120
    ? value
    : undefined;
}

export function sanitizeMistakes(value: unknown): MistakeLogEntry[] {
  if (!Array.isArray(value)) return [];
  const byDedup = new Map<string, MistakeLogEntry>();
  for (const raw of value.slice(0, MAX_ENTRIES * 2)) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
    const item = raw as Record<string, unknown>;
    const dedupKey = cleanText(item.dedupKey, 200);
    if (!dedupKey) continue;
    if (!SOURCES.includes(item.source as MistakeSource)) continue;
    if (!CATEGORIES.includes(item.category as MistakeCategory)) continue;
    const lastWrongAt = cleanText(item.lastWrongAt, 40);
    if (!lastWrongAt || !Number.isFinite(Date.parse(lastWrongAt))) continue;
    const entry: MistakeLogEntry = {
      id: cleanText(item.id, 120) || stableId(dedupKey),
      dedupKey,
      source: item.source as MistakeSource,
      category: item.category as MistakeCategory,
      titleAr: cleanText(item.titleAr, 200),
      wrongChoiceText: cleanText(item.wrongChoiceText),
      correctAnswerText: cleanText(item.correctAnswerText),
      explanationAr: cleanText(item.explanationAr, 1000),
      lessonId: cleanOptional(item.lessonId),
      excelFunctionId: cleanOptional(item.excelFunctionId),
      termId: cleanOptional(item.termId),
      count:
        typeof item.count === "number" && Number.isSafeInteger(item.count) && item.count > 0
          ? Math.min(item.count, 100000)
          : 1,
      lastWrongAt,
      resolved: item.resolved === true,
    };
    const existing = byDedup.get(dedupKey);
    if (existing) {
      existing.count += entry.count;
      if (entry.lastWrongAt > existing.lastWrongAt) {
        existing.lastWrongAt = entry.lastWrongAt;
        existing.resolved = entry.resolved;
        existing.wrongChoiceText = entry.wrongChoiceText;
        existing.correctAnswerText = entry.correctAnswerText;
        existing.explanationAr = entry.explanationAr;
        existing.titleAr = entry.titleAr;
      }
    } else {
      byDedup.set(dedupKey, entry);
    }
  }
  return Array.from(byDedup.values())
    .sort((a, b) => b.lastWrongAt.localeCompare(a.lastWrongAt))
    .slice(0, MAX_ENTRIES);
}

export function isMistakesLog(value: unknown): value is MistakeLogEntry[] {
  if (!Array.isArray(value) || value.length > MAX_ENTRIES) return false;
  return value.every((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return false;
    const entry = item as Record<string, unknown>;
    return (
      typeof entry.dedupKey === "string" &&
      entry.dedupKey.length > 0 &&
      SOURCES.includes(entry.source as MistakeSource) &&
      CATEGORIES.includes(entry.category as MistakeCategory) &&
      typeof entry.titleAr === "string" &&
      typeof entry.wrongChoiceText === "string" &&
      typeof entry.correctAnswerText === "string" &&
      typeof entry.explanationAr === "string" &&
      typeof entry.count === "number" &&
      Number.isSafeInteger(entry.count) &&
      (entry.count as number) > 0 &&
      typeof entry.lastWrongAt === "string" &&
      Number.isFinite(Date.parse(entry.lastWrongAt)) &&
      typeof entry.resolved === "boolean"
    );
  });
}

export function getMistakes(): MistakeLogEntry[] {
  if (storageUnavailable) return sanitizeMistakes(memoryEntries);
  try {
    const raw = window.localStorage.getItem(MISTAKES_LOG_STORAGE_KEY);
    memoryEntries = raw ? sanitizeMistakes(JSON.parse(raw)) : [];
    return memoryEntries;
  } catch {
    storageUnavailable = true;
    return sanitizeMistakes(memoryEntries);
  }
}

export function writeMistakes(entries: MistakeLogEntry[]): boolean {
  memoryEntries = sanitizeMistakes(entries);
  try {
    window.localStorage.setItem(MISTAKES_LOG_STORAGE_KEY, JSON.stringify(memoryEntries));
    storageUnavailable = false;
    return true;
  } catch {
    storageUnavailable = true;
    return false;
  }
}

export function logMistake(input: LogMistakeInput): MistakeLogEntry {
  const entries = getMistakes();
  const now = new Date().toISOString();
  const existingIndex = entries.findIndex((entry) => entry.dedupKey === input.dedupKey);
  if (existingIndex >= 0) {
    const existing = entries[existingIndex];
    const updated: MistakeLogEntry = {
      ...existing,
      source: input.source,
      category: input.category,
      titleAr: input.titleAr,
      wrongChoiceText: input.wrongChoiceText,
      correctAnswerText: input.correctAnswerText,
      explanationAr: input.explanationAr,
      lessonId: input.lessonId ?? existing.lessonId,
      excelFunctionId: input.excelFunctionId ?? existing.excelFunctionId,
      termId: input.termId ?? existing.termId,
      count: existing.count + 1,
      lastWrongAt: now,
      resolved: false,
    };
    entries[existingIndex] = updated;
    writeMistakes(entries);
    return updated;
  }
  const entry: MistakeLogEntry = {
    id: stableId(input.dedupKey),
    dedupKey: input.dedupKey,
    source: input.source,
    category: input.category,
    titleAr: input.titleAr,
    wrongChoiceText: input.wrongChoiceText,
    correctAnswerText: input.correctAnswerText,
    explanationAr: input.explanationAr,
    lessonId: input.lessonId,
    excelFunctionId: input.excelFunctionId,
    termId: input.termId,
    count: 1,
    lastWrongAt: now,
    resolved: false,
  };
  writeMistakes([entry, ...entries]);
  return entry;
}

/** «تراجع / أعد للمراجعة»: puts a resolved mistake back in the review list. */
export function markMistakeUnresolved(id: string): boolean {
  const entries = getMistakes();
  const index = entries.findIndex((entry) => entry.id === id);
  if (index < 0) return false;
  entries[index] = { ...entries[index], resolved: false };
  return writeMistakes(entries);
}

export function markMistakeResolved(id: string): boolean {
  const entries = getMistakes();
  const index = entries.findIndex((entry) => entry.id === id);
  if (index < 0) return false;
  entries[index] = { ...entries[index], resolved: true };
  return writeMistakes(entries);
}

export function getUnresolvedMistakesForTarget(target: {
  lessonId?: string;
  excelFunctionId?: string;
  termId?: string;
}): MistakeLogEntry[] {
  return getMistakes().filter((entry) => {
    if (entry.resolved) return false;
    // Only a REAL logged mistake (with the learner's wrong choice or the correct answer) can trigger a reminder.
    if (!(entry.count >= 1) || (!entry.wrongChoiceText?.trim() && !entry.correctAnswerText?.trim())) return false;
    if (target.lessonId && entry.lessonId === target.lessonId) return true;
    if (target.excelFunctionId && entry.excelFunctionId === target.excelFunctionId) return true;
    if (target.termId && entry.termId === target.termId) return true;
    return false;
  });
}

export function clearMistakes(): void {
  memoryEntries = [];
  try {
    window.localStorage.removeItem(MISTAKES_LOG_STORAGE_KEY);
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
}
