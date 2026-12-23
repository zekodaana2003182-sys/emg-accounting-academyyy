/* ==========================================================================
   EMG Accounting Academy — Unified Study Guide Index
   All 3 parts active (Lessons 1–18: full curriculum — 18 / 18 study guides).
   ========================================================================== */

import { STUDY_GUIDES_PART_1 } from "./studyGuidesPart1";
import { STUDY_GUIDES_PART_2 } from "./studyGuidesPart2";
import { STUDY_GUIDES_PART_3 } from "./studyGuidesPart3";
import { STUDY_GUIDE_PROVISIONS } from "./studyGuideProvisions";
import { STUDY_GUIDES_NEW_LESSONS } from "./studyGuidesNewLessons";
import { STUDY_GUIDES_COST } from "./studyGuidesCost";
import { STUDY_GUIDES_MANAGERIAL } from "./studyGuidesManagerial";
import { STUDY_GUIDES_TAX } from "./studyGuidesTax";
import { STUDY_GUIDES_PARTNERSHIP } from "./studyGuidesPartnership";
import type { LessonStudyGuide } from "../types/studyGuide";

const ALL_GUIDES_LIST: LessonStudyGuide[] = [
  ...STUDY_GUIDES_PART_1,
  ...STUDY_GUIDES_PART_2,
  ...STUDY_GUIDES_PART_3,
  STUDY_GUIDE_PROVISIONS,
  ...STUDY_GUIDES_NEW_LESSONS,
  ...STUDY_GUIDES_COST,
  ...STUDY_GUIDES_MANAGERIAL,
  ...STUDY_GUIDES_TAX,
  ...STUDY_GUIDES_PARTNERSHIP,
];

export const ALL_STUDY_GUIDES: Record<string, LessonStudyGuide> = Object.fromEntries(
  ALL_GUIDES_LIST.map((guide) => [guide.lessonId, guide]),
);

export function getLessonStudyGuide(
  lessonId: string,
): LessonStudyGuide | undefined {
  return ALL_STUDY_GUIDES[lessonId];
}
