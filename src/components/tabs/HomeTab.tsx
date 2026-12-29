import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  FlaskConical,
  Map,
  Play,
  Sparkles,
  UserRound,
} from "lucide-react";
import FirstMonthHub from "@/components/home/FirstMonthHub";
import QuickReviewModal from "@/components/learning/QuickReviewModal";
import DailyReviewCard from "@/components/learning/DailyReviewCard";
import DailyGoalCard from "@/components/home/DailyGoalCard";
import CurriculumPathView, { ArabicWithLatin } from "@/components/learning/CurriculumPathView";
import { ALL_AVAILABLE_LESSONS, ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import {
  ACADEMY_TRACKS,
  ACADEMY_TRACK_BY_ID,
  OPEN_LOCALLY_BADGE_AR,
  OPEN_LOCALLY_BADGE_EN,
  isTrackId,
  levelBadgeAr,
  levelBadgeEn,
  type TrackId,
} from "@/data/tracks";
import { getFeedback, pickEgyptianFeedback } from "@/data/egyptianFeedback";
import { getDueReviewSkills } from "@/engine/masteryEngine";
import { TRACK_MODE_META, resolveTrackMode } from "@/utils/trackMode";
import { getCurrentJourneyLesson, getLessonUnlock, isLessonMastered } from "@/utils/lessonUnlock";
import { todayISODate } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { TabProps } from "@/types/ui";

/* ==========================================================================
   Tab 1 — رحلتي (My Journey) — simplified hub
   Hero + current step, 4 compact fully-clickable section cards, one
   collapsed first-30-days accordion, and a standalone full-curriculum
   screen. The 2/2 mastery rule and sequential lock stay untouched.
   ========================================================================== */

const CARD_BUTTON =
  "cursor-pointer w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 hover:border-[#047857]/40 active:scale-[0.98] transition";

export default function HomeTab({
  api,
  onOpenLesson,
}: TabProps & { onOpenUserGuide?: () => void; onOpenLesson: (lessonId: string) => void }) {
  const { state, isEn, openTab, patchState } = api;

  const [showFullCurriculum, setShowFullCurriculum] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [firstMonthOpen, setFirstMonthOpen] = useState(false);
  const [welcome] = useState(() => pickEgyptianFeedback("welcome"));
  /* Collapsible track card (التأسيس 6 lessons + progress) — persisted in
     zerosum_track_open_v1. Default: open for new learners, closed once the
     track is fully mastered to lighten the page. */
  const [trackOpen, setTrackOpen] = useState<boolean>(() => {
    try {
      const stored = window.localStorage.getItem("zerosum_track_open_v1");
      if (stored === "1") return true;
      if (stored === "0") return false;
    } catch {
      // Storage unavailable — fall through to the completion-based default.
    }
    const core = ACADEMY_TRACKS.find((track) => track.id === "core");
    const coreLessons = (core?.lessonIds ?? [])
      .map((lessonId) => ALL_AVAILABLE_LESSON_BY_ID.get(lessonId))
      .filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson));
    const coreDone =
      coreLessons.length > 0 &&
      coreLessons.every((lesson) => isLessonMastered(lesson, state));
    return !coreDone;
  });

  const trackMode = resolveTrackMode(state);
  const trackMeta = TRACK_MODE_META[trackMode];

  const masteredLessonsCount = ALL_AVAILABLE_LESSONS.filter((lesson) =>
    isLessonMastered(lesson, state),
  ).length;
  const totalLessonsCount = ALL_AVAILABLE_LESSONS.length;
  const masteredRatio =
    totalLessonsCount > 0 ? masteredLessonsCount / totalLessonsCount : 0;
  const allLessonsDone =
    totalLessonsCount > 0 && masteredLessonsCount >= totalLessonsCount;

  const globalNextLesson = getCurrentJourneyLesson(state) ?? ALL_AVAILABLE_LESSONS[0];

  /* Selected academy track (trackId) — old saves without it fall back to core. */
  const selectedTrackId: TrackId = isTrackId(state.selectedTrackId)
    ? state.selectedTrackId
    : "core";
  const selectedTrack = ACADEMY_TRACK_BY_ID.get(selectedTrackId) ?? ACADEMY_TRACKS[0];
  const trackLessons = selectedTrack.lessonIds
    .map((lessonId) => ALL_AVAILABLE_LESSON_BY_ID.get(lessonId))
    .filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson));
  const trackMasteredCount = trackLessons.filter((lesson) =>
    isLessonMastered(lesson, state),
  ).length;
  const trackProgressRatio =
    trackLessons.length > 0 ? trackMasteredCount / trackLessons.length : 0;

  /* Your next step always follows the selected track and its first
     unfinished, unlocked lesson — never a lesson from another track. */
  const trackNextLesson =
    trackLessons.find(
      (lesson) => !isLessonMastered(lesson, state) && getLessonUnlock(lesson.id, state).unlocked,
    ) ?? trackLessons.find((lesson) => !isLessonMastered(lesson, state)) ?? null;
  const nextLesson =
    selectedTrack.lessonIds.length > 0
      ? trackNextLesson ?? globalNextLesson
      : globalNextLesson;

  const setTrack = (trackId: TrackId) => {
    if (trackId === selectedTrackId) return;
    patchState({ selectedTrackId: trackId });
  };

  const toggleTrackOpen = () => {
    setTrackOpen((open) => {
      const next = !open;
      try {
        window.localStorage.setItem("zerosum_track_open_v1", next ? "1" : "0");
      } catch {
        // Storage unavailable — collapse still works for this session.
      }
      return next;
    });
  };

  const openUnitTest = (trackId: TrackId, lessonId: string) => {
    try {
      window.sessionStorage.setItem(
        "emg_unit_review_target",
        JSON.stringify({ trackId, lessonId }),
      );
    } catch {
      // Session storage unavailable — the challenges hub still opens normally.
    }
    openTab("challenges");
  };

  const stripGlossaryMarkup = (text: string) =>
    text.replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, "$1").replace(/\[\[([^\]]+)\]\]/g, "$1");

  const simCompletedTasks = Object.values(state.simulatorState?.taskProgress ?? {}).filter(
    (task) => task.completed,
  ).length;

  /* Due review only counts skills of lessons actually mastered — a lesson
     skipped by challenge without mastery never creates a review badge. */
  const dueMasteredSkills = getDueReviewSkills(state.skillProgress, todayISODate()).filter(
    (skill) => {
      const lesson = ALL_AVAILABLE_LESSONS.find((item) => item.skillId === skill.skillId);
      return lesson ? isLessonMastered(lesson, state) : false;
    },
  );
  const showDueBadge = masteredLessonsCount > 0 && dueMasteredSkills.length > 0;

  /* Locked lessons open the preview card (handled by the app); open ones open the player. */
  const openLesson = (lessonId: string) => {
    onOpenLesson(lessonId);
  };

  const openCurriculum = () => {
    setShowFullCurriculum(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeCurriculum = () => {
    setShowFullCurriculum(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const greetingHeading = state.learnerName.trim()
    ? isEn
      ? `Welcome, ${state.learnerName.trim()}`
      : `أهلاً بيك يا ${state.learnerName.trim()}`
    : isEn
      ? "Welcome to your journey"
      : "أهلاً بيك في رحلتك";

  const ArrowIcon = isEn ? ArrowRight : ArrowLeft;

  const sectionCards = [
    {
      id: "roadmap",
      title: isEn ? "Curriculum Map" : "خريطة المنهج",
      line: isEn ? "From zero to closing" : "من الصفر إلى الإقفال",
      Icon: Map,
      onClick: openCurriculum,
    },
    {
      id: "simulator",
      title: isEn ? "Simulation Lab" : "معمل المحاكاة",
      line: `${simCompletedTasks} / 18 ${isEn ? "tasks" : "مهمة"}`,
      Icon: FlaskConical,
      onClick: () => openTab("workspace"),
    },
    {
      id: "references",
      title: isEn ? "References & Tools" : "المراجع والأدوات",
      line: isEn ? "Excel · Software · Interviews" : "إكسيل · برامج · إنترفيو",
      Icon: BookOpen,
      onClick: () => openTab("references"),
    },
    {
      id: "profile",
      title: isEn ? "Profile & Quiz" : "ملفي والاختبار",
      line: isEn ? "Final quiz · Backup" : "اختبار شامل · نسخة احتياطية",
      Icon: UserRound,
      onClick: () => openTab("profile"),
    },
  ];

  /* ---------------- Standalone full-curriculum screen ---------------- */
  if (showFullCurriculum) {
    return (
      <div className="w-full space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeCurriculum}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--emg-border)] bg-white px-3.5 text-xs font-bold text-[var(--emg-brand)] transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
          >
            <ArrowRight size={15} aria-hidden="true" className="rtl:-scale-x-100" />
            {isEn ? "Back to My Journey" : "رجوع لرحلتي"}
          </button>
          <h1 className="flex items-center gap-2 text-lg font-bold text-[var(--emg-ink)]">
            <Compass size={18} aria-hidden="true" className="text-[var(--emg-brand)]" />
            {isEn ? "Full Curriculum Map" : "خريطة المنهج الكاملة"}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="shrink-0 text-sm font-bold text-[var(--emg-ink)]">
            {isEn ? "mastered" : "متقن"}{" "}
            <bdi dir="ltr" className="num-tabular">
              {masteredLessonsCount} / {totalLessonsCount}
            </bdi>
            <span className="mt-0.5 block text-[10px] font-medium leading-snug text-[var(--emg-muted)]">{isEn ? "2 correct unassisted answers in 2 different contexts" : "إجابتان صح بدون تلميح في سياقين مختلفين"}</span>
          </span>
          <div className="emg-progress-track h-1.5 flex-1" dir="ltr">
            <span
              className="emg-progress-fill"
              style={{ transform: `scaleX(${masteredRatio})` }}
            />
          </div>
        </div>

        <CurriculumPathView api={api} onOpenLesson={openLesson} />
      </div>
    );
  }

  /* ---------------- Main simplified hub ---------------- */
  return (
    <div className="w-full space-y-5 sm:space-y-6">
      {/* Daily spaced-review card — above "خطوتك دلوقتي"; hidden when nothing is due */}
      <DailyReviewCard api={api} />

      {/* Row 1 — Hero + your current step */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4 items-stretch">
        <section className="flex flex-col justify-center py-1 lg:col-span-7">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--emg-ink)] sm:text-[28px]">
            {greetingHeading}
          </h1>
          <p className="mt-1 text-sm font-semibold text-[var(--emg-muted)]">
            {isEn ? trackMeta.badgeEn : trackMeta.badgeAr}
          </p>
          <p className="mt-1 text-xs text-[var(--emg-muted)]">
            {state.explanationTone === "colleague" && !isEn
              ? welcome
              : getFeedback("welcome", state.explanationTone, isEn)}
          </p>

          <div className="mt-4 flex items-center gap-2">
            <span className="text-base font-bold text-[var(--emg-ink)]">
              {isEn ? "mastered" : "متقن"}{" "}
              <bdi dir="ltr" className="num-tabular">
                {masteredLessonsCount} / {totalLessonsCount}
              </bdi>
              <span className="mt-0.5 block text-[10px] font-medium leading-snug text-[var(--emg-muted)]">{isEn ? "2 correct unassisted answers in 2 different contexts" : "إجابتان صح بدون تلميح في سياقين مختلفين"}</span>
            </span>
          </div>
          <div className="emg-progress-track mt-2 h-1.5 max-w-md">
            <span
              className="emg-progress-fill"
              style={{ transform: `scaleX(${masteredRatio})` }}
            />
          </div>

          {showDueBadge ? (
            <button
              type="button"
              onClick={() => setReviewOpen(true)}
              className="num-tabular mt-3 inline-flex min-h-10 w-fit cursor-pointer items-center gap-1.5 rounded-full border border-[#ead9b8] bg-[var(--emg-warning-bg)] px-3 text-xs font-bold text-[#6E4E1F] transition hover:border-[#D6AD73] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
            >
              <Clock size={13} aria-hidden="true" />
              {isEn
                ? `Quick review · Due review: ${dueMasteredSkills.length}`
                : `المراجعة السريعة · مراجعة مستحقة: ${dueMasteredSkills.length}`}
            </button>
          ) : null}
        </section>

        {/* Your current step — the whole card opens the lesson */}
        <article className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--emg-border)] bg-white p-4 sm:p-5 lg:col-span-5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-secondary)]">
            <Sparkles size={13} aria-hidden="true" />
            {isEn ? "Your step now" : "خطوتك دلوقتي"}
          </p>

          {allLessonsDone ? (
            <>
              <button
                type="button"
                onClick={() => openTab("workspace")}
                className={cn(CARD_BUTTON, "flex flex-1 items-start gap-3 rounded-xl p-1 text-start")}
              >
                <span className="pointer-events-none flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--emg-success-bg)] text-[var(--emg-success)]" aria-hidden="true">
                  <CheckCircle2 size={19} />
                </span>
                <span className="pointer-events-none min-w-0 flex-1">
                  <span className="block text-sm font-bold leading-snug text-[var(--emg-ink)]">
                    {isEn ? `All ${totalLessonsCount} lessons mastered` : `أتقنت الـ ${totalLessonsCount} درسًا كاملة`}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-[var(--emg-muted)]">
                    {isEn ? "Keep practicing in the simulation lab." : "كمّل التدريب العملي في معمل المحاكاة."}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => openTab("workspace")}
                className="relative z-10 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-4 text-sm font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
              >
                {isEn ? "Open simulator" : "افتح معمل المحاكاة"}
                <ArrowIcon size={15} aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => openLesson(nextLesson.id)}
                aria-label={isEn ? nextLesson.titleEn : nextLesson.titleAr}
                className={cn(CARD_BUTTON, "flex flex-1 items-start gap-3 rounded-xl p-1 text-start")}
              >
                <span className="pointer-events-none flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--emg-surface-alt)] text-[var(--emg-brand)]" aria-hidden="true">
                  <Play size={18} />
                </span>
                <span className="pointer-events-none min-w-0 flex-1">
                  <span className="num-tabular block text-[11px] font-bold text-[var(--emg-muted)]" dir="ltr">
                    {String(nextLesson.order).padStart(2, "0")} · L{nextLesson.level}
                  </span>
                  <span className="mt-0.5 block text-sm font-bold leading-snug text-[var(--emg-ink)]">
                    {isEn ? nextLesson.titleEn : <ArabicWithLatin text={nextLesson.titleAr} />}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-[var(--emg-muted)]" dir={isEn ? "rtl" : "ltr"}>
                    {isEn ? <ArabicWithLatin text={nextLesson.titleAr} /> : nextLesson.titleEn}
                  </span>
                </span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openLesson(nextLesson.id)}
                  className="relative z-10 inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-4 text-sm font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
                >
                  {isEn ? "Continue your next lesson" : "كمّل درسك التالي"}
                  <ArrowIcon size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={openCurriculum}
                  className="inline-flex min-h-11 cursor-pointer items-center px-2 text-xs font-bold text-[var(--emg-brand)] underline decoration-[var(--emg-border)] underline-offset-4 transition hover:decoration-[var(--emg-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                >
                  {isEn ? `View all ${totalLessonsCount} lessons` : `عرض الـ ${totalLessonsCount} درس`}
                </button>
              </div>
            </>
          )}
        </article>
      </div>

      {/* Row 2 — Academy sections: 4 compact fully-clickable cards */}
      <section aria-labelledby="academy-sections-heading" className="space-y-3">
        <h2 id="academy-sections-heading" className="text-lg font-bold text-[var(--emg-ink)]">
          {isEn ? "Academy Sections" : "أقسام الأكاديمية"}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {sectionCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={card.onClick}
              className={cn(
                CARD_BUTTON,
                "emg-card-group flex flex-col items-start gap-2 rounded-2xl border border-[var(--emg-border)] bg-white p-4",
              )}
            >
              <span
                aria-hidden="true"
                className="emg-card-art pointer-events-none flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-success-bg)] text-[var(--emg-brand)] active:scale-95 sm:h-16 sm:w-16"
              >
                <card.Icon size={26} strokeWidth={1.9} />
              </span>
              <span className="pointer-events-none text-sm font-bold leading-snug text-[var(--emg-ink)]">
                {card.title}
              </span>
              <span className="num-tabular pointer-events-none text-[11px] font-semibold leading-relaxed text-[var(--emg-muted)]">
                {card.line}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Daily goal + streak — above "مسارات التعلم" */}
      <DailyGoalCard api={api} />

      {/* Learning tracks (trackId) + unit cards for the selected track */}
      <section aria-labelledby="tracks-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="tracks-heading" className="text-lg font-bold text-[var(--emg-ink)]">
            {isEn ? "Learning tracks" : "مسارات التعلم"}
          </h2>
          <span className="rounded-full border border-[var(--emg-border)] bg-white px-2.5 py-1 text-[10px] font-bold text-[var(--emg-muted)]">
            {isEn ? OPEN_LOCALLY_BADGE_EN : OPEN_LOCALLY_BADGE_AR}
          </span>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label={isEn ? "Choose your track" : "اختار مسارك"}>
          {ACADEMY_TRACKS.map((track) => {
            const empty = track.lessonIds.length === 0;
            const active = selectedTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTrack(track.id)}
                className={cn(
                  "relative z-10 inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                  active
                    ? "border-[#047857] bg-[#047857] text-white"
                    : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                )}
              >
                {isEn ? track.titleEn : track.titleAr}
                {empty ? (
                  <span className="rounded-full bg-[var(--emg-surface-alt)] px-1.5 py-0.5 text-[9px] font-bold text-[var(--emg-muted)]">
                    {isEn ? "Soon" : "قريبًا"}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-[var(--emg-border)] bg-white p-4 sm:p-5">
          <button
            type="button"
            onClick={toggleTrackOpen}
            aria-expanded={trackOpen}
            aria-controls="track-lessons-body"
            disabled={trackLessons.length === 0}
            className="flex w-full cursor-pointer items-start justify-between gap-3 text-start transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--emg-secondary)]/40 disabled:cursor-default disabled:hover:opacity-100"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold text-[var(--emg-ink)]">
                {isEn ? selectedTrack.titleEn : selectedTrack.titleAr}
              </span>
              <span className="mt-0.5 block max-w-[52ch] text-xs leading-relaxed text-[var(--emg-muted)]">
                {isEn ? selectedTrack.taglineEn : selectedTrack.taglineAr}
              </span>
              {trackLessons.length > 0 ? (
                <span className="mt-1.5 block text-sm font-bold text-[var(--emg-ink)]">
                  {isEn ? "lessons completed" : "دروس مكتملة"}{" "}
                  <bdi dir="ltr" className="num-tabular">
                    {trackMasteredCount} / {trackLessons.length}
                  </bdi>
                </span>
              ) : null}
            </span>
            {trackLessons.length > 0 ? (
              <span className="flex shrink-0 flex-col items-center gap-1">
                <ChevronDown
                  size={18}
                  aria-hidden="true"
                  className={cn(
                    "text-[var(--emg-muted)] transition-transform",
                    trackOpen ? "rotate-180" : "rotate-0",
                  )}
                />
                <span className="text-[10px] font-bold text-[var(--emg-brand)]">
                  {trackOpen
                    ? isEn
                      ? "Hide lessons"
                      : "إخفاء الدروس"
                    : isEn
                      ? "Show lessons"
                      : "عرض الدروس"}
                </span>
              </span>
            ) : null}
          </button>
          {trackLessons.length > 0 ? (
            <div className="emg-progress-track mt-2.5 h-1.5">
              <span
                className="emg-progress-fill"
                style={{ transform: `scaleX(${trackProgressRatio})` }}
              />
            </div>
          ) : null}
          <div
            id="track-lessons-body"
            className="accordion-body"
            data-open={trackOpen}
          >
            <div className="accordion-inner">

          {trackLessons.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-5 text-center">
              <p className="text-sm font-bold text-[var(--emg-ink)]">{isEn ? "Coming soon" : "قريبًا"}</p>
              <p className="mx-auto mt-1 max-w-[42ch] text-xs leading-relaxed text-[var(--emg-muted)]">
                {isEn
                  ? "This track is planned and will open with full lessons soon. Core and Financial tracks are fully open now."
                  : "المسار ده مخطط له وهيفتح بدروس كاملة قريبًا. مسارا التأسيس والمحاسبة المالية مفتوحين بالكامل دلوقتي."}
              </p>
            </div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {trackLessons.map((lesson) => {
                const access = getLessonUnlock(lesson.id, state);
                const mastered = isLessonMastered(lesson, state);
                const prerequisite = access.previousLesson;
                return (
                  <article
                    key={lesson.id}
                    data-track-lesson-id={lesson.id}
                    className="flex flex-col gap-2 rounded-2xl border border-[var(--emg-border)] bg-white p-3.5"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-brand)]">
                        {isEn ? levelBadgeEn(lesson.level) : levelBadgeAr(lesson.level)}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-bold",
                          mastered
                            ? "bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
                            : access.unlocked
                              ? "bg-[#F2F7F6] text-[#047857]"
                              : "bg-[var(--emg-surface-alt)] text-[var(--emg-muted)]",
                        )}
                      >
                        {mastered
                          ? isEn
                            ? "Mastered"
                            : "متقن"
                          : access.unlocked
                            ? isEn
                              ? "Open"
                              : "مفتوح"
                            : isEn
                              ? "Locked"
                              : "مقفل"}
                      </span>
                      <span className="num-tabular ms-auto text-[11px] font-bold text-[var(--emg-muted)]" dir="ltr">
                        {String(lesson.order).padStart(2, "0")}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => openLesson(lesson.id)}
                      className="min-w-0 flex-1 cursor-pointer text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                      aria-label={isEn ? lesson.titleEn : lesson.titleAr}
                    >
                      <span className="block text-sm font-bold leading-snug text-[var(--emg-ink)]">
                        {isEn ? lesson.titleEn : <ArabicWithLatin text={lesson.titleAr} />}
                      </span>
                      <span className="mt-1 block text-[11px] leading-relaxed text-[var(--emg-muted)]">
                        <span className="font-bold text-[var(--emg-brand)]">{isEn ? "You will learn: " : "ستتعلم: "}</span>
                        {stripGlossaryMarkup((isEn ? lesson.objectivesEn : lesson.objectivesAr)[0] ?? "")}
                      </span>
                      <span data-testid="track-lesson-prerequisite" data-prerequisite-id={prerequisite?.id} className="mt-0.5 block text-[11px] leading-relaxed text-[var(--emg-muted)]">
                        <span className="font-bold text-[var(--emg-brand)]">{isEn ? "Before you start: " : "قبل البدء: "}</span>
                        {prerequisite
                          ? `${isEn ? "Lesson" : "درس"} ${prerequisite.order}: ${isEn ? prerequisite.titleEn : prerequisite.titleAr}`
                          : isEn
                            ? "Nothing — start here."
                            : "لا شيء — ابدأ من هنا."}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openUnitTest(selectedTrackId, lesson.id)}
                      className="relative z-10 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#047857]/30 bg-white px-3 text-xs font-bold text-[#047857] transition hover:bg-[#F2F7F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
                    >
                      <Sparkles size={13} aria-hidden="true" />
                      {isEn ? "Unit test" : "اختبار الوحدة"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
            </div>
          </div>
        </div>
      </section>

      {/* Row 3 — One collapsed accordion: first 30 days + anxiety compass */}
      <section className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-white">
        <button
          type="button"
          onClick={() => setFirstMonthOpen((open) => !open)}
          aria-expanded={firstMonthOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-start transition hover:bg-[var(--emg-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 sm:px-5"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--emg-surface-alt)] text-[var(--emg-brand)]" aria-hidden="true">
              <BookOpen size={17} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-[var(--emg-ink)] sm:text-base">
                {isEn ? "Your first 30 days & anxiety compass" : "بدايتك في أول 30 يوم وبوصلة القلق"}
              </span>
              <span className="mt-0.5 block max-w-[52ch] text-xs leading-relaxed text-[var(--emg-muted)]">
                {isEn
                  ? "First-month roadmap and what is normal versus a red line."
                  : "خريطة أول شهر في الشغل وإيه الطبيعي وإيه الخط الأحمر."}
              </span>
            </span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn(
              "shrink-0 text-[var(--emg-muted)] transition-transform",
              firstMonthOpen ? "rotate-180" : "rotate-0",
            )}
          />
        </button>

        <div className="accordion-body" data-open={firstMonthOpen}>
          <div className="accordion-inner">
            <div className="border-t border-[var(--emg-border)] p-3.5 sm:p-4">
              <FirstMonthHub api={api} cardIds={["roadmap", "anxiety"]} embedded />
            </div>
          </div>
        </div>
      </section>

      {/* Quick review stays reachable from the due-review badge only */}
      <QuickReviewModal api={api} open={reviewOpen} onClose={() => setReviewOpen(false)} />

      {/* Quiet completion note */}
      {allLessonsDone ? (
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--emg-success)]">
          <CheckCircle2 size={15} aria-hidden="true" />
          <span>{isEn ? `All ${totalLessonsCount} lessons mastered — great work!` : `مبروك! أتقنت الـ ${totalLessonsCount} درسًا كاملة.`}</span>
        </div>
      ) : null}

    </div>
  );
}
