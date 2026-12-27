import { EXAM_LEVELS, type ExamLevel, type ExamResult } from "@/types/exam";

export const EXAM_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function normalizeExamResults(value: unknown): ExamResult[] {
  if (!Array.isArray(value)) return [];
  const results: ExamResult[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Record<string, unknown>;
    if (typeof item.date !== "string" || !Number.isFinite(Date.parse(item.date)) || !Number.isSafeInteger(item.score) || !Number.isSafeInteger(item.total) || (item.total as number) < 1 || (item.score as number) < 0 || (item.score as number) > (item.total as number) || !Number.isSafeInteger(item.durationSec) || (item.durationSec as number) < 0 || !item.byLevel || typeof item.byLevel !== "object") continue;
    const byLevel = {} as ExamResult["byLevel"];
    let valid = true;
    for (const level of EXAM_LEVELS) {
      const row = (item.byLevel as Record<string, { correct?: unknown; total?: unknown }>)[level];
      if (!row || !Number.isSafeInteger(row.correct) || !Number.isSafeInteger(row.total) || (row.correct as number) < 0 || (row.total as number) < 0 || (row.correct as number) > (row.total as number)) { valid = false; break; }
      byLevel[level] = { correct: row.correct as number, total: row.total as number };
    }
    if (!valid || EXAM_LEVELS.reduce((sum, level) => sum + byLevel[level].correct, 0) !== item.score || EXAM_LEVELS.reduce((sum, level) => sum + byLevel[level].total, 0) !== item.total) continue;
    const percent = (item.score as number) / (item.total as number) * 100;
    results.push({ date: item.date, score: item.score as number, total: item.total as number, percent, passed: percent >= 70, durationSec: item.durationSec as number, byLevel });
  }
  return results;
}

export function latestExamResult(results: ExamResult[] | undefined): ExamResult | undefined {
  return results?.reduce<ExamResult | undefined>((latest, result) => !latest || Date.parse(result.date) >= Date.parse(latest.date) ? result : latest, undefined);
}

export function examCooldownRemaining(results: ExamResult[] | undefined, now = Date.now()): number {
  const latest = latestExamResult(results);
  return latest ? Math.max(0, Date.parse(latest.date) + EXAM_COOLDOWN_MS - now) : 0;
}

export function examDateLabel(date: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(date));
}

export function examResultText(result: ExamResult): string {
  return `ZeroSum — امتحان شامل: ${result.score}/${result.total} (${Math.round(result.percent)}%) — ${result.passed ? "ناجح" : "راسب"} — ${examDateLabel(result.date)}`;
}

export function weakestExamLevels(result: ExamResult): ExamLevel[] {
  return [...EXAM_LEVELS].filter(level => result.byLevel[level].total > 0).sort((a, b) => result.byLevel[a].correct / result.byLevel[a].total - result.byLevel[b].correct / result.byLevel[b].total || a.localeCompare(b)).slice(0, 3);
}