import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Play,
  RotateCcw,
  Scissors,
  Trophy,
} from "lucide-react";
import { feedbackContextFor, getFeedback } from "@/data/egyptianFeedback";
import {
  buildMillionaireRound,
  type MillionaireCategoryFilter,
  type MillionaireDifficulty,
  type MillionaireQuestion,
} from "@/data/millionaireBank";
import { logMistake, type MistakeLogEntry } from "@/utils/mistakeLog";
import { cn } from "@/utils/cn";
import WrongAnswerLessonLinks from "@/components/review/WrongAnswerLessonLinks";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   اختبر ذاكرتك المحاسبية — 12-question renewable memory game.
   Exactly 12 questions per round: 4 easy, 4 medium, 4 hard.
   A wrong answer never ends the round: the mistake is explained, logged
   to the unified mistake log, and the learner continues to the end.
   Internal technical ids keep the 'millionaire' naming on purpose.
   ========================================================================== */

const GAME_TITLE_AR = "اختبر ذاكرتك المحاسبية";

const CATEGORY_OPTIONS: { id: MillionaireCategoryFilter; ar: string; en: string }[] = [
  { id: "random", ar: "عشوائي", en: "Random" },
  { id: "term", ar: "مصطلح", en: "Term" },
  { id: "excel", ar: "دالة Excel", en: "Excel Function" },
  { id: "entry", ar: "قيد", en: "Entry" },
  { id: "balance", ar: "توازن", en: "Balance" },
];

const DIFFICULTY_LABEL: Record<MillionaireDifficulty, { ar: string; en: string }> = {
  easy: { ar: "سهل", en: "Easy" },
  medium: { ar: "متوسط", en: "Medium" },
  hard: { ar: "صعب", en: "Hard" },
};

type Screen = "setup" | "playing" | "result";

export default function MillionaireGame({
  api,
  onClose,
}: {
  api: AppApi;
  onClose?: () => void;
}) {
  const { state, isEn } = api;
  const tone = state.explanationTone;

  const [screen, setScreen] = useState<Screen>("setup");
  const [category, setCategory] = useState<MillionaireCategoryFilter>("random");
  const [round, setRound] = useState<MillionaireQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [fiftyUsed, setFiftyUsed] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);
  const [roundMistakes, setRoundMistakes] = useState<MistakeLogEntry[]>([]);
  const [personality, setPersonality] = useState("");
  const recentKeysRef = useRef<string[]>([]);

  const current = round[index] as MillionaireQuestion | undefined;
  const answered = selected !== null;
  const correctCount = results.filter(Boolean).length;

  const startRound = (nextCategory: MillionaireCategoryFilter = category) => {
    const questions = buildMillionaireRound(nextCategory, recentKeysRef.current);
    recentKeysRef.current = questions.map((question) => question.dedupKey);
    setRound(questions);
    setIndex(0);
    setSelected(null);
    setEliminated([]);
    setFiftyUsed(false);
    setResults([]);
    setRoundMistakes([]);
    setPersonality("");
    setScreen("playing");
  };

  const answer = (optionIndex: number) => {
    if (!current || answered) return;
    const correct = optionIndex === current.correctIndex;
    setSelected(optionIndex);
    setResults((previous) => [...previous, correct]);
    if (correct) {
      setPersonality(getFeedback("correct", tone, isEn));
      return;
    }
    const entry = logMistake({
      dedupKey: current.dedupKey,
      source: "millionaire",
      category: current.category,
      titleAr: current.titleAr,
      wrongChoiceText: current.options[optionIndex],
      correctAnswerText: current.options[current.correctIndex],
      explanationAr: current.explanationAr,
      lessonId: current.lessonId,
      excelFunctionId: current.excelFunctionId,
      termId: current.termId,
    });
    setRoundMistakes((previous) => [...previous, entry]);
    setPersonality(
      getFeedback("wrong", tone, isEn, feedbackContextFor(current.category, current.questionAr)),
    );
  };

  const next = () => {
    if (index >= round.length - 1) {
      setScreen("result");
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
    setEliminated([]);
    setPersonality("");
  };

  const useFifty = () => {
    if (!current || fiftyUsed || answered) return;
    const wrong = current.options
      .map((_, optionIndex) => optionIndex)
      .filter((optionIndex) => optionIndex !== current.correctIndex)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    setEliminated(wrong);
    setFiftyUsed(true);
  };

  const difficultyStats = (["easy", "medium", "hard"] as MillionaireDifficulty[]).map(
    (difficulty) => ({
      difficulty,
      correct: round.filter(
        (question, questionIndex) =>
          question.difficulty === difficulty && results[questionIndex],
      ).length,
      total: round.filter((question) => question.difficulty === difficulty).length,
    }),
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-white">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#047857] text-white" aria-hidden="true">
            <Trophy size={19} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold leading-snug text-[var(--emg-ink)]">{GAME_TITLE_AR}</h2>
            <p className="text-[11px] leading-relaxed text-[var(--emg-muted)]">
              {isEn ? "12 questions · 4 easy, 4 medium, 4 hard" : "12 سؤالًا · 4 سهل و4 متوسط و4 صعب"}
            </p>
          </div>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--emg-border)] bg-white px-3 text-xs font-bold text-[var(--emg-brand)] transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
          >
            <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100" />
            {isEn ? "Back to challenges" : "رجوع للتحديات"}
          </button>
        ) : null}
      </div>

      <div className="p-4 sm:p-5">
        {screen === "setup" ? (
          <div className="space-y-4">
            <div>
              <p className="emg-label">{isEn ? "Choose a category" : "اختار الفئة"}</p>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={isEn ? "Question category" : "فئة الأسئلة"}>
                {CATEGORY_OPTIONS.map((option) => {
                  const active = category === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(option.id)}
                      className={cn(
                        "relative z-10 min-h-10 cursor-pointer rounded-full border px-3.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                        active
                          ? "border-[#047857] bg-[#047857] text-white"
                          : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                      )}
                    >
                      {isEn ? option.en : option.ar}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="max-w-[52ch] text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "Fresh questions every round. A wrong answer is explained and saved to your mistake log, and you keep going until question 12."
                : "أسئلة متجددة في كل جولة. الإجابة الغلط هتتشرح لك وتتسجل في سجل أخطائك، وهتكمّل لحد السؤال 12."}
            </p>
            <button
              type="button"
              onClick={() => startRound()}
              className="relative z-10 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-sm font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] sm:w-auto"
            >
              <Play size={16} aria-hidden="true" />
              {isEn ? "Start the round" : "ابدأ الجولة"}
            </button>
          </div>
        ) : screen === "playing" && current ? (
          <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[1fr_170px]">
            {/* Question column */}
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="num-tabular emg-badge" dir="ltr">
                  {index + 1} / {round.length}
                </span>
                <span className="emg-badge emg-badge-gold">
                  {isEn ? DIFFICULTY_LABEL[current.difficulty].en : DIFFICULTY_LABEL[current.difficulty].ar}
                </span>
                <span className="num-tabular ms-auto text-xs font-bold text-[var(--emg-muted)]" dir="ltr">
                  {correctCount} / {round.length}
                </span>
              </div>

              <div>
                <p className="text-sm font-bold leading-relaxed text-[var(--emg-ink)]">{current.titleAr}</p>
                <p className="num-tabular mt-1 whitespace-pre-line text-sm leading-relaxed text-[var(--emg-ink)]">{current.questionAr}</p>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {current.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === current.correctIndex;
                  const isSelected = optionIndex === selected;
                  const isEliminated = eliminated.includes(optionIndex);
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      disabled={answered || isEliminated}
                      onClick={() => answer(optionIndex)}
                      className={cn(
                        "flex min-h-12 w-full items-start gap-2 rounded-xl border p-3 text-start text-xs font-semibold leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
                        !answered && !isEliminated && "cursor-pointer border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/50 active:scale-[0.99]",
                        isEliminated && "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-muted)] opacity-40",
                        answered && isCorrect && "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-ink)]",
                        answered && isSelected && !isCorrect && "border-[var(--emg-danger)] bg-[#FDECEC] text-[var(--emg-ink)]",
                        answered && !isSelected && !isCorrect && "border-[var(--emg-border)] bg-white text-[var(--emg-muted)] opacity-70",
                      )}
                    >
                      <span className="num-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] text-[10px] font-bold text-[var(--emg-brand)]" dir="ltr">
                        {optionIndex + 1}
                      </span>
                      <span className="num-tabular min-w-0 flex-1 break-words">{option}</span>
                      {answered && isCorrect ? <Check size={15} aria-hidden="true" className="emg-badge-pop mt-0.5 shrink-0 text-[var(--emg-success)]" /> : null}
                      {answered && isSelected && !isCorrect ? <AlertTriangle size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-danger-text)]" /> : null}
                    </button>
                  );
                })}
              </div>

              {!answered ? (
                <button
                  type="button"
                  onClick={useFifty}
                  disabled={fiftyUsed}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border border-[#ead9b8] bg-[var(--emg-warning-bg)] px-3.5 text-xs font-bold text-[#6E4E1F] transition hover:border-[#D6AD73] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Scissors size={14} aria-hidden="true" />
                  {isEn ? "Remove two answers 50:50" : "حذف إجابتين 50:50"}
                  <span className="text-[10px] font-semibold">
                    {fiftyUsed ? (isEn ? "· Used" : "· اتستخدمت") : isEn ? "· Once per round" : "· مرة واحدة في الجولة"}
                  </span>
                </button>
              ) : (
                <div
                  role="status"
                  className={cn(
                    "space-y-2 rounded-xl border p-3.5",
                    results[index]
                      ? "border-[#c7e6d5] bg-[var(--emg-success-bg)]"
                      : "border-[var(--emg-danger)] bg-[#FDECEC]",
                  )}
                >
                  <p className="text-xs font-bold leading-relaxed text-[var(--emg-ink)]">{personality}</p>
                  {!results[index] ? (
                    <p className="num-tabular text-xs leading-relaxed text-[var(--emg-ink)]">
                      <span className="font-bold text-[var(--emg-danger-text)]">{isEn ? "Correct answer: " : "الإجابة الصحيحة: "}</span>
                      {current.options[current.correctIndex]}
                    </p>
                  ) : null}
                  <p className="text-xs leading-relaxed text-[var(--emg-ink)]">{current.explanationAr}</p>
                  <button
                    type="button"
                    onClick={next}
                    className="relative z-10 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-4 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] sm:w-auto"
                  >
                    {index >= round.length - 1
                      ? isEn
                        ? "See your result"
                        : "شوف نتيجتك ←"
                      : isEn
                        ? "Continue to the next question"
                        : "كمّل السؤال اللي بعده ←"}
                  </button>
                </div>
              )}
            </div>

            {/* 12-step ladder: compact grid on mobile, side rail on desktop */}
            <div className="order-first lg:order-none">
              <ol className="grid grid-cols-6 gap-1 lg:grid-cols-3" aria-label={isEn ? "Round progress" : "تقدم الجولة"}>
                {round.map((question, questionIndex) => {
                  const done = questionIndex < results.length;
                  const isCurrent = questionIndex === index;
                  return (
                    <li
                      key={question.id + questionIndex}
                      aria-current={isCurrent ? "step" : undefined}
                      className={cn(
                        "num-tabular flex h-8 items-center justify-center rounded-lg border text-[10px] font-bold",
                        isCurrent && "relative z-10 border-[#047857] bg-[#047857] text-white",
                        !isCurrent && done && results[questionIndex] && "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-success)]",
                        !isCurrent && done && !results[questionIndex] && "border-[#f3c9c7] bg-[#FDECEC] text-[var(--emg-danger-text)]",
                        !isCurrent && !done && "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-muted)]",
                      )}
                      dir="ltr"
                    >
                      {questionIndex + 1}
                    </li>
                  );
                })}
              </ol>
              <p className="mt-1.5 hidden text-center text-[10px] font-semibold text-[var(--emg-muted)] lg:block">
                {isEn ? "Questions 1-12" : "الأسئلة 1-12"}
              </p>
            </div>
          </div>
        ) : (
          /* Result screen */
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-1.5 py-2 text-center">
              <Trophy size={34} aria-hidden="true" className="emg-badge-pop text-[#047857]" />
              <p className="num-tabular text-3xl font-bold text-[var(--emg-ink)]" dir="ltr">
                {correctCount} / {round.length}
              </p>
              <p className="text-sm font-bold text-[var(--emg-ink)]">
                {getFeedback(correctCount >= 10 ? "mastery" : correctCount >= 6 ? "reviewSuccess" : "journeyProgress", tone, isEn)}
              </p>
            </div>

            <div className="grid gap-2 sm:grid-cols-3">
              {difficultyStats.map((stat) => (
                <div key={stat.difficulty} className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                  <p className="text-[11px] font-bold text-[var(--emg-muted)]">
                    {isEn ? DIFFICULTY_LABEL[stat.difficulty].en : DIFFICULTY_LABEL[stat.difficulty].ar}
                  </p>
                  <p className="num-tabular mt-0.5 text-sm font-bold text-[var(--emg-ink)]" dir="ltr">
                    {stat.correct} / {stat.total}
                  </p>
                  <div className="emg-progress-track mt-1.5 h-1.5">
                    <span
                      className="emg-progress-fill"
                      style={{ transform: `scaleX(${stat.total > 0 ? stat.correct / stat.total : 0})` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {roundMistakes.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-bold text-[var(--emg-ink)]">
                  {isEn ? "Mistakes from this round (saved to your mistake log)" : "أخطاء الجولة دي (اتسجلت في سجل أخطائك)"}
                </p>
                <ul className="space-y-2">
                  {roundMistakes.map((mistake) => (
                    <li key={mistake.id + mistake.lastWrongAt} className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3 text-xs leading-relaxed">
                      <p className="font-bold text-[#B42E2A]">{mistake.titleAr}</p>
                      <p className="num-tabular mt-1 text-[var(--emg-ink)]">
                        <span className="font-bold">{isEn ? "Your answer: " : "إجابتك: "}</span>
                        {mistake.wrongChoiceText}
                      </p>
                      <p className="num-tabular text-[var(--emg-ink)]">
                        <span className="font-bold text-[var(--emg-success)]">{isEn ? "Correct: " : "الصح: "}</span>
                        {mistake.correctAnswerText}
                      </p>
                      <p className="mt-1 text-[var(--emg-ink)]">{mistake.explanationAr}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="flex items-center gap-1.5 rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3 text-xs font-bold text-[var(--emg-success)]">
                <Check size={14} aria-hidden="true" className="emg-badge-pop" />
                {isEn ? "Clean round — no mistakes logged." : "جولة نظيفة — مفيش أخطاء اتسجلت."}
              </p>
            )}

            <WrongAnswerLessonLinks api={api} lessonIds={roundMistakes.map((mistake) => mistake.lessonId)} />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startRound()}
                className="relative z-10 inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-4 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
              >
                <RotateCcw size={14} aria-hidden="true" />
                {isEn ? "New round with fresh questions" : "جولة جديدة بأسئلة متجددة"}
              </button>
              <button
                type="button"
                onClick={() => setScreen("setup")}
                className="emg-btn emg-btn-secondary min-h-11 cursor-pointer px-4 text-xs"
              >
                {isEn ? "Change category" : "غيّر الفئة"}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
