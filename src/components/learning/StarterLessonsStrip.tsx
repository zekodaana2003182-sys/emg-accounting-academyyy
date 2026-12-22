import { BookOpen, Check, Clock, Play, Sparkles } from "lucide-react";
import LockedLessonActions from "@/components/learning/LockedLessonActions";
import { STARTER_LESSONS } from "@/data/starterLessons";
import { REQUIRED_DISTINCT_CONTEXTS } from "@/engine/masteryEngine";
import { cn } from "@/utils/cn";
import { getLessonUnlock } from "@/utils/lessonUnlock";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   StarterLessonsStrip — compact 3-lesson launch strip for HomeTab.
   Shows level, minutes, real mastery state from state.skillProgress, and a
   working launch button that opens the reusable LessonPlayer.
   ========================================================================== */

interface StarterLessonsStripProps {
  api: AppApi;
  onOpenLesson: (lessonId: string) => void;
}

export default function StarterLessonsStrip({
  api,
  onOpenLesson,
}: StarterLessonsStripProps) {
  const { state, isEn } = api;

  return (
    <section className="emg-card emg-card-pad">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="emg-section-title">
          <BookOpen size={17} aria-hidden="true" />
          {isEn ? "Starter lessons" : "دروس البداية التفاعلية"}
        </h2>
        <span className="emg-badge">
          <Sparkles size={11} aria-hidden="true" />
          {isEn ? "3 interactive lessons" : "3 دروس تفاعلية"}
        </span>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {STARTER_LESSONS.map((lesson) => {
          const access = getLessonUnlock(lesson.id, state);
          const progress = state.skillProgress[lesson.skillId];
          const demonstrated =
            progress?.demonstratedContextIds.length ?? 0;
          const mastered =
            progress?.status === "demonstrated_competence";
          const completed = (state.completedLessonIds ?? []).includes(
            lesson.id,
          );
          return (
            <div
              key={lesson.id}
              className="flex min-w-[240px] shrink-0 flex-col gap-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3"
            >
              <div className="flex flex-wrap items-center gap-1">
                <span className="relative z-10 num-tabular emg-badge bg-[var(--emg-brand)] text-white">
                  {isEn ? `Level ${lesson.level}` : `المستوى ${lesson.level}`}
                </span>
                <span className="num-tabular emg-badge">
                  <Clock size={10} aria-hidden="true" />
                  {lesson.estimatedMinutes} {isEn ? "min" : "دقيقة"}
                </span>
                {completed ? (
                  <span className="emg-badge emg-badge-success">
                    <Check size={10} aria-hidden="true" />
                    {isEn ? "Completed" : "مكتمل"}
                  </span>
                ) : null}
              </div>
              <p className="text-xs font-bold leading-snug text-[var(--emg-ink)]">
                {isEn ? lesson.titleEn : lesson.titleAr}
              </p>
              <div className="flex flex-wrap items-center gap-1">
                <span
                  className={cn(
                    "emg-badge",
                    mastered ? "emg-badge-success" : "",
                  )}
                >
                  {mastered ? (
                    <Check size={10} aria-hidden="true" />
                  ) : (
                    <Sparkles size={10} aria-hidden="true" />
                  )}
                  <span className="num-tabular" dir="ltr">
                    {Math.min(
                      demonstrated,
                      REQUIRED_DISTINCT_CONTEXTS,
                    )}
                    /{REQUIRED_DISTINCT_CONTEXTS}
                  </span>
                  {isEn ? "mastery" : "إتقان"}
                </span>
              </div>
              {!access.unlocked ? <LockedLessonActions api={api} lessonId={lesson.id} /> : <button
                type="button"
                className="emg-btn emg-btn-primary relative z-10 mt-auto text-white"
                onClick={() => { if (access.unlocked) onOpenLesson(lesson.id); }}
              >
                <Play size={15} aria-hidden="true" />
                {isEn ? "Start lesson" : "ابدأ الدرس"}
              </button>}
              {!access.unlocked ? <p className="text-xs text-[var(--emg-muted)]">{isEn ? access.reasonEn : access.reasonAr}</p> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
