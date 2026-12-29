import { useEffect, useRef, type ComponentType } from "react";
import { Briefcase, Clock, Hourglass, Lock, Play, Sparkles, Target, X } from "lucide-react";
import { ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import { getLessonStudyGuide } from "@/data/studyGuidesIndex";
import { ACADEMY_TRACK_BY_ID, getTrackIdForLesson } from "@/data/tracks";
import { formatMinutesAr } from "@/components/learning/CurriculumPathView";
import { getCurrentJourneyLesson, getLessonUnlock } from "@/utils/lessonUnlock";
import { isLessonContentEmpty } from "@/utils/lessonCoverage";
import { buildLessonPreviewContent } from "@/utils/previewText";
import { countSkipChallengeQuestions, questionsCountAr, skipPassScore } from "@/utils/questionPicker";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   LockedLessonPreviewCard — modal shown instead of a locked lesson.
   It only previews the lesson from OUTSIDE (title, quick summary, what you will
   learn, what it is good for in practice, duration, prerequisite). The lesson
   itself stays locked: no explanation, no practice. All text is cleaned in the
   DISPLAY layer only (utils/previewText.ts) — lesson data is never edited.
   Closes with ×, Escape, or a tap outside the card.

   Actions — ANY locked lesson N can be opened by an unlock test on lesson N-1:
   • primary   "حل أسئلة الدرس السابق لفتح هذا الدرس" (up to 5 questions, pass = 80%)
   • secondary N-1 open   → "ابدأ الدرس المطلوب (درس N-1)"
               N-1 locked → "كمّل من حيث وقفت (درس <the open lesson>)"
   ========================================================================== */

interface Props {
  api: AppApi;
  lessonId: string;
  onClose: () => void;
  /** Replace the card with another lesson (the learner's open lesson, or the previous one). */
  onNavigateLesson: (lessonId: string) => void;
  /** Close the card and open the unlock challenge for `lessonId`. */
  onStartSkip: (lessonId: string) => void;
}

function PreviewSection({ title, icon: Icon, testId, children }: {
  title: string;
  icon: ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  testId: string;
  children: React.ReactNode;
}) {
  return (
    <section data-testid={testId} className="space-y-1.5">
      <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
        <Icon size={14} aria-hidden="true" className="text-[var(--emg-brand)]" />
        {title}
      </h3>
      {children}
    </section>
  );
}

export default function LockedLessonPreviewCard({ api, lessonId, onClose, onNavigateLesson, onStartSkip }: Props) {
  const { state } = api;
  const panelRef = useRef<HTMLDivElement>(null);
  const lesson = ALL_AVAILABLE_LESSON_BY_ID.get(lessonId);

  useEffect(() => {
    const before = document.body.style.overflow;
    const priorFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onClose(); return; }
      if (event.key !== "Tab" || !panelRef.current) return;
      const nodes = [...panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")];
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", handleKey, true);
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", handleKey, true);
      priorFocus?.focus?.();
    };
  }, [onClose]);

  if (!lesson) return null;

  const access = getLessonUnlock(lesson.id, state);
  const previous = access.previousLesson;
  const previousOpen = previous ? getLessonUnlock(previous.id, state).unlocked : false;
  const nextUnlocked = getCurrentJourneyLesson(state);
  const trackId = getTrackIdForLesson(lesson.id);
  const trackTitle = trackId ? ACADEMY_TRACK_BY_ID.get(trackId)?.titleAr : undefined;
  const targetEmpty = isLessonContentEmpty(lesson);
  const previousEmpty = previous ? isLessonContentEmpty(previous) : false;
  const content = buildLessonPreviewContent(lesson, getLessonStudyGuide(lesson.id), state.explanationTone);
  // How many questions the unlock test on the previous lesson really has (0 → "being prepared").
  const questionTotal = previous ? countSkipChallengeQuestions(previous) : 0;
  const passScore = skipPassScore(questionTotal);

  return (
    <div
      className="emg-interactions modal-scrim emg-skip-scrim"
      data-testid="lesson-preview"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lesson-preview-title"
        data-testid="lesson-preview-panel"
        className="modal-panel h-auto max-h-[85vh] overflow-y-auto outline-none"
        style={{ height: "auto", maxHeight: "85vh" }}
      >
        <div data-testid="lesson-preview-body" className="flex-none space-y-4 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <span className="num-tabular emg-badge" data-testid="preview-order">درس {lesson.order}</span>
              <span className="num-tabular emg-badge emg-badge-gold" dir="ltr">L{lesson.level}</span>
              {trackTitle ? <span className="emg-badge">{trackTitle}</span> : null}
              <span className="emg-badge emg-badge-contra"><Lock size={11} aria-hidden="true" />مقفول</span>
            </div>
            <button type="button" onClick={onClose} aria-label="إغلاق" data-testid="preview-close" className="emg-icon-btn shrink-0"><X size={18} /></button>
          </div>

          <div>
            <h2 id="lesson-preview-title" className="text-lg font-bold leading-snug text-[var(--emg-ink)]">{lesson.titleAr}</h2>
            <p className="mt-0.5 text-xs font-semibold text-[var(--emg-muted)]"><bdi dir="ltr">{lesson.titleEn}</bdi></p>
          </div>
          <p role="status" data-testid="locked-lesson-banner" className="emg-banner-warning text-xs font-bold leading-relaxed">
            الدرس ده مقفول حاليًا — خلّص الدرس السابق أو ادخل تحدّي التخطّي لفتحه.
          </p>

          {targetEmpty ? (
            <p role="status" data-testid="lesson-empty-banner" className="emg-banner-warning">المحتوى قيد الإعداد</p>
          ) : null}

          <PreviewSection title="ملخص سريع" icon={Sparkles} testId="preview-section-summary">
            <p data-testid="preview-teaser" className="line-clamp-4 text-sm leading-relaxed text-[var(--emg-muted)]">{content.summary}</p>
          </PreviewSection>

          {content.objectives.length ? (
            <PreviewSection title="هتتعلّم إيه في الدرس؟" icon={Target} testId="preview-section-learn">
              <ul data-testid="preview-objectives" className="space-y-1.5">
                {content.objectives.map((objective, index) => (
                  <li key={index} className="flex items-start gap-2 text-xs leading-relaxed text-[var(--emg-ink)]">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--emg-secondary)]" aria-hidden="true" />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </PreviewSection>
          ) : null}

          {content.practical.length ? (
            <PreviewSection title="هتستفاد إيه عمليًا؟" icon={Briefcase} testId="preview-section-benefit">
              <ul data-testid="preview-benefits" className="space-y-1.5">
                {content.practical.map((line, index) => (
                  <li key={index} className="flex items-start gap-2 text-xs leading-relaxed text-[var(--emg-ink)]">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--emg-secondary)]" aria-hidden="true" />
                    <span><strong className="font-bold">{line.label}: </strong>{line.text}</span>
                  </li>
                ))}
              </ul>
            </PreviewSection>
          ) : null}

          <p data-testid="preview-duration" className="num-tabular flex items-center gap-1.5 text-xs font-semibold text-[var(--emg-muted)]">
            <Clock size={13} aria-hidden="true" />المدة التقديرية: {formatMinutesAr(lesson.estimatedMinutes)}
          </p>

          {previous ? (
            <p data-testid="preview-prereq" data-prerequisite-id={previous.id} className="flex items-start gap-1.5 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs font-bold leading-relaxed text-[var(--emg-ink)]">
              <Lock size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>مقفول — يتطلب إنهاء درس <span className="num-tabular">{previous.order}</span> — {previous.titleAr} قبله</span>
            </p>
          ) : null}

          {previous ? (
            <div className="mt-5 space-y-2" data-testid="preview-actions">
              {questionTotal > 0 ? (
                <button
                  type="button"
                  data-testid="preview-skip-btn"
                  disabled={targetEmpty}
                  onClick={() => onStartSkip(lesson.id)}
                  className="relative z-10 emg-btn emg-btn-primary w-full text-center text-white"
                >
                  <Hourglass size={15} aria-hidden="true" /><span>حل أسئلة الدرس السابق لفتح هذا الدرس</span>
                </button>
              ) : (
                <p role="status" data-testid="preview-skip-unavailable" className="emg-banner-warning">أسئلة الدرس السابق قيد الإعداد</p>
              )}

              {previousOpen ? (
                <button
                  type="button"
                  data-testid="preview-secondary-btn"
                  disabled={previousEmpty}
                  onClick={() => onNavigateLesson(previous.id)}
                  className="emg-btn emg-btn-secondary w-full text-center"
                >
                  <Play size={14} aria-hidden="true" /><span>ابدأ الدرس المطلوب (درس <bdi className="num-tabular">{previous.order}</bdi>)</span>
                </button>
              ) : nextUnlocked ? (
                <button
                  type="button"
                  data-testid="preview-secondary-btn"
                  disabled={isLessonContentEmpty(nextUnlocked)}
                  onClick={() => onNavigateLesson(nextUnlocked.id)}
                  className="emg-btn emg-btn-secondary w-full text-center"
                >
                  <Play size={14} aria-hidden="true" /><span>كمّل من حيث وقفت (درس <bdi className="num-tabular">{nextUnlocked.order}</bdi> {nextUnlocked.titleAr})</span>
                </button>
              ) : null}

              <p data-testid="preview-skip-note" className="text-[11px] leading-relaxed text-[var(--emg-muted)]">
                {questionTotal > 0 ? `${questionsCountAr(questionTotal)} على الدرس السابق، والنجاح بـ ${passScore} من ${questionTotal}. ` : ""}
                فتح الدرس باختبار التخطي لا يسجّل الدرس السابق كـ «متقن».
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
