/* ==========================================================================
   ZeroSum — Interview session generator.
   Every session starts with the standalone intro question (intro-self),
   then role questions (by group/level, re-ranked by a pasted job ad),
   then sector questions for the chosen sector. Single source of truth:
   evaluation, model answer, tip, and mistake always resolve by the same
   currentQuestion.id — never by array index.
   ========================================================================== */

import { INTERVIEW_BANK, type InterviewBankQuestion } from "../interviewBank";
import type { EvalStrategy } from "./evaluators";
import { INTERVIEW_ROLE_BY_ID } from "./roles";
import { INTERVIEW_SECTOR_BY_ID, SECTOR_QUESTIONS_BY_SECTOR } from "./sectors";
import { normalizeArabic } from "./textNormalizer";
import { appendSupplementalInterviewQuestions } from "./supplementalBank";

export type RoundType = "full" | "technical" | "hr";
export type ExperienceLevel = "student" | "fresh" | "mid" | "senior";

export interface SessionQuestion {
  id: string;
  category: "intro" | "role" | "sector";
  badgeLabel: string;
  questionAr: string;
  strategy: EvalStrategy;
  concepts: string[];
  steps?: string[];
  expectedValue?: number;
  explanationKeywords?: string[];
  journalAccounts?: string[];
  modelAr: string;
  mistakeAr: string;
  tipAr: string;
  lessonId?: string;
}

export interface SessionProfile {
  name: string;
  firstName: string;
  age: string;
  city: string;
  experience: ExperienceLevel;
  roleId: string;
  sectorId: string;
  roundType: RoundType;
  jobAd: string;
}

export function extractFirstName(fullName: string): string {
  const cleaned = fullName.trim().replace(/\s+/g, " ");
  if (!cleaned) return "";
  const parts = cleaned.split(" ");
  const compoundStarts = ["عبد", "أبو", "أم", "ابو"];
  if (parts.length >= 2 && compoundStarts.includes(parts[0])) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0];
}

export function greetingByTime(): string {
  const hour = new Date().getHours();
  return hour < 12 ? "صباح الخير" : "مساء الخير";
}

export function buildIntroQuestion(profile: SessionProfile): SessionQuestion {
  const cityPart = profile.city.trim() ? ` وبأهل ${profile.city.trim()}` : "";
  return {
    id: "intro-self",
    category: "intro",
    badgeLabel: "تعارف وبداية المقابلة",
    questionAr: `أهلًا بيك يا ${profile.firstName}! تشرفنا بيك جدًا${cityPart}. ممكن تكلمنا عن نفسك ومشوارك في المحاسبة لحد دلوقتي براحتك؟`,
    strategy: "intro_rubric",
    concepts: [],
    modelAr: `أنا ${profile.firstName}، خريج تجارة قسم محاسبة، أبني قيودًا يومية متوازنة وأطابق كشوف بنك على Excel، وتدرّبت على دورة مستندية كاملة من الفاتورة حتى ميزان المراجعة، وهدفي أبدأ محاسب عام وأتخصص بعد إثبات نفسي في الإقفال الشهري.`,
    mistakeAr: "سرد قصة حياة طويلة أو حفظ تعريف نظري لا يقول ماذا تستطيع فعله فعليًا.",
    tipAr: "رتّب تعريفك: تعليم وتخصص ← مهارات وأساسيات ← أدوات Excel وبرامج ← هدف وحماس.",
  };
}

/* Per-question strategy mapping (bank questions keep their original shape). */
const STRATEGY_BY_ID: Record<string, EvalStrategy> = {
  tech_a_2: "ordered_steps",
  tech_b_1: "ordered_steps",
  tech_c_1: "calculation",
  tech_d_1: "calculation",
  sit_a_2: "journal_entry",
  hr_all_2: "star_behavioral",
  hr_all_4: "star_behavioral",
  hr_b_1: "star_behavioral",
  hr_c_1: "star_behavioral",
  hr_d_1: "star_behavioral",
  hr_e_1: "star_behavioral",
  hr_f_1: "star_behavioral",
  hr_a_1: "star_behavioral",
};

const STEPS_BY_ID: Record<string, string[]> = {
  tech_a_2: ["أمر شراء", "استلام", "فاتورة", "مطابقة"],
  tech_b_1: ["فرق", "ترحيل", "عكسي", "مطابقة"],
};

const EXPECTED_BY_ID: Record<string, number> = {
  tech_c_1: 10000,
  tech_d_1: 600,
};

const EXPLAIN_BY_ID: Record<string, string[]> = {
  tech_c_1: ["صافي", "ضريبة", "1.14"],
  tech_d_1: ["هامش مساهمة", "وحدات", "قيمة"],
};

const LESSON_BY_ID: Record<string, string> = {
  tech_c_1: "lesson_tax_01_vat_basics",
  tech_d_1: "lesson_man_02_advanced_cvp",
  tech_a_2: "lesson_1_coa_documents",
  tech_b_1: "lesson_2_ledgers_tb",
  sit_a_2: "lesson_2_errors_correction",
};

function toSessionQuestion(item: InterviewBankQuestion): SessionQuestion {
  const strategy = STRATEGY_BY_ID[item.id] ?? "concept_checklist";
  const badge =
    item.type === "hr"
      ? "سلوكي"
      : item.type === "technical"
        ? "فني"
        : "موقف عملي";
  return {
    id: item.id,
    category: "role",
    badgeLabel: badge,
    questionAr: item.questionAr,
    strategy,
    concepts: item.keywords,
    steps: STEPS_BY_ID[item.id],
    expectedValue: EXPECTED_BY_ID[item.id],
    explanationKeywords: EXPLAIN_BY_ID[item.id],
    journalAccounts: strategy === "journal_entry" ? ["عكسي", "توثيق"] : undefined,
    modelAr: item.modelAr,
    mistakeAr: item.mistakeAr,
    tipAr: item.structureAr,
    lessonId: LESSON_BY_ID[item.id],
  };
}

export function buildOriginalSession(profile: SessionProfile): SessionQuestion[] {
  const role = INTERVIEW_ROLE_BY_ID.get(profile.roleId);
  const sector = INTERVIEW_SECTOR_BY_ID.get(profile.sectorId);
  const group = role?.group ?? "A";
  const levelFilter = profile.experience === "student" || profile.experience === "fresh" ? "fresh" : "experienced";

  let pool = INTERVIEW_BANK.filter(
    (item) =>
      item.id !== "hr_all_1" &&
      (item.groups === "all" || item.groups.includes(group)) &&
      (item.level === "both" || item.level === levelFilter),
  );
  if (profile.roundType === "technical") {
    pool = pool.filter((item) => item.type === "technical");
  } else if (profile.roundType === "hr") {
    pool = pool.filter((item) => item.type === "hr" || item.type === "situational");
  }

  const adNorm = normalizeArabic(profile.jobAd);
  const scored = pool.map((item) => ({
    item,
    overlap: adNorm
      ? item.keywords.filter((keyword) => adNorm.includes(normalizeArabic(keyword))).length
      : 0,
  }));
  scored.sort((a, b) => b.overlap - a.overlap);
  const roleQuestions = scored.map((entry) => toSessionQuestion(entry.item));

  const sectorQuestions = (SECTOR_QUESTIONS_BY_SECTOR[profile.sectorId] ?? []).map(
    (item) => ({
      id: item.id,
      category: "sector" as const,
      badgeLabel: sector ? `فني — ${sector.shortAr}` : "فني — قطاع",
      questionAr: item.questionAr,
      strategy: item.strategy,
      concepts: item.concepts ?? [],
      steps: item.steps,
      expectedValue: item.expectedValue,
      modelAr: item.modelAr,
      mistakeAr: item.mistakeAr,
      tipAr: item.tipAr,
      lessonId: item.lessonId,
    }),
  );

  const intro = buildIntroQuestion(profile);
  if (profile.roundType === "technical") {
    return [intro, ...roleQuestions.slice(0, 3), ...sectorQuestions.slice(0, 2)];
  }
  if (profile.roundType === "hr") {
    return [intro, ...roleQuestions.slice(0, 3), ...sectorQuestions.slice(0, 1)];
  }
  return [intro, ...roleQuestions.slice(0, 4), ...sectorQuestions.slice(0, 1)];
}

export function buildSession(profile: SessionProfile, random: () => number = Math.random): SessionQuestion[] {
  return appendSupplementalInterviewQuestions(profile, buildOriginalSession(profile), random);
}

/** Three smart questions the candidate should ask the interviewer. */
export function buildSmartQuestions(profile: SessionProfile): string[] {
  const role = INTERVIEW_ROLE_BY_ID.get(profile.roleId);
  const sector = INTERVIEW_SECTOR_BY_ID.get(profile.sectorId);
  const roleTitle = role?.titleAr ?? "المحاسب";
  const sectorTitle = sector?.titleAr ?? "الشركة";
  return [
    `إيه أكبر تحدي محاسبي بيواجه فريق ${sectorTitle} دلوقتي، وإزاي دور ${roleTitle} بيساعد في حله؟`,
    `إيه الأدوات والأنظمة اللي الفريق بيشتغل بيها يوميًا، وإيه أول مهمة عملية هتكون مسؤول عنها في أول شهر؟`,
    `إزاي بتقيسوا نجاح ${roleTitle} بعد 3 شهور — بأي أرقام أو مؤشرات؟`,
  ];
}
