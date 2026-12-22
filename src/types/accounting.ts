/* ==========================================================================
   EMG Accounting Academy — Deterministic Accounting Engine Types (Phase 2A)
   All monetary values are integer minor units (piastres). No floats.
   ========================================================================== */

import type { Account, AccountCategory, NormalBalance, TaxTreatment } from "./domain";

export type EntryStatus = "draft" | "posted";

export type EntrySourceModule = "manual" | "simulator" | "closing" | "adjustment";

export type PartyType = "customer" | "supplier" | "employee";

export interface JournalLine {
  id: string;
  accountCode: string;
  debitMinor: number;
  creditMinor: number;
  lineMemo: string;
  partyType?: PartyType;
  partyName?: string;
}

export interface JournalEntry {
  id: string;
  entryNumber: string;
  dateISO: string;
  description: string;
  referenceDoc?: string;
  status: EntryStatus;
  lines: JournalLine[];
  idempotencyKey: string;
  totalDebitMinor: number;
  totalCreditMinor: number;
  taxEnabledSnapshot: boolean;
  taxRateSnapshot: number;
  taxTreatmentSnapshot: TaxTreatment | "none";
  periodKey: string;
  createdAt: string;
  updatedAt: string;
  postedAt?: string;
  reversesEntryId?: string;
  reversedByEntryId?: string;
  sourceModule: EntrySourceModule;
  attachmentsMeta?: string[];
}

export interface ValidationIssue {
  field: string;
  messageAr: string;
  messageEn: string;
  code: string;
}

export interface JournalValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
  totalDebitMinor: number;
  totalCreditMinor: number;
  differenceMinor: number;
  periodKey: string;
}

export interface AccountBalanceResult {
  accountCode: string;
  debitTotalMinor: number;
  creditTotalMinor: number;
  netDebitMinor: number;
  netCreditMinor: number;
  /** Positive = debit balance, negative = credit balance. */
  signedBalanceMinor: number;
  /** Positive = balance on the account's normal side; negative = abnormal side. */
  normalSideBalanceMinor: number;
}

export interface LedgerRow {
  entryId: string;
  entryNumber: string;
  dateISO: string;
  description: string;
  referenceDoc?: string;
  debitMinor: number;
  creditMinor: number;
  lineMemo: string;
  partyType?: PartyType;
  partyName?: string;
  runningBalanceMinor: number;
  side: "debit" | "credit" | "zero";
  taxEnabledSnapshot: boolean;
  taxRateSnapshot: number;
}

export interface TrialBalanceRow {
  accountCode: string;
  accountNameAr: string;
  accountNameEn: string;
  category: AccountCategory;
  normalBalance: NormalBalance;
  isContra: boolean;
  /** Net debit-side balance (0 when the account has a credit balance). */
  debitMinor: number;
  /** Net credit-side balance (0 when the account has a debit balance). */
  creditMinor: number;
  signedBalanceMinor: number;
  normalSideBalanceMinor: number;
}

export interface TrialBalanceReport {
  rows: TrialBalanceRow[];
  totalDebitMinor: number;
  totalCreditMinor: number;
  differenceMinor: number;
  isBalanced: boolean;
  asOfDateISO?: string;
}

export interface SubsidiaryLedgerReport {
  partyType: PartyType;
  partyName: string;
  rows: LedgerRow[];
  totalDebitMinor: number;
  totalCreditMinor: number;
  signedBalanceMinor: number;
  isBalanced: boolean;
}

/* --------------------------------------------------------------------------
   Phase 2B report types
   -------------------------------------------------------------------------- */

export type BalanceSide = "debit" | "credit" | "zero";

export interface GeneralLedgerMovement extends LedgerRow {
  lineIndex: number;
  /** Balance on the account's normal side after this movement. */
  runningNormalMinor: number;
  /** Actual side of the running balance (normal or abnormal). */
  runningSide: BalanceSide;
  reversesEntryId?: string;
  reversedByEntryId?: string;
}

export interface GeneralLedgerReport {
  accountCode: string;
  accountNameAr: string;
  accountNameEn: string;
  account: Account;
  /** Opening balance on the account's normal side. */
  openingNormalMinor: number;
  /** Actual side of the opening balance. */
  openingSide: BalanceSide;
  movements: GeneralLedgerMovement[];
  periodDebitMinor: number;
  periodCreditMinor: number;
  /** Ending balance on the account's normal side. */
  endingNormalMinor: number;
  /** Actual side of the ending balance. */
  endingSide: BalanceSide;
  fromISO?: string;
  toISO?: string;
}

export interface TrialBalance4ColRow {
  accountCode: string;
  accountNameAr: string;
  accountNameEn: string;
  category: AccountCategory;
  normalBalance: NormalBalance;
  isContra: boolean;
  /** Gross totals (مجاميع) for the account. */
  periodTotalDebitMinor: number;
  periodTotalCreditMinor: number;
  /** Net ending balance columns (أرصدة). */
  endingDebitMinor: number;
  endingCreditMinor: number;
  /** Positive = on the normal side, negative = abnormal side. */
  normalSideBalanceMinor: number;
  endingSide: BalanceSide;
  isAbnormal: boolean;
}

export interface TrialBalance4ColReport {
  rows: TrialBalance4ColRow[];
  /** Sum of the Totals (مجاميع) debit/credit columns. */
  totalsDebitMinor: number;
  totalsCreditMinor: number;
  /** Sum of the Balances (أرصدة) debit/credit columns. */
  balancesDebitMinor: number;
  balancesCreditMinor: number;
  totalsDiffMinor: number;
  balancesDiffMinor: number;
  isFullyBalanced: boolean;
  activeAccountsCount: number;
  asOfDateISO?: string;
}

export interface PartySummary {
  partyType: PartyType;
  partyName: string;
  transactionsCount: number;
  totalDebitMinor: number;
  totalCreditMinor: number;
  /** Positive = on the party's control-account normal side. */
  endingNormalMinor: number;
  endingSide: BalanceSide;
}

export interface PartiesSummaryReport {
  partyType: PartyType;
  parties: PartySummary[];
  /** Sum of all tagged party ending balances (normal side). */
  taggedTotalMinor: number;
  controlAccountCode: "1030" | "2010" | null;
  /** General Ledger balance of the control account (normal side). */
  controlAccountBalanceMinor: number;
  /** Control account balance minus tagged party total. */
  controlAccountMismatchMinor: number;
  isReconciled: boolean;
  asOfDateISO?: string;
}
