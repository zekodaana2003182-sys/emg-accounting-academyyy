import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Crosshair,
  Play,
  RotateCcw,
  X,
} from "lucide-react";
import { feedbackContextFor, getFeedback } from "@/data/egyptianFeedback";
import { buildTrapRound, TRAP_PROMPT_AR, type TrapQuestion } from "@/data/trapBank";
import { logMistake, type MistakeLogEntry } from "@/utils/mistakeLog";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   لعبة الفخ — 6 trap-spotting questions (2 easy, 2 medium, 2 hard).
   A wrong pick never ends the round: the trap is revealed calmly in red,
   logged with source 'trap' to the unified mistake log, and play goes on.
   ========================================================================== */

const DIFFICULTY_LABEL: Record<TrapQuestion["difficulty"], { ar: string; en: string }> = {
  easy: { ar: "سهل", en: "Easy" },
  medium: { ar: "متوسط", en: "Medium" },
  hard: { ar: "صعب", en: "Hard" },
};

type Screen = "setup" | "playing" | "result";

export default function TrapGame({
  api,
  onClose,
}: {
  api: AppApi;
  onClose?: () => void;
}) {
  const { state, isEn } = api;
  const tone = state.explanationTone;

  const [screen, setScreen] = useState<Screen>("setup");
  const [round, setRound] = useState<TrapQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [roundMistakes, setRoundMistakes] = useState<MistakeLogEntry[]>([]);
  const [personality, setPersonality] = useState("");
  const recentKeysRef = useRef<string[]>([]);

  const current = round[index] as TrapQuestion | undefined;
  const answered = selected !== null;
  const correctCount = results.filter(Boolean).length;

  const startRound = () => {
    const questions = buildTrapRound(recentKeysRef.current);
    recentKeysRef.current = questions.map((question) => question.dedupKey);
    setRound(questions);
    setIndex(0);
    setSelected(null);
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
      source: "trap",
      category: current.category,
      titleAr: current.titleAr,
      wrongChoiceText: current.options[optionIndex],
      correctAnswerText: current.options[current.correctIndex],
      explanationAr: current.trapExplanationAr,
      lessonId: current.lessonId,
      excelFunctionId: current.excelFunctionId,
      termId: current.termId,
    });
    setRoundMistakes((previous) => [...previous, entry]);
    setPersonality(
      getFeedback("wrong", tone, isEn, feedbackContextFor(current.category, current.scenarioAr)),
    );
  };

  const next = () => {
    if (index >= round.length - 1) {
      setScreen("result");
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
    setPersonality("");
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B42E2A] text-white" aria-hidden="true">
            <Crosshair size={19} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold leading-snug text-[var(--emg-ink)]">
              {isEn ? "Trap Game" : "لعبة الفخ"}
            </h2>
            <p className="num-tabular text-[11px] leading-relaxed text-[var(--emg-muted)]">
              {isEn ? "6 trap-spotting questions · 2 easy, 2 medium, 2 hard" : "6 أسئلة اكتشاف أخطاء · 2 سهل و2 متوسط و2 صعب"}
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
            <p className="max-w-[52ch] text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "Every question hides one accounting trap in an entry, a definition, a balance, or an Excel formula. Spot where the trap is and choose the right correction."
                : "كل سؤال مخبّي فخ محاسبي واحد في قيد أو تعريف أو توازن أو صيغة Excel. اكتشف مكان الفخ واختار التصحيح السليم."}
            </p>
            <button
              type="button"
              onClick={startRound}
              className="relative z-10 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-sm font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] sm:w-auto"
            >
              <Play size={16} aria-hidden="true" />
              {isEn ? "Start spotting traps" : "ابدأ اكتشاف الفخاخ"}
            </button>
          </div>
        ) : screen === "playing" && current ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="num-tabular emg-badge" dir="ltr">
                {index + 1} / {round.length}
              </span>
              <span className="emg-badge emg-badge-gold">
                {isEn ? DIFFICULTY_LABEL[current.difficulty].en : DIFFICULTY_LABEL[current.difficulty].ar}
              </span>
              <ol className="ms-auto flex gap-1" aria-label={isEn ? "Round progress" : "تقدم الجولة"}>
                {round.map((question, questionIndex) => (
                  <li
                    key={question.id + questionIndex}
                    aria-current={questionIndex === index ? "step" : undefined}
                    className={cn(
                      "num-tabular flex h-6 w-6 items-center justify-center rounded-md border text-[9px] font-bold",
                      questionIndex === index && "relative z-10 border-[#047857] bg-[#047857] text-white",
                      questionIndex < results.length && results[questionIndex] && "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-success)]",
                      questionIndex < results.length && !results[questionIndex] && "border-[#f3c9c7] bg-[#FDECEC] text-[var(--emg-danger-text)]",
                      questionIndex > index && "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-muted)]",
                    )}
                    dir="ltr"
                  >
                    {questionIndex + 1}
                  </li>
                ))}
              </ol>
            </div>

            {/* The trapped document / entry / formula */}
            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#B42E2A]">
                <AlertTriangle size={13} aria-hidden="true" />
                {isEn ? "Something here is a trap…" : "فيه فخ مستخبي هنا…"}
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm font-semibold leading-relaxed text-[var(--emg-ink)]">
                {current.scenarioAr}
              </p>
              {current.scenarioLtr ? (
                <p
                  dir="ltr"
                  className="num-tabular mt-2 overflow-x-auto whitespace-nowrap rounded-lg border border-[var(--emg-border)] bg-white px-3 py-2 font-mono text-xs font-bold text-[#065F46]"
                >
                  {current.scenarioLtr}
                </p>
              ) : null}
            </div>

            <p className="text-sm font-bold text-[var(--emg-ink)]">
              {isEn ? "Where is the trap? Choose the right diagnosis or correction." : TRAP_PROMPT_AR}
            </p>

            <div className="grid gap-2 sm:grid-cols-2">
              {current.options.map((option, optionIndex) => {
                const isCorrect = optionIndex === current.correctIndex;
                const isSelected = optionIndex === selected;
                return (
                  <button
                    key={optionIndex}
                    type="button"
                    disabled={answered}
                    onClick={() => answer(optionIndex)}
                    className={cn(
                      "flex min-h-12 w-full items-start gap-2 rounded-xl border p-3 text-start text-xs font-semibold leading-relaxed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
                      !answered && "cursor-pointer border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/50 active:scale-[0.99]",
                      answered && isCorrect && "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-ink)]",
                      answered && isSelected && !isCorrect && "border-[var(--emg-danger)] bg-[#FDECEC] text-[var(--emg-ink)]",
                      answered && !isSelected && !isCorrect && "border-[var(--emg-border)] bg-white text-[var(--emg-muted)] opacity-70",
                    )}
                  >
                    <span className="num-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] text-[10px] font-bold text-[var(--emg-brand)]" dir="ltr">
                      {optionIndex + 1}
                    </span>
                    <span className="min-w-0 flex-1 break-words">{option}</span>
                    {answered && isCorrect ? <Check size={15} aria-hidden="true" className="emg-badge-pop mt-0.5 shrink-0 text-[var(--emg-success)]" /> : null}
                    {answered && isSelected && !isCorrect ? <X size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-danger-text)]" /> : null}
                  </button>
                );
              })}
            </div>

            {answered ? (
              <div
                role="status"
                className={cn(
                  "space-y-2 rounded-xl border p-3.5",
                  results[index]
                    ? "border-[#c7e6d5] bg-[var(--emg-success-bg)]"
                    : "border-[#B42E2A]/30 bg-[#FFF5F5]",
                )}
              >
                {!results[index] ? (
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#B42E2A]">
                    <AlertTriangle size={14} aria-hidden="true" className="emg-alert-shake shrink-0" />
                    {isEn ? "You fell into the trap" : "وقعت في الفخ"}
                  </p>
                ) : null}
                <p className="text-xs font-bold leading-relaxed text-[var(--emg-ink)]">{personality}</p>
                <p className="text-xs leading-relaxed text-[var(--emg-ink)]">{current.trapExplanationAr}</p>
                {!results[index] ? (
                  <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
                    <span className="font-bold text-[var(--emg-success)]">{isEn ? "Right correction: " : "التصحيح السليم: "}</span>
                    {current.options[current.correctIndex]}
                  </p>
                ) : null}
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
                      ? "Continue to the next trap"
                      : "كمّل الفخ اللي بعده ←"}
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-1.5 py-2 text-center">
              <Crosshair size={34} aria-hidden="true" className="emg-badge-pop text-[#047857]" />
              <p className="num-tabular text-3xl font-bold text-[var(--emg-ink)]" dir="ltr">
                {correctCount} / {round.length}
              </p>
              <p className="text-sm font-bold text-[var(--emg-ink)]">
                {getFeedback(correctCount >= 5 ? "mastery" : correctCount >= 3 ? "reviewSuccess" : "journeyProgress", tone, isEn)}
              </p>
            </div>

            {roundMistakes.length > 0 ? (
              <div className="space-y-2">
                <p className="text-xs font-bold text-[var(--emg-ink)]">
                  {isEn ? "Traps you fell into (saved to your mistake log)" : "الفخاخ اللي وقعت فيها (اتسجلت في سجل أخطائك)"}
                </p>
                <ul className="space-y-2">
                  {roundMistakes.map((mistake) => (
                    <li key={mistake.id + mistake.lastWrongAt} className="rounded-xl border border-[#B42E2A]/30 bg-[#FFF5F5] p-3 text-xs leading-relaxed">
                      <p className="font-bold text-[#B42E2A]">{mistake.titleAr}</p>
                      <p className="mt-1 text-[var(--emg-ink)]">
                        <span className="font-bold text-[var(--emg-success)]">{isEn ? "Correction: " : "التصحيح: "}</span>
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
                {isEn ? "You dodged every trap this round." : "عدّيت كل الفخاخ في الجولة دي."}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={startRound}
                className="relative z-10 inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-4 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
              >
                <RotateCcw size={14} aria-hidden="true" />
                {isEn ? "New round" : "جولة جديدة"}
              </button>
              {onClose ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="emg-btn emg-btn-secondary min-h-11 cursor-pointer px-4 text-xs"
                >
                  {isEn ? "Back to challenges" : "رجوع للتحديات"}
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
