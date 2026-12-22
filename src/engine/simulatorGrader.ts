/* ==========================================================================
   EMG Accounting Academy — Deterministic Simulator Grader (Phase 5A)
   - Aggregates learner lines by account code (order-independent).
   - Exact 0-piastre tolerance against expected net debit-minus-credit.
   - Soft party-tag validation and misconception detection.
   - Isolated simulator state; never touches main journal entries.
   ========================================================================== */

import type {
  SimulatorExpectedLine,
  SimulatorState,
  SimulatorTaskStep,
} from "../types/simulator";
import type { Account, TaxTreatment } from "../types/domain";
import type { JournalLine } from "../types/accounting";
import {
  BASELINE_ACCOUNTS,
  RESERVED_EXPANSION_ACCOUNTS,
} from "../config/emgConfig";
import { MISCONCEPTION_BY_ID } from "../data/misconceptions";

export interface GradeResult {
  ok: boolean;
  balanced: boolean;
  differences: {
    accountCode: string;
    expected: number;
    actual: number;
  }[];
  missingPartyTags: boolean;
  misconceptionId?: string;
  messageAr: string;
  messageEn: string;
}

export function resolveSimulatorAccounts(
  customAccounts: Account[],
  taxEnabled: boolean,
): Account[] {
  const map = new Map<string, Account>();
  for (const account of BASELINE_ACCOUNTS) map.set(account.code, account);
  for (const account of customAccounts) map.set(account.code, account);
  for (const account of RESERVED_EXPANSION_ACCOUNTS) {
    if (account.code === "2031" && !taxEnabled) continue;
    map.set(account.code, { ...account, active: true });
  }
  return Array.from(map.values()).sort((a, b) =>
    a.code.localeCompare(b.code),
  );
}

export function simulatorAccountsForState(
  state: SimulatorState,
  customAccounts: Account[],
): Account[] {
  return resolveSimulatorAccounts(
    customAccounts,
    state.taxSnapshot.enabled,
  );
}

export function expectedLinesForStep(
  step: SimulatorTaskStep,
  taxEnabled: boolean,
): SimulatorExpectedLine[] {
  if (taxEnabled) return step.expectedLines;
  return (
    step.expectedLinesTaxOff ??
    step.expectedLines.filter(
      (line) =>
        line.accountCode !== "2031" &&
        line.accountCode !== "2030",
    )
  );
}

export function gradeSimulatorEntry(
  step: SimulatorTaskStep,
  taxEnabled: boolean,
  learnerLines: JournalLine[],
): GradeResult {
  const expected = expectedLinesForStep(step, taxEnabled);
  const actualMap = new Map<string, number>();
  const expectedMap = new Map<string, number>();

  for (const line of learnerLines) {
    const net = line.debitMinor - line.creditMinor;
    actualMap.set(
      line.accountCode,
      (actualMap.get(line.accountCode) ?? 0) + net,
    );
  }
  for (const line of expected) {
    const net = line.debitMinor - line.creditMinor;
    expectedMap.set(
      line.accountCode,
      (expectedMap.get(line.accountCode) ?? 0) + net,
    );
  }

  const codes = new Set([
    ...Array.from(expectedMap.keys()),
    ...Array.from(actualMap.keys()),
  ]);
  const differences: GradeResult["differences"] = [];
  for (const code of codes) {
    const expectedNet = expectedMap.get(code) ?? 0;
    const actualNet = actualMap.get(code) ?? 0;
    if (expectedNet !== actualNet) {
      differences.push({ accountCode: code, expected: expectedNet, actual: actualNet });
    }
  }

  const requiredPartyLines = expected.filter((line) => line.requiredParty);
  const missingPartyTags = requiredPartyLines.some((line) =>
    learnerLines.some(
      (learnerLine) =>
        learnerLine.accountCode === line.accountCode &&
        (!learnerLine.partyType || !learnerLine.partyName),
    ),
  );

  const has = (code: string) => actualMap.has(code);
  const hasCorrect = (code: string, net: number) =>
    (actualMap.get(code) ?? 0) === net;

  let misconceptionId: string | undefined;
  if (step.misconceptionId) {
    misconceptionId = step.misconceptionId;
  } else if (step.trailStage === "فاتورة" && step.titleAr.includes("مبيعات")) {
    if (!has("5010") || !has("1040")) {
      misconceptionId = "forgot_cogs_perpetual";
    }
  }
  if (!misconceptionId && step.titleAr.includes("أصل ثابت")) {
    if (has("5060") && !hasCorrect("5060", 0)) {
      misconceptionId = "asset_vs_expense";
    }
  }
  if (!misconceptionId && step.titleAr.includes("مردود")) {
    if (has("4020") && !hasCorrect("4020", 0)) {
      misconceptionId = "contra_account_wrong_side";
    }
    if (has("4030") && !hasCorrect("4030", 0)) {
      misconceptionId = "contra_account_wrong_side";
    }
  }
  if (!misconceptionId && step.titleAr.includes("شيك")) {
    if (has("1020") && !hasCorrect("1020", 0)) {
      misconceptionId = "bank_statement_perspective_swap";
    }
  }

  const balanced =
    Array.from(actualMap.values()).reduce((sum, value) => sum + value, 0) === 0;
  const ok = differences.length === 0 && balanced;

  let messageAr = "القيد متوازن وحساباته صحيحة ✓";
  let messageEn = "Balanced entry with correct accounts ✓";

  if (!balanced) {
    messageAr = "القيد غير متوازن — مجموع المدين لا يساوي مجموع الدائن.";
    messageEn = "Entry is unbalanced — total debits do not equal total credits.";
  } else if (!ok && missingPartyTags) {
    messageAr =
      "القيد متوازن وحساباته صحيحة، بس اختار اسم الطرف (عميل/مورد/موظف) عشان كشف الأستاذ المساعد!";
    messageEn =
      "Balanced entry with correct accounts, but please tag the party name so the subsidiary ledger matches the control account!";
  } else if (!ok && misconceptionId) {
    const misconception = MISCONCEPTION_BY_ID.get(misconceptionId as never);
    messageAr = misconception
      ? `القيد متوازن لكن فيه فخ شائع: ${misconception.titleAr}`
      : "القيد متوازن لكنه يختلف عن القيد المتوقع.";
    messageEn = misconception
      ? `Balanced entry but a common misconception: ${misconception.titleAr}`
      : "Balanced entry but different from the expected entry.";
  } else if (!ok) {
    messageAr = "القيد متوازن لكن الحسابات أو المبالغ تختلف عن المتوقع.";
    messageEn = "Balanced entry but accounts or amounts differ from expected.";
  }

  return {
    ok,
    balanced,
    differences,
    missingPartyTags,
    misconceptionId,
    messageAr,
    messageEn,
  };
}

export function simulatorTaxTreatment(
  taxSnapshot: SimulatorState["taxSnapshot"],
): TaxTreatment {
  return taxSnapshot.treatment;
}
