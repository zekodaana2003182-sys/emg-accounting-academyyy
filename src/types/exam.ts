import type { IndependentQuestionType } from "./lesson";

export const EXAM_LEVELS = ["L0", "L1", "L2", "L3", "L4", "L5", "L6", "L7", "L8"] as const;
export type ExamLevel = typeof EXAM_LEVELS[number];
export const EXAM_TYPES: IndependentQuestionType[] = ["theory", "entry", "numeric", "scenario"];

export interface ExamQuestion {
  id: string;
  level: ExamLevel;
  type: IndependentQuestionType;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  skillId: string;
  lessonId: string;
  source: "lesson" | "challenge";
}

export interface ExamLevelResult { correct: number; total: number }
export interface ExamResult {
  date: string;
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  durationSec: number;
  byLevel: Record<ExamLevel, ExamLevelResult>;
}

export interface ExamSession {
  questions: ExamQuestion[];
  startedAt: number;
  deadline: number;
}