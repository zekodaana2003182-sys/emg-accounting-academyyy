import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  RotateCcw,
  SearchCheck,
} from "lucide-react";
import { Money } from "@/components/common/Amount";
import AccountPicker from "@/components/workspace/AccountPicker";
import { computeTrialBalance4Col } from "@/engine/accountingEngine";
import { resolveSimulatorAccounts } from "@/engine/simulatorGrader";
import {
  TASK16_ERROR_ENTRY_SPEC,
  TASK16_ERROR_TYPE_OPTIONS,
} from "@/data/simulatorTasksPart2";
import { formatDateDDMMYYYY, parseMoneyToMinor } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { JournalLine } from "@/types/accounting";

/* ==========================================================================
   TrialBalanceDebugTask (Task 16) — balanced-yet-wrong TB debug challenge:
   1. Identify ERR-2026-01 & error type ("asset_vs_expense")
   2. Trigger real createReversingEntry
   3. Post corrected entry (Dr 5040 / Cr 1020, 3,200.00, 2026-01-27) + memo
   ========================================================================== */

interface TrialBalanceDebugTaskProps {
  api: AppApi;
}

export default function TrialBalanceDebugTask({
  api,
}: TrialBalanceDebugTaskProps) {
  const { state, isEn } = api;
  const sim = state.simulatorState;
  const simEntries = sim?.entries ?? [];
  const taxEnabled = sim?.taxSnapshot.enabled ?? false;

  const accounts = useMemo(
    () => resolveSimulatorAccounts(state.customAccounts ?? [], taxEnabled),
    [state.customAccounts, taxEnabled],
  );

  // Idempotent one-time seed when opening Task 16
  useEffect(() => {
    if (sim?.started && !sim.task16ErrorSeeded) {
      api.seedSimulatorTask16Error();
    }
  }, [sim?.started, sim?.task16ErrorSeeded, api]);

  const tb = useMemo(
    () =>
      computeTrialBalance4Col(accounts, simEntries, undefined, {
        includeZero: false,
      }),
    [accounts, simEntries],
  );

  const errorEntry = useMemo(
    () =>
      simEntries.find(
        (e) => e.id === (sim?.task16ErrorEntryId ?? TASK16_ERROR_ENTRY_SPEC.id),
      ),
    [simEntries, sim?.task16ErrorEntryId],
  );

  const [selectedEntryId, setSelectedEntryId] = useState(
    TASK16_ERROR_ENTRY_SPEC.id,
  );
  const [selectedErrorType, setSelectedErrorType] = useState("");
  const [stepError, setStepError] = useState<string | null>(null);

  // Correction entry composer state
  const [drAccount, setDrAccount] = useState("5040");
  const [drInput, setDrInput] = useState("3200.00");
  const [crAccount, setCrAccount] = useState("1020");
  const [crInput, setCrInput] = useState("3200.00");
  const [managerMemo, setManagerMemo] = useState(sim?.task16ManagerMemo ?? "");

  const identified = Boolean(sim?.task16Identified);
  const reversed = Boolean(sim?.task16ReversedEntryId);
  const corrected = Boolean(sim?.task16CorrectionEntryId);
  const isCompleted = Boolean(sim?.taskProgress.sim_t16?.completed);

  const handleIdentify = () => {
    setStepError(null);
    if (selectedEntryId !== TASK16_ERROR_ENTRY_SPEC.id) {
      setStepError(
        isEn
          ? "Select the erroneous entry ERR-2026-01."
          : "اختار القيد الخاطئ ERR-2026-01 أولًا.",
      );
      return;
    }
    const res = api.identifySimulatorTask16Error(selectedErrorType);
    if (!res.ok) {
      setStepError(res.error ?? "نوع الخطأ غير صحيح.");
      return;
    }
    api.showToast(
      isEn
        ? "Error identified ✓ Now reverse ERR-2026-01."
        : "تم تحديد الخطأ ✓ نفّذ القيد العكسي الآن.",
      "success",
    );
  };

  const handleReverse = () => {
    setStepError(null);
    const res = api.reverseSimulatorTask16Error();
    if (!res.ok) {
      setStepError(res.error ?? "تعذر عكس القيد.");
      return;
    }
    api.showToast(
      isEn
        ? "Reversing entry posted ✓ Now record the correction & memo."
        : "تم ترحيل القيد العكسي ✓ سجّل القيد الصحيح ومذكرة المدير.",
      "success",
    );
  };

  const handlePostCorrection = () => {
    setStepError(null);
    const drMinor = parseMoneyToMinor(drInput) ?? 0;
    const crMinor = parseMoneyToMinor(crInput) ?? 0;
    const lines: JournalLine[] = [
      {
        id: "t16-corr-dr",
        accountCode: drAccount,
        debitMinor: drMinor,
        creditMinor: 0,
        lineMemo: "تصحيح مصروف مرافق وصيانة يناير",
      },
      {
        id: "t16-corr-cr",
        accountCode: crAccount,
        debitMinor: 0,
        creditMinor: crMinor,
        lineMemo: "سداد بنكي — فاتورة مرافق يناير",
      },
    ];
    const res = api.postSimulatorTask16Correction(lines, managerMemo.trim());
    if (!res.ok) {
      setStepError(res.error ?? "تعذر ترحيل القيد الصحيح.");
      return;
    }
    api.showToast(
      isEn
        ? "Error fully reversed, corrected & documented ✓"
        : "تم تصحيح الخطأ وتوثيق مذكرة المدير بنجاح ✓",
      "success",
    );
  };

  return (
    <div className="space-y-3">
      {/* Live balanced TB proof */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs">
        <div>
          <p className="font-bold text-[var(--emg-ink)]">
            {isEn
              ? "Trial Balance looks balanced — yet hides a classification error!"
              : "ميزان المراجعة متوازن ظاهريًا — لكنه يخفي خطأ تصنيف!"}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--emg-muted)]">
            {isEn
              ? "Balances diff is 0.00, proving TB balance alone never catches misclassification."
              : "فرق الأرصدة = 0.00، وده بيثبت إن توازن الميزان لوحده مايكتشفش أخطاء التوجيه!"}
          </p>
        </div>
        <span className="emg-badge emg-badge-success">
          {isEn ? "TB Diff" : "فرق الميزان"}:{" "}
          <Money minor={tb.balancesDiffMinor} currency={false} />
        </span>
      </div>

      {/* Stepper indicator */}
      <div className="grid grid-cols-3 gap-2 text-[11px]">
        {[
          { done: identified, ar: "1. تحديد الخطأ", en: "1. Identify" },
          { done: reversed, ar: "2. قيد عكسي", en: "2. Reverse" },
          { done: corrected, ar: "3. تصحيح + مذكرة", en: "3. Correct & Memo" },
        ].map((item, idx) => (
          <div
            key={idx}
            className={cn(
              "rounded-lg border px-2 py-2 text-center font-bold",
              item.done
                ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
                : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
            )}
          >
            {item.done ? <Check size={12} className="me-1 inline" aria-hidden="true" /> : null}
            {isEn ? item.en : item.ar}
          </div>
        ))}
      </div>

      {/* Erroneous entry snapshot */}
      {errorEntry ? (
        <div className="rounded-xl border border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] p-3 text-xs text-[var(--emg-ink)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="num-tabular font-bold" dir="ltr">
              {errorEntry.entryNumber} · {formatDateDDMMYYYY(errorEntry.dateISO)}
            </span>
            <span className="emg-badge emg-badge-gold">
              {errorEntry.sourceModule}
            </span>
          </div>
          <p className="mt-1 text-[11px]">{errorEntry.description}</p>
          <div className="mt-2 space-y-1 rounded-lg bg-white/80 p-2 text-[11px]">
            {errorEntry.lines.map((line) => (
              <div key={line.id} className="flex items-center justify-between gap-2">
                <span className="num-tabular font-semibold" dir="ltr">
                  {line.accountCode}
                </span>
                <span className="flex-1 truncate text-[var(--emg-muted)]">
                  {line.lineMemo}
                </span>
                <span className="num-tabular font-bold" dir="ltr">
                  {line.debitMinor > 0 ? "Dr " : "Cr "}
                  <Money
                    minor={line.debitMinor > 0 ? line.debitMinor : line.creditMinor}
                    currency={false}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Step 1: Identify */}
      {!identified ? (
        <div className="space-y-2.5 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
          <p className="text-xs font-bold text-[var(--emg-ink)]">
            {isEn
              ? "Step 1: Identify the entry & error type"
              : "الخطوة 1: حدّد القيد الخاطئ ونوع الخطأ المحاسبي"}
          </p>
          <div>
            <label className="emg-label">
              {isEn ? "Erroneous entry" : "القيد المشتبه به"}
            </label>
            <select
              className="emg-select"
              value={selectedEntryId}
              onChange={(e) => setSelectedEntryId(e.target.value)}
            >
              {simEntries
                .filter((e) => e.status === "posted")
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.entryNumber} — {e.description.slice(0, 48)}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="emg-label">
              {isEn ? "Error classification" : "نوع الخطأ"}
            </label>
            <select
              className="emg-select"
              value={selectedErrorType}
              onChange={(e) => {
                setSelectedErrorType(e.target.value);
                setStepError(null);
              }}
            >
              <option value="">
                {isEn ? "— Select error type —" : "— اختار نوع الخطأ —"}
              </option>
              {TASK16_ERROR_TYPE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {isEn ? opt.labelEn : opt.labelAr}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={state.demoRole === "REVIEWER"}
            onClick={handleIdentify}
            className="relative z-10 emg-btn w-full bg-[var(--emg-brand)] text-white"
          >
            <SearchCheck size={15} aria-hidden="true" />
            {isEn ? "Confirm error identification" : "تأكيد تحديد الخطأ"}
          </button>
        </div>
      ) : null}

      {/* Step 2: Reverse */}
      {identified && !reversed ? (
        <div className="space-y-2.5 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
          <p className="text-xs font-bold text-[var(--emg-ink)]">
            {isEn
              ? "Step 2: Reverse ERR-2026-01 (immutable audit trail)"
              : "الخطوة 2: أنشئ القيد العكسي الفعلي لـ ERR-2026-01"}
          </p>
          <p className="text-[11px] text-[var(--emg-muted)]">
            {isEn
              ? "Never edit or delete posted entries! Reversal swaps Dr 1020 / Cr 1050 for 3,200.00."
              : "لا نعدل ولا نحذف قيدًا مرحّلًا أبدًا! القيد العكسي يثبت: مدين 1020 / دائن 1050 بمبلغ 3,200.00."}
          </p>
          <button
            type="button"
            disabled={state.demoRole === "REVIEWER"}
            onClick={handleReverse}
            className="relative z-10 emg-btn w-full bg-[var(--emg-brand)] text-white"
          >
            <RotateCcw size={15} aria-hidden="true" />
            {isEn
              ? "Create & post reversing entry"
              : "تنفيذ وترحيل القيد العكسي (3,200.00)"}
          </button>
        </div>
      ) : null}

      {/* Step 3: Post corrected entry + manager memo */}
      {identified && !corrected ? (
        <div className="space-y-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
          <p className="text-xs font-bold text-[var(--emg-ink)]">
            {isEn
              ? "Step 3: Post corrected entry (27/01/2026) & 1-line manager memo"
              : "الخطوة 3: سجّل القيد الصحيح بتاريخ 27/01/2026 ومذكرة المدير"}
          </p>
          <p className="text-[11px] leading-relaxed text-[var(--emg-muted)]">
            {reversed
              ? isEn
                ? "Reversal posted — now post only Dr 5040 / Cr 1020 for 3,200.00."
                : "تم العكس — رحّل الآن القيد الصحيح فقط: مدين 5040 / دائن 1020 بمبلغ 3,200.00."
              : isEn
                ? "Or, without the reversal button, post one reclassification entry Dr 5040 / Cr 1050 for 3,200.00."
                : "أو بدون زر العكس: رحّل إعادة تبويب واحدة مدين 5040 / دائن 1050 بمبلغ 3,200.00 — المهم ألا يبقى 1050 مضخّمًا."}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="emg-label">
                {isEn ? "Debit account" : "الحساب المدين (المصروف الصحيح)"}
              </label>
              <AccountPicker
                api={api}
                accounts={accounts}
                value={drAccount}
                onSelect={setDrAccount}
                disabled={state.demoRole === "REVIEWER"}
              />
              <input
                className="emg-input num-tabular mt-1.5"
                dir="ltr"
                value={drInput}
                onChange={(e) => setDrInput(e.target.value)}
                inputMode="decimal"
              />
            </div>
            <div>
              <label className="emg-label">
                {isEn ? "Credit account" : "الحساب الدائن"}
              </label>
              <AccountPicker
                api={api}
                accounts={accounts}
                value={crAccount}
                onSelect={setCrAccount}
                disabled={state.demoRole === "REVIEWER"}
              />
              <input
                className="emg-input num-tabular mt-1.5"
                dir="ltr"
                value={crInput}
                onChange={(e) => setCrInput(e.target.value)}
                inputMode="decimal"
              />
            </div>
          </div>
          <div>
            <label className="emg-label">
              {isEn
                ? "1-line Manager Memo (min 8 chars)"
                : "مذكرة توضيحية مختصرة للمدير (8 أحرف على الأقل)"}
            </label>
            <input
              className="emg-input"
              value={managerMemo}
              onChange={(e) => {
                setManagerMemo(e.target.value);
                setStepError(null);
              }}
              placeholder={
                isEn
                  ? "e.g., Reclassified Jan utilities from FA 1050 to 5040."
                  : "مثال: تم تصحيح تصنيف فاتورة المرافق من الأصول الثابتة 1050 إلى مصروف 5040."
              }
              disabled={state.demoRole === "REVIEWER"}
            />
          </div>
          <button
            type="button"
            disabled={state.demoRole === "REVIEWER"}
            onClick={handlePostCorrection}
            className="relative z-10 emg-btn w-full bg-[var(--emg-brand)] text-white"
          >
            <Check size={15} aria-hidden="true" />
            {isEn
              ? "Post corrected entry & save memo"
              : "ترحيل القيد الصحيح وحفظ مذكرة المدير"}
          </button>
        </div>
      ) : null}

      {stepError ? (
        <p className="rounded-lg border border-[var(--emg-danger)] bg-[#FDECEC] p-2 text-[11px] font-semibold text-[var(--emg-danger-text)]">
          <AlertTriangle size={12} className="me-1 inline" aria-hidden="true" />
          {stepError}
        </p>
      ) : null}

      {isCompleted ? (
        <div className="rounded-xl border border-[var(--emg-success)] bg-[var(--emg-success-bg)] p-3 text-xs text-[var(--emg-success)]">
          <p className="font-bold">
            <Check size={14} className="me-1 inline" aria-hidden="true" />
            {isEn
              ? "ERR-2026-01 reversed, corrected & documented ✓"
              : "تم عكس ERR-2026-01 وترحيل القيد الصحيح (5040 / 1020) وتوثيق المذكرة ✓"}
          </p>
          {sim?.task16ManagerMemo ? (
            <p className="mt-1 text-[11px] opacity-90">
              {isEn ? "Manager Memo:" : "مذكرة المدير:"} {sim.task16ManagerMemo}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
