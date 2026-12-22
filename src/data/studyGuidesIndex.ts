/* ==========================================================================
   EMG Accounting Academy — Unified Study Guide Index
   All 3 parts active (Lessons 1–18: full curriculum — 18 / 18 study guides).
   ========================================================================== */

import { STUDY_GUIDES_PART_1 } from "./studyGuidesPart1";
import { STUDY_GUIDES_PART_2 } from "./studyGuidesPart2";
import { STUDY_GUIDES_PART_3 } from "./studyGuidesPart3";
import type { LessonStudyGuide } from "../types/studyGuide";

const ALL_GUIDES_LIST: LessonStudyGuide[] = [
  ...STUDY_GUIDES_PART_1,
  ...STUDY_GUIDES_PART_2,
  ...STUDY_GUIDES_PART_3,
];

export const ALL_STUDY_GUIDES: Record<string, LessonStudyGuide> = Object.fromEntries(
  ALL_GUIDES_LIST.map((guide) => [guide.lessonId, guide]),
);

export function getLessonStudyGuide(
  lessonId: string,
): LessonStudyGuide | undefined {
  return ALL_STUDY_GUIDES[lessonId];
}
