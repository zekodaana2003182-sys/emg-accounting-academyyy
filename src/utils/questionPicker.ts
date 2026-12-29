import type { LessonDefinition, LessonOption, SoloTask } from "@/types/lesson";
import type { JournalAnswerLine, PickedQuestion, QuestionBank, QuestionHistory, QuestionVariant } from "@/utils/questionBankTypes";
import { QUESTION_BANK_L0L1 } from "@/data/questionBankL0L1";
import { QUESTION_BANK_L2L3 } from "@/data/questionBankL2L3";
import { normalizeDigits } from "@/utils/money";

export const QUESTION_VARIANTS_STORAGE_KEY = "emg_question_variants_v1";

export const QUESTION_BANK: QuestionBank = { ...QUESTION_BANK_L0L1, ...QUESTION_BANK_L2L3 };
let memoryHistory: QuestionHistory = Object.create(null);
let storageUnavailable = false;

export function legacyQuestion(task: SoloTask): QuestionVariant {
  if (task.type === "entry" && task.correctLines) {
    return { ...task, id: "0", type: "journal", practiceType: "entry", correctLines: task.correctLines };
  }
  if (task.type === "numeric" && task.correctValue !== undefined) {
    return { ...task, id: "0", type: "numeric", practiceType: "numeric", correctValue: task.correctValue, tolerance: task.tolerance ?? 0.01 };
  }
  if (task.type === "scenario") {
    return { ...task, id: "0", type: "mcq", practiceType: "scenario", options: [...task.options] };
  }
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
  // Showing a question is not an attempt: the stored counter only grows in recordQuestionAttempt().
  const attempt = (previous?.attempts ?? 0) + 1;
  history[key] = { seen: [...cycleSeen, selected.id], lastId: selected.id, attempts: previous?.attempts ?? 0 };
  writeQuestionHistory(history);
  return {
    question: selected.type === "mcq" ? { ...selected, options: shuffle(selected.options) } : selected,
    attempt,
    hasAlternative: variants.length > 1,
  };
}

/** Counts ONE submitted answer for a question slot. */
export function recordQuestionAttempt(lessonId: string, contextId: string | undefined): number {
  if (!contextId) return 0;
  const key = `${lessonId}:${contextId}`;
  const history = readQuestionHistory();
  const previous = history[key];
  const attempts = Math.min((previous?.attempts ?? 0) + 1, 1000000);
  history[key] = { seen: previous?.seen ?? [], lastId: previous?.lastId ?? "", attempts };
  writeQuestionHistory(history);
  return attempts;
}

export function checkMcqAnswer(question: QuestionVariant, optionId: string): boolean {
  return question.type === "mcq" && question.options.some((option: LessonOption) => option.id === optionId && option.isCorrect);
}

export function checkNumericAnswer(question: QuestionVariant, value: string): boolean {
  if (question.type !== "numeric" || !value.trim()) return false;
  const parsed = Number(normalizeDigits(value).trim().replace(/,/g, ""));
  return Number.isFinite(parsed) && Math.abs(parsed - question.correctValue) <= (question.tolerance ?? 0.000001) + 1e-9;
}

export function checkJournalAnswer(question: QuestionVariant, lines: JournalAnswerLine[]): boolean {
  if (question.type !== "journal" || !lines.length || lines.some((line) => !line.account.trim() || (line.side !== "debit" && line.side !== "credit") || !Number.isFinite(line.amount) || line.amount <= 0)) return false;
  const canonical = (items: JournalAnswerLine[]) => items.map((line) => `${line.account.trim().toLowerCase()}|${line.side}|${Math.round(line.amount * 100)}`).sort();
  const actual = canonical(lines);
  const expected = canonical(question.correctLines);
  return actual.length === expected.length && actual.every((line, index) => line === expected[index]);
}

/** The lesson's guided example as a regular MCQ, so it can serve as one more real question. */
function fadedExampleAsQuestion(lesson: LessonDefinition): QuestionVariant | null {
  const faded = lesson.fadedExample;
  if (!faded || faded.options.length < 2 || faded.options.filter((option) => option.isCorrect).length !== 1) return null;
  return {
    id: `faded:${lesson.id}`,
    type: "mcq",
    titleAr: faded.missingLabelAr || lesson.titleAr,
    scenarioAr: [faded.promptAr, ...faded.givenSummaryLines].join("\n"),
    hintAr: "",
    verificationLines: [faded.solutionExplain.calm_lecturer],
    praise: faded.solutionExplain,
    options: [...faded.options],
  };
}

/** The unlock challenge asks at most this many questions. */
export const SKIP_CHALLENGE_MAX_QUESTIONS = 5;

/** Pass mark = 80% of the questions actually asked, rounded up (5 → 4, 4 → 4, 3 → 3, 2 → 2, 1 → 1). */
export function skipPassScore(total: number): number {
  return total <= 0 ? 0 : Math.ceil(total * 0.8);
}

/** "سؤال واحد" / "سؤالان" / "3 أسئلة" … / "11 سؤالًا". */
export function questionsCountAr(count: number): string {
  if (count === 1) return "سؤال واحد";
  if (count === 2) return "سؤالان";
  if (count >= 3 && count <= 10) return `${count} أسئلة`;
  return `${count} سؤالًا`;
}

/** How many questions the unlock challenge on `lesson` will really ask (0 → nothing to ask yet). */
export function countSkipChallengeQuestions(lesson: LessonDefinition, max = SKIP_CHALLENGE_MAX_QUESTIONS): number {
  let available = lesson.soloTasks.reduce((sum, _task, slot) => sum + getQuestionVariants(lesson, slot).length, 0);
  if (available < max && fadedExampleAsQuestion(lesson)) available += 1;
  return Math.min(available, max);
}

/**
 * Questions for the "unlock a lesson" challenge, taken from the lesson BEFORE the locked one:
 * the independent (solo) contexts first — every authored variant, round-robin so each context is
 * covered — then the guided example when fewer than `max` exist. Questions are never repeated:
 * a lesson with fewer than `max` questions is asked with all of them and `passScore = ceil(80%)`.
 * Does not touch the learner's question history.
 */
export function pickSkipChallengeQuestions(
  lesson: LessonDefinition,
  max = SKIP_CHALLENGE_MAX_QUESTIONS,
): { questions: PickedQuestion[]; total: number; passScore: number } {
  const lists = lesson.soloTasks.map((_, slot) => shuffle(getQuestionVariants(lesson, slot)));
  const pool: QuestionVariant[] = [];
  for (let round = 0; pool.length < max; round++) {
    let added = false;
    for (const list of lists) {
      if (round < list.length && pool.length < max) { pool.push(list[round]); added = true; }
    }
    if (!added) break;
  }
  const faded = fadedExampleAsQuestion(lesson);
  if (faded && pool.length < max) pool.push(faded);
  const questions: PickedQuestion[] = pool.map((base) => ({
    question: base.type === "mcq" ? { ...base, options: shuffle(base.options) } : base,
    attempt: 1,
    hasAlternative: false,
  }));
  return { questions, total: questions.length, passScore: skipPassScore(questions.length) };
}
