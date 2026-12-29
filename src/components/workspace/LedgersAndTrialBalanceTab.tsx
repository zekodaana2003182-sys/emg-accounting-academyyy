import CodeText, { titleWithCode } from "@/components/common/CodeText";
import { useMemo, useState, type ReactNode, useEffect } from "react";
import DateFormatHint from "@/components/common/DateFormatHint";
import { routeDetail, writeRouteDetail } from "@/utils/routeHash";
import {
  AlertTriangle,
  ArrowLeftRight,
  Lock,
  RotateCcw,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import { Money } from "@/components/common/Amount";
import LedgerSourceBar from "@/components/workspace/LedgerSourceBar";
import GeneralLedgerView from "@/components/workspace/GeneralLedgerView";
import SubsidiaryLedgerView from "@/components/workspace/SubsidiaryLedgerView";
import TrialBalanceView from "@/components/workspace/TrialBalanceView";
import FinancialStatementsView from "@/components/workspace/FinancialStatementsView";
import PeriodCloseView from "@/components/workspace/PeriodCloseView";
import { TAX_TREATMENT_LABELS } from "@/config/emgConfig";
import {
  formatDateDDMMYYYY,
  formatDateTimeAR,
  formatPercent,
  todayISODate,
} from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type {
  JournalEntry,
  JournalLine,
} from "@/types/accounting";
import type { TaxTreatment } from "@/types/domain";

/* ==========================================================================
   LedgersAndTrialBalanceTab — shell for the 3 ledger sub-views:
   General Ledger, Subsidiary Ledgers, and 4-column Trial Balance.
   Owns the shared posted-entry drill-down drawer and the shared reversing
   entry drawer so no two drawers ever stack.
   ========================================================================== */

interface LedgersAndTrialBalanceTabProps {
  api: AppApi;
  initialAccountCode?: string;
  initialSubView?: SubView;
  onGoToJournal?: () => void;
  /** Explainer cards rendered at the top of the Trial Balance tab only. */
  trialIntro?: ReactNode;
  /** Jump to the simulator's own ledger & statements (a separate book). */
  onOpenSimulatorLedger?: () => void;
}

type SubView =
  | "general"
  | "subsidiary"
  | "trial"
  | "financial"
  | "close";

const LEDGER_BASE = "#lab/ledger";
const LEDGER_SLUG: Record<SubView, string> = { general: "general", subsidiary: "subsidiary", trial: "trial-balance", financial: "statements", close: "close" };
function subViewFromHash(): SubView | null {
  if (!window.location.hash.startsWith(LEDGER_BASE)) return null;
  const detail = routeDetail();
  const hit = (Object.keys(LEDGER_SLUG) as SubView[]).find((key) => LEDGER_SLUG[key] === detail);
  return hit ?? null;
}

const SUB_VIEWS: {
  id: SubView;
  ar: string;
  en: string;
  shortAr: string;
  shortEn: string;
}[] = [
  { id: "general", ar: "الأستاذ العام", en: "General Ledger", shortAr: "الأستاذ", shortEn: "Ledger" },
  { id: "subsidiary", ar: "أساتذة الأطراف", en: "Subsidiary Ledgers", shortAr: "الأطراف", shortEn: "Parties" },
  { id: "trial", ar: "ميزان المراجعة", en: "Trial Balance", shortAr: "الميزان", shortEn: "TB" },
  { id: "financial", ar: "القوائم المالية", en: "Financial Statements", shortAr: "القوائم", shortEn: "Stmts" },
  { id: "close", ar: "إقفال الفترة", en: "Period Close", shortAr: "الإقفال", shortEn: "Close" },
];

function LineRow({ line, isEn }: { line: JournalLine; isEn: boolean }) {
  return (
    <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="num-tabular text-xs font-bold text-[var(--emg-ink)]" dir="ltr">
            {line.accountCode}
          </p>
          <p className="text-[10px] text-[var(--emg-muted)]">
            {line.lineMemo || (isEn ? "No memo" : "بدون بيان")}
          </p>
        </div>
        {line.partyType && line.partyName ? (
          <span className="emg-badge">
            {line.partyType}: {line.partyName}
          </span>
        ) : null}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2">
          <p className="text-[10px] text-[var(--emg-muted)]">
            {isEn ? "Debit · Dr" : "مدين · Dr"}
          </p>
          <Money minor={line.debitMinor} currency={false} className="text-xs font-bold" />
        </div>
        <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2">
          <p className="text-[10px] text-[var(--emg-muted)]">
            {isEn ? "Credit · Cr" : "دائن · Cr"}
          </p>
          <Money minor={line.creditMinor} currency={false} className="text-xs font-bold" />
        </div>
      </div>
    </div>
  );
}

export default function LedgersAndTrialBalanceTab({
  api,
  initialAccountCode,
  initialSubView,
  onGoToJournal,
  trialIntro,
  onOpenSimulatorLedger,
}: LedgersAndTrialBalanceTabProps) {
  const { state, isEn } = api;
  const readOnly = state.demoRole === "REVIEWER";

  const [subView, setSubViewState] = useState<SubView>(() => subViewFromHash() ?? initialSubView ?? "general");
  /* Inner tab ↔ URL (#lab/ledger/<slug>) so refresh and back/forward keep the same view. */
  const setSubView = (next: SubView) => {
    setSubViewState(next);
    if (window.location.hash.startsWith(LEDGER_BASE)) writeRouteDetail(LEDGER_BASE, LEDGER_SLUG[next]);
  };
  useEffect(() => {
    const sync = () => {
      if (!window.location.hash.startsWith(LEDGER_BASE)) return;
      setSubViewState(subViewFromHash() ?? "general");
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const [selectedAccountCode, setSelectedAccountCode] = useState<string | null>(
    initialAccountCode ?? null,
  );
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [reverseTarget, setReverseTarget] = useState<JournalEntry | null>(null);
  const [reverseDate, setReverseDate] = useState(todayISODate());
  const [reverseReason, setReverseReason] = useState("");
  const [reverseError, setReverseError] = useState("");

  const entries = state.journalEntries ?? [];
  const selectedEntry = useMemo(
    () =>
      selectedEntryId === null
        ? null
        : entries.find((entry) => entry.id === selectedEntryId) ?? null,
    [entries, selectedEntryId],
  );

  const subViewIndex = Math.max(
    0,
    SUB_VIEWS.findIndex((item) => item.id === subView),
  );

  const openReverse = (entry: JournalEntry) => {
    // Close the detail drawer first; never stack two drawers.
    setSelectedEntryId(null);
    setReverseTarget(entry);
    setReverseDate(todayISODate());
    setReverseReason("");
    setReverseError("");
  };

  const handleReverse = () => {
    if (!reverseTarget) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(reverseDate)) {
      setReverseError(
        isEn ? "Choose a valid reversal date." : "اختار تاريخ انعكاس صحيح.",
      );
      return;
    }
    if ((state.closedPeriods ?? []).includes(reverseDate.slice(0, 7))) {
      setReverseError(
        isEn
          ? "Cannot reverse in a closed financial period."
          : "لا يمكن العكس في فترة مالية مغلقة.",
      );
      return;
    }
    if (reverseReason.trim().length < 3) {
      setReverseError(
        isEn
          ? "Write a reason of at least 3 characters."
          : "اكتب سببًا لا يقل عن 3 أحرف.",
      );
      return;
    }
    const result = api.reverseJournalEntry(
      reverseTarget.id,
      reverseDate,
      reverseReason,
    );
    if (!result.ok) {
      setReverseError(result.error ?? (isEn ? "Reversal failed." : "تعذر العكس."));
      return;
    }
    api.showToast(
      isEn ? "Reversing entry posted" : "تم ترحيل قيد العكس",
      "success",
    );
    setReverseTarget(null);
  };

  const readOnlyCaption = isEn
    ? "Preview role REVIEWER is read-only — switch to STUDENT or OWNER from My Profile."
    : "معاينة دور REVIEWER للعرض فقط — بدّل إلى STUDENT أو OWNER من تبويب ملفي";

  return (
    <div className="space-y-4">
      <section className="emg-card p-2">
        <div className="relative grid grid-cols-5 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-1">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 top-1 rounded-full bg-[var(--emg-brand)]"
            style={{
              insetInlineStart: 4,
              width: "calc((100% - 8px) / 5)",
              transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
              transform: `translateX(${(isEn ? subViewIndex : -subViewIndex) * 100}%)`,
            }}
          />
          {SUB_VIEWS.map((item) => {
            const active = item.id === subView;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubView(item.id)}
                aria-pressed={active}
                className={cn(
                  "relative z-10 flex min-h-11 items-center justify-center rounded-full px-1 text-[11px] font-bold transition-colors",
                  active ? "text-white" : "text-[var(--emg-muted)]",
                )}
              >
                <span className="hidden truncate sm:inline">
                  {isEn ? item.en : item.ar}
                </span>
                <span className="truncate sm:hidden">
                  {isEn ? item.shortEn : item.shortAr}
                </span>
              </button>
            );
          })}
        </div>
        <LedgerSourceBar
          source="lab"
          isEn={isEn}
          onSwitch={onOpenSimulatorLedger}
          className="mt-2"
        />
      </section>

      {subView === "general" ? (
        <GeneralLedgerView
          api={api}
          initialAccountCode={selectedAccountCode ?? undefined}
          onAccountChange={setSelectedAccountCode}
          onInspectEntry={setSelectedEntryId}
          onGoToJournal={onGoToJournal}
        />
      ) : subView === "subsidiary" ? (
        <SubsidiaryLedgerView
          api={api}
          onInspectEntry={setSelectedEntryId}
          onGoToJournal={onGoToJournal}
        />
      ) : subView === "trial" ? (
        <>
          {trialIntro}
          <TrialBalanceView
            api={api}
            onOpenLedger={(accountCode) => {
              setSelectedAccountCode(accountCode);
              setSubView("general");
            }}
          />
        </>
      ) : subView === "financial" ? (
        <FinancialStatementsView
          api={api}
          onGoToJournal={onGoToJournal}
          onOpenLedger={(accountCode) => {
            setSelectedAccountCode(accountCode);
            setSubView("general");
          }}
        />
      ) : (
        <PeriodCloseView
          api={api}
          onGoToJournal={onGoToJournal}
        />
      )}

      {/* ---------------- Shared posted-entry drill-down drawer ---------------- */}
      <Drawer
        open={selectedEntry !== null}
        onClose={() => setSelectedEntryId(null)}
        title={selectedEntry ? titleWithCode(selectedEntry.entryNumber) : ""}
        subtitle={
          selectedEntry
            ? `${formatDateDDMMYYYY(selectedEntry.dateISO)} · ${selectedEntry.description}`
            : undefined
        }
        footer={
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => setSelectedEntryId(null)}
            >
              {isEn ? "Close" : "إغلاق"}
            </button>
            {selectedEntry?.reversedByEntryId ? (
              <span className="emg-badge emg-badge-danger">
                <Lock size={10} aria-hidden="true" />
                {isEn ? "Reversed by" : "معكوس بـ"}{" "}
                <span className="num-tabular" dir="ltr">
                  {entries.find((entry) => entry.id === selectedEntry.reversedByEntryId)?.entryNumber ?? selectedEntry.reversedByEntryId}
                </span>
              </span>
            ) : readOnly ? (
              <p className="max-w-[260px] text-[10px] leading-relaxed text-[var(--emg-muted)]">
                {readOnlyCaption}
              </p>
            ) : selectedEntry ? (
              <button
                type="button"
                className="emg-btn emg-btn-primary"
                onClick={() => openReverse(selectedEntry)}
              >
                <ArrowLeftRight size={15} aria-hidden="true" />
                {isEn ? "Reverse entry" : "عكس القيد"}
              </button>
            ) : null}
          </div>
        }
      >
        {selectedEntry ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1">
              <span className="num-tabular emg-badge" dir="ltr">
                {formatDateDDMMYYYY(selectedEntry.dateISO)}
              </span>
              {selectedEntry.referenceDoc ? (
                <span className="emg-badge">
                  <CodeText code={selectedEntry.referenceDoc} />
                </span>
              ) : null}
              <span
                className={cn(
                  "emg-badge",
                  selectedEntry.taxEnabledSnapshot ? "emg-badge-success" : "",
                )}
              >
                {selectedEntry.taxEnabledSnapshot
                  ? isEn
                    ? `Training tax: ${formatPercent(selectedEntry.taxRateSnapshot)}`
                    : `ضريبة تدريبية: ${formatPercent(selectedEntry.taxRateSnapshot)}`
                  : isEn
                    ? "No tax"
                    : "بدون ضريبة"}
              </span>
              <span className="emg-badge">
                <Lock size={10} aria-hidden="true" />
                {isEn ? "Posted (immutable)" : "مرحّل (غير قابل للتعديل)"}
              </span>
            </div>

            {selectedEntry.taxEnabledSnapshot ? (
              <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3 text-xs">
                <p className="font-bold text-[var(--emg-success)]">
                  {isEn ? "Frozen tax snapshot" : "لقطة ضريبة مجمّدة"}
                </p>
                <p className="mt-0.5 text-[var(--emg-ink)]">
                  {isEn
                    ? `Rate ${formatPercent(selectedEntry.taxRateSnapshot)} · ${
                        selectedEntry.taxTreatmentSnapshot === "none"
                          ? "none"
                          : TAX_TREATMENT_LABELS[
                              selectedEntry.taxTreatmentSnapshot as TaxTreatment
                            ].en
                      }`
                    : `النسبة ${formatPercent(selectedEntry.taxRateSnapshot)} · ${
                        selectedEntry.taxTreatmentSnapshot === "none"
                          ? "بدون"
                          : TAX_TREATMENT_LABELS[
                              selectedEntry.taxTreatmentSnapshot as TaxTreatment
                            ].ar
                      }`}
                </p>
                <p className="mt-1 text-[10px] text-[var(--emg-muted)]">
                  {isEn
                    ? "Editing the global tax config later never changes this posted entry."
                    : "تعديل إعداد الضريبة العام لاحقًا لا يغيّر هذا القيد المرحّل."}
                </p>
              </div>
            ) : null}

            <div>
              <p className="emg-label">{isEn ? "Journal lines" : "أسطر القيد"}</p>
              <div className="space-y-1.5">
                {selectedEntry.lines.map((line) => (
                  <LineRow key={line.id} line={line} isEn={isEn} />
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-[11px] text-[var(--emg-muted)]">
              <p className="flex items-center gap-1.5 font-bold text-[var(--emg-ink)]">
                <Lock size={13} aria-hidden="true" />
                {isEn ? "Posted at" : "تاريخ الترحيل"}
              </p>
              <p className="num-tabular mt-0.5" dir="ltr">
                {formatDateTimeAR(selectedEntry.postedAt ?? selectedEntry.updatedAt)}
              </p>
              <p className="mt-2">
                {isEn
                  ? "This entry is locked. Any correction must be made through a reversing entry."
                  : "هذا القيد مقفل. أي تصحيح يتم عبر قيد عكسي."}
              </p>
            </div>

            {selectedEntry.reversesEntryId ? (
              <div className="emg-banner-warning">
                <span className="font-bold">
                  {isEn ? "Reverses entry" : "عكس القيد"}:{" "}
                  <span className="num-tabular" dir="ltr">
                    {entries.find((entry) => entry.id === selectedEntry.reversesEntryId)?.entryNumber ?? selectedEntry.reversesEntryId}
                  </span>
                </span>
              </div>
            ) : null}
          </div>
        ) : null}
      </Drawer>

      {/* ---------------- Shared reversing entry drawer ---------------- */}
      <Drawer
        open={reverseTarget !== null}
        onClose={() => setReverseTarget(null)}
        title={isEn ? "Reverse journal entry" : "عكس القيد"}
        subtitle={
          reverseTarget
            ? `${reverseTarget.entryNumber} · ${reverseTarget.description}`
            : undefined
        }
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => setReverseTarget(null)}
            >
              {isEn ? "Cancel" : "إلغاء"}
            </button>
            <button
              type="button"
              className="emg-btn emg-btn-primary"
              onClick={handleReverse}
            >
              <RotateCcw size={15} aria-hidden="true" />
              {isEn ? "Confirm reversal" : "تأكيد العكس"}
            </button>
          </div>
        }
      >
        {reverseTarget ? (
          <div className="space-y-3">
            <p className="emg-banner-info">
              {isEn
                ? "The original entry stays immutable. The reversal swaps debit/credit on every line and copies the original tax snapshot."
                : "القيد الأصلي يفضل مقفولًا. القيد العكسي بيقلب المدين والدائن على كل سطر وياخد نفس لقطة الضريبة."}
            </p>

            <div className="overflow-x-auto rounded-xl border border-[var(--emg-border)]">
              <table className="w-full border-collapse text-start">
                <thead>
                  <tr className="bg-[var(--emg-surface-alt)]">
                    <th className="px-2 py-1.5 text-[10px] font-bold">
                      {isEn ? "Account" : "الحساب"}
                    </th>
                    <th className="px-2 py-1.5 text-center text-[10px] font-bold">
                      {isEn ? "Original Dr/Cr" : "أصلي Dr/Cr"}
                    </th>
                    <th className="px-2 py-1.5 text-center text-[10px] font-bold">
                      {isEn ? "Reversal Dr/Cr" : "عكسي Dr/Cr"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--emg-border)]">
                  {reverseTarget.lines.map((line) => (
                    <tr key={line.id}>
                      <td className="px-2 py-1.5">
                        <p className="num-tabular text-[11px] font-bold" dir="ltr">
                          {line.accountCode}
                        </p>
                        <p className="text-[10px] text-[var(--emg-muted)]">
                          {line.lineMemo}
                        </p>
                      </td>
                      <td className="px-2 py-1.5 text-center">
                        <p className="text-[10px] text-[var(--emg-muted)]">
                          Dr <Money minor={line.debitMinor} currency={false} />
                        </p>
                        <p className="text-[10px] text-[var(--emg-muted)]">
                          Cr <Money minor={line.creditMinor} currency={false} />
                        </p>
                      </td>
                      <td className="px-2 py-1.5 text-center">
                        <p className="text-[10px] font-semibold">
                          Dr <Money minor={line.creditMinor} currency={false} />
                        </p>
                        <p className="text-[10px] font-semibold">
                          Cr <Money minor={line.debitMinor} currency={false} />
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <label className="emg-label" htmlFor="shell-reverse-date">
                {isEn ? "Reversal date" : "تاريخ العكس"}
              </label>
              <input
                id="shell-reverse-date"
                type="date" dir="ltr" aria-describedby="shell-reverse-date-fmt"
                className="emg-input num-tabular"
                value={reverseDate}
                onChange={(event) => {
                  setReverseDate(event.target.value);
                  setReverseError("");
                }}
              />
<DateFormatHint id="shell-reverse-date-fmt" />
            </div>
            <div>
              <label className="emg-label" htmlFor="shell-reverse-reason">
                {isEn ? "Reason (required)" : "سبب العكس (مطلوب)"}
              </label>
              <textarea
                id="shell-reverse-reason"
                className="emg-textarea"
                value={reverseReason}
                onChange={(event) => {
                  setReverseReason(event.target.value);
                  setReverseError("");
                }}
                placeholder={
                  isEn
                    ? "e.g. Correcting the account used for a supplier payment."
                    : "مثال: تصحيح الحساب المستخدم في سداد مورد."
                }
              />
            </div>
            {reverseError ? (
              <p className="emg-danger-text rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-2.5 text-xs font-semibold">
                <AlertTriangle size={13} aria-hidden="true" className="me-1 inline-block" />
                {reverseError}
              </p>
            ) : null}
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}
