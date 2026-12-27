import { useEffect, useRef, useState } from "react";
import { ArrowRight, Crosshair, ListChecks, NotebookPen, Trophy } from "lucide-react";
import MillionaireGame from "@/components/challenges/MillionaireGame";
import TrapGame from "@/components/challenges/TrapGame";
import UnitReviewQuiz from "@/components/challenges/UnitReviewQuiz";
import { ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import { ACADEMY_TRACKS, ACADEMY_TRACK_BY_ID, isTrackId, type TrackId } from "@/data/tracks";
import { getMistakes } from "@/utils/mistakeLog";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import { CHALLENGE_SUB_SLUG, type RouteSubProps } from "@/utils/routeHash";

/* ==========================================================================
   ChallengesHub — تبويب التحديات
   Two fully-clickable game cards plus a shortcut to the mistake log in
   ملفي. Games open in place with a clear "رجوع للتحديات" exit and a
   smooth scroll to the top.
   ========================================================================== */

type OpenGame = "none" | "millionaire" | "trap" | "unitPicker" | "unit";

function openGameForSlug(slug: string | null | undefined): OpenGame {
  if (slug === CHALLENGE_SUB_SLUG.millionaire) return "millionaire";
  if (slug === CHALLENGE_SUB_SLUG.trap) return "trap";
  if (slug === CHALLENGE_SUB_SLUG.unitPicker) return "unitPicker";
  return "none";
}

function slugForGame(game: OpenGame): string | null {
  return game === "none" ? null : CHALLENGE_SUB_SLUG[game];
}

const CARD_BUTTON =
  "cursor-pointer w-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 hover:border-[#047857]/40 active:scale-[0.98] transition";

export default function ChallengesHub({ api, routeSub, onRouteSubChange }: { api: AppApi } & RouteSubProps) {
  const { state, isEn, openTab } = api;
  const [openGame, setOpenGame] = useState<OpenGame>(() => openGameForSlug(routeSub));

  /* Hash routing: URL → open game (back / forward) and open game → URL. */
  const reportRouteSub = useRef(onRouteSubChange);
  reportRouteSub.current = onRouteSubChange;
  useEffect(() => {
    const requested = openGameForSlug(routeSub);
    setOpenGame((current) =>
      slugForGame(current) === slugForGame(requested) ? current : requested,
    );
  }, [routeSub]);
  useEffect(() => {
    reportRouteSub.current?.(slugForGame(openGame));
  }, [openGame]);
  const [unitTrackId, setUnitTrackId] = useState<TrackId>(() =>
    isTrackId(state.selectedTrackId) ? state.selectedTrackId : "core",
  );
  const [unitLessonId, setUnitLessonId] = useState<string | null>(null);

  /* A unit-test jump from a Unit Card in رحلتي lands here directly. */
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("emg_unit_review_target");
      if (!raw) return;
      window.sessionStorage.removeItem("emg_unit_review_target");
      const parsed = JSON.parse(raw) as { trackId?: unknown; lessonId?: unknown };
      if (typeof parsed.lessonId === "string" && ALL_AVAILABLE_LESSON_BY_ID.has(parsed.lessonId)) {
        if (isTrackId(parsed.trackId)) setUnitTrackId(parsed.trackId);
        setUnitLessonId(parsed.lessonId);
        setOpenGame("unit");
      }
    } catch {
      // No pending unit target — stay on the hub.
    }
  }, []);

  const unresolvedCount = getMistakes().filter((mistake) => !mistake.resolved).length;

  const open = (game: OpenGame) => {
    setOpenGame(game);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const back = () => {
    setOpenGame("none");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (openGame === "millionaire") {
    return <MillionaireGame api={api} onClose={back} />;
  }
  if (openGame === "trap") {
    return <TrapGame api={api} onClose={back} />;
  }
  if (openGame === "unit" && unitLessonId && ALL_AVAILABLE_LESSON_BY_ID.has(unitLessonId)) {
    return (
      <UnitReviewQuiz
        api={api}
        lesson={ALL_AVAILABLE_LESSON_BY_ID.get(unitLessonId)!}
        onBack={back}
      />
    );
  }
  if (openGame === "unitPicker") {
    const pickerTrack = ACADEMY_TRACK_BY_ID.get(unitTrackId);
    return (
      <div className="w-full space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="flex items-center gap-2 text-lg font-bold text-[var(--emg-ink)]">
            <ListChecks size={19} aria-hidden="true" className="text-[var(--emg-brand)]" />
            {isEn ? "Review by unit" : "مراجعة بالوحدة"}
          </h1>
          <button
            type="button"
            onClick={back}
            className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--emg-border)] bg-white px-3 text-xs font-bold text-[var(--emg-brand)] transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
          >
            <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100" />
            {isEn ? "Back to challenges" : "رجوع للتحديات"}
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label={isEn ? "Choose a track" : "اختار المسار"}>
          {ACADEMY_TRACKS.map((track) => {
            const empty = track.lessonIds.length === 0;
            const active = unitTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                disabled={empty}
                aria-pressed={active}
                onClick={() => setUnitTrackId(track.id)}
                className={cn(
                  "relative z-10 inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                  active
                    ? "border-[#047857] bg-[#047857] text-white"
                    : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                  empty && "cursor-not-allowed opacity-50",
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

        <div className="grid gap-2 sm:grid-cols-2">
          {(pickerTrack?.lessonIds ?? []).map((lessonId) => {
            const lesson = ALL_AVAILABLE_LESSON_BY_ID.get(lessonId);
            if (!lesson) return null;
            return (
              <button
                key={lessonId}
                type="button"
                onClick={() => {
                  setUnitLessonId(lessonId);
                  open("unit");
                }}
                className="cursor-pointer rounded-2xl border border-[var(--emg-border)] bg-white p-3.5 text-start transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.99]"
              >
                <span className="num-tabular block text-[11px] font-bold text-[var(--emg-muted)]" dir="ltr">
                  {String(lesson.order).padStart(2, "0")} · L{lesson.level}
                </span>
                <span className="mt-0.5 block text-sm font-bold leading-snug text-[var(--emg-ink)]">
                  {isEn ? lesson.titleEn : lesson.titleAr}
                </span>
                <span className="mt-1 block text-[11px] font-semibold text-[var(--emg-brand)]">
                  {isEn ? "Start unit MCQ review" : "ابدأ مراجعة اختيار من متعدد"}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      <section className="space-y-1.5">
        <h1 className="flex items-center gap-2 text-xl font-bold text-[var(--emg-ink)] sm:text-2xl">
          <Trophy size={21} aria-hidden="true" className="emg-pop text-[var(--emg-brand)]" />
          {isEn ? "Challenges" : "التحديات"}
        </h1>
        <p className="max-w-[54ch] text-xs leading-relaxed text-[var(--emg-muted)] sm:text-[13px]">
          {isEn
            ? "Test yourself with fresh questions, spot hidden traps, and review every mistake you make."
            : "اختبر نفسك بأسئلة متجددة، واكتشف الفخاخ المستخبية، وراجع كل غلطة بتقع فيها."}
        </p>
        <button
          type="button"
          onClick={() => openTab("profile")}
          className="num-tabular inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--emg-border)] bg-white px-3 text-[11px] font-bold text-[var(--emg-brand)] transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
        >
          <NotebookPen size={13} aria-hidden="true" />
          {isEn ? "My mistake log for review" : "سجل أخطائي للمراجعة"}
          <span dir="ltr">({unresolvedCount})</span>
        </button>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <button
          type="button"
          onClick={() => open("millionaire")}
          className={cn(
            CARD_BUTTON,
            "emg-card-group flex flex-col items-start gap-2.5 rounded-2xl border border-[var(--emg-border)] bg-white p-4 sm:p-5",
          )}
        >
          <span className="pointer-events-none flex h-11 w-11 items-center justify-center rounded-xl bg-[#047857] text-white" aria-hidden="true">
            <Trophy size={20} />
          </span>
          <span className="pointer-events-none text-base font-bold leading-snug text-[var(--emg-ink)]">
            اختبر ذاكرتك المحاسبية
          </span>
          <span className="num-tabular pointer-events-none text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn ? "12 questions · 4 easy / 4 medium / 4 hard" : "12 سؤالًا · 4 سهل / 4 متوسط / 4 صعب"}
          </span>
          <span className="pointer-events-none rounded-full bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-muted)]">
            {isEn ? "Fresh questions every round" : "أسئلة متجددة كل جولة"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => open("trap")}
          className={cn(
            CARD_BUTTON,
            "emg-card-group flex flex-col items-start gap-2.5 rounded-2xl border border-[var(--emg-border)] bg-white p-4 sm:p-5",
          )}
        >
          <span className="pointer-events-none flex h-11 w-11 items-center justify-center rounded-xl bg-[#B42E2A] text-white" aria-hidden="true">
            <Crosshair size={20} />
          </span>
          <span className="pointer-events-none text-base font-bold leading-snug text-[var(--emg-ink)]">
            {isEn ? "Trap Game" : "لعبة الفخ"}
          </span>
          <span className="num-tabular pointer-events-none text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn ? "6 trap-spotting questions · 2 / 2 / 2" : "6 أسئلة اكتشاف أخطاء · 2 سهل / 2 متوسط / 2 صعب"}
          </span>
          <span className="pointer-events-none rounded-full bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-muted)]">
            {isEn ? "Entries · Terms · Balance · Excel" : "قيود · مصطلحات · توازن · Excel"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => open("unitPicker")}
          className={cn(
            CARD_BUTTON,
            "emg-card-group flex flex-col items-start gap-2.5 rounded-2xl border border-[var(--emg-border)] bg-white p-4 sm:p-5 sm:col-span-2",
          )}
        >
          <span className="pointer-events-none flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--emg-surface-alt)] text-[var(--emg-brand)]" aria-hidden="true">
            <ListChecks size={20} />
          </span>
          <span className="pointer-events-none text-base font-bold leading-snug text-[var(--emg-ink)]">
            {isEn ? "Review by unit" : "مراجعة بالوحدة"}
          </span>
          <span className="pointer-events-none text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "Pick any track and unit and solve its own MCQ questions right away."
              : "اختار أي مسار ووحدة وحل أسئلة الاختيار من متعدد الخاصة بيها مباشرة."}
          </span>
          <span className="pointer-events-none rounded-full bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-muted)]">
            {isEn ? "Linked to the Unit Test button" : "مرتبطة بزر اختبار الوحدة"}
          </span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => openTab("profile")}
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-xs font-bold text-[var(--emg-brand)] underline decoration-[var(--emg-border)] underline-offset-4 transition hover:decoration-[var(--emg-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
      >
        {isEn ? "Review your unresolved mistakes in My Profile" : "راجع أخطاءك غير المحلولة في ملفي"}
        <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100" />
        <span className="num-tabular" dir="ltr">({unresolvedCount})</span>
      </button>
    </div>
  );
}
