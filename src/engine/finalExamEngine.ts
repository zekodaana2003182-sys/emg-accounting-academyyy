import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";
import { EXAM_BANK } from "@/data/exam-bank";
import { EXAM_LEVELS, EXAM_TYPES, type ExamLevel, type ExamQuestion, type ExamResult } from "@/types/exam";
import type { IndependentQuestionType } from "@/types/lesson";

export const FINAL_EXAM_QUESTION_COUNT = 45;
export const FINAL_EXAM_DURATION_SEC = 60 * 60;
// 45 * 30% and 45 * 10% are half-integers. Largest-remainder rounding
// gives 14 / 14 / 13 / 4, preserving exactly 45 questions.
export const EXAM_TYPE_QUOTAS: Record<IndependentQuestionType, number> = { theory: 14, entry: 14, numeric: 13, scenario: 4 };

export function shuffleExamItems<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const next = Math.min(index, Math.floor(random() * (index + 1)));
    [copy[index], copy[next]] = [copy[next], copy[index]];
  }
  return copy;
}

export function examLevelQuotas(): Record<ExamLevel, number> {
  const weights = EXAM_LEVELS.map(level => ({ level, weight: ALL_AVAILABLE_LESSONS.filter(lesson => `L${lesson.level}` === level).length }));
  const total = weights.reduce((sum, row) => sum + row.weight, 0);
  const rows = weights.map(row => ({ ...row, exact: row.weight / total * FINAL_EXAM_QUESTION_COUNT, count: row.weight ? Math.max(1, Math.floor(row.weight / total * FINAL_EXAM_QUESTION_COUNT)) : 0 }));
  let remaining = FINAL_EXAM_QUESTION_COUNT - rows.reduce((sum, row) => sum + row.count, 0);
  for (const row of [...rows].sort((a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)) || a.level.localeCompare(b.level))) {
    if (remaining-- <= 0) break;
    row.count++;
  }
  return Object.fromEntries(rows.map(row => [row.level, row.count])) as Record<ExamLevel, number>;
}

interface Edge { to: number; reverse: number; capacity: number; initial: number }

function allocateBuckets(bank: readonly ExamQuestion[], random: () => number, balanced: boolean): { level: ExamLevel; type: IndependentQuestionType; count: number }[] | null {
  const quotas = examLevelQuotas();
  const graph: Edge[][] = Array.from({ length: 15 }, () => []);
  const source = 13;
  const sink = 14;
  const add = (from: number, to: number, capacity: number) => {
    const edge: Edge = { to, capacity, initial: capacity, reverse: graph[to].length };
    graph[from].push(edge);
    graph[to].push({ to: from, capacity: 0, initial: 0, reverse: graph[from].length - 1 });
    return edge;
  };
  const buckets: { level: ExamLevel; type: IndependentQuestionType; edge: Edge }[] = [];
  for (const level of shuffleExamItems(EXAM_LEVELS, random)) {
    const levelIndex = EXAM_LEVELS.indexOf(level);
    add(source, levelIndex, quotas[level]);
    for (const type of shuffleExamItems(EXAM_TYPES, random)) {
      const available = bank.filter(question => question.level === level && question.type === type).length;
      const capacity = balanced ? Math.min(available, Math.ceil(quotas[level] * EXAM_TYPE_QUOTAS[type] / FINAL_EXAM_QUESTION_COUNT)) : available;
      buckets.push({ level, type, edge: add(levelIndex, 9 + EXAM_TYPES.indexOf(type), capacity) });
    }
  }
  EXAM_TYPES.forEach((type, index) => add(9 + index, sink, EXAM_TYPE_QUOTAS[type]));
  let flow = 0;
  // Small bipartite max-flow enforces both level and type totals without
  // sacrificing a level when the last remaining type needs a different slot.
  while (flow < FINAL_EXAM_QUESTION_COUNT) {
    const parent = Array.from({ length: 15 }, () => ({ from: -1, edge: -1 }));
    const queue = [source];
    parent[source].from = source;
    for (let head = 0; head < queue.length && parent[sink].from < 0; head++) {
      const from = queue[head];
      graph[from].forEach((edge, index) => {
        if (edge.capacity > 0 && parent[edge.to].from < 0) { parent[edge.to] = { from, edge: index }; queue.push(edge.to); }
      });
    }
    if (parent[sink].from < 0) break;
    let node = sink;
    while (node !== source) {
      const previous = parent[node];
      const edge = graph[previous.from][previous.edge];
      edge.capacity--;
      graph[node][edge.reverse].capacity++;
      node = previous.from;
    }
    flow++;
  }
  return flow === FINAL_EXAM_QUESTION_COUNT ? buckets.map(({ level, type, edge }) => ({ level, type, count: edge.initial - edge.capacity })) : null;
}

/** Same idea = same correct answer once codes, amounts and cash synonyms are stripped
 *  (e.g. two «إيداع رأس المال» entries from different banks). Numbers-only answers never collide. */
export function examIdeaKey(question: ExamQuestion): string {
  const correct = question.options[question.correctIndex] ?? "";
  const key = correct
    .replace(/[\d٠-٩.,]+/g, " ")
    .replace(/الخزينة|الخزنة|النقدية|الكاش/g, "الصندوق")
    .replace(/إيراد المبيعات/g, "إيرادات المبيعات")
    .replace(/[^\u0621-\u064A\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return key.length >= 8 ? `${question.type}:${key}` : "";
}

export function drawFinalExam(previousIds: readonly string[] = [], random: () => number = Math.random): ExamQuestion[] {
  const previous = new Set(previousIds);
  const fresh = EXAM_BANK.filter(question => !previous.has(question.id));
  let bank: readonly ExamQuestion[] = fresh;
  let allocation = allocateBuckets(fresh, random, true) ?? allocateBuckets(fresh, random, false);
  if (!allocation) { bank = EXAM_BANK; allocation = allocateBuckets(bank, random, true) ?? allocateBuckets(bank, random, false); }
  if (!allocation) throw new Error("بنك الامتحان لا يكفي للتوزيع المطلوب.");
  // Never two questions of the exact same idea in one attempt (fallback fill keeps exactly 45).
  const usedIdeas = new Set<string>();
  const selected = allocation.flatMap(bucket => {
    const pool = shuffleExamItems(bank.filter(question => question.level === bucket.level && question.type === bucket.type), random);
    const picked: ExamQuestion[] = [];
    for (const question of pool) {
      if (picked.length >= bucket.count) break;
      const idea = examIdeaKey(question);
      if (idea && usedIdeas.has(idea)) continue;
      if (idea) usedIdeas.add(idea);
      picked.push(question);
    }
    for (const question of pool) {
      if (picked.length >= bucket.count) break;
      if (!picked.includes(question)) picked.push(question);
    }
    return picked;
  });
  return shuffleExamItems(selected, random).map(question => {
    const indexes = shuffleExamItems(question.options.map((_, index) => index), random);
    return { ...question, options: indexes.map(index => question.options[index]), correctIndex: indexes.indexOf(question.correctIndex) };
  });
}

export function gradeFinalExam(questions: readonly ExamQuestion[], answers: Record<string, number>, startedAt: number, now = Date.now()): ExamResult {
  const byLevel = Object.fromEntries(EXAM_LEVELS.map(level => [level, { correct: 0, total: 0 }])) as ExamResult["byLevel"];
  let score = 0;
  for (const question of questions) {
    byLevel[question.level].total++;
    if (answers[question.id] === question.correctIndex) { score++; byLevel[question.level].correct++; }
  }
  const percent = score / questions.length * 100;
  return { date: new Date(now).toISOString(), score, total: questions.length, percent, passed: percent >= 70, durationSec: Math.min(FINAL_EXAM_DURATION_SEC, Math.max(0, Math.floor((now - startedAt) / 1000))), byLevel };
}

export function remainingExamSeconds(deadline: number, now = Date.now()): number {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}