import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  ChevronRight,
  Clock,
  GraduationCap,
  Languages,
  Lightbulb,
  Moon,
  SkipForward,
  Sparkles,
  Sun,
  Target,
  UserRound,
  X,
} from "lucide-react";
import ZeroSumLogo from "@/components/common/ZeroSumLogo";
import { useTheme } from "@/utils/theme";
import {
  DAILY_TIME_OPTIONS,
  DIAGNOSTIC_QUESTIONS,
  LANGUAGE_OPTIONS,
  STARTING_TRACKS,
  TONE_GREETINGS,
  TONE_OPTIONS,
  routeDiagnosticScore,
  toneText,
} from "@/data/onboardingContent";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { ExplanationTone, LearningLanguageMode, UserStartingTrack } from "@/types/domain";

/* ==========================================================================
   3-step onboarding wizard + exact 5-question diagnostic quiz.
   Step 1 → track choice, Step 2 → quiz (rusty grad / retake), Step 3 → profile.
   ========================================================================== */

interface OnboardingFlowProps {
  api: AppApi;
  mode: "initial" | "retake";
  onExit?: () => void;
}

const TONE_PREVIEW: Record<ExplanationTone, { colleague: string; calm_lecturer: string; direct_pro: string }> = {
  colleague: {
    colleague: "هنشوف القيد سوا خطوة بخطوة ومن غير تعقيد.",
    calm_lecturer: "",
    direct_pro: "",
  },
  calm_lecturer: {
    colleague: "",
    calm_lecturer: "سأشرح لك القاعدة بأسلوب هادئ ومنظّم قبل التطبيق.",
    direct_pro: "",
  },
  direct_pro: {
    colleague: "",
    calm_lecturer: "",
    direct_pro: "Dr / Cr — نقطة واحدة، مثال عملي، ومصطلح إنجليزي مباشر.",
  },
};

function TonePreview({ tone }: { tone: ExplanationTone }) {
  return (
    <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
      {toneText(tone, TONE_PREVIEW[tone])}
    </p>
  );
}

export default function OnboardingFlow({ api, mode, onExit }: OnboardingFlowProps) {
  const { state, isEn, patchState, addAudit, showToast } = api;

  const [step, setStep] = useState<1 | 2 | 3>(mode === "retake" ? 2 : 1);
  const [selectedTrack, setSelectedTrack] = useState<UserStartingTrack | null>(state.startingTrack);
  const [quizIndex, setQuizIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizPhase, setQuizPhase] = useState<"answering" | "result">("answering");
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [nameDraft, setNameDraft] = useState(state.learnerName);

  const question = DIAGNOSTIC_QUESTIONS[quizIndex];
  const isLastQuestion = quizIndex === DIAGNOSTIC_QUESTIONS.length - 1;
  const isCorrectChoice = chosen !== null && chosen === question.correctIndex;
  const routing = useMemo(() => routeDiagnosticScore(score ?? 0), [score]);

  /* ---------------------------- Step 1 ---------------------------- */

  const chooseTrack = (track: UserStartingTrack) => {
    setSelectedTrack(track);
    if (track === "absolute_beginner") {
      patchState({
        startingTrack: track,
        activeJourneyPathway: "pre_employment",
        beginnerMode: true,
        recommendedStartLevel: 0,
      });
      setStep(3);
      return;
    }
    if (track === "working_accountant") {
      patchState({
        startingTrack: track,
        activeJourneyPathway: "post_employment",
        beginnerMode: false,
        recommendedStartLevel: 2,
      });
      setStep(3);
      return;
    }
    patchState({ startingTrack: track, activeJourneyPathway: "pre_employment" });
    setQuizIndex(0);
    setChosen(null);
    setAnswers({});
    setQuizCompleted(false);
    setScore(null);
    setQuizPhase("answering");
    setStep(2);
  };

  /* ---------------------------- Quiz ---------------------------- */

  const chooseAnswer = (index: number) => {
    if (chosen !== null) return;
    setChosen(index);
    setAnswers((previous) => ({ ...previous, [quizIndex]: index }));
  };

  const advanceQuiz = () => {
    if (chosen === null) return;
    if (!isLastQuestion) {
      setQuizIndex((index) => index + 1);
      setChosen(null);
      return;
    }
    const finalScore = DIAGNOSTIC_QUESTIONS.reduce(
      (total, item, index) => total + (answers[index] === item.correctIndex ? 1 : 0),
      0,
    );
    const nextRouting = routeDiagnosticScore(finalScore);
    setScore(finalScore);
    setQuizCompleted(true);
    setQuizPhase("result");
    patchState({
      diagnosticScore: finalScore,
      recommendedStartLevel: nextRouting.recommendedStartLevel,
      beginnerMode: nextRouting.beginnerMode,
    });
    addAudit({
      actionType: "onboarding_completed",
      summaryAr: `اكتمل الاختبار التشخيصي — النتيجة ${finalScore} من 5`,
      beforeValue: state.diagnosticScore === null ? "غير محدد" : String(state.diagnosticScore),
      afterValue: `${finalScore}/5`,
    });
    showToast("تم حساب نتيجتك التشخيصية", "success");
  };

  /* ---------------------------- Step 3 / finish ---------------------------- */

  const finish = () => {
    patchState({ onboardingCompleted: true, learnerName: nameDraft.trim() });
    addAudit({
      actionType: "onboarding_completed",
      summaryAr:
        mode === "retake"
          ? "تمت إعادة الاختبار التشخيصي وحفظ الإعدادات"
          : "اكتملت إعدادات الرحلة — دخول رحلتي",
      beforeValue: String(state.onboardingCompleted),
      afterValue: "true",
    });
    showToast(mode === "retake" ? "تم حفظ الإعدادات" : "أهلًا بك في رحلتك", "success");
    onExit?.();
  };

  const skipToDashboard = () => {
    patchState({ onboardingCompleted: true });
    addAudit({
      actionType: "onboarding_completed",
      summaryAr: "تخطي إعداد الرحلة والدخول مباشرة لرحلتي",
      beforeValue: "false",
      afterValue: "true",
    });
    showToast("تم الدخول مباشرة إلى رحلتي", "info");
    onExit?.();
  };

  const goBack = () => {
    if (step === 1) return;
    if (step === 2) {
      if (mode === "retake") onExit?.();
      else setStep(1);
      return;
    }
    if (quizCompleted) {
      setStep(2);
      setQuizPhase("result");
      return;
    }
    if ((selectedTrack ?? state.startingTrack) === "absolute_beginner") {
      // The diagnostic was auto-skipped for a beginner: "Back" opens it normally.
      setQuizIndex(0);
      setChosen(null);
      setAnswers({});
      setQuizCompleted(false);
      setScore(null);
      setQuizPhase("answering");
      setStep(2);
      return;
    }
    setStep(1);
  };

  /* Step 2 (diagnostic) is skipped for "first time hearing about accounting":
     say so explicitly at the top of step 3. */
  const diagnosticSkipped =
    mode !== "retake" &&
    step === 3 &&
    !quizCompleted &&
    (selectedTrack ?? state.startingTrack) === "absolute_beginner";

  const progress = (step / 3) * 100;
  const tone = state.explanationTone;

  const trackSummary =
    selectedTrack || state.startingTrack
      ? STARTING_TRACKS.find((item) => item.value === (selectedTrack ?? state.startingTrack))
      : undefined;

  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const themeLabel = isDark
    ? "التبديل إلى الوضع الفاتح"
    : "التبديل إلى الوضع الداكن";

  return (
    <div className="min-h-dvh w-full bg-[var(--emg-bg)]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1920px] flex-col px-4 py-4 sm:px-6 sm:py-6 lg:px-10 xl:px-12">
        {/* Header */}
        <div className="emg-card flex items-center gap-3 p-3">
          <ZeroSumLogo size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] leading-tight text-[var(--emg-muted)]">
              {isEn ? "From Zero to Professional Accountant" : "من الصفر إلى محاسب محترف"}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            aria-pressed={isDark}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[var(--emg-brand)] transition-colors hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--emg-secondary)]/40 active:scale-95"
          >
            {isDark ? (
              <Sun size={18} aria-hidden="true" />
            ) : (
              <Moon size={18} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="emg-btn emg-btn-ghost min-h-11 px-2 text-xs"
            onClick={mode === "retake" ? onExit : skipToDashboard}
          >
            {mode === "retake" ? (
              <>
                <X size={15} aria-hidden="true" />
                {isEn ? "Close" : "إغلاق"}
              </>
            ) : (
              <>
                <SkipForward size={15} aria-hidden="true" />
                {isEn ? "Skip to dashboard" : "تخطي والدخول"}
              </>
            )}
          </button>
        </div>

        {/* Progress */}
        <div className="mt-3 px-1">
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[var(--emg-muted)]">
            <span>
              {isEn
                ? `Step ${step} of 3`
                : `الخطوة ${step} من 3`}
            </span>
            <span className="num-tabular" dir="ltr">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="emg-progress-track">
            <span className="emg-progress-fill" style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
        </div>

        {/* Back */}
        <div className="mt-2 flex min-h-11 items-center">
          <button
            type="button"
            className="emg-btn emg-btn-ghost min-h-11 px-2 text-xs"
            onClick={goBack}
            disabled={step === 1}
          >
            {isEn ? "Back" : "رجوع"}
            <ArrowRight size={14} aria-hidden="true" className="rtl:rotate-180" />
          </button>
        </div>

        {/* Content */}
        <div key={step} className="fade-slide mt-1 flex-1">
          {step === 1 ? (
            <section className="emg-card emg-card-pad">
              <div className="mb-4">
                <span className="emg-badge emg-badge-gold">
                  <Sparkles size={11} aria-hidden="true" />
                  {isEn ? "Start here" : "ابدأ من هنا"}
                </span>
                <h1 className="mt-2 text-xl font-bold leading-snug text-[var(--emg-ink)] sm:text-2xl">
                  {isEn
                    ? "Which one describes you today?"
                    : "إيه اللي بيصفك دلوقتي؟"}
                </h1>
                <p className="mt-1 text-sm text-[var(--emg-muted)]">
                  {isEn
                    ? "Choose your starting point. You can change everything later from My Profile."
                    : "اختار نقطة البداية، وكل حاجة تقدر تعدّلها بعدها من تبويب ملفي."}
                </p>
              </div>

              <div className="space-y-2.5">
                {STARTING_TRACKS.map((track) => {
                  const active = (selectedTrack ?? state.startingTrack) === track.value;
                  const Icon =
                    track.value === "absolute_beginner"
                      ? BookOpen
                      : track.value === "rusty_grad"
                        ? GraduationCap
                        : Briefcase;
                  return (
                    <button
                      key={track.value}
                      type="button"
                      onClick={() => chooseTrack(track.value)}
                      className={cn(
                        "flex min-h-16 w-full items-start gap-3 rounded-xl border p-3 text-start transition-colors",
                        active
                          ? "border-[var(--emg-brand)] bg-[var(--emg-surface-alt)]"
                          : "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                      )}
                    >
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          background: active ? "var(--emg-brand)" : "var(--emg-surface-alt)",
                          color: active ? "#FFFFFF" : "var(--emg-brand)",
                        }}
                        aria-hidden="true"
                      >
                        <Icon size={19} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-[var(--emg-ink)]">
                          {isEn ? track.labelEn : track.labelAr}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--emg-muted)]">
                          {isEn ? track.descriptionEn : track.descriptionAr}
                        </span>
                      </span>
                      <ChevronRight
                        size={18}
                        className="mt-3 shrink-0 text-[var(--emg-muted)] rtl:rotate-180"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              <div className="emg-banner-info mt-4">
                {isEn
                  ? "Learning works fully on this device without signing in; a cloud account is optional to sync your progress across devices."
                  : "التعلّم متاح بالكامل محليًا بدون تسجيل دخول، والحساب السحابي اختياري لمزامنة تقدّمك بين أجهزتك."}
              </div>
            </section>
          ) : null}

          {step === 2 && quizPhase === "answering" ? (
            <section className="emg-card emg-card-pad">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="emg-badge">
                  <Target size={11} aria-hidden="true" />
                  {isEn ? "Diagnostic quiz" : "الاختبار التشخيصي"}
                </span>
                <span className="num-tabular text-[11px] font-semibold text-[var(--emg-muted)]" dir="ltr">
                  {quizIndex + 1} / {DIAGNOSTIC_QUESTIONS.length}
                </span>
              </div>
              <div className="emg-progress-track mb-4">
                <span
                  className="emg-progress-fill"
                  style={{
                    transform: `scaleX(${(quizIndex + 1) / DIAGNOSTIC_QUESTIONS.length})`,
                  }}
                />
              </div>

              <h1
                key={`prompt-${quizIndex}`}
                className="num-tabular fade-slide text-base font-bold leading-relaxed text-[var(--emg-ink)]"
              >
                {isEn ? question.promptEn : question.promptAr}
              </h1>

              <div key={`options-${quizIndex}`} className="fade-slide mt-4 space-y-2">
                {question.options.map((option, index) => {
                  const isChosen = chosen === index;
                  const isCorrectOption = index === question.correctIndex;
                  const revealed = chosen !== null;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => chooseAnswer(index)}
                      disabled={revealed}
                      className={cn(
                        "flex min-h-16 w-full items-center gap-3 rounded-xl border p-3 text-start transition-colors",
                        !revealed && "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                        revealed && isCorrectOption && "border-[var(--emg-success)] bg-[var(--emg-success-bg)]",
                        revealed && isChosen && !isCorrectOption && "border-[var(--emg-danger)] bg-[#FDECEC]",
                        revealed && !isChosen && !isCorrectOption && "border-[var(--emg-border)] bg-[var(--emg-surface)] opacity-70",
                      )}
                    >
                      <span
                        className="num-tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold"
                        style={{
                          borderColor: "var(--emg-border)",
                          background: "var(--emg-surface)",
                          color: "var(--emg-brand)",
                        }}
                        dir="ltr"
                      >
                        {option.id}
                      </span>
                      <span className="num-tabular min-w-0 flex-1 text-sm font-semibold leading-relaxed text-[var(--emg-ink)]">
                        {isEn ? option.labelEn : option.labelAr}
                      </span>
                      {revealed && isCorrectOption ? (
                        <span className="emg-badge emg-badge-success">
                          <Check size={11} aria-hidden="true" />
                          {isEn ? "Correct" : "صحيحة"}
                        </span>
                      ) : null}
                      {revealed && isChosen && !isCorrectOption ? (
                        <span className="emg-badge emg-badge-danger">
                          <X size={11} aria-hidden="true" />
                          {isEn ? "Your pick" : "اختيارك"}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {chosen !== null ? (
                <div className="fade-in mt-4 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
                      <Lightbulb size={14} aria-hidden="true" className="text-[var(--emg-warning)]" />
                      {isEn ? "Explanation" : "الشرح"}
                    </p>
                    <select
                      className="emg-chip h-9 cursor-pointer py-0 text-[11px]"
                      value={tone}
                      onChange={(event) =>
                        patchState({ explanationTone: event.target.value as ExplanationTone })
                      }
                      aria-label={isEn ? "Explanation tone" : "روح الشرح"}
                    >
                      {TONE_OPTIONS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {isEn ? item.labelEn : item.labelAr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p
                    className={cn(
                      "mt-2 flex items-center gap-1.5 text-xs font-bold",
                      isCorrectChoice ? "text-[var(--emg-success)]" : "text-[var(--emg-danger-text)]",
                    )}
                  >
                    {isCorrectChoice ? (
                      <Check size={13} aria-hidden="true" />
                    ) : (
                      <X size={13} aria-hidden="true" />
                    )}
                    {isCorrectChoice
                      ? isEn
                        ? "Correct answer"
                        : "إجابة صحيحة ✓"
                      : isEn
                        ? "Not correct — review the explanation"
                        : "إجابة غير صحيحة — راجع الشرح ⚠"}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--emg-ink)]">
                    {toneText(tone, question.explanation)}
                  </p>
                </div>
              ) : null}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  className="emg-btn emg-btn-primary"
                  onClick={advanceQuiz}
                  disabled={chosen === null}
                >
                  {isLastQuestion
                    ? isEn
                      ? "See result"
                      : "عرض النتيجة"
                    : isEn
                      ? "Next question"
                      : "السؤال التالي"}
                  <ArrowLeft size={16} aria-hidden="true" className="rtl:rotate-180" />
                </button>
              </div>
            </section>
          ) : null}

          {step === 2 && quizPhase === "result" ? (
            <section className="emg-card emg-card-pad">
              <span className="emg-badge emg-badge-success">
                <Check size={11} aria-hidden="true" />
                {isEn ? "Quiz complete" : "اكتمل الاختبار"}
              </span>
              <h1 className="mt-2 text-xl font-bold text-[var(--emg-ink)]">
                {isEn ? "Your diagnostic result" : "نتيجتك التشخيصية"}
              </h1>
              <p className="mt-1 text-sm text-[var(--emg-muted)]">
                {isEn
                  ? "The score only sets your suggested starting level and beginner mode. You can change everything later."
                  : "النتيجة بتحدد المستوى المقترح ووضع المبتدئين بس، وتقدر تعدّل كل حاجة بعدها."}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-center">
                  <p className="text-[11px] font-semibold text-[var(--emg-muted)]">
                    {isEn ? "Score" : "النتيجة"}
                  </p>
                  <p className="num-tabular mt-1 text-2xl font-bold text-[var(--emg-ink)]" dir="ltr">
                    {score ?? 0} / {DIAGNOSTIC_QUESTIONS.length}
                  </p>
                </div>
                <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-center">
                  <p className="text-[11px] font-semibold text-[var(--emg-muted)]">
                    {isEn ? "Suggested level" : "المستوى المقترح"}
                  </p>
                  <p className="num-tabular mt-1 text-2xl font-bold text-[var(--emg-brand)]" dir="ltr">
                    {routing.recommendedStartLevel}
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-1.5">
                {DIAGNOSTIC_QUESTIONS.map((item, index) => {
                  const answered = answers[index];
                  const correct = answered === item.correctIndex;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 rounded-lg border border-[var(--emg-border)] px-2.5 py-2 text-xs"
                    >
                      <span
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                        style={{
                          background: correct ? "var(--emg-success-bg)" : "#FDECEC",
                          color: correct ? "var(--emg-success)" : "var(--emg-danger-text)",
                        }}
                        aria-hidden="true"
                      >
                        {correct ? <Check size={12} /> : <X size={12} />}
                      </span>
                      <span className="num-tabular flex-1 text-[var(--emg-muted)]" dir="ltr">
                        Q{index + 1}
                      </span>
                      <span className={cn("font-semibold", correct ? "text-[var(--emg-success)]" : "text-[var(--emg-danger-text)]")}>
                        {correct
                          ? isEn
                            ? "Correct"
                            : "صحيحة"
                          : isEn
                            ? "Needs revision"
                            : "محتاج مراجعة"}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="emg-banner-info mt-3">
                {score !== null && score <= 2
                  ? isEn
                    ? "Score 0–2 → Level 0, beginner mode ON. Start from the basics."
                    : "نتيجة 0–2 ← المستوى 0، ووضع المبتدئين مفعّل. نبدأ من الأساسيات."
                  : score !== null && score <= 4
                    ? isEn
                      ? "Score 3–4 → Level 1, beginner mode ON. A quick refresher then practice."
                      : "نتيجة 3–4 ← المستوى 1، ووضع المبتدئين مفعّل. مراجعة سريعة وبعدها تطبيق."
                    : isEn
                      ? "Score 5 → Level 2, beginner mode OFF. Go straight to practical work."
                      : "نتيجة 5 ← المستوى 2، ووضع المبتدئين مش مفعّل. نبدأ بالتطبيق العملي مباشرة."}
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  className="emg-btn emg-btn-primary"
                  onClick={() => setStep(3)}
                >
                  {isEn ? "Continue setup" : "متابعة الإعدادات"}
                  <ArrowLeft size={16} aria-hidden="true" className="rtl:rotate-180" />
                </button>
              </div>
            </section>
          ) : null}

          {step === 3 ? (
            <section className="emg-card emg-card-pad">
              {diagnosticSkipped ? (
                <p role="status" data-testid="diagnostic-skipped-note" className="emg-banner-info mb-3">
                  {isEn
                    ? "We skipped the diagnostic test because you are a beginner — you can take it from My Profile ← Retake the diagnostic test"
                    : "اتخطينا الاختبار التشخيصي لأنك مبتدئ — تقدر تعمله من ملفي ← إعادة الاختبار التشخيصي"}
                </p>
              ) : null}
              <span className="emg-badge">
                <UserRound size={11} aria-hidden="true" />
                {isEn ? "Your setup" : "إعداداتك"}
              </span>
              <h1 className="mt-2 text-xl font-bold text-[var(--emg-ink)]">
                {isEn ? "Make the experience yours" : "خلّي التجربة على مزاجك"}
              </h1>

              {trackSummary ? (
                <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs text-[var(--emg-muted)]">
                  <p className="font-bold text-[var(--emg-ink)]">
                    {isEn ? trackSummary.labelEn : trackSummary.labelAr}
                  </p>
                  <p className="mt-0.5">
                    {state.activeJourneyPathway === "pre_employment"
                      ? isEn
                        ? "Track: Pre-Employment"
                        : "المسار: ما قبل التوظيف"
                      : isEn
                        ? "Track: Post-Employment"
                        : "المسار: ما بعد التوظيف"}
                  </p>
                </div>
              ) : (
                <div role="alert" data-testid="starting-point-missing" className="emg-banner-warning mt-3 space-y-2 text-xs leading-relaxed">
                  <p className="font-bold">
                    {isEn ? "You have not picked your starting point yet." : "لسه ما اخترتش «نقطة البداية» — دي اللي بتحدّد منين تبدأ رحلتك."}
                  </p>
                  <button type="button" onClick={() => setStep(1)} className="emg-btn emg-btn-secondary min-h-9 text-[11px]">
                    {isEn ? "Choose my starting point" : "اختار نقطة البداية"}
                  </button>
                </div>
              )}

              {/* Name */}
              <div className="mt-4">
                <label className="emg-label" htmlFor="learner-name">
                  {isEn ? "Learner name (optional)" : "اسم المتعلّم (اختياري)"}
                </label>
                <input
                  id="learner-name"
                  className="emg-input"
                  value={nameDraft}
                  onChange={(event) => setNameDraft(event.target.value.slice(0, 40))}
                  placeholder={isEn ? "e.g. Ahmed" : "مثال: أحمد"}
                  maxLength={40}
                />
              </div>

              {/* Tone */}
              <fieldset className="mt-4">
                <legend className="emg-label">{isEn ? "Explanation tone" : "روح الشرح"}</legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {TONE_OPTIONS.map((option) => {
                    const active = tone === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          patchState({ explanationTone: option.value });
                          addAudit({
                            actionType: "tone_changed",
                            summaryAr: "تم اختيار روح الشرح من الإعداد",
                            beforeValue: tone,
                            afterValue: option.value,
                          });
                        }}
                        aria-pressed={active}
                        className={cn(
                          "rounded-xl border p-3 text-start transition-colors",
                          active
                            ? "border-[var(--emg-brand)] bg-[var(--emg-surface-alt)]"
                            : "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                        )}
                      >
                        <span className="block text-xs font-bold text-[var(--emg-ink)]">
                          {isEn ? option.labelEn : option.labelAr}
                        </span>
                        <TonePreview tone={option.value} />
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Daily time */}
              <fieldset className="mt-4">
                <legend className="emg-label">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock size={13} aria-hidden="true" />
                    {isEn ? "Daily time" : "الوقت اليومي"}
                  </span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {DAILY_TIME_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => patchState({ dailyMinutes: option })}
                      aria-pressed={state.dailyMinutes === option}
                      className="emg-chip"
                      data-active={state.dailyMinutes === option}
                    >
                      <span className="num-tabular" dir="ltr">
                        {option}
                      </span>
                      <span>{isEn ? "min" : "دقيقة"}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Language */}
              <fieldset className="mt-4">
                <legend className="emg-label">
                  <span className="inline-flex items-center gap-1.5">
                    <Languages size={13} aria-hidden="true" />
                    {isEn ? "Language & direction" : "اللغة واتجاه الواجهة"}
                  </span>
                </legend>
                <div className="grid gap-2">
                  {LANGUAGE_OPTIONS.map((option) => {
                    const active = state.languageMode === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          patchState({ languageMode: option.value as LearningLanguageMode });
                          addAudit({
                            actionType: "language_changed",
                            summaryAr: "تم تغيير لغة الواجهة واتجاهها",
                            beforeValue: state.languageMode,
                            afterValue: option.value,
                          });
                        }}
                        aria-pressed={active}
                        className={cn(
                          "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-start transition-colors",
                          active
                            ? "border-[var(--emg-brand)] bg-[var(--emg-surface-alt)]"
                            : "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                        )}
                      >
                        <span className="flex-1 text-xs font-bold text-[var(--emg-ink)]">
                          {isEn ? option.labelEn : option.labelAr}
                        </span>
                        <span className="num-tabular rounded-full border border-[var(--emg-border)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-muted)]" dir="ltr">
                          {option.direction.toUpperCase()}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] text-[var(--emg-muted)]">
                  {isEn
                    ? "Interface direction is RTL (Arabic)."
                    : "اتجاه الواجهة RTL (عربي)."}
                </p>
              </fieldset>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--emg-muted)]">
                  <Sparkles size={13} aria-hidden="true" />
                  {TONE_GREETINGS[tone](nameDraft.trim())}
                </p>
                <button type="button" className="emg-btn emg-btn-primary" onClick={finish}>
                  {mode === "retake"
                    ? isEn
                      ? "Save changes"
                      : "حفظ التغييرات"
                    : isEn
                      ? "Enter my journey"
                      : "ادخل رحلتي"}
                  <ArrowLeft size={16} aria-hidden="true" className="rtl:rotate-180" />
                </button>
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
