import { isAppStateV1, migrateLegacyLanguageMode, normalizeAppState } from "@/services/dataRepository";
import type { AppStateV1, SkillProgress } from "@/types/domain";

/* ==========================================================================
   ZeroSum — pure progress merge (guest progress + cloud progress).
   Used when a learner signs in on a device that already has local progress
   while the cloud `progress` row also has data. Nothing is ever dropped:
   collections are UNIONED (by id / dedupKey / date) and, for the same item,
   the most recent version wins. Settings follow the most recently saved side.
   The merged academy state is re-validated with the existing schema guard.
   ========================================================================== */

export type ProgressData = Record<string, unknown>;

export const ACADEMY_KEY = "emg_academy_v1";

const isObj = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const ts = (value: unknown): number => (typeof value === "string" ? Date.parse(value) || 0 : 0);
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []);
const unionStrings = (a: unknown, b: unknown): string[] => [...new Set([...strings(a), ...strings(b)])];

/** Union of two arrays by key; for the same key the item with the later timestamp wins. */
function unionBy<T>(a: T[] | undefined, b: T[] | undefined, keyOf: (item: T) => string, timeOf: (item: T) => number): T[] {
  const map = new Map<string, T>();
  for (const item of [...(a ?? []), ...(b ?? [])]) {
    const key = keyOf(item);
    const existing = map.get(key);
    if (!existing || timeOf(item) > timeOf(existing)) map.set(key, item);
  }
  return [...map.values()];
}

const RANK: Record<string, number> = { not_started: 0, learning: 1, practicing: 2, needs_revision: 2, demonstrated_competence: 3 };

function mergeSkill(x: SkillProgress, y: SkillProgress): SkillProgress {
  const recent = ts(x.lastPracticedAt) >= ts(y.lastPracticedAt) ? x : y;
  const attempts = unionBy(x.attempts, y.attempts, (attempt) => attempt.id, (attempt) => ts(attempt.timestamp)).sort(
    (p, q) => ts(p.timestamp) - ts(q.timestamp),
  );
  // Mastery proven on any device is never taken back.
  const status = (RANK[x.status] ?? 0) === 3 || (RANK[y.status] ?? 0) === 3 ? "demonstrated_competence" : recent.status;
  return { ...recent, attempts, demonstratedContextIds: unionStrings(x.demonstratedContextIds, y.demonstratedContextIds), status };
}

const completedSimTasks = (state: AppStateV1): number =>
  Object.values(state.simulatorState?.taskProgress ?? {}).filter((task) => task.completed).length;

/** Academy state merge (emg_academy_v1). Returns undefined only when both sides are invalid. */
export function mergeAcademyStates(localRaw: unknown, cloudRaw: unknown): AppStateV1 | undefined {
  const a = migrateLegacyLanguageMode(localRaw);
  const b = migrateLegacyLanguageMode(cloudRaw);
  const local = isAppStateV1(a) ? normalizeAppState(a) : undefined;
  const cloud = isAppStateV1(b) ? normalizeAppState(b) : undefined;
  if (!local || !cloud) return local ?? cloud;
  const [newer, older] = ts(local.savedAtISO) >= ts(cloud.savedAtISO) ? [local, cloud] : [cloud, local];

  const skillProgress: Record<string, SkillProgress> = { ...older.skillProgress };
  for (const [id, skill] of Object.entries(newer.skillProgress)) {
    skillProgress[id] = skillProgress[id] ? mergeSkill(skillProgress[id], skill) : skill;
  }
  const examResults = unionBy(older.examResults, newer.examResults, (result) => result.date, () => 0).sort((p, q) => ts(p.date) - ts(q.date));
  const latestExam = (state: AppStateV1) => Math.max(0, ...(state.examResults ?? []).map((result) => ts(result.date)));
  const simulatorOwner =
    completedSimTasks(local) === completedSimTasks(cloud) ? newer : completedSimTasks(local) > completedSimTasks(cloud) ? local : cloud;

  const merged: AppStateV1 = {
    ...older,
    ...newer,
    onboardingCompleted: local.onboardingCompleted || cloud.onboardingCompleted,
    previewLessonCompleted: local.previewLessonCompleted || cloud.previewLessonCompleted,
    learnerName: newer.learnerName.trim() ? newer.learnerName : older.learnerName,
    targetRoleId: newer.targetRoleId ?? older.targetRoleId,
    completedLessonIds: unionStrings(older.completedLessonIds, newer.completedLessonIds),
    skillProgress,
    reviewQueueIds: unionStrings(older.reviewQueueIds, newer.reviewQueueIds),
    firstMonthCheckedIds: unionStrings(older.firstMonthCheckedIds, newer.firstMonthCheckedIds),
    journalEntries: unionBy(older.journalEntries, newer.journalEntries, (entry) => entry.id, (entry) => ts(entry.updatedAt)),
    closedPeriods: unionStrings(older.closedPeriods, newer.closedPeriods).sort(),
    nextEntrySeq: Math.max(local.nextEntrySeq ?? 1, cloud.nextEntrySeq ?? 1),
    examResults,
    examLastQuestionIds: latestExam(local) >= latestExam(cloud) ? local.examLastQuestionIds : cloud.examLastQuestionIds,
    experienceLog: unionBy(older.experienceLog, newer.experienceLog, (item) => item.id, (item) => ts(item.createdAt)),
    auditLog: unionBy(older.auditLog, newer.auditLog, (item) => item.id, (item) => ts(item.timestamp))
      .sort((p, q) => ts(p.timestamp) - ts(q.timestamp))
      .slice(-1000),
    customAccounts: unionBy(older.customAccounts, newer.customAccounts, (account) => account.code, () => 0),
    baselineActiveOverrides: { ...older.baselineActiveOverrides, ...newer.baselineActiveOverrides },
    // Two different simulator ledgers cannot be merged safely: keep the furthest run.
    simulatorState: simulatorOwner.simulatorState,
    savedAtISO: new Date().toISOString(),
  };
  return isAppStateV1(merged) ? normalizeAppState(merged) : newer;
}

/* ---------------- other progress keys ---------------- */

function mergeNumberLists(a: unknown, b: unknown): Record<string, number[]> {
  const out: Record<string, number[]> = {};
  for (const source of [a, b]) {
    if (!isObj(source)) continue;
    for (const [key, list] of Object.entries(source)) {
      if (!Array.isArray(list)) continue;
      out[key] = [...new Set([...(out[key] ?? []), ...list.filter((value): value is number => typeof value === "number")])].sort((p, q) => p - q);
    }
  }
  return out;
}

function mergeQuestionHistory(a: unknown, b: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = isObj(a) ? { ...a } : {};
  if (!isObj(b)) return out;
  for (const [slot, item] of Object.entries(b)) {
    const mine = out[slot];
    if (!isObj(mine) || !isObj(item)) { out[slot] = mine ?? item; continue; }
    const attemptsA = typeof mine.attempts === "number" ? mine.attempts : 0;
    const attemptsB = typeof item.attempts === "number" ? item.attempts : 0;
    out[slot] = { ...(attemptsA >= attemptsB ? mine : item), seen: unionStrings(mine.seen, item.seen), attempts: Math.max(attemptsA, attemptsB) };
  }
  return out;
}

function mergeByLatestDate(a: unknown, b: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = isObj(a) ? { ...a } : {};
  if (!isObj(b)) return out;
  for (const [key, record] of Object.entries(b)) {
    const mine = out[key];
    out[key] = !isObj(mine) ? record : isObj(record) && ts(record.date) > ts(mine.date) ? record : mine;
  }
  return out;
}

function mergeMistakes(a: unknown, b: unknown): unknown[] {
  const list = (value: unknown) => (Array.isArray(value) ? value.filter(isObj) : []);
  const map = new Map<string, Record<string, unknown>>();
  for (const entry of [...list(a), ...list(b)]) {
    const key = String(entry.dedupKey ?? entry.id);
    const mine = map.get(key);
    if (!mine) { map.set(key, entry); continue; }
    const later = ts(entry.lastWrongAt) > ts(mine.lastWrongAt) ? entry : mine;
    const tie = ts(entry.lastWrongAt) === ts(mine.lastWrongAt);
    map.set(key, {
      ...later,
      count: Math.max(Number(mine.count) || 1, Number(entry.count) || 1),
      resolved: tie ? Boolean(mine.resolved) || Boolean(entry.resolved) : Boolean(later.resolved),
    });
  }
  return [...map.values()];
}

function mergeDaily(a: unknown, b: unknown): unknown {
  if (!isObj(a)) return b;
  if (!isObj(b)) return a;
  const days: Record<string, Record<string, number>> = {};
  for (const source of [a.days, b.days]) {
    if (!isObj(source)) continue;
    for (const [day, counters] of Object.entries(source)) {
      if (!isObj(counters)) continue;
      const mine = days[day] ?? {};
      for (const [counter, value] of Object.entries(counters)) mine[counter] = Math.max(mine[counter] ?? 0, Number(value) || 0);
      days[day] = mine;
    }
  }
  const lastDay = [String(a.lastDay ?? ""), String(b.lastDay ?? "")].sort().pop() ?? "";
  return { days, streak: Math.max(Number(a.streak) || 0, Number(b.streak) || 0), lastDay };
}

function mergeNotes(a: unknown, b: unknown): string {
  const x = typeof a === "string" ? a.trim() : "";
  const y = typeof b === "string" ? b.trim() : "";
  if (!x || x === y || x.includes(y)) return x || y;
  if (!y || y.includes(x)) return y || x;
  return `${x}\n\n${y}`;
}

const KEY_MERGERS: Record<string, (local: unknown, cloud: unknown) => unknown> = {
  emg_interview_checked_v1: unionStrings,
  emg_workplace_checklists_v1: mergeNumberLists,
  emg_career_checklist_v1: mergeNumberLists,
  emg_question_variants_v1: mergeQuestionHistory,
  emg_skipped_unlocks_v1: mergeByLatestDate,
  emg_mistakes_log_v1: mergeMistakes,
  emg_daily_v1: mergeDaily,
  // Attempt statistics cannot be summed without double counting → keep the richer side.
  emg_interview_attempts_v1: (a, b) => (isObj(a) && isObj(b) ? ((Number(a.count) || 0) >= (Number(b.count) || 0) ? a : b) : a ?? b),
  emg_first30_notes_v1: mergeNotes,
};

/** Merges every progress key present on either side. Missing / null values never erase the other side. */
export function mergeProgressData(local: ProgressData, cloud: ProgressData): ProgressData {
  const out: ProgressData = {};
  for (const key of new Set([...Object.keys(local), ...Object.keys(cloud)])) {
    const a = local[key];
    const b = cloud[key];
    if (a === null || a === undefined) { out[key] = b ?? null; continue; }
    if (b === null || b === undefined) { out[key] = a; continue; }
    if (key === ACADEMY_KEY) out[key] = mergeAcademyStates(a, b) ?? a;
    else out[key] = KEY_MERGERS[key] ? KEY_MERGERS[key](a, b) : a;
  }
  return out;
}

/* ---------------- helpers for the conflict dialog ---------------- */

export interface ProgressSummary {
  lessons: number;
  skills: number;
  entries: number;
  simulatorTasks: number;
  mistakes: number;
  savedAtISO?: string;
}

export function summarizeProgress(data: ProgressData): ProgressSummary {
  const academy = isAppStateV1(data[ACADEMY_KEY]) ? (data[ACADEMY_KEY] as AppStateV1) : undefined;
  return {
    lessons: academy?.completedLessonIds?.length ?? 0,
    skills: Object.values(academy?.skillProgress ?? {}).filter((skill) => skill.status === "demonstrated_competence").length,
    entries: academy?.journalEntries?.length ?? 0,
    simulatorTasks: academy ? completedSimTasks(academy) : 0,
    mistakes: Array.isArray(data.emg_mistakes_log_v1) ? data.emg_mistakes_log_v1.length : 0,
    savedAtISO: academy?.savedAtISO,
  };
}

/** True when a side holds real learner progress (not just a fresh default state). */
export function hasMeaningfulProgress(data: ProgressData): boolean {
  const academy = isAppStateV1(data[ACADEMY_KEY]) ? (data[ACADEMY_KEY] as AppStateV1) : undefined;
  if (
    academy &&
    (academy.onboardingCompleted ||
      (academy.completedLessonIds?.length ?? 0) > 0 ||
      Object.keys(academy.skillProgress ?? {}).length > 0 ||
      (academy.journalEntries?.length ?? 0) > 0 ||
      (academy.examResults?.length ?? 0) > 0 ||
      academy.experienceLog.length > 0 ||
      academy.simulatorState?.started)
  ) return true;
  return Object.entries(data).some(([key, value]) => {
    if (key === ACADEMY_KEY || value === null || value === undefined) return false;
    if (typeof value === "string") return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return isObj(value) && Object.keys(value).length > 0;
  });
}

const stable = (value: unknown): string =>
  JSON.stringify(value, (_key, item) =>
    isObj(item) ? Object.fromEntries(Object.entries(item).sort(([p], [q]) => p.localeCompare(q))) : item,
  );

/** Same progress on both sides (key order ignored) → no dialog needed. */
export function isSameProgress(a: ProgressData, b: ProgressData, keys: readonly string[]): boolean {
  return keys.every((key) => {
    const x = a[key] ?? null;
    const y = b[key] ?? null;
    if (key === ACADEMY_KEY && isObj(x) && isObj(y)) {
      const { savedAtISO: _x, ...restX } = x;
      const { savedAtISO: _y, ...restY } = y;
      void _x; void _y;
      return stable(restX) === stable(restY);
    }
    return stable(x) === stable(y);
  });
}
