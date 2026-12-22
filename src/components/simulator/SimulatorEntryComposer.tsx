import { useMemo, useState } from "react";
import {
  Check,
  Lightbulb,
  Plus,
  Trash2,
} from "lucide-react";
import AccountPicker from "@/components/workspace/AccountPicker";
import { Money } from "@/components/common/Amount";
import {
  gradeSimulatorEntry,
  resolveSimulatorAccounts,
} from "@/engine/simulatorGrader";
import { MISCONCEPTION_BY_ID } from "@/data/misconceptions";
import { getFeedback } from "@/data/egyptianFeedback";
import { parseMoneyToMinor } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { SimulatorTask, SimulatorTaskStep } from "@/types/simulator";
import type { JournalLine } from "@/types/accounting";
import type { PartyType } from "@/types/accounting";

/* ==========================================================================
   SimulatorEntryComposer — mobile-first journal line composer for simulator
   steps. Aggregates lines, grades them against the exact expected entry,
   and only calls onSubmitted when the entry is correct and balanced.
   ========================================================================== */

interface SimulatorEntryComposerProps {
  api: AppApi;
  task: SimulatorTask;
  step: SimulatorTaskStep;
  onSubmitted: (lines: JournalLine[]) => void;
}

interface ComposerLine {
  id: string;
  accountCode: string;
  debitInput: string;
  creditInput: string;
  partyType: PartyType | "";
  partyName: string;
  memo: string;
}

function emptyLine(): ComposerLine {
  return {
    id: Math.random().toString(36).slice(2, 10),
    accountCode: "",
    debitInput: "",
    creditInput: "",
    partyType: "",
    partyName: "",
    memo: "",
  };
}

export default function SimulatorEntryComposer({
  api,
  task,
  step,
  onSubmitted,
}: SimulatorEntryComposerProps) {
  const { state, isEn } = api;
  const [lines, setLines] = useState<ComposerLine[]>([
    emptyLine(),
    emptyLine(),
  ]);
  const [usedHint, setUsedHint] = useState(false);
  const [grade, setGrade] = useState<ReturnType<typeof gradeSimulatorEntry> | null>(
    null,
  );
  const [gradeFeedback, setGradeFeedback] = useState("");

  const taxEnabled = state.simulatorState?.taxSnapshot.enabled ?? state.taxConfig.enabled;
  const accounts = useMemo(
    () =>
      resolveSimulatorAccounts(
        state.customAccounts ?? [],
        taxEnabled,
      ),
    [state.customAccounts, taxEnabled],
  );

  const totals = useMemo(() => {
    let debit = 0;
    let credit = 0;
    for (const line of lines) {
      const dr = parseMoneyToMinor(line.debitInput);
      const cr = parseMoneyToMinor(line.creditInput);
      if (dr !== null) debit += dr;
      if (cr !== null) credit += cr;
    }
    return { debit, credit, difference: debit - credit };
  }, [lines]);

  const updateLine = (id: string, patch: Partial<ComposerLine>) => {
    setLines((previous) =>
      previous.map((line) =>
        line.id === id ? { ...line, ...patch } : line,
      ),
    );
    setGrade(null);
  };

  const setAmount = (
    id: string,
    side: "debit" | "credit",
    raw: string,
  ) => {
    const parsed = parseMoneyToMinor(raw);
    setLines((previous) =>
      previous.map((line) => {
        if (line.id !== id) return line;
        if (side === "debit") {
          return {
            ...line,
            debitInput: raw,
            creditInput: "",
          };
        }
        return {
          ...line,
          creditInput: raw,
          debitInput: "",
        };
      }),
    );
    void parsed;
    setGrade(null);
  };

  const toJournalLines = (): JournalLine[] =>
    lines
      .filter((line) => line.accountCode)
      .map((line) => ({
        id: line.id,
        accountCode: line.accountCode,
        debitMinor: parseMoneyToMinor(line.debitInput) ?? 0,
        creditMinor: parseMoneyToMinor(line.creditInput) ?? 0,
        lineMemo: line.memo,
        partyType: line.partyType || undefined,
        partyName: line.partyName.trim() || undefined,
      }));

  const handleSubmit = () => {
    const learnerLines = toJournalLines();
    const result = gradeSimulatorEntry(step, taxEnabled, learnerLines);
    setGrade(result);
    setGradeFeedback(getFeedback(result.ok ? "simulatorSuccess" : totals.difference !== 0 ? "balanceError" : "wrong", state.explanationTone, isEn));
    if (result.ok) {
      onSubmitted(learnerLines);
    }
  };

  const misconception = grade?.misconceptionId
    ? MISCONCEPTION_BY_ID.get(grade.misconceptionId as never)
    : undefined;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold text-[var(--emg-ink)]">
          {isEn ? "Compose the journal entry" : "أنشئ قيد اليومية"}
        </p>
        <span className="text-[10px] text-[var(--emg-muted)]">
          {isEn ? task.titleEn : task.titleAr}
        </span>
        <button
          type="button"
          className="emg-btn emg-btn-secondary min-h-11 px-3 text-[11px]"
          onClick={() => { if (!usedHint) api.showToast(getFeedback("hint", state.explanationTone, isEn), "info"); setUsedHint((value) => !value); }}
        >
          <Lightbulb size={14} aria-hidden="true" />
          {isEn ? "Show hint" : "اعرض تلميح"}
        </button>
      </div>
      {usedHint ? (
        <p className="emg-banner-info">{isEn ? step.hintEn : step.hintAr}</p>
      ) : null}

      {lines.map((line, index) => (
        <div
          key={line.id}
          className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3"
        >
          <div className="flex items-center justify-between">
            <span className="num-tabular text-[11px] font-bold text-[var(--emg-muted)]" dir="ltr">
              #{index + 1}
            </span>
            <button
              type="button"
              className="emg-icon-btn h-9 w-9"
              onClick={() =>
                setLines((previous) =>
                  previous.filter((item) => item.id !== line.id),
                )
              }
              aria-label={isEn ? "Remove line" : "حذف السطر"}
            >
              <Trash2 size={14} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-2">
            <AccountPicker
              api={api}
              accounts={accounts}
              value={line.accountCode}
              onSelect={(code) =>
                updateLine(line.id, { accountCode: code })
              }
              disabled={state.demoRole === "REVIEWER"}
            />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div>
              <label className="emg-label">
                {isEn ? "Debit" : "مدين"}
              </label>
              <input
                className="emg-input num-tabular"
                dir="ltr"
                inputMode="decimal"
                value={line.debitInput}
                onChange={(event) =>
                  setAmount(line.id, "debit", event.target.value)
                }
                placeholder="0.00"
                disabled={state.demoRole === "REVIEWER"}
              />
            </div>
            <div>
              <label className="emg-label">
                {isEn ? "Credit" : "دائن"}
              </label>
              <input
                className="emg-input num-tabular"
                dir="ltr"
                inputMode="decimal"
                value={line.creditInput}
                onChange={(event) =>
                  setAmount(line.id, "credit", event.target.value)
                }
                placeholder="0.00"
                disabled={state.demoRole === "REVIEWER"}
              />
            </div>
          </div>
          <input
            className="emg-input mt-2"
            value={line.memo}
            onChange={(event) =>
              updateLine(line.id, { memo: event.target.value })
            }
            placeholder={isEn ? "Line memo" : "بيان السطر"}
            disabled={state.demoRole === "REVIEWER"}
          />
          <div className="mt-2 grid grid-cols-2 gap-2">
            <select
              className="emg-select"
              value={line.partyType}
              onChange={(event) =>
                updateLine(line.id, {
                  partyType: event.target.value as PartyType | "",
                })
              }
              aria-label={isEn ? "Party type" : "نوع الطرف"}
              disabled={state.demoRole === "REVIEWER"}
            >
              <option value="">—</option>
              <option value="customer">
                {isEn ? "Customer" : "عميل"}
              </option>
              <option value="supplier">
                {isEn ? "Supplier" : "مورد"}
              </option>
              <option value="employee">
                {isEn ? "Employee" : "موظف"}
              </option>
            </select>
            <input
              className="emg-input"
              value={line.partyName}
              onChange={(event) =>
                updateLine(line.id, { partyName: event.target.value })
              }
              placeholder={isEn ? "Party name" : "اسم الطرف"}
              disabled={state.demoRole === "REVIEWER"}
            />
          </div>
        </div>
      ))}

      <button
        type="button"
        className="emg-btn emg-btn-secondary w-full"
        onClick={() => setLines((previous) => [...previous, emptyLine()])}
        disabled={state.demoRole === "REVIEWER"}
      >
        <Plus size={15} aria-hidden="true" />
        {isEn ? "Add line" : "إضافة سطر"}
      </button>

      <div
        className={cn(
          "rounded-xl border p-2.5 text-xs",
          totals.difference === 0 && totals.debit > 0
            ? "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
            : "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-muted)]",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span>{isEn ? "Dr" : "مدين"}: <Money minor={totals.debit} currency={false} /></span>
          <span>{isEn ? "Cr" : "دائن"}: <Money minor={totals.credit} currency={false} /></span>
          <span>{isEn ? "Difference" : "الفرق"}: <Money minor={totals.difference} currency={false} /></span>
        </div>
      </div>

      <button
        type="button"
        className="emg-btn emg-btn-primary w-full"
        onClick={handleSubmit}
        disabled={state.demoRole === "REVIEWER"}
      >
        <Check size={15} aria-hidden="true" />
        {isEn ? "Post & check task" : "ترحيل وفحص المهمة"}
      </button>

      {state.demoRole === "REVIEWER" ? (
        <p className="emg-banner-warning">
          {isEn
            ? "Preview role REVIEWER is read-only — switch to STUDENT or OWNER from My Profile."
            : "معاينة دور REVIEWER للعرض فقط — بدّل إلى STUDENT أو OWNER من تبويب ملفي"}
        </p>
      ) : null}

      {grade ? (
        <div
          className={cn(
            "rounded-xl border p-3 text-xs",
            grade.ok
              ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
              : "border-[var(--emg-danger)] bg-[#FDECEC] text-[var(--emg-danger-text)]",
          )}
        >
          <p className="font-bold">
            {grade.ok
              ? isEn
                ? "Entry correct and balanced ✓"
                : "القيد صحيح ومتوازن ✓"
              : isEn
                ? "Entry not correct yet"
                : "القيد مش صحيح لسه"}
          </p>
          <p className="mt-1 font-semibold">{gradeFeedback}</p>
          <p className="mt-1">
            {isEn ? grade.messageEn : grade.messageAr}
          </p>
          {grade.missingPartyTags ? (
            <p className="mt-1 text-[11px]">
              {isEn
                ? "Don't forget the party name on the receivable/payable line."
                : "لا تنسَ اسم الطرف على سطر المدينون/الموردين!"}
            </p>
          ) : null}
          {grade.differences.length > 0 ? (
            <ul className="mt-1 space-y-1">
              {grade.differences.map((diff) => (
                <li key={diff.accountCode} className="flex items-center justify-between gap-2">
                  <span className="num-tabular" dir="ltr">{diff.accountCode}</span>
                  <span>
                    {isEn ? "Expected" : "المتوقع"}: <Money minor={diff.expected} currency={false} />
                    {" · "}
                    {isEn ? "Actual" : "الموجود"}: <Money minor={diff.actual} currency={false} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          {misconception ? (
            <div className="mt-2 rounded-lg border border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] p-2 text-[11px] text-[var(--emg-warning)]">
              <p className="font-bold">{misconception.titleAr}</p>
              <p className="mt-1">
                {isEn
                  ? misconception.howToThinkRight.direct_pro
                  : misconception.howToThinkRight[state.explanationTone]}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
