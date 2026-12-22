import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Play,
  Sparkles,
} from "lucide-react";
import sectionRoadmapImg from "@/assets/section-roadmap.jpg";
import sectionSimulatorImg from "@/assets/section-simulator.jpg";
import sectionReferencesImg from "@/assets/section-references.jpg";
import sectionProfileImg from "@/assets/section-profile.jpg";
import FirstMonthHub from "@/components/home/FirstMonthHub";
import QuickReviewModal from "@/components/learning/QuickReviewModal";
import CurriculumPathView from "@/components/learning/CurriculumPathView";
import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";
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
  "cursor-pointer w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 hover:border-[#174B4E]/40 active:scale-[0.98] transition";

export default function HomeTab({
  api,
  onOpenLesson,
}: TabProps & { onOpenUserGuide?: () => void; onOpenLesson: (lessonId: string) => void }) {
  const { state, isEn, showToast, openTab } = api;

  const [showFullCurriculum, setShowFullCurriculum] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [firstMonthOpen, setFirstMonthOpen] = useState(false);
  const [welcome] = useState(() => pickEgyptianFeedback("welcome"));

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

  const nextLesson = getCurrentJourneyLesson(state) ?? ALL_AVAILABLE_LESSONS[0];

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

  const openLesson = (lessonId: string) => {
    const access = getLessonUnlock(lessonId, state);
    if (!access.unlocked) {
      showToast(
        `${getFeedback("locked", state.explanationTone, isEn)} ${isEn ? access.reasonEn : access.reasonAr}`,
        "info",
      );
      return;
    }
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
      img: sectionRoadmapImg,
      alt: isEn ? "Curriculum roadmap illustration" : "رسم توضيحي لخريطة المنهج",
      onClick: openCurriculum,
    },
    {
      id: "simulator",
      title: isEn ? "Simulation Lab" : "معمل المحاكاة",
      line: `${simCompletedTasks} / 18 ${isEn ? "tasks" : "مهمة"}`,
      img: sectionSimulatorImg,
      alt: isEn ? "Simulation lab illustration" : "رسم توضيحي لمعمل المحاكاة",
      onClick: () => openTab("workspace"),
    },
    {
      id: "references",
      title: isEn ? "References & Tools" : "المراجع والأدوات",
      line: isEn ? "Excel · Software · Interviews" : "إكسيل · برامج · إنترفيو",
      img: sectionReferencesImg,
      alt: isEn ? "References illustration" : "رسم توضيحي للمراجع والأدوات",
      onClick: () => openTab("references"),
    },
    {
      id: "profile",
      title: isEn ? "Profile & Quiz" : "ملفي والاختبار",
      line: isEn ? "Final quiz · Backup" : "اختبار شامل · نسخة احتياطية",
      img: sectionProfileImg,
      alt: isEn ? "Profile and quiz illustration" : "رسم توضيحي لملفي والاختبار",
      onClick: () => openTab("profile"),
    },
  ];

  /* ---------------- Standalone full-curriculum screen ---------------- */
  if (showFullCurriculum) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={closeCurriculum}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--emg-border)] bg-white px-3.5 text-xs font-bold text-[var(--emg-brand)] transition hover:border-[#174B4E]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 active:scale-[0.98]"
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
          <span dir="ltr" className="num-tabular shrink-0 text-sm font-bold text-[var(--emg-ink)]">
            {masteredLessonsCount} / {totalLessonsCount}
          </span>
          <div className="emg-progress-track h-1.5 flex-1" dir="ltr">
            <span
              className="emg-progress-fill"
              style={{ transform: `scaleX(${masteredRatio})` }}
            />
          </div>
          <span className="shrink-0 text-xs font-semibold text-[var(--emg-muted)]">
            {isEn ? "mastered" : "متقن"}
          </span>
        </div>

        <CurriculumPathView api={api} onOpenLesson={openLesson} />
      </div>
    );
  }

  /* ---------------- Main simplified hub ---------------- */
  return (
    <div className="w-full max-w-5xl mx-auto space-y-5 sm:space-y-6">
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
            <span dir="ltr" className="num-tabular text-base font-bold text-[var(--emg-ink)]">
              {masteredLessonsCount} / {totalLessonsCount}
            </span>
            <span className="text-xs font-semibold text-[var(--emg-muted)]">
              {isEn ? "mastered" : "متقن"}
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
              className="num-tabular mt-3 inline-flex min-h-10 w-fit cursor-pointer items-center gap-1.5 rounded-full border border-[#ead9b8] bg-[var(--emg-warning-bg)] px-3 text-xs font-bold text-[#6E4E1F] transition hover:border-[#D6AD73] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 active:scale-[0.98]"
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
                    {isEn ? "All 18 lessons mastered" : "أتقنت الـ 18 درسًا كاملة"}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-[var(--emg-muted)]">
                    {isEn ? "Keep practicing in the simulation lab." : "كمّل التدريب العملي في معمل المحاكاة."}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => openTab("workspace")}
                className="relative z-10 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#174B4E] bg-[#174B4E] px-4 text-sm font-bold text-white transition hover:bg-[#103537] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 active:scale-[0.98]"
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
                    {isEn ? nextLesson.titleEn : nextLesson.titleAr}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-[var(--emg-muted)]" dir={isEn ? "rtl" : "ltr"}>
                    {isEn ? nextLesson.titleAr : nextLesson.titleEn}
                  </span>
                </span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openLesson(nextLesson.id)}
                  className="relative z-10 inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#174B4E] bg-[#174B4E] px-4 text-sm font-bold text-white transition hover:bg-[#103537] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 active:scale-[0.98]"
                >
                  {isEn ? "Continue your next lesson" : "كمّل درسك التالي"}
                  <ArrowIcon size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={openCurriculum}
                  className="inline-flex min-h-11 cursor-pointer items-center px-2 text-xs font-bold text-[var(--emg-brand)] underline decoration-[var(--emg-border)] underline-offset-4 transition hover:decoration-[var(--emg-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40"
                >
                  {isEn ? "View all 18 lessons" : "عرض الـ 18 درس"}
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
              <img
                src={card.img}
                alt={card.alt}
                className="emg-card-art pointer-events-none h-14 w-14 object-contain active:scale-95 sm:h-16 sm:w-16"
                loading="eager"
              />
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

      {/* Row 3 — One collapsed accordion: first 30 days + anxiety compass */}
      <section className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-white">
        <button
          type="button"
          onClick={() => setFirstMonthOpen((open) => !open)}
          aria-expanded={firstMonthOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-start transition hover:bg-[var(--emg-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/40 sm:px-5"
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
          <span>{isEn ? "All 18 lessons mastered — great work!" : "مبروك! أتقنت الـ 18 درسًا كاملة."}</span>
        </div>
      ) : null}

    </div>
  );
}
