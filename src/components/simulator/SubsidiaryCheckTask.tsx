import { useMemo } from "react";
import { AlertTriangle, Check, ClipboardCheck } from "lucide-react";
import { Money } from "@/components/common/Amount";
import { computeAllPartiesSummary } from "@/engine/accountingEngine";
import { TASK11_TARGETS } from "@/data/simulatorTasksPart2";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   SubsidiaryCheckTask (Task 11) — live AR/AP reconciliation check against
   simulatorState.entries. Posts ZERO journal entries.
   ========================================================================== */

interface SubsidiaryCheckTaskProps {
  api: AppApi;
  onJumpToTask?: (taskId: string) => void;
}

const PREREQ_TASKS = [
  "sim_t01",
  "sim_t02",
  "sim_t03",
  "sim_t04",
  "sim_t05",
  "sim_t06",
  "sim_t07",
  "sim_t08",
  "sim_t09",
  "sim_t10",
];

export default function SubsidiaryCheckTask({
  api,
  onJumpToTask,
}: SubsidiaryCheckTaskProps) {
  const { state, isEn } = api;
  const sim = state.simulatorState;
  const simEntries = sim?.entries ?? [];
  const taxEnabled = sim?.taxSnapshot.enabled ?? false;
  const isCompleted = sim?.taskProgress.sim_t11?.completed ?? false;

  const missingPrereqs = useMemo(
    () =>
      PREREQ_TASKS.filter((taskId) => !sim?.taskProgress[taskId]?.completed),
    [sim?.taskProgress],
  );

  const arReport = useMemo(
    () => computeAllPartiesSummary("customer", simEntries),
    [simEntries],
  );
  const apReport = useMemo(
    () => computeAllPartiesSummary("supplier", simEntries),
    [simEntries],
  );

  const expectedCustomer = taxEnabled
    ? TASK11_TARGETS.customerTaxOnMinor
    : TASK11_TARGETS.customerTaxOffMinor;
  const expectedSupplier = taxEnabled
    ? TASK11_TARGETS.supplierTaxOnMinor
    : TASK11_TARGETS.supplierTaxOffMinor;

  const afaq = arReport.parties.find(
    (p) => p.partyName.trim() === TASK11_TARGETS.customerName,
  );
  const nile = apReport.parties.find(
    (p) => p.partyName.trim() === TASK11_TARGETS.supplierName,
  );

  const arActual = afaq?.endingNormalMinor ?? 0;
  const apActual = nile?.endingNormalMinor ?? 0;

  const arDiffZero = arReport.controlAccountMismatchMinor === 0;
  const apDiffZero = apReport.controlAccountMismatchMinor === 0;
  const arTargetMatches = arActual === expectedCustomer;
  const apTargetMatches = apActual === expectedSupplier;
  const canComplete = arDiffZero && apDiffZero && arTargetMatches && apTargetMatches;

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs">
        <p className="font-bold text-[var(--emg-ink)]">
          {isEn
            ? "Control Account Reconciliation (Zero entries posted)"
            : "مطابقة الأستاذ المساعد مع حسابات الرقابة (بدون أي قيد)"}
        </p>
        <p className="mt-1 text-[11px] text-[var(--emg-muted)]">
          {isEn
            ? "Checks live simulatorState.entries using computeAllPartiesSummary."
            : "فحص مباشر من قيود المحاكي للتأكد من تطابق كشوف العملاء والموردين مع حسابي 1030 و 2010."}
        </p>
      </div>

      {missingPrereqs.length > 0 ? (
        <div className="rounded-xl border border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] p-3 text-xs text-[var(--emg-warning)]">
          <div className="flex items-start gap-2">
            <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-bold">
                {isEn
                  ? `${missingPrereqs.length} prerequisite task(s) from Tasks 1–10 are not completed yet.`
                  : `توجد ${missingPrereqs.length} مهمة من المهام 1–10 غير مكتملة بعد.`}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {missingPrereqs.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onJumpToTask?.(id)}
                    className="relative z-10 min-h-9 rounded-full border border-[var(--emg-warning)] bg-white px-2.5 text-[10px] font-bold text-[var(--emg-warning)]"
                  >
                    {id.replace("sim_t", isEn ? "Task " : "مهمة ")}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        {/* Customer 1030 Card */}
        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[var(--emg-ink)]">
              {isEn ? "Customer — 1030 (AR)" : "العميل — حساب الرقابة 1030"}
            </p>
            <span
              className={cn(
                "emg-badge",
                arDiffZero ? "emg-badge-success" : "emg-badge-danger",
              )}
            >
              {arDiffZero ? (
                <Check size={10} aria-hidden="true" />
              ) : (
                <AlertTriangle size={10} aria-hidden="true" />
              )}
              {isEn ? "Diff" : "الفرق"}:{" "}
              <Money minor={arReport.controlAccountMismatchMinor} currency={false} />
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[var(--emg-muted)]">
            {TASK11_TARGETS.customerName}
          </p>
          <div className="mt-2 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span>{isEn ? "Actual (Dr)" : "الرصيد الحالي (مدين)"}</span>
              <Money minor={arActual} currency={false} className="font-bold" />
            </div>
            <div className="flex justify-between">
              <span>
                {isEn
                  ? `Target (${taxEnabled ? "Tax ON 14%" : "Tax OFF"})`
                  : `المتوقع (${taxEnabled ? "ضريبة 14%" : "بدون ضريبة"})`}
              </span>
              <Money minor={expectedCustomer} currency={false} className="font-bold" />
            </div>
            <div className="flex justify-between border-t border-[var(--emg-border)] pt-1">
              <span>{isEn ? "GL 1030 Balance" : "رصيد الأستاذ العام 1030"}</span>
              <Money minor={arReport.controlAccountBalanceMinor} currency={false} />
            </div>
          </div>
        </div>

        {/* Supplier 2010 Card */}
        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[var(--emg-ink)]">
              {isEn ? "Supplier — 2010 (AP)" : "المورد — حساب الرقابة 2010"}
            </p>
            <span
              className={cn(
                "emg-badge",
                apDiffZero ? "emg-badge-success" : "emg-badge-danger",
              )}
            >
              {apDiffZero ? (
                <Check size={10} aria-hidden="true" />
              ) : (
                <AlertTriangle size={10} aria-hidden="true" />
              )}
              {isEn ? "Diff" : "الفرق"}:{" "}
              <Money minor={apReport.controlAccountMismatchMinor} currency={false} />
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[var(--emg-muted)]">
            {TASK11_TARGETS.supplierName}
          </p>
          <div className="mt-2 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span>{isEn ? "Actual (Cr)" : "الرصيد الحالي (دائن)"}</span>
              <Money minor={apActual} currency={false} className="font-bold" />
            </div>
            <div className="flex justify-between">
              <span>
                {isEn
                  ? `Target (${taxEnabled ? "Tax ON 14%" : "Tax OFF"})`
                  : `المتوقع (${taxEnabled ? "ضريبة 14%" : "بدون ضريبة"})`}
              </span>
              <Money minor={expectedSupplier} currency={false} className="font-bold" />
            </div>
            <div className="flex justify-between border-t border-[var(--emg-border)] pt-1">
              <span>{isEn ? "GL 2010 Balance" : "رصيد الأستاذ العام 2010"}</span>
              <Money minor={apReport.controlAccountBalanceMinor} currency={false} />
            </div>
          </div>
        </div>
      </div>

      {isCompleted ? (
        <div className="rounded-xl border border-[var(--emg-success)] bg-[var(--emg-success-bg)] p-3 text-xs font-bold text-[var(--emg-success)]">
          <Check size={14} className="me-1 inline" aria-hidden="true" />
          {isEn
            ? "Subsidiary ledgers reconciled (Diff 0.00 ✓)"
            : "تم اعتماد مطابقة الأستاذ المساعد بنجاح (الفرق 0.00 ✓)"}
        </div>
      ) : (
        <button
          type="button"
          disabled={!canComplete || state.demoRole === "REVIEWER"}
          onClick={() => {
            const res = api.completeSimulatorTaskCheck(
              "sim_t11",
              "sim_t11_s1",
              "مطابقة الأستاذ المساعد (1030 / 2010) — الفرق 0.00",
            );
            api.showToast(
              res.ok
                ? isEn
                  ? "Task 11 verified ✓"
                  : "تم التحقق من المهمة 11 بنجاح ✓"
                : res.error ?? "تعذر اعتماد المهمة",
              res.ok ? "success" : "error",
            );
          }}
          className={cn(
            "relative z-10 emg-btn w-full",
            canComplete && state.demoRole !== "REVIEWER"
              ? "bg-[var(--emg-brand)] text-white"
              : "bg-[var(--emg-surface-alt)] text-[var(--emg-muted)]",
          )}
        >
          <ClipboardCheck size={15} aria-hidden="true" />
          {isEn
            ? "Approve reconciliation check (no entry)"
            : "اعتماد المطابقة وإكمال المهمة (بدون قيد)"}
        </button>
      )}
    </div>
  );
}
