import { AsideText } from "@/components/common/BidiText";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ComponentProps } from "react";
import { RichTextLessonScope } from "@/components/learning/RichText";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  Lightbulb,
  Lock,
  RotateCcw,
  Sparkles,
  Target,
  Zap,
  ExternalLink,
} from "lucide-react";
import RichText from "@/components/learning/RichText";
import { ACCOUNT_SHORT_NAME, annotateAccountCodes } from "@/utils/accountLabels";

/** Option text inside a button: glossary markers flattened + Arabic name next to every bare account code. */
const optionText = (text: string) => annotateAccountCodes(text.replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, "$1"));
import AdditionalGuidedPractice from "@/components/learning/AdditionalGuidedPractice";
import PracticeEntryEditor from "@/components/learning/PracticeEntryEditor";
import PracticeFeedback, { PracticeCorrectAnswer } from "@/components/learning/PracticeFeedback";
import SmartReminderBanner from "@/components/common/SmartReminderBanner";
import ConfusingTwinCard from "@/components/learning/ConfusingTwinCard";
import { CONFUSING_TWIN_BY_LESSON } from "@/data/confusingTwins";
import ExplainAnotherWayPanel from "@/components/learning/ExplainAnotherWayPanel";
import LessonStudyGuidePanel from "@/components/learning/LessonStudyGuidePanel";
import { MISCONCEPTION_BY_ID } from "@/data/misconceptions";
import { GLOSSARY_TERMS } from "@/data/glossaryTerms";
import { getLessonStudyGuide } from "@/data/studyGuidesIndex";
import { LESSON_TRACK_FOCUS } from "@/data/lessonTrackFocus";
import { INTERVIEW_QUESTIONS } from "@/data/postGradTracks";
import {
  getDefaultLessonMode,
  resolveTrackMode,
  type LessonViewMode,
} from "@/utils/trackMode";
import {
  ALL_AVAILABLE_LESSONS,
  ALL_AVAILABLE_LESSON_BY_ID,
} from "@/data/curriculumIndex";
import { toneText } from "@/data/onboardingContent";
import { REQUIRED_DISTINCT_CONTEXTS } from "@/engine/masteryEngine";
import { cn } from "@/utils/cn";
import { feedbackContextFor, getFeedback } from "@/data/egyptianFeedback";
import { getLessonUnlock, isLessonMastered } from "@/utils/lessonUnlock";
import { useActivityMinutes } from "@/utils/useActivityMinutes";
import { checkJournalAnswer, checkMcqAnswer, checkNumericAnswer, legacyQuestion, pickQuestion, recordQuestionAttempt } from "@/utils/questionPicker";
import type { JournalAnswerLine, PickedQuestion } from "@/utils/questionBankTypes";
import type { AppApi } from "@/types/ui";
import type {
  LessonDefinition,
  LessonOption,
  ToneCopy,
} from "@/types/lesson";
import type { Misconception } from "@/data/misconceptions";
import type { ExplanationTone } from "@/types/domain";
import { practiceQuestionType, PRACTICE_TYPE_LABELS } from "@/utils/practiceGrading";

/* ==========================================================================
   LessonPlayer — reusable Worked → Faded → Solo → Summary player.
   Stage 3 (Faded) is guided only and never grants mastery.
   Stage 4 (Solo) wires distinct contextIds straight into masteryEngine.
   ========================================================================== */

interface LessonPlayerProps {
  api: AppApi;
  lessonId: string;
  onClose: () => void;
  onNextLesson: (lessonId: string) => void;
}

type Stage = 1 | 2 | 3 | 4 | 5;

const STAGES: { id: Stage; ar: string; en: string; shortAr: string; shortEn: string }[] = [
  { id: 1, ar: "افهم", en: "Understand", shortAr: "افهم", shortEn: "Learn" },
  { id: 2, ar: "محلول", en: "Worked", shortAr: "محلول", shortEn: "Worked" },
  { id: 3, ar: "شبه محلول", en: "Faded", shortAr: "شبه", shortEn: "Faded" },
  { id: 4, ar: "مستقل 2/2", en: "Solo 2/2", shortAr: "مستقل", shortEn: "Solo" },
  { id: 5, ar: "ملخص", en: "Summary", shortAr: "ملخص", shortEn: "Summary" },
];

const GENERIC_WRONG: ToneCopy = {
  colleague:
    "الإجابة دي مش مطابقة للمعطيات. راجع سبب الخطأ والقاعدة تحت، ثم جرّب صيغة أخرى.",
  calm_lecturer:
    "الإجابة غير صحيحة. راجع القاعدة وأعد تطبيقها على المعطيات قبل الاختيار.",
  direct_pro: "Incorrect. Review the rule and the given data before choosing again.",
};

function MisconceptionCard({
  misconception,
  tone,
  isEn,
}: {
  misconception: Misconception;
  tone: ExplanationTone;
  isEn: boolean;
}) {
  return (
    <div className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3">
      <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-danger-text)]">
        <AlertTriangle size={14} aria-hidden="true" />
        {misconception.titleAr}
      </p>
      <div className="mt-2 space-y-2 text-[11px] leading-relaxed text-[var(--emg-ink)]">
        <p>
          <span className="font-bold text-[var(--emg-danger-text)]">
            {isEn ? "Where I went wrong:" : "إنت غلطت فين؟"}
          </span>{" "}
          {toneText(tone, misconception.whereWrong)}
        </p>
        <p>
          <span className="font-bold text-[var(--emg-danger-text)]">
            {isEn ? "Why it's common:" : "ليه ده خطأ شائع؟"}
          </span>{" "}
          {toneText(tone, misconception.whyCommon)}
        </p>
        <p>
          <span className="font-bold text-[var(--emg-success)]">
            {isEn ? "Think it right:" : "فكّر فيها إزاي صح؟"}
          </span>{" "}
          {toneText(tone, misconception.howToThinkRight)}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {misconception.relatedCoaCodes.map((code) => (
          <span key={code} className="num-tabular emg-badge" dir="ltr">
            {code}
          </span>
        ))}
      </div>
    </div>
  );
}

function LessonPlayerInner({
  api,
  lessonId,
  onClose,
  onNextLesson,
}: LessonPlayerProps) {
  const { state, isEn } = api;
  /* Daily goal: real activity minutes inside a lesson (emg_daily_v1). */
  useActivityMinutes(state.dailyMinutes);
  const lesson: LessonDefinition =
    ALL_AVAILABLE_LESSON_BY_ID.get(lessonId) ?? ALL_AVAILABLE_LESSONS[0];
  const tone = state.explanationTone;
  const studyGuide = getLessonStudyGuide(lesson.id);
  const trackMode = resolveTrackMode(state);
  const defaultLessonMode = getDefaultLessonMode(trackMode);
  const trackFocus = LESSON_TRACK_FOCUS[lesson.id];

  const [stage, setStage] = useState<Stage>(1);
  const [modeOverride, setModeOverride] = useState<LessonViewMode | null>(null);
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [fadedAnswerId, setFadedAnswerId] = useState<string | null>(null);
  const [fadedFeedback, setFadedFeedback] = useState<{
    correct: boolean;
    option: LessonOption;
  } | null>(null);
  const [soloTaskIndex, setSoloTaskIndex] = useState(0);
  const [soloOptionId, setSoloOptionId] = useState<string | null>(null);
  const [soloUsedHint, setSoloUsedHint] = useState(false);
  const [soloRevealed, setSoloRevealed] = useState(false);
  const [soloResult, setSoloResult] = useState<{
    statusReasonAr: string;
    justMastered: boolean;
  } | null>(null);
  const [soloCorrect, setSoloCorrect] = useState<boolean | null>(null);
  const [soloAssisted, setSoloAssisted] = useState<boolean | null>(null);
  const [soloExplanation, setSoloExplanation] = useState<ToneCopy | null>(null);
  const [soloPersonality, setSoloPersonality] = useState("");
  const [hintMessage, setHintMessage] = useState("");
  const [pickedQuestion, setPickedQuestion] = useState<PickedQuestion | null>(null);
  const [soloTextAnswer, setSoloTextAnswer] = useState("");
  const [soloSpecificFeedback, setSoloSpecificFeedback] = useState("");
  const attemptSubmitting = useRef(false);
  const [summaryNotice, setSummaryNotice] = useState(false);
  const [objectivesOpen, setObjectivesOpen] = useState(false);
  const [analogyOpen, setAnalogyOpen] = useState(false);
  const [workAngleOpen, setWorkAngleOpen] = useState(false);
  const initializedLesson = useRef<string | null>(null);

  const slotTask = lesson.soloTasks[soloTaskIndex];
  const currentTask = pickedQuestion?.question ?? legacyQuestion(slotTask);
  const lessonProgress = state.skillProgress[lesson.skillId];
  const demonstrated = lessonProgress?.demonstratedContextIds ?? [];
  const mastered = isLessonMastered(lesson, state);
  /* External search: readable (decoded) title + a real Google link built from the
     encoded query — the raw %XX string is never shown on screen. */
  const searchQueryEncoded = encodeURIComponent(lesson.autoSearchQuery);
  const searchUrl = `https://www.google.com/search?q=${searchQueryEncoded}`;
  const searchTitle = (() => {
    try {
      return decodeURIComponent(searchQueryEncoded);
    } catch {
      return lesson.autoSearchQuery;
    }
  })();
  const progressCount = mastered ? REQUIRED_DISTINCT_CONTEXTS : Math.min(
    lesson.soloTasks.filter((task) => demonstrated.includes(task.contextId)).length,
    REQUIRED_DISTINCT_CONTEXTS,
  );

  /* Stage 4 → Summary stays disabled until 2 distinct unassisted contexts are proven. */
  const soloMissing = Math.max(REQUIRED_DISTINCT_CONTEXTS - progressCount, 0);
  const soloBlocksSummary = stage === 4 && !mastered;

  const fadedMisconception =
    fadedFeedback?.option.misconceptionId
      ? MISCONCEPTION_BY_ID.get(fadedFeedback.option.misconceptionId)
      : undefined;

  const soloOption =
    currentTask.type === "mcq" ? currentTask.options.find((option) => option.id === soloOptionId) ?? null : null;
  const soloMisconception =
    soloOption?.misconceptionId
      ? MISCONCEPTION_BY_ID.get(soloOption.misconceptionId)
      : undefined;

  const nextLesson = useMemo(() => {
    const index = ALL_AVAILABLE_LESSONS.findIndex((item) => item.id === lesson.id);
    return ALL_AVAILABLE_LESSONS[index + 1] ?? null;
  }, [lesson.id]);

  const linkedInterviewQuestions = useMemo(() => {
    return INTERVIEW_QUESTIONS.filter((q) => q.relatedLessonId === lesson.id);
  }, [lesson.id]);

  useEffect(() => {
    if (initializedLesson.current === lesson.id) return;
    initializedLesson.current = lesson.id;
    const nextUnproven = lesson.soloTasks.findIndex((task) => !demonstrated.includes(task.contextId));
    const initialSlot = nextUnproven < 0 ? 0 : nextUnproven;
    setStage(1);
    setModeOverride(null);
    setWarmupOpen(false);
    setChallengeOpen(false);
    setFadedAnswerId(null);
    setFadedFeedback(null);
    setSoloTaskIndex(initialSlot);
    setSoloOptionId(null);
    setSoloUsedHint(false);
    setSoloRevealed(false);
    setSoloResult(null);
    setSoloCorrect(null);
    setSoloAssisted(null);
    setSoloExplanation(null);
    setSoloPersonality("");
    setHintMessage("");
    setSoloTextAnswer("");
    setSoloSpecificFeedback("");
    attemptSubmitting.current = false;
    setSummaryNotice(false);
    setPickedQuestion(pickQuestion(lesson, initialSlot));
  }, [lesson]);

  const activeMode: LessonViewMode = modeOverride ?? defaultLessonMode;

  useEffect(() => {
    if (stage === 5 && mastered) {
      api.markLessonCompleted(lesson.id);
    }
  }, [stage, mastered, lesson.id, api.markLessonCompleted]);

  const selectFadedOption = (option: LessonOption) => {
    if (fadedFeedback) return;
    setFadedAnswerId(option.id);
    setFadedFeedback({ correct: option.isCorrect, option });
    api.showToast(getFeedback(option.isCorrect ? "correct" : "wrong", tone, isEn, "concept"), option.isCorrect ? "success" : "error");
  };

  const resetFaded = () => {
    setFadedAnswerId(null);
    setFadedFeedback(null);
  };

  const resetSoloAttempt = () => {
    setSoloOptionId(null);
    setSoloUsedHint(false);
    setSoloRevealed(false);
    setSoloResult(null);
    setSoloCorrect(null);
    setSoloAssisted(null);
    setSoloExplanation(null);
    setSoloPersonality("");
    setHintMessage("");
    setSoloTextAnswer("");
    setSoloSpecificFeedback("");
    attemptSubmitting.current = false;
  };

  const selectSoloTask = (index: number) => {
    if (index === soloTaskIndex && pickedQuestion) return;
    setSoloTaskIndex(index);
    setPickedQuestion(pickQuestion(lesson, index));
    resetSoloAttempt();
  };

  const tryAnotherQuestion = () => {
    setPickedQuestion(pickQuestion(lesson, soloTaskIndex));
    resetSoloAttempt();
  };

  const recordSoloAnswer = (correct: boolean, option?: LessonOption, specificFeedback = "") => {
    // «المحاولة» grows only when an answer is actually submitted (never on reload / re-pick).
    recordQuestionAttempt(lesson.id, slotTask?.contextId);
    if (soloCorrect !== null || !pickedQuestion) return;
    if (attemptSubmitting.current) return;
    attemptSubmitting.current = true;
    const assisted = soloUsedHint || soloRevealed;
    const feedback = correct
      ? toneText(tone, currentTask.praise)
      : specificFeedback || option?.customNoteAr || currentTask.verificationLines.join(" ") || GENERIC_WRONG.colleague;
    const input = {
      contextId: slotTask.contextId,
      type: practiceQuestionType(currentTask),
      correct,
      usedHint: soloUsedHint,
      usedGuidedSolution: false,
      revealedAnswer: soloRevealed,
      errorTag: option?.misconceptionId ?? slotTask.contextId,
      feedback,
      nowISO: new Date().toISOString(),
    };
    const result = api.recordSkillAttempt(
      {
        skillId: lesson.skillId,
        titleAr: lesson.skillTitleAr,
        titleEn: lesson.skillTitleEn,
      },
      input,
    );
    setSoloOptionId(option?.id ?? null);
    setSoloResult(result);
    setSoloCorrect(correct);
    setSoloSpecificFeedback(specificFeedback);
    setSoloAssisted(assisted);
    setSoloExplanation(correct ? currentTask.praise : GENERIC_WRONG);
    const personality = getFeedback(result.justMastered ? "mastery" : correct ? "correct" : "wrong", tone, isEn, feedbackContextFor(slotTask?.type ?? currentTask.type, currentTask.scenarioAr));
    setSoloPersonality(personality);
    api.showToast(personality, result.justMastered || correct ? "success" : "error");
  };

  const selectSoloOption = (option: LessonOption) => {
    recordSoloAnswer(checkMcqAnswer(currentTask, option.id), option);
  };

  const submitTypedAnswer = () => {
    if (currentTask.type === "numeric") {
      recordSoloAnswer(checkNumericAnswer(currentTask, soloTextAnswer));
    } else if (currentTask.type === "journal") {
      const lines: (JournalAnswerLine | null)[] = soloTextAnswer.split("\n").filter((line) => line.trim()).map((line) => {
        const [account = "", rawSide = "", amount = ""] = line.split("|").map((part) => part.trim());
        const side = rawSide.toLowerCase();
        if (side !== "debit" && side !== "credit" && side !== "مدين" && side !== "دائن") return null;
        return { account, side: side === "debit" || side === "مدين" ? "debit" : "credit", amount: Number(amount.replace(/,/g, "")) } as JournalAnswerLine;
      });
      recordSoloAnswer(!lines.includes(null) && checkJournalAnswer(currentTask, lines.filter((line): line is JournalAnswerLine => line !== null)));
    }
  };

  const goToStage = (next: Stage) => {
    if (next === 5 && !mastered) {
      setSummaryNotice(true);
      api.showToast(isEn ? "Solve both test questions unassisted (2/2) to unlock the summary and next lesson." : "حل سؤالي الاختبار (2/2 بدون تلميح) أولاً لفتح الملخص والدرس التالي.", "info");
      return;
    }
    setSummaryNotice(false);
    setStage(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const finishLesson = () => {
    if (!mastered) { goToStage(5); return; }
    api.markLessonCompleted(lesson.id);
    if (nextLesson && getLessonUnlock(nextLesson.id, state).unlocked) {
      onNextLesson(nextLesson.id);
    } else if (!nextLesson) {
      onClose();
    } else {
      const access = getLessonUnlock(nextLesson.id, state);
      api.showToast(isEn ? access.reasonEn : access.reasonAr, "info");
    }
  };

  const stageLabels = STAGES.map((item) => ({
    ...item,
    label: isEn ? item.en : item.ar,
    shortLabel: isEn ? item.shortEn : item.shortAr,
  }));

  return (
    <div className="emg-interactions min-h-dvh bg-[#FAF9F6] text-[#0F2A26]">
      {/* Title block scrolls with the page — only the steps bar is sticky */}
      <div className="mx-auto w-full max-w-3xl px-4 pt-4 sm:px-6 sm:pt-5">
        <button type="button" onClick={onClose} className="inline-flex min-h-9 items-center gap-2 text-sm font-bold text-[#047857] hover:underline">
          <ArrowLeft size={16} aria-hidden="true" />
          {isEn ? "Back to My Journey" : "العودة إلى رحلتي"}
        </button>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1 pb-3 pt-1">
          <h1 className="min-w-0 text-lg font-bold leading-snug sm:text-2xl">{isEn ? lesson.titleEn : lesson.titleAr}</h1>
          <p className="num-tabular shrink-0 text-xs text-[var(--emg-muted)]">{isEn ? `Level ${lesson.level} · ${lesson.estimatedMinutes} min` : `المستوى ${lesson.level} · ${lesson.estimatedMinutes} دقيقة`}</p>
        </div>
      </div>

      {/* Steps 1-5 — the only sticky bar, slim grid that never clips step 5 */}
      <div className="sticky top-0 z-20 border-b border-[#EAE8E1] bg-[#FAF9F6]/95 backdrop-blur">
        <nav className="mx-auto grid w-full max-w-3xl grid-cols-5 gap-1 px-4 py-2 sm:px-6" aria-label={isEn ? "Lesson steps" : "خطوات الدرس"}>
          {stageLabels.map((item) => (
            <button key={item.id} type="button" onClick={() => goToStage(item.id)} aria-current={stage === item.id ? "step" : undefined} title={item.id === 5 && !mastered ? (isEn ? "Complete both questions first" : "أكمل السؤالين أولاً") : undefined} className={cn("num-tabular inline-flex min-h-10 min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-1 text-[11px] font-bold transition-colors sm:gap-1.5 sm:px-3 sm:text-xs", stage === item.id ? "relative z-10 bg-[#047857] text-white" : "text-[#4B6364] hover:bg-[#EAE8E1]")}>
              <span dir="ltr">{item.id}</span>
              <span className="sm:hidden">{item.shortLabel}</span>
              <span className="hidden sm:inline">{item.label}</span>
              {item.id === 5 && !mastered ? <Lock size={12} aria-hidden="true" className={summaryNotice ? "emg-lock-shake" : undefined} /> : null}
            </button>
          ))}
        </nav>
      </div>

      <main className="mx-auto w-full max-w-3xl px-4 py-5 sm:px-6 sm:py-8">
      <div className="lesson-content space-y-4">
        {summaryNotice ? <p role="status" className="rounded-xl border border-[#EAE8E1] bg-white px-4 py-3 text-sm text-[#047857]">{isEn ? "Solve both test questions unassisted (2/2) to unlock the summary and next lesson." : "حل سؤالي الاختبار (2/2 بدون تلميح) أولاً لفتح الملخص والدرس التالي."}</p> : null}
        {/* Smart reminder for unresolved mistakes tied to this lesson */}
        <SmartReminderBanner api={api} lessonId={lesson.id} />

        {/* Stage 1 — الشرح أولًا: مذكرة الشرح الكاملة مباشرةً تحت التبويبات */}
        {studyGuide ? (
          <LessonStudyGuidePanel
            key={lesson.id}
            api={api}
            lessonId={lesson.id}
            lessonTitleAr={isEn ? lesson.titleEn : lesson.titleAr}
            guide={studyGuide}
            corePoints={isEn ? lesson.corePointsEn : lesson.corePointsAr}
            defaultOpen={stage === 1}
            initialTab={activeMode === "fast" ? "mistakes_cheat" : "concepts"}
            onGoToWorked={() => goToStage(2)}
          />
        ) : (
          <p className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-3 py-2 text-[11px] text-[var(--emg-muted)]">
            {isEn
              ? "Study summary for this lesson is unavailable right now — review the steps below."
              : "ملخص المذاكرة لهذا الدرس غير متاح حاليًا — تقدر تراجع الخطوات العملية بالأسفل."}
          </p>
        )}

        {/* Stage 1 — محتوى الشرح التكميلي (من النظرية للمكتب + تبسيط + فكّر ثانية) */}
        {stage === 1 ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--emg-secondary)] bg-[var(--emg-surface-alt)] p-3">
              <p className="text-xs font-bold text-[var(--emg-brand)]">
                {isEn ? "From study to the office" : "اللي درسته ↔ في المكتب فعليًا"}
              </p>
              <div className="mt-2 space-y-1 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                <p><span className="font-bold">{isEn ? "Studied:" : "اللي درسته:"}</span> <RichText api={api} text={lesson.deskBridge.studiedAr} /></p>
                <p><span className="font-bold">{isEn ? "In the office:" : "في المكتب:"}</span> <RichText api={api} text={lesson.deskBridge.inOfficeAr} /></p>
                <p><span className="font-bold">{isEn ? "Document hint:" : "دليل المستند:"}</span> <RichText api={api} text={lesson.deskBridge.documentHintAr} /></p>
                <p className="text-[var(--emg-danger-text)]"><span className="font-bold">{isEn ? "Mistake to avoid:" : "الغلط اللي تتفاداه:"}</span> <RichText api={api} text={lesson.deskBridge.mistakeToAvoidAr} /></p>
              </div>
            </div>

            {CONFUSING_TWIN_BY_LESSON.get(lesson.id) ? (
              <ConfusingTwinCard api={api} twin={CONFUSING_TWIN_BY_LESSON.get(lesson.id)!} />
            ) : null}

            <ExplainAnotherWayPanel api={api} data={lesson.explainAnotherWay} />

            {trackFocus ? (
              <section className="overflow-hidden rounded-2xl border border-[#047857]/30 bg-[var(--emg-surface-alt)]">
                <button
                  type="button"
                  aria-expanded={warmupOpen}
                  onClick={() => setWarmupOpen((prev) => !prev)}
                  className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-start text-xs font-bold text-[var(--emg-ink)] transition hover:bg-[#e4eceb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                >
                  <span>فكّر ثانية قبل الحل: <AsideText text={trackFocus.beginnerWarmupQAr} /></span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={cn(
                      "shrink-0 text-[var(--emg-brand)] transition-transform",
                      warmupOpen ? "rotate-180" : "rotate-0",
                    )}
                  />
                </button>
                {warmupOpen ? (
                  <p className="border-t border-[var(--emg-border)] bg-[var(--emg-success-bg)] px-3.5 py-2.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                    <span className="font-bold text-[var(--emg-success)]">
                      الإجابة السريعة:{" "}
                    </span>
                    <AsideText text={trackFocus.beginnerWarmupAAr} />
                  </p>
                ) : null}
              </section>
            ) : null}
          </div>
        ) : null}

        {/* Stage 1 — أهداف الدرس (أكورديون مطوي افتراضيًا أسفل الشرح) */}
        {stage === 1 ? (
          <section className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-surface)]">
            <button
              type="button"
              onClick={() => setObjectivesOpen((open) => !open)}
              aria-expanded={objectivesOpen}
              aria-label={isEn ? "Toggle lesson objectives" : "طي أو فتح أهداف الدرس"}
              className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
            >
              <span className="flex min-w-0 items-center gap-2 text-xs font-bold text-[var(--emg-ink)]">
                <Check size={15} aria-hidden="true" className="shrink-0 text-[var(--emg-success)]" />
                {isEn ? "Lesson objectives" : "أهداف الدرس"}
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold text-[var(--emg-brand)]">
                {objectivesOpen ? (isEn ? "Hide" : "إخفاء") : (isEn ? "Show" : "عرض")}
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={cn("transition-transform", objectivesOpen ? "rotate-180" : "rotate-0")}
                />
              </span>
            </button>
            <div className="accordion-body" data-open={objectivesOpen}>
              <div className="accordion-inner">
                <ul className="space-y-1.5 border-t border-[var(--emg-border)] p-3.5">
                  {(isEn ? lesson.objectivesEn : lesson.objectivesAr).map((objective, index) => (
                    <li key={index} className="flex items-start gap-2 text-xs leading-relaxed text-[var(--emg-ink)]">
                      <Check size={13} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-success)]" />
                      <RichText api={api} text={objective} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ) : null}

        {/* Stage 1 — التشبيه البسيط (وضع المبتدئ) في آخر الصفحة، أكورديون مطوي */}
        {trackFocus && activeMode === "beginner" && stage === 1 ? (
          <section className="overflow-hidden rounded-2xl border border-[#047857]/30 bg-[var(--emg-surface-alt)]">
            <button
              type="button"
              onClick={() => setAnalogyOpen((open) => !open)}
              aria-expanded={analogyOpen}
              aria-label={isEn ? "Toggle simple analogy" : "طي أو فتح التشبيه البسيط"}
              className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-start transition hover:bg-[var(--emg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
            >
              <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-[var(--emg-brand)]">
                <Lightbulb size={15} aria-hidden="true" className="shrink-0" />
                <span>التشبيه البسيط</span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold text-[var(--emg-brand)]">
                {analogyOpen ? (isEn ? "Hide" : "إخفاء") : (isEn ? "Show" : "عرض")}
                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className={cn("transition-transform", analogyOpen ? "rotate-180" : "rotate-0")}
                />
              </span>
            </button>
            <div className="accordion-body" data-open={analogyOpen}>
              <div className="accordion-inner">
                <div className="space-y-2 border-t border-[var(--emg-border)] p-3.5">
                  <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
                    <AsideText text={trackFocus.beginnerAnalogyAr} />
                  </p>
                  <p className="text-[10px] text-[var(--emg-muted)]">
                    نصيحة هذا الوضع: امشِ بالترتيب (المثال المحلول ← شبه المحلول ← التمرين العملي) بهدوء.
                  </p>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* Stage 1 — زاوية الشغل والفخ (وضع سريع) في آخر الصفحة، أكورديون مطوي */}
        {trackFocus && activeMode === "fast" && stage === 1 ? (
          <section className="overflow-hidden rounded-2xl border border-[#065F46]/40 bg-[#0F2A26]/5">
            <div className="flex items-center gap-2 px-3.5 py-2.5">
              <button
                type="button"
                onClick={() => setWorkAngleOpen((open) => !open)}
                aria-expanded={workAngleOpen}
                aria-label={isEn ? "Toggle work angle and quick challenge" : "طي أو فتح زاوية الشغل والفخ وتحدي سريع للتنشيط"}
                className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-lg text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
              >
                <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-[#065F46]">
                  <Zap size={15} aria-hidden="true" className="shrink-0" />
                  <span>زاوية الشغل والفخ + تحدّي سريع للتنشيط</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-bold text-[#065F46]">
                  {workAngleOpen ? (isEn ? "Hide" : "إخفاء") : (isEn ? "Show" : "عرض")}
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={cn("transition-transform", workAngleOpen ? "rotate-180" : "rotate-0")}
                  />
                </span>
              </button>
              {linkedInterviewQuestions.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    api.openReferencesSection("postgrad");
                  }}
                  className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-full border border-[#047857]/40 bg-white px-2.5 text-[10px] font-bold text-[#047857] hover:bg-[var(--emg-surface-alt)]"
                >
                  <Target size={11} aria-hidden="true" />
                  <span className="num-tabular">
                    سؤال إنترفيو مرتبط ({linkedInterviewQuestions.length})
                  </span>
                </button>
              ) : null}
            </div>
            <div className="accordion-body" data-open={workAngleOpen}>
              <div className="accordion-inner">
                <div className="space-y-2.5 border-t border-[var(--emg-border)] p-3.5">
                  <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
                    <AsideText text={trackFocus.experiencedAngleAr} />
                  </p>
                  <div className="overflow-hidden rounded-xl border border-[var(--emg-border)] bg-white">
                    <button
                      type="button"
                      aria-expanded={challengeOpen}
                      onClick={() => setChallengeOpen((prev) => !prev)}
                      className="flex min-h-10 w-full items-center justify-between gap-2 px-3 py-2 text-start text-[11px] font-bold text-[var(--emg-ink)] hover:bg-[var(--emg-surface-alt)]"
                    >
                      <span>تحدّي تنشيط سريع: <AsideText text={trackFocus.experiencedChallengeAr} /></span>
                      <ChevronDown
                        size={15}
                        aria-hidden="true"
                        className={cn(
                          "shrink-0 text-[#065F46] transition-transform",
                          challengeOpen ? "rotate-180" : "rotate-0",
                        )}
                      />
                    </button>
                    {challengeOpen ? (
                      <p className="border-t border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-3 py-2 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                        <span className="font-bold text-[#065F46]">
                          مفتاح الحل المختصر:{" "}
                        </span>
                        <AsideText text={trackFocus.experiencedHintAr} />
                      </p>
                    ) : null}
                  </div>
                  <p className="text-[11px] font-semibold text-[var(--emg-muted)]">
                    <AsideText text={trackFocus.fastCheckCriteriaAr} />
                  </p>
                  {stage < 4 ? (
                    <button
                      type="button"
                      onClick={() => goToStage(4)}
                      className="relative z-10 inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl border border-[#047857] bg-[#047857] px-4 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
                    >
                      <Zap size={14} aria-hidden="true" />
                      جاهز؟ ادخل على التمرين العملي مباشرة
                      <ArrowLeft size={14} aria-hidden="true" className="rtl:rotate-180" />
                    </button>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {/* Stage 2: Worked */}
        {stage === 2 ? (
          <div className="space-y-3">
            <div>
              <p className="text-sm font-bold text-[var(--emg-ink)]">{lesson.workedExample.titleAr}</p>
              <ul className="mt-1 space-y-1">
                {lesson.workedExample.scenarioLines.map((line, index) => (
                  <li key={index} className="flex items-start gap-2 text-xs leading-relaxed text-[var(--emg-muted)]">
                    <span className="num-tabular mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--emg-brand)] text-[10px] font-bold text-white" dir="ltr">
                      {index + 1}
                    </span>
                    <span><RichText api={api} text={line} /></span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-2">
              {lesson.workedExample.steps.map((step) => (
                <div key={step.stepNumber} className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
                  <div className="flex items-center gap-2">
                    <span className="num-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--emg-brand)] text-[11px] font-bold text-white" dir="ltr">
                      {step.stepNumber}
                    </span>
                    <p className="text-xs font-bold text-[var(--emg-ink)]"><RichText api={api} text={step.titleAr} /></p>
                    {step.visualTag ? <span className="emg-badge emg-badge-contra">{step.visualTag}</span> : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]"><RichText api={api} text={step.detailAr} /></p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3 text-xs font-semibold text-[var(--emg-success)]">
              <RichText api={api} text={lesson.workedExample.verificationAr} />
            </div>
          </div>
        ) : null}

        {/* Stage 3: Faded guided practice */}
        {stage === 3 ? (
          <div className="space-y-3">
            <section data-testid="guided-practice" data-type="guided" className="space-y-3">
            <h3 className="text-sm font-bold text-[var(--emg-ink)]">التدريب الموجّه 1 من 2</h3>
            <div className="emg-banner-warning flex items-start gap-2">
              <AlertTriangle size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
              <p>
                {isEn
                  ? "Guided practice only — this does NOT count toward the 2/2 unassisted mastery rule."
                  : "تدريب موجّه — لا يُحتسب ضمن شرط الإتقان (2/2) بدون مساعدة."}
              </p>
            </div>
            <div>
              <p className="text-sm font-bold leading-relaxed text-[var(--emg-ink)]"><RichText api={api} text={lesson.fadedExample.promptAr} /></p>
              <ul className="mt-1 space-y-1">
                {lesson.fadedExample.givenSummaryLines.map((line, index) => (
                  <li key={index} className="text-[11px] leading-relaxed text-[var(--emg-muted)]">• <RichText api={api} text={line} /></li>
                ))}
              </ul>
              <p className="mt-2 text-xs font-bold text-[var(--emg-ink)]">{lesson.fadedExample.missingLabelAr}</p>
            </div>
            <div className="space-y-1.5">
              {lesson.fadedExample.options.map((option) => {
                const selected = fadedAnswerId === option.id;
                const revealed = fadedFeedback !== null;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => selectFadedOption(option)}
                    disabled={revealed}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-2 rounded-xl border p-2.5 text-start transition-colors",
                      !revealed && "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                      revealed && option.isCorrect && "border-[var(--emg-success)] bg-[var(--emg-success-bg)]",
                      revealed && selected && !option.isCorrect && "border-[var(--emg-danger)] bg-[#FDECEC]",
                      revealed && !selected && !option.isCorrect && "border-[var(--emg-border)] opacity-70",
                    )}
                  >
                    <span className="num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] text-[10px] font-bold text-[var(--emg-brand)]" dir="ltr">
                      {option.id}
                    </span>
                    <span className="num-tabular min-w-0 flex-1 text-xs font-semibold leading-relaxed text-[var(--emg-ink)]">
                      {optionText(option.labelAr)}
                    </span>
                    {revealed && option.isCorrect ? <Check size={14} aria-hidden="true" className="text-[var(--emg-success)]" /> : null}
                    {revealed && selected && !option.isCorrect ? <AlertTriangle size={14} aria-hidden="true" className="text-[var(--emg-danger-text)]" /> : null}
                  </button>
                );
              })}
            </div>
            {fadedFeedback ? (
              <div className="space-y-2">
                {fadedFeedback.correct ? (
                  <div className="rounded-xl border border-[var(--emg-success)] bg-[var(--emg-success-bg)] p-3 text-xs leading-relaxed text-[var(--emg-ink)]">
                    <RichText api={api} text={toneText(tone, lesson.fadedExample.solutionExplain)} />
                  </div>
                ) : (
                  <>
                    {fadedFeedback.option.customNoteAr ? (
                      <div className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3 text-xs font-semibold leading-relaxed text-[var(--emg-danger-text)]">
                        <AlertTriangle size={14} aria-hidden="true" className="me-1 inline-block" />
                        {fadedFeedback.option.customNoteAr}
                      </div>
                    ) : null}
                    {fadedMisconception ? (
                      <MisconceptionCard misconception={fadedMisconception} tone={tone} isEn={isEn} />
                    ) : !fadedFeedback.option.customNoteAr ? (
                      <div className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3 text-xs leading-relaxed text-[var(--emg-danger-text)]">
                        <AlertTriangle size={14} aria-hidden="true" className="me-1 inline-block" />
                        {toneText(tone, GENERIC_WRONG)}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      className="emg-btn emg-btn-secondary w-full"
                      onClick={resetFaded}
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                      {isEn ? "Try again" : "حاول تاني"}
                    </button>
                  </>
                )}
              </div>
            ) : null}
            {fadedFeedback && !fadedFeedback.correct ? <PracticeFeedback api={api} correct={false} detail={fadedFeedback.option.customNoteAr} showReasoning={!fadedMisconception} question={{ id: `guided-original-${lesson.id}`, type: "mcq", titleAr: lesson.titleAr, scenarioAr: lesson.fadedExample.promptAr, hintAr: lesson.fadedExample.givenSummaryLines.join(" "), options: lesson.fadedExample.options, verificationLines: [toneText(tone, lesson.fadedExample.solutionExplain)], praise: lesson.fadedExample.solutionExplain }} /> : null}
            </section>
            {lesson.guidedTasks?.[1] ? <AdditionalGuidedPractice key={lesson.guidedTasks[1].contextId} api={api} task={lesson.guidedTasks[1]} /> : null}
          </div>
        ) : null}

        {/* Stage 4: Solo 2/2 */}
        {stage === 4 ? (
          <div className="space-y-3">
            <p data-testid="independent-question-count" className="text-xs leading-relaxed text-[var(--emg-muted)]">عندك <bdi dir="ltr" className="num-tabular">{lesson.soloTasks.length}</bdi> أسئلة مستقلة متنوعة. الإتقان يفضل بعد سياقين مختلفين صح بدون تلميح أو كشف إجابة؛ وباقي الأسئلة تدريب إضافي بيتسجل في محاولاتك ومراجعتك.</p>
            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[var(--emg-ink)]">
                  {isEn ? "Solo 2/2 proof" : "إثبات 2/2 المستقل"}
                </p>
                <span className="num-tabular text-xs font-bold" dir="ltr">
                  {progressCount}/{REQUIRED_DISTINCT_CONTEXTS}
                </span>
              </div>
              <div className="emg-progress-track mt-2">
                <span
                  className="emg-progress-fill"
                  style={{ transform: `scaleX(${progressCount / REQUIRED_DISTINCT_CONTEXTS})` }}
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {lesson.soloTasks.map((task, index) => (
                  <span
                    key={task.contextId}
                    className={cn(
                      "emg-badge",
                      demonstrated.includes(task.contextId) ? "emg-badge-success" : "",
                    )}
                  >
                    <span className="num-tabular" dir="ltr">
                      {index + 1}
                    </span>
                    {demonstrated.includes(task.contextId) ? (
                      <Check size={10} aria-hidden="true" />
                    ) : null}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {lesson.soloTasks.map((task, index) => (
                <button
                  key={task.contextId}
                  type="button"
                  data-testid="solo-task-tab"
                  data-question-type={task.type ?? "theory"}
                  aria-label={isEn ? `Task ${index + 1}` : `المهمة ${index + 1}`}
                  aria-pressed={soloTaskIndex === index}
                  onClick={() => selectSoloTask(index)}
                  className={cn(
                    "relative z-10 min-h-11 rounded-full border px-3 text-[11px] font-bold transition-colors",
                    soloTaskIndex === index
                      ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
                  )}
                >
                  {isEn ? `Task ${index + 1}` : `المهمة ${index + 1}`}
                  <span className="ms-1 text-[10px] opacity-85">· {PRACTICE_TYPE_LABELS[task.type ?? "theory"]}</span>
                </button>
              ))}
            </div>

            <div data-testid="solo-question" data-question-type={practiceQuestionType(currentTask)} data-context-id={slotTask.contextId} data-question-id={currentTask.id} className="min-w-0 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
              <p className="num-tabular mb-2 text-[11px] font-semibold text-[#6E4E1F]">
                {isEn ? `Rotating question · Attempt ${pickedQuestion?.attempt ?? 1}` : `سؤال متجدد · المحاولة ${pickedQuestion?.attempt ?? 1}`}
              </p>
              <p className="text-xs font-bold text-[var(--emg-ink)]">{currentTask.titleAr}</p>
              <p className="mt-1 text-[11px] font-bold text-[var(--emg-brand)]">{PRACTICE_TYPE_LABELS[practiceQuestionType(currentTask)]}</p>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-[var(--emg-muted)]"><RichText api={api} text={currentTask.scenarioAr} /></p>

              {currentTask.type === "mcq" ? <div className="mt-3 space-y-1.5">
                {currentTask.options.map((option, index) => {
                  const selected = soloOptionId === option.id;
                  const revealed = soloCorrect !== null;
                  const showAnswer = revealed || soloRevealed;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => selectSoloOption(option)}
                      disabled={revealed || !pickedQuestion}
                      className={cn(
                        "flex min-h-11 w-full items-center gap-2 rounded-xl border p-2.5 text-start transition-colors",
                        !revealed && "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                        showAnswer && option.isCorrect && "border-[var(--emg-success)] bg-[var(--emg-success-bg)]",
                        revealed && selected && !option.isCorrect && "border-[var(--emg-danger)] bg-[#FDECEC]",
                        revealed && !selected && !option.isCorrect && "border-[var(--emg-border)] opacity-70",
                      )}
                    >
                      <span className="num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] text-[10px] font-bold text-[var(--emg-brand)]" dir="ltr">
                        {index + 1}
                      </span>
                      <span className="num-tabular min-w-0 flex-1 text-xs font-semibold leading-relaxed text-[var(--emg-ink)]">
                        {optionText(option.labelAr)}
                      </span>
                      {showAnswer && option.isCorrect ? <Check size={14} aria-hidden="true" className="text-[var(--emg-success)]" /> : null}
                      {revealed && selected && !option.isCorrect ? <AlertTriangle size={14} aria-hidden="true" className="text-[var(--emg-danger-text)]" /> : null}
                    </button>
                  );
                })}
              </div> : currentTask.type === "journal" && slotTask.type === "entry" ? (
                <PracticeEntryEditor key={`${lesson.id}:${slotTask.contextId}:${pickedQuestion?.attempt ?? 0}`} api={api} question={currentTask} disabled={soloCorrect !== null || !pickedQuestion} onSubmit={(correct, reason) => recordSoloAnswer(correct, undefined, reason)} />
              ) : (
                <div className="mt-3 space-y-2">
                  <label htmlFor="solo-typed-answer" className="block text-xs font-bold text-[var(--emg-ink)]">
                    {currentTask.type === "numeric" ? (isEn ? "Your numeric answer" : "إجابتك الرقمية") : (isEn ? "Journal lines" : "سطور القيد")}
                  </label>
                  {currentTask.type === "numeric" ? (
                    <input id="solo-typed-answer" inputMode="decimal" dir="ltr" value={soloTextAnswer} onChange={(event) => setSoloTextAnswer(event.target.value)} disabled={soloCorrect !== null} className="num-tabular min-h-11 w-full rounded-xl border border-[#EAE8E1] bg-white px-3" placeholder="0.00" />
                  ) : (
                    <>
                      <p className="text-xs text-[var(--emg-muted)]">{isEn ? "One line per account: code | debit/credit | amount" : "كل حساب في سطر: الكود | مدين/دائن | المبلغ"}</p>
                      <textarea id="solo-typed-answer" dir="ltr" value={soloTextAnswer} onChange={(event) => setSoloTextAnswer(event.target.value)} disabled={soloCorrect !== null} className="num-tabular min-h-24 w-full rounded-xl border border-[#EAE8E1] bg-white p-3" placeholder={'1010 | debit | 100.00\n3010 | credit | 100.00'} />
                    </>
                  )}
                  <button type="button" className="emg-btn emg-btn-primary relative z-10 text-white" onClick={submitTypedAnswer} disabled={!soloTextAnswer.trim() || soloCorrect !== null || !pickedQuestion}>{isEn ? "Check answer" : "تحقق من الإجابة"}</button>
                </div>
              )}

              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="emg-btn emg-btn-secondary min-h-11 text-xs"
                  onClick={() => { setSoloUsedHint(true); setHintMessage(getFeedback("hint", tone, isEn)); }}
                  disabled={soloUsedHint || soloRevealed || soloCorrect !== null}
                >
                  <Lightbulb size={14} aria-hidden="true" />
                  {isEn ? "Use hint (training only)" : "استخدم تلميح (تُحسب كتدريب فقط)"}
                </button>
                <button
                  type="button"
                  className="emg-btn emg-btn-secondary min-h-11 text-xs"
                  onClick={() => { setSoloRevealed(true); setHintMessage(getFeedback("hint", tone, isEn)); }}
                  disabled={soloUsedHint || soloRevealed || soloCorrect !== null}
                >
                  <Eye size={14} aria-hidden="true" />
                  {isEn ? "Reveal answer (training only)" : "إظهار الإجابة (تُحسب كتدريب فقط)"}
                </button>
              </div>

              {soloUsedHint ? (
                <p className="emg-banner-info mt-2"><span className="mb-1 block font-bold">{hintMessage}</span><RichText api={api} text={currentTask.hintAr} /></p>
              ) : null}
              {soloRevealed ? (
                <p className="emg-banner-warning mt-2">
                  {hintMessage} {" "}
                  {isEn
                    ? "Answer revealed. This attempt will be treated as training only and will not count toward 2/2."
                    : "تم إظهار الإجابة. المحاولة دي هتتحسب كتدريب فقط ومش هتنفع ضمن شرط 2/2."}
                  {currentTask.type === "numeric" ? ` ${currentTask.correctValue}` : null}
                </p>
              ) : null}
              {soloRevealed ? <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs text-[var(--emg-ink)]"><PracticeCorrectAnswer api={api} question={currentTask} /></div> : null}
            </div>

            {soloResult && soloExplanation ? (
              <div className="space-y-2">
                <div
                  className={cn(
                    "rounded-xl border p-3",
                    soloCorrect
                      ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)]"
                      : "border-[var(--emg-danger)] bg-[#FDECEC]",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {soloCorrect ? (
                      <Check size={14} aria-hidden="true" className="emg-badge-pop text-[var(--emg-success)]" />
                    ) : (
                      <AlertTriangle size={14} aria-hidden="true" className="text-[var(--emg-danger-text)]" />
                    )}
                    <span className={cn("text-xs font-bold", soloCorrect ? "text-[var(--emg-success)]" : "text-[var(--emg-danger-text)]")}>
                      {soloCorrect
                        ? isEn
                          ? "Correct"
                          : "إجابة صحيحة"
                        : isEn
                          ? "Not correct"
                          : "إجابة غير صحيحة"}
                    </span>
                    {soloAssisted ? (
                      <span className="emg-badge emg-badge-contra">
                        {isEn ? "Assisted · training only" : "مساعدة · تدريب فقط"}
                      </span>
                    ) : (
                      <span className="emg-badge emg-badge-success">
                        {isEn ? "Unassisted" : "بدون مساعدة"}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-bold leading-relaxed text-[var(--emg-ink)]">{soloPersonality}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--emg-ink)]">
                    {toneText(tone, soloExplanation)}
                  </p>
                  <p className="mt-1 text-[11px] font-semibold text-[var(--emg-muted)]">
                    {soloResult.statusReasonAr}
                  </p>
                </div>
                {!soloCorrect && soloOption?.customNoteAr ? (
                  <div className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3 text-xs font-semibold leading-relaxed text-[var(--emg-danger-text)]">
                    <AlertTriangle size={14} aria-hidden="true" className="me-1 inline-block" />
                    {soloOption.customNoteAr}
                  </div>
                ) : null}
                {!soloCorrect && soloMisconception ? (
                  <MisconceptionCard misconception={soloMisconception} tone={tone} isEn={isEn} />
                ) : null}
                {!soloCorrect ? (
                  <div className="rounded-xl border border-[#EAE8E1] bg-white p-3 text-xs leading-relaxed text-[#0F2A26]">
                    <p className="font-bold">{isEn ? "The rule and how to check" : "القاعدة وطريقة التحقق"}</p>
                    {currentTask.verificationLines.map((line, index) => <p key={index} className="mt-1">{line}</p>)}
                  </div>
                ) : null}
                <PracticeFeedback api={api} question={currentTask} correct={soloCorrect === true} detail={soloSpecificFeedback || soloOption?.customNoteAr} showReasoning={!soloMisconception} />
                {!soloCorrect || soloAssisted ? (
                  <button
                    type="button"
                    className="emg-btn emg-btn-secondary w-full"
                    onClick={tryAnotherQuestion}
                    aria-label={!soloCorrect ? "حاول تاني" : undefined}
                  >
                    <RotateCcw size={15} aria-hidden="true" />
                    {!soloCorrect && !isEn ? <span>حاول تاني: </span> : null}
                    {!soloCorrect
                      ? (isEn ? "Try a different question on the same idea" : "جرّب سؤال تاني بنفس الفكرة")
                      : (isEn ? "Solve a new question without a hint to prove mastery" : "حل سؤال جديد بدون تلميح لإثبات الإتقان")}
                  </button>
                ) : null}
                {soloCorrect && !soloAssisted && !mastered ? (
                  <button type="button" className="emg-btn emg-btn-secondary w-full" onClick={() => selectSoloTask(lesson.soloTasks.findIndex((task) => !demonstrated.includes(task.contextId)) >= 0 ? lesson.soloTasks.findIndex((task) => !demonstrated.includes(task.contextId)) : (soloTaskIndex + 1) % lesson.soloTasks.length)}>
                    {isEn ? "Continue to the other question" : "انتقل للسؤال الآخر"}
                  </button>
                ) : null}
                {soloCorrect && mastered && soloTaskIndex < lesson.soloTasks.length - 1 ? <button type="button" data-testid="continue-extra-practice" className="emg-btn emg-btn-secondary min-h-11 w-full" onClick={() => selectSoloTask(soloTaskIndex + 1)}>كمّل التدريب الإضافي: السؤال التالي</button> : null}
              </div>
            ) : null}

            <p className="emg-banner-info">
              {isEn
                ? "Retrying the same contextId does NOT count twice. Mastery needs two DISTINCT contexts solved correctly and unassisted."
                : "إعادة المحاولة في نفس contextId لا تُحتسب مرتين. الإتقان يحتاج سياقين مختلفين مقروءين إجابة صحيحة وبدون مساعدة."}
            </p>

          </div>
        ) : null}

        {/* Stage 5: Summary */}
        {stage === 5 ? (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-success)]">
                <Check size={14} aria-hidden="true" />
                {isEn ? "Lesson summary" : "ملخص الدرس"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--emg-ink)]">
                <RichText api={api} text={toneText(tone, lesson.summary)} />
              </p>
            </div>

            <div>
              <p className="emg-label">{isEn ? "Related CoA codes" : "أكواد حسابات مرتبطة"}</p>
              <div className="flex flex-wrap gap-1.5">
                {lesson.relatedCoaCodes.map((code) => (
                  <span key={code} className="emg-badge"><bdi dir="ltr" className="num-tabular">{code}</bdi> {ACCOUNT_SHORT_NAME.get(code) ?? ""}</span>
                ))}
              </div>
            </div>

            <div>
              <p className="emg-label">{isEn ? "Related glossary review" : "مراجعة مصطلحات مرتبطة"}</p>
              <div className="flex flex-wrap gap-1.5">
                {lesson.relatedGlossaryIds.map((termId) => {
                  const glossaryTerm = GLOSSARY_TERMS.find(
                    (term) => term.id === termId,
                  );
                  const inQueue = (state.reviewQueueIds ?? []).includes(termId);
                  return (
                    <button
                      key={termId}
                      type="button"
                      onClick={() => api.toggleGlossaryReview(termId)}
                      className={cn(
                        "emg-chip",
                        inQueue && "emg-badge-success",
                      )}
                    >
                      {inQueue ? (
                        <Check size={12} aria-hidden="true" />
                      ) : (
                        <Sparkles size={12} aria-hidden="true" />
                      )}
                      {isEn
                        ? glossaryTerm?.termEn ?? termId
                        : glossaryTerm?.termAr ?? termId}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="emg-banner-info">
              <p className="font-bold">
                {isEn
                  ? "External search — not an approved academy reference"
                  : "بحث مباشر خارجي — وليس مرجعًا معتمدًا من الأكاديمية"}
              </p>
              <p className="mt-1 break-words text-xs font-semibold text-[var(--emg-ink)]" dir="auto">
                {searchTitle}
              </p>
              <a
                href={searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="emg-btn emg-btn-secondary mt-2"
              >
                <ExternalLink size={15} aria-hidden="true" />
                {isEn ? "Open search" : "افتح البحث"}
              </a>
              <p className="mt-1 text-[10px]">
                {isEn
                  ? "Opens a Google search in a new tab — results are outside the academy."
                  : "بيفتح بحث جوجل في تاب جديد — النتايج برّه الأكاديمية."}
              </p>
            </div>

          </div>
        ) : null}
      </div>
      {/* Single bottom navigation row for every stage */}
      <footer className="mt-8 flex flex-wrap items-center gap-2 border-t border-[#EAE8E1] pt-5">
        {stage > 1 ? (
          <button type="button" className="emg-btn emg-btn-secondary" onClick={() => goToStage((stage - 1) as Stage)}>
            <ArrowRight size={15} aria-hidden="true" className="rtl:rotate-180" /> {isEn ? "Previous" : "السابق"}
          </button>
        ) : null}
        {stage < 5 ? (
          <button
            type="button"
            className="emg-btn emg-btn-primary relative z-10 flex-1 text-white"
            onClick={() => goToStage((stage + 1) as Stage)}
            disabled={soloBlocksSummary}
            aria-disabled={soloBlocksSummary ? "true" : undefined}
            aria-describedby={soloBlocksSummary ? "solo-missing-reason" : undefined}
          >
            {isEn
              ? `Next: ${{ 2: "Worked example", 3: "Faded practice", 4: "Solo 2/2", 5: "Summary" }[stage + 1]}`
              : `التالي: ${{ 2: "مثال محلول", 3: "شبه محلول", 4: "مستقل 2/2", 5: "ملخص" }[stage + 1]}`}{" "}
            ←
          </button>
        ) : nextLesson ? (
          <button type="button" className="emg-btn emg-btn-primary relative z-10 flex-1 text-white" onClick={finishLesson} disabled={!mastered || !getLessonUnlock(nextLesson.id, state).unlocked}>
            {isEn ? "Next lesson" : "الدرس التالي"} <ArrowLeft size={15} aria-hidden="true" className="rtl:rotate-180" />
          </button>
        ) : (
          <button type="button" className="emg-btn emg-btn-primary relative z-10 flex-1 text-white" onClick={onClose}>
            {isEn ? "Finish and back to My Journey" : "إنهاء والعودة إلى رحلتي"}{" "}
            <ArrowLeft size={15} aria-hidden="true" className="rtl:rotate-180" />
          </button>
        )}
        {soloBlocksSummary ? (
          <p id="solo-missing-reason" role="status" className="w-full text-xs font-bold leading-relaxed text-[var(--emg-ink)]">
            {isEn
              ? `${soloMissing === 1 ? "One more unassisted context to go" : "Two correct unassisted contexts to go"} (${progressCount}/${REQUIRED_DISTINCT_CONTEXTS})`
              : `${soloMissing === 1 ? "فاضل سياق تاني بدون تلميح" : "فاضل سياقين صحيحين بدون تلميح"} (${progressCount}/${REQUIRED_DISTINCT_CONTEXTS})`}
          </p>
        ) : null}
      </footer>
      </main>
    </div>
  );
}

/* Gives every RichText inside this surface its lesson, so a term can be un-linked for that lesson only. */
export default function LessonPlayer(props: ComponentProps<typeof LessonPlayerInner>) {
  return (
    <RichTextLessonScope lessonId={props.lessonId}>
      <LessonPlayerInner {...props} />
    </RichTextLessonScope>
  );
}
