import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Download,
  FileText,
  Printer,
} from "lucide-react";
import { Money } from "@/components/common/Amount";
import PrintReportHeader from "@/components/workspace/PrintReportHeader";
import StatementDrillDownDrawer from "@/components/workspace/StatementDrillDownDrawer";
import {
  BASELINE_ACCOUNTS,
  COMPANY_CONFIG,
  RESERVED_EXPANSION_ACCOUNTS,
  TAX_DISCLAIMER_AR,
} from "@/config/emgConfig";
import {
  computeBalanceSheet,
  computeCashFlowStatement,
  computeEquityStatement,
  computeFinancialRatios,
  computeIncomeStatement,
} from "@/engine/financialStatements";
import { downloadCsv, toCsv } from "@/utils/csvExport";
import { formatMoneyMinor, todayISODate } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { StatementLineItem } from "@/types/statements";
import type { Account } from "@/types/domain";

/* ==========================================================================
   FinancialStatementsView — period selector, four statements, ratios,
   auto-generated notes, verification banner, drill-down, CSV and print/PDF.
   ========================================================================== */

interface FinancialStatementsViewProps {
  api: AppApi;
  onGoToJournal?: () => void;
  onOpenLedger: (accountCode: string) => void;
}

type ActiveStatement = "income" | "equity" | "balance" | "cashflow" | "ratios" | "notes" | "all";

export default function FinancialStatementsView({
  api,
  onGoToJournal,
  onOpenLedger,
}: FinancialStatementsViewProps) {
  const { state, isEn } = api;
  const [periodKey, setPeriodKey] = useState("ALL");
  const [active, setActive] = useState<ActiveStatement>("all");
  const [drillDown, setDrillDown] = useState<{
    titleAr: string;
    titleEn: string;
    accountCodes: string[];
    amountMinor: number;
  } | null>(null);

  const accounts = useMemo(() => {
    const map = new Map<string, Account>();
    for (const account of BASELINE_ACCOUNTS) map.set(account.code, account);
    for (const account of state.customAccounts ?? []) {
      map.set(account.code, account);
    }
    for (const account of RESERVED_EXPANSION_ACCOUNTS) {
      map.set(account.code, account);
    }
    return Array.from(map.values());
  }, [state.customAccounts]);

  const postedEntries = useMemo(
    () => (state.journalEntries ?? []).filter((entry) => entry.status === "posted"),
    [state.journalEntries],
  );

  const periods = useMemo(() => {
    const set = new Set<string>();
    for (const entry of postedEntries) set.add(entry.dateISO.slice(0, 7));
    for (const period of state.closedPeriods ?? []) set.add(period);
    const current = todayISODate().slice(0, 7);
    set.add(current);
    return Array.from(set).sort();
  }, [postedEntries, state.closedPeriods]);

  const income = useMemo(
    () => computeIncomeStatement(periodKey, accounts, postedEntries),
    [periodKey, accounts, postedEntries],
  );
  const equity = useMemo(
    () => computeEquityStatement(periodKey, accounts, postedEntries, income),
    [periodKey, accounts, postedEntries, income],
  );
  const balanceSheet = useMemo(
    () => computeBalanceSheet(income.periodEndISO, accounts, postedEntries),
    [income.periodEndISO, accounts, postedEntries],
  );
  const cashFlow = useMemo(
    () => computeCashFlowStatement(periodKey, accounts, postedEntries, balanceSheet),
    [periodKey, accounts, postedEntries, balanceSheet],
  );
  const ratios = useMemo(
    () => computeFinancialRatios(income, balanceSheet, state.explanationTone),
    [income, balanceSheet, state.explanationTone],
  );

  const balanceOk = balanceSheet.isBalanced;
  const cashOk = cashFlow.cashFlowReconcileDiffMinor === 0;
  const hasEntries = postedEntries.length > 0;

  const openDrillDown = (line: StatementLineItem) => {
    setDrillDown({
      titleAr: line.labelAr,
      titleEn: line.labelEn,
      accountCodes: line.accountCodes,
      amountMinor: line.amountMinor,
    });
  };

  const handleCsv = () => {
    const headers = [
      isEn ? "Statement" : "القائمة",
      isEn ? "Line" : "السطر",
      isEn ? "Amount (EGP)" : "المبلغ (EGP)",
      isEn ? "Accounts" : "الحسابات",
    ];
    const rows: (string | number | null | undefined)[][] = [];
    const addSection = (
      label: string,
      lines: StatementLineItem[],
    ) => {
      for (const line of lines) {
        rows.push([
          label,
          isEn ? line.labelEn : line.labelAr,
          formatMoneyMinor(line.amountMinor),
          line.accountCodes.join("; "),
        ]);
      }
    };
    addSection(isEn ? "Income Statement" : "قائمة الدخل", income.lines);
    addSection(isEn ? "Equity" : "حقوق الملكية", equity.lines);
    addSection(isEn ? "Balance Sheet" : "المركز المالي", balanceSheet.lines);
    addSection(isEn ? "Cash Flow" : "التدفقات النقدية", cashFlow.lines);
    for (const ratio of ratios) {
      rows.push([
        isEn ? "Ratio" : "نسبة",
        isEn ? ratio.labelEn : ratio.labelAr,
        ratio.valueDisplay,
        isEn ? ratio.formulaEn : ratio.formulaAr,
      ]);
    }
    const csv = toCsv({ headers, rows, numericColumns: [2] });
    const ok = downloadCsv(
      `zerosum-financial-statements-${periodKey}-${todayISODate()}.csv`,
      csv,
    );
    api.showToast(
      ok
        ? isEn
          ? "Financial statements CSV exported"
          : "تم تصدير القوائم المالية CSV"
        : isEn
          ? "CSV export failed"
          : "تصدير CSV فشل",
      ok ? "success" : "error",
    );
  };

  const statementSection = (
    key: ActiveStatement,
    titleAr: string,
    titleEn: string,
    reportLines: StatementLineItem[],
  ) => {
    if (active !== "all" && active !== key) return null;
    return (
      <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
        <p className="text-sm font-bold text-[var(--emg-ink)]">
          {isEn ? titleEn : titleAr}
        </p>
        <div className="mt-2 space-y-1">
          {reportLines.map((line) => (
            <button
              key={line.id}
              type="button"
              onClick={() => openDrillDown(line)}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-start text-xs transition-colors hover:bg-[var(--emg-surface-alt)]",
                line.isTotal && "border-y-2 border-[var(--emg-ink)] font-bold",
                line.isSubtotal && "border-t border-[var(--emg-border)] font-bold",
              )}
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="min-w-0">
                  <span className="block truncate">{isEn ? line.labelEn : line.labelAr}</span>
                  {line.noteAr ? (
                    <span className="block truncate text-[10px] text-[var(--emg-muted)]">
                      {line.noteAr}
                    </span>
                  ) : null}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1">
                <Money
                  minor={line.amountMinor}
                  currency={false}
                  className={cn(
                    "text-xs",
                    line.isTotal || line.isSubtotal
                      ? "font-bold text-[var(--emg-ink)]"
                      : "font-semibold",
                    line.isNegative && "text-[var(--emg-danger-text)]",
                  )}
                />
                <ChevronRight size={12} aria-hidden="true" className="text-[var(--emg-muted)] rtl:rotate-180" />
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  if (!hasEntries) {
    return (
      <section className="emg-card emg-card-pad">
        <p className="text-sm font-bold text-[var(--emg-ink)]">
          {isEn ? "No posted entries yet." : "مفيش قيود مرحّلة لسه."}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
          {isEn
            ? "Create a journal entry or seed the three balanced sample entries to generate the financial statements."
            : "أنشئ قيدًا أو أدرج القيود التجريبية الـ 3 المتوازنة لتوليد القوائم المالية."}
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
              api.showToast(result.message, result.ok ? "success" : "error");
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
        titleAr="القوائم المالية"
        titleEn="Financial Statements"
        isEn={isEn}
        verificationAr={
          balanceOk && cashOk
            ? `متوازن ✓ الفرق 0.00`
            : `غير متوازن ⚠ الفرق ${formatMoneyMinor(balanceSheet.balanceSheetDiffMinor)}`
        }
        verificationEn={
          balanceOk && cashOk
            ? `Balanced ✓ Difference 0.00`
            : `Unbalanced ⚠ Difference ${formatMoneyMinor(balanceSheet.balanceSheetDiffMinor)}`
        }
        isBalanced={balanceOk && cashOk}
      />

      <div className="emg-card-pad">
        <div className="no-print space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="emg-label" htmlFor="fs-period">
                {isEn ? "Period" : "الفترة"}
              </label>
              <select
                id="fs-period"
                className="emg-select"
                value={periodKey}
                onChange={(event) => setPeriodKey(event.target.value)}
              >
                <option value="ALL">
                  {isEn ? "All periods (up to last movement)" : "كل الفترات (حتى آخر حركة)"}
                </option>
                {periods.map((period) => (
                  <option key={period} value={period}>
                    {period}
                    {(state.closedPeriods ?? []).includes(period)
                      ? isEn
                        ? " 🔒"
                        : " 🔒"
                      : ""}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <p className="emg-label">{isEn ? "Jump to" : "انتقل إلى"}</p>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    ["income", isEn ? "Income" : "الدخل"],
                    ["equity", isEn ? "Equity" : "حقوق الملكية"],
                    ["balance", isEn ? "Balance Sheet" : "المركز المالي"],
                    ["cashflow", isEn ? "Cash Flow" : "التدفقات"],
                    ["ratios", isEn ? "Ratios" : "النسب"],
                    ["notes", isEn ? "Notes" : "الإيضاحات"],
                    ["all", isEn ? "All" : "الكل"],
                  ] as [ActiveStatement, string][]
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={cn(
                      "relative z-10 min-h-11 rounded-full border px-2.5 text-[10px] font-bold",
                      active === id
                        ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                        : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
                    )}
                    onClick={() => setActive(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={handleCsv}
            >
              <Download size={15} aria-hidden="true" />
              {isEn ? "Export CSV (Excel)" : "تصدير CSV (Excel)"}
            </button>
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => window.print()}
            >
              <Printer size={15} aria-hidden="true" />
              {isEn ? "Print / Save PDF" : "طباعة / حفظ PDF"}
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <span
            className={cn(
              "emg-badge",
              balanceOk ? "emg-badge-success" : "emg-badge-danger",
            )}
          >
            {balanceOk ? (
              <Check size={11} aria-hidden="true" />
            ) : (
              <AlertTriangle size={11} aria-hidden="true" />
            )}
            {isEn
              ? `Balance sheet: ${balanceOk ? "balanced" : "unbalanced"} · Difference ${formatMoneyMinor(balanceSheet.balanceSheetDiffMinor)}`
              : `المركز المالي: ${balanceOk ? "متوازن" : "غير متوازن"} · الفرق ${formatMoneyMinor(balanceSheet.balanceSheetDiffMinor)}`}
          </span>
          <span
            className={cn(
              "emg-badge",
              cashOk ? "emg-badge-success" : "emg-badge-danger",
            )}
          >
            {cashOk ? (
              <Check size={11} aria-hidden="true" />
            ) : (
              <AlertTriangle size={11} aria-hidden="true" />
            )}
            {isEn
              ? `Cash flow: ${cashOk ? "reconciled" : "unreconciled"} · Difference ${formatMoneyMinor(cashFlow.cashFlowReconcileDiffMinor)}`
              : `التدفقات النقدية: ${cashOk ? "مطابقة" : "غير مطابقة"} · الفرق ${formatMoneyMinor(cashFlow.cashFlowReconcileDiffMinor)}`}
          </span>
        </div>

        <div className="mt-3 space-y-3">
          {statementSection("income", "قائمة الدخل", "Income Statement", income.lines)}
          {statementSection("equity", "قائمة التغيرات في حقوق الملكية", "Statement of Changes in Equity", equity.lines)}
          {statementSection("balance", "قائمة المركز المالي", "Statement of Financial Position", balanceSheet.lines)}
          {statementSection("cashflow", "قائمة التدفقات النقدية", "Cash Flow Statement", cashFlow.lines)}
        </div>

        {(active === "all" || active === "ratios") && (
          <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
            <p className="text-sm font-bold text-[var(--emg-ink)]">
              {isEn ? "Financial ratios" : "النسب المالية"}
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {ratios.map((ratio) => (
                <div key={ratio.id} className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                  <p className="text-[10px] font-bold text-[var(--emg-muted)]">
                    {isEn ? ratio.labelEn : ratio.labelAr}
                  </p>
                  <p className="num-tabular mt-0.5 text-sm font-bold text-[var(--emg-ink)]" dir="ltr">
                    {ratio.valueDisplay}
                  </p>
                  <p className="mt-1 text-[10px] leading-relaxed text-[var(--emg-muted)]">
                    {isEn
                      ? ratio.interpretation.direct_pro
                      : ratio.interpretation.colleague}
                  </p>
                  <p className="mt-1 text-[10px] text-[var(--emg-muted)]" dir="ltr">
                    {isEn ? ratio.formulaEn : ratio.formulaAr}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {(active === "all" || active === "notes") && (
          <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
            <p className="flex items-center gap-1.5 text-sm font-bold text-[var(--emg-ink)]">
              <FileText size={15} aria-hidden="true" />
              {isEn ? "Notes to the financial statements" : "الإيضاحات المتممة للقوائم"}
            </p>
            <ul className="mt-2 space-y-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
              <li>
                {isEn ? "1." : "1."} {COMPANY_CONFIG.name} — {COMPANY_CONFIG.countryAr} — {COMPANY_CONFIG.baseCurrency}.
              </li>
              <li>
                {isEn ? "2." : "2."} {isEn ? "Perpetual inventory: 5010 is updated at every sale." : "سياسة المخزون: الجرد المستمر — 5010 يُحدَّث لحظيًا مع كل عملية بيع."}
              </li>
              <li>
                {isEn ? "3." : "3."} {isEn ? "Training tax" : "الضريبة التدريبية"}:{" "}
                {state.taxConfig.enabled ? (isEn ? "enabled" : "مفعّلة") : (isEn ? "disabled" : "مطفأة")}. {TAX_DISCLAIMER_AR}
              </li>
              <li>
                {isEn ? "4." : "4."} {isEn ? "Net fixed assets = gross fixed assets (1050) − accumulated depreciation (1060)." : "صافي الأصول الثابتة = التكلفة الإجمالية (1050) ناقص مجمع الإهلاك (1060)."}
              </li>
              <li>
                {isEn ? "5." : "5."} {isEn ? "Period status" : "حالة الفترة"}:{" "}
                {(state.closedPeriods ?? []).includes(periodKey)
                  ? isEn
                    ? "closed"
                    : "مقفلة 🔒"
                  : isEn
                    ? "open"
                    : "مفتوحة"}
              </li>
              <li>
                {isEn ? "6." : "6."} {isEn ? "Cash flow note" : "ملاحظة التدفقات النقدية"}:{" "}
                {cashFlow.internalTransfersSkipped} {isEn ? "internal transfers skipped." : "تحويل داخلي مستبعد."}{" "}
                {cashFlow.hasCompoundAllocations
                  ? isEn
                    ? "Compound entries use transparent proportional allocation."
                    : "القيود المركبة استخدمت توزيعًا نسبيًا شفافًا."
                  : ""}
              </li>
            </ul>
          </div>
        )}
      </div>

      <StatementDrillDownDrawer
        api={api}
        open={drillDown !== null}
        onClose={() => setDrillDown(null)}
        titleAr={drillDown?.titleAr ?? ""}
        titleEn={drillDown?.titleEn ?? ""}
        accountCodes={drillDown?.accountCodes ?? []}
        amountMinor={drillDown?.amountMinor ?? 0}
        onOpenLedger={onOpenLedger}
      />
    </section>
  );
}
