import { useMemo, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ClipboardCheck,
  Copy,
  HelpCircle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";
import { INTERVIEW_QUESTIONS } from "@/data/postGradTracks";
import { WORKPLACE_TEMPLATES } from "@/data/workplaceTemplates";
import { SIMULATOR_TASKS } from "@/data/simulatorTasksPart1";
import { SIMULATOR_TASKS_PART2 } from "@/data/simulatorTasksPart2";
import {
  buildShareableProgressSummaryText,
  readInterviewCheckedIds,
  readWorkplaceChecklists,
} from "@/services/backupService";
import { cn } from "@/utils/cn";
import { getFeedback } from "@/data/egyptianFeedback";
import LessonAccessButton from "@/components/learning/LessonAccessButton";
import RichText from "@/components/learning/RichText";
import type { LessonOption, MisconceptionId } from "@/types/lesson";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   ComprehensiveReviewPanel — Phase 8 Readiness Snapshot + Dynamic 10-Q Quiz
   - Reads live state + safe localStorage reads for interview & templates.
   - Zero duplicated question banks: pulls `soloTasks` from ALL_AVAILABLE_LESSONS.
   - Pure self-check practice: NEVER fakes mastery or mutates `emg_academy_v1`.
   - Zero external URLs; Latin numerals (`0–9`) + `num-tabular`.
   ========================================================================== */

const TOTAL_SIMULATOR_TASKS =
  SIMULATOR_TASKS.length + SIMULATOR_TASKS_PART2.length;

const MISCONCEPTION_NOTES_AR: Record<MisconceptionId, string> = {
  cash_equals_revenue:
    "تذكير: الإيراد يُثبت عند تحقق الخدمة أو تسليم البضاعة، وليس عند استلام الكاش فقط.",
  cash_equals_profit:
    "تذكير: الربح ≠ الكاش؛ المبيعات الآجلة ترفع الربح فورًا لكن الكاش يتغير عند التحصيل.",
  credit_is_bad_debit_is_good:
    "تذكير: المدين والدائن ليسا «حلو ووحش» — كل حساب يزيد في طبيعته وينقص في عكسها.",
  bank_statement_perspective_swap:
    "تذكير: كشف البنك يُعرض من منظور البنك (إيداعك التزام عليه فيظهر دائنًا)، عكس دفاترك.",
  forgot_cogs_perpetual:
    "تذكير: في الجرد المستمر كل عملية بيع لها قيدان: قيد إيراد البيع + قيد تكلفة البضاعة المباعة (COGS).",
  contra_account_wrong_side:
    "تذكير: الحساب العكسي طبيعته عكس الحساب الأصلي (مثل مجمع الإهلاك الدائن الذي يخفض الأصل المدين).",
  asset_vs_expense:
    "تذكير: ما يعطي منفعة لعدة فترات يُسجّل كأصل ويُهلك، أما ما يُستهلك خلال الفترة فيُسجّل مصروفًا.",
  prepaid_vs_accrued:
    "تذكير: المصروف المقدم أصل (دفعت قبل الخدمة)، والمصروف المستحق التزام (تلقيت الخدمة ولم تدفع بعد).",
  unbalanced_entry:
    "تذكير: القاعدة الذهبية للقيد المزدوج هي تساوي إجمالي المدين مع إجمالي الدائن بالملّيم (فرق 0.00).",
};

interface QuizQuestion {
  key: string;
  lessonId: string;
  lessonOrder: number;
  lessonLevel: number;
  lessonTitleAr: string;
  skillTitleAr: string;
  scenarioAr: string;
  hintAr: string;
  options: LessonOption[];
  verificationLines: string[];
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(items: T[], rand: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDynamicQuiz(
  api: AppApi,
  seed: number,
  targetCount = 10,
): QuizQuestion[] {
  const rand = mulberry32(seed * 2654435761 + 17);
  const nowIso = new Date().toISOString();
  const { skillProgress, completedLessonIds } = api.state;
  const completedSet = new Set(completedLessonIds ?? []);

  type ScoredLesson = {
    lessonId: string;
    order: number;
    level: number;
    titleAr: string;
    skillTitleAr: string;
    priority: number;
    candidates: QuizQuestion[];
  };

  const buckets: ScoredLesson[] = [];

  for (const lesson of ALL_AVAILABLE_LESSONS) {
    const tasks = lesson.soloTasks ?? [];
    if (tasks.length === 0) continue;

    const progress = skillProgress[lesson.skillId];
    const isDue = Boolean(progress?.reviewDueAt && progress.reviewDueAt <= nowIso);
    const isMastered = progress?.status === "demonstrated_competence";
    const isCompleted = completedSet.has(lesson.id);

    let priority = 2; // neutral
    if (progress?.status === "needs_revision" || isDue) {
      priority = 0;
    } else if (
      progress?.status === "learning" ||
      progress?.status === "practicing" ||
      (!isMastered && isCompleted)
    ) {
      priority = 1;
    } else if (!isMastered) {
      priority = 2;
    } else {
      priority = 3;
    }

    const candidates: QuizQuestion[] = tasks.map((task) => ({
      key: `${lesson.id}:${task.contextId}`,
      lessonId: lesson.id,
      lessonOrder: lesson.order,
      lessonLevel: lesson.level,
      lessonTitleAr: lesson.titleAr,
      skillTitleAr: lesson.skillTitleAr,
      scenarioAr: task.scenarioAr,
      hintAr: task.hintAr,
      options: deterministicShuffle(task.options, rand),
      verificationLines: task.verificationLines,
    }));

    buckets.push({
      lessonId: lesson.id,
      order: lesson.order,
      level: lesson.level,
      titleAr: lesson.titleAr,
      skillTitleAr: lesson.skillTitleAr,
      priority,
      candidates: deterministicShuffle(candidates, rand),
    });
  }

  // Sort by priority (weak/due first) with seeded tie-breaking
  const rankedBuckets = deterministicShuffle(buckets, rand).sort(
    (a, b) => a.priority - b.priority,
  );

  const selected: QuizQuestion[] = [];
  const usedKeys = new Set<string>();

  // Pass 1: pick 1 question per level (0..3), favoring weakest/due first
  for (const level of [0, 1, 2, 3] as const) {
    const pick = rankedBuckets.find(
      (b) => b.level === level && b.candidates.length > 0,
    );
    if (!pick) continue;
    const item = pick.candidates.find((c) => !usedKeys.has(c.key));
    if (item) {
      selected.push(item);
      usedKeys.add(item.key);
    }
  }

  // Pass 2: fill with 1 item from remaining distinct lessons by priority
  for (const bucket of rankedBuckets) {
    if (selected.length >= targetCount) break;
    const alreadyFromLesson = selected.some((s) => s.lessonId === bucket.lessonId);
    if (alreadyFromLesson) continue;
    const item = bucket.candidates.find((c) => !usedKeys.has(c.key));
    if (item) {
      selected.push(item);
      usedKeys.add(item.key);
    }
  }

  // Pass 3: if still fewer than targetCount, pull extra distinct soloTasks
  if (selected.length < targetCount) {
    for (const bucket of rankedBuckets) {
      for (const item of bucket.candidates) {
        if (selected.length >= targetCount) break;
        if (usedKeys.has(item.key)) continue;
        selected.push(item);
        usedKeys.add(item.key);
      }
      if (selected.length >= targetCount) break;
    }
  }

  return deterministicShuffle(selected, rand);
}

function getReadinessTierAr(score: number, total: number): {
  title: string;
  note: string;
  tone: "success" | "warn" | "info";
} {
  const ratio = total > 0 ? score / total : 0;
  if (ratio >= 0.85) {
    return {
      title: "جاهزية عالية جدًا في أساسيات المنهج",
      note: "إجاباتك متماسكة عبر المستويات. واصل التطبيق داخل محاكي EMG وحافظ على المراجعة المتباعدة.",
      tone: "success",
    };
  }
  if (ratio >= 0.6) {
    return {
      title: "تقدّم جيد مع نقاط محددة تستحق التثبيت",
      note: "راجع الدروس المرتبطة بالأسئلة التي أخطأت فيها، ثم أعد تشغيل اختبار جديد للتأكد من الثبات.",
      tone: "info",
    };
  }
  return {
    title: "بداية جيدة — تحتاج جولة تثبيت سريعة",
    note: "لا تقلق! الهدف من المراجعة هو كشف الثغرات مبكرًا. افتح الدروس المقترحة بالأعلى وجرّب الاختبار مجددًا.",
    tone: "warn",
  };
}

export default function ComprehensiveReviewPanel({
  api,
  onOpenLesson,
  finalAssessment,
}: {
  api: AppApi;
  onOpenLesson?: (lessonId: string) => void;
  finalAssessment?: ReactNode;
}) {
  const { state, isEn } = api;
  const [seed, setSeed] = useState(1);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [answerFeedback, setAnswerFeedback] = useState<Record<string, string>>({});
  const [reviewFeedback, setReviewFeedback] = useState("");

  const snapshot = useMemo(() => {
    const completedSet = new Set(state.completedLessonIds ?? []);
    const masteredSkillsCount = Object.values(state.skillProgress ?? {}).filter(
      (skill) => skill.status === "demonstrated_competence",
    ).length;

    const completedLessonsCount = ALL_AVAILABLE_LESSONS.filter(
      (lesson) =>
        completedSet.has(lesson.id) ||
        state.skillProgress[lesson.skillId]?.status === "demonstrated_competence",
    ).length;

    const simCompletedTasks = Object.values(
      state.simulatorState?.taskProgress ?? {},
    ).filter((task) => task.completed).length;

    const interviewCheckedIds = readInterviewCheckedIds();
    const validInterviewSet = new Set(INTERVIEW_QUESTIONS.map((q) => q.id));
    const interviewCheckedCount = interviewCheckedIds.filter((id) =>
      validInterviewSet.has(id),
    ).length;

    const checklists = readWorkplaceChecklists();
    let checklistDone = 0;
    let checklistTotal = 0;
    for (const tpl of WORKPLACE_TEMPLATES) {
      checklistTotal += tpl.checklistItemsAr.length;
      const ticks = checklists[tpl.id] ?? [];
      checklistDone += ticks.filter(
        (idx) => idx >= 0 && idx < tpl.checklistItemsAr.length,
      ).length;
    }

    const nowIso = new Date().toISOString();
    const priorityLessons = ALL_AVAILABLE_LESSONS.map((lesson) => {
      const progress = state.skillProgress[lesson.skillId];
      const isDue = Boolean(progress?.reviewDueAt && progress.reviewDueAt <= nowIso);
      const isMastered = progress?.status === "demonstrated_competence";
      const wrongCount = (progress?.attempts ?? []).filter((a) => !a.correct).length;
      let rank = 4;
      let reasonAr = "متقن — حافظ عليه بالمراجعة الدورية";

      if (progress?.status === "needs_revision") {
        rank = 0;
        reasonAr = "يحتاج إعادة مراجعة";
      } else if (isDue) {
        rank = 1;
        reasonAr = "موعد المراجعة المتباعدة حان الآن";
      } else if (
        progress?.status === "learning" ||
        progress?.status === "practicing"
      ) {
        rank = 2;
        reasonAr =
          wrongCount > 0
            ? `قيد التدريب (${wrongCount} محاولة خاطئة سابقة)`
            : "قيد التعلّم — أكمل التثبيت";
      } else if (!isMastered) {
        rank = 3;
        reasonAr = "لم يكتمل بعد";
      }

      return {
        lessonId: lesson.id,
        order: lesson.order,
        level: lesson.level,
        titleAr: lesson.titleAr,
        skillTitleAr: lesson.skillTitleAr,
        rank,
        wrongCount,
        reasonAr,
        isMastered,
      };
    })
      .filter((item) => !item.isMastered || item.rank <= 1)
      .sort((a, b) => {
        if (a.rank !== b.rank) return a.rank - b.rank;
        if (b.wrongCount !== a.wrongCount) return b.wrongCount - a.wrongCount;
        return a.order - b.order;
      })
      .slice(0, 3);

    return {
      completedLessonsCount,
      totalLessons: ALL_AVAILABLE_LESSONS.length,
      masteredSkillsCount,
      simCompletedTasks,
      simTotalTasks: TOTAL_SIMULATOR_TASKS,
      interviewCheckedCount,
      interviewTotal: INTERVIEW_QUESTIONS.length,
      checklistDone,
      checklistTotal,
      priorityLessons,
    };
  }, [state]);

  const quizQuestions = useMemo(
    () => buildDynamicQuiz(api, seed, 10),
    // Rebuild intentionally when user reshuffles or changes curriculum status at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [seed],
  );

  const answeredCount = useMemo(
    () => quizQuestions.filter((q) => answers[q.key] !== undefined).length,
    [answers, quizQuestions],
  );

  const correctCount = useMemo(
    () =>
      quizQuestions.filter((q) => {
        const pickedId = answers[q.key];
        if (!pickedId) return false;
        return q.options.some((opt) => opt.id === pickedId && opt.isCorrect);
      }).length,
    [answers, quizQuestions],
  );

  const allAnswered =
    quizQuestions.length > 0 && answeredCount === quizQuestions.length;
  const tier = getReadinessTierAr(correctCount, quizQuestions.length);

  const handleReshuffle = () => {
    setSeed((prev) => prev + 1);
    setAnswers({});
    setShownHints({});
    setAnswerFeedback({});
    setReviewFeedback("");
  };

  const answerQuestion = (question: QuizQuestion, option: LessonOption) => {
    const next = { ...answers, [question.key]: option.id };
    setAnswers(next);
    setAnswerFeedback((previous) => ({ ...previous, [question.key]: getFeedback(option.isCorrect ? "correct" : "wrong", state.explanationTone, isEn) }));
    if (quizQuestions.every((item) => next[item.key] !== undefined)) {
      const count = quizQuestions.filter((item) => item.options.some((candidate) => candidate.id === next[item.key] && candidate.isCorrect)).length;
      setReviewFeedback(count / quizQuestions.length >= 0.85 ? getFeedback("reviewSuccess", state.explanationTone, isEn) : "");
    }
  };

  const handleCopySummary = async () => {
    const text = buildShareableProgressSummaryText({
      learnerName: state.learnerName,
      completedLessons: snapshot.completedLessonsCount,
      totalLessons: snapshot.totalLessons,
      masteredSkills: snapshot.masteredSkillsCount,
      simulatorCompletedTasks: snapshot.simCompletedTasks,
      simulatorTotalTasks: snapshot.simTotalTasks,
      interviewChecked: snapshot.interviewCheckedCount,
      interviewTotal: snapshot.interviewTotal,
      checklistDone: snapshot.checklistDone,
      checklistTotal: snapshot.checklistTotal,
      priorityTopicsAr: snapshot.priorityLessons.map(
        (item) => `${item.skillTitleAr} (${item.reasonAr})`,
      ),
    });

    try {
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement("textarea");
        el.value = text;
        el.setAttribute("readonly", "true");
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      api.showToast(
        isEn
          ? "Could not copy summary automatically."
          : "تعذّر نسخ الملخص تلقائيًا من المتصفح.",
        "info",
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* ---------------- Readiness Snapshot Strip ---------------- */}
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="emg-section-title">
              <Target size={17} aria-hidden="true" />
              {isEn ? "Readiness snapshot" : "تشخيص الجاهزية الحالي"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "Live numbers calculated from your local progress, simulator, interview bank, and workplace checklists."
                : "أرقام حقيقية محسوبة مباشرة من تقدّمك المحلي في الدروس، ومحاكي EMG، وأسئلة الإنترفيو، ونماذج العمل."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopySummary}
            className="relative z-10 inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#047857] bg-[#047857] px-3 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
          >
            {copiedSummary ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )}
            {copiedSummary ? "تم النسخ ✓" : "نسخ ملخص تقدّمي"}
          </button>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-[var(--emg-muted)]">
              <BookOpen size={13} aria-hidden="true" />
              الدروس المتقنة
            </p>
            <p
              className="num-tabular mt-1 text-lg font-bold text-[var(--emg-ink)]"
              dir="ltr"
            >
              {snapshot.completedLessonsCount} / {snapshot.totalLessons}
            </p>
            <div className="emg-progress-track mt-1.5">
              <span
                className="emg-progress-fill"
                style={{
                  transform: `scaleX(${
                    snapshot.totalLessons > 0
                      ? snapshot.completedLessonsCount / snapshot.totalLessons
                      : 0
                  })`,
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-[var(--emg-muted)]">
              <Sparkles size={13} aria-hidden="true" />
              مهام محاكي EMG
            </p>
            <p
              className="num-tabular mt-1 text-lg font-bold text-[var(--emg-ink)]"
              dir="ltr"
            >
              {snapshot.simCompletedTasks} / {snapshot.simTotalTasks}
            </p>
            <div className="emg-progress-track mt-1.5">
              <span
                className="emg-progress-fill"
                style={{
                  transform: `scaleX(${
                    snapshot.simTotalTasks > 0
                      ? snapshot.simCompletedTasks / snapshot.simTotalTasks
                      : 0
                  })`,
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-[var(--emg-muted)]">
              <HelpCircle size={13} aria-hidden="true" />
              أسئلة الإنترفيو المراجَعة
            </p>
            <p
              className="num-tabular mt-1 text-lg font-bold text-[var(--emg-ink)]"
              dir="ltr"
            >
              {snapshot.interviewCheckedCount} / {snapshot.interviewTotal}
            </p>
            <div className="emg-progress-track mt-1.5">
              <span
                className="emg-progress-fill"
                style={{
                  transform: `scaleX(${
                    snapshot.interviewTotal > 0
                      ? snapshot.interviewCheckedCount / snapshot.interviewTotal
                      : 0
                  })`,
                }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-[var(--emg-muted)]">
              <ClipboardCheck size={13} aria-hidden="true" />
              بنود قوالب العمل المنجزة
            </p>
            <p
              className="num-tabular mt-1 text-lg font-bold text-[var(--emg-ink)]"
              dir="ltr"
            >
              {snapshot.checklistDone} / {snapshot.checklistTotal}
            </p>
            <div className="emg-progress-track mt-1.5">
              <span
                className="emg-progress-fill"
                style={{
                  transform: `scaleX(${
                    snapshot.checklistTotal > 0
                      ? snapshot.checklistDone / snapshot.checklistTotal
                      : 0
                  })`,
                }}
              />
            </div>
          </div>
        </div>

        {/* ---------------- Priority Review List ---------------- */}
        <div className="mt-4 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[var(--emg-ink)]">
              أولوية المراجعة الآن
            </p>
            <span className="num-tabular emg-badge" dir="ltr">
              {snapshot.priorityLessons.length}
            </span>
          </div>

          {snapshot.priorityLessons.length === 0 ? (
            <p className="mt-2 rounded-lg border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-2.5 text-xs font-semibold text-[var(--emg-success)]">
              أحسنت! كل المهارات الحالية متقنة ولا توجد مراجعات متأخرة. جرّب الاختبار الشامل بالأسفل للحفاظ على الجاهزية.
            </p>
          ) : (
            <ul className="mt-2 space-y-2">
              {snapshot.priorityLessons.map((item) => (
                <li
                  key={item.lessonId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="relative z-10 num-tabular rounded bg-[#065F46] px-1.5 py-0.5 text-[10px] font-bold text-white"
                        dir="ltr"
                      >
                        L{item.level} · #{item.order}
                      </span>
                      <p className="text-xs font-bold text-[var(--emg-ink)]">
                        {item.skillTitleAr}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[var(--emg-muted)]">
                      {item.reasonAr}
                    </p>
                  </div>
                  {onOpenLesson ? (
                    <LessonAccessButton lessonId={item.lessonId} api={api} label={isEn ? "Open lesson" : "افتح الدرس"} onOpenLesson={onOpenLesson} />
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* ---------------- Dynamic 10-Question Review Quiz ---------------- */}
      {finalAssessment ?? (
      <section className="emg-card emg-card-pad space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="emg-section-title">
              <RefreshCw size={17} aria-hidden="true" />
              اختبار المراجعة الشامل (10 أسئلة)
            </h2>
            <p className="mt-1 max-w-[46ch] text-xs leading-relaxed text-slate-600 sm:text-[13px]">
              اختبر فهمك عبر 10 أسئلة متوازنة من المستويات الأربعة لمتابعة جاهزيتك بدون تعديل نسب الإتقان.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span className="num-tabular emg-badge emg-badge-gold" dir="ltr">
              {correctCount} / {quizQuestions.length}
            </span>
            <button
              type="button"
              onClick={handleReshuffle}
              className="relative z-10 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#047857] bg-[#047857] px-3 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
            >
              <RotateCcw size={13} aria-hidden="true" />
              اختبار جديد
            </button>
          </div>
        </div>

        {/* Final score summary card when all 10 answered */}
        {allAnswered ? (
          <div
            className={cn(
              "rounded-xl border p-3.5",
              tier.tone === "success" &&
                "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-ink)]",
              tier.tone === "info" &&
                "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-ink)]",
              tier.tone === "warn" &&
                "border-[var(--emg-danger)] bg-[#FDECEC] text-[#B42E2A]",
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold">{tier.title}</p>
              <span
                className="relative z-10 num-tabular rounded-full bg-[#065F46] px-3 py-1 text-xs font-bold text-white"
                dir="ltr"
              >
                {correctCount} / {quizQuestions.length}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed">{tier.note}</p>
            {reviewFeedback ? <p className="emg-badge-pop mt-2 text-xs font-bold">{reviewFeedback}</p> : null}
          </div>
        ) : null}

        <div className="space-y-3">
          {quizQuestions.map((question, qIndex) => {
            const pickedId = answers[question.key];
            const answered = pickedId !== undefined;
            const pickedOption = question.options.find((o) => o.id === pickedId);
            const isCorrect = Boolean(pickedOption?.isCorrect);
            const hintOpen = Boolean(shownHints[question.key]);
            const misconceptionNote =
              !isCorrect && pickedOption
                ? pickedOption.customNoteAr ||
                  (pickedOption.misconceptionId
                    ? MISCONCEPTION_NOTES_AR[pickedOption.misconceptionId]
                    : undefined)
                : undefined;

            return (
              <article
                key={`${seed}-${question.key}`}
                className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-start gap-2.5">
                    <span
                      className="relative z-10 num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#065F46] text-[11px] font-bold text-white"
                      dir="ltr"
                    >
                      {qIndex + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="num-tabular emg-badge text-[10px]" dir="ltr">
                          L{question.lessonLevel} · #{question.lessonOrder}
                        </span>
                        <span className="text-[11px] font-semibold text-[var(--emg-muted)]">
                          {question.skillTitleAr}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-bold leading-relaxed text-[var(--emg-ink)]">
                        {question.scenarioAr}
                      </p>
                    </div>
                  </div>

                  {!answered && question.hintAr ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (!hintOpen) api.showToast(getFeedback("hint", state.explanationTone, isEn), "info");
                        setShownHints((prev) => ({
                          ...prev,
                          [question.key]: !prev[question.key],
                        }));
                      }}
                      className="emg-btn emg-btn-secondary min-h-8 shrink-0 px-2.5 text-[10px]"
                    >
                      {hintOpen ? "إخفاء التلميح" : "تلميح"}
                    </button>
                  ) : null}
                </div>

                {hintOpen && !answered ? (
                  <p className="mt-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                    <span className="font-bold text-[var(--emg-ink)]">تلميح: </span>
                    <RichText api={api} text={question.hintAr} />
                  </p>
                ) : null}

                <div className="mt-3 space-y-1.5">
                  {question.options.map((opt) => {
                    const isPicked = pickedId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => answerQuestion(question, opt)}
                        className={cn(
                          "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-xs font-semibold transition-colors",
                          !answered &&
                            "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                          answered &&
                            opt.isCorrect &&
                            "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-ink)]",
                          answered &&
                            isPicked &&
                            !opt.isCorrect &&
                            "border-[var(--emg-danger)] bg-[#FDECEC] text-[#B42E2A]",
                          answered &&
                            !isPicked &&
                            !opt.isCorrect &&
                            "border-[var(--emg-border)] text-[var(--emg-muted)] opacity-75",
                        )}
                      >
                        <span className="min-w-0 flex-1 break-words">
                          {opt.labelAr}
                        </span>
                        {answered && opt.isCorrect ? (
                          <Check
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-[var(--emg-success)]"
                          />
                        ) : answered && isPicked ? (
                          <AlertTriangle
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-[#B42E2A]"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {answered ? (
                  <div className="mt-2.5 space-y-2">
                    <div
                      className={cn(
                        "rounded-lg border p-2.5 text-[11px] leading-relaxed",
                        isCorrect
                          ? "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-ink)]"
                          : "border-[var(--emg-danger)] bg-[#FDECEC] text-[#B42E2A]",
                      )}
                    >
                      <p className="font-bold">
                        {isCorrect
                          ? "إجابة صحيحة!"
                          : "إجابة غير دقيقة — راجع الفكرة:"}
                      </p>
                      {answerFeedback[question.key] ? <p className="mt-1 font-semibold">{answerFeedback[question.key]}</p> : null}
                      {misconceptionNote ? (
                        <p className="mt-1">{misconceptionNote}</p>
                      ) : null}
                      {question.verificationLines.length > 0 ? (
                        <ul className="mt-1.5 list-disc space-y-0.5 ps-4 text-[var(--emg-ink)]">
                          {question.verificationLines.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>

                    {onOpenLesson ? (
                      <div className="flex justify-end">
                        <LessonAccessButton lessonId={question.lessonId} api={api} label={isEn ? "Review lesson" : "راجع الدرس"} onOpenLesson={onOpenLesson} />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </section>
      )}
    </div>
  );
}
