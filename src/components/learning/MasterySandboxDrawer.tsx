import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Eye,
  Lightbulb,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import { MASTERY_RULE } from "@/config/emgConfig";
import { MASTERY_DEMO_SKILLS, type MasteryContext } from "@/data/masteryDemoSkills";
import { REQUIRED_DISTINCT_CONTEXTS } from "@/engine/masteryEngine";
import { toneText } from "@/data/onboardingContent";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { SkillAttemptInput } from "@/types/domain";

/* ==========================================================================
   MasterySandboxDrawer — interactive 2/2 test bench.
   - 3 starter skills × 2 distinct contexts.
   - Hint / reveal-answer attempts are training only and never grant mastery.
   - Live 0/2 → 1/2 → 2/2 meter, distinct context proof and SVG checkmark.
   ========================================================================== */

interface MasterySandboxDrawerProps {
  api: AppApi;
  open: boolean;
  onClose: () => void;
}

export default function MasterySandboxDrawer({
  api,
  open,
  onClose,
}: MasterySandboxDrawerProps) {
  const { state, isEn } = api;
  const [selectedSkillId, setSelectedSkillId] = useState(
    MASTERY_DEMO_SKILLS[0].skillId,
  );
  const [contextIndex, setContextIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [revealedAnswer, setRevealedAnswer] = useState(false);
  const [lastResult, setLastResult] = useState<{
    statusReasonAr: string;
    justMastered: boolean;
  } | null>(null);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [lastAssisted, setLastAssisted] = useState<boolean | null>(null);
  const [lastExplanation, setLastExplanation] = useState<{
    colleague: string;
    calm_lecturer: string;
    direct_pro: string;
  } | null>(null);

  const selectedSkill =
    MASTERY_DEMO_SKILLS.find((skill) => skill.skillId === selectedSkillId) ??
    MASTERY_DEMO_SKILLS[0];
  const context: MasteryContext = selectedSkill.contexts[contextIndex];

  const progress = useMemo(
    () => state.skillProgress[selectedSkill.skillId],
    [state.skillProgress, selectedSkill.skillId],
  );
  const demonstrated = progress?.demonstratedContextIds ?? [];
  const progressCount = Math.min(
    demonstrated.length,
    REQUIRED_DISTINCT_CONTEXTS,
  );
  const mastered = progress?.status === "demonstrated_competence";
  const currentStatus =
    MASTERY_RULE.statuses.find((status) => status.value === progress?.status) ??
    MASTERY_RULE.statuses[0];

  const correctOption = context.options.find(
    (option) => option.id === context.correctOptionId,
  );
  const attemptFinished = selectedOptionId !== null && lastResult !== null;

  const resetAttempt = () => {
    setSelectedOptionId(null);
    setUsedHint(false);
    setRevealedAnswer(false);
    setLastResult(null);
    setLastCorrect(null);
    setLastAssisted(null);
    setLastExplanation(null);
  };

  const selectSkill = (skillId: string) => {
    setSelectedSkillId(skillId);
    setContextIndex(0);
    resetAttempt();
  };

  const selectContext = (index: number) => {
    setContextIndex(index);
    resetAttempt();
  };

  const selectOption = (optionId: string) => {
    if (attemptFinished) return;
    const correct = optionId === context.correctOptionId;
    const assisted = usedHint || revealedAnswer;
    const feedback = correct
      ? toneText(state.explanationTone, context.correctExplanation)
      : toneText(state.explanationTone, context.incorrectExplanation);
    const input: SkillAttemptInput = {
      contextId: context.contextId,
      correct,
      usedHint,
      usedGuidedSolution: false,
      revealedAnswer,
      errorTag: correct
        ? undefined
        : `${selectedSkill.skillId}:${context.contextId}`,
      feedback,
      nowISO: new Date().toISOString(),
    };
    const result = api.recordSkillAttempt(
      {
        skillId: selectedSkill.skillId,
        titleAr: selectedSkill.titleAr,
        titleEn: selectedSkill.titleEn,
      },
      input,
    );
    setSelectedOptionId(optionId);
    setLastResult({
      statusReasonAr: result.statusReasonAr,
      justMastered: result.justMastered,
    });
    setLastCorrect(correct);
    setLastAssisted(assisted);
    setLastExplanation(
      correct ? context.correctExplanation : context.incorrectExplanation,
    );
    api.showToast(
      result.justMastered
        ? isEn
          ? "Mastery proven! 2/2 unassisted ✓"
          : "أثبتّ كفاءة! 2/2 بدون مساعدة ✓"
        : correct
          ? isEn
            ? "Correct answer"
            : "إجابة صحيحة"
          : isEn
            ? "Not correct — review the explanation"
            : "إجابة غير صحيحة — راجع الشرح",
      result.justMastered || correct ? "success" : "error",
    );
  };

  const useHint = () => {
    setUsedHint(true);
    api.showToast(
      isEn
        ? "Hint used — this attempt counts as training only."
        : "تم استخدام تلميح — المحاولة دي تُحسب كتدريب فقط.",
      "info",
    );
  };

  const revealAnswer = () => {
    setRevealedAnswer(true);
    api.showToast(
      isEn
        ? "Answer revealed — this attempt counts as training only."
        : "تم إظهار الإجابة — المحاولة دي تُحسب كتدريب فقط.",
      "info",
    );
  };

  const recentAttempts = (progress?.attempts ?? []).slice(-5).reverse();

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEn ? "Mastery 2/2 test bench" : "معمل قاعدة الإتقان 2/2"}
      subtitle={
        isEn
          ? "Practice with or without hints — assisted attempts never grant mastery."
          : "تدرب مع أو بدون تلميح — المحاولات بمساعدة لا تمنح الإتقان."
      }
      footer={
        <button type="button" className="emg-btn emg-btn-primary w-full" onClick={onClose}>
          {isEn ? "Close" : "إغلاق"}
        </button>
      }
    >
      <div className="space-y-3">
        <div className="flex items-start gap-2 rounded-xl border border-[#ead9b8] bg-[#fef6e6] px-3.5 py-2.5 text-xs font-semibold leading-relaxed text-[#6E4E1F]">
          <Sparkles size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-[#6E4E1F]" />
          <p>
            {isEn
              ? "Quick practice on 3 core skills to try the 2/2 unassisted mastery rule — for the full 18-lesson curriculum, open the My Journey tab."
              : "تدريب سريع على 3 مهارات أساسية لتجربة قاعدة الإتقان 2/2 بدون تلميح — وللمنهج الكامل (18 درس) افتح تبويب «رحلتي»."}
          </p>
        </div>

        {/* Skill selector */}
        <div className="grid gap-1.5">
          {MASTERY_DEMO_SKILLS.map((skill) => {
            const active = skill.skillId === selectedSkill.skillId;
            const skillProgress = state.skillProgress[skill.skillId];
            return (
              <button
                key={skill.skillId}
                type="button"
                onClick={() => selectSkill(skill.skillId)}
                className={cn(
                  "relative z-10 flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start transition-colors",
                  active
                    ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                    : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)]",
                )}
              >
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold">
                    {isEn ? skill.titleEn : skill.titleAr}
                  </span>
                  <span
                    className={cn(
                      "block truncate text-[10px]",
                      active ? "text-white/80" : "text-[var(--emg-muted)]",
                    )}
                  >
                    {skillProgress
                      ? `${skillProgress.demonstratedContextIds.length}/${REQUIRED_DISTINCT_CONTEXTS} · ${isEn ? "contexts" : "سياقات"}`
                      : isEn
                        ? "Not started"
                        : "لم يبدأ"}
                  </span>
                </span>
                {skillProgress?.status === "demonstrated_competence" ? (
                  <Check
                    size={15}
                    aria-hidden="true"
                    className={active ? "text-white" : "text-[var(--emg-success)]"}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Context selector */}
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold text-[var(--emg-muted)]">
            {isEn ? "Choose a context:" : "اختار السياق:"}
          </p>
          <div className="flex flex-wrap gap-2">
            {selectedSkill.contexts.map((item, index) => {
              const active = index === contextIndex;
              const isDemonstrated = demonstrated.includes(item.contextId);
              return (
                <button
                  key={item.contextId}
                  type="button"
                  onClick={() => selectContext(index)}
                  className={cn(
                    "relative z-10 inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-[11px] font-semibold transition-colors",
                    active
                      ? "border-[#047857] bg-[#047857] text-white"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                  )}
                >
                  <span className="num-tabular opacity-80" dir="ltr">
                    {index + 1}
                  </span>
                  <span className="num-tabular">
                    {isEn ? item.titleEn : item.titleAr}
                  </span>
                  {isDemonstrated ? (
                    <Check
                      size={13}
                      aria-hidden="true"
                      className={cn(
                        "shrink-0",
                        active ? "text-white" : "text-[var(--emg-success)]",
                      )}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live progress */}
        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[var(--emg-ink)]">
              {isEn ? "2/2 unassisted mastery" : "إتقان 2/2 بدون مساعدة"}
            </p>
            <span className="num-tabular text-xs font-bold" dir="ltr">
              {progressCount}/{REQUIRED_DISTINCT_CONTEXTS}
            </span>
          </div>
          <div className="emg-progress-track mt-2">
            <span
              className="emg-progress-fill"
              style={{
                transform: `scaleX(${progressCount / REQUIRED_DISTINCT_CONTEXTS})`,
              }}
            />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "emg-badge",
                mastered ? "emg-badge-success" : "emg-badge",
              )}
            >
              {mastered ? (
                <Check size={11} aria-hidden="true" />
              ) : (
                <Sparkles size={11} aria-hidden="true" />
              )}
              {isEn
                ? currentStatus.labelEn
                : currentStatus.labelAr}
            </span>
            {selectedSkill.contexts.map((item, index) => (
              <span
                key={item.contextId}
                className={cn(
                  "emg-badge",
                  demonstrated.includes(item.contextId)
                    ? "emg-badge-success"
                    : "",
                )}
              >
                <span className="num-tabular" dir="ltr">
                  C{index + 1}
                </span>
                {demonstrated.includes(item.contextId) ? (
                  <Check size={10} aria-hidden="true" />
                ) : null}
              </span>
            ))}
          </div>
          {mastered || lastResult?.justMastered ? (
            <svg
              className="check-draw mt-2 h-10 w-10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--emg-success)"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12l5 5L20 6" />
            </svg>
          ) : null}
        </div>

        {/* Question */}
        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
          <p className="text-[11px] font-bold text-[var(--emg-secondary)]">
            {isEn ? context.titleEn : context.titleAr}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn ? context.scenarioEn : context.scenarioAr}
          </p>
          <p className="num-tabular mt-2 text-sm font-bold leading-relaxed text-[var(--emg-ink)]">
            {isEn ? context.questionEn : context.questionAr}
          </p>

          <div className="mt-2 space-y-1.5">
            {context.options.map((option) => {
              const selected = selectedOptionId === option.id;
              const correct = option.id === context.correctOptionId;
              const revealed = selectedOptionId !== null;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => selectOption(option.id)}
                  disabled={revealed || revealedAnswer}
                  className={cn(
                    "flex min-h-11 w-full items-center gap-2 rounded-xl border p-2.5 text-start transition-colors",
                    !revealed &&
                      "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                    revealed && correct &&
                      "border-[var(--emg-success)] bg-[var(--emg-success-bg)]",
                    revealed && selected && !correct &&
                      "border-[var(--emg-danger)] bg-[#FDECEC]",
                    revealed && !selected && !correct &&
                      "border-[var(--emg-border)] opacity-70",
                  )}
                >
                  <span
                    className="num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] text-[10px] font-bold text-[var(--emg-brand)]"
                    dir="ltr"
                  >
                    {option.id}
                  </span>
                  <span className="num-tabular min-w-0 flex-1 text-xs font-semibold leading-relaxed text-[var(--emg-ink)]">
                    {isEn ? option.labelEn : option.labelAr}
                  </span>
                  {revealed && correct ? (
                    <Check size={14} aria-hidden="true" className="text-[var(--emg-success)]" />
                  ) : null}
                  {revealed && selected && !correct ? (
                    <AlertTriangle size={14} aria-hidden="true" className="text-[var(--emg-danger-text)]" />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary min-h-11 text-xs"
              onClick={useHint}
              disabled={usedHint || revealedAnswer || attemptFinished}
            >
              <Lightbulb size={14} aria-hidden="true" />
              {isEn ? "Use hint (training only)" : "استخدم تلميح (يحسب كتدريب فقط)"}
            </button>
            <button
              type="button"
              className="emg-btn emg-btn-secondary min-h-11 text-xs"
              onClick={revealAnswer}
              disabled={usedHint || revealedAnswer || attemptFinished}
            >
              <Eye size={14} aria-hidden="true" />
              {isEn ? "Reveal answer (training only)" : "إظهار الإجابة (يحسب كتدريب فقط)"}
            </button>
          </div>

          {usedHint ? (
            <p className="emg-banner-info mt-2">
              {isEn ? context.hintEn : context.hintAr}
            </p>
          ) : null}
          {revealedAnswer && correctOption ? (
            <div className="mt-2 rounded-lg border border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] p-2 text-[11px] text-[var(--emg-warning)]">
              <p className="font-bold">
                {isEn ? "Correct answer" : "الإجابة الصحيحة"}: {isEn ? correctOption.labelEn : correctOption.labelAr}
              </p>
              <p className="mt-1">
                {toneText(
                  state.explanationTone,
                  context.correctExplanation,
                )}
              </p>
            </div>
          ) : null}
        </div>

        {/* Result feedback */}
        {attemptFinished && lastResult && lastExplanation ? (
          <div
            className={cn(
              "fade-in rounded-xl border p-3",
              lastCorrect
                ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)]"
                : "border-[var(--emg-danger)] bg-[#FDECEC]",
            )}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {lastCorrect ? (
                <Check size={14} aria-hidden="true" className="text-[var(--emg-success)]" />
              ) : (
                <AlertTriangle size={14} aria-hidden="true" className="text-[var(--emg-danger-text)]" />
              )}
              <span
                className={cn(
                  "text-xs font-bold",
                  lastCorrect ? "text-[var(--emg-success)]" : "text-[var(--emg-danger-text)]",
                )}
              >
                {lastCorrect
                  ? isEn
                    ? "Correct"
                    : "إجابة صحيحة"
                  : isEn
                    ? "Not correct"
                    : "إجابة غير صحيحة"}
              </span>
              {lastAssisted ? (
                <span className="emg-badge emg-badge-contra">
                  {isEn ? "Assisted · training only" : "مساعدة · تدريب فقط"}
                </span>
              ) : (
                <span className="emg-badge emg-badge-success">
                  {isEn ? "Unassisted" : "بدون مساعدة"}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-ink)]">
              {toneText(state.explanationTone, lastExplanation)}
            </p>
            <p className="mt-1 text-[11px] font-semibold text-[var(--emg-muted)]">
              {lastResult.statusReasonAr}
            </p>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="emg-btn emg-btn-secondary"
            onClick={resetAttempt}
          >
            <RefreshCw size={15} aria-hidden="true" />
            {isEn ? "Try again" : "إعادة المحاولة"}
          </button>
        </div>

        <p className="emg-banner-info">
          {isEn
            ? "Retrying the same contextId does NOT count twice. Mastery needs two DISTINCT contexts solved correctly and unassisted."
            : "إعادة المحاولة في نفس contextId لا تُحتسب مرتين. الإتقان يحتاج سياقين مختلفين مقروءين إجابة صحيحة وبدون مساعدة."}
        </p>

        {/* SR flash */}
        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
            <Sparkles size={13} aria-hidden="true" className="text-[var(--emg-warning)]" />
            {isEn ? "Spaced-repetition flash" : "مراجعة متباعدة سريعة"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--emg-ink)]">
            {isEn ? selectedSkill.srFlash.questionEn : selectedSkill.srFlash.questionAr}
          </p>
          <p className="mt-1 text-[11px] text-[var(--emg-muted)]">
            {isEn ? selectedSkill.srFlash.answerEn : selectedSkill.srFlash.answerAr}
          </p>
        </div>

        {/* Recent attempts */}
        {recentAttempts.length > 0 ? (
          <div>
            <p className="emg-label">{isEn ? "Recent attempts" : "أحدث المحاولات"}</p>
            <div className="space-y-1">
              {recentAttempts.map((attempt) => {
                const assisted =
                  attempt.usedHint ||
                  attempt.usedGuidedSolution ||
                  attempt.revealedAnswer;
                return (
                  <div
                    key={attempt.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--emg-border)] px-2 py-1.5 text-[10px]"
                  >
                    <span className="num-tabular" dir="ltr">
                      {attempt.contextId}
                    </span>
                    <span
                      className={cn(
                        "font-semibold",
                        attempt.correct
                          ? "text-[var(--emg-success)]"
                          : "text-[var(--emg-danger-text)]",
                      )}
                    >
                      {attempt.correct
                        ? isEn
                          ? "Correct"
                          : "صح"
                        : isEn
                          ? "Wrong"
                          : "غلط"}
                    </span>
                    <span
                      className={cn(
                        "emg-badge",
                        assisted ? "emg-badge-contra" : "emg-badge-success",
                      )}
                    >
                      {assisted
                        ? isEn
                          ? "Assisted"
                          : "مساعدة"
                        : isEn
                          ? "Unassisted"
                          : "بدون مساعدة"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </Drawer>
  );
}
