/* ==========================================================================
   ZeroSum — daily spaced-review session (pure helpers).
   • Due skill  = a skill whose reviewDueAt <= today (and that belongs to a lesson with questions).
   • One question per skill, preferring a context the learner has not answered before.
   • Right → status stays, interval climbs 1 → 3 → 7 → 14 → 30, due = today + interval.
   • Wrong → status "practicing", interval 1, due tomorrow (+ a row in the mistake log).
   ========================================================================== */

import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";
import { addDaysISO } from "@/engine/masteryEngine";
import { getQuestionVariants, pickQuestion, readQuestionHistory } from "@/utils/questionPicker";
import { todayISODate } from "@/utils/money";
import type { SkillProgress } from "@/types/domain";
import type { LessonDefinition } from "@/types/lesson";
import type { PickedQuestion } from "@/utils/questionBankTypes";

export const REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30] as const;
export const REVIEW_SESSION_MAX = 10;

export interface DueReviewItem { skill: SkillProgress; lesson: LessonDefinition }

export function nextReviewInterval(current: number | undefined): number {
  const base = current ?? 0;
  return REVIEW_INTERVALS_DAYS.find((days) => days > base) ?? REVIEW_INTERVALS_DAYS[REVIEW_INTERVALS_DAYS.length - 1];
}

/** All skills due today or earlier, oldest first. */
export function getDueReviewItems(skillProgress: Record<string, SkillProgress>, today = todayISODate()): DueReviewItem[] {
  const items: DueReviewItem[] = [];
  for (const skill of Object.values(skillProgress)) {
    const due = skill.reviewDueAt?.slice(0, 10);
    if (!due || due > today) continue;
    const lesson = ALL_AVAILABLE_LESSONS.find((item) => item.skillId === skill.skillId);
    if (!lesson || lesson.soloTasks.length === 0) continue;
    items.push({ skill, lesson });
  }
  return items.sort((a, b) => (a.skill.reviewDueAt ?? "").localeCompare(b.skill.reviewDueAt ?? ""));
}

/** One question from the lesson's independent contexts — a context never answered before when possible. */
export function pickReviewQuestion(skill: SkillProgress, lesson: LessonDefinition): PickedQuestion {
  const answered = new Set<string>([
    ...(skill.demonstratedContextIds ?? []),
    ...(skill.attempts ?? []).map((attempt) => attempt.contextId),
  ]);
  const history = readQuestionHistory();
  const slots = lesson.soloTasks.map((task, slot) => {
    const variants = getQuestionVariants(lesson, slot).length;
    const seen = history[`${lesson.id}:${task.contextId}`]?.seen.length ?? 0;
    return { slot, fresh: !answered.has(task.contextId), unseen: Math.max(variants - seen, 0) };
  });
  slots.sort((a, b) => Number(b.fresh) - Number(a.fresh) || b.unseen - a.unseen || a.slot - b.slot);
  return pickQuestion(lesson, slots[0].slot);
}

/** Pure update of one skill after its review question was answered. */
export function applyReviewResult(skill: SkillProgress, correct: boolean, nowISO: string, today = todayISODate()): SkillProgress {
  if (correct) {
    const interval = nextReviewInterval(skill.reviewIntervalDays);
    return { ...skill, reviewIntervalDays: interval, reviewDueAt: addDaysISO(today, interval), lastPracticedAt: nowISO };
  }
  return { ...skill, status: "practicing", reviewIntervalDays: 1, reviewDueAt: addDaysISO(today, 1), lastPracticedAt: nowISO };
}
