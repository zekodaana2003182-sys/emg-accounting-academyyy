import { useState } from "react";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { getFeedback } from "@/data/egyptianFeedback";
import { getQuestionVariants } from "@/utils/questionPicker";
import type { QuestionVariant } from "@/utils/questionBankTypes";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { LessonDefinition } from "@/types/lesson";

/* ==========================================================================
   UnitReviewQuiz — مراجعة بالوحدة
   Direct MCQ review for one lesson (unit): rotating questions from the
   lesson's own question bank, instant feedback, and a final score.
   ========================================================================== */

type McqQuestion = Extract<QuestionVariant, { type: "mcq" }>;

function buildUnitQuestions(lesson: LessonDefinition, count = 6): McqQuestion[] {
  const pool: McqQuestion[] = [];
  for (let slot = 0; slot < lesson.soloTasks.length; slot++) {
    for (const variant of getQuestionVariants(lesson, slot)) {
      if (variant.type === "mcq") pool.push(variant);
    }
  }
  const unique = Array.from(new Map(pool.map((item) => [item.id + item.titleAr, item])).values());
  const shuffled = [...unique];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.max(1, Math.min(count, shuffled.length))).map((question) => ({
    ...question,
    options: [...question.options].sort(() => Math.random() - 0.5),
  }));
}

export default function UnitReviewQuiz({
  api,
  lesson,
  onBack,
}: {
  api: AppApi;
  lesson: LessonDefinition;
  onBack: () => void;
}) {
  const { state, isEn } = api;
  const tone = state.explanationTone;

  const [questions, setQuestions] = useState<McqQuestion[]>(() => buildUnitQuestions(lesson));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [personality, setPersonality] = useState("");
  const [showResult, setShowResult] = useState(false);

  const current = questions[index];
  const answered = selected !== null;
  const correctCount = results.filter(Boolean).length;

  const answer = (optionId: string, correct: boolean) => {
    if (answered) return;
    setSelected(optionId);
    setResults((previous) => [...previous, correct]);
    setPersonality(getFeedback(correct ? "correct" : "wrong", tone, isEn, "concept"));
  };

  const next = () => {
    if (index >= questions.length - 1) return;
    setIndex((value) => value + 1);
    setSelected(null);
    setPersonality("");
  };

  const restart = () => {
    setQuestions(buildUnitQuestions(lesson));
    setIndex(0);
    setSelected(null);
    setResults([]);
    setPersonality("");
    setShowResult(false);
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold text-[var(--emg-ink)]">
            {isEn ? "Unit review" : "مراجعة بالوحدة"}: {isEn ? lesson.titleEn : lesson.titleAr}
          </h2>
          <p className="num-tabular text-[11px] text-[var(--emg-muted)]" dir="ltr">
            {questions.length} MCQ
          </p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--emg-border)] bg-white px-3 text-xs font-bold text-[var(--emg-brand)] transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
        >
          <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100" />
          {isEn ? "Back to challenges" : "رجوع للتحديات"}
        </button>
      </div>

      <div className="p-4 sm:p-5">
        {!current ? (
          <p className="text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn ? "No MCQ questions are available for this unit yet." : "مفيش أسئلة اختيار من متعدد متاحة للوحدة دي لسه."}
          </p>
        ) : showResult ? (
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-1.5 py-2 text-center">
              <p className="num-tabular text-3xl font-bold text-[var(--emg-ink)]" dir="ltr">
                {correctCount} / {questions.length}
              </p>
              <p className="text-sm font-bold text-[var(--emg-ink)]">
                {getFeedback(correctCount >= questions.length - 1 ? "mastery" : correctCount >= 3 ? "reviewSuccess" : "journeyProgress", tone, isEn)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={restart}
                className="relative z-10 inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-4 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
              >
                <RotateCcw size={14} aria-hidden="true" />
                {isEn ? "Review again with fresh questions" : "راجع تاني بأسئلة متجددة"}
              </button>
              <button type="button" onClick={onBack} className="emg-btn emg-btn-secondary min-h-11 cursor-pointer px-4 text-xs">
                {isEn ? "Back to challenges" : "رجوع للتحديات"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="num-tabular emg-badge" dir="ltr">
                {index + 1} / {questions.length}
              </span>
              <span className="num-tabular ms-auto text-xs font-bold text-[var(--emg-muted)]" dir="ltr">
                {correctCount} / {results.length}
              </span>
            </div>
            <div>
              <p className="text-sm font-bold leading-relaxed text-[var(--emg-ink)]">{current.titleAr}</p>
              <p className="num-tabular mt-1 whitespace-pre-line text-sm leading-relaxed text-[var(--emg-ink)]">{current.scenarioAr}</p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {current.options.map((option, optionIndex) => {
                const isSelected = selected === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={answered}
                    onClick={() => answer(option.id, option.isCorrect)}
                    className={cn(
                      "flex min-h-12 w-full items-start gap-2 rounded-xl border p-3 text-start text-xs font-semibold leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
                      !answered && "cursor-pointer border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/50 active:scale-[0.99]",
                      answered && option.isCorrect && "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-ink)]",
                      answered && isSelected && !option.isCorrect && "border-[var(--emg-danger)] bg-[#FDECEC] text-[var(--emg-ink)]",
                      answered && !isSelected && !option.isCorrect && "border-[var(--emg-border)] bg-white text-[var(--emg-muted)] opacity-70",
                    )}
                  >
                    <span className="num-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] text-[10px] font-bold text-[var(--emg-brand)]" dir="ltr">
                      {optionIndex + 1}
                    </span>
                    <span className="num-tabular min-w-0 flex-1 break-words">{option.labelAr}</span>
                    {answered && option.isCorrect ? <Check size={15} aria-hidden="true" className="emg-badge-pop mt-0.5 shrink-0 text-[var(--emg-success)]" /> : null}
                    {answered && isSelected && !option.isCorrect ? <X size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-danger-text)]" /> : null}
                  </button>
                );
              })}
            </div>
            {answered ? (
              <div
                role="status"
                className={cn(
                  "space-y-2 rounded-xl border p-3.5",
                  results[index] ? "border-[#c7e6d5] bg-[var(--emg-success-bg)]" : "border-[#B42E2A]/30 bg-[#FFF5F5]",
                )}
              >
                <p className="text-xs font-bold leading-relaxed text-[var(--emg-ink)]">{personality}</p>
                <p className="text-xs leading-relaxed text-[var(--emg-ink)]">{current.verificationLines.join(" ")}</p>
                {index < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={next}
                    className="relative z-10 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-4 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] sm:w-auto"
                  >
                    {isEn ? "Next question" : "السؤال اللي بعده ←"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowResult(true)}
                    className="relative z-10 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-4 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] sm:w-auto"
                  >
                    {isEn ? "See your result" : "شوف نتيجتك ←"}
                  </button>
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
