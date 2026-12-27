/* ==========================================================================
   ZeroSum — Strict 2/2 Unassisted Mastery + Spaced Repetition
   Pure, deterministic functions. All date math is integer-safe and avoids
   timezone off-by-one bugs by using UTC components on ISO date strings.
   ========================================================================== */

import type {
  RecordSkillAttemptResult,
  SkillAttempt,
  SkillAttemptInput,
  SkillProgress,
} from "../types/domain";

export const SR_INTERVALS_DAYS = [1, 3, 7, 14] as const;
export const REQUIRED_DISTINCT_CONTEXTS = 2;

export function isAttemptUnassisted(
  attempt: Pick<
    SkillAttempt,
    "usedHint" | "usedGuidedSolution" | "revealedAnswer"
  >,
): boolean {
  return (
    !attempt.usedHint &&
    !attempt.usedGuidedSolution &&
    !attempt.revealedAnswer
  );
}

export function getNextIntervalDays(
  currentDays: number | undefined,
  passed: boolean,
): number {
  if (!passed) return SR_INTERVALS_DAYS[0];
  const current = currentDays ?? 0;
  const next = SR_INTERVALS_DAYS.find((interval) => interval > current);
  return next ?? SR_INTERVALS_DAYS[SR_INTERVALS_DAYS.length - 1];
}

/** Safe YYYY-MM-DD date addition using UTC components (no timezone drift). */
export function addDaysISO(fromISO: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fromISO);
  if (!match) return fromISO;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  const y = String(date.getUTCFullYear()).padStart(4, "0");
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function datePart(nowISO: string): string {
  return nowISO.slice(0, 10);
}

export function recordSkillAttempt(
  existing: SkillProgress | undefined,
  skillMeta: { skillId: string; titleAr: string; titleEn: string },
  input: SkillAttemptInput,
): RecordSkillAttemptResult {
  const unassisted = isAttemptUnassisted(input);
  const attemptId = `attempt-${existing?.attempts.length ?? 0}-${input.nowISO}-${input.contextId}`;
  const attempt: SkillAttempt = {
    id: attemptId,
    skillId: skillMeta.skillId,
    contextId: input.contextId,
    type: input.type ?? "theory",
    correct: input.correct,
    usedHint: input.usedHint,
    usedGuidedSolution: input.usedGuidedSolution,
    revealedAnswer: input.revealedAnswer,
    timestamp: input.nowISO,
    feedback: input.feedback,
  };

  const attempts = [...(existing?.attempts ?? []), attempt];
  const base: SkillProgress = {
    skillId: skillMeta.skillId,
    titleAr: skillMeta.titleAr,
    titleEn: skillMeta.titleEn,
    status: existing?.status ?? "not_started",
    demonstratedContextIds: existing?.demonstratedContextIds ?? [],
    attempts,
    reviewDueAt: existing?.reviewDueAt,
    reviewIntervalDays: existing?.reviewIntervalDays,
    lastErrorTag: existing?.lastErrorTag,
    consecutiveWrongUnassisted: existing?.consecutiveWrongUnassisted ?? 0,
    lastPracticedAt: input.nowISO,
  };

  if (!unassisted) {
    // Rule A: assisted attempts are training only and never earn mastery.
    return {
      updated: {
        ...base,
        status:
          existing?.status === "demonstrated_competence"
            ? "demonstrated_competence"
            : "practicing",
      },
      justMastered: false,
      statusReasonAr:
        "محاولة بمساعدة (تلميح/حل موجه/إظهار إجابة) — تُحسب كتدريب فقط ولا تُحتسب ضمن شرط الإتقان (2/2) بدون مساعدة.",
    };
  }

  if (input.correct) {
    // Rule B: unassisted correct attempt.
    const demonstratedContextIds = base.demonstratedContextIds.includes(
      input.contextId,
    )
      ? base.demonstratedContextIds
      : [...base.demonstratedContextIds, input.contextId];

    const todayISO = datePart(input.nowISO);

    if (demonstratedContextIds.length >= REQUIRED_DISTINCT_CONTEXTS) {
      const nextInterval = getNextIntervalDays(
        existing?.reviewIntervalDays,
        true,
      );
      return {
        updated: {
          ...base,
          status: "demonstrated_competence",
          demonstratedContextIds,
          consecutiveWrongUnassisted: 0,
          lastErrorTag: undefined,
          reviewIntervalDays: nextInterval,
          reviewDueAt: addDaysISO(todayISO, nextInterval),
        },
        justMastered:
          existing?.status !== "demonstrated_competence",
        statusReasonAr:
          "أثبتّ كفاءة في المهمة ✓ (نجاحان مستقلان في سياقين مختلفين بدون مساعدة).",
      };
    }

    return {
      updated: {
        ...base,
        status: "practicing",
        demonstratedContextIds,
        consecutiveWrongUnassisted: 0,
        lastErrorTag: undefined,
        reviewIntervalDays: 1,
        reviewDueAt: addDaysISO(todayISO, 1),
      },
      justMastered: false,
      statusReasonAr:
        "ممتاز! ده أول سياق بدون مساعدة (1/2). فاضل سياق مختلف تاني بدون تلميح لإثبات الكفاءة.",
    };
  }

  // Rule C: unassisted wrong attempt.
  const consecutiveWrong = (base.consecutiveWrongUnassisted ?? 0) + 1;
  const todayISO = datePart(input.nowISO);
  const needsRevision = consecutiveWrong >= 2;
  let status = base.status;
  let reviewDueAt = base.reviewDueAt;
  let reviewIntervalDays = base.reviewIntervalDays;

  if (needsRevision) {
    status = "needs_revision";
    reviewIntervalDays = 1;
    reviewDueAt = todayISO;
  } else if (base.status === "not_started" || base.status === "learning") {
    status = "practicing";
    reviewDueAt = todayISO;
  }

  return {
    updated: {
      ...base,
      status,
      consecutiveWrongUnassisted: consecutiveWrong,
      lastErrorTag: input.errorTag ?? base.lastErrorTag,
      reviewDueAt,
      reviewIntervalDays,
    },
    justMastered: false,
    statusReasonAr: needsRevision
      ? "محتاج مراجعة خفيفة: اتنين أخطاء متتاليين بدون مساعدة، هنرجع للأساسيات خطوة بخطوة."
      : "الإجابة مش صحيحة — مفيش مشكلة، دي فرصة للتراجع. جرّب تاني في سياق مختلف بدون تلميح.",
  };
}

export function recordSpacedReviewResult(
  existing: SkillProgress,
  passed: boolean,
  nowISO: string,
): SkillProgress {
  const todayISO = datePart(nowISO);
  if (passed) {
    const nextInterval = getNextIntervalDays(existing.reviewIntervalDays, true);
    return {
      ...existing,
      reviewIntervalDays: nextInterval,
      reviewDueAt: addDaysISO(todayISO, nextInterval),
      lastPracticedAt: nowISO,
    };
  }
  return {
    ...existing,
    status: "needs_revision",
    reviewIntervalDays: 1,
    reviewDueAt: todayISO,
    lastPracticedAt: nowISO,
  };
}

export function getDueReviewSkills(
  skillProgressMap: Record<string, SkillProgress>,
  todayISO: string,
): SkillProgress[] {
  const today = todayISO.slice(0, 10);
  return Object.values(skillProgressMap)
    .filter((skill) => {
      const due = skill.reviewDueAt?.slice(0, 10);
      return Boolean(due && due <= today);
    })
    .sort((a, b) =>
      (a.reviewDueAt ?? "").localeCompare(b.reviewDueAt ?? ""),
    );
}

export function needsGentleComeback(dueCount: number): boolean {
  return dueCount > 3;
}
