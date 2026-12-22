import type { LessonDefinition, LessonOption, SoloTask } from "@/types/lesson";
import type { JournalAnswerLine, PickedQuestion, QuestionBank, QuestionHistory, QuestionVariant } from "@/utils/questionBankTypes";
import { QUESTION_BANK_L0L1 } from "@/data/questionBankL0L1";
import { QUESTION_BANK_L2L3 } from "@/data/questionBankL2L3";

export const QUESTION_VARIANTS_STORAGE_KEY = "emg_question_variants_v1";

export const QUESTION_BANK: QuestionBank = { ...QUESTION_BANK_L0L1, ...QUESTION_BANK_L2L3 };
let memoryHistory: QuestionHistory = Object.create(null);
let storageUnavailable = false;

export function legacyQuestion(task: SoloTask): QuestionVariant {
  return { ...task, id: "0", type: "mcq", options: [...task.options] };
}

export function getQuestionVariants(lesson: LessonDefinition, slot: number): QuestionVariant[] {
  const task = lesson.soloTasks[slot];
  if (!task) return [];
  const authored = QUESTION_BANK[lesson.id]?.[task.contextId] ?? [];
  const variants = [legacyQuestion(task), ...authored];
  const ids = new Set<string>();
  return variants.filter((variant) => {
    if (!variant.id || ids.has(variant.id)) return false;
    ids.add(variant.id);
    return true;
  });
}

export function sanitizeQuestionHistory(value: unknown): QuestionHistory {
  const clean: QuestionHistory = Object.create(null);
  if (!value || typeof value !== "object" || Array.isArray(value)) return clean;
  for (const [key, entry] of Object.entries(value).slice(0, 500)) {
    if (!/^[a-zA-Z0-9_.:-]{1,250}$/.test(key) || !entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const item = entry as Record<string, unknown>;
    if (!Array.isArray(item.seen) || typeof item.lastId !== "string" || !Number.isSafeInteger(item.attempts) || (item.attempts as number) < 0) continue;
    clean[key] = {
      seen: [...new Set(item.seen.filter((id): id is string => typeof id === "string" && id.length <= 120))].slice(-100),
      lastId: item.lastId.slice(0, 120),
      attempts: Math.min(item.attempts as number, 1000000),
    };
  }
  return clean;
}

export function isQuestionHistory(value: unknown): value is QuestionHistory {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const entries = Object.entries(value);
  if (entries.length > 500) return false;
  return entries.every(([key, entry]) => {
    if (!/^[a-zA-Z0-9_.:-]{1,250}$/.test(key) || !entry || typeof entry !== "object" || Array.isArray(entry)) return false;
    const item = entry as Record<string, unknown>;
    return Array.isArray(item.seen) && item.seen.length <= 100 && item.seen.every((id) => typeof id === "string" && id.length <= 120) &&
      typeof item.lastId === "string" && item.lastId.length <= 120 && Number.isSafeInteger(item.attempts) && (item.attempts as number) >= 0;
  });
}

export function readQuestionHistory(): QuestionHistory {
  if (storageUnavailable) return sanitizeQuestionHistory(memoryHistory);
  try {
    const raw = window.localStorage.getItem(QUESTION_VARIANTS_STORAGE_KEY);
    memoryHistory = raw ? sanitizeQuestionHistory(JSON.parse(raw)) : Object.create(null);
    return memoryHistory;
  } catch {
    storageUnavailable = true;
    return sanitizeQuestionHistory(memoryHistory);
  }
}

export function writeQuestionHistory(history: QuestionHistory): boolean {
  memoryHistory = sanitizeQuestionHistory(history);
  try {
    window.localStorage.setItem(QUESTION_VARIANTS_STORAGE_KEY, JSON.stringify(memoryHistory));
    storageUnavailable = false;
    return true;
  } catch {
    storageUnavailable = true;
    return false;
  }
}

export function clearQuestionHistory(): void {
  memoryHistory = Object.create(null);
  try {
    window.localStorage.removeItem(QUESTION_VARIANTS_STORAGE_KEY);
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function pickQuestion(lesson: LessonDefinition, slot: number): PickedQuestion {
  const task = lesson.soloTasks[slot];
  const variants = getQuestionVariants(lesson, slot);
  if (!task || !variants.length) throw new Error("Question slot is unavailable");
  const key = `${lesson.id}:${task.contextId}`;
  const history = readQuestionHistory();
  const previous = history[key];
  const seen = new Set(previous?.seen ?? []);
  let candidates = variants.filter((variant) => !seen.has(variant.id) && variant.id !== previous?.lastId);
  if (!candidates.length) candidates = variants.filter((variant) => variant.id !== previous?.lastId);
  if (!candidates.length) candidates = variants;
  const selected = !previous ? variants[0] : candidates[Math.floor(Math.random() * candidates.length)];
  const cycleSeen = variants.every((variant) => seen.has(variant.id)) ? [] : [...seen];
  const attempt = (previous?.attempts ?? 0) + 1;
  history[key] = { seen: [...cycleSeen, selected.id], lastId: selected.id, attempts: attempt };
  writeQuestionHistory(history);
  return {
    question: selected.type === "mcq" ? { ...selected, options: shuffle(selected.options) } : selected,
    attempt,
    hasAlternative: variants.length > 1,
  };
}

export function checkMcqAnswer(question: QuestionVariant, optionId: string): boolean {
  return question.type === "mcq" && question.options.some((option: LessonOption) => option.id === optionId && option.isCorrect);
}

export function checkNumericAnswer(question: QuestionVariant, value: string): boolean {
  if (question.type !== "numeric" || !value.trim()) return false;
  const parsed = Number(value.trim().replace(/,/g, ""));
  return Number.isFinite(parsed) && Math.abs(parsed - question.correctValue) <= (question.tolerance ?? 0.000001);
}

export function checkJournalAnswer(question: QuestionVariant, lines: JournalAnswerLine[]): boolean {
  if (question.type !== "journal" || !lines.length || lines.some((line) => !line.account.trim() || (line.side !== "debit" && line.side !== "credit") || !Number.isFinite(line.amount) || line.amount <= 0)) return false;
  const canonical = (items: JournalAnswerLine[]) => items.map((line) => `${line.account.trim().toLowerCase()}|${line.side}|${Math.round(line.amount * 100)}`).sort();
  const actual = canonical(lines);
  const expected = canonical(question.correctLines);
  return actual.length === expected.length && actual.every((line, index) => line === expected[index]);
}