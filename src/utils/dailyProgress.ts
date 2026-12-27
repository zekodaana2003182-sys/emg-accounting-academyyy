/* ==========================================================================
   ZeroSum — daily goal & streak (emg_daily_v1)
   Shape: { days: { "2026-12-26": { minutes, lessons, reviews, exam } }, streak, lastDay }
   • minutes  — real activity minutes (see useActivityMinutes)
   • streak   — consecutive days in which the daily goal was reached
   • lastDay  — the last day the goal was reached ("" when never)
   A full day with no activity at all breaks the chain (streak = 0).
   Independent safe storage with a memory fallback, like the other emg_* keys.
   ========================================================================== */

import { useSyncExternalStore } from "react";
import { addDaysISO } from "../engine/masteryEngine";
import { todayISODate } from "./money";

export const DAILY_STORAGE_KEY = "emg_daily_v1";

export interface DailyDay { minutes: number; lessons: number; reviews: number; exam: number }
export interface DailyData { days: Record<string, DailyDay>; streak: number; lastDay: string }
export type DailyCounter = keyof DailyDay;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_DAYS = 400;
const emptyDay = (): DailyDay => ({ minutes: 0, lessons: 0, reviews: 0, exam: 0 });
const emptyData = (): DailyData => ({ days: Object.create(null), streak: 0, lastDay: "" });
const hasActivity = (day: DailyDay | undefined): boolean =>
  Boolean(day && (day.minutes > 0 || day.lessons > 0 || day.reviews > 0 || day.exam > 0));

const smallInt = (value: unknown): value is number =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= 1_000_000;

export function sanitizeDaily(value: unknown): DailyData {
  const clean = emptyData();
  if (!value || typeof value !== "object" || Array.isArray(value)) return clean;
  const raw = value as Record<string, unknown>;
  if (raw.days && typeof raw.days === "object" && !Array.isArray(raw.days)) {
    const entries = Object.entries(raw.days as Record<string, unknown>)
      .filter(([key]) => DATE_RE.test(key))
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-MAX_DAYS);
    for (const [key, item] of entries) {
      if (!item || typeof item !== "object" || Array.isArray(item)) continue;
      const day = item as Record<string, unknown>;
      clean.days[key] = {
        minutes: smallInt(day.minutes) ? day.minutes : 0,
        lessons: smallInt(day.lessons) ? day.lessons : 0,
        reviews: smallInt(day.reviews) ? day.reviews : 0,
        exam: smallInt(day.exam) ? day.exam : 0,
      };
    }
  }
  clean.streak = smallInt(raw.streak) ? Math.min(raw.streak, 100_000) : 0;
  clean.lastDay = typeof raw.lastDay === "string" && (raw.lastDay === "" || DATE_RE.test(raw.lastDay)) ? raw.lastDay : "";
  return clean;
}

export function isDaily(value: unknown): value is DailyData {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const raw = value as Record<string, unknown>;
  if (!raw.days || typeof raw.days !== "object" || Array.isArray(raw.days)) return false;
  const entries = Object.entries(raw.days as Record<string, unknown>);
  if (entries.length > MAX_DAYS * 2) return false;
  if (!entries.every(([key, item]) => DATE_RE.test(key) && item && typeof item === "object" && !Array.isArray(item) &&
    (["minutes", "lessons", "reviews", "exam"] as const).every((field) => smallInt((item as Record<string, unknown>)[field])))) return false;
  return smallInt(raw.streak) && typeof raw.lastDay === "string" && (raw.lastDay === "" || DATE_RE.test(raw.lastDay));
}

/* ------------------------------ storage + store ------------------------------ */

let memory: DailyData = emptyData();
let loaded = false;
let storageUnavailable = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export function readDaily(): DailyData {
  if (loaded) return memory;
  loaded = true;
  if (!storageUnavailable) {
    try {
      const raw = window.localStorage.getItem(DAILY_STORAGE_KEY);
      memory = raw ? sanitizeDaily(JSON.parse(raw)) : emptyData();
    } catch {
      storageUnavailable = true;
    }
  }
  return memory;
}

export function writeDaily(value: DailyData): boolean {
  memory = sanitizeDaily(value);
  loaded = true;
  let ok = true;
  try {
    window.localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(memory));
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
    ok = false;
  }
  notify();
  return ok;
}

export function clearDaily(): void {
  memory = emptyData();
  loaded = true;
  try {
    window.localStorage.removeItem(DAILY_STORAGE_KEY);
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
  notify();
}

export function subscribeDaily(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

/** Live view of the daily data (re-renders on every change). */
export function useDaily(): DailyData {
  return useSyncExternalStore(subscribeDaily, readDaily, readDaily);
}

/* ------------------------------ streak logic ------------------------------ */

/**
 * Streak as it stands on `today`: it survives only while every day after `lastDay`
 * (up to yesterday) had at least some activity. One empty day breaks it → 0.
 */
export function effectiveStreak(data: DailyData, today = todayISODate()): number {
  if (!data.lastDay || data.streak <= 0) return 0;
  if (data.lastDay >= today) return data.streak;
  let cursor = addDaysISO(data.lastDay, 1);
  for (let guard = 0; cursor < today && guard < 800; guard++) {
    if (!hasActivity(data.days[cursor])) return 0;
    cursor = addDaysISO(cursor, 1);
  }
  return data.streak;
}

function pruned(days: Record<string, DailyDay>): Record<string, DailyDay> {
  const keys = Object.keys(days).sort();
  if (keys.length <= MAX_DAYS) return days;
  const keep: Record<string, DailyDay> = Object.create(null);
  for (const key of keys.slice(-MAX_DAYS)) keep[key] = days[key];
  return keep;
}

/** Writes the zeroed streak when a full empty day has passed (called on app/home load). */
export function normalizeDaily(today = todayISODate()): void {
  const data = readDaily();
  const streak = effectiveStreak(data, today);
  if (streak !== data.streak) writeDaily({ ...data, days: data.days, streak });
}

/**
 * Adds `amount` to one counter of today. When today's minutes first reach `goalMinutes`
 * the streak grows by 1 (or restarts at 1 when the chain was broken).
 */
export function recordDaily(counter: DailyCounter, amount: number, goalMinutes: number, today = todayISODate()): void {
  if (!Number.isFinite(amount) || amount <= 0) return;
  const data = readDaily();
  let streak = effectiveStreak(data, today);
  let lastDay = data.lastDay;
  const days = { ...data.days };
  const day = { ...(days[today] ?? emptyDay()) };
  day[counter] += Math.round(amount);
  days[today] = day;
  if (goalMinutes > 0 && day.minutes >= goalMinutes && lastDay !== today) {
    streak = streak > 0 ? streak + 1 : 1;
    lastDay = today;
  }
  writeDaily({ days: pruned(days), streak, lastDay });
}

/** Today's numbers + the last 7 days (today included). */
export function summarizeDaily(data: DailyData, today = todayISODate()) {
  const day = data.days[today] ?? emptyDay();
  let weekLessons = 0;
  let weekMinutes = 0;
  for (let offset = 0; offset < 7; offset++) {
    const item = data.days[addDaysISO(today, -offset)];
    if (!item) continue;
    weekLessons += item.lessons;
    weekMinutes += item.minutes;
  }
  return { today: day, streak: effectiveStreak(data, today), weekLessons, weekMinutes };
}
