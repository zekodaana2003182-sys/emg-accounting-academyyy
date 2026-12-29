/* ==========================================================================
   ZeroSum — Company Simulator Types (Phase 5A)
   Isolated simulator state slice; never touches main CoA/journal/lessons.
   ========================================================================== */

import type { JournalEntry, PartyType } from "./accounting";
import type { TaxTreatment } from "./domain";

export type SimulatorDepartmentId =
  | "general_ledger"
  | "sales_ar"
  | "purchasing_ap"
  | "treasury_banks"
  | "inventory"
  | "fixed_assets"
  | "payroll"
  | "expenses_rev"
  | "reporting";

export type DocumentTrailStage =
  | "طلب شراء"
  | "أمر شراء"
  | "إذن إضافة/صرف"
  | "فاتورة"
  | "قيد يومية"
  | "صرف/تحصيل"
  | "تسوية بنكية"
  | "أرشفة";

export interface BusinessDocumentSpec {
  refAr: string;
  refEn: string;
  titleAr: string;
  titleEn: string;
  dateISO: string;
  partyType?: PartyType;
  partyName?: string;
  lines: {
    descriptionAr: string;
    descriptionEn: string;
    qty?: number;
    unitPriceMinor?: number;
    amountMinor: number;
  }[];
  subtotalMinor: number;
  taxMinor?: number;
  totalMinor: number;
  paymentMethodAr?: string;
  stampAr: string;
  notesAr?: string;
}

export interface SimulatorExpectedLine {
  accountCode: string;
  nameAr: string;
  debitMinor: number;
  creditMinor: number;
  partyType?: PartyType;
  partyName?: string;
  requiredParty?: boolean;
}

export interface SimulatorTaskStep {
  stepId: string;
  dateISO: string;
  titleAr: string;
  titleEn: string;
  document: BusinessDocumentSpec;
  trailStage: DocumentTrailStage;
  expectedLines: SimulatorExpectedLine[];
  /** Expected lines when the simulator training tax is OFF. */
  expectedLinesTaxOff?: SimulatorExpectedLine[];
  hintAr: string;
  hintEn: string;
  misconceptionId?: string;
  followUpRequiredAr?: string;
}

export interface SimulatorTask {
  id: string;
  order: number;
  dateISO: string;
  department: SimulatorDepartmentId;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  trailStage: DocumentTrailStage;
  /** Explicit «المطلوب:» line shown above the entry form (see data/simulatorRequired.ts). */
  requiredAr?: string;
  steps: SimulatorTaskStep[];
  intro: { colleague: string; calm_lecturer: string; direct_pro: string };
  debrief: { colleague: string; calm_lecturer: string; direct_pro: string };
}

export interface SimulatorTaskProgress {
  taskId: string;
  stepId: string;
  attemptsCount: number;
  usedHint: boolean;
  completed: boolean;
  completedAt?: string;
  accuracy: "first-try-clean" | "completed-after-review";
}

export interface Task15Decision {
  action: "rejected";
  reasonCode: string;
  note: string;
  completedAt: string;
}

export interface SimulatorState {
  started: boolean;
  startedAt?: string;
  taxSnapshot: {
    enabled: boolean;
    ratePercent: number;
    treatment: TaxTreatment;
  };
  activatedReservedCodes: string[];
  entries: JournalEntry[];
  closedPeriods: string[];
  nextEntrySeq: number;
  taskProgress: Record<string, SimulatorTaskProgress>;
  /** Phase 5B optional fields (backwards compatible with Phase 5A backups). */
  task15Decisions?: Record<string, Task15Decision>;
  task16ErrorSeeded?: boolean;
  task16ErrorEntryId?: string;
  task16ReversedEntryId?: string;
  task16CorrectionEntryId?: string;
  task16Identified?: boolean;
  task16ManagerMemo?: string;
  task17MatchedIds?: string[];
  task17FeesPosted?: boolean;
  task17DepositPosted?: boolean;
  completedAt?: string;
  badgeEarned?: boolean;
}
