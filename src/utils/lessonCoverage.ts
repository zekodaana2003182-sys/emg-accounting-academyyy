/* ==========================================================================
   ZeroSum — lesson content coverage (read-only inspection, never edits a lesson).
   "empty"   = none of the substantive blocks exist → the preview card shows
               "المحتوى قيد الإعداد" and the training buttons stay locked.
   "partial" = the lesson exists but a required block is missing or too thin.
   "full"    = every required block is present.
   ========================================================================== */

import { getLessonStudyGuide } from "@/data/studyGuidesIndex";
import type { LessonDefinition } from "@/types/lesson";

export type LessonCoverageStatus = "full" | "partial" | "empty";

const hasText = (value: unknown): boolean => typeof value === "string" && value.trim().length > 0;

export function getLessonCoverage(lesson: LessonDefinition): { status: LessonCoverageStatus; problems: string[] } {
  const guide = getLessonStudyGuide(lesson.id);
  const solo = lesson.soloTasks ?? [];
  const soloOk = solo.filter(
    (task) => (task.options ?? []).length >= 2 && (task.options ?? []).filter((option) => option.isCorrect).length === 1,
  );
  const faded = lesson.fadedExample?.options ?? [];
  const hasCore = (lesson.corePointsAr ?? []).some(hasText);
  const hasWorked = (lesson.workedExample?.steps ?? []).length > 0;
  const hasSolo = soloOk.length > 0;
  const hasGuide = Boolean(guide && hasText(guide.overviewAr) && guide.coreConcepts.length > 0);

  // Nothing substantive at all → empty.
  if (!hasCore && !hasWorked && !hasSolo && !hasGuide) return { status: "empty", problems: ["لا يوجد شرح ولا تدريب"] };

  const problems: string[] = [];
  if (!(lesson.objectivesAr ?? []).some(hasText)) problems.push("أهداف");
  if (!hasCore) problems.push("نقاط أساسية");
  if (!hasWorked || !hasText(lesson.workedExample?.verificationAr)) problems.push("مثال محلول");
  if (!(faded.length >= 2 && faded.filter((option) => option.isCorrect).length === 1)) problems.push("شبه محلول");
  if (!(solo.length >= 2 && soloOk.length >= 2 && new Set(solo.map((task) => task.contextId)).size >= 2)) problems.push("إثبات 2/2");
  if (!hasText(lesson.summary?.colleague) || !hasText(lesson.summary?.calm_lecturer) || !hasText(lesson.summary?.direct_pro)) problems.push("ملخص");
  if (!guide) problems.push("مذكرة");
  else {
    if (!guide.keyRulesOrFormulas.length) problems.push("قواعد المذكرة");
    if (!guide.stepByStepMethodAr.length) problems.push("خطوات المذكرة");
    if (!guide.commonMistakes.length) problems.push("أخطاء المذكرة");
    if (!guide.cheatSheetAr.length) problems.push("ملخص المذكرة");
  }
  return { status: problems.length ? "partial" : "full", problems };
}

export function isLessonContentEmpty(lesson: LessonDefinition): boolean {
  return getLessonCoverage(lesson).status === "empty";
}
