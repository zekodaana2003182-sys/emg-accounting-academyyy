import CodeText from "@/components/common/CodeText";
import { useEffect, useMemo, useState } from "react";
import { ArabicTitleWithAside, IsolatedLatin } from "@/components/common/BidiText";
import {
  Award,
  Check,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import ConfirmModal from "@/components/common/ConfirmModal";
import TrainingTaxStatus from "@/components/common/TrainingTaxStatus";
import { SIMULATOR_REQUIRED_AR } from "@/data/simulatorRequired";
import { Money } from "@/components/common/Amount";
import ZeroSumLogo from "@/components/common/ZeroSumLogo";
import DocumentTrailStrip from "@/components/simulator/DocumentTrailStrip";
import BusinessDocumentCard from "@/components/simulator/BusinessDocumentCard";
import SimulatorEntryComposer from "@/components/simulator/SimulatorEntryComposer";
import SubsidiaryCheckTask from "@/components/simulator/SubsidiaryCheckTask";
import MessyInboxLab from "@/components/simulator/MessyInboxLab";
import TrialBalanceDebugTask from "@/components/simulator/TrialBalanceDebugTask";
import BankRecLab from "@/components/simulator/BankRecLab";
import MonthEndCloseTask from "@/components/simulator/MonthEndCloseTask";
import FinancialStatementsView from "@/components/workspace/FinancialStatementsView";
import LedgerSourceBar from "@/components/workspace/LedgerSourceBar";
import {
  SIMULATOR_DEPARTMENTS,
  SIMULATOR_TASKS,
} from "@/data/simulatorTasksPart1";
import { SIMULATOR_TASKS_PART2 } from "@/data/simulatorTasksPart2";
import { computeBalanceSheet } from "@/engine/financialStatements";
import { computeTrialBalance4Col } from "@/engine/accountingEngine";
import { resolveSimulatorAccounts } from "@/engine/simulatorGrader";
import { COMPANY_CONFIG } from "@/config/emgConfig";
import { getFeedback } from "@/data/egyptianFeedback";
import { cn } from "@/utils/cn";
import { useActivityMinutes } from "@/utils/useActivityMinutes";
import type { AppApi } from "@/types/ui";
import type { SimulatorDepartmentId } from "@/types/simulator";

/* ==========================================================================
   CompanySimulator — isolated EMG Trading January 2026 simulator shell.
   Tasks 1–18 (Phase 5A + 5B), status & department filters, custom labs
   (T11, T15, T16, T17, T18), TB + Financial Statements drawer, badge card,
   and simulator-only reset.
   ========================================================================== */

const ALL_SIMULATOR_TASKS = [...SIMULATOR_TASKS, ...SIMULATOR_TASKS_PART2];

interface CompanySimulatorProps {
  api: AppApi;
  onGoToJournal?: () => void;
  /** One-shot request (from the lab ledger) to open the simulator statements. */
  openLedgerRequest?: boolean;
  onLedgerRequestHandled?: () => void;
  /** Switch to the lab ledger's statements (the other, separate book). */
  onOpenLabLedger?: () => void;
}

type DepartmentFilter = "all" | SimulatorDepartmentId;
type StatusFilter = "all" | "not_started" | "completed" | "challenges";
type DrawerTab = "tb" | "statements";

export default function CompanySimulator({
  api,
  onGoToJournal,
  openLedgerRequest,
  onLedgerRequestHandled,
  onOpenLabLedger,
}: CompanySimulatorProps) {
  const { state, isEn } = api;
  /* Daily goal: real activity minutes inside the simulator (emg_daily_v1). */
  useActivityMinutes(state.dailyMinutes);
  const sim = state.simulatorState;
  const started = sim?.started ?? false;
  // Keep the transaction snapshot for existing simulator accounting only;
  // current status badges read the central taxConfig directly.
  const taxSnapshot = sim?.taxSnapshot ?? {
    enabled: state.taxConfig.enabled,
    ratePercent: state.taxConfig.defaultRatePercent,
    treatment: state.taxConfig.defaultTreatment,
  };
  const [selectedTaskId, setSelectedTaskId] = useState(
    ALL_SIMULATOR_TASKS[0].id,
  );
  const [selectedStepIndex, setSelectedStepIndex] = useState(0);
  const [departmentFilter, setDepartmentFilter] =
    useState<DepartmentFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showTb, setShowTb] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("tb");
  const [confirmReset, setConfirmReset] = useState(false);
  const [balanceMessage, setBalanceMessage] = useState("");

  /* The lab's "open simulator ledger" button lands here: open the simulator's
     own statements (built only from simulatorState.entries). */
  useEffect(() => {
    if (!openLedgerRequest) return;
    setDrawerTab("statements");
    setShowTb(true);
    onLedgerRequestHandled?.();
  }, [openLedgerRequest, onLedgerRequestHandled]);

  const accounts = useMemo(
    () =>
      resolveSimulatorAccounts(
        state.customAccounts ?? [],
        taxSnapshot.enabled,
      ),
    [state.customAccounts, taxSnapshot.enabled],
  );
  const simEntries = sim?.entries ?? [];
  const simClosed = sim?.closedPeriods ?? [];
  const tb = useMemo(
    () =>
      computeTrialBalance4Col(accounts, simEntries, undefined, {
        includeZero: false,
      }),
    [accounts, simEntries],
  );
  const bs = useMemo(
    () => computeBalanceSheet("2026-01-31", accounts, simEntries),
    [accounts, simEntries],
  );

  const simulatorApi = useMemo<AppApi>(() => ({
    ...api,
    showToast: (message, kind = "info") => {
      if (kind === "success") api.showToast(`${getFeedback("simulatorSuccess", state.explanationTone, isEn)} ${message}`, kind);
      else if (kind === "error") api.showToast(`${getFeedback(/متوازن|توازن|مدين|دائن|balance/i.test(message) ? "balanceError" : "wrong", state.explanationTone, isEn)} ${message}`, kind);
      else api.showToast(message, kind);
    },
  }), [api, state.explanationTone, isEn]);

  const scopedApi = useMemo<AppApi>(
    () => ({
      ...simulatorApi,
      state: {
        ...state,
        journalEntries: simEntries,
        closedPeriods: simClosed,
      },
    }),
    [simulatorApi, state, simEntries, simClosed],
  );

  const selectedTask =
    ALL_SIMULATOR_TASKS.find((task) => task.id === selectedTaskId) ??
    ALL_SIMULATOR_TASKS[0];
  const selectedStep =
    selectedTask.steps[selectedStepIndex] ?? selectedTask.steps[0];

  const completedTasks = ALL_SIMULATOR_TASKS.filter(
    (task) => sim?.taskProgress[task.id]?.completed,
  ).length;

  const filteredTasks = ALL_SIMULATOR_TASKS.filter((task) => {
    if (departmentFilter !== "all" && task.department !== departmentFilter) {
      return false;
    }
    const done = Boolean(sim?.taskProgress[task.id]?.completed);
    if (statusFilter === "not_started") return !done;
    if (statusFilter === "completed") return done;
    if (statusFilter === "challenges") return task.order >= 15 && task.order <= 18;
    return true;
  });

  const jumpToTask = (taskId: string) => {
    setSelectedTaskId(taskId);
    setSelectedStepIndex(0);
    setStatusFilter("all");
    setDepartmentFilter("all");
  };

  if (!started) {
    return (
      <section className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-ink)] text-white">
        <div className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ZeroSumLogo variant="dark" size="md" />
            <span data-testid="simulator-tax-status" data-enabled={state.taxConfig.enabled} data-rate={state.taxConfig.defaultRatePercent} className="relative z-10 emg-badge border border-[var(--emg-gold)] bg-[var(--emg-ink)] text-[var(--emg-gold)]">
              <Lock size={11} aria-hidden="true" />
              <TrainingTaxStatus taxConfig={state.taxConfig} isEn={isEn} />
            </span>
          </div>
          <h1 className="mt-4 text-lg font-bold text-white">
            {isEn ? "EMG Trading Simulator" : "محاكي شركة EMG Trading"}
          </h1>
          <p className="mt-1 max-w-[52ch] text-xs leading-relaxed text-white/85 sm:text-[13px]">
            {isEn
              ? "Solve each task step by step for EMG Trading and keep entries and trial balance balanced before moving on."
              : "حل كل مهمة خطوة بخطوة على شركة EMG Trading وتأكد من توازن القيود والميزان قبل ما تنتقل للي بعدها."}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg border border-white/20 bg-white/10 p-2">
              <p className="text-white/70">{isEn ? "Country" : "الدولة"}</p>
              <p className="font-bold text-white">{COMPANY_CONFIG.countryAr}</p>
            </div>
            <div className="rounded-lg border border-white/20 bg-white/10 p-2">
              <p className="text-white/70">{isEn ? "Currency" : "العملة"}</p>
              <p className="num-tabular font-bold text-white" dir="ltr">
                <CodeText code={COMPANY_CONFIG.baseCurrency} />
              </p>
            </div>
            <div className="rounded-lg border border-white/20 bg-white/10 p-2">
              <p className="text-white/70">{isEn ? "Inventory" : "المخزون"}</p>
              <p className="font-bold text-white">
                {isEn ? "Perpetual" : "الجرد المستمر"}
              </p>
            </div>
            <div className="rounded-lg border border-white/20 bg-white/10 p-2">
              <p className="text-white/70">{isEn ? "Capital" : "رأس المال"}</p>
              <Money
                minor={COMPANY_CONFIG.initialCapitalMinor}
                currency={false}
                className="font-bold text-white"
              />
            </div>
          </div>
          <div className="mt-3 rounded-lg border border-[var(--emg-gold)] bg-black/20 p-2 text-[11px] text-[var(--emg-gold)]">
            <p className="font-bold">
              {isEn ? "Reserved codes activated" : "أكواد محجوزة مفعّلة داخل المحاكي"}
            </p>
            <p className="mt-1 num-tabular" dir="ltr">
              1011 · 1035 · 2015 · 2031 · 4030 · 5015
            </p>
            <p className="mt-1 leading-relaxed text-white/80">
              {isEn
                ? "2031 Input VAT carries a DEBIT balance (deductible tax, offset against output VAT 2030)."
                : "2031 ضريبة المدخلات رصيدها مدين: ضريبة قابلة للخصم تُعرض للتقاص مع ضريبة المخرجات 2030."}
              {taxSnapshot.enabled ? "" : isEn ? " (Not used while training tax is off.)" : " (غير مستخدم والضريبة التدريبية مطفأة.)"}
            </p>
          </div>
          <button
            type="button"
            className="emg-btn emg-btn-gold mt-4 w-full"
            onClick={() => api.startSimulator()}
          >
            <Play size={15} aria-hidden="true" />
            {isEn ? "Start January 2026 simulation" : "ابدأ محاكاة يناير 2026"}
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="emg-section-title">
              <Sparkles size={17} aria-hidden="true" />
              {isEn ? "EMG Trading Simulator" : "محاكي EMG Trading"}
            </h2>
            <p className="mt-1 max-w-[46ch] text-xs leading-relaxed text-slate-600 sm:text-[13px]">
              {isEn
                ? "Solve each task step by step for EMG Trading and keep entries and trial balance balanced before moving on."
                : "حل كل مهمة خطوة بخطوة على شركة EMG Trading وتأكد من توازن القيود والميزان قبل ما تنتقل للي بعدها."}
            </p>
          </div>
          <span
            data-testid="simulator-tax-status"
            data-enabled={state.taxConfig.enabled}
            data-rate={state.taxConfig.defaultRatePercent}
            className={cn(
              "emg-badge",
              state.taxConfig.enabled ? "emg-badge-success" : "emg-badge-contra",
            )}
          >
            <Lock size={11} aria-hidden="true" />
            <TrainingTaxStatus taxConfig={state.taxConfig} isEn={isEn} />
          </span>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--emg-muted)]">
            <span>{isEn ? "Progress" : "التقدم"}</span>
            <span className="num-tabular" dir="ltr">
              {completedTasks} / {ALL_SIMULATOR_TASKS.length}{" "}
              {isEn ? "completed" : "مكتمل"}
            </span>
          </div>
          <div className="emg-progress-track mt-1">
            <span
              className="emg-progress-fill"
              style={{
                transform: `scaleX(${completedTasks / ALL_SIMULATOR_TASKS.length})`,
              }}
            />
          </div>
        </div>

        {sim?.badgeEarned ? (
          <div className="mt-3 rounded-xl border-2 border-[#D6AD73] bg-[#0F2A26] p-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D6AD73] bg-black/20 text-[#D6AD73]">
                <Award size={18} aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-bold text-white">
                  {isEn
                    ? "EMG Trading Simulator Completed!"
                    : "وسام إتمام محاكي EMG Trading — يناير 2026"}
                </p>
                <p className="text-[10px] text-white/75">
                  {isEn
                    ? "Internal training milestone — January 2026 closed cleanly."
                    : "إنجاز تدريبي داخلي — تم إقفال يناير 2026 وتوازن القوائم بنجاح."}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="emg-badge">
            <Lock size={10} aria-hidden="true" />
            {isEn ? "Reserved codes" : "أكواد محجوزة"}{" "}
            <span className="num-tabular" dir="ltr">
              {sim?.activatedReservedCodes.length ?? 0}
            </span>
          </span>
          <button
            type="button"
            className="emg-btn emg-btn-secondary min-h-11 px-3 text-[11px]"
            onClick={() => { setBalanceMessage(simEntries.length ? getFeedback(bs.isBalanced && tb.isFullyBalanced ? "trialBalanceSuccess" : "balanceError", state.explanationTone, isEn) : ""); setShowTb(true); }}
          >
            <Sparkles size={13} aria-hidden="true" />
            {isEn ? "Simulator ledger & TB" : "دفتر وميزان المحاكي"}
          </button>
          <button
            type="button"
            className="emg-btn emg-btn-secondary min-h-11 px-3 text-[11px]"
            onClick={() => setConfirmReset(true)}
          >
            <RotateCcw size={13} aria-hidden="true" />
            {isEn ? "Reset simulator only" : "إعادة ضبط المحاكي فقط"}
          </button>
          {onGoToJournal ? (
            <button
              type="button"
              className="emg-btn emg-btn-secondary min-h-11 px-3 text-[11px]"
              onClick={onGoToJournal}
            >
              {isEn ? "Manual journals" : "القيود اليدوية"}
            </button>
          ) : null}
        </div>
      </section>

      <section className="emg-card emg-card-pad space-y-3">
        <div>
          <p className="emg-label">{isEn ? "Task Filter" : "تصفية المهام"}</p>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", ar: "الكل", en: "All" },
                { id: "not_started", ar: "لم يبدأ", en: "Not started" },
                { id: "completed", ar: "مكتمل", en: "Completed" },
                { id: "challenges", ar: "تحديات عملية (15–18)", en: "Challenges (15–18)" },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setStatusFilter(chip.id)}
                className={cn(
                  "relative z-10 min-h-10 rounded-full border px-3 text-[11px] font-bold",
                  statusFilter === chip.id
                    ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                    : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
                )}
              >
                {isEn ? chip.en : chip.ar}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="emg-label">{isEn ? "Departments" : "الأقسام"}</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              className={cn(
                "relative z-10 min-h-11 rounded-full border px-2.5 text-[11px] font-bold",
                departmentFilter === "all"
                  ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                  : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
              )}
              onClick={() => setDepartmentFilter("all")}
            >
              {isEn ? "All" : "الكل"}
            </button>
            {SIMULATOR_DEPARTMENTS.map((department) => (
              <button
                key={department.id}
                type="button"
                onClick={() => setDepartmentFilter(department.id)}
                className={cn(
                  "relative z-10 min-h-11 rounded-full border px-2.5 text-[11px] font-bold",
                  departmentFilter === department.id
                    ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                    : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
                )}
              >
                {isEn ? department.en : department.ar}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {filteredTasks.map((task) => {
          const progress = sim?.taskProgress[task.id];
          const completed = progress?.completed ?? false;
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => {
                setSelectedTaskId(task.id);
                setSelectedStepIndex(0);
              }}
              className={cn(
                "emg-card p-3 text-start transition-colors hover:border-[var(--emg-secondary)]",
                selectedTaskId === task.id &&
                  "border-[var(--emg-brand)]",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="num-tabular text-[11px] font-bold text-[var(--emg-secondary)]" dir="ltr">
                  {task.order}
                </span>
                {completed ? (
                  <span className="emg-badge emg-badge-success">
                    <Check size={10} aria-hidden="true" />
                    {isEn ? "Completed" : "مكتمل"}
                  </span>
                ) : (
                  <span className="emg-badge">{isEn ? "Available" : "متاحة"}</span>
                )}
              </div>
              <p className="mt-1 text-xs font-bold text-[var(--emg-ink)]">
                {isEn ? task.titleEn : <ArabicTitleWithAside text={task.titleAr} />}
              </p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-[var(--emg-muted)]">
                {isEn ? task.descriptionEn : <IsolatedLatin text={task.descriptionAr} />}
              </p>
            </button>
          );
        })}
      </div>

      {selectedTask ? (
        <section className="emg-card emg-card-pad">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-[var(--emg-ink)]">
                {isEn ? selectedTask.titleEn : <ArabicTitleWithAside text={selectedTask.titleAr} />}
              </p>
              <p className="text-[10px] text-[var(--emg-muted)]">
                {isEn ? selectedTask.descriptionEn : <IsolatedLatin text={selectedTask.descriptionAr} />}
              </p>
            </div>
            <span className="emg-badge">{selectedTask.department}</span>
          </div>

          <div className="mt-3">
            <DocumentTrailStrip
              currentStage={selectedStep.trailStage}
              isEn={isEn}
            />
          </div>

          <div className="mt-3">
            <BusinessDocumentCard
              document={selectedStep.document}
              isEn={isEn}
            />
          </div>

          {selectedTask.steps.length > 1 ? (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {selectedTask.steps.map((step, index) => (
                <button
                  key={step.stepId}
                  type="button"
                  onClick={() => setSelectedStepIndex(index)}
                  className={cn(
                    "relative z-10 min-h-11 rounded-full border px-3 text-[11px] font-bold",
                    index === selectedStepIndex
                      ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
                  )}
                >
                  {isEn ? `Step ${index + 1}` : `الخطوة ${index + 1}`}
                </button>
              ))}
            </div>
          ) : null}

          {SIMULATOR_REQUIRED_AR[selectedTask.id] ?? selectedTask.requiredAr ? (
            <div data-testid="simulator-required" className="mt-3 rounded-xl border border-[#047857]/40 bg-[var(--emg-surface-alt)] p-3 text-xs leading-relaxed text-[var(--emg-ink)]">
              <span className="font-bold text-[var(--emg-brand)]">{isEn ? "Required: " : "المطلوب: "}</span>
              {SIMULATOR_REQUIRED_AR[selectedTask.id] ?? selectedTask.requiredAr}
            </div>
          ) : null}

          <div className="mt-3">
            {selectedTask.id === "sim_t11" ? (
              <SubsidiaryCheckTask api={simulatorApi} onJumpToTask={jumpToTask} />
            ) : selectedTask.id === "sim_t15" ? (
              <MessyInboxLab api={simulatorApi} />
            ) : selectedTask.id === "sim_t16" ? (
              <TrialBalanceDebugTask api={simulatorApi} />
            ) : selectedTask.id === "sim_t17" ? (
              <BankRecLab api={simulatorApi} />
            ) : selectedTask.id === "sim_t18" ? (
              <MonthEndCloseTask api={simulatorApi} onJumpToTask={jumpToTask} />
            ) : (
              <SimulatorEntryComposer
                key={`${selectedTask.id}-${selectedStep.stepId}`}
                api={simulatorApi}
                task={selectedTask}
                step={selectedStep}
                onSubmitted={(lines) => {
                  const result = api.submitSimulatorStepEntry(
                    selectedTask.id,
                    selectedStep.stepId,
                    lines,
                  );
                  api.showToast(
                    result.ok
                      ? getFeedback("simulatorSuccess", state.explanationTone, isEn)
                      : `${getFeedback("wrong", state.explanationTone, isEn)} ${result.error ?? "تعذر إكمال الخطوة"}`,
                    result.ok ? "success" : "error",
                  );
                }}
              />
            )}
          </div>
          {sim?.taskProgress[selectedTask.id]?.completed ? (
            <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs text-[var(--emg-ink)]">
              <p className="font-bold">
                {isEn ? "Debrief" : "ملخص بعد الإنجاز"}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                {selectedTask.debrief[state.explanationTone]}
              </p>
            </div>
          ) : null}
        </section>
      ) : null}

      <Drawer
        open={showTb}
        onClose={() => setShowTb(false)}
        title={isEn ? "Simulator ledger & TB" : "دفتر وميزان المحاكي"}
        subtitle={
          isEn
            ? "Strictly from simulatorState.entries only."
            : "من simulatorState.entries فقط."
        }
        footer={
          <button
            type="button"
            className="relative z-10 emg-btn bg-[var(--emg-brand)] text-white w-full"
            onClick={() => setShowTb(false)}
          >
            {isEn ? "Close" : "إغلاق"}
          </button>
        }
      >
        <div className="space-y-3">
          <LedgerSourceBar
            source="sim"
            isEn={isEn}
            onSwitch={
              onOpenLabLedger
                ? () => {
                    setShowTb(false);
                    onOpenLabLedger();
                  }
                : undefined
            }
          />
          <div className="flex gap-1.5 rounded-xl bg-[var(--emg-surface-alt)] p-1">
            <button
              type="button"
              onClick={() => setDrawerTab("tb")}
              className={cn(
                "relative z-10 flex-1 rounded-lg py-2 text-[11px] font-bold transition-colors",
                drawerTab === "tb"
                  ? "bg-[var(--emg-brand)] text-white"
                  : "text-[var(--emg-muted)]",
              )}
            >
              {isEn ? "Trial Balance" : "ميزان المراجعة"}
            </button>
            <button
              type="button"
              onClick={() => setDrawerTab("statements")}
              className={cn(
                "relative z-10 flex-1 rounded-lg py-2 text-[11px] font-bold transition-colors",
                drawerTab === "statements"
                  ? "bg-[var(--emg-brand)] text-white"
                  : "text-[var(--emg-muted)]",
              )}
            >
              {isEn ? "Statements (Sim)" : "القوائم المالية (محاكي)"}
            </button>
          </div>

          {drawerTab === "tb" ? (
            <>
              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                <p className="text-xs font-bold text-[var(--emg-ink)]">
                  {isEn ? "Balance sheet check" : "التحقق من المركز المالي"}
                </p>
                <div className="mt-1 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>{isEn ? "Total assets" : "إجمالي الأصول"}</span>
                    <Money minor={bs.totalAssetsMinor} currency={false} className="font-bold" />
                  </div>
                  <div className="flex justify-between">
                    <span>{isEn ? "Total liabilities" : "إجمالي الخصوم"}</span>
                    <Money minor={bs.totalLiabilitiesMinor} currency={false} className="font-bold" />
                  </div>
                  <div className="flex justify-between">
                    <span>{isEn ? "Total equity" : "إجمالي الحقوق"}</span>
                    <Money minor={bs.totalEquityMinor} currency={false} className="font-bold" />
                  </div>
                  <div className="flex justify-between border-t border-[var(--emg-border)] pt-1">
                    <span>{isEn ? "Difference" : "الفرق"}</span>
                    <Money minor={bs.balanceSheetDiffMinor} currency={false} className="font-bold" />
                  </div>
                </div>
                <span
                  className={cn(
                    "emg-badge mt-2",
                    bs.isBalanced ? "emg-badge-success" : "emg-badge-danger",
                  )}
                >
                  {bs.isBalanced ? (
                    <Check size={11} aria-hidden="true" />
                  ) : (
                    <AlertTriangleIcon />
                  )}
                  {bs.isBalanced
                    ? isEn
                      ? "Balanced ✓"
                      : "متوازن ✓"
                    : isEn
                      ? "Unbalanced ⚠"
                      : "غير متوازن ⚠"}
                </span>
                {balanceMessage ? <p className={cn("mt-2 text-xs font-semibold", bs.isBalanced && tb.isFullyBalanced ? "text-[#047857]" : "text-[#B42E2A]")}>{balanceMessage}</p> : null}
              </div>
              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
                <p className="text-xs font-bold text-[var(--emg-ink)]">
                  {isEn ? "4-column trial balance" : "ميزان المراجعة 4 أعمدة"}
                </p>
                <div className="mt-1 space-y-1 text-[11px]">
                  <div className="flex justify-between">
                    <span>{isEn ? "Totals Dr / Cr" : "مجاميع مدين / دائن"}</span>
                    <span className="flex items-center gap-1">
                      <Money minor={tb.totalsDebitMinor} currency={false} />
                      <Money minor={tb.totalsCreditMinor} currency={false} />
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{isEn ? "Balances Dr / Cr" : "أرصدة مدين / دائن"}</span>
                    <span className="flex items-center gap-1">
                      <Money minor={tb.balancesDebitMinor} currency={false} />
                      <Money minor={tb.balancesCreditMinor} currency={false} />
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{isEn ? "Totals difference" : "فرق المجاميع"}</span>
                    <Money minor={tb.totalsDiffMinor} currency={false} className="font-bold" />
                  </div>
                  <div className="flex justify-between">
                    <span>{isEn ? "Balances difference" : "فرق الأرصدة"}</span>
                    <Money minor={tb.balancesDiffMinor} currency={false} className="font-bold" />
                  </div>
                </div>
              </div>
            </>
          ) : (
            <FinancialStatementsView api={scopedApi} onOpenLedger={() => {}} />
          )}
        </div>
      </Drawer>

      <ConfirmModal
        open={confirmReset}
        title={isEn ? "Reset simulator only?" : "إعادة ضبط المحاكي فقط؟"}
        message={
          isEn
            ? "This clears simulatorState.entries and task progress only. Manual journal entries, lessons, mastery and experience log are never touched."
            : "دي هتمسح simulatorState.entries وتقدم المهمات فقط. القيود اليدوية والدروس والإتقان ودفتر الخبرة مش بتتأثر."
        }
        confirmLabel={isEn ? "Reset simulator only" : "إعادة ضبط المحاكي فقط"}
        cancelLabel={isEn ? "Cancel" : "إلغاء"}
        tone="danger"
        onConfirm={() => {
          api.resetSimulatorOnly();
          setConfirmReset(false);
          api.showToast(
            isEn
              ? "Simulator reset only"
              : "تم إعادة ضبط المحاكي فقط",
            "success",
          );
        }}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  );
}

function AlertTriangleIcon() {
  return (
    <svg
      width={11}
      height={11}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1={12} y1={9} x2={12} y2={13} />
      <line x1={12} y1={17} x2={12.01} y2={17} />
    </svg>
  );
}
