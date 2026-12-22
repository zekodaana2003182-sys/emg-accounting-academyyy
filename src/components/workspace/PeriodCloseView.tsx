import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Lock,
  RotateCcw,
  Unlock,
} from "lucide-react";
import ConfirmModal from "@/components/common/ConfirmModal";
import Drawer from "@/components/common/Drawer";
import { Money } from "@/components/common/Amount";
import {
  BASELINE_ACCOUNTS,
  RESERVED_EXPANSION_ACCOUNTS,
} from "@/config/emgConfig";
import {
  previewPeriodClose,
} from "@/engine/financialStatements";
import { formatMoneyMinor, todayISODate } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { Account } from "@/types/domain";

/* ==========================================================================
   PeriodCloseView — pre-close checklist, closing entry preview, close/lock,
   and safe reopen flow (OWNER / ADMIN only, with linked reversal).
   ========================================================================== */

interface PeriodCloseViewProps {
  api: AppApi;
  onGoToJournal?: () => void;
  onViewClosingEntry?: (entryId: string) => void;
}

export default function PeriodCloseView({
  api,
  onGoToJournal,
  onViewClosingEntry,
}: PeriodCloseViewProps) {
  const { state, isEn } = api;
  const [periodKey, setPeriodKey] = useState(() => {
    const entries = state.journalEntries ?? [];
    const months = Array.from(
      new Set(entries.map((entry) => entry.dateISO.slice(0, 7))),
    ).sort();
    return months[months.length - 1] ?? todayISODate().slice(0, 7);
  });
  const [confirmClose, setConfirmClose] = useState(false);
  const [reopenOpen, setReopenOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState("");
  const [reopenError, setReopenError] = useState("");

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

  const preview = useMemo(
    () =>
      previewPeriodClose(
        periodKey,
        accounts,
        state.journalEntries ?? [],
        state.closedPeriods ?? [],
      ),
    [periodKey, accounts, state.journalEntries, state.closedPeriods],
  );

  const months = useMemo(() => {
    const set = new Set<string>();
    for (const entry of state.journalEntries ?? []) {
      set.add(entry.dateISO.slice(0, 7));
    }
    for (const period of state.closedPeriods ?? []) set.add(period);
    set.add(todayISODate().slice(0, 7));
    return Array.from(set).sort();
  }, [state.journalEntries, state.closedPeriods]);

  const closedPeriods = state.closedPeriods ?? [];
  const closingEntry = preview.closingEntry;

  const handleClose = () => {
    const result = api.closePeriodWithEntry(periodKey);
    if (!result.ok) {
      api.showToast(
        result.error ?? (isEn ? "Could not close the period." : "تعذر إقفال الفترة."),
        "error",
      );
      return;
    }
    api.showToast(
      isEn ? `Period ${periodKey} closed` : `تم إقفال الفترة ${periodKey}`,
      "success",
    );
    setConfirmClose(false);
  };

  const handleReopen = () => {
    if (reopenReason.trim().length < 5) {
      setReopenError(
        isEn
          ? "Write a reason of at least 5 characters."
          : "اكتب سببًا واضحًا (5 أحرف على الأقل).",
      );
      return;
    }
    const result = api.reopenPeriod(periodKey, reopenReason);
    if (!result.ok) {
      setReopenError(result.error ?? (isEn ? "Could not reopen." : "تعذر إعادة الفتح."));
      return;
    }
    api.showToast(
      isEn ? `Period ${periodKey} reopened` : `تم إعادة فتح الفترة ${periodKey}`,
      "success",
    );
    setReopenOpen(false);
    setReopenReason("");
    setReopenError("");
  };

  return (
    <section className="emg-card emg-card-pad">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="emg-section-title">
            <Lock size={17} aria-hidden="true" />
            {isEn ? "Period close & lock" : "إقفال الفترة"}
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "In real companies, closing locks a month. Posted entries inside closed periods stay locked; reopening requires a reason and creates a linked reversal of the closing entry."
              : "في الشركات الحقيقية، إقفال الشهر يقفله. القيود داخل الشهر المقفول تبقى مقفولة، وإعادة الفتح تحتاج سببًا وتنشئ قيدًا عكسيًا مرتبطًا بقيد الإقفال."}
          </p>
        </div>
        <span
          className={cn(
            "emg-badge",
            preview.isClosed ? "emg-badge-danger" : "emg-badge-success",
          )}
        >
          {preview.isClosed ? (
            <Lock size={11} aria-hidden="true" />
          ) : (
            <Unlock size={11} aria-hidden="true" />
          )}
          {preview.isClosed
            ? isEn
              ? "Closed"
              : "مقفلة 🔒"
            : isEn
              ? "Open"
              : "مفتوحة"}
        </span>
      </div>

      <div className="mt-3 max-w-xs">
        <label className="emg-label" htmlFor="close-period">
          {isEn ? "Month" : "الشهر"}
        </label>
        <select
          id="close-period"
          className="emg-select"
          value={periodKey}
          onChange={(event) => setPeriodKey(event.target.value)}
        >
          {months.map((month) => (
            <option key={month} value={month}>
              {month}
              {closedPeriods.includes(month)
                ? isEn
                  ? " 🔒"
                  : " 🔒"
                : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
        <p className="text-xs font-bold text-[var(--emg-ink)]">
          {isEn ? "Pre-close checklist" : "قائمة التحقق قبل الإقفال"}
        </p>
        <ul className="mt-2 space-y-1.5 text-[11px]">
          <li className="flex items-center gap-1.5">
            {preview.isBalanced ? (
              <Check size={13} aria-hidden="true" className="text-[var(--emg-success)]" />
            ) : (
              <AlertTriangle size={13} aria-hidden="true" className="text-[var(--emg-danger-text)]" />
            )}
            <span>
              {isEn
                ? `Trial balance balanced (diff ${formatMoneyMinor(preview.diffMinor)})`
                : `ميزان المراجعة متوازن (الفرق ${formatMoneyMinor(preview.diffMinor)})`}
            </span>
          </li>
          <li className="flex items-center gap-1.5">
            {preview.draftCount === 0 ? (
              <Check size={13} aria-hidden="true" className="text-[var(--emg-success)]" />
            ) : (
              <AlertTriangle size={13} aria-hidden="true" className="text-[var(--emg-warning)]" />
            )}
            <span>
              {isEn
                ? `Drafts in period: ${preview.draftCount}`
                : `مسودات في الفترة: ${preview.draftCount}`}
            </span>
            {preview.draftCount > 0 && onGoToJournal ? (
              <button
                type="button"
                className="emg-btn emg-btn-secondary min-h-11 px-2 text-[10px]"
                onClick={onGoToJournal}
              >
                {isEn ? "Open drafts" : "افتح المسودات"}
              </button>
            ) : null}
          </li>
          <li className="flex items-center gap-1.5">
            <Check size={13} aria-hidden="true" className="text-[var(--emg-success)]" />
            <span>
              {isEn
                ? `Review net income/loss before closing: ${formatMoneyMinor(preview.netIncomeMinor)}`
                : `راجع صافي الربح/الخسارة قبل الترحيل: ${formatMoneyMinor(preview.netIncomeMinor)}`}
            </span>
          </li>
          <li className="flex items-center gap-1.5">
            {preview.isClosed ? (
              <Lock size={13} aria-hidden="true" className="text-[var(--emg-danger-text)]" />
            ) : (
              <Unlock size={13} aria-hidden="true" className="text-[var(--emg-success)]" />
            )}
            <span>
              {preview.isClosed
                ? isEn
                  ? "Period is closed"
                  : "الفترة مقفلة"
                : isEn
                  ? "Period is open"
                  : "الفترة مفتوحة"}
            </span>
          </li>
        </ul>
        {preview.blockers.length > 0 ? (
          <p className="mt-2 text-[11px] font-semibold text-[var(--emg-danger-text)]">
            ⚠ {preview.blockers.join(" • ")}
          </p>
        ) : null}
      </div>

      <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
        <p className="text-xs font-bold text-[var(--emg-ink)]">
          {isEn ? "Automated closing entry preview" : "معاينة قيد الإقفال الآلي"}
        </p>
        {preview.closingEntry ? (
          <div className="mt-2 space-y-1">
            {preview.closingEntry.lines.map((line) => (
              <div
                key={line.id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--emg-border)] py-1.5 last:border-0"
              >
                <span className="text-[11px]">
                  <span className="num-tabular font-bold" dir="ltr">
                    {line.accountCode}
                  </span>{" "}
                  {line.lineMemo}
                </span>
                {line.debitMinor > 0 ? (
                  <span className="num-tabular text-[11px] font-semibold text-[var(--emg-success)]" dir="ltr">
                    Dr {formatMoneyMinor(line.debitMinor)}
                  </span>
                ) : (
                  <span className="num-tabular text-[11px] font-semibold text-[var(--emg-brand)]" dir="ltr">
                    Cr {formatMoneyMinor(line.creditMinor)}
                  </span>
                )}
              </div>
            ))}
            <p className="num-tabular text-[10px] text-[var(--emg-muted)]" dir="ltr">
              {isEn ? "Entry" : "القيد"}: {preview.closingEntryNumber} · Dr{" "}
              <Money minor={preview.totalDebitMinor} currency={false} /> / Cr{" "}
              <Money minor={preview.totalCreditMinor} currency={false} />
            </p>
          </div>
        ) : (
          <p className="mt-2 text-xs text-[var(--emg-muted)]">
            {isEn
              ? "Revenue and expense balances are already zero — the period can be locked cleanly without an entry."
              : "أرصدة الإيرادات والمصروفات صفرية بالفعل — يمكن إقفال الفترة بدون قيد إضافي."}
          </p>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {!preview.isClosed ? (
          <button
            type="button"
            className="emg-btn emg-btn-primary"
            onClick={() => setConfirmClose(true)}
            disabled={!preview.canClose || state.demoRole === "REVIEWER"}
          >
            <Lock size={15} aria-hidden="true" />
            {isEn ? "Close period & post closing entry" : "إقفال الفترة وترحيل قيد الإقفال"}
          </button>
        ) : (
          <>
            <span className="emg-badge emg-badge-danger">
              <Lock size={11} aria-hidden="true" />
              {isEn ? "Closed" : "مقفلة"} 🔒
            </span>
            {closingEntry && (
              <button
                type="button"
                className="emg-btn emg-btn-secondary"
                onClick={() => {
                  if (onViewClosingEntry) onViewClosingEntry(closingEntry.id);
                }}
              >
                <FileTextIcon />
                {isEn ? `View ${closingEntry.entryNumber}` : `عرض ${closingEntry.entryNumber}`}
              </button>
            )}
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => setReopenOpen(true)}
              disabled={
                state.demoRole !== "OWNER" && state.demoRole !== "ADMIN"
              }
            >
              <RotateCcw size={15} aria-hidden="true" />
              {isEn ? "Reopen period (OWNER / ADMIN)" : "إعادة فتح الفترة (OWNER / ADMIN فقط)"}
            </button>
          </>
        )}
      </div>

      {preview.isClosed &&
        state.demoRole !== "OWNER" &&
        state.demoRole !== "ADMIN" ? (
        <p className="emg-banner-info mt-2">
          {isEn
            ? "Reopening is available to OWNER or ADMIN only."
            : "إعادة الفتح متاحة لدور OWNER أو ADMIN فقط."}
        </p>
      ) : null}

      <div className="mt-3">
        <p className="emg-label">{isEn ? "Closed periods history" : "سجل الفترات المقفلة"}</p>
        {closedPeriods.length === 0 ? (
          <p className="text-xs text-[var(--emg-muted)]">
            {isEn ? "No closed periods yet." : "مفيش فترات مقفلة لسه."}
          </p>
        ) : (
          <ul className="space-y-1">
            {[...closedPeriods].sort().reverse().map((period) => {
              const closing = preview.closingEntry;
              return (
                <li
                  key={period}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--emg-border)] px-2.5 py-1.5 text-[11px]"
                >
                  <span className="num-tabular font-semibold" dir="ltr">
                    {period}
                  </span>
                  <span className="emg-badge emg-badge-danger">
                    <Lock size={10} aria-hidden="true" />
                    {isEn ? "Closed" : "مقفلة"}
                  </span>
                  {closing ? (
                    <span className="num-tabular text-[10px] text-[var(--emg-muted)]" dir="ltr">
                      {closing.entryNumber}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <ConfirmModal
        open={confirmClose}
        title={isEn ? "Close this period?" : "إقفال هذه الفترة؟"}
        message={
          isEn
            ? `Period ${periodKey} will be locked and the automated closing entry will be posted. Posted entries inside the closed month stay locked.`
            : `الفترة ${periodKey} هتتقفل وحيتم ترحيل قيد الإقفال الآلي. القيود داخل الشهر المقفول هتفضل مقفولة.`
        }
        confirmLabel={isEn ? "Close period" : "إقفال الفترة"}
        cancelLabel={isEn ? "Cancel" : "إلغاء"}
        tone="primary"
        onConfirm={handleClose}
        onClose={() => setConfirmClose(false)}
      />

      <Drawer
        open={reopenOpen}
        onClose={() => setReopenOpen(false)}
        title={isEn ? "Reopen period" : "إعادة فتح الفترة"}
        subtitle={periodKey}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => setReopenOpen(false)}
            >
              {isEn ? "Cancel" : "إلغاء"}
            </button>
            <button
              type="button"
              className="emg-btn emg-btn-primary"
              onClick={handleReopen}
            >
              <RotateCcw size={15} aria-hidden="true" />
              {isEn ? "Reopen period" : "إعادة الفتح"}
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="emg-banner-info">
            {isEn
              ? "Reopening requires a written reason (at least 5 characters). A linked reversing entry will be created for the closing entry so Retained Earnings and revenue/expense accounts restore cleanly without deleting any immutable posted entry."
              : "إعادة الفتح تتطلب سببًا مكتوبًا (5 أحرف على الأقل). حيتم إنشاء قيد عكسي مرتبط بقيد الإقفال عشان ترجع الأرباح المحتجزة وحسابات الإيرادات والمصروفات صح من غير حذف أي قيد مقفول."}
          </p>
          <div>
            <label className="emg-label" htmlFor="reopen-reason">
              {isEn ? "Reason (required)" : "سبب إعادة الفتح (مطلوب)"}
            </label>
            <textarea
              id="reopen-reason"
              className="emg-textarea"
              value={reopenReason}
              onChange={(event) => {
                setReopenReason(event.target.value);
                setReopenError("");
              }}
              placeholder={
                isEn
                  ? "e.g. Error found in January closing entry."
                  : "مثال: وجدنا خطأ في قيد إقفال يناير."
              }
            />
          </div>
          {reopenError ? (
            <p className="emg-danger-text rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-2.5 text-xs font-semibold">
              <AlertTriangle size={13} aria-hidden="true" className="me-1 inline-block" />
              {reopenError}
            </p>
          ) : null}
        </div>
      </Drawer>
    </section>
  );
}

function FileTextIcon() {
  return (
    <svg
      width={13}
      height={13}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}
