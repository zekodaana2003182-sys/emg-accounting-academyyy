import CodeText from "@/components/common/CodeText";
import { useMemo, useState } from "react";
import DateFormatHint from "@/components/common/DateFormatHint";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Download,
  Printer,
} from "lucide-react";
import AccountPicker from "@/components/workspace/AccountPicker";
import { Money } from "@/components/common/Amount";
import PrintReportHeader from "@/components/workspace/PrintReportHeader";
import {
  BASELINE_ACCOUNTS,
  CATEGORY_META,
  RESERVED_EXPANSION_ACCOUNTS,
} from "@/config/emgConfig";
import { computeGeneralLedger, isAbnormalBalance } from "@/engine/accountingEngine";
import { downloadCsv, formatCsvMoney, toCsv } from "@/utils/csvExport";
import { formatDateDDMMYYYY, formatMoneyMinor, todayISODate } from "@/utils/money";
import { toneText, type ToneCopy } from "@/data/onboardingContent";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { BalanceSide, GeneralLedgerReport } from "@/types/accounting";
import type { Account, ExplanationTone } from "@/types/domain";

/* ==========================================================================
   GeneralLedgerView — account picker, date range, opening balance, movement
   table, mobile cards, T-account mini view, CSV export and print/PDF.
   ========================================================================== */

interface GeneralLedgerViewProps {
  api: AppApi;
  initialAccountCode?: string;
  onAccountChange?: (code: string) => void;
  onInspectEntry: (entryId: string) => void;
  onGoToJournal?: () => void;
}

const TONE_CASH: ToneCopy = {
  colleague: "ده الكاش الفعلي المفروض تلاقيه جوه الخزينة لو جردتها دلوقتي.",
  calm_lecturer:
    "هذا يمثل الرصيد النقدي للشركة في الصندوق، ويجب مطابقته بمحضر الجرد الفعلي.",
  direct_pro: "Cash balance per GL; agree to the physical cash count.",
};

const TONE_BANK: ToneCopy = {
  colleague: "ده رصيد البنك في الدفاتر، ومطابقته بكشف البنك هي اللي بتأكد صحته.",
  calm_lecturer:
    "الرصيد البنكي الدفتري يجب تسويته مع كشف البنك وتحديد الفروق.",
  direct_pro: "Bank balance per GL; reconcile to the bank statement.",
};

const TONE_AR: ToneCopy = {
  colleague: "دي فلوس العملاء علينا، لازم تطابقها بكشوف العملاء.",
  calm_lecturer:
    "رصيد المدينون يجب تسويته مع كشوف العملاء وأرصدة الأطراف.",
  direct_pro: "AR balance per GL; reconcile to the customer subledger.",
};

const TONE_INVENTORY: ToneCopy = {
  colleague: "دي تكلفة البضاعة بالمخزن، لازم تطابقها بالجرد الفعلي.",
  calm_lecturer:
    "رصيد المخزون يجب تسويته مع الجرد الفعلي وتكلفة البضاعة.",
  direct_pro: "Inventory per GL; agree to physical stock count.",
};

const TONE_GENERIC: ToneCopy = {
  colleague:
    "ده رصيد الحساب في الدفاتر، ومطابقته بالمستندات هي اللي بتأكد صحته.",
  calm_lecturer:
    "الرصيد الدفتري يجب مطابقته بالمستندات والمكملات المؤيدة.",
  direct_pro: "GL balance; agree to supporting documents.",
};

function balanceNarrative(account: Account, tone: ExplanationTone): string {
  const copy =
    account.code === "1010"
      ? TONE_CASH
      : account.code === "1020"
        ? TONE_BANK
        : account.code === "1030"
          ? TONE_AR
          : account.code === "1040"
            ? TONE_INVENTORY
            : TONE_GENERIC;
  return toneText(tone, copy);
}

function sideLabelAr(side: BalanceSide): string {
  return side === "debit" ? "مدين" : side === "credit" ? "دائن" : "متعادل";
}

function sideLabelEn(side: BalanceSide): string {
  return side === "debit" ? "Debit" : side === "credit" ? "Credit" : "Balanced";
}

function SideBadge({ side, isEn }: { side: BalanceSide; isEn: boolean }) {
  return (
    <span
      className={cn(
        "emg-badge",
        side === "debit"
          ? "emg-badge-dr"
          : side === "credit"
            ? "emg-badge-cr"
            : "",
      )}
    >
      {side === "debit" ? (
        <ArrowDownLeft size={10} aria-hidden="true" />
      ) : side === "credit" ? (
        <ArrowUpRight size={10} aria-hidden="true" />
      ) : (
        <Check size={10} aria-hidden="true" />
      )}
      {isEn ? sideLabelEn(side) : sideLabelAr(side)}
    </span>
  );
}

function Kpi({
  label,
  value,
  side,
  warning,
  isEn,
}: {
  label: string;
  value: number;
  side: BalanceSide;
  warning?: boolean;
  isEn: boolean;
}) {
  return (
    <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
      <p className="text-[10px] text-[var(--emg-muted)]">{label}</p>
      <div className="mt-0.5 flex flex-wrap items-center gap-1">
        <Money
          minor={value}
          currency={false}
          className="text-xs font-bold text-[var(--emg-ink)]"
        />
        <SideBadge side={side} isEn={isEn} />
      </div>
      {warning ? (
        <p className="mt-1 text-[10px] font-semibold text-[var(--emg-warning)]">
          ⚠ {isEn ? "Abnormal balance" : "رصيد عكس الطبيعة"}
        </p>
      ) : null}
    </div>
  );
}

function TRow({
  label,
  amount,
  bold,
}: {
  label: string;
  amount: number;
  bold?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 text-[10px]",
        bold && "border-t border-[var(--emg-border)] pt-1 font-bold",
      )}
    >
      <span>{label}</span>
      <Money
        minor={amount}
        currency={false}
        className={bold ? "font-bold" : ""}
      />
    </div>
  );
}

export default function GeneralLedgerView({
  api,
  initialAccountCode,
  onAccountChange,
  onInspectEntry,
  onGoToJournal,
}: GeneralLedgerViewProps) {
  const { state, isEn } = api;
  const postedEntries = useMemo(
    () => (state.journalEntries ?? []).filter((entry) => entry.status === "posted"),
    [state.journalEntries],
  );

  const accountList = useMemo(() => {
    const map = new Map<string, Account>();
    for (const account of BASELINE_ACCOUNTS) map.set(account.code, account);
    for (const account of state.customAccounts ?? []) {
      map.set(account.code, account);
    }
    for (const account of RESERVED_EXPANSION_ACCOUNTS) {
      const hasHistory = postedEntries.some((entry) =>
        entry.lines.some((line) => line.accountCode === account.code),
      );
      if (hasHistory) map.set(account.code, { ...account, active: true });
    }
    return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
  }, [state.customAccounts, postedEntries]);

  const [selectedAccountCode, setSelectedAccountCode] = useState(
    initialAccountCode ?? accountList[0]?.code ?? "",
  );
  const [fromISO, setFromISO] = useState("");
  const [toISO, setToISO] = useState("");
  const [viewMode, setViewMode] = useState<"ledger" | "t-account">("ledger");

  const selectedAccount =
    accountList.find((account) => account.code === selectedAccountCode) ??
    accountList[0] ??
    null;

  const report: GeneralLedgerReport | null = useMemo(() => {
    if (!selectedAccount) return null;
    return computeGeneralLedger(
      selectedAccount,
      postedEntries,
      { fromISO: fromISO || undefined, toISO: toISO || undefined },
      true,
    );
  }, [selectedAccount, postedEntries, fromISO, toISO]);

  const isAbnormal =
    selectedAccount && report
      ? isAbnormalBalance(selectedAccount, report.endingSide)
      : false;

  const showOpeningRow = Boolean(
    fromISO && report && report.openingNormalMinor !== 0,
  );

  const rawEnding =
    selectedAccount && report
      ? selectedAccount.normalBalance === "debit"
        ? report.endingNormalMinor
        : -report.endingNormalMinor
      : 0;
  const closingToDebit = rawEnding < 0 ? -rawEnding : 0;
  const closingToCredit = rawEnding > 0 ? rawEnding : 0;
  const tDebitTotal =
    (report?.openingSide === "debit" ? report.openingNormalMinor : 0) +
    (report?.periodDebitMinor ?? 0) +
    closingToDebit;
  const tCreditTotal =
    (report?.openingSide === "credit" ? report.openingNormalMinor : 0) +
    (report?.periodCreditMinor ?? 0) +
    closingToCredit;

  const handleExportCsv = () => {
    if (!report || !selectedAccount) return;
    const headers = [
      isEn ? "Date" : "التاريخ",
      isEn ? "Entry" : "رقم القيد",
      isEn ? "Description" : "البيان",
      isEn ? "Reference" : "المستند",
      isEn ? "Debit · Dr" : "مدين · Dr",
      isEn ? "Credit · Cr" : "دائن · Cr",
      isEn ? "Balance" : "الرصيد",
      isEn ? "Side" : "الطبيعة",
      isEn ? "Party" : "الطرف",
    ];
    const rows: (string | number | null | undefined)[][] = [];

    if (showOpeningRow && report) {
      rows.push([
        fromISO || "",
        isEn ? "Opening balance" : "رصيد أول المدة",
        isEn ? "Opening balance" : "رصيد أول المدة",
        "",
        "",
        "",
        formatCsvMoney(report.openingNormalMinor),
        isEn ? sideLabelEn(report.openingSide) : sideLabelAr(report.openingSide),
        "",
      ]);
    }

    for (const movement of report?.movements ?? []) {
      rows.push([
        formatDateDDMMYYYY(movement.dateISO),
        movement.entryNumber,
        movement.description,
        movement.referenceDoc ?? "",
        formatCsvMoney(movement.debitMinor),
        formatCsvMoney(movement.creditMinor),
        formatCsvMoney(movement.runningNormalMinor),
        isEn
          ? sideLabelEn(movement.runningSide)
          : sideLabelAr(movement.runningSide),
        movement.partyName ?? "",
      ]);
    }

    if (report) {
      rows.push([
        "",
        isEn ? "Totals & ending balance" : "الإجماليات والرصيد الختامي",
        "",
        "",
        formatCsvMoney(report.periodDebitMinor),
        formatCsvMoney(report.periodCreditMinor),
        formatCsvMoney(report.endingNormalMinor),
        isEn ? sideLabelEn(report.endingSide) : sideLabelAr(report.endingSide),
        "",
      ]);
    }

    const csv = toCsv({ headers, rows, numericColumns: [4, 5, 6] });
    const ok = downloadCsv(
      `zerosum-general-ledger-${selectedAccount.code}-${todayISODate()}.csv`,
      csv,
    );
    api.showToast(
      ok
        ? isEn
          ? "Ledger CSV exported"
          : "تم تصدير دفتر الأستاذ CSV"
        : isEn
          ? "CSV export failed"
          : "تصدير CSV فشل",
      ok ? "success" : "error",
    );
  };

  const handlePrint = () => {
    window.print();
  };

  if (postedEntries.length === 0) {
    return (
      <section className="emg-card emg-card-pad">
        <p className="text-sm font-bold text-[var(--emg-ink)]">
          {isEn ? "No posted entries yet." : "مفيش قيود مرحّلة لسه."}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
          {isEn
            ? "Create a journal entry or seed the three balanced sample entries to see the general ledger."
            : "أنشئ قيدًا أو أدرج القيود التجريبية الـ 3 المتوازنة لعرض دفتر الأستاذ."}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {onGoToJournal ? (
            <button
              type="button"
              className="emg-btn emg-btn-primary"
              onClick={onGoToJournal}
            >
              {isEn ? "Go to journal entries" : "انتقل إلى القيود اليومية"}
            </button>
          ) : null}
          <button
            type="button"
            className="emg-btn emg-btn-secondary"
            onClick={() => {
              const result = api.seedSampleEntries();
              api.showToast(
                result.message,
                result.ok ? "success" : "error",
              );
            }}
          >
            {isEn ? "Insert 3 sample entries" : "إدراج 3 قيود تجريبية"}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="emg-card emg-print-report">
      <PrintReportHeader
        titleAr="دفتر الأستاذ العام"
        titleEn="General Ledger"
        isEn={isEn}
        verificationAr={
          report
            ? `${sideLabelAr(report.endingSide)} ${formatMoneyMinor(report.endingNormalMinor)} ${
                isAbnormal ? "⚠ رصيد عكس الطبيعة" : "✓"
              }`
            : ""
        }
        verificationEn={
          report
            ? `${sideLabelEn(report.endingSide)} ${formatMoneyMinor(report.endingNormalMinor)} ${
                isAbnormal ? "⚠ Abnormal balance" : "✓"
              }`
            : ""
        }
        isBalanced={!isAbnormal}
      />

      <div className="emg-card-pad">
        <div className="no-print space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <p className="emg-label">{isEn ? "Account" : "الحساب"}</p>
              <AccountPicker
                api={api}
                accounts={accountList}
                value={selectedAccountCode}
                onSelect={(code) => {
                  setSelectedAccountCode(code);
                  onAccountChange?.(code);
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="emg-label" htmlFor="ledger-from">
                  {isEn ? "From" : "من تاريخ"}
                </label>
                <input
                  id="ledger-from"
                  type="date" dir="ltr" aria-describedby="ledger-from-fmt"
                  className="emg-input num-tabular"
                  value={fromISO}
                  onChange={(event) => setFromISO(event.target.value)}
                />
<DateFormatHint id="ledger-from-fmt" />
              </div>
              <div>
                <label className="emg-label" htmlFor="ledger-to">
                  {isEn ? "To" : "إلى تاريخ"}
                </label>
                <input
                  id="ledger-to"
                  type="date" dir="ltr" aria-describedby="ledger-to-fmt"
                  className="emg-input num-tabular"
                  value={toISO}
                  onChange={(event) => setToISO(event.target.value)}
                />
<DateFormatHint id="ledger-to-fmt" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => {
                setFromISO("");
                setToISO("");
              }}
            >
              {isEn ? "Clear period (all)" : "مسح الفترة (الكل)"}
            </button>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                className="emg-chip"
                data-active={viewMode === "ledger"}
                onClick={() => setViewMode("ledger")}
              >
                {isEn ? "Ledger" : "جدول تفصيلي"}
              </button>
              <button
                type="button"
                className="emg-chip"
                data-active={viewMode === "t-account"}
                onClick={() => setViewMode("t-account")}
              >
                {isEn ? "T-Account" : "شكل حرف T"}
              </button>
            </div>
            <div className="ms-auto flex flex-wrap gap-2">
              <button
                type="button"
                className="emg-btn emg-btn-secondary"
                onClick={handleExportCsv}
              >
                <Download size={15} aria-hidden="true" />
                {isEn ? "Export CSV" : "تصدير CSV"}
              </button>
              <button
                type="button"
                className="emg-btn emg-btn-secondary"
                onClick={handlePrint}
              >
                <Printer size={15} aria-hidden="true" />
                {isEn ? "Print / PDF" : "طباعة / PDF"}
              </button>
            </div>
          </div>
        </div>

        {selectedAccount && report ? (
          <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="num-tabular text-sm font-bold text-[var(--emg-ink)]" dir="ltr">
                {selectedAccount.code}
              </span>
              <span className="text-sm font-bold text-[var(--emg-ink)]">
                {isEn ? selectedAccount.nameEn : selectedAccount.nameAr}
              </span>
              <span className="emg-badge">
                {isEn
                  ? CATEGORY_META[selectedAccount.category].labelEn
                  : CATEGORY_META[selectedAccount.category].labelAr}
              </span>
              <span
                className={cn(
                  "emg-badge",
                  selectedAccount.normalBalance === "debit"
                    ? "emg-badge-dr"
                    : "emg-badge-cr",
                )}
              >
                {selectedAccount.normalBalance === "debit" ? (
                  <ArrowDownLeft size={10} aria-hidden="true" />
                ) : (
                  <ArrowUpRight size={10} aria-hidden="true" />
                )}
                {selectedAccount.normalBalance === "debit"
                  ? isEn
                    ? "Debit · Dr"
                    : "مدين · Dr"
                  : isEn
                    ? "Credit · Cr"
                    : "دائن · Cr"}
              </span>
              {selectedAccount.isContra ? (
                <span className="emg-badge emg-badge-contra">
                  {isEn ? "Contra" : "حساب عكسي"}
                </span>
              ) : null}
              <span
                className={cn(
                  "emg-badge",
                  isAbnormal ? "emg-badge-danger" : "emg-badge-success",
                )}
              >
                {isAbnormal ? (
                  <AlertTriangle size={10} aria-hidden="true" />
                ) : (
                  <Check size={10} aria-hidden="true" />
                )}
                {isAbnormal
                  ? isEn
                    ? "Abnormal balance ⚠"
                    : "رصيد عكس الطبيعة ⚠"
                  : isEn
                    ? "Normal balance"
                    : "طبيعة سليمة"}
              </span>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Kpi
                label={isEn ? "Opening balance" : "رصيد أول المدة"}
                value={report.openingNormalMinor}
                side={report.openingSide}
                isEn={isEn}
              />
              <Kpi
                label={isEn ? "Total debit" : "إجمالي المدين"}
                value={report.periodDebitMinor}
                side="debit"
                isEn={isEn}
              />
              <Kpi
                label={isEn ? "Total credit" : "إجمالي الدائن"}
                value={report.periodCreditMinor}
                side="credit"
                isEn={isEn}
              />
              <Kpi
                label={isEn ? "Ending balance" : "الرصيد الختامي"}
                value={report.endingNormalMinor}
                side={report.endingSide}
                warning={isAbnormal}
                isEn={isEn}
              />
            </div>

            {state.beginnerMode ? (
              <p className="mt-2 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                {balanceNarrative(selectedAccount, state.explanationTone)}
              </p>
            ) : null}
          </div>
        ) : null}

        {viewMode === "ledger" ? (
          <div className="mt-3">
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full border-collapse text-start">
                <thead>
                  <tr className="bg-[var(--emg-surface-alt)]">
                    <th className="px-2 py-2 text-[10px] font-bold text-[var(--emg-ink)]">
                      {isEn ? "Date" : "التاريخ"}
                    </th>
                    <th className="px-2 py-2 text-[10px] font-bold text-[var(--emg-ink)]">
                      {isEn ? "Entry" : "رقم القيد"}
                    </th>
                    <th className="px-2 py-2 text-[10px] font-bold text-[var(--emg-ink)]">
                      {isEn ? "Description & reference" : "البيان والمستند"}
                    </th>
                    <th className="px-2 py-2 text-end text-[10px] font-bold text-[var(--emg-ink)]">
                      {isEn ? "Debit · Dr" : "مدين · Dr"}
                    </th>
                    <th className="px-2 py-2 text-end text-[10px] font-bold text-[var(--emg-ink)]">
                      {isEn ? "Credit · Cr" : "دائن · Cr"}
                    </th>
                    <th className="px-2 py-2 text-end text-[10px] font-bold text-[var(--emg-ink)]">
                      {isEn ? "Running balance" : "الرصيد التراكمي"}
                    </th>
                    <th className="px-2 py-2 text-[10px] font-bold text-[var(--emg-ink)]">
                      {isEn ? "Nature" : "الطبيعة"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--emg-border)]">
                  {showOpeningRow && report ? (
                    <tr className="bg-[var(--emg-surface-alt)]">
                      <td className="px-2 py-2 text-[11px]">
                        {fromISO ? formatDateDDMMYYYY(fromISO) : "—"}
                      </td>
                      <td className="px-2 py-2 text-[11px] font-bold">
                        {isEn ? "Opening" : "أول المدة"}
                      </td>
                      <td className="px-2 py-2 text-[11px]">
                        {isEn ? "Opening balance" : "رصيد أول المدة"}
                      </td>
                      <td className="px-2 py-2 text-end text-[11px]">
                        {report.openingSide === "debit" ? (
                          <Money
                            minor={report.openingNormalMinor}
                            currency={false}
                          />
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-2 py-2 text-end text-[11px]">
                        {report.openingSide === "credit" ? (
                          <Money
                            minor={report.openingNormalMinor}
                            currency={false}
                          />
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-2 py-2 text-end text-[11px] font-bold">
                        <Money
                          minor={report.openingNormalMinor}
                          currency={false}
                        />
                      </td>
                      <td className="px-2 py-2 text-[11px]">
                        <SideBadge side={report.openingSide} isEn={isEn} />
                      </td>
                    </tr>
                  ) : null}
                  {report?.movements.map((movement) => (
                    <tr
                      key={`${movement.entryId}-${movement.lineIndex}`}
                      className="cursor-pointer transition-colors hover:bg-[var(--emg-surface-alt)]"
                      onClick={() => onInspectEntry(movement.entryId)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onInspectEntry(movement.entryId);
                        }
                      }}
                      tabIndex={0}
                    >
                      <td className="num-tabular px-2 py-2 text-[11px]">
                        {formatDateDDMMYYYY(movement.dateISO)}
                      </td>
                      <td className="num-tabular px-2 py-2 text-[11px] font-bold">
                        <CodeText code={movement.entryNumber} />
                      </td>
                      <td className="px-2 py-2">
                        <p className="text-[11px] font-semibold">
                          {movement.description}
                        </p>
                        <p className="text-[10px] text-[var(--emg-muted)]">
                          {movement.lineMemo}
                        </p>
                        {movement.referenceDoc ? (
                          <p
                            className="num-tabular text-[10px] text-[var(--emg-muted)]"
                            dir="ltr"
                          >
                            {movement.referenceDoc}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-2 py-2 text-end text-[11px]">
                        <Money minor={movement.debitMinor} currency={false} />
                      </td>
                      <td className="px-2 py-2 text-end text-[11px]">
                        <Money minor={movement.creditMinor} currency={false} />
                      </td>
                      <td className="px-2 py-2 text-end text-[11px] font-bold">
                        <Money
                          minor={movement.runningNormalMinor}
                          currency={false}
                        />
                      </td>
                      <td className="px-2 py-2 text-[11px]">
                        <SideBadge
                          side={movement.runningSide}
                          isEn={isEn}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[var(--emg-surface-alt)] font-bold">
                    <td className="px-2 py-2 text-[11px]" colSpan={3}>
                      {isEn ? "Totals & ending balance" : "الإجماليات والرصيد الختامي"}
                    </td>
                    <td className="px-2 py-2 text-end text-[11px]">
                      <Money
                        minor={report?.periodDebitMinor ?? 0}
                        currency={false}
                      />
                    </td>
                    <td className="px-2 py-2 text-end text-[11px]">
                      <Money
                        minor={report?.periodCreditMinor ?? 0}
                        currency={false}
                      />
                    </td>
                    <td className="px-2 py-2 text-end text-[11px]">
                      <Money
                        minor={report?.endingNormalMinor ?? 0}
                        currency={false}
                      />
                    </td>
                    <td className="px-2 py-2 text-[11px]">
                      <SideBadge
                        side={report?.endingSide ?? "zero"}
                        isEn={isEn}
                      />
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="space-y-2 lg:hidden">
              {showOpeningRow && report ? (
                <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                  <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                    {isEn ? "Opening balance" : "رصيد أول المدة"}
                  </p>
                  <div className="mt-1 flex items-center justify-between">
                    <Money
                      minor={report.openingNormalMinor}
                      currency={false}
                      className="text-sm font-bold"
                    />
                    <SideBadge side={report.openingSide} isEn={isEn} />
                  </div>
                </div>
              ) : null}

              {report?.movements.map((movement) => (
                <div
                  key={`${movement.entryId}-${movement.lineIndex}`}
                  className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="num-tabular text-[11px] text-[var(--emg-muted)]">
                      {formatDateDDMMYYYY(movement.dateISO)}
                    </span>
                    <button
                      type="button"
                      className="num-tabular emg-badge emg-badge-contra"
                      onClick={() => onInspectEntry(movement.entryId)}
                    >
                      <CodeText code={movement.entryNumber} />
                    </button>
                  </div>
                  <p className="mt-1 text-xs font-bold text-[var(--emg-ink)]">
                    {movement.description}
                  </p>
                  <p className="text-[10px] text-[var(--emg-muted)]">
                    {movement.lineMemo}
                  </p>
                  {movement.partyName ? (
                    <span className="emg-badge mt-1">{movement.partyName}</span>
                  ) : null}
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2 text-center">
                      <p className="text-[10px] text-[var(--emg-muted)]">
                        {isEn ? "Debit · Dr" : "مدين · Dr"}
                      </p>
                      <Money
                        minor={movement.debitMinor}
                        currency={false}
                        className="text-xs font-bold"
                      />
                    </div>
                    <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2 text-center">
                      <p className="text-[10px] text-[var(--emg-muted)]">
                        {isEn ? "Credit · Cr" : "دائن · Cr"}
                      </p>
                      <Money
                        minor={movement.creditMinor}
                        currency={false}
                        className="text-xs font-bold"
                      />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between rounded-lg border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-2">
                    <span className="text-[10px] font-bold text-[var(--emg-success)]">
                      {isEn ? "Running balance" : "الرصيد بعد الحركة"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Money
                        minor={movement.runningNormalMinor}
                        currency={false}
                        className="text-xs font-bold text-[var(--emg-ink)]"
                      />
                      <SideBadge side={movement.runningSide} isEn={isEn} />
                    </span>
                  </div>
                </div>
              ))}

              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 font-bold">
                <div className="flex items-center justify-between">
                  <span className="text-[11px]">
                    {isEn ? "Totals & ending balance" : "الإجماليات والرصيد الختامي"}
                  </span>
                  <Money
                    minor={report?.endingNormalMinor ?? 0}
                    currency={false}
                    className="text-sm font-bold"
                  />
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-[10px] text-[var(--emg-muted)]">
                    {isEn ? "Period Dr / Cr" : "مدين / دائن الفترة"}
                  </span>
                  <span className="flex items-center gap-1">
                    <Money
                      minor={report?.periodDebitMinor ?? 0}
                      currency={false}
                      className="text-[11px]"
                    />
                    <Money
                      minor={report?.periodCreditMinor ?? 0}
                      currency={false}
                      className="text-[11px]"
                    />
                  </span>
                </div>
                <div className="mt-1">
                  <SideBadge side={report?.endingSide ?? "zero"} isEn={isEn} />
                </div>
              </div>
            </div>

            {report && report.movements.length === 0 ? (
              <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-center">
                <p className="text-xs font-bold text-[var(--emg-ink)]">
                  {isEn
                    ? "No movements in this period."
                    : "لا توجد حركات على هذا الحساب في الفترة المحددة."}
                </p>
                <button
                  type="button"
                  className="emg-btn emg-btn-secondary mt-2"
                  onClick={() => {
                    setFromISO("");
                    setToISO("");
                  }}
                >
                  {isEn ? "Clear period" : "مسح الفترة"}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {viewMode === "t-account" && report ? (
          <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
            <p className="text-[11px] font-bold text-[var(--emg-ink)]">
              {isEn ? "T-Account" : "شكل حرف T"}
            </p>
            <div className="mt-2 grid grid-cols-2">
              <div className="border-e border-[var(--emg-border)] pe-3">
                <p className="text-[10px] font-bold text-center">
                  {isEn ? "Debit · Dr" : "مدين · Dr"}
                </p>
                <div className="mt-1 space-y-1">
                  {report.openingSide === "debit" ? (
                    <TRow
                      label={isEn ? "Opening" : "أول المدة"}
                      amount={report.openingNormalMinor}
                    />
                  ) : null}
                  <TRow
                    label={isEn ? "Period debits" : "مدين الفترة"}
                    amount={report.periodDebitMinor}
                  />
                  {rawEnding < 0 ? (
                    <TRow
                      label={isEn ? "Closing credit balance" : "رصيد دائن ختامي"}
                      amount={-rawEnding}
                    />
                  ) : null}
                  <TRow
                    label={isEn ? "Total" : "الإجمالي"}
                    amount={tDebitTotal}
                    bold
                  />
                </div>
              </div>
              <div className="ps-3">
                <p className="text-[10px] font-bold text-center">
                  {isEn ? "Credit · Cr" : "دائن · Cr"}
                </p>
                <div className="mt-1 space-y-1">
                  {report.openingSide === "credit" ? (
                    <TRow
                      label={isEn ? "Opening" : "أول المدة"}
                      amount={report.openingNormalMinor}
                    />
                  ) : null}
                  <TRow
                    label={isEn ? "Period credits" : "دائن الفترة"}
                    amount={report.periodCreditMinor}
                  />
                  {rawEnding > 0 ? (
                    <TRow
                      label={isEn ? "Closing debit balance" : "رصيد مدين ختامي"}
                      amount={rawEnding}
                    />
                  ) : null}
                  <TRow
                    label={isEn ? "Total" : "الإجمالي"}
                    amount={tCreditTotal}
                    bold
                  />
                </div>
              </div>
            </div>
            <p className="mt-2 text-center text-[10px] text-[var(--emg-muted)]">
              {isEn ? "Closing balance:" : "الرصيد الختامي:"}{" "}
              <Money
                minor={report.endingNormalMinor}
                currency={false}
                className="font-bold"
              />{" "}
              · {sideLabelAr(report.endingSide)}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
