import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Lock,
  Play,
  Sparkles,
} from "lucide-react";
import {
  ALL_AVAILABLE_LESSON_BY_ID,
  ALL_AVAILABLE_LESSONS,
  CURRICULUM_BLUEPRINT,
  CURRICULUM_LEVELS,
  type CurriculumBlueprintItem,
  type CurriculumLevelId,
} from "@/data/curriculumIndex";
import { REQUIRED_DISTINCT_CONTEXTS } from "@/engine/masteryEngine";
import LockedLessonActions from "@/components/learning/LockedLessonActions";
import { getFeedback, pickEgyptianFeedback } from "@/data/egyptianFeedback";
import { getTrackIdForLesson } from "@/data/tracks";
import { resolveTrackMode } from "@/utils/trackMode";
import { getCurrentJourneyLesson, getLessonUnlock, isLessonMastered, wasLessonSkipped } from "@/utils/lessonUnlock";
import { openLessonRoute } from "@/utils/lessonRoute";
import { readSkipUnlocks } from "@/utils/skipUnlockStorage";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* Wraps Latin runs (IFRS 15, IAS 7, VAT, 3-Way Match…) in <bdi dir="ltr"> so
   Arabic titles never flip English terms (BiDi-safe). */
export function ArabicWithLatin({ text }: { text: string }) {
  const parts = text.split(/([A-Za-z0-9]+(?:[\s\-&\/]+[A-Za-z0-9]+)*)/g);
  return (
    <>
      {parts.map((part, index) =>
        /[A-Za-z]/.test(part) ? (
          <bdi key={index} dir="ltr">
            {part}
          </bdi>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

/* Arabic pluralization for minutes: 1 دقيقة واحدة، 2 دقيقتان، 3–10 دقائق، 11+ دقيقة. */
export function formatMinutesAr(minutes: number): string {
  if (minutes === 1) return "دقيقة واحدة";
  if (minutes === 2) return "دقيقتان";
  if (minutes >= 3 && minutes <= 10) return `${minutes} دقائق`;
  return `${minutes} دقيقة`;
}

const TRACK_BADGE_SHORT: Record<string, { ar: string; en: string }> = {
  core: { ar: "أساسيات", en: "Core" },
  financial: { ar: "مالية", en: "Financial" },
  cost: { ar: "تكاليف", en: "Cost" },
  tax: { ar: "ضرائب", en: "Tax" },
  payroll: { ar: "رواتب", en: "Payroll" },
  managerial: { ar: "إدارية", en: "Managerial" },
  corporate: { ar: "شركات", en: "Corporate" },
};

/* ==========================================================================
   CurriculumPathView — Flattened 18-Lesson Curriculum Map (Levels 0–3)
   - Single clean white surface per level with hairline divide-y rows.
   - Zero nested box-in-box clutter, zero redundant "فعّال 18/18" / "متاح الآن".
   - Max 1 subtle track tag per level. Shows X / 18 متقن cleanly ONCE.
   - Sequential mastery gate for every lesson entry point.
   ========================================================================== */

export type CurriculumLevelFilter = "all" | CurriculumLevelId;

interface CurriculumPathViewProps {
  api: AppApi;
  onOpenLesson: (lessonId: string) => void;
  levelSignal?: { level: CurriculumLevelFilter; seq: number } | null;
}

function formatOrder(order: number): string {
  return String(order).padStart(2, "0");
}

export default function CurriculumPathView({
  api,
  onOpenLesson,
  levelSignal,
}: CurriculumPathViewProps) {
  const { state, isEn } = api;
  const trackMode = resolveTrackMode(state);
  const [filter, setFilter] = useState<CurriculumLevelFilter>("all");
  const [encouragement] = useState(() => pickEgyptianFeedback("journeyProgress"));
  const [expandedLevels, setExpandedLevels] = useState<
    Record<CurriculumLevelId, boolean>
  >(() => {
    const currentLevel = (getCurrentJourneyLesson(state)?.level ?? 0) as CurriculumLevelId;
    return {
      0: currentLevel === 0,
      1: currentLevel === 1,
      2: currentLevel === 2,
      3: currentLevel === 3,
      4: currentLevel === 4,
      5: currentLevel === 5,
      6: currentLevel === 6,
      7: currentLevel === 7,
      8: currentLevel === 8,
    };
  });
  const [shakeLessonId, setShakeLessonId] = useState<string | null>(null);
  useEffect(() => {
    if (!levelSignal) return;
    setFilter(levelSignal.level);
    if (levelSignal.level === "all") {
      setExpandedLevels({
        0: true, 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true,
      });
    } else {
      setExpandedLevels((prev) => ({ ...prev, [levelSignal.level]: true }));
    }
  }, [levelSignal]);

  const completedIds = state.completedLessonIds ?? [];

  const masteredAvailableCount = useMemo(() => {
    return ALL_AVAILABLE_LESSONS.filter(
      (lesson) =>
        isLessonMastered(lesson, state),
    ).length;
  }, [state]);

  const totalAvailable = ALL_AVAILABLE_LESSONS.length;
  const masteredRatio =
    totalAvailable > 0 ? masteredAvailableCount / totalAvailable : 0;

  const visibleLevels = useMemo(() => {
    if (filter === "all") return CURRICULUM_LEVELS;
    return CURRICULUM_LEVELS.filter((lvl) => lvl.level === filter);
  }, [filter]);

  const toggleLevel = (level: CurriculumLevelId) => {
    setExpandedLevels((prev) => ({ ...prev, [level]: !prev[level] }));
  };

  const handleSelectFilter = (next: CurriculumLevelFilter) => {
    setFilter(next);
    if (next !== "all") {
      setExpandedLevels((prev) => ({ ...prev, [next]: true }));
    }
  };

  /* Lessons opened by passing the unlock challenge (shown with a badge until mastered 2/2). */
  const skipUnlocks = readSkipUnlocks();

  const handleTapLesson = (item: CurriculumBlueprintItem) => {
    const access = getLessonUnlock(item.id, state);
    if (!access.unlocked) {
      setShakeLessonId(item.id);
      window.setTimeout(() => {
        setShakeLessonId((current) => (current === item.id ? null : current));
      }, 380);
      // Locked → preview card (the lesson itself stays locked).
      openLessonRoute(item.id);
      return;
    }
    onOpenLesson(item.id);
  };

  /* Jump straight to the required previous lesson (expands its level). */
  const goToLesson = (lessonId: string) => {
    const target = CURRICULUM_BLUEPRINT.find((item) => item.id === lessonId);
    if (!target) return;
    setFilter("all");
    setExpandedLevels((prev) => ({ ...prev, [target.level]: true }));
    window.setTimeout(() => {
      document
        .getElementById(`lesson-${lessonId}`)
        ?.scrollIntoView({ behavior: state.reducedMotion ? "auto" : "smooth", block: "center" });
    }, 60);
    const access = getLessonUnlock(lessonId, state);
    if (access.unlocked) onOpenLesson(lessonId);
  };

  return (
    <section id="curriculum-map" className="scroll-mt-24 space-y-4">
      {/* Header — clean unboxed heading on ivory background */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--emg-ink)]">
              <BookOpen size={18} aria-hidden="true" className="emg-pop text-[var(--emg-brand)]" />
              {isEn ? "Full Curriculum Map" : "خريطة المنهج الكاملة"}
            </h2>
            <p className="mt-1 max-w-[46ch] text-xs leading-relaxed text-slate-600 sm:text-[13px]">
              {isEn
                ? `Follow the ${totalAvailable} structured lessons from foundations to corporate accounting, with practice and a mastery check in each lesson.`
                : `امشِ في ${totalAvailable} درسًا مرتبة من التأسيس لحد محاسبة الشركات، بمثال عملي وتمرين تقييمي لكل درس.`}
            </p>
            <p className="mt-1 text-xs text-[var(--emg-muted)]">{state.explanationTone === "colleague" && !isEn ? encouragement : getFeedback("journeyProgress", state.explanationTone, isEn)}</p>
          </div>
          <span className="shrink-0 text-xs font-bold text-[var(--emg-ink)]">
            {isEn ? "mastered" : "متقن"}{" "}
            <bdi dir="ltr" className="num-tabular">
              {masteredAvailableCount} / {totalAvailable}
            </bdi>
          </span>
        </div>

        {/* Slim hairline progress bar directly under header (zero nested gray box) */}
        <div className="emg-progress-track h-1.5">
          <span
            className="emg-progress-fill"
            style={{ transform: `scaleX(${masteredRatio})` }}
          />
        </div>

        {/* Level filter pills — single scrollable row, no page overflow */}
        <div
          className="flex flex-nowrap gap-1.5 overflow-x-auto whitespace-nowrap pb-1 pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label={isEn ? "Filter curriculum levels" : "تصفية مستويات المنهج"}
        >
          {(
            [
              { value: "all" as const, ar: "الكل", en: "All" },
              { value: 0 as const, ar: "L0", en: "L0" },
              { value: 1 as const, ar: "L1", en: "L1" },
              { value: 2 as const, ar: "L2", en: "L2" },
              { value: 3 as const, ar: "L3", en: "L3" },
              { value: 4 as const, ar: "L4", en: "L4" },
              { value: 5 as const, ar: "L5", en: "L5" },
              { value: 6 as const, ar: "L6", en: "L6" },
              { value: 7 as const, ar: "L7", en: "L7" },
              { value: 8 as const, ar: "L8", en: "L8" },
            ] as const
          ).map((pill) => {
            const active = filter === pill.value;
            return (
              <button
                key={String(pill.value)}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectFilter(pill.value)}
                className={cn(
                  "relative z-10 min-h-10 shrink-0 rounded-full border px-3.5 text-xs font-bold transition-colors",
                  active
                    ? "border-[#047857] bg-[#047857] text-white"
                    : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                )}
              >
                <span className="num-tabular" dir={pill.value === "all" ? undefined : "ltr"}>
                  {isEn ? pill.en : pill.ar}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Flattened level cards — single outer surface, divide-y lesson rows */}
      <div className="space-y-3">
        {visibleLevels.map((lvl) => {
          const items = CURRICULUM_BLUEPRINT.filter(
            (item) => item.level === lvl.level,
          ).sort((a, b) => a.order - b.order);
          const levelMasteredCount = items.filter((item) => {
            const lesson = ALL_AVAILABLE_LESSON_BY_ID.get(item.id);
            if (!lesson) return false;
            return (
              state.skillProgress[lesson.skillId]?.status ===
              "demonstrated_competence"
            );
          }).length;
          const isOpen = filter !== "all" || expandedLevels[lvl.level];

          let trackTag: { ar: string; en: string; positive: boolean } | null = null;
          if (trackMode === "beginner" && lvl.level === 0) {
            trackTag = { ar: "خطوتك الأولى", en: "First step", positive: true };
          } else if (trackMode === "refresher" && lvl.level === 0) {
            trackTag = { ar: "مراجعة اختيارية", en: "Optional review", positive: false };
          } else if (trackMode === "refresher" && lvl.level === 1) {
            trackTag = { ar: "نقطة الانطلاق المقترحة", en: "Suggested start", positive: true };
          } else if (trackMode === "practitioner" && lvl.level === 0) {
            trackTag = { ar: "مراجعة اختيارية", en: "Optional review", positive: false };
          } else if (trackMode === "practitioner" && lvl.level === 2) {
            trackTag = { ar: "نقطة الانطلاق المقترحة", en: "Suggested start", positive: true };
          }

          return (
            <div
              key={lvl.level}
              className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-surface)]"
            >
              <button
                type="button"
                onClick={() => toggleLevel(lvl.level)}
                aria-expanded={isOpen}
                className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-3.5 text-start transition-colors hover:bg-[var(--emg-bg)] sm:px-5"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span
                    className="num-tabular mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--emg-surface-alt)] text-xs font-bold text-[var(--emg-ink)]"
                    dir="ltr"
                  >
                    {lvl.iconLabel}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[var(--emg-ink)]">
                        {isEn
                          ? `Level ${lvl.level} — ${lvl.titleEn}`
                          : `المستوى ${lvl.level} — ${lvl.titleAr}`}
                      </span>
                      {trackTag ? (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-bold",
                            trackTag.positive
                              ? "bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
                              : "bg-[var(--emg-surface-alt)] text-[var(--emg-muted)]",
                          )}
                        >
                          {isEn ? trackTag.en : trackTag.ar}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 max-w-[52ch] text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                      {isEn ? lvl.goalEn : lvl.goalAr}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <span
                    className="num-tabular text-xs font-semibold text-[var(--emg-muted)]"
                    dir="ltr"
                  >
                    {levelMasteredCount}/{items.length}
                  </span>
                  <ChevronDown
                    size={17}
                    aria-hidden="true"
                    className={cn(
                      "shrink-0 text-[var(--emg-muted)] transition-transform",
                      isOpen ? "rotate-180" : "rotate-0",
                    )}
                  />
                </div>
              </button>

              <div className="accordion-body" data-open={isOpen}>
                <div className="accordion-inner">
                  <ul className="divide-y divide-[var(--emg-border)] border-t border-[var(--emg-border)]">
                    {items.map((item) => {
                      const available = ALL_AVAILABLE_LESSON_BY_ID.get(item.id);
                      const progress = available
                        ? state.skillProgress[available.skillId]
                        : undefined;
                      const status = progress?.status ?? "not_started";
                      const mastered = available ? isLessonMastered(available, state) : false;
                      const completed = completedIds.includes(item.id);
                      const demonstrated = Math.min(
                        progress?.demonstratedContextIds.length ?? 0,
                        REQUIRED_DISTINCT_CONTEXTS,
                      );
                      const access = getLessonUnlock(item.id, state);
                      // One unified reason for every locked lesson: "مقفول: حل أسئلة درس <N-1> لفتحه".
                      const lockReasonText = access.previousLesson
                        ? `مقفول: حل أسئلة درس ${access.previousLesson.order} لفتحه`
                        : "مقفول";

                      let statusText: string | null = null;
                      let statusTone = "text-[var(--emg-muted)]";
                      if (mastered) {
                        statusText = isEn ? "Mastered 2/2" : "متقن 2/2";
                        statusTone = "text-[var(--emg-success)]";
                      } else if (status === "needs_revision") {
                        statusText = isEn ? "Needs review" : "يحتاج مراجعة";
                        statusTone = "text-[var(--emg-danger-text)]";
                      } else if (completed) {
                        statusText = isEn
                          ? `Completed (${demonstrated}/2)`
                          : `مكتمل (${demonstrated}/2)`;
                        statusTone = "text-[#6E4E1F]";
                      } else if (status === "practicing" || status === "learning") {
                        statusText = isEn
                          ? `In progress (${demonstrated}/2)`
                          : `قيد التعلّم (${demonstrated}/2)`;
                        statusTone = "text-[#6E4E1F]";
                      }

                      const trackId = getTrackIdForLesson(item.id);
                      const trackBadge = trackId ? TRACK_BADGE_SHORT[trackId] : undefined;
                      return (
                        <li
                          key={item.id}
                          id={`lesson-${item.id}`}
                          className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--emg-bg)] sm:flex-row sm:items-center sm:justify-between sm:px-5"
                        >
                          <button
                            type="button"
                            onClick={() => handleTapLesson(item)}
                            aria-label={isEn ? item.titleEn : item.titleAr}
                            className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 rounded-xl text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.99]"
                          >
                            <span
                              className={cn(
                                "num-tabular pointer-events-none mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold",
                                mastered
                                  ? "bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
                                  : "text-[var(--emg-muted)]",
                              )}
                              dir="ltr"
                            >
                              {mastered ? (
                                <Check size={14} aria-hidden="true" />
                              ) : (
                                formatOrder(item.order)
                              )}
                            </span>
                            <span className="pointer-events-none block min-w-0 flex-1 text-start">
                              <span className="block text-[13px] font-bold leading-snug text-[var(--emg-ink)] sm:text-sm">
                                {isEn ? item.titleEn : <ArabicWithLatin text={item.titleAr} />}
                              </span>
                              <span
                                className="mt-0.5 block text-[11px] leading-snug text-[var(--emg-muted)]"
                                dir={isEn ? "rtl" : "ltr"}
                              >
                                {isEn ? <ArabicWithLatin text={item.titleAr} /> : item.titleEn}
                              </span>
                              <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--emg-muted)]">
                                {trackBadge ? (
                                  <span className="rounded-full bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-brand)]">
                                    {isEn ? trackBadge.en : trackBadge.ar}
                                  </span>
                                ) : null}
                                <span className="num-tabular inline-flex items-center gap-1">
                                  <Clock size={11} aria-hidden="true" />
                                  {isEn ? `${item.estimatedMinutes} min` : formatMinutesAr(item.estimatedMinutes)}
                                </span>
                                {statusText ? (
                                  <span
                                    className={cn(
                                      "num-tabular inline-flex items-center gap-1 font-semibold",
                                      statusTone,
                                    )}
                                  >
                                    {mastered ? (
                                      <Check size={11} aria-hidden="true" />
                                    ) : (
                                      <Sparkles size={11} aria-hidden="true" />
                                    )}
                                    {statusText}
                                  </span>
                                ) : null}
                                {skipUnlocks[item.id] && !mastered ? <span data-testid="skip-opened-badge" className="rounded-full bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[#6E4E1F]">اتفتح باختبار التخطي</span> : null}
                                {wasLessonSkipped(item.id) && !mastered ? <span className="font-semibold text-[#6E4E1F]">{isEn ? "Skipped by challenge · not mastered" : "تم التخطي بالاختبار · لم يُسجّل إتقان"}</span> : null}
                                {!access.unlocked ? (
                                  access.previousLesson ? (
                                    <button
                                      type="button"
                                      data-testid="lock-reason"
                                      onClick={() => goToLesson(access.previousLesson!.id)}
                                      className="flex w-full cursor-pointer items-start gap-1 rounded-md font-medium text-[var(--emg-muted)] underline decoration-[var(--emg-border)] underline-offset-4 transition hover:text-[var(--emg-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                                    >
                                      <Lock size={12} className={cn("mt-0.5 shrink-0", shakeLessonId === item.id && "emg-lock-shake")} aria-hidden="true" />
                                      {lockReasonText}
                                    </button>
                                  ) : (
                                    <span data-testid="lock-reason" className="flex w-full items-start gap-1 font-medium text-[var(--emg-muted)]">
                                      <Lock size={12} className={cn("mt-0.5 shrink-0", shakeLessonId === item.id && "emg-lock-shake")} aria-hidden="true" />
                                      {lockReasonText}
                                    </span>
                                  )
                                ) : null}
                              </span>
                            </span>
                          </button>

                          {!access.unlocked ? <div className="sm:shrink-0 sm:flex-nowrap"><LockedLessonActions api={api} lessonId={item.id} /></div> : <button
                            type="button"
                            onClick={() => handleTapLesson(item)}
                            className={cn(
                              "relative z-10 inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-xl border px-3.5 text-xs font-bold transition-colors sm:flex-nowrap sm:self-center",
                              mastered || completed
                                ? "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]"
                                : "border-[#047857] bg-[#047857] text-white hover:bg-[#065F46]",
                            )}
                          >
                            <Play size={12} aria-hidden="true" />
                            {mastered || completed
                              ? isEn
                                ? "Review"
                                : "مراجعة"
                              : isEn
                                ? "Start"
                                : "ابدأ"}
                          </button>}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>


    </section>
  );
}
