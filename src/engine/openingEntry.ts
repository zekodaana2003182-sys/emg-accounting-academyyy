/* ==========================================================================
   ZeroSum — Automatic opening-capital entry for the lab ledger
   Mirrors simulator task 1 (CAP-2026-01):
     Dr 1010 Cash        200,000.00
     Dr 1020 Bank        800,000.00
        Cr 3010 Capital            1,000,000.00
   Dated 02/01/2026, posted (immutable), keyed by a fixed idempotency key so it
   can never be recorded twice (refresh, reset, or backup import).
   It does NOT consume a JE-xxxx sequence number: the learner's first entry
   stays JE-0001.
   ========================================================================== */

import type { JournalEntry, JournalLine } from "../types/accounting";

export const OPENING_CAPITAL_IDEMPOTENCY_KEY = "opening-capital-EMG";
export const OPENING_CAPITAL_DATE_ISO = "2026-01-02";

const OPENING_TIMESTAMP = `${OPENING_CAPITAL_DATE_ISO}T12:00:00.000Z`;

function openingLine(
  suffix: string,
  accountCode: string,
  debitMinor: number,
  creditMinor: number,
  lineMemo: string,
): JournalLine {
  return {
    id: `${OPENING_CAPITAL_IDEMPOTENCY_KEY}-${suffix}`,
    accountCode,
    debitMinor,
    creditMinor,
    lineMemo,
  };
}

export function buildOpeningCapitalEntry(): JournalEntry {
  const lines: JournalLine[] = [
    openingLine("L1", "1010", 20000000, 0, "الصندوق"),
    openingLine("L2", "1020", 80000000, 0, "البنك"),
    openingLine("L3", "3010", 0, 100000000, "رأس المال"),
  ];
  return {
    id: OPENING_CAPITAL_IDEMPOTENCY_KEY,
    entryNumber: "OPEN-0001",
    dateISO: OPENING_CAPITAL_DATE_ISO,
    description: "قيد افتتاحي — إيداع رأس مال التأسيس EMG Trading",
    referenceDoc: "CAP-2026-01",
    status: "posted",
    lines,
    idempotencyKey: OPENING_CAPITAL_IDEMPOTENCY_KEY,
    totalDebitMinor: 100000000,
    totalCreditMinor: 100000000,
    taxEnabledSnapshot: false,
    taxRateSnapshot: 0,
    taxTreatmentSnapshot: "none",
    periodKey: OPENING_CAPITAL_DATE_ISO.slice(0, 7),
    createdAt: OPENING_TIMESTAMP,
    updatedAt: OPENING_TIMESTAMP,
    postedAt: OPENING_TIMESTAMP,
    sourceModule: "adjustment",
  };
}

/** True when the fixed-key opening entry is already in the ledger. */
export function hasOpeningCapitalEntry(entries: JournalEntry[]): boolean {
  return entries.some(
    (entry) =>
      entry.id === OPENING_CAPITAL_IDEMPOTENCY_KEY ||
      entry.idempotencyKey === OPENING_CAPITAL_IDEMPOTENCY_KEY,
  );
}

/**
 * True when the ledger already carries the company's capital, so recording the
 * automatic opening entry again would double it. Covers the fixed-key entry,
 * the identical SAMPLE-001 capital deposit, and any posted entry that already
 * credits 3010 (capital recorded by hand before this entry existed).
 */
export function hasOpeningCapital(entries: JournalEntry[]): boolean {
  if (hasOpeningCapitalEntry(entries)) return true;
  return entries.some(
    (entry) =>
      entry.id === "SAMPLE-001" ||
      entry.idempotencyKey === "SAMPLE-001" ||
      (entry.status === "posted" &&
        entry.lines.some(
          (line) => line.accountCode === "3010" && line.creditMinor > 0,
        )),
  );
}
