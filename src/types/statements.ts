/* ==========================================================================
   ZeroSum — Financial Statements Types (Phase 4)
   ========================================================================== */

import type { JournalEntry } from "./accounting";
import type { ToneCopy } from "./lesson";
import type { TaxTreatment } from "./domain";

export interface StatementLineItem {
  id: string;
  labelAr: string;
  labelEn: string;
  amountMinor: number;
  accountCodes: string[];
  isContra?: boolean;
  isSubtotal?: boolean;
  isTotal?: boolean;
  isNegative?: boolean;
  noteAr?: string;
}

export interface IncomeStatementReport {
  periodKey: string;
  periodStartISO: string;
  periodEndISO: string;
  grossSalesMinor: number;
  contraRevenueMinor: number;
  netSalesMinor: number;
  cogsMinor: number;
  purchaseDiscountsMinor: number;
  netCogsMinor: number;
  grossProfitMinor: number;
  operatingExpensesMinor: number;
  /** Non-operating gains / (losses), e.g. 4060 disposal gains/losses. */
  otherGainsMinor?: number;
  netIncomeMinor: number;
  lines: StatementLineItem[];
}

export interface EquityStatementReport {
  periodKey: string;
  openingCapitalMinor: number;
  capitalAdditionsMinor: number;
  endingCapitalMinor: number;
  openingRetainedEarningsMinor: number;
  periodNetIncomeMinor: number;
  endingEquityMinor: number;
  lines: StatementLineItem[];
}

export interface BalanceSheetReport {
  asOfISO: string;
  currentAssetsMinor: number;
  netFixedAssetsMinor: number;
  totalAssetsMinor: number;
  totalLiabilitiesMinor: number;
  capitalMinor: number;
  retainedEarningsMinor: number;
  unclosedNetIncomeMinor: number;
  totalEquityMinor: number;
  totalLiabilitiesAndEquityMinor: number;
  balanceSheetDiffMinor: number;
  isBalanced: boolean;
  netTaxMinor: number;
  taxInCurrentAssets: boolean;
  lines: StatementLineItem[];
}

export interface CashFlowReport {
  periodKey: string;
  openingCashMinor: number;
  operatingMinor: number;
  investingMinor: number;
  financingMinor: number;
  endingCashMinor: number;
  balanceSheetEndingCashMinor: number;
  cashFlowReconcileDiffMinor: number;
  internalTransfersSkipped: number;
  hasCompoundAllocations: boolean;
  lines: StatementLineItem[];
}

export interface FinancialRatioItem {
  id: string;
  labelAr: string;
  labelEn: string;
  valueDisplay: string;
  available: boolean;
  formulaAr: string;
  formulaEn: string;
  interpretation: ToneCopy;
}

export interface ClosingPreviewResult {
  periodKey: string;
  isClosed: boolean;
  canClose: boolean;
  blockers: string[];
  closingEntry: JournalEntry | null;
  closingEntryNumber: string;
  netIncomeMinor: number;
  totalDebitMinor: number;
  totalCreditMinor: number;
  diffMinor: number;
  isBalanced: boolean;
  draftCount: number;
}

export interface FullFinancialPackage {
  income: IncomeStatementReport;
  equity: EquityStatementReport;
  balanceSheet: BalanceSheetReport;
  cashFlow: CashFlowReport;
  ratios: FinancialRatioItem[];
  taxTreatmentSnapshot: TaxTreatment | "none";
}
