import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";
import type { AppStateV1 } from "@/types/domain";
import type { LessonDefinition } from "@/types/lesson";
import { resolveTrackMode } from "@/utils/trackMode";
import { readSkipUnlocks } from "@/utils/skipUnlockStorage";

export function isLessonMastered(lesson: LessonDefinition, state: AppStateV1): boolean {
  const progress = state.skillProgress[lesson.skillId];
  if (!progress) return false;
  const proven = progress.demonstratedContextIds ?? [];
  // Previously mastered skills remain accessible after a spaced-review setback.
  return progress.status === "demonstrated_competence" ||
    (lesson.soloTasks.length >= 2 && lesson.soloTasks.slice(0, 2).every((task) => proven.includes(task.contextId)));
}

export interface LessonUnlockResult {
  unlocked: boolean;
  lesson: LessonDefinition | null;
  previousLesson: LessonDefinition | null;
  reasonAr: string;
  reasonEn: string;
}

/** Stored prerequisite fields describe the curriculum graph. Sequential access
 * always uses the immediately preceding lesson in the active ordered sequence. */
export function getLessonPrerequisite(
  lesson: Pick<LessonDefinition, "id">,
  allLessons: readonly LessonDefinition[] = ALL_AVAILABLE_LESSONS,
): LessonDefinition | null {
  const ordered = [...allLessons].sort((a, b) => a.order - b.order);
  const index = ordered.findIndex(item => item.id === lesson.id);
  return index > 0 ? ordered[index - 1] : null;
}

export function getLessonUnlock(lessonId: string, state: AppStateV1): LessonUnlockResult {
  const lesson = ALL_AVAILABLE_LESSONS.find((item) => item.id === lessonId) ?? null;
  if (!lesson) {
    return { unlocked: false, lesson: null, previousLesson: null, reasonAr: "الدرس غير موجود.", reasonEn: "Lesson not found." };
  }

  const mode = resolveTrackMode(state);
  const refresher = mode === "refresher" || mode === "practitioner";
  const sequence = refresher ? ALL_AVAILABLE_LESSONS.filter((item) => item.level >= 1) : ALL_AVAILABLE_LESSONS;
  const previousLesson = getLessonPrerequisite(lesson, sequence);
  if ((refresher && lesson.level === 0) || isLessonMastered(lesson, state)) {
    return { unlocked: true, lesson, previousLesson, reasonAr: "", reasonEn: "" };
  }
  const index = sequence.findIndex((item) => item.id === lesson.id);
  const skipUnlock = readSkipUnlocks()[lesson.id];
  const unlocked = index >= 0 && (!previousLesson || isLessonMastered(previousLesson, state) || (skipUnlock?.testedLessonId === previousLesson.id && skipUnlock.passed !== false));
  return {
    unlocked,
    lesson,
    previousLesson,
    reasonAr: previousLesson ? `مقفول: حل أسئلة درس ${previousLesson.order}: ${previousLesson.titleAr} لفتحه` : "الدرس غير متاح.",
    reasonEn: previousLesson ? `Locked: solve lesson ${previousLesson.order}: ${previousLesson.titleEn} to unlock it.` : "Lesson unavailable.",
  };
}

export function wasLessonSkipped(lessonId: string): boolean {
  return Object.values(readSkipUnlocks()).some((record) => record.testedLessonId === lessonId);
}

export function getCurrentJourneyLesson(state: AppStateV1): LessonDefinition | null {
  const mode = resolveTrackMode(state);
  const sequence = mode === "refresher" || mode === "practitioner" ? ALL_AVAILABLE_LESSONS.filter((lesson) => lesson.level >= 1) : ALL_AVAILABLE_LESSONS;
  return sequence.find((lesson) => !isLessonMastered(lesson, state) && !wasLessonSkipped(lesson.id) && getLessonUnlock(lesson.id, state).unlocked) ??
    sequence.find((lesson) => !isLessonMastered(lesson, state) && getLessonUnlock(lesson.id, state).unlocked) ?? sequence[0] ?? null;
}