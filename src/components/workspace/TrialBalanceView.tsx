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
import { Money } from "@/components/common/Amount";
import PrintReportHeader from "@/components/workspace/PrintReportHeader";
import {
  BASELINE_ACCOUNTS,
  CATEGORY_META,
  RESERVED_EXPANSION_ACCOUNTS,
} from "@/config/emgConfig";
import { addMinor, computeTrialBalance4Col } from "@/engine/accountingEngine";
import { downloadCsv, formatCsvMoney, toCsv } from "@/utils/csvExport";
import {
  formatDateDDMMYYYY,
  formatMoneyMinor,
  todayISODate,
} from "@/utils/money";
import { cn } from "@/utils/cn";
import { getFeedback, pickEgyptianFeedback } from "@/data/egyptianFeedback";
import type { AppApi } from "@/types/ui";
import type {
  TrialBalance4ColReport,
  TrialBalance4ColRow,
} from "@/types/accounting";
import type { Account, AccountCategory } from "@/types/domain";

/* ==========================================================================
   TrialBalanceView — full 4-column Egyptian-style trial balance:
   Totals (مجاميع) + Balances (أرصدة), independent verification, category
   filter, zero-balance toggle, CSV export and print/PDF.
   ========================================================================== */

interface TrialBalanceViewProps {
  api: AppApi;
  onOpenLedger: (accountCode: string) => void;
}

type CategoryFilter = "all" | AccountCategory;
type TrialViewMode = "full" | "simplified";

export default function TrialBalanceView({
  api,
  onOpenLedger,
}: TrialBalanceViewProps) {
  const { state, isEn } = api;
  const [asOfDateISO, setAsOfDateISO] = useState("");
  const [categoryFilter, setCategoryFilter] =
    useState<CategoryFilter>("all");
  const [includeZero, setIncludeZero] = useState(false);
  const [viewMode, setViewMode] = useState<TrialViewMode>("full");
  const [balancedMessage] = useState(() => pickEgyptianFeedback("trialBalanceSuccess"));
  const [unbalancedMessage] = useState(() => pickEgyptianFeedback("balanceError"));

  const postedEntries = useMemo(
    () => (state.journalEntries ?? []).filter((entry) => entry.status === "posted"),
    [state.journalEntries],
  );

  const accounts = useMemo(() => {
    const map = new Map<string, Account>();
    for (const account of BASELINE_ACCOUNTS) map.set(account.code, account);
    for (const account of state.customAccounts ?? []) {
      map.set(account.code, account);
    }
    for (const account of RESERVED_EXPANSION_ACCOUNTS) {
      map.set(account.code, account);
    }
    return Array.from(map.values()).sort((a, b) =>
      a.code.localeCompare(b.code),
    );
  }, [state.customAccounts]);

  const report: TrialBalance4ColReport = useMemo(
    () =>
      computeTrialBalance4Col(accounts, postedEntries, asOfDateISO || undefined, {
        includeZero,
      }),
    [accounts, postedEntries, asOfDateISO, includeZero],
  );

  const filteredRows = useMemo(
    () =>
      report.rows.filter(
        (row) =>
          categoryFilter === "all" || row.category === categoryFilter,
      ),
    [report.rows, categoryFilter],
  );

  const displayedTotals = useMemo(() => {
    let dr = 0;
    let cr = 0;
    let brDr = 0;
    let brCr = 0;
    for (const row of filteredRows) {
      dr = addMinor(dr, row.periodTotalDebitMinor);
      cr = addMinor(cr, row.periodTotalCreditMinor);
      brDr = addMinor(brDr, row.endingDebitMinor);
      brCr = addMinor(brCr, row.endingCreditMinor);
    }
    return {
      dr,
      cr,
      brDr,
      brCr,
      drDiff: dr - cr,
      brDiff: brDr - brCr,
    };
  }, [filteredRows]);

  const handleExportCsv = () => {
    const headers = [
      isEn ? "Code" : "الكود",
      isEn ? "Account" : "اسم الحساب",
      isEn ? "Category" : "الفئة",
      isEn ? "Nature" : "الطبيعة",
      isEn ? "Totals Dr" : "مجاميع مدين",
      isEn ? "Totals Cr" : "مجاميع دائن",
      isEn ? "Balances Dr" : "أرصدة مدين",
      isEn ? "Balances Cr" : "أرصدة دائن",
      isEn ? "Abnormal" : "رصيد شاذ",
    ];
    const rows: (string | number | null | undefined)[][] = filteredRows.map(
      (row) => [
        row.accountCode,
        isEn ? row.accountNameEn : row.accountNameAr,
        isEn ? CATEGORY_META[row.category].labelEn : CATEGORY_META[row.category].labelAr,
        row.normalBalance === "debit"
          ? isEn
            ? "Debit"
            : "مدين"
          : isEn
            ? "Credit"
            : "دائن",
        formatCsvMoney(row.periodTotalDebitMinor),
        formatCsvMoney(row.periodTotalCreditMinor),
        formatCsvMoney(row.endingDebitMinor),
        formatCsvMoney(row.endingCreditMinor),
        row.isAbnormal ? (isEn ? "Abnormal ⚠" : "عكس الطبيعة ⚠") : "",
      ],
    );
    const csv = toCsv({
      headers,
      rows,
      numericColumns: [4, 5, 6, 7],
    });
    const ok = downloadCsv(
      `zerosum-trial-balance-${asOfDateISO || todayISODate()}.csv`,
      csv,
    );
    api.showToast(
      ok
        ? isEn
          ? "Trial balance CSV exported"
          : "تم تصدير ميزان المراجعة CSV"
        : isEn
          ? "CSV export failed"
          : "تصدير CSV فشل",
      ok ? "success" : "error",
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="emg-card emg-print-report">
      <PrintReportHeader
        titleAr="ميزان المراجعة — مجاميع وأرصدة"
        titleEn="Trial Balance — Totals & Balances"
        isEn={isEn}
        verificationAr={
          report.isFullyBalanced
            ? `متوازن ✓ ${formatMoneyMinor(report.totalsDiffMinor)} | ${formatMoneyMinor(report.balancesDiffMinor)}`
            : `غير متوازن ⚠ ${formatMoneyMinor(report.totalsDiffMinor)} | ${formatMoneyMinor(report.balancesDiffMinor)}`
        }
        verificationEn={
          report.isFullyBalanced
            ? `Balanced ✓ ${formatMoneyMinor(report.totalsDiffMinor)} | ${formatMoneyMinor(report.balancesDiffMinor)}`
            : `Unbalanced ⚠ ${formatMoneyMinor(report.totalsDiffMinor)} | ${formatMoneyMinor(report.balancesDiffMinor)}`
        }
        isBalanced={report.isFullyBalanced}
      />

      <div className="emg-card-pad">
        <div className="no-print space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="emg-label" htmlFor="tb-as-of">
                {isEn ? "As of date" : "حتى تاريخ"}
              </label>
              <input
                id="tb-as-of"
                type="date" dir="ltr" aria-describedby="tb-as-of-fmt"
                className="emg-input num-tabular"
                value={asOfDateISO}
                onChange={(event) => setAsOfDateISO(event.target.value)}
              />
<DateFormatHint id="tb-as-of-fmt" />
            </div>
            <div>
              <label className="emg-label">
                {isEn ? "Category" : "الفئة"}
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  className="emg-chip"
                  data-active={categoryFilter === "all"}
                  onClick={() => setCategoryFilter("all")}
                >
                  {isEn ? "All" : "الكل"}
                </button>
                {([1, 2, 3, 4, 5] as const).map((category) => (
                  <button
                    key={category}
                    type="button"
                    className="emg-chip"
                    data-active={categoryFilter === category}
                    onClick={() => setCategoryFilter(category)}
                  >
                    <span className="num-tabular" dir="ltr">
                      {category}
                    </span>
                    {" · "}
                    {isEn
                      ? CATEGORY_META[category].labelEn
                      : CATEGORY_META[category].labelAr}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => setAsOfDateISO("")}
            >
              {isEn ? "All dates" : "الكل"}
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                role="switch"
                aria-checked={includeZero}
                aria-label={isEn ? "Show zero balances" : "إظهار الأرصدة الصفرية"}
                className="emg-switch"
                onClick={() => setIncludeZero((value) => !value)}
              >
                <span className="emg-switch-thumb" />
              </button>
              <span className="text-[11px] font-semibold text-[var(--emg-muted)]">
                {isEn ? "Show zero balances" : "إظهار الأرصدة الصفرية"}
              </span>
            </div>

            <div className="hidden gap-1.5 sm:flex">
              <button
                type="button"
                className="emg-chip"
                data-active={viewMode === "full"}
                onClick={() => setViewMode("full")}
              >
                {isEn ? "4 columns" : "4 أعمدة"}
              </button>
              <button
                type="button"
                className="emg-chip"
                data-active={viewMode === "simplified"}
                onClick={() => setViewMode("simplified")}
              >
                {isEn ? "Balances only" : "أرصدة فقط"}
              </button>
            </div>

            <div className="ms-auto flex flex-wrap gap-2">
              <button
                type="button"
                className="emg-btn emg-btn-secondary"
                onClick={handleExportCsv}
              >
                <Download size={15} aria-hidden="true" />
                {isEn ? "Export CSV (Excel)" : "تصدير CSV (Excel)"}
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

        <div
          className={cn(
            "mt-3 flex items-start gap-2 rounded-xl border p-3 text-xs font-semibold",
            report.isFullyBalanced
              ? "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
              : "border-[var(--emg-danger)] bg-[#FDECEC] text-[var(--emg-danger-text)]",
          )}
        >
          {report.isFullyBalanced ? (
            <svg
              className="check-draw h-5 w-5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12l5 5L20 6" />
            </svg>
          ) : (
            <AlertTriangle
              size={18}
              aria-hidden="true"
              className="mt-0.5 shrink-0"
            />
          )}
          <div>
            <p>
              {report.isFullyBalanced
                ? isEn
                  ? `Trial balance fully balanced — totals difference ${formatMoneyMinor(
                      report.totalsDiffMinor,
                    )} | balances difference ${formatMoneyMinor(
                      report.balancesDiffMinor,
                    )}`
                  : `ميزان المراجعة متوازن تمامًا — فرق المجاميع ${formatMoneyMinor(
                      report.totalsDiffMinor,
                    )} | فرق الأرصدة ${formatMoneyMinor(
                      report.balancesDiffMinor,
                    )}`
                : isEn
                  ? `Unbalanced — totals difference ${formatMoneyMinor(
                      report.totalsDiffMinor,
                    )} | balances difference ${formatMoneyMinor(
                      report.balancesDiffMinor,
                    )}`
                  : `غير متوازن — فرق المجاميع ${formatMoneyMinor(
                      report.totalsDiffMinor,
                    )} | فرق الأرصدة ${formatMoneyMinor(
                      report.balancesDiffMinor,
                    )}`}
            </p>
            {postedEntries.length ? <p className="mt-1 font-bold">{state.explanationTone === "colleague" && !isEn ? (report.isFullyBalanced ? balancedMessage : unbalancedMessage) : getFeedback(report.isFullyBalanced ? "trialBalanceSuccess" : "balanceError", state.explanationTone, isEn)}</p> : null}
            <p className="mt-1 text-[11px] font-normal opacity-90">
              {isEn
                ? `${postedEntries.length} posted entries · ${
                    asOfDateISO
                      ? `as of ${formatDateDDMMYYYY(asOfDateISO)}`
                      : "all dates"
                  }`
                : `${postedEntries.length} قيد مرحّل · ${
                    asOfDateISO
                      ? `حتى ${formatDateDDMMYYYY(asOfDateISO)}`
                      : "كل التواريخ"
                  }`}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5 text-center">
            <p className="text-[10px] text-[var(--emg-muted)]">
              {isEn ? "Total totals" : "إجمالي المجاميع"}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center justify-center gap-1">
              <Money
                minor={report.totalsDebitMinor}
                currency={false}
                className="text-xs font-bold"
              />
              <span className="text-[10px] text-[var(--emg-muted)]">/</span>
              <Money
                minor={report.totalsCreditMinor}
                currency={false}
                className="text-xs font-bold"
              />
            </div>
          </div>
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5 text-center">
            <p className="text-[10px] text-[var(--emg-muted)]">
              {isEn ? "Total balances" : "إجمالي الأرصدة"}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center justify-center gap-1">
              <Money
                minor={report.balancesDebitMinor}
                currency={false}
                className="text-xs font-bold"
              />
              <span className="text-[10px] text-[var(--emg-muted)]">/</span>
              <Money
                minor={report.balancesCreditMinor}
                currency={false}
                className="text-xs font-bold"
              />
            </div>
          </div>
          <div className="col-span-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5 text-center sm:col-span-1">
            <p className="text-[10px] text-[var(--emg-muted)]">
              {isEn ? "Active accounts" : "حسابات نشطة بحركة"}
            </p>
            <p className="num-tabular mt-0.5 text-lg font-bold text-[var(--emg-ink)]" dir="ltr">
              {report.activeAccountsCount}
            </p>
          </div>
        </div>

        {state.beginnerMode ? (
          <p className="emg-banner-info mt-3">
            {isEn
              ? "A balanced trial balance does NOT guarantee correct account direction — e.g. posting electricity into Fixed Assets still balances. Practice spotting this inside the Simulator."
              : "توازن ميزان المراجعة لا يضمن عدم وجود خطأ في توجيه الحساب — مثلاً قيد كهرباء في الأصول الثابتة يظل متوازنًا. جرّب اكتشاف ده داخل معمل المحاكاة."}
          </p>
        ) : null}

        {viewMode === "full" ? (
          <div className="mt-3 hidden lg:block overflow-x-auto">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="bg-[var(--emg-surface-alt)]">
                  <th rowSpan={2} className="px-2 py-2 text-[10px] font-bold">
                    {isEn ? "Code" : "الكود"}
                  </th>
                  <th rowSpan={2} className="px-2 py-2 text-[10px] font-bold">
                    {isEn ? "Account" : "اسم الحساب"}
                  </th>
                  <th rowSpan={2} className="px-2 py-2 text-[10px] font-bold">
                    {isEn ? "Category / nature" : "الفئة / الطبيعة"}
                  </th>
                  <th colSpan={2} className="px-2 py-2 text-center text-[10px] font-bold">
                    {isEn ? "Totals (مجاميع)" : "المجاميع (Totals)"}
                  </th>
                  <th colSpan={2} className="px-2 py-2 text-center text-[10px] font-bold">
                    {isEn ? "Balances (أرصدة)" : "الأرصدة (Balances)"}
                  </th>
                </tr>
                <tr className="bg-[var(--emg-surface-alt)]">
                  <th className="px-2 py-1.5 text-end text-[10px] font-bold">
                    {isEn ? "Dr" : "مدين"}
                  </th>
                  <th className="px-2 py-1.5 text-end text-[10px] font-bold">
                    {isEn ? "Cr" : "دائن"}
                  </th>
                  <th className="px-2 py-1.5 text-end text-[10px] font-bold">
                    {isEn ? "Dr" : "مدين"}
                  </th>
                  <th className="px-2 py-1.5 text-end text-[10px] font-bold">
                    {isEn ? "Cr" : "دائن"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--emg-border)]">
                {filteredRows.map((row) => (
                  <TrialBalanceRow
                    key={row.accountCode}
                    row={row}
                    isEn={isEn}
                    simplified={false}
                    onOpenLedger={() => onOpenLedger(row.accountCode)}
                  />
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[var(--emg-surface-alt)] font-bold">
                  <td className="px-2 py-2 text-[11px]" colSpan={3}>
                    {isEn ? "Totals verification row" : "صف التحقق من الإجماليات"}
                  </td>
                  <td className="px-2 py-2 text-end text-[11px]">
                    <Money minor={displayedTotals.dr} currency={false} />
                  </td>
                  <td className="px-2 py-2 text-end text-[11px]">
                    <Money minor={displayedTotals.cr} currency={false} />
                  </td>
                  <td className="px-2 py-2 text-end text-[11px]">
                    <Money minor={displayedTotals.brDr} currency={false} />
                  </td>
                  <td className="px-2 py-2 text-end text-[11px]">
                    <Money minor={displayedTotals.brCr} currency={false} />
                  </td>
                </tr>
                <tr className="bg-[var(--emg-surface-alt)]">
                  <td className="px-2 py-2 text-[11px]" colSpan={3}>
                    {isEn ? "Differences" : "الفرق"}
                  </td>
                  <td className="px-2 py-2 text-end text-[11px]" colSpan={2}>
                    <span
                      className={cn(
                        "emg-badge",
                        displayedTotals.drDiff === 0
                          ? "emg-badge-success"
                          : "emg-badge-danger",
                      )}
                    >
                      {displayedTotals.drDiff === 0 ? (
                        <Check size={10} aria-hidden="true" />
                      ) : (
                        <AlertTriangle size={10} aria-hidden="true" />
                      )}
                      <span className="num-tabular" dir="ltr">
                        {formatMoneyMinor(displayedTotals.drDiff)}
                      </span>
                    </span>
                  </td>
                  <td className="px-2 py-2 text-end text-[11px]" colSpan={2}>
                    <span
                      className={cn(
                        "emg-badge",
                        displayedTotals.brDiff === 0
                          ? "emg-badge-success"
                          : "emg-badge-danger",
                      )}
                    >
                      {displayedTotals.brDiff === 0 ? (
                        <Check size={10} aria-hidden="true" />
                      ) : (
                        <AlertTriangle size={10} aria-hidden="true" />
                      )}
                      <span className="num-tabular" dir="ltr">
                        {formatMoneyMinor(displayedTotals.brDiff)}
                      </span>
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : null}

        {viewMode === "simplified" ? (
          <div className="mt-3 hidden lg:block overflow-x-auto">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="bg-[var(--emg-surface-alt)]">
                  <th className="px-2 py-2 text-[10px] font-bold">
                    {isEn ? "Code" : "الكود"}
                  </th>
                  <th className="px-2 py-2 text-[10px] font-bold">
                    {isEn ? "Account" : "اسم الحساب"}
                  </th>
                  <th className="px-2 py-2 text-[10px] font-bold">
                    {isEn ? "Category / nature" : "الفئة / الطبيعة"}
                  </th>
                  <th className="px-2 py-2 text-end text-[10px] font-bold">
                    {isEn ? "Dr" : "مدين"}
                  </th>
                  <th className="px-2 py-2 text-end text-[10px] font-bold">
                    {isEn ? "Cr" : "دائن"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--emg-border)]">
                {filteredRows.map((row) => (
                  <TrialBalanceRow
                    key={row.accountCode}
                    row={row}
                    isEn={isEn}
                    simplified
                    onOpenLedger={() => onOpenLedger(row.accountCode)}
                  />
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[var(--emg-surface-alt)] font-bold">
                  <td className="px-2 py-2 text-[11px]" colSpan={3}>
                    {isEn ? "Balances totals" : "إجماليات الأرصدة"}
                  </td>
                  <td className="px-2 py-2 text-end text-[11px]">
                    <Money minor={displayedTotals.brDr} currency={false} />
                  </td>
                  <td className="px-2 py-2 text-end text-[11px]">
                    <Money minor={displayedTotals.brCr} currency={false} />
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : null}

        <div className="mt-3 space-y-2 lg:hidden">
          {filteredRows.map((row) => (
            <button
              key={row.accountCode}
              type="button"
              onClick={() => onOpenLedger(row.accountCode)}
              className="emg-card w-full p-3 text-start transition-colors hover:border-[var(--emg-secondary)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="num-tabular text-xs font-bold" dir="ltr">
                      {row.accountCode}
                    </span>
                    <span className="text-xs font-bold">{row.accountNameAr}</span>
                    {row.isContra ? (
                      <span className="emg-badge emg-badge-contra">
                        {isEn ? "Contra" : "عكسي"}
                      </span>
                    ) : null}
                    {row.isAbnormal ? (
                      <span className="emg-badge emg-badge-danger">
                        <AlertTriangle size={10} aria-hidden="true" />
                        {isEn ? "Abnormal" : "عكس الطبيعة"}
                      </span>
                    ) : null}
                  </div>
                  <p
                    className="text-[10px] text-[var(--emg-muted)]"
                    dir={isEn ? "rtl" : "ltr"}
                  >
                    {isEn ? row.accountNameAr : row.accountNameEn}
                  </p>
                </div>
                <SidePill row={row} isEn={isEn} />
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2">
                  <p className="text-[10px] text-[var(--emg-muted)]">
                    {isEn ? "Totals Dr" : "مجاميع مدين"}
                  </p>
                  <Money
                    minor={row.periodTotalDebitMinor}
                    currency={false}
                    className="text-[11px] font-bold"
                  />
                </div>
                <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2">
                  <p className="text-[10px] text-[var(--emg-muted)]">
                    {isEn ? "Totals Cr" : "مجاميع دائن"}
                  </p>
                  <Money
                    minor={row.periodTotalCreditMinor}
                    currency={false}
                    className="text-[11px] font-bold"
                  />
                </div>
                <div className="rounded-lg border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-2">
                  <p className="text-[10px] text-[var(--emg-success)]">
                    {isEn ? "Ending Dr" : "رصيد مدين"}
                  </p>
                  <Money
                    minor={row.endingDebitMinor}
                    currency={false}
                    className="text-[11px] font-bold"
                  />
                </div>
                <div className="rounded-lg border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-2">
                  <p className="text-[10px] text-[var(--emg-success)]">
                    {isEn ? "Ending Cr" : "رصيد دائن"}
                  </p>
                  <Money
                    minor={row.endingCreditMinor}
                    currency={false}
                    className="text-[11px] font-bold"
                  />
                </div>
              </div>
              <p className="mt-2 text-[10px] font-semibold text-[var(--emg-secondary)]">
                {isEn ? "Open general ledger" : "افتح الأستاذ"} ←
              </p>
            </button>
          ))}
        </div>

        <div
          className="no-print lg:hidden sticky z-20 mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3 shadow-[0_-1px_2px_rgba(23,43,44,0.04)]"
          style={{ bottom: "calc(4rem + env(safe-area-inset-bottom, 0px))" }}
        >
          <p className="text-[11px] font-bold text-[var(--emg-ink)]">
            {isEn ? "Summary totals" : "إجماليات المعاينة"}
          </p>
          <div className="mt-1 grid grid-cols-2 gap-2 text-[10px]">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Totals Dr / Cr" : "مجاميع مدين / دائن"}
              </span>
              <span className="flex items-center gap-1">
                <Money
                  minor={displayedTotals.dr}
                  currency={false}
                  className="text-[11px] font-bold"
                />
                <Money
                  minor={displayedTotals.cr}
                  currency={false}
                  className="text-[11px] font-bold"
                />
              </span>
            </div>
            <div className="flex items-center justify-between gap-1">
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Balances Dr / Cr" : "أرصدة مدين / دائن"}
              </span>
              <span className="flex items-center gap-1">
                <Money
                  minor={displayedTotals.brDr}
                  currency={false}
                  className="text-[11px] font-bold"
                />
                <Money
                  minor={displayedTotals.brCr}
                  currency={false}
                  className="text-[11px] font-bold"
                />
              </span>
            </div>
          </div>
          <div className="mt-1 flex justify-center">
            <span
              className={cn(
                "emg-badge",
                report.isFullyBalanced
                  ? "emg-badge-success"
                  : "emg-badge-danger",
              )}
            >
              {report.isFullyBalanced ? (
                <Check size={10} aria-hidden="true" />
              ) : (
                <AlertTriangle size={10} aria-hidden="true" />
              )}
              <span className="num-tabular" dir="ltr">
                {formatMoneyMinor(report.balancesDiffMinor)}
              </span>
              {report.isFullyBalanced ? " ✓" : " ⚠"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function SidePill({
  row,
  isEn,
}: {
  row: TrialBalance4ColRow;
  isEn: boolean;
}) {
  return (
    <span
      className={cn(
        "emg-badge",
        row.endingSide === "debit"
          ? "emg-badge-dr"
          : row.endingSide === "credit"
            ? "emg-badge-cr"
            : "",
      )}
    >
      {row.endingSide === "debit" ? (
        <ArrowDownLeft size={10} aria-hidden="true" />
      ) : row.endingSide === "credit" ? (
        <ArrowUpRight size={10} aria-hidden="true" />
      ) : (
        <Check size={10} aria-hidden="true" />
      )}
      {isEn
        ? row.endingSide === "debit"
          ? "Dr"
          : row.endingSide === "credit"
            ? "Cr"
            : "Zero"
        : row.endingSide === "debit"
          ? "مدين"
          : row.endingSide === "credit"
            ? "دائن"
            : "متعادل"}
    </span>
  );
}

function TrialBalanceRow({
  row,
  isEn,
  simplified,
  onOpenLedger,
}: {
  row: TrialBalance4ColRow;
  isEn: boolean;
  simplified: boolean;
  onOpenLedger: () => void;
}) {
  return (
    <tr
      className="cursor-pointer transition-colors hover:bg-[var(--emg-surface-alt)]"
      onClick={onOpenLedger}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpenLedger();
        }
      }}
      tabIndex={0}
    >
      <td className="num-tabular px-2 py-2 text-[11px] font-bold" dir="ltr">
        {row.accountCode}
      </td>
      <td className="px-2 py-2">
        <p className="text-[11px] font-semibold text-[var(--emg-ink)]">
          {isEn ? row.accountNameEn : row.accountNameAr}
        </p>
        <p
          className="text-[10px] text-[var(--emg-muted)]"
          dir={isEn ? "rtl" : "ltr"}
        >
          {isEn ? row.accountNameAr : row.accountNameEn}
        </p>
      </td>
      <td className="px-2 py-2">
        <div className="flex flex-wrap gap-1">
          <span className="emg-badge">
            {isEn
              ? CATEGORY_META[row.category].labelEn
              : CATEGORY_META[row.category].labelAr}
          </span>
          <span
            className={cn(
              "emg-badge",
              row.normalBalance === "debit" ? "emg-badge-dr" : "emg-badge-cr",
            )}
          >
            {row.normalBalance === "debit"
              ? isEn
                ? "Dr"
                : "مدين"
              : isEn
                ? "Cr"
                : "دائن"}
          </span>
          {row.isContra ? (
            <span className="emg-badge emg-badge-contra">
              {isEn ? "Contra" : "عكسي"}
            </span>
          ) : null}
          {row.isAbnormal ? (
            <span className="emg-badge emg-badge-danger">
              <AlertTriangle size={10} aria-hidden="true" />
              {isEn ? "Abnormal" : "عكس الطبيعة"}
            </span>
          ) : null}
        </div>
      </td>
      {!simplified ? (
        <>
          <td className="px-2 py-2 text-end text-[11px]">
            <Money minor={row.periodTotalDebitMinor} currency={false} />
          </td>
          <td className="px-2 py-2 text-end text-[11px]">
            <Money minor={row.periodTotalCreditMinor} currency={false} />
          </td>
        </>
      ) : null}
      <td className="px-2 py-2 text-end text-[11px] font-semibold">
        <Money minor={row.endingDebitMinor} currency={false} />
      </td>
      <td className="px-2 py-2 text-end text-[11px] font-semibold">
        <Money minor={row.endingCreditMinor} currency={false} />
      </td>
    </tr>
  );
}
