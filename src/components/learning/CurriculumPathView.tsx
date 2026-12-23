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
import { resolveTrackMode } from "@/utils/trackMode";
import { getCurrentJourneyLesson, getLessonUnlock, isLessonMastered, wasLessonSkipped } from "@/utils/lessonUnlock";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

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
    return { 0: currentLevel === 0, 1: currentLevel === 1, 2: currentLevel === 2, 3: currentLevel === 3 };
  });
  const [shakeLessonId, setShakeLessonId] = useState<string | null>(null);
  useEffect(() => {
    if (!levelSignal) return;
    setFilter(levelSignal.level);
    if (levelSignal.level === "all") {
      setExpandedLevels({ 0: true, 1: true, 2: true, 3: true });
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

  const handleTapLesson = (item: CurriculumBlueprintItem) => {
    const access = getLessonUnlock(item.id, state);
    if (!access.unlocked) {
      setShakeLessonId(item.id);
      window.setTimeout(() => {
        setShakeLessonId((current) => (current === item.id ? null : current));
      }, 380);
      api.showToast(
        `${getFeedback("locked", state.explanationTone, isEn)} ${isEn ? access.reasonEn : access.reasonAr}`,
        "info",
      );
      return;
    }
    onOpenLesson(item.id);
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
                ? "Follow the 18 structured lessons from foundations to financial reporting, with practice and a mastery check in each lesson."
                : "امشِ في 18 درسًا مرتبة من التأسيس لحد الإقفال والقوائم، بمثال عملي وتمرين تقييمي لكل درس."}
            </p>
            <p className="mt-1 text-xs text-[var(--emg-muted)]">{state.explanationTone === "colleague" && !isEn ? encouragement : getFeedback("journeyProgress", state.explanationTone, isEn)}</p>
          </div>
          <span
            className="num-tabular shrink-0 text-xs font-bold text-[var(--emg-ink)]"
            dir="ltr"
          >
            {masteredAvailableCount} / {totalAvailable}{" "}
            <span className="font-semibold text-[var(--emg-muted)]">
              {isEn ? "mastered" : "متقن"}
            </span>
          </span>
        </div>

        {/* Slim hairline progress bar directly under header (zero nested gray box) */}
        <div className="emg-progress-track h-1.5">
          <span
            className="emg-progress-fill"
            style={{ transform: `scaleX(${masteredRatio})` }}
          />
        </div>

        {/* Level filter pills */}
        <div
          className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1 pt-0.5"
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
                    ? "border-[#174B4E] bg-[#174B4E] text-white"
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

                      return (
                        <li
                          key={item.id}
                          className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--emg-bg)] sm:flex-row sm:items-center sm:justify-between sm:px-5"
                        >
                          <button
                            type="button"
                            onClick={() => handleTapLesson(item)}
                            aria-label={isEn ? item.titleEn : item.titleAr}
                            className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 rounded-xl text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 active:scale-[0.99]"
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
                                {isEn ? item.titleEn : item.titleAr}
                              </span>
                              <span
                                className="mt-0.5 block text-[11px] leading-snug text-[var(--emg-muted)]"
                                dir={isEn ? "rtl" : "ltr"}
                              >
                                {isEn ? item.titleAr : item.titleEn}
                              </span>
                              <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--emg-muted)]">
                                <span className="num-tabular inline-flex items-center gap-1">
                                  <Clock size={11} aria-hidden="true" />
                                  {item.estimatedMinutes}{" "}
                                  {isEn ? "min" : "دقيقة"}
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
                                {wasLessonSkipped(item.id) && !mastered ? <span className="font-semibold text-[#6E4E1F]">{isEn ? "Skipped by challenge · not mastered" : "تم التخطي بالاختبار · لم يُسجّل إتقان"}</span> : null}
                                {!access.unlocked ? (
                                  <span className="inline-flex items-start gap-1 font-medium text-[var(--emg-muted)]">
                                    <Lock size={12} className={cn("mt-0.5 shrink-0", shakeLessonId === item.id && "emg-lock-shake")} aria-hidden="true" />
                                    {isEn ? access.reasonEn : access.reasonAr}
                                  </span>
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
                                : "border-[#174B4E] bg-[#174B4E] text-white hover:bg-[#103537]",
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
