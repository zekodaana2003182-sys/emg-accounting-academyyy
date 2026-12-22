import { useMemo } from "react";
import { Award, Check, Lock } from "lucide-react";
import { Money } from "@/components/common/Amount";
import FinancialStatementsView from "@/components/workspace/FinancialStatementsView";
import { previewPeriodClose } from "@/engine/financialStatements";
import { computeTrialBalance4Col } from "@/engine/accountingEngine";
import { resolveSimulatorAccounts } from "@/engine/simulatorGrader";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   MonthEndCloseTask (Task 18) — 6-step guided month-end close, CL-2026-01,
   locks 2026-01 in simulatorState.closedPeriods, renders post-close
   <FinancialStatementsView /> scoped to simulatorState.entries, and awards
   the Simulator Completion Badge (no external accreditation claims).
   ========================================================================== */

interface MonthEndCloseTaskProps {
  api: AppApi;
  onJumpToTask?: (taskId: string) => void;
}

export default function MonthEndCloseTask({
  api,
  onJumpToTask,
}: MonthEndCloseTaskProps) {
  const { state, isEn } = api;
  const sim = state.simulatorState;
  const simEntries = sim?.entries ?? [];
  const simClosed = sim?.closedPeriods ?? [];
  const taxEnabled = sim?.taxSnapshot.enabled ?? false;
  const isClosed = simClosed.includes("2026-01");
  const badgeEarned = Boolean(sim?.badgeEarned);

  const accounts = useMemo(
    () => resolveSimulatorAccounts(state.customAccounts ?? [], taxEnabled),
    [state.customAccounts, taxEnabled],
  );

  const tb = useMemo(
    () =>
      computeTrialBalance4Col(accounts, simEntries, "2026-01-31", {
        includeZero: false,
      }),
    [accounts, simEntries],
  );

  const closePreview = useMemo(
    () => previewPeriodClose("2026-01", accounts, simEntries, simClosed),
    [accounts, simEntries, simClosed],
  );

  const t11Done = Boolean(sim?.taskProgress.sim_t11?.completed);
  const t15Done =
    Object.keys(sim?.task15Decisions ?? {}).length >= 3 ||
    Boolean(sim?.taskProgress.sim_t15?.completed);
  const t16Done = Boolean(
    sim?.task16CorrectionEntryId || sim?.taskProgress.sim_t16?.completed,
  );
  const t17Done = Boolean(sim?.taskProgress.sim_t17?.completed);

  const checklist = [
    {
      id: "tb",
      done: tb.isFullyBalanced && simEntries.length > 0,
      labelAr: "1. ميزان المراجعة متوازن (الفرق 0.00)",
      labelEn: "1. Trial Balance balanced (diff 0.00)",
      taskId: undefined,
    },
    {
      id: "ar_ap",
      done: t11Done,
      labelAr: "2. مطابقة الأستاذ المساعد للعملاء والموردين (مهمة 11)",
      labelEn: "2. AR/AP subsidiary reconciliation (Task 11)",
      taskId: "sim_t11",
    },
    {
      id: "t15",
      done: t15Done,
      labelAr: "3. رفض المستندات الملغومة 3/3 (مهمة 15)",
      labelEn: "3. Messy Inbox rejected 3/3 (Task 15)",
      taskId: "sim_t15",
    },
    {
      id: "t16",
      done: t16Done,
      labelAr: "4. عكس وتصحيح الخطأ ERR-2026-01 (مهمة 16)",
      labelEn: "4. ERR-2026-01 reversed & corrected (Task 16)",
      taskId: "sim_t16",
    },
    {
      id: "t17",
      done: t17Done,
      labelAr: "5. اعتماد مذكرة تسوية البنك 620,800.00 (مهمة 17)",
      labelEn: "5. Bank reconciliation approved (Task 17)",
      taskId: "sim_t17",
    },
    {
      id: "close",
      done: isClosed,
      labelAr: "6. إقفال يناير 2026 بـ CL-2026-01",
      labelEn: "6. Close January 2026 with CL-2026-01",
      taskId: undefined,
    },
  ];

  const prereqsReady =
    tb.isFullyBalanced &&
    simEntries.length > 0 &&
    t11Done &&
    t15Done &&
    t16Done &&
    t17Done;

  // Scoped AppApi so <FinancialStatementsView /> reads ONLY simulatorState.entries
  const scopedApi = useMemo<AppApi>(
    () => ({
      ...api,
      state: {
        ...state,
        journalEntries: simEntries,
        closedPeriods: simClosed,
      },
    }),
    [api, state, simEntries, simClosed],
  );

  return (
    <div className="space-y-4">
      {/* 6-step guided close checklist */}
      <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
        <p className="text-xs font-bold text-[var(--emg-ink)]">
          {isEn
            ? "6-Step Guided Month-End Close Checklist"
            : "قائمة التحقق الموجهة لإقفال يناير 2026 (6 خطوات)"}
        </p>
        <ul className="mt-2 space-y-1.5 text-[11px]">
          {checklist.map((item) => (
            <li
              key={item.id}
              className={cn(
                "flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-2",
                item.done
                  ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
                  : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)]",
              )}
            >
              <span className="flex items-center gap-1.5 font-semibold">
                {item.done ? (
                  <Check size={13} aria-hidden="true" />
                ) : (
                  <Lock size={12} className="text-[var(--emg-muted)]" aria-hidden="true" />
                )}
                {isEn ? item.labelEn : item.labelAr}
              </span>
              {!item.done && item.taskId && onJumpToTask ? (
                <button
                  type="button"
                  onClick={() => onJumpToTask(item.taskId!)}
                  className="relative z-10 rounded-full border border-[var(--emg-brand)] bg-white px-2.5 py-1 text-[10px] font-bold text-[var(--emg-brand)]"
                >
                  {isEn ? "Open task" : "افتح المهمة"}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </div>

      {/* Preview closing entry */}
      <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-[var(--emg-ink)]">
            {isEn ? "Closing entry preview (CL-2026-01)" : "معاينة قيد الإقفال الآلي (CL-2026-01)"}
          </p>
          <span
            className={cn(
              "emg-badge",
              isClosed ? "emg-badge-success" : "emg-badge-gold",
            )}
          >
            {isClosed
              ? isEn
                ? "2026-01 Locked 🔒"
                : "2026-01 مقفلة 🔒"
              : isEn
                ? "Open"
                : "مفتوحة"}
          </span>
        </div>
        <div className="mt-2 space-y-1 text-[11px]">
          <div className="flex justify-between">
            <span>{isEn ? "Net Income / (Loss)" : "صافي الربح / (الخسارة)"}</span>
            <Money minor={closePreview.netIncomeMinor} currency={false} className="font-bold" />
          </div>
          <div className="flex justify-between">
            <span>{isEn ? "Closing entry Dr / Cr" : "إجمالي قيد الإقفال مدين / دائن"}</span>
            <span className="flex items-center gap-1.5">
              <Money minor={closePreview.totalDebitMinor} currency={false} />
              <span>/</span>
              <Money minor={closePreview.totalCreditMinor} currency={false} />
            </span>
          </div>
        </div>

        {!isClosed ? (
          <button
            type="button"
            disabled={!prereqsReady || !closePreview.canClose || state.demoRole === "REVIEWER"}
            onClick={() => {
              const res = api.closeSimulatorJanuary();
              api.showToast(
                res.ok
                  ? isEn
                    ? "January 2026 closed & badge awarded! 🏆"
                    : "تم إقفال يناير 2026 ومنحك وسام إتمام المحاكي! 🏆"
                  : res.error ?? "تعذر الإقفال",
                res.ok ? "success" : "error",
              );
            }}
            className={cn(
              "relative z-10 emg-btn mt-3 w-full",
              prereqsReady && closePreview.canClose && state.demoRole !== "REVIEWER"
                ? "bg-[var(--emg-brand)] text-white"
                : "bg-[var(--emg-surface-alt)] text-[var(--emg-muted)]",
            )}
          >
            <Lock size={15} aria-hidden="true" />
            {isEn
              ? "Close 2026-01 & post CL-2026-01"
              : "إقفال يناير 2026 وترحيل CL-2026-01"}
          </button>
        ) : null}
      </div>

      {/* Completion Badge Card (#172B2C surface, #D6AD73 gold border/icon) */}
      {badgeEarned ? (
        <div className="rounded-2xl border-2 border-[#D6AD73] bg-[#172B2C] p-4 text-white">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D6AD73] bg-black/20 text-[#D6AD73]">
              <Award size={22} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-white">
                {isEn
                  ? "EMG Trading Simulator Completion Badge"
                  : "وسام إتمام محاكي شركة EMG Trading — يناير 2026"}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/80">
                {isEn
                  ? "Awarded inside the app for completing the full practical accounting cycle (training milestone — not an external accreditation or official license)."
                  : "وسام تدريبي داخلي لإتمام الدورة المحاسبية العملية لشهر كامل بنجاح — إنجاز تدريبي داخل الأكاديمية وليس شهادة أو اعتمادًا مهنيًا خارجيًا."}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      {/* Post-close Financial Statements scoped strictly to simulatorState.entries */}
      <div className="space-y-2 border-t border-[var(--emg-border)] pt-3">
        <p className="text-xs font-bold text-[var(--emg-ink)]">
          {isEn
            ? "Post-Close Financial Statements (Simulator Only)"
            : "القوائم المالية الختامية (خاصة بالمحاكي فقط — مبيعات وخسارة يناير ظاهرة)"}
        </p>
        <FinancialStatementsView
          api={scopedApi}
          onOpenLedger={() => {}}
        />
      </div>
    </div>
  );
}
