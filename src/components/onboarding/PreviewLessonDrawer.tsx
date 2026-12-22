import { useEffect, useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import Drawer from "@/components/common/Drawer";
import { Money } from "@/components/common/Amount";
import {
  PREVIEW_LESSON,
  TONE_OPTIONS,
  toneText,
  type PreviewLessonOption,
} from "@/data/onboardingContent";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { ExplanationTone } from "@/types/domain";

/* ==========================================================================
   Level-0 interactive preview lesson: Profit vs. Cash Flow.
   Saves completion + last answer, logs audit, and adapts explanations live
   to the selected explanation tone from inside the drawer.
   ========================================================================== */

interface PreviewLessonDrawerProps {
  open: boolean;
  onClose: () => void;
  api: AppApi;
}

const STEP_TAGS: Record<string, string> = {
  t1: "رأس مال · 3010",
  t2: "مشتريات بضاعة · 1040",
  t3: "مبيعات آجلة · 4010",
  t4: "مصروفات · 5040",
};

const TONE_SHORT: Record<ExplanationTone, string> = {
  colleague: "زميل",
  calm_lecturer: "محاضر",
  direct_pro: "عملي",
};

function optionLabel(option: PreviewLessonOption, isEn: boolean): { prefix: string; profitMinor: number; cashMinor: number } {
  return {
    prefix: isEn
      ? option.profitMinor < 0
        ? "Loss"
        : "Profit"
      : option.profitMinor < 0
        ? "خسارة"
        : "ربح",
    profitMinor: option.profitMinor,
    cashMinor: option.cashMinor,
  };
}

export default function PreviewLessonDrawer({ open, onClose, api }: PreviewLessonDrawerProps) {
  const { state, isEn, patchState, addAudit, showToast } = api;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedId(null);
      setAnswered(false);
    }
  }, [open]);

  const tone = state.explanationTone;
  const selectedOption = PREVIEW_LESSON.options.find((option) => option.id === selectedId) ?? null;
  const isCorrect = selectedOption?.correct === true;

  const handleSelect = (option: PreviewLessonOption) => {
    if (answered) return;
    setSelectedId(option.id);
    setAnswered(true);
    patchState({ previewLessonCompleted: true, previewLessonLastAnswerCorrect: option.correct });
    addAudit({
      actionType: "preview_lesson_answered",
      summaryAr: option.correct
        ? "أجاب إجابة صحيحة في درس «الربح مقابل الكاش»"
        : "أجاب إجابة غير صحيحة في درس «الربح مقابل الكاش»",
      beforeValue: state.previewLessonLastAnswerCorrect === null ? "غير مجاب" : String(state.previewLessonLastAnswerCorrect),
      afterValue: String(option.correct),
    });
    showToast(
      option.correct ? "إجابة صحيحة ✓" : "إجابة غير صحيحة — راجع الشرح",
      option.correct ? "success" : "error",
    );
  };

  const changeTone = (nextTone: ExplanationTone) => {
    if (tone === nextTone) return;
    patchState({ explanationTone: nextTone });
    addAudit({
      actionType: "tone_changed",
      summaryAr: "تم تغيير روح الشرح من داخل الدرس التجريبي",
      beforeValue: tone,
      afterValue: nextTone,
    });
  };

  const resetAttempt = () => {
    setSelectedId(null);
    setAnswered(false);
  };

  const profit = PREVIEW_LESSON.equations.profit;
  const cash = PREVIEW_LESSON.equations.cash;
  const balance = PREVIEW_LESSON.equations.balance;
  const assetsTotal = balance.assets.reduce((total, item) => total + item.minor, 0);
  const equityTotal = balance.equity.reduce((total, item) => total + item.minor, 0);
  const balanceOk = assetsTotal === equityTotal && assetsTotal === balance.totalMinor;

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEn ? PREVIEW_LESSON.titleEn : PREVIEW_LESSON.titleAr}
      subtitle={
        isEn
          ? "Level 0 · 5 minutes · browser-only interactive demo"
          : "الدرس التجريبي · 5 دقايق · معاينة تفاعلية في المتصفح"
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--emg-muted)]">
            {state.previewLessonCompleted ? (
              <>
                <Check size={13} aria-hidden="true" className="text-[var(--emg-success)]" />
                {isEn ? "Lesson completed" : "الدرس مكتمل ✓"}
              </>
            ) : isEn ? (
              "Answer to complete the lesson"
              ) : (
              "أجب على السؤال عشان تكمّل الدرس"
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {answered ? (
              <button type="button" className="emg-btn emg-btn-secondary" onClick={resetAttempt}>
                <RotateCcw size={15} aria-hidden="true" />
                {isEn ? "Try again" : "إعادة المحاولة"}
              </button>
            ) : null}
            <button type="button" className="emg-btn emg-btn-primary" onClick={onClose}>
              {isEn ? "Close" : "إغلاق"}
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      }
    >
      {/* Scenario timeline */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold text-[var(--emg-muted)]">
          {isEn ? "Balanced scenario — month timeline" : "الموقف المتزامن — timeline الشهر"}
        </p>
        {PREVIEW_LESSON.timeline.map((step) => {
          const negative = step.amountMinor < 0;
          return (
            <div
              key={step.id}
              className="flex gap-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3"
            >
              <span
                className="num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                style={{ background: "var(--emg-brand)", color: "#FFFFFF" }}
                dir="ltr"
              >
                {step.order}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold leading-relaxed text-[var(--emg-ink)]">
                  {isEn ? `Step ${step.order}` : step.titleAr}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="emg-badge">{STEP_TAGS[step.id]}</span>
                  <span className={cn("emg-badge", negative ? "emg-badge-danger" : "emg-badge-success")}>
                    {negative
                      ? isEn
                        ? "Cash out"
                        : "نقص كاش"
                      : isEn
                        ? "Cash in"
                        : "زيادة كاش"}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
                  <Money
                    minor={step.amountMinor}
                    className={cn(
                      "text-sm font-bold",
                      negative ? "text-[var(--emg-danger-text)]" : "text-[var(--emg-success)]",
                    )}
                  />
                  {step.noteAr && step.noteMinor !== undefined ? (
                    <span className="text-[11px] text-[var(--emg-muted)]">
                      {isEn ? step.noteAr : step.noteAr}:{" "}
                      <Money minor={step.noteMinor} currency={false} className="font-semibold text-[var(--emg-ink)]" />
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Question + options */}
      <div className="mt-5">
        <h3 className="text-sm font-bold leading-relaxed text-[var(--emg-ink)]">
          {isEn ? PREVIEW_LESSON.questionEn : PREVIEW_LESSON.questionAr}
        </h3>
        <div className="mt-3 space-y-2">
          {PREVIEW_LESSON.options.map((option) => {
            const label = optionLabel(option, isEn);
            const chosen = selectedId === option.id;
            const revealed = answered;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelect(option)}
                disabled={revealed}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-xl border p-3 text-start transition-colors",
                  !revealed && "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                  revealed && option.correct && "border-[var(--emg-success)] bg-[var(--emg-success-bg)]",
                  revealed && chosen && !option.correct && "border-[var(--emg-danger)] bg-[#FDECEC]",
                  revealed && !chosen && !option.correct && "border-[var(--emg-border)] opacity-70",
                )}
              >
                <span
                  className="num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] text-[11px] font-bold text-[var(--emg-brand)]"
                  dir="ltr"
                >
                  {option.id}
                </span>
                <span className="num-tabular min-w-0 flex-1 text-sm font-semibold text-[var(--emg-ink)]">
                  <span>{label.prefix}</span>
                  <Money minor={label.profitMinor} currency={false} className="mx-1" />
                  <span> | {isEn ? "Cash" : "كاش"} </span>
                  <Money minor={label.cashMinor} currency={false} />
                </span>
                {revealed && option.correct ? (
                  <span className="emg-badge emg-badge-success shrink-0">
                    <Check size={11} aria-hidden="true" />
                    {isEn ? "Correct" : "صحيحة"}
                  </span>
                ) : null}
                {revealed && chosen && !option.correct ? (
                  <span className="emg-badge emg-badge-danger shrink-0">
                    <X size={11} aria-hidden="true" />
                    {isEn ? "Your pick" : "اختيارك"}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tone switcher — live inside the drawer */}
      <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
        <span className="text-[11px] font-bold text-[var(--emg-muted)]">
          {isEn ? "Tone:" : "روح الشرح:"}
        </span>
        {TONE_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => changeTone(option.value)}
            className="emg-chip h-9 px-2.5 py-0 text-[11px]"
            data-active={tone === option.value}
            aria-pressed={tone === option.value}
          >
            {isEn ? option.labelEn : TONE_SHORT[option.value]}
          </button>
        ))}
      </div>

      {/* Result + equations */}
      {answered && selectedOption ? (
        <div className="fade-in mt-4 space-y-3">
          <div
            className={cn(
              "rounded-xl border p-3",
              isCorrect
                ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)]"
                : "border-[var(--emg-danger)] bg-[#FDECEC]",
            )}
          >
            <p
              className={cn(
                "flex items-center gap-1.5 text-xs font-bold",
                isCorrect ? "text-[var(--emg-success)]" : "text-[var(--emg-danger-text)]",
              )}
            >
              {isCorrect ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
              {isCorrect
                ? isEn
                  ? "Correct — profit and cash are different numbers"
                  : "صحيحة — الربح والكاش أرقام مختلفة"
                : isEn
                  ? "Not correct — review the verification below"
                  : "غير صحيحة — راجع التحقق أدناه"}
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--emg-ink)]">
              {toneText(
                tone,
                isCorrect ? PREVIEW_LESSON.explanations.correct : PREVIEW_LESSON.explanations.incorrect,
              )}
            </p>
          </div>

          <div className="space-y-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="text-[11px] font-bold text-[var(--emg-muted)]">
              {isEn ? "Exact equation verification" : "تحقق المعادلة بالظبط"}
            </p>

            <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2.5">
              <p className="text-[11px] font-bold text-[var(--emg-ink)]">{isEn ? "Profit" : "الربح"}</p>
              <div className="num-tabular money-ltr mt-1 flex flex-wrap items-center gap-1 text-sm font-semibold" dir="ltr">
                <Money minor={profit.revenueMinor} currency={false} />
                <span>−</span>
                <Money minor={profit.costMinor} currency={false} />
                <span>−</span>
                <Money minor={profit.expenseMinor} currency={false} />
                <span>=</span>
                <Money minor={profit.resultMinor} currency={false} />
                <span className="text-xs font-medium text-[var(--emg-muted)]">EGP</span>
              </div>
            </div>

            <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2.5">
              <p className="text-[11px] font-bold text-[var(--emg-ink)]">{isEn ? "Actual cash" : "الكاش الفعلي"}</p>
              <div className="num-tabular money-ltr mt-1 flex flex-wrap items-center gap-1 text-sm font-semibold" dir="ltr">
                <Money minor={cash.openingMinor} currency={false} />
                <span>−</span>
                <Money minor={cash.purchaseMinor} currency={false} />
                <span>−</span>
                <Money minor={cash.expenseMinor} currency={false} />
                <span>=</span>
                <Money minor={cash.resultMinor} currency={false} />
                <span className="text-xs font-medium text-[var(--emg-muted)]">EGP</span>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-[1fr_auto_1fr]">
              <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2.5">
                <p className="text-[11px] font-bold text-[var(--emg-ink)]">{isEn ? "Assets" : "الأصول"}</p>
                <ul className="mt-1 space-y-1 text-[11px] text-[var(--emg-muted)]">
                  {balance.assets.map((item) => (
                    <li key={item.labelAr} className="flex items-center justify-between gap-2">
                      <span>{isEn ? item.labelAr : item.labelAr}</span>
                      <Money minor={item.minor} currency={false} className="font-semibold text-[var(--emg-ink)]" />
                    </li>
                  ))}
                  <li className="flex items-center justify-between gap-2 border-t border-[var(--emg-border)] pt-1 font-bold text-[var(--emg-ink)]">
                    <span>{isEn ? "Total" : "الإجمالي"}</span>
                    <Money minor={assetsTotal} currency={false} />
                  </li>
                </ul>
              </div>

              <div className="flex items-center justify-center">
                <span
                  className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
                  style={{
                    background: balanceOk ? "var(--emg-success-bg)" : "#FDECEC",
                    color: balanceOk ? "var(--emg-success)" : "var(--emg-danger-text)",
                  }}
                >
                  {balanceOk ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}
                  =
                </span>
              </div>

              <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2.5">
                <p className="text-[11px] font-bold text-[var(--emg-ink)]">{isEn ? "Equity" : "حقوق الملكية"}</p>
                <ul className="mt-1 space-y-1 text-[11px] text-[var(--emg-muted)]">
                  {balance.equity.map((item) => (
                    <li key={item.labelAr} className="flex items-center justify-between gap-2">
                      <span>{item.labelAr}</span>
                      <Money minor={item.minor} currency={false} className="font-semibold text-[var(--emg-ink)]" />
                    </li>
                  ))}
                  <li className="flex items-center justify-between gap-2 border-t border-[var(--emg-border)] pt-1 font-bold text-[var(--emg-ink)]">
                    <span>{isEn ? "Total" : "الإجمالي"}</span>
                    <Money minor={equityTotal} currency={false} />
                  </li>
                </ul>
              </div>
            </div>

            <p className="text-[11px] text-[var(--emg-muted)]">
              {isEn
                ? `Assets (${assetsTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })} EGP) === Equity (${equityTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })} EGP)`
                : `الأصول (${assetsTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })} EGP) === حقوق الملكية (${equityTotal.toLocaleString("en-US", { minimumFractionDigits: 2 })} EGP)`}{" "}
              {balanceOk ? "✓" : "⚠"}
            </p>
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}
