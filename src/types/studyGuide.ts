/* ==========================================================================
   EMG Accounting Academy — Self-Contained In-Lesson Study Guide Schema
   Part 1 of 3: Supports structured textbook notes, rules, tables, solving
   steps, common mistakes, quick revision sheets, and open-book search links.
   ========================================================================== */

export interface StudyGuideConcept {
  titleAr: string;
  explanationAr: string;
  practicalExampleAr: string;
}

export interface StudyGuideRule {
  labelAr: string;
  expressionLtr?: string;
  ruleTextAr: string;
  noteAr?: string;
}

export interface StudyGuideTable {
  titleAr: string;
  columnsAr: string[];
  rows: string[][];
}

export interface StudyGuideMistake {
  mistakeAr: string;
  whyWrongAr: string;
  fixAr: string;
}

export interface VerifiedDirectLink {
  labelAr: string;
  url: string;
  lang: "ar" | "en";
  type: "video" | "book" | "guide";
}

export interface StudyGuideResources {
  openBookTopicAr: string;
  openBookTopicEn: string;
  recommendedSourcesAr: string[];
  searchQueryAr: string;
  searchQueryEn: string;
  videoSearchQueryAr: string;
  verifiedDirectLinks: VerifiedDirectLink[];
}

export interface LessonStudyGuide {
  lessonId: string;
  overviewAr: string;
  coreConcepts: StudyGuideConcept[];
  keyRulesOrFormulas: StudyGuideRule[];
  referenceTable?: StudyGuideTable;
  stepByStepMethodAr: string[];
  commonMistakes: StudyGuideMistake[];
  cheatSheetAr: string[];
  tailoredResources: StudyGuideResources;
}
