/* ==========================================================================
   ZeroSum — Deterministic Integer Accounting Engine (Phase 2A)
   - Pure, side-effect free functions.
   - ALL monetary calculations use integer minor units (piastres).
   - No parseFloat, no float multiplication, no floating-point drift.
   - Posted entries are immutable in this engine: there is no edit/delete.
   - Tax snapshots are captured at posting time and never rewritten.
   ========================================================================== */

import type { Account, TaxConfig, TaxTreatment } from "../types/domain";
import type {
  AccountBalanceResult,
  BalanceSide,
  GeneralLedgerMovement,
  GeneralLedgerReport,
  JournalEntry,
  JournalLine,
  JournalValidationResult,
  LedgerRow,
  PartiesSummaryReport,
  PartySummary,
  PartyType,
  SubsidiaryLedgerReport,
  TrialBalance4ColReport,
  TrialBalance4ColRow,
  TrialBalanceReport,
  TrialBalanceRow,
  ValidationIssue,
} from "../types/accounting";
import { RESERVED_EXPANSION_ACCOUNTS } from "../config/emgConfig";
import { formatMoneyMinor, normalizeDigits } from "../utils/money";

/* --------------------------------------------------------------------------
   Exact integer helpers
   -------------------------------------------------------------------------- */

/**
 * Converts a percentage (string or clean number) to integer basis points.
 * - "14"   -> 1400
 * - "14.5" -> 1450
 * - "0"    -> 0
 * - "100"  -> 10000
 * Uses string splitting only. Returns null for invalid/out-of-range values.
 * More than 2 decimal places is rejected to keep the conversion exact.
 */
export function ratePercentToBasisPoints(ratePercent: number | string): number | null {
  if (typeof ratePercent === "number") {
    if (!Number.isFinite(ratePercent)) return null;
    ratePercent = String(ratePercent);
  }

  const normalized = normalizeDigits(ratePercent)
    .trim()
    .replace(/[\s,_]/g, "");
  if (!normalized) return null;

  const match = /^(\d{1,3})(?:\.(\d{1,2}))?$/.exec(normalized);
  if (!match) return null;

  const integerPart = Number(match[1]);
  if (integerPart > 100) return null;

  const fraction = match[2] ?? "";
  const basisPoints = integerPart * 100 + Number((fraction + "00").slice(0, 2));
  if (basisPoints < 0 || basisPoints > 10000) return null;
  return basisPoints;
}

/**
 * Exact integer half-up rounding of `amountMinor * basisPoints / 10000`.
 * BigInt is used internally so the product never loses precision.
 * Negative amounts are rounded symmetrically by absolute value.
 */
export function applyBasisPointsHalfUp(amountMinor: number, basisPoints: number): number {
  if (!Number.isSafeInteger(amountMinor) || !Number.isSafeInteger(basisPoints)) {
    throw new RangeError("applyBasisPointsHalfUp expects safe integers.");
  }
  if (basisPoints < 0) throw new RangeError("Basis points must be non-negative.");

  const negative = amountMinor < 0;
  const absolute = Math.abs(amountMinor);
  const product = BigInt(absolute) * BigInt(basisPoints);
  const rounded = (product + 5000n) / 10000n;
  const result = negative ? -Number(rounded) : Number(rounded);

  if (!Number.isSafeInteger(result)) {
    throw new RangeError("Result exceeds safe integer range.");
  }
  return result;
}

export interface TrainingTaxBreakdown {
  netMinor: number;
  taxMinor: number;
  grossMinor: number;
}

/**
 * Integer-only training VAT breakdown.
 * - exclusive: net = amount, tax = half-up(amount * bps / 10000), gross = net + tax
 * - inclusive: net = half-up(amount * 10000 / (10000 + bps)), tax = amount - net, gross = amount
 * The inclusive branch is constructed so `net + tax === gross` exactly, always.
 *
 * Integer self-tests (comments):
 *   0.10 EGP = 10 minor, 0.20 EGP = 20 minor, 10 + 20 = 30 minor = 0.30 EGP exactly.
 *   118.00 EGP = 11,800 minor at 14% inclusive:
 *     net = 10,351 minor, tax = 1,449 minor, gross = 11,800 minor; 10,351 + 1,449 = 11,800.
 */
export function calculateTrainingTaxBreakdown(
  amountMinor: number,
  ratePercent: number,
  mode: "exclusive" | "inclusive",
): TrainingTaxBreakdown {
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 0) {
    throw new RangeError("Amount must be a safe non-negative integer (piastres).");
  }
  const basisPoints = ratePercentToBasisPoints(ratePercent);
  if (basisPoints === null) {
    throw new RangeError("Rate must be a valid percentage between 0 and 100 with at most 2 decimals.");
  }

  if (mode === "exclusive") {
    const taxMinor = applyBasisPointsHalfUp(amountMinor, basisPoints);
    const grossMinor = addMinor(amountMinor, taxMinor);
    return { netMinor: amountMinor, taxMinor, grossMinor };
  }

  const denominator = 10000 + basisPoints;
  const numerator = BigInt(amountMinor) * 10000n;
  // floor((2 * numerator + denominator) / (2 * denominator)) = half-up division
  const netBig = (2n * numerator + BigInt(denominator)) / (2n * BigInt(denominator));
  const netMinor = Number(netBig);
  if (!Number.isSafeInteger(netMinor)) {
    throw new RangeError("Inclusive net exceeds safe integer range.");
  }
  const taxMinor = amountMinor - netMinor;
  const grossMinor = amountMinor;

  if (netMinor + taxMinor !== grossMinor) {
    throw new Error("Inclusive tax drift detected: net + tax must equal gross.");
  }
  return { netMinor, taxMinor, grossMinor };
}

/** Safe integer addition used by the derived reports. Throws on overflow. */
export function addMinor(a: number, b: number): number {
  const result = a + b;
  if (!Number.isSafeInteger(result)) {
    throw new RangeError("Monetary sum exceeds safe integer range.");
  }
  return result;
}

function safeAddMinor(a: number, b: number): number | null {
  const result = a + b;
  return Number.isSafeInteger(result) ? result : null;
}

function makeIssue(
  field: string,
  messageAr: string,
  messageEn: string,
  code: string,
): ValidationIssue {
  return { field, messageAr, messageEn, code };
}

function isValidDateISO(value: string): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

/* --------------------------------------------------------------------------
   Account eligibility
   -------------------------------------------------------------------------- */

export const RESERVED_TAX_NOTE_AR =
  "الأكواد الـ 5 المحجوزة الأخرى تُفعّل تلقائيًا داخل محاكي الشركة (المرحلة 5)";

/**
 * All active baseline accounts (19) + all active custom sub-accounts.
 * When the training tax switch is ON, reserved account 2031 is added so learners
 * can practise VAT purchase entries immediately. The other 5 reserved codes
 * stay out of the active list and activate only inside the Phase 5 simulator.
 */
export function getUsableAccountsForJournal(allAccounts: Account[], taxConfig: TaxConfig): Account[] {
  const map = new Map<string, Account>();
  for (const account of allAccounts) {
    if (!account.active) continue;
    map.set(account.code, account);
  }

  if (taxConfig.enabled) {
    const trainingVat = RESERVED_EXPANSION_ACCOUNTS.find((account) => account.code === "2031");
    if (trainingVat && !map.has("2031")) {
      map.set("2031", { ...trainingVat, active: true });
    }
  }

  return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
}

/* --------------------------------------------------------------------------
   Hard validation for posting
   -------------------------------------------------------------------------- */

export function validateJournalEntryForPost(
  entry: JournalEntry,
  existingEntries: JournalEntry[],
  allAccounts: Account[],
  taxConfig: TaxConfig,
  closedPeriods: string[],
): JournalValidationResult {
  const issues: ValidationIssue[] = [];
  const usableAccounts = getUsableAccountsForJournal(allAccounts, taxConfig);
  const usableMap = new Map(usableAccounts.map((account) => [account.code, account]));
  const periodKey = typeof entry.dateISO === "string" ? entry.dateISO.slice(0, 7) : "";
  const dateValid = isValidDateISO(entry.dateISO);

  if (!dateValid) {
    issues.push(
      makeIssue(
        "dateISO",
        "تاريخ القيد غير صالح. استخدم الصيغة YYYY-MM-DD.",
        "Invalid entry date. Use the YYYY-MM-DD format.",
        "INVALID_DATE",
      ),
    );
  } else if (closedPeriods.includes(periodKey)) {
    issues.push(
      makeIssue(
        "dateISO",
        "لا يمكن الترحيل في فترة مالية مغلقة.",
        "Cannot post in a closed financial period.",
        "CLOSED_PERIOD",
      ),
    );
  }

  if (entry.description.trim().length < 3) {
    issues.push(
      makeIssue(
        "description",
        "اكتب وصفًا للقيد لا يقل عن 3 أحرف.",
        "Write a description of at least 3 characters.",
        "DESCRIPTION_TOO_SHORT",
      ),
    );
  }

  if (entry.lines.length < 2) {
    issues.push(
      makeIssue(
        "lines",
        "يجب أن يحتوي القيد على سطرين على الأقل.",
        "A journal entry must contain at least two lines.",
        "MIN_TWO_LINES",
      ),
    );
  }

  let totalDebit = 0;
  let totalCredit = 0;

  for (let index = 0; index < entry.lines.length; index += 1) {
    const line = entry.lines[index];
    const account = usableMap.get(line.accountCode);

    if (!account || !account.active) {
      if (line.accountCode === "2031" && !taxConfig.enabled) {
        const original = entry.reversesEntryId
          ? existingEntries.find((candidate) => candidate.id === entry.reversesEntryId)
          : undefined;
        const historicalUse = Boolean(
          original?.lines.some((originalLine) => originalLine.accountCode === "2031"),
        );
        if (!historicalUse) {
          issues.push(
            makeIssue(
              `lines[${index}].accountCode`,
              "حساب ضريبة المدخلات 2031 غير متاح لأن الضريبة التدريبية مطفأة. فعّلها من تبويب ملفي أو عكس قيدًا تاريخيًا استخدم 2031.",
              "Account 2031 (Training Input VAT) is unavailable while the training tax switch is OFF. Enable it in My Profile, or reverse a historical entry that already used 2031.",
              "TAX_ACCOUNT_DISABLED",
            ),
          );
        }
      } else {
        issues.push(
          makeIssue(
            `lines[${index}].accountCode`,
            `الحساب ${line.accountCode || "(غير محدد)"} غير موجود أو غير نشط في دليل الحسابات المتاح.`,
            `Account ${line.accountCode || "(unset)"} does not exist or is inactive in the usable chart of accounts.`,
            "INVALID_ACCOUNT",
          ),
        );
      }
    }

    const debit = line.debitMinor;
    const credit = line.creditMinor;

    if (!Number.isSafeInteger(debit) || debit < 0) {
      issues.push(
        makeIssue(
          `lines[${index}].debitMinor`,
          "قيمة المدين يجب أن تكون عددًا صحيحًا غير سالب.",
          "Debit must be a safe non-negative integer (piastres).",
          "INVALID_DEBIT",
        ),
      );
    } else {
      const nextTotal = safeAddMinor(totalDebit, debit);
      if (nextTotal === null) {
        issues.push(
          makeIssue("totals", "مجموع المدين تجاوز الحد الآمن للأرقام.", "Debit total exceeds the safe integer range.", "OVERFLOW"),
        );
      } else {
        totalDebit = nextTotal;
      }
    }

    if (!Number.isSafeInteger(credit) || credit < 0) {
      issues.push(
        makeIssue(
          `lines[${index}].creditMinor`,
          "قيمة الدائن يجب أن تكون عددًا صحيحًا غير سالب.",
          "Credit must be a safe non-negative integer (piastres).",
          "INVALID_CREDIT",
        ),
      );
    } else {
      const nextTotal = safeAddMinor(totalCredit, credit);
      if (nextTotal === null) {
        issues.push(
          makeIssue("totals", "مجموع الدائن تجاوز الحد الآمن للأرقام.", "Credit total exceeds the safe integer range.", "OVERFLOW"),
        );
      } else {
        totalCredit = nextTotal;
      }
    }

    if (debit > 0 && credit > 0) {
      issues.push(
        makeIssue(
          `lines[${index}]`,
          "السطر الواحد لا يمكن أن يكون مدينًا ودائنًا في الوقت نفسه.",
          "A single line cannot be both debit and credit.",
          "BOTH_SIDES",
        ),
      );
    }

    if (debit === 0 && credit === 0) {
      issues.push(
        makeIssue(
          `lines[${index}]`,
          "السطر فارغ (صفر مدين وصفر دائن).",
          "Line is empty (zero debit and zero credit).",
          "EMPTY_LINE",
        ),
      );
    }
  }

  if (totalDebit === 0 && totalCredit === 0) {
    issues.push(
      makeIssue("totals", "لا توجد مبالغ في القيد.", "No amounts have been entered in the entry.", "ZERO_TOTAL"),
    );
  } else if (totalDebit !== totalCredit) {
    issues.push(
      makeIssue(
        "totals",
        `القيد غير متوازن. المدين ${formatMoneyMinor(totalDebit, { showCurrency: true })} والدائن ${formatMoneyMinor(totalCredit, { showCurrency: true })} — الفرق ${formatMoneyMinor(totalDebit - totalCredit, { showCurrency: true })}.`,
        `Entry is unbalanced. Debit ${formatMoneyMinor(totalDebit, { showCurrency: true })} vs credit ${formatMoneyMinor(totalCredit, { showCurrency: true })} — difference ${formatMoneyMinor(totalDebit - totalCredit, { showCurrency: true })}.`,
        "UNBALANCED",
      ),
    );
  }

  const duplicate = existingEntries.some(
    (candidate) => candidate.status === "posted" && candidate.idempotencyKey === entry.idempotencyKey,
  );
  if (duplicate) {
    issues.push(
      makeIssue(
        "idempotencyKey",
        "تم ترحيل هذا القيد مسبقًا — تم منع التكرار.",
        "This entry was already posted — duplicate prevented.",
        "DUPLICATE_IDEMPOTENCY",
      ),
    );
  }

  return {
    valid: issues.length === 0,
    issues,
    totalDebitMinor: totalDebit,
    totalCreditMinor: totalCredit,
    differenceMinor: totalDebit - totalCredit,
    periodKey,
  };
}

/* --------------------------------------------------------------------------
   Immutability, posting & reversing
   -------------------------------------------------------------------------- */

export function formatEntryNumber(seq: number): string {
  if (!Number.isSafeInteger(seq) || seq < 1) {
    throw new RangeError("Sequence must be a positive safe integer.");
  }
  return `JE-${String(seq).padStart(4, "0")}`;
}

export interface PostJournalEntryInput {
  draft: JournalEntry;
  existingEntries: JournalEntry[];
  allAccounts: Account[];
  taxConfig: TaxConfig;
  closedPeriods: string[];
  nextSeq: number;
  chosenTreatment?: TaxTreatment;
  applyTaxSnapshot?: boolean;
  nowISO: string;
}

export interface PostJournalEntryResult {
  ok: boolean;
  entry?: JournalEntry;
  validation?: JournalValidationResult;
}

/**
 * Pure posting function. Returns the posted entry; never mutates its input.
 * Posted entries are locked: this module exposes no edit or delete function.
 */
export function postJournalEntry(input: PostJournalEntryInput): PostJournalEntryResult {
  const validation = validateJournalEntryForPost(
    input.draft,
    input.existingEntries,
    input.allAccounts,
    input.taxConfig,
    input.closedPeriods,
  );

  if (!validation.valid) {
    return { ok: false, validation };
  }

  const captureTax = input.taxConfig.enabled && input.applyTaxSnapshot !== false;
  const posted: JournalEntry = {
    ...input.draft,
    entryNumber: formatEntryNumber(input.nextSeq),
    status: "posted",
    lines: input.draft.lines.map((line) => ({ ...line })),
    totalDebitMinor: validation.totalDebitMinor,
    totalCreditMinor: validation.totalCreditMinor,
    taxEnabledSnapshot: captureTax,
    taxRateSnapshot: captureTax ? input.taxConfig.defaultRatePercent : 0,
    taxTreatmentSnapshot: captureTax
      ? (input.chosenTreatment ?? input.taxConfig.defaultTreatment)
      : "none",
    periodKey: validation.periodKey,
    createdAt: input.draft.createdAt || input.nowISO,
    updatedAt: input.nowISO,
    postedAt: input.nowISO,
    sourceModule: input.draft.sourceModule,
  };

  return { ok: true, entry: posted };
}

export interface ReversingEntryResult {
  ok: boolean;
  reversingEntry?: JournalEntry;
  updatedOriginal?: JournalEntry;
  error?: string;
}

/**
 * Pure reversal builder. Copies the original tax snapshot verbatim, swaps
 * debit/credit on every line, links both entries, and keeps the original
 * immutable except for its single `reversedByEntryId` pointer.
 */
export function createReversingEntry(
  originalEntry: JournalEntry,
  allEntries: JournalEntry[],
  closedPeriods: string[],
  reversalDateISO: string,
  reason: string,
  nextSeq: number,
  newIdempotencyKey: string,
  nowISO: string,
): ReversingEntryResult {
  if (originalEntry.status !== "posted") {
    return { ok: false, error: "لا يمكن عكس مسودة؛ القيد الأصلي غير مرحّل." };
  }
  if (originalEntry.reversedByEntryId) {
    return { ok: false, error: "تم عكس هذا القيد بالفعل — لا يمكن عكسه مرتين." };
  }
  if (!isValidDateISO(reversalDateISO)) {
    return { ok: false, error: "تاريخ العكس غير صالح. استخدم الصيغة YYYY-MM-DD." };
  }
  const periodKey = reversalDateISO.slice(0, 7);
  if (closedPeriods.includes(periodKey)) {
    return { ok: false, error: "لا يمكن العكس في فترة مالية مغلقة." };
  }
  if (reason.trim().length < 3) {
    return { ok: false, error: "اكتب سببًا واضحًا للانعكاس (3 أحرف على الأقل)." };
  }
  if (allEntries.some((entry) => entry.idempotencyKey === newIdempotencyKey)) {
    return { ok: false, error: "مفتاح التكرار مستخدم بالفعل." };
  }

  const lines: JournalLine[] = originalEntry.lines.map((line) => ({
    ...line,
    debitMinor: line.creditMinor,
    creditMinor: line.debitMinor,
    lineMemo: line.lineMemo ? `${line.lineMemo} — عكس` : "عكس القيد",
  }));

  let totalDebit = 0;
  let totalCredit = 0;
  for (const line of lines) {
    totalDebit = addMinor(totalDebit, line.debitMinor);
    totalCredit = addMinor(totalCredit, line.creditMinor);
  }

  if (totalDebit !== totalCredit) {
    return { ok: false, error: "تعذر تكوين قيد عكسي متوازن." };
  }

  const reversingEntry: JournalEntry = {
    id: newIdempotencyKey,
    entryNumber: formatEntryNumber(nextSeq),
    dateISO: reversalDateISO,
    description: `عكس القيد ${originalEntry.entryNumber} — ${reason.trim()}`,
    referenceDoc: `REV-${originalEntry.entryNumber}`,
    status: "posted",
    lines,
    idempotencyKey: newIdempotencyKey,
    totalDebitMinor: totalDebit,
    totalCreditMinor: totalCredit,
    taxEnabledSnapshot: originalEntry.taxEnabledSnapshot,
    taxRateSnapshot: originalEntry.taxRateSnapshot,
    taxTreatmentSnapshot: originalEntry.taxTreatmentSnapshot,
    periodKey,
    createdAt: nowISO,
    updatedAt: nowISO,
    postedAt: nowISO,
    reversesEntryId: originalEntry.id,
    sourceModule: "adjustment",
  };

  // The original entry is immutable except for the single reversal link pointer.
  const updatedOriginal: JournalEntry = {
    ...originalEntry,
    reversedByEntryId: reversingEntry.id,
  };

  return { ok: true, reversingEntry, updatedOriginal };
}

/* --------------------------------------------------------------------------
   Pure derived calculations (posted entries only)
   -------------------------------------------------------------------------- */

export function computeAccountBalance(
  account: Account,
  postedEntries: JournalEntry[],
  asOfDateISO?: string,
): AccountBalanceResult {
  let debitTotal = 0;
  let creditTotal = 0;

  for (const entry of postedEntries) {
    if (entry.status !== "posted") continue;
    if (asOfDateISO && entry.dateISO > asOfDateISO) continue;
    for (const line of entry.lines) {
      if (line.accountCode !== account.code) continue;
      debitTotal = addMinor(debitTotal, line.debitMinor);
      creditTotal = addMinor(creditTotal, line.creditMinor);
    }
  }

  const signedBalance = debitTotal - creditTotal;

  return {
    accountCode: account.code,
    debitTotalMinor: debitTotal,
    creditTotalMinor: creditTotal,
    netDebitMinor: Math.max(signedBalance, 0),
    netCreditMinor: Math.max(-signedBalance, 0),
    signedBalanceMinor: signedBalance,
    // Positive = on the account's normal side; negative = abnormal side.
    // This handles 1060 (credit-normal contra-asset), 4020 (debit-normal
    // contra-revenue) and 2031 (debit-normal contra-liability) consistently.
    normalSideBalanceMinor:
      account.normalBalance === "debit" ? signedBalance : -signedBalance,
  };
}

export interface DateRange {
  fromISO?: string;
  toISO?: string;
}

function sortPostedEntries(entries: JournalEntry[]): JournalEntry[] {
  return [...entries]
    .filter((entry) => entry.status === "posted")
    .sort(
      (a, b) =>
        a.dateISO.localeCompare(b.dateISO) ||
        (a.postedAt ?? a.createdAt).localeCompare(b.postedAt ?? b.createdAt) ||
        a.entryNumber.localeCompare(b.entryNumber),
    );
}

interface InternalLedgerRow extends LedgerRow {
  lineIndex: number;
  reversesEntryId?: string;
  reversedByEntryId?: string;
}

function buildLedgerRow(
  entry: JournalEntry,
  line: JournalLine,
  lineIndex: number,
  runningBalanceMinor: number,
): InternalLedgerRow {
  return {
    entryId: entry.id,
    entryNumber: entry.entryNumber,
    dateISO: entry.dateISO,
    description: entry.description,
    referenceDoc: entry.referenceDoc,
    debitMinor: line.debitMinor,
    creditMinor: line.creditMinor,
    lineMemo: line.lineMemo,
    partyType: line.partyType,
    partyName: line.partyName,
    runningBalanceMinor,
    side:
      runningBalanceMinor > 0
        ? "debit"
        : runningBalanceMinor < 0
          ? "credit"
          : "zero",
    taxEnabledSnapshot: entry.taxEnabledSnapshot,
    taxRateSnapshot: entry.taxRateSnapshot,
    lineIndex,
    reversesEntryId: entry.reversesEntryId,
    reversedByEntryId: entry.reversedByEntryId,
  };
}

function collectLedgerMovements(
  account: Account,
  postedEntries: JournalEntry[],
  dateRange?: DateRange,
): InternalLedgerRow[] {
  const rows: InternalLedgerRow[] = [];
  let runningBalance = 0;

  const entries = sortPostedEntries(postedEntries).filter(
    (entry) =>
      (!dateRange?.fromISO || entry.dateISO >= dateRange.fromISO) &&
      (!dateRange?.toISO || entry.dateISO <= dateRange.toISO),
  );

  for (const entry of entries) {
    entry.lines.forEach((line, lineIndex) => {
      if (line.accountCode !== account.code) return;
      runningBalance = addMinor(runningBalance, line.debitMinor - line.creditMinor);
      rows.push(buildLedgerRow(entry, line, lineIndex, runningBalance));
    });
  }

  return rows;
}

function computeOpeningRaw(
  account: Account,
  postedEntries: JournalEntry[],
  fromISO?: string,
): number {
  // Without a lower bound, every posted entry belongs to the period, so the
  // opening balance is zero. With a lower bound, sum only entries before it.
  if (!fromISO) return 0;

  let raw = 0;
  for (const entry of sortPostedEntries(postedEntries)) {
    if (entry.dateISO >= fromISO) continue;
    for (const line of entry.lines) {
      if (line.accountCode !== account.code) continue;
      raw = addMinor(raw, line.debitMinor - line.creditMinor);
    }
  }
  return raw;
}

function sideOfRaw(raw: number): BalanceSide {
  return raw > 0 ? "debit" : raw < 0 ? "credit" : "zero";
}

/**
 * Phase 2B General Ledger report. The three-argument form keeps the Phase 2A
 * `LedgerRow[]` export for backwards compatibility; the four-argument
 * `asReport: true` form returns opening balance, movements, period totals and
 * ending balance with the normal-side convention.
 */
export function computeGeneralLedger(
  account: Account,
  postedEntries: JournalEntry[],
  dateRange?: DateRange,
): LedgerRow[];
export function computeGeneralLedger(
  account: Account,
  postedEntries: JournalEntry[],
  dateRange: DateRange | undefined,
  asReport: true,
): GeneralLedgerReport;
export function computeGeneralLedger(
  account: Account,
  postedEntries: JournalEntry[],
  dateRange?: DateRange,
  asReport = false,
): LedgerRow[] | GeneralLedgerReport {
  const movements = collectLedgerMovements(account, postedEntries, dateRange);

  if (!asReport) {
    return movements;
  }

  const openingRaw = computeOpeningRaw(account, postedEntries, dateRange?.fromISO);
  const openingNormal =
    account.normalBalance === "debit" ? openingRaw : -openingRaw;
  const openingSide = sideOfRaw(openingRaw);

  let periodDebit = 0;
  let periodCredit = 0;
  const reportMovements: GeneralLedgerMovement[] = movements.map((movement) => {
    periodDebit = addMinor(periodDebit, movement.debitMinor);
    periodCredit = addMinor(periodCredit, movement.creditMinor);
    const rawRunning = addMinor(openingRaw, movement.runningBalanceMinor);
    const runningNormal =
      account.normalBalance === "debit" ? rawRunning : -rawRunning;
    return {
      ...movement,
      runningNormalMinor: runningNormal,
      runningSide: sideOfRaw(rawRunning),
    };
  });

  const endingRaw = addMinor(openingRaw, periodDebit - periodCredit);
  const endingNormal =
    account.normalBalance === "debit" ? endingRaw : -endingRaw;

  return {
    accountCode: account.code,
    accountNameAr: account.nameAr,
    accountNameEn: account.nameEn,
    account,
    openingNormalMinor: openingNormal,
    openingSide: openingSide,
    movements: reportMovements,
    periodDebitMinor: periodDebit,
    periodCreditMinor: periodCredit,
    endingNormalMinor: endingNormal,
    endingSide: sideOfRaw(endingRaw),
    fromISO: dateRange?.fromISO,
    toISO: dateRange?.toISO,
  };
}

export function computeSubsidiaryLedger(
  partyType: PartyType,
  partyName: string,
  postedEntries: JournalEntry[],
): SubsidiaryLedgerReport {
  const normalizedName = partyName.trim().toLowerCase();
  const accountCode: string | null =
    partyType === "customer" ? "1030" : partyType === "supplier" ? "2010" : null;

  const rows: LedgerRow[] = [];
  let runningBalance = 0;
  let totalDebit = 0;
  let totalCredit = 0;

  for (const entry of sortPostedEntries(postedEntries)) {
    entry.lines.forEach((line, lineIndex) => {
      if (line.partyType !== partyType) return;
      if ((line.partyName ?? "").trim().toLowerCase() !== normalizedName) return;
      if (accountCode && line.accountCode !== accountCode) return;

      totalDebit = addMinor(totalDebit, line.debitMinor);
      totalCredit = addMinor(totalCredit, line.creditMinor);
      runningBalance = addMinor(runningBalance, line.debitMinor - line.creditMinor);
      rows.push(buildLedgerRow(entry, line, lineIndex, runningBalance));
    });
  }

  const signedBalance = totalDebit - totalCredit;

  return {
    partyType,
    partyName: partyName.trim(),
    rows,
    totalDebitMinor: totalDebit,
    totalCreditMinor: totalCredit,
    signedBalanceMinor: signedBalance,
    isBalanced: totalDebit === totalCredit,
  };
}

export function computeTrialBalance(
  accounts: Account[],
  postedEntries: JournalEntry[],
  asOfDateISO?: string,
): TrialBalanceReport {
  const sortedAccounts = [...accounts].sort((a, b) => a.code.localeCompare(b.code));
  const rows: TrialBalanceRow[] = [];
  let totalDebit = 0;
  let totalCredit = 0;

  for (const account of sortedAccounts) {
    const balance = computeAccountBalance(account, postedEntries, asOfDateISO);
    if (balance.debitTotalMinor === 0 && balance.creditTotalMinor === 0) continue;

    const signed = balance.signedBalanceMinor;
    const debitMinor = signed > 0 ? signed : 0;
    const creditMinor = signed < 0 ? -signed : 0;

    totalDebit = addMinor(totalDebit, debitMinor);
    totalCredit = addMinor(totalCredit, creditMinor);

    rows.push({
      accountCode: account.code,
      accountNameAr: account.nameAr,
      accountNameEn: account.nameEn,
      category: account.category,
      normalBalance: account.normalBalance,
      isContra: account.isContra,
      debitMinor,
      creditMinor,
      signedBalanceMinor: signed,
      normalSideBalanceMinor: balance.normalSideBalanceMinor,
    });
  }

  const differenceMinor = totalDebit - totalCredit;

  return {
    rows,
    totalDebitMinor: totalDebit,
    totalCreditMinor: totalCredit,
    differenceMinor,
    isBalanced: differenceMinor === 0,
    asOfDateISO,
  };
}

/* --------------------------------------------------------------------------
   Phase 2B: abnormal balance, 4-column trial balance, party reconciliation
   -------------------------------------------------------------------------- */

export function isAbnormalBalance(
  account: Account,
  endingSide: BalanceSide,
): boolean {
  return endingSide !== "zero" && endingSide !== account.normalBalance;
}

export interface TrialBalance4ColOptions {
  includeZero?: boolean;
}

/**
 * Full 4-column Egyptian-style trial balance:
 * - Totals (مجاميع): gross debit/credit movements for the account.
 * - Balances (أرصدة): net ending debit/credit balance.
 * Both columns are verified independently with integer piastres.
 */
export function computeTrialBalance4Col(
  accounts: Account[],
  postedEntries: JournalEntry[],
  asOfDateISO?: string,
  options?: TrialBalance4ColOptions,
): TrialBalance4ColReport {
  const includeZero = options?.includeZero ?? false;
  const sortedAccounts = [...accounts].sort((a, b) => a.code.localeCompare(b.code));
  const posted = postedEntries.filter(
    (entry) =>
      entry.status === "posted" && (!asOfDateISO || entry.dateISO <= asOfDateISO),
  );

  const rows: TrialBalance4ColRow[] = [];
  let totalsDebit = 0;
  let totalsCredit = 0;
  let balancesDebit = 0;
  let balancesCredit = 0;
  let activeAccountsCount = 0;

  for (const account of sortedAccounts) {
    let periodDebit = 0;
    let periodCredit = 0;

    for (const entry of posted) {
      for (const line of entry.lines) {
        if (line.accountCode !== account.code) continue;
        periodDebit = addMinor(periodDebit, line.debitMinor);
        periodCredit = addMinor(periodCredit, line.creditMinor);
      }
    }

    const signed = periodDebit - periodCredit;
    const endingDebit = signed > 0 ? signed : 0;
    const endingCredit = signed < 0 ? -signed : 0;
    const normalSide = account.normalBalance === "debit" ? signed : -signed;
    const endingSide = sideOfRaw(signed);
    const abnormal = isAbnormalBalance(account, endingSide);
    const hasActivity = periodDebit > 0 || periodCredit > 0;

    if (!includeZero && !hasActivity) continue;
    if (hasActivity) activeAccountsCount += 1;

    totalsDebit = addMinor(totalsDebit, periodDebit);
    totalsCredit = addMinor(totalsCredit, periodCredit);
    balancesDebit = addMinor(balancesDebit, endingDebit);
    balancesCredit = addMinor(balancesCredit, endingCredit);

    rows.push({
      accountCode: account.code,
      accountNameAr: account.nameAr,
      accountNameEn: account.nameEn,
      category: account.category,
      normalBalance: account.normalBalance,
      isContra: account.isContra,
      periodTotalDebitMinor: periodDebit,
      periodTotalCreditMinor: periodCredit,
      endingDebitMinor: endingDebit,
      endingCreditMinor: endingCredit,
      normalSideBalanceMinor: normalSide,
      endingSide,
      isAbnormal: abnormal,
    });
  }

  const totalsDiffMinor = totalsDebit - totalsCredit;
  const balancesDiffMinor = balancesDebit - balancesCredit;

  return {
    rows,
    totalsDebitMinor: totalsDebit,
    totalsCreditMinor: totalsCredit,
    balancesDebitMinor: balancesDebit,
    balancesCreditMinor: balancesCredit,
    totalsDiffMinor,
    balancesDiffMinor,
    isFullyBalanced: totalsDiffMinor === 0 && balancesDiffMinor === 0,
    activeAccountsCount,
    asOfDateISO,
  };
}

interface PartyAccumulator {
  partyType: PartyType;
  partyName: string;
  transactionsCount: number;
  totalDebitMinor: number;
  totalCreditMinor: number;
  endingNormalMinor: number;
}

function partyEndingSide(partyType: PartyType, endingNormal: number): BalanceSide {
  if (endingNormal === 0) return "zero";
  if (partyType === "supplier") {
    return endingNormal > 0 ? "credit" : "debit";
  }
  return endingNormal > 0 ? "debit" : "credit";
}

/**
 * Groups posted party-tagged lines by partyType + normalized trimmed name and
 * reconciles the tagged total against the General Ledger control account
 * (1030 for customers, 2010 for suppliers).
 */
export function computeAllPartiesSummary(
  partyType: PartyType,
  postedEntries: JournalEntry[],
  asOfDateISO?: string,
): PartiesSummaryReport {
  const posted = postedEntries.filter(
    (entry) =>
      entry.status === "posted" && (!asOfDateISO || entry.dateISO <= asOfDateISO),
  );
  const controlAccountCode: "1030" | "2010" | null =
    partyType === "customer" ? "1030" : partyType === "supplier" ? "2010" : null;
  const normalSign = partyType === "customer" ? 1 : -1;

  const map = new Map<string, PartyAccumulator>();
  let taggedTotal = 0;

  for (const entry of posted) {
    for (const line of entry.lines) {
      if (line.partyType !== partyType) continue;
      const partyName = (line.partyName ?? "").trim();
      if (!partyName) continue;

      const key = partyName.toLowerCase();
      const existing = map.get(key);
      const lineNormal = (line.debitMinor - line.creditMinor) * normalSign;

      map.set(key, {
        partyType,
        partyName,
        transactionsCount: (existing?.transactionsCount ?? 0) + 1,
        totalDebitMinor: addMinor(
          existing?.totalDebitMinor ?? 0,
          line.debitMinor,
        ),
        totalCreditMinor: addMinor(
          existing?.totalCreditMinor ?? 0,
          line.creditMinor,
        ),
        endingNormalMinor: addMinor(
          existing?.endingNormalMinor ?? 0,
          lineNormal,
        ),
      });
      taggedTotal = addMinor(taggedTotal, lineNormal);
    }
  }

  const parties: PartySummary[] = Array.from(map.values()).map((party) => ({
    ...party,
    endingSide: partyEndingSide(party.partyType, party.endingNormalMinor),
  }));

  let controlAccountBalance = 0;
  if (controlAccountCode) {
    for (const entry of posted) {
      for (const line of entry.lines) {
        if (line.accountCode !== controlAccountCode) continue;
        controlAccountBalance = addMinor(
          controlAccountBalance,
          (line.debitMinor - line.creditMinor) * normalSign,
        );
      }
    }
  }

  const controlAccountMismatch = controlAccountCode
    ? controlAccountBalance - taggedTotal
    : 0;

  return {
    partyType,
    parties,
    taggedTotalMinor: taggedTotal,
    controlAccountCode,
    controlAccountBalanceMinor: controlAccountBalance,
    controlAccountMismatchMinor: controlAccountMismatch,
    isReconciled: controlAccountCode
      ? controlAccountMismatch === 0
      : true,
    asOfDateISO,
  };
}

/* --------------------------------------------------------------------------
   Exact seeded practice samples
   -------------------------------------------------------------------------- */

export const SAMPLE_IDS = ["SAMPLE-001", "SAMPLE-002", "SAMPLE-003"] as const;

export function hasSamplePracticeEntries(entries: JournalEntry[]): boolean {
  /* SAMPLE-001 (capital deposit) can be skipped when the automatic opening
     entry already records the same capital, so any sample id counts. */
  return entries.some((entry) =>
    SAMPLE_IDS.some((id) => entry.id === id || entry.idempotencyKey === id),
  );
}

function sampleLine(
  id: string,
  accountCode: string,
  debitMinor: number,
  creditMinor: number,
  lineMemo: string,
  partyType?: PartyType,
  partyName?: string,
): JournalLine {
  return { id, accountCode, debitMinor, creditMinor, lineMemo, partyType, partyName };
}

function sampleEntry(
  id: string,
  dateISO: string,
  description: string,
  lines: JournalLine[],
): JournalEntry {
  let totalDebit = 0;
  let totalCredit = 0;
  for (const line of lines) {
    totalDebit = addMinor(totalDebit, line.debitMinor);
    totalCredit = addMinor(totalCredit, line.creditMinor);
  }
  if (totalDebit !== totalCredit) {
    throw new Error(`Sample ${id} is not balanced.`);
  }

  const timestamp = `${dateISO}T12:00:00.000Z`;

  return {
    id,
    entryNumber: id,
    dateISO,
    description,
    status: "posted",
    lines,
    idempotencyKey: id,
    totalDebitMinor: totalDebit,
    totalCreditMinor: totalCredit,
    taxEnabledSnapshot: false,
    taxRateSnapshot: 0,
    taxTreatmentSnapshot: "none",
    periodKey: dateISO.slice(0, 7),
    createdAt: timestamp,
    updatedAt: timestamp,
    postedAt: timestamp,
    sourceModule: "simulator",
    attachmentsMeta: ["نموذج تدريبي"],
  };
}

/**
 * Three balanced practice entries using baseline accounts only.
 * Combined trial balance: Dr 1,210,000.00 === Cr 1,210,000.00, difference 0.00.
 */
export function buildSamplePracticeEntries(): JournalEntry[] {
  return [
    sampleEntry("SAMPLE-001", "2026-01-02", "[نموذج تدريبي] إيداع رأس مال التأسيس — EMG Trading", [
      sampleLine("SAMPLE-001-L1", "1010", 20000000, 0, "الصندوق"),
      sampleLine("SAMPLE-001-L2", "1020", 80000000, 0, "البنك"),
      sampleLine("SAMPLE-001-L3", "3010", 0, 100000000, "رأس المال"),
    ]),
    sampleEntry("SAMPLE-002", "2026-01-05", "[نموذج تدريبي] شراء لابتوبات وطابعات بضاعة بالآجل", [
      sampleLine("SAMPLE-002-L1", "1040", 15000000, 0, "مخزون"),
      sampleLine(
        "SAMPLE-002-L2",
        "2010",
        0,
        15000000,
        "موردون",
        "supplier",
        "شركة النيل لتوزيع الأجهزة",
      ),
    ]),
    sampleEntry(
      "SAMPLE-003",
      "2026-01-10",
      "[نموذج تدريبي] بيع أجهزة كمبيوتر بالآجل + تكلفة المبيعات (جرد مستمر)",
      [
        sampleLine(
          "SAMPLE-003-L1",
          "1030",
          6000000,
          0,
          "عملاء",
          "customer",
          "مكتب الأفق للتجهيزات",
        ),
        sampleLine("SAMPLE-003-L2", "4010", 0, 6000000, "إيراد مبيعات"),
        sampleLine("SAMPLE-003-L3", "5010", 4200000, 0, "تكلفة مبيعات"),
        sampleLine("SAMPLE-003-L4", "1040", 0, 4200000, "مخزون"),
      ],
    ),
  ];
}

/* --------------------------------------------------------------------------
   Module-load self-checks (pure, no side effects)
   -------------------------------------------------------------------------- */

export const ENGINE_SELF_CHECK = {
  integerAdditionExact: 10 + 20 === 30,
  inclusiveVatConservesGross: (() => {
    const breakdown = calculateTrainingTaxBreakdown(11800, 14, "inclusive");
    return (
      breakdown.netMinor + breakdown.taxMinor === breakdown.grossMinor &&
      breakdown.grossMinor === 11800
    );
  })(),
  exclusiveVatConservesGross: (() => {
    const breakdown = calculateTrainingTaxBreakdown(100000, 14, "exclusive");
    return (
      breakdown.netMinor + breakdown.taxMinor === breakdown.grossMinor &&
      breakdown.grossMinor === 114000
    );
  })(),
  rateConversionExact: ratePercentToBasisPoints("14") === 1400,
  rateConversionHalfExact: ratePercentToBasisPoints("14.5") === 1450,
};
