/* ==========================================================================
   ZeroSum — Financial Statements Engine (Phase 4)
   Pure, deterministic, integer-only calculations for:
   - Income Statement
   - Statement of Changes in Equity
   - Balance Sheet (with net-VAT-refund rule)
   - Simplified Direct Cash Flow
   - Financial Ratios (BigInt scaling)
   - Period Close preview / closing entry builder / reopen validation
   ========================================================================== */

import type { Account, AccountCategory, StatementGroup } from "../types/domain";
import type { JournalEntry } from "../types/accounting";
import type {
  BalanceSheetReport,
  CashFlowReport,
  ClosingPreviewResult,
  EquityStatementReport,
  FinancialRatioItem,
  IncomeStatementReport,
  StatementLineItem,
} from "../types/statements";
import { formatMoneyMinor } from "../utils/money";

const CASH_CODES = new Set(["1010", "1011", "1020"]);

interface PeriodRange {
  periodKey: string;
  periodStartISO: string;
  periodEndISO: string;
}

function lastDayOfMonth(periodKey: string): string {
  const [year, month] = periodKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month, 0));
  return `${year}-${String(month).padStart(2, "0")}-${String(
    date.getUTCDate(),
  ).padStart(2, "0")}`;
}

function resolvePeriodRange(
  periodKey: string,
  entries: JournalEntry[],
): PeriodRange {
  if (periodKey === "ALL") {
    const dates = entries
      .filter((entry) => entry.status === "posted")
      .map((entry) => entry.dateISO)
      .sort();
    const start = dates[0] ?? new Date().toISOString().slice(0, 10);
    const end = dates[dates.length - 1] ?? new Date().toISOString().slice(0, 10);
    return { periodKey: "ALL", periodStartISO: start, periodEndISO: end };
  }
  return {
    periodKey,
    periodStartISO: `${periodKey}-01`,
    periodEndISO: lastDayOfMonth(periodKey),
  };
}

function resolveMapping(
  account: Account,
  allAccounts: Account[],
  seen = new Set<string>(),
): StatementGroup {
  if (account.statementGroup) return account.statementGroup;
  if (account.parentCode && !seen.has(account.code)) {
    const parent = allAccounts.find((item) => item.code === account.parentCode);
    if (parent) {
      seen.add(account.code);
      return resolveMapping(parent, allAccounts, seen);
    }
  }
  switch (account.category as AccountCategory) {
    case 1:
      return "balance_sheet_current";
    case 2:
      return "balance_sheet_liability";
    case 3:
      return "balance_sheet_equity";
    case 4:
      return "income_revenue";
    case 5:
      return "income_expense";
    default:
      return "balance_sheet_current";
  }
}

function netBalance(
  account: Account,
  entries: JournalEntry[],
  fromISO?: string,
  toISO?: string,
): number {
  let net = 0;
  for (const entry of entries) {
    if (entry.status !== "posted") continue;
    if (fromISO && entry.dateISO < fromISO) continue;
    if (toISO && entry.dateISO > toISO) continue;
    for (const line of entry.lines) {
      if (line.accountCode !== account.code) continue;
      net += line.debitMinor - line.creditMinor;
    }
  }
  return net;
}

function normalBalance(account: Account, rawNet: number): number {
  return account.normalBalance === "debit" ? rawNet : -rawNet;
}

function line(
  id: string,
  labelAr: string,
  labelEn: string,
  amountMinor: number,
  accountCodes: string[],
  extra?: Partial<StatementLineItem>,
): StatementLineItem {
  return {
    id,
    labelAr,
    labelEn,
    amountMinor,
    accountCodes,
    ...extra,
  };
}

export function computeIncomeStatement(
  periodKey: string,
  accounts: Account[],
  entries: JournalEntry[],
): IncomeStatementReport {
  const range = resolvePeriodRange(periodKey, entries);
  const scoped = entries.filter(
    (entry) =>
      entry.status === "posted" &&
      entry.sourceModule !== "closing" &&
      entry.dateISO >= range.periodStartISO &&
      entry.dateISO <= range.periodEndISO,
  );

  const mapping = new Map<string, StatementGroup>();
  for (const account of accounts) {
    mapping.set(account.code, resolveMapping(account, accounts));
  }

  const accountsByGroup = (group: StatementGroup): Account[] =>
    accounts.filter((account) => mapping.get(account.code) === group);

  const sumNet = (accountList: Account[], sign: 1 | -1): number => {
    let total = 0;
    for (const entry of scoped) {
      for (const line of entry.lines) {
        if (!accountList.some((account) => account.code === line.accountCode)) {
          continue;
        }
        total += (line.creditMinor - line.debitMinor) * sign;
      }
    }
    return total;
  };

  /* Non-operating gains/(losses) (e.g. 4060 disposal, 4050 FX) stay out of sales. */
  const NON_OPERATING_REVENUE = new Set(["4050", "4060"]);
  const revenueAccounts = accountsByGroup("income_revenue").filter(
    (account) => !account.isContra && !NON_OPERATING_REVENUE.has(account.code),
  );
  const otherGainAccounts = accountsByGroup("income_revenue").filter(
    (account) => !account.isContra && NON_OPERATING_REVENUE.has(account.code),
  );
  const contraRevenueAccounts = accountsByGroup("income_revenue").filter(
    (account) => account.isContra,
  );
  const grossSales = sumNet(revenueAccounts, 1);
  const contraRevenue = sumNet(contraRevenueAccounts, -1);
  const netSales = grossSales - contraRevenue;

  // Contra accounts under 5010 (5015 purchase discounts) are shown separately below —
  // counting them here too would deduct the same discount twice.
  const cogsAccounts = accounts.filter(
    (account) =>
      !account.isContra &&
      account.code !== "5015" &&
      (account.code === "5010" ||
      account.parentCode === "5010" ||
      (mapping.get(account.code) === "income_cogs" &&
        account.code.startsWith("5010"))),
  );
  const cogs = sumNet(cogsAccounts, -1);
  const purchaseDiscountAccounts = accounts.filter(
    (account) =>
      account.code === "5015" ||
      (account.parentCode === "5010" && account.isContra),
  );
  const purchaseDiscounts = sumNet(purchaseDiscountAccounts, 1);
  const netCogs = cogs - purchaseDiscounts;
  const grossProfit = netSales - netCogs;

  const operatingExpenseAccounts = accounts.filter(
    (account) =>
      account.category === 5 &&
      account.code !== "5010" &&
      account.code !== "5015" &&
      !account.code.startsWith("5010") &&
      mapping.get(account.code) === "income_expense",
  );
  let operatingExpenses = 0;
  for (const entry of scoped) {
    for (const line of entry.lines) {
      if (
        operatingExpenseAccounts.some(
          (account) => account.code === line.accountCode,
        )
      ) {
        operatingExpenses += line.debitMinor - line.creditMinor;
      }
    }
  }
  const otherGains = sumNet(otherGainAccounts, 1);
  const netIncome = grossProfit - operatingExpenses + otherGains;

  const lines: StatementLineItem[] = [
    line("sales", "إجمالي إيرادات المبيعات", "Gross Sales Revenue", grossSales, revenueAccounts.map((a) => a.code)),
    line("contra-revenue", "مردودات وخصومات المبيعات", "Sales Returns & Discounts", contraRevenue, contraRevenueAccounts.map((a) => a.code), {
      isContra: true,
      isNegative: true,
      noteAr: "تُعرض بالسالب (parentheses).",
    }),
    line("net-sales", "صافي المبيعات", "Net Sales", netSales, [...revenueAccounts, ...contraRevenueAccounts].map((a) => a.code), { isSubtotal: true }),
    line("cogs", "تكلفة البضاعة المباعة", "Cost of Goods Sold", cogs, cogsAccounts.map((a) => a.code)),
    line("purchase-discounts", "خصم مكتسب", "Purchase Discounts", purchaseDiscounts, purchaseDiscountAccounts.map((a) => a.code), {
      isContra: true,
      isNegative: true,
    }),
    line("net-cogs", "صافي تكلفة البضاعة المباعة", "Net Cost of Goods Sold", netCogs, [...cogsAccounts, ...purchaseDiscountAccounts].map((a) => a.code), { isSubtotal: true }),
    line("gross-profit", "مجمل الربح / (الخسارة)", "Gross Profit / (Loss)", grossProfit, [...revenueAccounts, ...contraRevenueAccounts, ...cogsAccounts].map((a) => a.code), { isSubtotal: true, isTotal: true }),
    line("opex", "إجمالي المصروفات التشغيلية", "Total Operating Expenses", operatingExpenses, operatingExpenseAccounts.map((a) => a.code)),
    ...(otherGainAccounts.length ? [line("other-gains", "أرباح / (خسائر) غير تشغيلية — استبعاد أصول", "Non-operating Gains / (Losses)", otherGains, otherGainAccounts.map((a) => a.code))] : []),
    line("net-income", "صافي الربح / (الخسارة)", "Net Income / (Loss)", netIncome, [...revenueAccounts, ...contraRevenueAccounts, ...cogsAccounts, ...operatingExpenseAccounts].map((a) => a.code), { isTotal: true }),
  ];

  return {
    periodKey: range.periodKey,
    periodStartISO: range.periodStartISO,
    periodEndISO: range.periodEndISO,
    grossSalesMinor: grossSales,
    contraRevenueMinor: contraRevenue,
    netSalesMinor: netSales,
    cogsMinor: cogs,
    purchaseDiscountsMinor: purchaseDiscounts,
    netCogsMinor: netCogs,
    grossProfitMinor: grossProfit,
    operatingExpensesMinor: operatingExpenses,
    otherGainsMinor: otherGains,
    netIncomeMinor: netIncome,
    lines,
  };
}

export function computeEquityStatement(
  periodKey: string,
  accounts: Account[],
  entries: JournalEntry[],
  income: IncomeStatementReport,
): EquityStatementReport {
  const range = resolvePeriodRange(periodKey, entries);
  const posted = entries.filter((entry) => entry.status === "posted");

  const capitalAccounts = accounts.filter(
    (account) =>
      account.category === 3 &&
      account.code !== "3020" &&
      account.code !== "3020-RET",
  );
  const retainedAccount = accounts.find((account) => account.code === "3020");

  const sumAccounts = (
    accountList: Account[],
    fromISO?: string,
    toISO?: string,
    beforeISO?: string,
  ): number => {
    let total = 0;
    for (const entry of posted) {
      if (fromISO && entry.dateISO < fromISO) continue;
      if (toISO && entry.dateISO > toISO) continue;
      /* `beforeISO` is exclusive: opening balances only include entries dated
         strictly before the first day of the period. */
      if (beforeISO && entry.dateISO >= beforeISO) continue;
      for (const line of entry.lines) {
        if (!accountList.some((account) => account.code === line.accountCode)) {
          continue;
        }
        total += line.creditMinor - line.debitMinor;
      }
    }
    return total;
  };

  const openingCapital = sumAccounts(
    capitalAccounts,
    undefined,
    undefined,
    range.periodStartISO,
  );
  const capitalAdditions = sumAccounts(
    capitalAccounts,
    range.periodStartISO,
    range.periodEndISO,
  );
  const endingCapital = openingCapital + capitalAdditions;

  const retainedBefore = retainedAccount
    ? sumAccounts([retainedAccount], undefined, undefined, range.periodStartISO)
    : 0;

  let unclosedBefore = 0;
  for (const entry of posted) {
    if (entry.dateISO >= range.periodStartISO) continue;
    for (const line of entry.lines) {
      const account = accounts.find((item) => item.code === line.accountCode);
      if (!account) continue;
      if (account.category === 4 || account.category === 5) {
        unclosedBefore += line.creditMinor - line.debitMinor;
      }
    }
  }

  const openingRetained = retainedBefore + unclosedBefore;
  const endingEquity = endingCapital + openingRetained + income.netIncomeMinor;

  const lines: StatementLineItem[] = [
    line("opening-capital", "رأس المال في أول الفترة", "Opening Capital", openingCapital, capitalAccounts.map((a) => a.code)),
    line("capital-additions", "إضافات / (سحوبات) رأس المال", "Capital Additions / (Withdrawals)", capitalAdditions, capitalAccounts.map((a) => a.code), { noteAr: "إيداع رأس المال المؤرخ داخل الفترة (مثل CAP-2026-01 بمبلغ 1,000,000.00) يظهر هنا كإضافة، فيطابق رأس المال الختامي رصيد 3010 في الأستاذ." }),
    line("ending-capital", "رأس المال في نهاية الفترة", "Ending Capital", endingCapital, capitalAccounts.map((a) => a.code), { isSubtotal: true }),
    line("opening-retained", "الأرباح المحتجزة في أول الفترة", "Opening Retained Earnings", openingRetained, retainedAccount ? [retainedAccount.code] : [], { noteAr: "يشمل الأرباح غير المقفلة من الفترات السابقة." }),
    line("period-income", "صافي ربح / (خسارة) الفترة", "Period Net Income / (Loss)", income.netIncomeMinor, []),
    line("ending-equity", "إجمالي حقوق الملكية في نهاية الفترة", "Total Equity at Period End", endingEquity, [...capitalAccounts.map((a) => a.code), ...(retainedAccount ? [retainedAccount.code] : [])], { isTotal: true }),
  ];

  return {
    periodKey: range.periodKey,
    openingCapitalMinor: openingCapital,
    capitalAdditionsMinor: capitalAdditions,
    endingCapitalMinor: endingCapital,
    openingRetainedEarningsMinor: openingRetained,
    periodNetIncomeMinor: income.netIncomeMinor,
    endingEquityMinor: endingEquity,
    lines,
  };
}

export function computeBalanceSheet(
  periodEndISO: string,
  accounts: Account[],
  entries: JournalEntry[],
): BalanceSheetReport {
  const posted = entries.filter(
    (entry) => entry.status === "posted" && entry.dateISO <= periodEndISO,
  );

  const mapping = new Map<string, StatementGroup>();
  for (const account of accounts) {
    mapping.set(account.code, resolveMapping(account, accounts));
  }

  const normalSide = (account: Account): number => {
    let raw = 0;
    for (const entry of posted) {
      for (const line of entry.lines) {
        if (line.accountCode !== account.code) continue;
        raw += line.debitMinor - line.creditMinor;
      }
    }
    return normalBalance(account, raw);
  };

  const currentAssetAccounts = accounts.filter(
    (account) => mapping.get(account.code) === "balance_sheet_current",
  );
  const nonCurrentAssetAccounts = accounts.filter(
    (account) =>
      mapping.get(account.code) === "balance_sheet_non_current" &&
      account.code !== "1060",
  );
  const accumulatedDepreciation = accounts.find(
    (account) => account.code === "1060",
  );
  // 2030 / 2031 are shown once, as the NET tax position below (not also one by one).
  const liabilityAccounts = accounts.filter(
    (account) =>
      mapping.get(account.code) === "balance_sheet_liability" &&
      account.code !== "2030" &&
      account.code !== "2031",
  );
  const capitalAccounts = accounts.filter(
    (account) =>
      mapping.get(account.code) === "balance_sheet_equity" &&
      account.code !== "3020",
  );
  const retainedAccount = accounts.find((account) => account.code === "3020");

  let currentAssets = 0;
  for (const account of currentAssetAccounts) {
    currentAssets += normalSide(account);
  }
  let grossFixedAssets = 0;
  for (const account of nonCurrentAssetAccounts) {
    grossFixedAssets += normalSide(account);
  }
  // Accumulated depreciation as a positive credit balance (credit − debit), whatever
  // the account's configured normal side — it is always deducted from fixed assets.
  let accumulatedDepreciationAmount = 0;
  if (accumulatedDepreciation) {
    for (const entry of posted) {
      for (const line of entry.lines) {
        if (line.accountCode === accumulatedDepreciation.code) accumulatedDepreciationAmount += line.creditMinor - line.debitMinor;
      }
    }
  }
  const netFixedAssets = grossFixedAssets - accumulatedDepreciationAmount;

  const netTaxCreditMinusDebit =
    posted.reduce((total, entry) => {
      for (const line of entry.lines) {
        if (line.accountCode === "2030") total += line.creditMinor - line.debitMinor;
        if (line.accountCode === "2031") total += line.creditMinor - line.debitMinor;
      }
      return total;
    }, 0);

  const taxInCurrentAssets = netTaxCreditMinusDebit < 0;
  const netTaxInLiabilities =
    netTaxCreditMinusDebit >= 0 ? netTaxCreditMinusDebit : 0;
  if (taxInCurrentAssets) {
    currentAssets += -netTaxCreditMinusDebit;
  }

  const totalAssets = currentAssets + netFixedAssets;

  let totalLiabilities = 0;
  for (const account of liabilityAccounts) {
    totalLiabilities += normalSide(account);
  }
  totalLiabilities += netTaxInLiabilities;

  const capital = capitalAccounts.reduce(
    (total, account) => total + normalSide(account),
    0,
  );
  const retainedEarnings = retainedAccount ? normalSide(retainedAccount) : 0;

  let unclosedNetIncome = 0;
  for (const entry of posted) {
    for (const line of entry.lines) {
      const account = accounts.find((item) => item.code === line.accountCode);
      if (!account) continue;
      if (account.category === 4 || account.category === 5) {
        unclosedNetIncome += line.creditMinor - line.debitMinor;
      }
    }
  }

  const totalEquity = capital + retainedEarnings + unclosedNetIncome;
  const totalLiabilitiesAndEquity = totalLiabilities + totalEquity;
  const balanceSheetDiff = totalAssets - totalLiabilitiesAndEquity;

  const lines: StatementLineItem[] = [
    line("current-assets", "إجمالي الأصول المتداولة", "Total Current Assets", currentAssets, currentAssetAccounts.map((a) => a.code), { isSubtotal: true }),
    line("net-fixed-assets", "صافي الأصول الثابتة", "Net Fixed Assets", netFixedAssets, [nonCurrentAssetAccounts.map((a) => a.code), ...(accumulatedDepreciation ? [accumulatedDepreciation.code] : [])].flat(), { isSubtotal: true }),
    line("total-assets", "إجمالي الأصول", "Total Assets", totalAssets, accounts.filter((a) => mapping.get(a.code)?.startsWith("balance_sheet")).map((a) => a.code), { isTotal: true }),
    line("total-liabilities", "إجمالي الخصوم", "Total Liabilities", totalLiabilities, [...liabilityAccounts.map((a) => a.code), ...(netTaxInLiabilities > 0 ? ["2030", "2031"] : [])], { isTotal: true }),
    line("capital", "رأس المال", "Capital", capital, capitalAccounts.map((a) => a.code)),
    line("retained-earnings", "الأرباح المحتجزة", "Retained Earnings", retainedEarnings, retainedAccount ? [retainedAccount.code] : []),
    line("unclosed-income", "أرباح / (خسائر) الفترة غير المقفلة", "Unclosed Net Income / (Loss)", unclosedNetIncome, accounts.filter((a) => a.category === 4 || a.category === 5).map((a) => a.code)),
    line("total-equity", "إجمالي حقوق الملكية", "Total Equity", totalEquity, [...capitalAccounts.map((a) => a.code), ...(retainedAccount ? [retainedAccount.code] : [])], { isTotal: true }),
    line("total-l-e", "إجمالي الخصوم وحقوق الملكية", "Total Liabilities & Equity", totalLiabilitiesAndEquity, accounts.filter((a) => mapping.get(a.code)?.startsWith("balance_sheet")).map((a) => a.code), { isTotal: true }),
  ];

  return {
    asOfISO: periodEndISO,
    currentAssetsMinor: currentAssets,
    netFixedAssetsMinor: netFixedAssets,
    totalAssetsMinor: totalAssets,
    totalLiabilitiesMinor: totalLiabilities,
    capitalMinor: capital,
    retainedEarningsMinor: retainedEarnings,
    unclosedNetIncomeMinor: unclosedNetIncome,
    totalEquityMinor: totalEquity,
    totalLiabilitiesAndEquityMinor: totalLiabilitiesAndEquity,
    balanceSheetDiffMinor: balanceSheetDiff,
    isBalanced: balanceSheetDiff === 0,
    netTaxMinor: netTaxCreditMinusDebit,
    taxInCurrentAssets,
    lines,
  };
}

export function computeCashFlowStatement(
  periodKey: string,
  accounts: Account[],
  entries: JournalEntry[],
  balanceSheet: BalanceSheetReport,
): CashFlowReport {
  void balanceSheet;
  const range = resolvePeriodRange(periodKey, entries);
  const cashAccounts = accounts.filter(
    (account) =>
      CASH_CODES.has(account.code) ||
      account.parentCode === "1010" ||
      account.parentCode === "1020",
  );
  const cashCodes = new Set(cashAccounts.map((account) => account.code));

  const cashNet = (entry: JournalEntry): number => {
    let net = 0;
    for (const line of entry.lines) {
      if (cashCodes.has(line.accountCode)) {
        net += line.debitMinor - line.creditMinor;
      }
    }
    return net;
  };

  /* Opening cash = cash-account balances from posted entries dated strictly
     BEFORE the first day of the period. Entries dated on/after the first day
     are period movements (operating/investing/financing) — counting them here
     as well would double-count them and break the reconciliation. */
  let openingCash = 0;
  for (const entry of entries) {
    if (entry.status !== "posted") continue;
    if (entry.dateISO >= range.periodStartISO) continue;
    for (const entryLine of entry.lines) {
      if (cashCodes.has(entryLine.accountCode)) {
        openingCash += entryLine.debitMinor - entryLine.creditMinor;
      }
    }
  }

  let operating = 0;
  let investing = 0;
  let financing = 0;
  let internalTransfersSkipped = 0;
  let hasCompoundAllocations = false;

  const scoped = entries.filter(
    (entry) =>
      entry.status === "posted" &&
      entry.sourceModule !== "closing" &&
      entry.dateISO >= range.periodStartISO &&
      entry.dateISO <= range.periodEndISO,
  );

  for (const entry of scoped) {
    const netCash = cashNet(entry);
    if (netCash === 0) {
      if (
        entry.lines.some((line) => cashCodes.has(line.accountCode))
      ) {
        internalTransfersSkipped += 1;
      }
      continue;
    }

    // Any entry touching fixed assets (1050 / 1060 family) is investing in full:
    // disposal gains/losses inside it are non-cash.
    const touchesFixedAssets = entry.lines.some((line) => {
      if (cashCodes.has(line.accountCode)) return false;
      const account = accounts.find((item) => item.code === line.accountCode);
      return Boolean(account && (["1050", "1060"].includes(account.code) || account.parentCode === "1050"));
    });
    if (touchesFixedAssets) {
      investing += netCash;
      continue;
    }
    const categories = new Set<"operating" | "investing" | "financing">();
    for (const line of entry.lines) {
      if (cashCodes.has(line.accountCode)) continue;
      const account = accounts.find((item) => item.code === line.accountCode);
      if (!account) continue;
      if (account.code === "1050" || account.parentCode === "1050") {
        categories.add("investing");
      } else if (
        account.code === "3010" ||
        account.code === "3020" ||
        account.parentCode === "3010"
      ) {
        categories.add("financing");
      } else {
        categories.add("operating");
      }
    }

    if (categories.size > 1) {
      hasCompoundAllocations = true;
      const weights = Array.from(categories).map((category) => {
        let weight = 0;
        for (const line of entry.lines) {
          if (cashCodes.has(line.accountCode)) continue;
          const account = accounts.find((item) => item.code === line.accountCode);
          if (!account) continue;
          const lineCategory =
            account.code === "1050" || account.parentCode === "1050"
              ? "investing"
              : account.code === "3010" || account.code === "3020" || account.parentCode === "3010"
                ? "financing"
                : "operating";
          if (lineCategory === category) weight += Math.abs(line.debitMinor - line.creditMinor);
        }
        return { category, weight };
      });
      const totalWeight = weights.reduce((sum, item) => sum + item.weight, 0);
      if (totalWeight > 0) {
        const allocations = weights.map((item) => ({
          category: item.category,
          amount: Math.round((netCash * item.weight) / totalWeight),
        }));
        const allocatedSum = allocations.reduce((sum, item) => sum + item.amount, 0);
        allocations[allocations.length - 1].amount += netCash - allocatedSum;
        for (const allocation of allocations) {
          if (allocation.category === "operating") operating += allocation.amount;
          if (allocation.category === "investing") investing += allocation.amount;
          if (allocation.category === "financing") financing += allocation.amount;
        }
      }
    } else {
      const category = Array.from(categories)[0] ?? "operating";
      if (category === "operating") operating += netCash;
      if (category === "investing") investing += netCash;
      if (category === "financing") financing += netCash;
    }
  }

  const endingCash = openingCash + operating + investing + financing;
  const balanceSheetEndingCash = cashAccounts.reduce(
    (total, account) => total + netBalance(account, entries, undefined, range.periodEndISO),
    0,
  );
  const cashFlowReconcileDiff =
    endingCash - balanceSheetEndingCash;

  const lines: StatementLineItem[] = [
    line("opening-cash", "الكاش في أول الفترة", "Opening Cash", openingCash, cashAccounts.map((a) => a.code)),
    line("operating", "التدفقات التشغيلية", "Operating Activities", operating, []),
    line("investing", "التدفقات الاستثمارية", "Investing Activities", investing, []),
    line("financing", "التدفقات التمويلية", "Financing Activities", financing, []),
    line("ending-cash", "الكاش في نهاية الفترة", "Ending Cash", endingCash, cashAccounts.map((a) => a.code), { isTotal: true }),
    line("reconcile-diff", "فرق المطابقة مع المركز المالي", "Reconciliation Difference", cashFlowReconcileDiff, cashAccounts.map((a) => a.code), { isTotal: true }),
  ];

  return {
    periodKey: range.periodKey,
    openingCashMinor: openingCash,
    operatingMinor: operating,
    investingMinor: investing,
    financingMinor: financing,
    endingCashMinor: endingCash,
    balanceSheetEndingCashMinor: balanceSheetEndingCash,
    cashFlowReconcileDiffMinor: cashFlowReconcileDiff,
    internalTransfersSkipped,
    hasCompoundAllocations,
    lines,
  };
}

function ratioBasisPoints(
  numerator: number,
  denominator: number,
): number | null {
  if (denominator === 0) return null;
  const scaled =
    (BigInt(numerator) * 10000n) / BigInt(denominator);
  const value = Number(scaled);
  return Number.isSafeInteger(value) ? value : null;
}

function formatPercentBasisPoints(bp: number): string {
  const sign = bp < 0 ? "-" : "";
  const absolute = Math.abs(bp);
  const whole = Math.floor(absolute / 100);
  const fraction = absolute % 100;
  return `${sign}${whole}.${String(fraction).padStart(2, "0")}%`;
}

function formatMultiple(scaledTenThousandths: number): string {
  const roundedHundredths = Math.round(scaledTenThousandths / 100);
  const whole = Math.floor(roundedHundredths / 100);
  const fraction = roundedHundredths % 100;
  return `${whole}.${String(fraction).padStart(2, "0")}x`;
}

const RATIO_TONE: Record<
  string,
  { colleague: string; calm_lecturer: string; direct_pro: string }
> = {
  grossMargin: {
    colleague: "ده هامش الربح الإجمالي: كم بيقعد في جيبك بعد تكلفة البضاعة.",
    calm_lecturer: "هامش مجمل الربح يقيس الكفاءة بعد استبعاد تكلفة البضاعة المباعة.",
    direct_pro: "Gross margin = gross profit / net sales. Higher is generally better.",
  },
  netMargin: {
    colleague: "ده صافي الربح بعد كل المصروفات، أظبط مقياس للشركة.",
    calm_lecturer: "هامش صافي الربح يعكس ربحية الشركة بعد جميع المصروفات التشغيلية.",
    direct_pro: "Net margin = net income / net sales. Compare across periods.",
  },
  workingCapital: {
    colleague: "دي السيولة القصيرة: الفرق بين الفلوس والأصول السائلة والخصوم قصيرة الأجل.",
    calm_lecturer: "رأس المال العامل يقيس القدرة على تغطية الخصوم المتداولة بالأصول المتداولة.",
    direct_pro: "Working capital = current assets − current liabilities.",
  },
  currentRatio: {
    colleague: "نسبة التداول بتقولك: لو بيعنا كل حاجة متداولة، هل نقدر نغطي ديوننا القصيرة؟",
    calm_lecturer: "نسبة التداول تقارن الأصول المتداولة بالخصوم المتداولة. قيمة أعلى من 1 عادةً مريحة.",
    direct_pro: "Current ratio = current assets / current liabilities.",
  },
  debtToEquity: {
    colleague: "دي نسبة الديون لملايين المالك: كل جنيه ديون مقابل كام جنيه حقوق ملكية.",
    calm_lecturer: "نسبة المديونية تعكس الاعتماد على التمويل الخارجي مقابل حقوق الملكية.",
    direct_pro: "Debt-to-equity = total liabilities / total equity (x and %).",
  },
  opexToSales: {
    colleague: "كم بيأكل المصروف التشغيلي من المبيعات؟ لو النسبة عالية، نحتاج مراجعة المصروفات.",
    calm_lecturer: "نسبة المصروفات التشغيلية إلى المبيعات تقيس كفاءة التحكم في التكاليف.",
    direct_pro: "OpEx to sales = operating expenses / net sales.",
  },
};

export function computeFinancialRatios(
  income: IncomeStatementReport,
  balanceSheet: BalanceSheetReport,
  tone: "colleague" | "calm_lecturer" | "direct_pro",
): FinancialRatioItem[] {
  const currentLiabilities =
    balanceSheet.totalLiabilitiesMinor;
  const workingCapital =
    balanceSheet.currentAssetsMinor - currentLiabilities;

  const grossBp = ratioBasisPoints(income.grossProfitMinor, income.netSalesMinor);
  const netBp = ratioBasisPoints(income.netIncomeMinor, income.netSalesMinor);
  const currentScaled = ratioBasisPoints(
    balanceSheet.currentAssetsMinor,
    currentLiabilities,
  );
  const debtEquityScaled = ratioBasisPoints(
    balanceSheet.totalLiabilitiesMinor,
    balanceSheet.totalEquityMinor,
  );
  const debtEquityBp = ratioBasisPoints(
    balanceSheet.totalLiabilitiesMinor,
    balanceSheet.totalEquityMinor,
  );
  const opexBp = ratioBasisPoints(
    income.operatingExpensesMinor,
    income.netSalesMinor,
  );

  const unavailable = (id: string, labelAr: string, labelEn: string, formulaAr: string, formulaEn: string): FinancialRatioItem => ({
    id,
    labelAr,
    labelEn,
    valueDisplay: "غير متاح (المقام صفر)",
    available: false,
    formulaAr,
    formulaEn,
    interpretation: RATIO_TONE[id] ?? RATIO_TONE.grossMargin,
  });

  const items: FinancialRatioItem[] = [];

  if (grossBp === null) {
    items.push(unavailable("grossMargin", "هامش مجمل الربح", "Gross Profit Margin", "مجمل الربح ÷ صافي المبيعات", "Gross profit / net sales"));
  } else {
    items.push({
      id: "grossMargin",
      labelAr: "هامش مجمل الربح",
      labelEn: "Gross Profit Margin",
      valueDisplay: formatPercentBasisPoints(grossBp),
      available: true,
      formulaAr: "مجمل الربح ÷ صافي المبيعات",
      formulaEn: "Gross profit / net sales",
      interpretation: RATIO_TONE.grossMargin,
    });
  }

  if (netBp === null) {
    items.push(unavailable("netMargin", "هامش صافي الربح", "Net Profit Margin", "صافي الربح ÷ صافي المبيعات", "Net income / net sales"));
  } else {
    items.push({
      id: "netMargin",
      labelAr: "هامش صافي الربح",
      labelEn: "Net Profit Margin",
      valueDisplay: formatPercentBasisPoints(netBp),
      available: true,
      formulaAr: "صافي الربح ÷ صافي المبيعات",
      formulaEn: "Net income / net sales",
      interpretation: RATIO_TONE.netMargin,
    });
  }

  items.push({
    id: "workingCapital",
    labelAr: "رأس المال العامل",
    labelEn: "Working Capital",
    valueDisplay: `${formatMoneyMinor(workingCapital)} EGP`,
    available: true,
    formulaAr: "الأصول المتداولة − الخصوم المتداولة",
    formulaEn: "Current assets − current liabilities",
    interpretation: RATIO_TONE.workingCapital,
  });

  if (currentScaled === null) {
    items.push(unavailable("currentRatio", "نسبة التداول", "Current Ratio", "الأصول المتداولة ÷ الخصوم المتداولة", "Current assets / current liabilities"));
  } else {
    items.push({
      id: "currentRatio",
      labelAr: "نسبة التداول",
      labelEn: "Current Ratio",
      valueDisplay: formatMultiple(currentScaled),
      available: true,
      formulaAr: "الأصول المتداولة ÷ الخصوم المتداولة",
      formulaEn: "Current assets / current liabilities",
      interpretation: RATIO_TONE.currentRatio,
    });
  }

  if (debtEquityScaled === null || debtEquityBp === null) {
    items.push(unavailable("debtToEquity", "نسبة المديونية لحقوق الملكية", "Debt-to-Equity", "إجمالي الخصوم ÷ حقوق الملكية", "Total liabilities / total equity"));
  } else {
    items.push({
      id: "debtToEquity",
      labelAr: "نسبة المديونية لحقوق الملكية",
      labelEn: "Debt-to-Equity",
      valueDisplay: `${formatMultiple(debtEquityScaled)} (${formatPercentBasisPoints(debtEquityBp)})`,
      available: true,
      formulaAr: "إجمالي الخصوم ÷ حقوق الملكية",
      formulaEn: "Total liabilities / total equity",
      interpretation: RATIO_TONE.debtToEquity,
    });
  }

  if (opexBp === null) {
    items.push(unavailable("opexToSales", "المصروفات التشغيلية للمبيعات", "OpEx to Sales", "المصروفات التشغيلية ÷ صافي المبيعات", "Operating expenses / net sales"));
  } else {
    items.push({
      id: "opexToSales",
      labelAr: "المصروفات التشغيلية للمبيعات",
      labelEn: "OpEx to Sales",
      valueDisplay: formatPercentBasisPoints(opexBp),
      available: true,
      formulaAr: "المصروفات التشغيلية ÷ صافي المبيعات",
      formulaEn: "Operating expenses / net sales",
      interpretation: RATIO_TONE.opexToSales,
    });
  }

  void tone;
  return items;
}

export function previewPeriodClose(
  periodKey: string,
  accounts: Account[],
  entries: JournalEntry[],
  closedPeriods: string[],
): ClosingPreviewResult {
  const range = resolvePeriodRange(periodKey, entries);
  const isClosed = closedPeriods.includes(periodKey);
  const blockers: string[] = [];

  if (isClosed) {
    blockers.push("الفترة مقفلة بالفعل 🔒");
  }

  const tb = computeTrialBalanceForClose(accounts, entries, range.periodEndISO);
  if (!tb.isBalanced) {
    blockers.push("ميزان المراجعة غير متوازن قبل الإقفال.");
  }

  const draftCount = entries.filter(
    (entry) =>
      entry.status === "draft" &&
      entry.dateISO.startsWith(periodKey),
  ).length;
  if (draftCount > 0) {
    blockers.push(`توجد ${draftCount} مسودة غير مراجعة في الفترة.`);
  }

  const closingEntry = buildClosingEntryPreview(
    periodKey,
    accounts,
    entries,
    range.periodEndISO,
  );

  const totalDebit = closingEntry?.totalDebitMinor ?? 0;
  const totalCredit = closingEntry?.totalCreditMinor ?? 0;
  const diff = totalDebit - totalCredit;

  return {
    periodKey,
    isClosed,
    canClose: !isClosed && tb.isBalanced && draftCount === 0,
    blockers,
    closingEntry,
    closingEntryNumber: `CL-${periodKey}`,
    netIncomeMinor: closingEntry ? incomeFromClosingEntry(closingEntry) : 0,
    totalDebitMinor: totalDebit,
    totalCreditMinor: totalCredit,
    diffMinor: diff,
    isBalanced: diff === 0,
    draftCount,
  };
}

function computeTrialBalanceForClose(
  accounts: Account[],
  entries: JournalEntry[],
  asOfDateISO: string,
): { isBalanced: boolean } {
  let totalDebit = 0;
  let totalCredit = 0;
  const posted = entries.filter(
    (entry) => entry.status === "posted" && entry.dateISO <= asOfDateISO,
  );
  for (const account of accounts) {
    let net = 0;
    for (const entry of posted) {
      for (const line of entry.lines) {
        if (line.accountCode !== account.code) continue;
        net += line.debitMinor - line.creditMinor;
      }
    }
    if (net > 0) totalDebit += net;
    if (net < 0) totalCredit += -net;
  }
  return { isBalanced: totalDebit === totalCredit };
}

function buildClosingEntryPreview(
  periodKey: string,
  accounts: Account[],
  entries: JournalEntry[],
  periodEndISO: string,
): JournalEntry | null {
  const posted = entries.filter(
    (entry) => entry.status === "posted" && entry.dateISO <= periodEndISO,
  );
  const lines: { accountCode: string; nameAr: string; debitMinor: number; creditMinor: number }[] = [];
  let netIncome = 0;

  for (const account of accounts) {
    if (account.category !== 4 && account.category !== 5) continue;
    let net = 0;
    for (const entry of posted) {
      for (const line of entry.lines) {
        if (line.accountCode !== account.code) continue;
        net += line.creditMinor - line.debitMinor;
      }
    }
    if (net === 0) continue;
    netIncome += net;
    if (net > 0) {
      lines.push({ accountCode: account.code, nameAr: account.nameAr, debitMinor: net, creditMinor: 0 });
    } else {
      lines.push({ accountCode: account.code, nameAr: account.nameAr, debitMinor: 0, creditMinor: -net });
    }
  }

  if (lines.length === 0) return null;

  if (netIncome > 0) {
    lines.push({ accountCode: "3020", nameAr: "الأرباح المحتجزة", debitMinor: 0, creditMinor: netIncome });
  } else if (netIncome < 0) {
    lines.push({ accountCode: "3020", nameAr: "الأرباح المحتجزة", debitMinor: -netIncome, creditMinor: 0 });
  }

  let totalDebit = 0;
  let totalCredit = 0;
  for (const line of lines) {
    totalDebit += line.debitMinor;
    totalCredit += line.creditMinor;
  }

  if (totalDebit !== totalCredit) return null;

  return {
    id: `CL-${periodKey}`,
    entryNumber: `CL-${periodKey}`,
    dateISO: periodEndISO,
    description: `قيد إقفال الفترة ${periodKey} — تحويل الإيرادات والمصروفات إلى الأرباح المحتجزة`,
    status: "posted",
    lines: lines.map((line, index) => ({
      id: `CL-${periodKey}-L${index + 1}`,
      accountCode: line.accountCode,
      debitMinor: line.debitMinor,
      creditMinor: line.creditMinor,
      lineMemo: line.nameAr,
    })),
    idempotencyKey: `CL-${periodKey}`,
    totalDebitMinor: totalDebit,
    totalCreditMinor: totalCredit,
    taxEnabledSnapshot: false,
    taxRateSnapshot: 0,
    taxTreatmentSnapshot: "none",
    periodKey,
    createdAt: `${periodEndISO}T00:00:00.000Z`,
    updatedAt: `${periodEndISO}T00:00:00.000Z`,
    postedAt: `${periodEndISO}T00:00:00.000Z`,
    sourceModule: "closing",
  };
}

function incomeFromClosingEntry(entry: JournalEntry): number {
  let credit = 0;
  let debit = 0;
  for (const line of entry.lines) {
    if (line.accountCode === "3020") {
      credit += line.creditMinor;
      debit += line.debitMinor;
    }
  }
  return credit - debit;
}

export function buildClosingEntry(
  periodKey: string,
  accounts: Account[],
  entries: JournalEntry[],
  nextSeq: number,
  nowISO: string,
): JournalEntry | null {
  void nextSeq;
  const range = resolvePeriodRange(periodKey, entries);
  const entry = buildClosingEntryPreview(periodKey, accounts, entries, range.periodEndISO);
  if (!entry) return null;
  return {
    ...entry,
    entryNumber: `CL-${periodKey}`,
    createdAt: nowISO,
    updatedAt: nowISO,
    postedAt: nowISO,
  };
}

export interface PeriodReopenResult {
  ok: boolean;
  error?: string;
  reversalEntry?: JournalEntry;
  updatedClosingEntry?: JournalEntry;
  updatedClosedPeriods?: string[];
}

export function validatePeriodReopen(
  periodKey: string,
  closedPeriods: string[],
  entries: JournalEntry[],
  reason: string,
  role: "OWNER" | "ADMIN" | "REVIEWER" | "INSTRUCTOR" | "STUDENT",
): PeriodReopenResult {
  if (role !== "OWNER" && role !== "ADMIN") {
    return { ok: false, error: "إعادة فتح الفترة متاحة لدور OWNER أو ADMIN فقط." };
  }
  if (!closedPeriods.includes(periodKey)) {
    return { ok: false, error: "الفترة غير مقفلة بالفعل." };
  }
  if (reason.trim().length < 5) {
    return { ok: false, error: "اكتب سببًا واضحًا لإعادة الفتح (5 أحرف على الأقل)." };
  }
  const closingEntry = entries.find(
    (entry) =>
      entry.sourceModule === "closing" &&
      entry.periodKey === periodKey,
  );
  if (!closingEntry) {
    return { ok: false, error: "لا يوجد قيد إقفال لهذه الفترة." };
  }
  if (closingEntry.reversedByEntryId) {
    return { ok: false, error: "تم عكس قيد الإقفال بالفعل." };
  }

  const reversal = closingEntry;
  return {
    ok: true,
    reversalEntry: reversal,
    updatedClosingEntry: { ...reversal },
    updatedClosedPeriods: closedPeriods.filter((period) => period !== periodKey),
  };
}

export type { ClosingPreviewResult };
