import CodeText, { titleWithCode } from "@/components/common/CodeText";
import { useEffect, useMemo, useState } from "react";
import DateFormatHint from "@/components/common/DateFormatHint";
import {
  AlertTriangle,
  ArrowLeftRight,
  CalendarRange,
  Check,
  FileText,
  Lock,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import ConfirmModal from "@/components/common/ConfirmModal";
import { Money } from "@/components/common/Amount";
import { hasSamplePracticeEntries } from "@/engine/accountingEngine";
import { formatDateDDMMYYYY, formatDateTimeAR, formatPercent, todayISODate } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { JournalEntry, JournalLine } from "@/types/accounting";
import { TAX_TREATMENT_LABELS } from "@/config/emgConfig";
import type { TaxTreatment } from "@/types/domain";

/* ==========================================================================
   JournalEntriesList — posted & draft tabs, search, sample seeding,
   immutable posted detail drawer, and the Reversing Entry flow.
   ========================================================================== */

interface JournalEntriesListProps {
  api: AppApi;
  onEditDraft: (draft: JournalEntry) => void;
}

export default function JournalEntriesList({ api, onEditDraft }: JournalEntriesListProps) {
  const { state, isEn, showToast } = api;
  const readOnly = state.demoRole === "REVIEWER";

  const [tab, setTab] = useState<"posted" | "drafts">("posted");
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);
  const [reverseTarget, setReverseTarget] = useState<JournalEntry | null>(null);
  const [reverseDate, setReverseDate] = useState(todayISODate());
  const [reverseReason, setReverseReason] = useState("");
  const [reverseError, setReverseError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(queryInput), 150);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  const entries = state.journalEntries ?? [];
  const postedEntries = useMemo(
    () => entries.filter((entry) => entry.status === "posted"),
    [entries],
  );
  const draftEntries = useMemo(
    () => entries.filter((entry) => entry.status === "draft"),
    [entries],
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const source = tab === "posted" ? postedEntries : draftEntries;
    if (!normalized) return source;
    return source.filter((entry) => {
      const accountCodes = entry.lines.map((line) => line.accountCode).join(" ");
      const partyNames = entry.lines
        .map((line) => line.partyName ?? "")
        .join(" ");
      const haystack = [
        entry.entryNumber,
        entry.description,
        entry.referenceDoc ?? "",
        accountCodes,
        partyNames,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [query, tab, postedEntries, draftEntries]);

  const selectedEntry =
    selectedEntryId === null
      ? null
      : entries.find((entry) => entry.id === selectedEntryId) ?? null;

  const entryNumberById = (id: string | undefined): string => {
    if (!id) return "—";
    return entries.find((entry) => entry.id === id)?.entryNumber ?? id;
  };

  const handleSeed = () => {
    const result = api.seedSampleEntries();
    showToast(result.message, result.ok ? "success" : "error");
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    api.deleteJournalDraft(deleteTarget.id);
    showToast(
      isEn ? "Draft deleted" : "تم حذف المسودة",
      "success",
    );
    setDeleteTarget(null);
  };

  const openReverse = (entry: JournalEntry) => {
    // Close the detail drawer first so we never stack two drawers.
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
    if (
      (state.closedPeriods ?? []).includes(reverseDate.slice(0, 7))
    ) {
      setReverseError(
        isEn
          ? "Cannot reverse in a closed financial period."
          : "لا يمكن العكس في فترة مالية مغلقة.",
      );
      return;
    }
    if (reverseReason.trim().length < 3) {
      setReverseError(
        isEn ? "Write a reason of at least 3 characters." : "اكتب سببًا لا يقل عن 3 أحرف.",
      );
      return;
    }
    const result = api.reverseJournalEntry(
      reverseTarget.id,
      reverseDate,
      reverseReason,
    );
    if (!result.ok) {
      setReverseError(result.error ?? (isEn ? "Reversal failed." : "تعذر عكس القيد."));
      return;
    }
    showToast(
      isEn ? "Reversing entry posted" : "تم ترحيل قيد العكس",
      "success",
    );
    setReverseTarget(null);
    setSelectedEntryId(null);
  };

  const readOnlyCaption = isEn
    ? "Preview role REVIEWER is read-only — switch to STUDENT or OWNER from My Profile."
    : "معاينة دور REVIEWER للعرض فقط — بدّل إلى STUDENT أو OWNER من تبويب ملفي";

  const sampleSeeded = hasSamplePracticeEntries(entries);
  const activeCount = tab === "posted" ? postedEntries.length : draftEntries.length;

  return (
    <section className="emg-card overflow-hidden">
      <div className="emg-card-pad border-b border-[var(--emg-border)]">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="emg-section-title">
              <FileText size={17} aria-hidden="true" />
              {isEn ? "Journal entries" : "القيود اليومية"}
            </h2>
            <p className="mt-1 text-xs text-[var(--emg-muted)]">
              {isEn
                ? "Drafts auto-save silently; posted entries are immutable."
                : "المسودات تُحفظ تلقائيًا بصمت؛ القيود المرحّلة مقفولة."}
            </p>
          </div>
          <span className="num-tabular emg-badge" dir="ltr">
            {activeCount}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-1 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-1">
          <button
            type="button"
            onClick={() => setTab("posted")}
            aria-pressed={tab === "posted"}
            className={cn(
              "flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-[11px] font-bold transition-colors",
              tab === "posted"
                ? "bg-[var(--emg-brand)] text-white"
                : "text-[var(--emg-muted)]",
            )}
          >
            <Lock size={13} aria-hidden="true" />
            <span>
              {isEn ? "Posted" : "المرحّلة"}{" "}
              <span className="num-tabular" dir="ltr">
                ({postedEntries.length})
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab("drafts")}
            aria-pressed={tab === "drafts"}
            className={cn(
              "flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-[11px] font-bold transition-colors",
              tab === "drafts"
                ? "bg-[var(--emg-brand)] text-white"
                : "text-[var(--emg-muted)]",
            )}
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>
              {isEn ? "Drafts" : "المسودات"}{" "}
              <span className="num-tabular" dir="ltr">
                ({draftEntries.length})
              </span>
            </span>
          </button>
        </div>

        <div className="relative mt-2">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
          />
          <input
            className="emg-input pe-10"
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder={
              isEn
                ? "Search number, description, ref, account, party…"
                : "ابحث بالرقم أو الوصف أو المستند أو الحساب أو الطرف…"
            }
            aria-label={isEn ? "Search journal entries" : "بحث في القيود"}
          />
          {queryInput ? (
            <button
              type="button"
              className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--emg-muted)] hover:bg-[var(--emg-surface-alt)]"
              onClick={() => {
                setQueryInput("");
                setQuery("");
              }}
              aria-label={isEn ? "Clear search" : "مسح البحث"}
            >
              <X size={15} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          {sampleSeeded ? (
            <span className="emg-badge emg-badge-success">
              <Check size={11} aria-hidden="true" />
              {isEn ? "Sample entries already added" : "القيود التجريبية مضافة مسبقًا ✓"}
            </span>
          ) : (
            <button
              type="button"
              className="emg-btn emg-btn-secondary min-h-11 text-xs"
              onClick={handleSeed}
              disabled={readOnly}
            >
              <Sparkles size={14} aria-hidden="true" />
              {isEn ? "Insert 3 sample entries to explore" : "إدراج 3 قيود تجريبية للاستكشاف"}
            </button>
          )}
          {readOnly ? (
            <p className="max-w-[280px] text-[10px] leading-relaxed text-[var(--emg-muted)]">
              {readOnlyCaption}
            </p>
          ) : (
            <p className="text-[10px] text-[var(--emg-muted)]">
              {isEn
                ? "Samples insert 3 labelled posted entries."
                : "النماذج بتضيف 3 قيود مرحّلة موسومة."}
            </p>
          )}
        </div>
      </div>

      <div className="emg-card-pad">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-4 text-center">
            {tab === "posted" ? (
              <>
                <Lock size={24} aria-hidden="true" className="mx-auto text-[var(--emg-muted)]" />
                <p className="mt-2 text-sm font-bold text-[var(--emg-ink)]">
                  {query
                    ? isEn
                      ? "No posted entries match your search."
                      : "لا توجد قيود مرحّلة مطابقة للبحث."
                    : isEn
                      ? "No posted entries yet."
                      : "مفيش قيود مرحّلة لسه."}
                </p>
                <p className="mt-1 text-xs text-[var(--emg-muted)]">
                  {query
                    ? isEn
                      ? "Clear the search to see all entries."
                      : "امسح البحث لعرض كل القيود."
                    : isEn
                      ? "Create an entry above or insert the 3 sample entries."
                      : "أنشئ قيدًا من الأعلى أو أدرج القيود التجريبية الـ 3."}
                </p>
                {query ? (
                  <button
                    type="button"
                    className="emg-btn emg-btn-secondary mt-3"
                    onClick={() => {
                      setQueryInput("");
                      setQuery("");
                    }}
                  >
                    {isEn ? "Clear search" : "مسح البحث"}
                  </button>
                ) : null}
              </>
            ) : (
              <>
                <Sparkles size={24} aria-hidden="true" className="mx-auto text-[var(--emg-muted)]" />
                <p className="mt-2 text-sm font-bold text-[var(--emg-ink)]">
                  {query
                    ? isEn
                      ? "No drafts match your search."
                      : "لا توجد مسودات مطابقة للبحث."
                    : isEn
                      ? "No saved drafts yet."
                      : "مفيش مسودات محفوظة لسه."}
                </p>
                <p className="mt-1 text-xs text-[var(--emg-muted)]">
                  {query
                    ? isEn
                      ? "Clear the search to see all drafts."
                      : "امسح البحث لعرض كل المسودات."
                    : isEn
                      ? "Start typing above; the draft auto-saves silently."
                      : "ابدأ الكتابة فوق؛ المسودة بتتحفظ تلقائيًا بصمت."}
                </p>
              </>
            )}
          </div>
        ) : tab === "posted" ? (
          <ul className="space-y-2">
            {filtered.map((entry) => {
              const isSample = entry.sourceModule === "simulator";
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedEntryId(entry.id)}
                    className="emg-card w-full p-3 text-start transition-colors hover:border-[var(--emg-secondary)]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[var(--emg-ink)]">
                            <CodeText code={entry.entryNumber} />
                          </span>
                          <span className="num-tabular text-[11px] font-semibold text-[var(--emg-secondary)]" dir="ltr">
                            {formatDateDDMMYYYY(entry.dateISO)}
                          </span>
                          {isSample ? (
                            <span className="emg-badge emg-badge-gold">
                              <Sparkles size={10} aria-hidden="true" />
                              {isEn ? "Sample" : "نموذج"}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm font-bold text-[var(--emg-ink)]">
                          {entry.description || (isEn ? "Untitled entry" : "قيد بدون وصف")}
                        </p>
                        {entry.referenceDoc ? (
                          <p className="num-tabular mt-0.5 text-[10px] text-[var(--emg-muted)]" dir="ltr">
                            {entry.referenceDoc}
                          </p>
                        ) : null}
                      </div>
                      <div className="text-end">
                        <p className="text-[11px] font-semibold text-[var(--emg-muted)]">
                          {isEn ? "Dr" : "مدين"}:{" "}
                          <Money minor={entry.totalDebitMinor} currency={false} className="font-bold text-[var(--emg-ink)]" />
                        </p>
                        <p className="text-[11px] font-semibold text-[var(--emg-muted)]">
                          {isEn ? "Cr" : "دائن"}:{" "}
                          <Money minor={entry.totalCreditMinor} currency={false} className="font-bold text-[var(--emg-ink)]" />
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <span
                        className={cn(
                          "emg-badge",
                          entry.taxEnabledSnapshot ? "emg-badge-success" : "",
                        )}
                      >
                        <PercentIcon />
                        {entry.taxEnabledSnapshot
                          ? isEn
                            ? `Training tax: ${formatPercent(entry.taxRateSnapshot)}`
                            : `ضريبة تدريبية: ${formatPercent(entry.taxRateSnapshot)}`
                          : isEn
                            ? "No tax"
                            : "بدون ضريبة"}
                      </span>
                      <span className="emg-badge">
                        <Lock size={10} aria-hidden="true" />
                        {isEn ? "Posted (immutable)" : "مرحّل (غير قابل للتعديل)"}
                      </span>
                      {entry.reversedByEntryId ? (
                        <span className="emg-badge emg-badge-danger">
                          {isEn ? "Reversed by" : "معكوس بـ"}{" "}
                          <span className="num-tabular" dir="ltr">
                            {entryNumberById(entry.reversedByEntryId)}
                          </span>
                        </span>
                      ) : null}
                      {entry.reversesEntryId ? (
                        <span className="emg-badge emg-badge-contra">
                          <ArrowLeftRight size={10} aria-hidden="true" />
                          {isEn ? "Reverses" : "عكس القيد"}{" "}
                          <span className="num-tabular" dir="ltr">
                            {entryNumberById(entry.reversesEntryId)}
                          </span>
                        </span>
                      ) : null}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <ul className="space-y-2">
            {filtered.map((entry) => {
              const balanced =
                entry.totalDebitMinor > 0 &&
                entry.totalDebitMinor === entry.totalCreditMinor;
              return (
                <li
                  key={entry.id}
                  className="emg-card p-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="num-tabular text-[11px] font-semibold text-[var(--emg-secondary)]" dir="ltr">
                          {formatDateDDMMYYYY(entry.dateISO)}
                        </span>
                        <span
                          className={cn(
                            "emg-badge",
                            balanced ? "emg-badge-success" : "emg-badge-danger",
                          )}
                        >
                          {balanced ? (
                            <Check size={10} aria-hidden="true" />
                          ) : (
                            <AlertTriangle size={10} aria-hidden="true" />
                          )}
                          {balanced
                            ? isEn
                              ? "Balanced"
                              : "متوازن"
                            : isEn
                              ? "Unbalanced"
                              : "غير متوازن"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-bold text-[var(--emg-ink)]">
                        {entry.description || (isEn ? "Untitled draft" : "مسودة بدون وصف")}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--emg-muted)]">
                        <span className="num-tabular" dir="ltr">
                          {entry.lines.length}
                        </span>{" "}
                        {isEn ? "lines" : "سطر"} · {isEn ? "Dr" : "مدين"}{" "}
                        <Money minor={entry.totalDebitMinor} currency={false} /> ·{" "}
                        {isEn ? "Cr" : "دائن"}{" "}
                        <Money minor={entry.totalCreditMinor} currency={false} />
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        className="emg-btn emg-btn-secondary min-h-11 px-3 text-xs"
                        onClick={() => onEditDraft(entry)}
                        disabled={readOnly}
                      >
                        {isEn ? "Continue editing" : "استكمال التعديل"}
                      </button>
                      <button
                        type="button"
                        className="emg-icon-btn"
                        onClick={() => setDeleteTarget(entry)}
                        aria-label={isEn ? "Delete draft" : "حذف المسودة"}
                        disabled={readOnly}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Posted detail drawer */}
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
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => setSelectedEntryId(null)}
            >
              {isEn ? "Close" : "إغلاق"}
            </button>
            {selectedEntry ? (
              <ReverseAction
                entry={selectedEntry}
                readOnly={readOnly}
                readOnlyCaption={readOnlyCaption}
                isEn={isEn}
                reversedByEntryNumber={entryNumberById(selectedEntry.reversedByEntryId)}
                onReverse={() => openReverse(selectedEntry)}
              />
            ) : null}
          </div>
        }
      >
        {selectedEntry ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1">
              <span className="emg-badge">{formatDateDDMMYYYY(selectedEntry.dateISO)}</span>
              {selectedEntry.referenceDoc ? (
                <span className="num-tabular emg-badge" dir="ltr">
                  {selectedEntry.referenceDoc}
                </span>
              ) : null}
              <span className={cn("emg-badge", selectedEntry.taxEnabledSnapshot ? "emg-badge-success" : "")}>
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
                <CalendarRange size={13} aria-hidden="true" />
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
          </div>
        ) : null}
      </Drawer>

      {/* Delete draft confirmation */}
      <ConfirmModal
        open={deleteTarget !== null}
        title={isEn ? "Delete draft entry?" : "حذف مسودة القيد؟"}
        message={
          isEn
            ? `The draft "${deleteTarget?.description || "Untitled"}" will be permanently removed from this browser. Posted entries cannot be deleted.`
            : `هيتم حذف المسودة «${deleteTarget?.description || "بدون وصف"}» نهائيًا من المتصفح. القيود المرحّلة لا تُحذف.`
        }
        confirmLabel={isEn ? "Delete draft" : "حذف المسودة"}
        cancelLabel={isEn ? "Cancel" : "إلغاء"}
        tone="danger"
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />

      {/* Reversing entry drawer */}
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
            <button type="button" className="emg-btn emg-btn-primary" onClick={handleReverse}>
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

            <div className="overflow-hidden rounded-xl border border-[var(--emg-border)]">
              <table className="w-full border-collapse text-start">
                <thead>
                  <tr className="bg-[var(--emg-surface-alt)]">
                    <th className="px-2 py-1.5 text-[10px] font-bold text-[var(--emg-ink)]">
                      {isEn ? "Account" : "الحساب"}
                    </th>
                    <th className="px-2 py-1.5 text-center text-[10px] font-bold text-[var(--emg-ink)]">
                      {isEn ? "Original Dr/Cr" : "أصلي Dr/Cr"}
                    </th>
                    <th className="px-2 py-1.5 text-center text-[10px] font-bold text-[var(--emg-ink)]">
                      {isEn ? "Reversal Dr/Cr" : "عكسي Dr/Cr"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--emg-border)]">
                  {reverseTarget.lines.map((line) => (
                    <tr key={line.id} className="align-top">
                      <td className="px-2 py-1.5">
                        <p className="num-tabular text-[11px] font-bold text-[var(--emg-ink)]" dir="ltr">
                          {line.accountCode}
                        </p>
                        <p className="text-[10px] text-[var(--emg-muted)]">
                          {isEn ? "Account" : "حساب"} {line.accountCode}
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
                        <p className="text-[10px] font-semibold text-[var(--emg-ink)]">
                          Dr <Money minor={line.creditMinor} currency={false} />
                        </p>
                        <p className="text-[10px] font-semibold text-[var(--emg-ink)]">
                          Cr <Money minor={line.debitMinor} currency={false} />
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div>
              <label className="emg-label" htmlFor="reverse-date">
                {isEn ? "Reversal date" : "تاريخ العكس"}
              </label>
              <input
                id="reverse-date"
                type="date" dir="ltr" aria-describedby="reverse-date-fmt"
                className="emg-input num-tabular"
                value={reverseDate}
                onChange={(event) => {
                  setReverseDate(event.target.value);
                  setReverseError("");
                }}
              />
<DateFormatHint id="reverse-date-fmt" />
            </div>
            <div>
              <label className="emg-label" htmlFor="reverse-reason">
                {isEn ? "Reason (required)" : "سبب العكس (مطلوب)"}
              </label>
              <textarea
                id="reverse-reason"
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
                ⚠ {reverseError}
              </p>
            ) : null}
          </div>
        ) : null}
      </Drawer>
    </section>
  );
}

function PercentIcon() {
  return (
    <svg
      width={10}
      height={10}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1={19} y1={5} x2={5} y2={19} />
      <circle cx={6.5} cy={6.5} r={2.5} />
      <circle cx={17.5} cy={17.5} r={2.5} />
    </svg>
  );
}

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
        <div className="flex flex-wrap gap-1">
          {line.partyType && line.partyName ? (
            <span className="emg-badge">
              {isEn
                ? `${line.partyType}: ${line.partyName}`
                : `${line.partyType}: ${line.partyName}`}
            </span>
          ) : null}
        </div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2">
          <p className="text-[10px] text-[var(--emg-muted)]">{isEn ? "Debit · Dr" : "مدين · Dr"}</p>
          <Money minor={line.debitMinor} currency={false} className="text-xs font-bold" />
        </div>
        <div className="rounded-lg bg-[var(--emg-surface-alt)] p-2">
          <p className="text-[10px] text-[var(--emg-muted)]">{isEn ? "Credit · Cr" : "دائن · Cr"}</p>
          <Money minor={line.creditMinor} currency={false} className="text-xs font-bold" />
        </div>
      </div>
    </div>
  );
}

function ReverseAction({
  entry,
  readOnly,
  readOnlyCaption,
  isEn,
  reversedByEntryNumber,
  onReverse,
}: {
  entry: JournalEntry;
  readOnly: boolean;
  readOnlyCaption: string;
  isEn: boolean;
  reversedByEntryNumber: string;
  onReverse: () => void;
}) {
  if (entry.reversedByEntryId) {
    return (
      <span className="emg-badge emg-badge-danger">
        <Lock size={10} aria-hidden="true" />
        {isEn ? "Already reversed" : "تم العكس بالفعل"} ·{" "}
        <span className="num-tabular" dir="ltr">
          {reversedByEntryNumber}
        </span>
      </span>
    );
  }
  if (readOnly) {
    return (
      <p className="max-w-[260px] text-[10px] leading-relaxed text-[var(--emg-muted)]">
        {readOnlyCaption}
      </p>
    );
  }
  return (
    <button type="button" className="emg-btn emg-btn-primary" onClick={onReverse}>
      <ArrowLeftRight size={15} aria-hidden="true" />
      {isEn ? "Reverse entry" : "عكس القيد"}
    </button>
  );
}
