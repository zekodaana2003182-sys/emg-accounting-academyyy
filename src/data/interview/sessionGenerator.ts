/* ==========================================================================
   ZeroSum — Interview session generator
   Always starts with a name-based intro (no time pressure), then picks
   dynamically from the chosen role + chosen sector + behavioral bank.
   Changing the sector fully changes the sector questions.
   ========================================================================== */

import { ROLE_QUESTIONS_BY_ROLE, type RoleQuestion } from "./roleQuestions";
import { SECTOR_QUESTIONS_BY_SECTOR, type SectorQuestion } from "./sectorQuestions";
import { BEHAVIORAL_QUESTIONS, CANDIDATE_QUESTIONS, type BehavioralQuestion } from "./behavioralQuestions";

export type SessionQuestionKind = "role" | "sector" | "behavioral" | "candidate";

export interface SessionQuestion {
  id: string;
  kind: SessionQuestionKind;
  questionAr: string;
  requiredConcepts: string[];
  bonusKeywords: string[];
  commonMistake: string;
  modelAnswer: string;
  tip: string;
}

function pick<T>(list: T[], count: number): T[] {
  return list.slice(0, count);
}

export function generateInterviewSession(
  roleId: string,
  sectorId: string,
): SessionQuestion[] {
  const roleQuestions: RoleQuestion[] = ROLE_QUESTIONS_BY_ROLE.get(roleId) ?? [];
  const sectorQuestions: SectorQuestion[] =
    sectorId === "general"
      ? []
      : SECTOR_QUESTIONS_BY_SECTOR.get(sectorId) ?? [];
  const behavioral: BehavioralQuestion[] = BEHAVIORAL_QUESTIONS;

  const session: SessionQuestion[] = [
    ...pick(roleQuestions, 3).map((item) => ({
      id: item.id,
      kind: "role" as const,
      questionAr: item.questionAr,
      requiredConcepts: item.requiredConcepts,
      bonusKeywords: item.bonusKeywords,
      commonMistake: item.commonMistake,
      modelAnswer: item.modelAnswer,
      tip: item.tip,
    })),
    ...pick(sectorQuestions, 3).map((item) => ({
      id: item.id,
      kind: "sector" as const,
      questionAr: item.questionAr,
      requiredConcepts: item.requiredConcepts,
      bonusKeywords: item.bonusKeywords,
      commonMistake: item.commonMistake,
      modelAnswer: item.modelAnswer,
      tip: item.tip,
    })),
    ...pick(behavioral, 2).map((item) => ({
      id: item.id,
      kind: "behavioral" as const,
      questionAr: item.questionAr,
      requiredConcepts: item.requiredConcepts,
      bonusKeywords: item.bonusKeywords,
      commonMistake: item.commonMistake,
      modelAnswer: item.modelAnswer,
      tip: item.tip,
    })),
    ...pick(CANDIDATE_QUESTIONS, 2).map((item) => ({
      id: item.id,
      kind: "candidate" as const,
      questionAr: item.questionAr,
      requiredConcepts: [],
      bonusKeywords: [],
      commonMistake: "",
      modelAnswer: "سؤال تطرحه أنت على المحاور — اسأل عن النظام والإقفال والمؤشرات بثقة.",
      tip: "اسأل عن النظام والإقفال والمؤشرات.",
    })),
  ];

  return session;
}
