/* ==========================================================================
   ZeroSum — Interview bank validator (must report 0 errors).
   Checks IDs, strategies, model answers, roles/sectors coverage, and
   forbidden timer phrases across the interview engine files.
   ========================================================================== */

import { INTERVIEW_BANK } from "../interviewBank";
import { INTERVIEW_ROLES } from "./roles";
import { INTERVIEW_SECTORS, SECTOR_QUESTIONS } from "./sectors";
import { buildIntroQuestion, type SessionProfile } from "./sessionGenerator";
import { INTERVIEW_INTEGRATION, SUPPLEMENTAL_INTERVIEW_QUESTIONS } from "./supplementalBank";
import { evaluateAnswerSmart } from "./evaluators";
import { EVAL_CONFIG } from "./evalConfig";

const VALID_STRATEGIES = new Set([
  "intro_rubric",
  "concept_checklist",
  "ordered_steps",
  "journal_entry",
  "calculation",
  "star_behavioral",
]);

const FORBIDDEN = ["في دقيقة", "60 ثانية", "45 ثانية", "Timer", "setInterval"];

export function validateInterviewBank(): string[] {
  const errors: string[] = [];

  // Roles: exactly 30, unique IDs.
  if (INTERVIEW_ROLES.length !== 30) {
    errors.push(`roles: expected 30, got ${INTERVIEW_ROLES.length}`);
  }
  const roleIds = new Set(INTERVIEW_ROLES.map((role) => role.id));
  if (roleIds.size !== INTERVIEW_ROLES.length) errors.push("roles: duplicate IDs");

  // Sectors: exactly 14, unique IDs.
  if (INTERVIEW_SECTORS.length !== 14) {
    errors.push(`sectors: expected 14, got ${INTERVIEW_SECTORS.length}`);
  }
  const sectorIds = new Set(INTERVIEW_SECTORS.map((sector) => sector.id));
  if (sectorIds.size !== INTERVIEW_SECTORS.length) errors.push("sectors: duplicate IDs");

  // Bank: unique IDs, model + mistake present, no forbidden phrases.
  const bankIds = new Set<string>();
  for (const item of INTERVIEW_BANK) {
    if (bankIds.has(item.id)) errors.push(`bank: duplicate id ${item.id}`);
    bankIds.add(item.id);
    if (!item.modelAr.trim()) errors.push(`bank ${item.id}: missing model answer`);
    if (!item.mistakeAr.trim()) errors.push(`bank ${item.id}: missing mistake`);
    if (!item.questionAr.trim()) errors.push(`bank ${item.id}: missing question`);
    for (const phrase of FORBIDDEN) {
      if (item.questionAr.includes(phrase) || item.modelAr.includes(phrase)) {
        errors.push(`bank ${item.id}: forbidden phrase "${phrase}"`);
      }
    }
  }

  // Sector questions: valid sector, valid strategy, model + mistake present.
  const sectorQIds = new Set<string>();
  for (const item of SECTOR_QUESTIONS) {
    if (sectorQIds.has(item.id)) errors.push(`sector: duplicate id ${item.id}`);
    sectorQIds.add(item.id);
    if (!sectorIds.has(item.sectorId)) {
      errors.push(`sector ${item.id}: unknown sector ${item.sectorId}`);
    }
    if (!VALID_STRATEGIES.has(item.strategy)) {
      errors.push(`sector ${item.id}: invalid strategy ${item.strategy}`);
    }
    if (!item.modelAr.trim()) errors.push(`sector ${item.id}: missing model answer`);
    if (!item.mistakeAr.trim()) errors.push(`sector ${item.id}: missing mistake`);
    if (item.strategy === "calculation" && item.expectedValue === undefined) {
      errors.push(`sector ${item.id}: calculation without expectedValue`);
    }
    if (item.strategy === "ordered_steps" && (!item.steps || item.steps.length < 2)) {
      errors.push(`sector ${item.id}: ordered_steps needs >= 2 steps`);
    }
  }

  // Every sector must have at least 1 question so sector switching matters.
  for (const sector of INTERVIEW_SECTORS) {
    const count = SECTOR_QUESTIONS.filter((item) => item.sectorId === sector.id).length;
    if (count === 0) errors.push(`sector ${sector.id}: no questions`);
  }

  // Intro question contract.
  const profile: SessionProfile = {
    name: "إسلام محمود",
    firstName: "إسلام",
    age: "23",
    city: "المنصورة",
    experience: "fresh",
    roleId: INTERVIEW_ROLES[0]?.id ?? "",
    sectorId: "general",
    roundType: "full",
    jobAd: "",
  };
  const intro = buildIntroQuestion(profile);
  if (intro.id !== "intro-self") errors.push("intro: id must be intro-self");
  if (intro.badgeLabel !== "تعارف وبداية المقابلة") {
    errors.push("intro: badgeLabel mismatch");
  }
  if (intro.strategy !== "intro_rubric") errors.push("intro: strategy must be intro_rubric");
  if (!intro.questionAr.includes("إسلام")) errors.push("intro: must greet by first name");

  const combinedIds = new Set<string>();
  for (const question of [...INTERVIEW_BANK, ...SECTOR_QUESTIONS, ...SUPPLEMENTAL_INTERVIEW_QUESTIONS.map(item => item.question)]) {
    if (combinedIds.has(question.id)) errors.push(`combined: duplicate id ${question.id}`);
    combinedIds.add(question.id);
  }
  for (const item of SUPPLEMENTAL_INTERVIEW_QUESTIONS) {
    const question = item.question;
    if (item.sourceId !== question.id) errors.push(`supplement ${question.id}: source ID changed`);
    if (item.roleId && !roleIds.has(item.roleId)) errors.push(`supplement ${question.id}: unknown role`);
    if (item.sectorId && !sectorIds.has(item.sectorId)) errors.push(`supplement ${question.id}: unknown sector`);
    if (!VALID_STRATEGIES.has(question.strategy)) errors.push(`supplement ${question.id}: unknown strategy`);
    if (!question.questionAr.trim() || !question.modelAr.trim() || !question.mistakeAr.trim() || !question.tipAr.trim()) errors.push(`supplement ${question.id}: missing content or feedback`);
    if (question.strategy === "concept_checklist" && !question.concepts.length) errors.push(`supplement ${question.id}: missing concepts`);
    if (question.strategy === "ordered_steps" && (!question.steps || question.steps.length < 2)) errors.push(`supplement ${question.id}: missing ordered steps`);
    if (question.strategy === "calculation" && !Number.isFinite(question.expectedValue)) errors.push(`supplement ${question.id}: missing numeric expectation`);
    if (question.strategy === "journal_entry" && !question.journalAccounts?.length) errors.push(`supplement ${question.id}: missing journal expectations`);
    if (evaluateAnswerSmart({ ...question, answer: question.modelAr }).score < EVAL_CONFIG.bands.developing) errors.push(`supplement ${question.id}: model incompatible with unchanged evaluator`);
    for (const phrase of FORBIDDEN) if (question.questionAr.includes(phrase) || question.modelAr.includes(phrase)) errors.push(`supplement ${question.id}: forbidden phrase "${phrase}"`);
  }
  for (const [source, total] of Object.entries(INTERVIEW_INTEGRATION.sourceTotals)) {
    const count = INTERVIEW_INTEGRATION.accepted.filter(item => item.sourceFile === source).length + INTERVIEW_INTEGRATION.excluded.filter(item => item.sourceFile === source).length;
    if (count !== total) errors.push(`supplement ${source}: an input question is unaccounted for`);
  }

  return errors;
}
