import CodeText from "@/components/common/CodeText";
import { useEffect, useMemo, useState } from "react";
import DateFormatHint from "@/components/common/DateFormatHint";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Download,
  Printer,
  Search,
  X,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import { Money } from "@/components/common/Amount";
import PrintReportHeader from "@/components/workspace/PrintReportHeader";
import {
  computeAllPartiesSummary,
  computeSubsidiaryLedger,
} from "@/engine/accountingEngine";
import { downloadCsv, formatCsvMoney, toCsv } from "@/utils/csvExport";
import {
  formatDateDDMMYYYY,
  formatMoneyMinor,
  todayISODate,
} from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type {
  BalanceSide,
  PartySummary,
  SubsidiaryLedgerReport,
} from "@/types/accounting";
import type { PartyType } from "@/types/accounting";

/* ==========================================================================
   SubsidiaryLedgerView — AR / AP / Employees party switch, control-account
   reconciliation banner, party summary cards and a full statement drawer
   with CSV export and print/PDF.
   ========================================================================== */

interface SubsidiaryLedgerViewProps {
  api: AppApi;
  onInspectEntry: (entryId: string) => void;
  onGoToJournal?: () => void;
}

function sideLabelAr(side: BalanceSide): string {
  return side === "debit" ? "مدين" : side === "credit" ? "دائن" : "متعادل";
}

function sideLabelEn(side: BalanceSide): string {
  return side === "debit" ? "Debit" : side === "credit" ? "Credit" : "Balanced";
}

function PartySideBadge({
  side,
  isEn,
}: {
  side: BalanceSide;
  isEn: boolean;
}) {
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

const PARTY_TYPES: { id: PartyType; ar: string; en: string }[] = [
  { id: "customer", ar: "العملاء (AR)", en: "Customers (AR)" },
  { id: "supplier", ar: "الموردون (AP)", en: "Suppliers (AP)" },
  { id: "employee", ar: "الموظفون", en: "Employees" },
];

export default function SubsidiaryLedgerView({
  api,
  onInspectEntry,
  onGoToJournal,
}: SubsidiaryLedgerViewProps) {
  const { state, isEn } = api;
  const [partyType, setPartyType] = useState<PartyType>("customer");
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [statementParty, setStatementParty] = useState<{
    partyType: PartyType;
    partyName: string;
  } | null>(null);
  const [statementFrom, setStatementFrom] = useState("");
  const [statementTo, setStatementTo] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(queryInput), 150);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  const postedEntries = useMemo(
    () => (state.journalEntries ?? []).filter((entry) => entry.status === "posted"),
    [state.journalEntries],
  );

  const summary = useMemo(
    () => computeAllPartiesSummary(partyType, postedEntries),
    [partyType, postedEntries],
  );

  const filteredParties = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return summary.parties;
    return summary.parties.filter((party) =>
      party.partyName.toLowerCase().includes(normalized),
    );
  }, [summary.parties, query]);

  const selectedStatement: SubsidiaryLedgerReport | null = useMemo(() => {
    if (!statementParty) return null;
    return computeSubsidiaryLedger(
      statementParty.partyType,
      statementParty.partyName,
      postedEntries,
    );
  }, [statementParty, postedEntries]);

  const filteredStatementRows = useMemo(() => {
    if (!selectedStatement || !statementParty) return [];
    return selectedStatement.rows
      .map((row) => {
        const normal =
          statementParty.partyType === "supplier"
            ? -row.runningBalanceMinor
            : row.runningBalanceMinor;
        const side: BalanceSide =
          statementParty.partyType === "supplier"
            ? normal > 0
              ? "credit"
              : normal < 0
                ? "debit"
                : "zero"
            : normal > 0
              ? "debit"
              : normal < 0
                ? "credit"
                : "zero";
        return {
          ...row,
          runningNormalMinor: normal,
          runningSide: side,
        };
      })
      .filter(
        (row) =>
          (!statementFrom || row.dateISO >= statementFrom) &&
          (!statementTo || row.dateISO <= statementTo),
      );
  }, [selectedStatement, statementParty, statementFrom, statementTo]);

  const statementEnding = filteredStatementRows.length
    ? filteredStatementRows[filteredStatementRows.length - 1]
    : null;

  const openStatement = (party: PartySummary) => {
    setStatementParty({ partyType: party.partyType, partyName: party.partyName });
    setStatementFrom("");
    setStatementTo("");
  };

  const inspectEntry = (entryId: string) => {
    setStatementParty(null);
    onInspectEntry(entryId);
  };

  const handleSeed = () => {
    const result = api.seedSampleEntries();
    api.showToast(result.message, result.ok ? "success" : "error");
  };

  const handleStatementCsv = () => {
    if (!statementParty || !selectedStatement) return;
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
    const rows: (string | number | null | undefined)[][] = filteredStatementRows.map(
      (row) => [
        formatDateDDMMYYYY(row.dateISO),
        row.entryNumber,
        row.description,
        row.referenceDoc ?? "",
        formatCsvMoney(row.debitMinor),
        formatCsvMoney(row.creditMinor),
        formatCsvMoney(row.runningNormalMinor),
        isEn
          ? sideLabelEn(row.runningSide)
          : sideLabelAr(row.runningSide),
        statementParty.partyName,
      ],
    );
    const csv = toCsv({ headers, rows, numericColumns: [4, 5, 6] });
    const ok = downloadCsv(
      `zerosum-statement-${statementParty.partyType}-${statementParty.partyName}-${todayISODate()}.csv`,
      csv,
    );
    api.showToast(
      ok
        ? isEn
          ? "Statement CSV exported"
          : "تم تصدير كشف الحساب CSV"
        : isEn
          ? "CSV export failed"
          : "تصدير CSV فشل",
      ok ? "success" : "error",
    );
  };

  const handleStatementPrint = () => {
    window.print();
  };

  const reconciliationLabel = (() => {
    if (partyType === "employee") {
      return isEn
        ? "Employees do not have a single control account; no reconciliation is required."
        : "الموظفين مش ليهم حساب ضامن واحد — المعادلة غير مطلوبة.";
    }
    if (summary.isReconciled) {
      return isEn
        ? "Reconciled to the general ledger ✓ (difference 0.00)"
        : "متطابق مع الأستاذ العام ✓ (الفرق 0.00)";
    }
    return isEn
      ? `Difference of unclassified party name: ${formatMoneyMinor(
          Math.abs(summary.controlAccountMismatchMinor),
          { showCurrency: true },
        )} ⚠`
      : `فرق غير مصنّف باسم طرف: ${formatMoneyMinor(
          Math.abs(summary.controlAccountMismatchMinor),
          { showCurrency: true },
        )} ⚠`;
  })();

  return (
    <section className="emg-card emg-card-pad">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="emg-section-title">
            <FileTextIcon />
            {isEn ? "Subsidiary ledgers" : "أساتذة الأطراف"}
          </h2>
          <p className="mt-1 text-xs text-[var(--emg-muted)]">
            {isEn
              ? "Customers, suppliers and employees — with control-account reconciliation."
              : "العملاء والموردون والموظفون — مع مطابقة حساب الضامن."}
          </p>
        </div>
        <span className="num-tabular emg-badge" dir="ltr">
          {summary.parties.length}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-1">
        {PARTY_TYPES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPartyType(item.id)}
            aria-pressed={partyType === item.id}
            className={cn(
              "flex min-h-11 items-center justify-center rounded-full px-1 text-[11px] font-bold transition-colors",
              partyType === item.id
                ? "bg-[var(--emg-brand)] text-white"
                : "text-[var(--emg-muted)]",
            )}
          >
            <span className="hidden truncate sm:inline">
              {isEn ? item.en : item.ar}
            </span>
            <span className="truncate sm:hidden">
              {isEn
                ? item.id === "customer"
                  ? "AR"
                  : item.id === "supplier"
                    ? "AP"
                    : "Staff"
                : item.id === "customer"
                  ? "عملاء"
                  : item.id === "supplier"
                    ? "موردون"
                    : "موظفون"}
            </span>
          </button>
        ))}
      </div>

      <div
        className={cn(
          "mt-3 rounded-xl border p-3 text-xs",
          partyType === "employee"
            ? "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-muted)]"
            : summary.isReconciled
              ? "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
              : "border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] text-[var(--emg-warning)]",
        )}
      >
        <p className="flex items-start gap-1.5 font-bold">
          {partyType === "employee" ? (
            <Check size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
          ) : summary.isReconciled ? (
            <Check size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
          ) : (
            <AlertTriangle size={14} aria-hidden="true" className="mt-0.5 shrink-0" />
          )}
          <span>{reconciliationLabel}</span>
        </p>
        {partyType !== "employee" ? (
          <p className="mt-1 text-[11px] leading-relaxed opacity-90">
            {isEn
              ? `Tagged parties total: ${formatMoneyMinor(summary.taggedTotalMinor, { showCurrency: true })} · Control account ${summary.controlAccountCode} balance: ${formatMoneyMinor(summary.controlAccountBalanceMinor, { showCurrency: true })}.`
              : `إجمالي الأطراف المربوط بأسماء: ${formatMoneyMinor(summary.taggedTotalMinor, { showCurrency: true })} · رصيد حساب ${summary.controlAccountCode} في الأستاذ العام: ${formatMoneyMinor(summary.controlAccountBalanceMinor, { showCurrency: true })}.`}
          </p>
        ) : null}
        {!summary.isReconciled && partyType !== "employee" ? (
          <p className="mt-1 text-[11px] leading-relaxed opacity-90">
            {isEn
              ? "Open the entry and tag the 1030/2010 line with the party name so the subsidiary ledger matches the control account."
              : "عشان تظبطها، افتح القيد وعدّل سطر 1030/2010 واختار اسم الطرف عشان الأستاذ يتطابق مع كشف الطرف."}
          </p>
        ) : null}
      </div>

      <div className="relative mt-3">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
        />
        <input
          className="emg-input pe-10"
          value={queryInput}
          onChange={(event) => setQueryInput(event.target.value)}
          placeholder={
            isEn ? "Search party name…" : "ابحث باسم الطرف…"
          }
          aria-label={isEn ? "Search parties" : "بحث عن طرف"}
        />
        {queryInput ? (
          <button
            type="button"
            className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--emg-muted)] hover:bg-[var(--emg-surface-alt)]"
            onClick={() => {
              setQueryInput("");
              setQuery("");
            }}
            aria-label={isEn ? "Clear search" : "مسح البحث"}
          >
            <X size={15} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {summary.parties.length === 0 ? (
        <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-4 text-center">
          <p className="text-sm font-bold text-[var(--emg-ink)]">
            {isEn
              ? "No party-tagged lines yet."
              : "مفيش خطوط فيها partyName لسه."}
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "Tag عميل / مورد / موظف inside the Journal Entry Editor, or insert the 3 sample entries to see مكتب الأفق للتجهيزات and شركة النيل لتوزيع الأجهزة instantly."
              : "علّم عميل/مورد/موظف جوه محرر القيود، أو أدرج القيود التجريبية الـ 3 عشان تشوف مكتب الأفق للتجهيزات وشركة النيل لتوزيع الأجهزة فورًا."}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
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
              onClick={handleSeed}
            >
              {isEn ? "Insert 3 sample entries" : "إدراج 3 قيود تجريبية"}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {filteredParties.map((party) => (
            <button
              key={party.partyName}
              type="button"
              onClick={() => openStatement(party)}
              className="emg-card p-3 text-start transition-colors hover:border-[var(--emg-secondary)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[var(--emg-ink)]">
                    {party.partyName}
                  </p>
                  <p className="num-tabular mt-0.5 text-[10px] text-[var(--emg-muted)]">
                    {party.transactionsCount}{" "}
                    {isEn ? "movements" : "حركة"}
                  </p>
                </div>
                <PartySideBadge side={party.endingSide} isEn={isEn} />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2">
                  <p className="text-[10px] text-[var(--emg-muted)]">
                    {isEn ? "Debit · Dr" : "مدين · Dr"}
                  </p>
                  <Money
                    minor={party.totalDebitMinor}
                    currency={false}
                    className="text-xs font-bold"
                  />
                </div>
                <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2">
                  <p className="text-[10px] text-[var(--emg-muted)]">
                    {isEn ? "Credit · Cr" : "دائن · Cr"}
                  </p>
                  <Money
                    minor={party.totalCreditMinor}
                    currency={false}
                    className="text-xs font-bold"
                  />
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-[var(--emg-border)] pt-2">
                <span className="text-[10px] text-[var(--emg-muted)]">
                  {isEn ? "Ending balance" : "الرصيد الختامي"}
                </span>
                <Money
                  minor={party.endingNormalMinor}
                  currency={false}
                  className="text-xs font-bold text-[var(--emg-ink)]"
                />
              </div>
            </button>
          ))}
        </div>
      )}

      <Drawer
        open={statementParty !== null}
        onClose={() => setStatementParty(null)}
        title={isEn ? "Statement of account" : "كشف حساب طرف"}
        subtitle={
          statementParty ? statementParty.partyName : undefined
        }
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => setStatementParty(null)}
            >
              {isEn ? "Close" : "إغلاق"}
            </button>
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={handleStatementCsv}
            >
              <Download size={15} aria-hidden="true" />
              {isEn ? "Export CSV" : "تصدير CSV"}
            </button>
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={handleStatementPrint}
            >
              <Printer size={15} aria-hidden="true" />
              {isEn ? "Print / PDF" : "طباعة / PDF"}
            </button>
          </div>
        }
      >
        {statementParty && selectedStatement ? (
          <div className="emg-print-report space-y-3">
            <PrintReportHeader
              titleAr="كشف حساب طرف"
              titleEn="Statement of account"
              isEn={isEn}
              verificationAr={`${statementParty.partyName} · ${sideLabelAr(
                statementEnding?.runningSide ?? "zero",
              )}`}
              verificationEn={`${statementParty.partyName} · ${sideLabelEn(
                statementEnding?.runningSide ?? "zero",
              )}`}
              isBalanced={statementEnding?.runningSide !== "credit"}
            />

            <div className="no-print grid grid-cols-2 gap-2">
              <div>
                <label className="emg-label" htmlFor="statement-from">
                  {isEn ? "From" : "من تاريخ"}
                </label>
                <input
                  id="statement-from"
                  type="date" dir="ltr" aria-describedby="statement-from-fmt"
                  className="emg-input num-tabular"
                  value={statementFrom}
                  onChange={(event) => setStatementFrom(event.target.value)}
                />
<DateFormatHint id="statement-from-fmt" />
              </div>
              <div>
                <label className="emg-label" htmlFor="statement-to">
                  {isEn ? "To" : "إلى تاريخ"}
                </label>
                <input
                  id="statement-to"
                  type="date" dir="ltr" aria-describedby="statement-to-fmt"
                  className="emg-input num-tabular"
                  value={statementTo}
                  onChange={(event) => setStatementTo(event.target.value)}
                />
<DateFormatHint id="statement-to-fmt" />
              </div>
            </div>
            <div className="no-print flex justify-end">
              <button
                type="button"
                className="emg-btn emg-btn-secondary"
                onClick={() => {
                  setStatementFrom("");
                  setStatementTo("");
                }}
              >
                {isEn ? "Clear period" : "مسح الفترة"}
              </button>
            </div>

            <div>
              <p className="emg-label">{isEn ? "Party" : "الطرف"}</p>
              <p className="text-sm font-bold text-[var(--emg-ink)]">
                {statementParty.partyName}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-start">
                <thead>
                  <tr className="bg-[var(--emg-surface-alt)]">
                    <th className="px-2 py-2 text-[10px] font-bold">
                      {isEn ? "Date" : "التاريخ"}
                    </th>
                    <th className="px-2 py-2 text-[10px] font-bold">
                      {isEn ? "Entry" : "رقم القيد"}
                    </th>
                    <th className="px-2 py-2 text-[10px] font-bold">
                      {isEn ? "Description" : "البيان"}
                    </th>
                    <th className="px-2 py-2 text-end text-[10px] font-bold">
                      {isEn ? "Debit" : "مدين"}
                    </th>
                    <th className="px-2 py-2 text-end text-[10px] font-bold">
                      {isEn ? "Credit" : "دائن"}
                    </th>
                    <th className="px-2 py-2 text-end text-[10px] font-bold">
                      {isEn ? "Balance" : "الرصيد"}
                    </th>
                    <th className="px-2 py-2 text-[10px] font-bold">
                      {isEn ? "Side" : "الطبيعة"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--emg-border)]">
                  {filteredStatementRows.map((row, rowIndex) => (
                    <tr key={`${row.entryId}-${rowIndex}`}>
                      <td className="num-tabular px-2 py-2 text-[11px]">
                        {formatDateDDMMYYYY(row.dateISO)}
                      </td>
                      <td className="px-2 py-2">
                        <button
                          type="button"
                          className="num-tabular emg-badge emg-badge-contra"
                          onClick={() => inspectEntry(row.entryId)}
                        >
                          <CodeText code={row.entryNumber} />
                        </button>
                      </td>
                      <td className="px-2 py-2">
                        <p className="text-[11px] font-semibold">
                          {row.description}
                        </p>
                        <p className="text-[10px] text-[var(--emg-muted)]">
                          {row.lineMemo}
                        </p>
                      </td>
                      <td className="px-2 py-2 text-end text-[11px]">
                        <Money minor={row.debitMinor} currency={false} />
                      </td>
                      <td className="px-2 py-2 text-end text-[11px]">
                        <Money minor={row.creditMinor} currency={false} />
                      </td>
                      <td className="px-2 py-2 text-end text-[11px] font-bold">
                        <Money
                          minor={row.runningNormalMinor}
                          currency={false}
                        />
                      </td>
                      <td className="px-2 py-2">
                        <PartySideBadge
                          side={row.runningSide}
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
                        minor={selectedStatement.totalDebitMinor}
                        currency={false}
                      />
                    </td>
                    <td className="px-2 py-2 text-end text-[11px]">
                      <Money
                        minor={selectedStatement.totalCreditMinor}
                        currency={false}
                      />
                    </td>
                    <td className="px-2 py-2 text-end text-[11px]">
                      <Money
                        minor={statementEnding?.runningNormalMinor ?? 0}
                        currency={false}
                      />
                    </td>
                    <td className="px-2 py-2">
                      <PartySideBadge
                        side={statementEnding?.runningSide ?? "zero"}
                        isEn={isEn}
                      />
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {filteredStatementRows.length === 0 ? (
              <p className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-center text-xs text-[var(--emg-muted)]">
                {isEn
                  ? "No movements in this period."
                  : "لا توجد حركات في هذه الفترة."}
              </p>
            ) : null}

            <p className="emg-banner-info">
              {isEn
                ? "The running balance is shown on the party's control-account normal side. Click a JE badge to inspect the original entry."
                : "الرصيد التراكمي معروض على طبيعة حساب الضامن. اضغط على رقم القيد لعرض القيد الأصلي."}
            </p>
          </div>
        ) : null}
      </Drawer>
    </section>
  );
}

function FileTextIcon() {
  return (
    <svg
      width={17}
      height={17}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-[var(--emg-brand)]"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1={8} y1={13} x2={16} y2={13} />
      <line x1={8} y1={17} x2={16} y2={17} />
    </svg>
  );
}
