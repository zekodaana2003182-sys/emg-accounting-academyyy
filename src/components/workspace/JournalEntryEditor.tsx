import CodeText from "@/components/common/CodeText";
import { useCallback, useEffect, useMemo, useState } from "react";
import DateFormatHint from "@/components/common/DateFormatHint";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Lightbulb,
  Percent,
  Plus,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import AccountPicker from "@/components/workspace/AccountPicker";
import { Money } from "@/components/common/Amount";
import {
  BASELINE_ACCOUNTS,
  CATEGORY_META,
  STATEMENT_LABELS,
  TAX_DISCLAIMER_AR,
  TAX_TREATMENT_LABELS,
} from "@/config/emgConfig";
import {
  addMinor,
  calculateTrainingTaxBreakdown,
  getUsableAccountsForJournal,
  RESERVED_TAX_NOTE_AR,
  validateJournalEntryForPost,
} from "@/engine/accountingEngine";
import { toneText } from "@/data/onboardingContent";
import { getFeedback, pickEgyptianFeedback } from "@/data/egyptianFeedback";
import { formatMoneyMinor, parseMoneyToMinor, todayISODate } from "@/utils/money";
import { createId } from "@/utils/helpers";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type {
  JournalEntry,
  JournalLine,
  JournalValidationResult,
  PartyType,
} from "@/types/accounting";
import type { TaxTreatment } from "@/types/domain";

/* ==========================================================================
   JournalEntryEditor — desktop split view + 360px mobile stacked cards.
   - Integer-only amounts (piastres) with Arabic digit input support.
   - 250ms silent draft auto-save (no audit spam); explicit audit on save.
   - Sticky live balance bar, optional training tax helper, hard validation.
   ========================================================================== */

interface EditorLine extends JournalLine {
  debitInput: string;
  creditInput: string;
  mobileSide: "debit" | "credit";
  partyOpen: boolean;
}

interface JournalEntryEditorProps {
  api: AppApi;
  initialDraft: JournalEntry | null;
  onReset: () => void;
  onPosted: () => void;
}

const TONE_REMINDER: { colleague: string; calm_lecturer: string; direct_pro: string } = {
  colleague: "لو القيد مش متوازن، بص على السطور من الأول — غالبًا نسيان طرف.",
  calm_lecturer:
    "قبل الترحيل، تأكد من تساوي مجموع المدين مع مجموع الدائن وتطابق الحسابات مع دليل الحسابات.",
  direct_pro: "Check Dr total = Cr total, every account active, before posting.",
};

function createEditorLine(): EditorLine {
  return {
    id: createId("line"),
    accountCode: "",
    debitMinor: 0,
    creditMinor: 0,
    lineMemo: "",
    debitInput: "",
    creditInput: "",
    mobileSide: "debit",
    partyOpen: false,
  };
}

function toEditorLine(line: JournalLine): EditorLine {
  const hasDebit = line.debitMinor > 0;
  const hasCredit = line.creditMinor > 0;
  return {
    ...line,
    debitInput: hasDebit ? formatMoneyMinor(line.debitMinor, { showCurrency: false }) : "",
    creditInput: hasCredit ? formatMoneyMinor(line.creditMinor, { showCurrency: false }) : "",
    mobileSide: hasCredit && !hasDebit ? "credit" : "debit",
    partyOpen: false,
  };
}

export default function JournalEntryEditor({
  api,
  initialDraft,
  onReset,
  onPosted,
}: JournalEntryEditorProps) {
  const { state, isEn } = api;
  const readOnly = state.demoRole === "REVIEWER";

  const [dateISO, setDateISO] = useState(initialDraft?.dateISO ?? todayISODate());
  const [description, setDescription] = useState(initialDraft?.description ?? "");
  const [referenceDoc, setReferenceDoc] = useState(initialDraft?.referenceDoc ?? "");
  const [attachmentsMeta, setAttachmentsMeta] = useState<string[]>(
    initialDraft?.attachmentsMeta ?? [],
  );
  const [lines, setLines] = useState<EditorLine[]>(
    initialDraft
      ? initialDraft.lines.map(toEditorLine)
      : [createEditorLine(), createEditorLine()],
  );
  const [entryId, setEntryId] = useState(initialDraft?.id ?? createId("je"));
  const [idempotencyKey, setIdempotencyKey] = useState(
    initialDraft?.idempotencyKey ?? createId("idem"),
  );
  const [createdAt, setCreatedAt] = useState(
    initialDraft?.createdAt ?? new Date().toISOString(),
  );
  const [hasUserEdited, setHasUserEdited] = useState(false);
  const [lastAutoSavedAt, setLastAutoSavedAt] = useState<Date | null>(
    initialDraft ? new Date(initialDraft.updatedAt) : null,
  );
  const [showValidation, setShowValidation] = useState(false);
  const [balanceWarning] = useState(() => pickEgyptianFeedback("balanceError"));
  const [validation, setValidation] = useState<JournalValidationResult | null>(null);
  const [selectedAccountCode, setSelectedAccountCode] = useState(
    initialDraft?.lines.find((line) => line.accountCode)?.accountCode ?? "",
  );

  const [taxMode, setTaxMode] = useState<"exclusive" | "inclusive">("exclusive");
  const [taxTreatment, setTaxTreatment] = useState<TaxTreatment>(
    state.taxConfig.defaultTreatment,
  );
  const [taxBaseInput, setTaxBaseInput] = useState("");
  const [taxSide, setTaxSide] = useState<"sales" | "purchases">("sales");
  const [taxError, setTaxError] = useState("");
  /* Ids of the lines generated by the tax helper, so adding again (after editing
     the base amount) REPLACES them instead of duplicating tax lines. */
  const [taxHelperLineIds, setTaxHelperLineIds] = useState<string[]>([]);

  const allAccounts = useMemo(
    () => [...BASELINE_ACCOUNTS, ...(state.customAccounts ?? [])],
    [state.customAccounts],
  );
  const usableAccounts = useMemo(
    () => getUsableAccountsForJournal(allAccounts, state.taxConfig),
    [allAccounts, state.taxConfig],
  );

  const amountError = useMemo(
    () =>
      lines.some((line) => {
        const debitInvalid =
          line.debitInput.trim() !== "" && parseMoneyToMinor(line.debitInput) === null;
        const creditInvalid =
          line.creditInput.trim() !== "" && parseMoneyToMinor(line.creditInput) === null;
        return debitInvalid || creditInvalid;
      }),
    [lines],
  );

  const totals = useMemo(() => {
    let debit = 0;
    let credit = 0;
    for (const line of lines) {
      if (Number.isSafeInteger(line.debitMinor) && line.debitMinor > 0) {
        debit = addMinor(debit, line.debitMinor);
      }
      if (Number.isSafeInteger(line.creditMinor) && line.creditMinor > 0) {
        credit = addMinor(credit, line.creditMinor);
      }
    }
    return { debit, credit, difference: debit - credit };
  }, [lines]);

  const isBalanced = totals.debit > 0 && totals.debit === totals.credit;

  const buildDraft = useCallback((): JournalEntry => {
    const safeLines: JournalLine[] = lines.map((line) => ({
      id: line.id,
      accountCode: line.accountCode,
      debitMinor:
        Number.isSafeInteger(line.debitMinor) && line.debitMinor > 0 ? line.debitMinor : 0,
      creditMinor:
        Number.isSafeInteger(line.creditMinor) && line.creditMinor > 0 ? line.creditMinor : 0,
      lineMemo: line.lineMemo.trim(),
      partyType: line.partyType,
      partyName: line.partyName?.trim() || undefined,
    }));
    let totalDebit = 0;
    let totalCredit = 0;
    for (const line of safeLines) {
      totalDebit = addMinor(totalDebit, line.debitMinor);
      totalCredit = addMinor(totalCredit, line.creditMinor);
    }
    return {
      id: entryId,
      entryNumber: "JE-DRAFT",
      dateISO,
      description: description.trim(),
      referenceDoc: referenceDoc.trim() || undefined,
      status: "draft",
      lines: safeLines,
      idempotencyKey,
      totalDebitMinor: totalDebit,
      totalCreditMinor: totalCredit,
      taxEnabledSnapshot: false,
      taxRateSnapshot: 0,
      taxTreatmentSnapshot: "none",
      periodKey: dateISO.slice(0, 7),
      createdAt,
      updatedAt: new Date().toISOString(),
      sourceModule: "manual",
      attachmentsMeta: attachmentsMeta.length ? attachmentsMeta : undefined,
    };
  }, [
    lines,
    dateISO,
    description,
    referenceDoc,
    attachmentsMeta,
    entryId,
    idempotencyKey,
    createdAt,
  ]);

  const uiValidation = useMemo(
    () =>
      validateJournalEntryForPost(
        buildDraft(),
        state.journalEntries ?? [],
        allAccounts,
        state.taxConfig,
        state.closedPeriods ?? [],
      ),
    [
      buildDraft,
      state.journalEntries,
      state.closedPeriods,
      state.taxConfig,
      allAccounts,
    ],
  );

  const canPost = uiValidation.valid && !readOnly;

  useEffect(() => {
    if (readOnly) return;
    if (!hasUserEdited) return;
    if (amountError) return;
    const hasContent =
      description.trim().length > 0 ||
      lines.some((line) => line.debitMinor > 0 || line.creditMinor > 0);
    if (!hasContent) return;

    const timer = window.setTimeout(() => {
      api.saveJournalDraft(buildDraft(), { logAudit: false });
      setLastAutoSavedAt(new Date());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [
    readOnly,
    hasUserEdited,
    amountError,
    description,
    lines,
    dateISO,
    referenceDoc,
    attachmentsMeta,
    api.saveJournalDraft,
    buildDraft,
  ]);

  const markEdited = () => setHasUserEdited(true);

  const updateTextField = (
    field: "description" | "referenceDoc" | "dateISO",
    value: string,
  ) => {
    if (field === "description") setDescription(value);
    if (field === "referenceDoc") setReferenceDoc(value);
    if (field === "dateISO") setDateISO(value);
    markEdited();
  };

  const updateAttachments = (value: string) => {
    setAttachmentsMeta(value.trim() ? [value] : []);
    markEdited();
  };

  const updateLine = (lineId: string, patch: Partial<EditorLine>) => {
    setLines((previous) =>
      previous.map((line) => (line.id === lineId ? { ...line, ...patch } : line)),
    );
    markEdited();
  };

  const setLineAccount = (lineId: string, code: string) => {
    updateLine(lineId, { accountCode: code });
    setSelectedAccountCode(code);
  };

  const setLineAmount = (lineId: string, side: "debit" | "credit", raw: string) => {
    const parsed = parseMoneyToMinor(raw);
    setLines((previous) =>
      previous.map((line) => {
        if (line.id !== lineId) return line;
        if (parsed === null) {
          return side === "debit"
            ? {
                ...line,
                debitInput: raw,
                debitMinor: 0,
                creditInput: "",
                creditMinor: 0,
                mobileSide: "debit",
              }
            : {
                ...line,
                creditInput: raw,
                creditMinor: 0,
                debitInput: "",
                debitMinor: 0,
                mobileSide: "credit",
              };
        }
        return side === "debit"
          ? {
              ...line,
              debitInput: raw,
              debitMinor: parsed,
              creditInput: "",
              creditMinor: 0,
              mobileSide: "debit",
            }
          : {
              ...line,
              creditInput: raw,
              creditMinor: parsed,
              debitInput: "",
              debitMinor: 0,
              mobileSide: "credit",
            };
      }),
    );
    markEdited();
  };

  const setLineSide = (lineId: string, side: "debit" | "credit") => {
    updateLine(lineId, { mobileSide: side });
  };

  const blurAmount = (lineId: string, side: "debit" | "credit") => {
    setLines((previous) =>
      previous.map((line) => {
        if (line.id !== lineId) return line;
        const raw = side === "debit" ? line.debitInput : line.creditInput;
        const parsed = parseMoneyToMinor(raw);
        if (parsed === null) return line;
        return side === "debit"
          ? { ...line, debitInput: formatMoneyMinor(parsed, { showCurrency: false }) }
          : { ...line, creditInput: formatMoneyMinor(parsed, { showCurrency: false }) };
      }),
    );
  };

  const addLine = () => {
    if (readOnly) return;
    setLines((previous) => [...previous, createEditorLine()]);
    markEdited();
  };

  const removeLine = (lineId: string) => {
    if (readOnly) return;
    setLines((previous) => previous.filter((line) => line.id !== lineId));
    markEdited();
  };

  const toggleParty = (lineId: string) => {
    setLines((previous) =>
      previous.map((line) =>
        line.id === lineId ? { ...line, partyOpen: !line.partyOpen } : line,
      ),
    );
    markEdited();
  };

  const setPartyField = (
    lineId: string,
    field: "partyType" | "partyName",
    value: string,
  ) => {
    if (field === "partyType") {
      updateLine(lineId, { partyType: value as PartyType });
    } else {
      updateLine(lineId, { partyName: value });
    }
  };

  const resetToFreshDraft = () => {
    setDateISO(todayISODate());
    setDescription("");
    setReferenceDoc("");
    setAttachmentsMeta([]);
    setLines([createEditorLine(), createEditorLine()]);
    setTaxHelperLineIds([]);
    setEntryId(createId("je"));
    setIdempotencyKey(createId("idem"));
    setCreatedAt(new Date().toISOString());
    setHasUserEdited(false);
    setLastAutoSavedAt(null);
    setShowValidation(false);
    setValidation(null);
    setSelectedAccountCode("");
    setTaxBaseInput("");
    setTaxError("");
  };

  const handleSaveDraft = () => {
    if (readOnly) return;
    if (amountError) {
      setShowValidation(true);
      setValidation(uiValidation);
      api.showToast(
        isEn ? "Fix invalid amount fields first." : "راجع حقول المبالغ غير الصالحة أولاً.",
        "error",
      );
      return;
    }
    api.saveJournalDraft(buildDraft(), { logAudit: true });
    setLastAutoSavedAt(new Date());
    setHasUserEdited(true);
    api.showToast(isEn ? "Draft saved" : "تم حفظ المسودة", "success");
  };

  const handlePost = () => {
    if (readOnly) {
      api.showToast(
        isEn
          ? "Preview role REVIEWER is read-only."
          : "معاينة دور REVIEWER للعرض فقط.",
        "error",
      );
      return;
    }
    if (!uiValidation.valid) {
      setShowValidation(true);
      setValidation(uiValidation);
      api.showToast(
        `${getFeedback(totals.difference !== 0 ? "balanceError" : "wrong", state.explanationTone, isEn)} ${uiValidation.issues[0]?.messageAr ?? (isEn ? "Fix the entry before posting." : "راجع القيد قبل الترحيل.")}`,
        "error",
      );
      return;
    }
    const result = api.postJournalDraft(buildDraft(), taxTreatment);
    if (!result.ok) {
      if (result.validation) {
        setValidation(result.validation);
        setShowValidation(true);
      }
      api.showToast(
        result.validation?.issues[0]?.messageAr ??
          (isEn ? "Cannot post this entry." : "لا يمكن ترحيل القيد."),
        "error",
      );
      return;
    }
    api.showToast(`${getFeedback("correct", state.explanationTone, isEn)} ${isEn ? "The journal entry was posted in balance." : "تم ترحيل القيد متوازنًا."}`, "success");
    resetToFreshDraft();
    onPosted();
  };

  const taxBaseMinor = useMemo(() => parseMoneyToMinor(taxBaseInput), [taxBaseInput]);
  const taxBreakdown = useMemo(() => {
    if (taxBaseMinor === null || taxBaseMinor <= 0) return null;
    try {
      return calculateTrainingTaxBreakdown(
        taxBaseMinor,
        state.taxConfig.defaultRatePercent,
        taxMode,
      );
    } catch {
      return null;
    }
  }, [taxBaseMinor, taxMode, state.taxConfig.defaultRatePercent]);

  const addTaxLines = () => {
    if (readOnly) return;
    if (!taxBreakdown) {
      setTaxError(isEn ? "Enter a valid positive base amount." : "اكتب مبلغًا صحيحًا أكبر من صفر.");
      return;
    }
    const { netMinor, taxMinor, grossMinor } = taxBreakdown;
    if (taxMinor === 0) {
      setTaxError(
        isEn ? "The tax amount is zero at the current rate." : "قيمة الضريبة صفر عند النسبة الحالية.",
      );
      return;
    }
    const makeLine = (
      accountCode: string,
      debitMinor: number,
      creditMinor: number,
      lineMemo: string,
    ): EditorLine => ({
      ...createEditorLine(),
      accountCode,
      debitMinor,
      creditMinor,
      debitInput: debitMinor > 0 ? formatMoneyMinor(debitMinor, { showCurrency: false }) : "",
      creditInput:
        creditMinor > 0 ? formatMoneyMinor(creditMinor, { showCurrency: false }) : "",
      mobileSide: debitMinor > 0 ? "debit" : "credit",
      lineMemo,
    });

    const newLines: EditorLine[] =
      taxSide === "sales"
        ? [
            makeLine("1030", grossMinor, 0, "تحصيل شامل الضريبة — عميل"),
            makeLine("4010", 0, netMinor, "إيراد مبيعات (صافي)"),
            makeLine("2030", 0, taxMinor, "ضريبة قيمة مضافة تدريبية"),
          ]
        : [
            makeLine("1040", netMinor, 0, "مخزون بضاعة (صافي)"),
            makeLine("2031", taxMinor, 0, "ضريبة مدخلات تدريبية"),
            makeLine("2010", 0, grossMinor, "موردون — شامل الضريبة"),
          ];

    setLines((previous) => [
      ...previous.filter((line) => !taxHelperLineIds.includes(line.id)),
      ...newLines,
    ]);
    setTaxHelperLineIds(newLines.map((line) => line.id));
    setTaxError("");
    markEdited();
    api.showToast(
      isEn ? "Tax lines added to the entry." : "تمت إضافة أسطر الضريبة إلى القيد.",
      "success",
    );
  };

  const renderTaxHelper = () => (
    <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
      <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
        <Percent size={14} aria-hidden="true" className="text-[var(--emg-warning)]" />
        {isEn ? "Training tax helper" : "مساعد الضريبة التدريبية"}
      </p>
      <p className="emg-banner-warning mt-2">{TAX_DISCLAIMER_AR}</p>

      <div className="mt-2">
        <p className="emg-label">{isEn ? "Mode" : "نوع الحساب"}</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            className="emg-chip"
            data-active={taxMode === "exclusive"}
            onClick={() => setTaxMode("exclusive")}
          >
            {isEn ? "Exclusive" : "غير شامل"}
          </button>
          <button
            type="button"
            className="emg-chip"
            data-active={taxMode === "inclusive"}
            onClick={() => setTaxMode("inclusive")}
          >
            {isEn ? "Inclusive" : "شامل"}
          </button>
        </div>
      </div>

      <div className="mt-2">
        <p className="emg-label">{isEn ? "Treatment" : "المعاملة"}</p>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(TAX_TREATMENT_LABELS) as TaxTreatment[]).map((treatment) => (
            <button
              key={treatment}
              type="button"
              className="emg-chip"
              data-active={taxTreatment === treatment}
              onClick={() => setTaxTreatment(treatment)}
            >
              {isEn ? TAX_TREATMENT_LABELS[treatment].en : TAX_TREATMENT_LABELS[treatment].ar}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2">
        <label className="emg-label" htmlFor="tax-base-amount">
          {isEn ? "Base amount (EGP)" : "المبلغ الأساسي (جنيه)"}
        </label>
        <input
          id="tax-base-amount"
          className="emg-input num-tabular"
          dir="ltr"
          inputMode="decimal"
          value={taxBaseInput}
          onChange={(event) => {
            setTaxBaseInput(event.target.value);
            setTaxError("");
          }}
          placeholder="0.00"
          disabled={readOnly}
        />
      </div>

      {taxBreakdown ? (
        <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
          <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2">
            <p className="text-[10px] text-[var(--emg-muted)]">{isEn ? "Net" : "صافي"}</p>
            <Money minor={taxBreakdown.netMinor} currency={false} className="text-xs font-bold" />
          </div>
          <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2">
            <p className="text-[10px] text-[var(--emg-muted)]">{isEn ? "Tax" : "ضريبة"}</p>
            <Money minor={taxBreakdown.taxMinor} currency={false} className="text-xs font-bold" />
          </div>
          <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2">
            <p className="text-[10px] text-[var(--emg-muted)]">{isEn ? "Gross" : "إجمالي"}</p>
            <Money minor={taxBreakdown.grossMinor} currency={false} className="text-xs font-bold" />
          </div>
        </div>
      ) : (
        <p className="emg-banner-info mt-2">
          {isEn ? "Enter a valid positive base amount." : "اكتب مبلغًا صحيحًا أكبر من صفر لعرض الحساب."}
        </p>
      )}

      <div className="mt-2 flex flex-wrap gap-1.5">
        <button
          type="button"
          className="emg-chip"
          data-active={taxSide === "sales"}
          onClick={() => setTaxSide("sales")}
        >
          {isEn ? "Sales · 2030" : "مبيعات · 2030"}
        </button>
        <button
          type="button"
          className="emg-chip"
          data-active={taxSide === "purchases"}
          onClick={() => setTaxSide("purchases")}
        >
          {isEn ? "Purchases · 2031" : "مشتريات · 2031"}
        </button>
      </div>

      <button
        type="button"
        className="emg-btn emg-btn-secondary mt-2 w-full"
        onClick={addTaxLines}
        disabled={!taxBreakdown || taxBreakdown.taxMinor === 0 || readOnly}
      >
        <Plus size={15} aria-hidden="true" />
        {isEn
          ? taxSide === "sales"
            ? "Add VAT lines (sales 2030)"
            : "Add VAT lines (purchases 2031)"
          : taxSide === "sales"
            ? "إضافة أسطر القيد الضريبي (مبيعات 2030)"
            : "إضافة أسطر القيد الضريبي (مشتريات 2031)"}
      </button>
      {taxError ? (
        <p className="emg-danger-text mt-1 text-[11px] font-semibold">⚠ {taxError}</p>
      ) : null}
      <p className="mt-2 text-[10px] leading-relaxed text-[var(--emg-muted)]">
        {RESERVED_TAX_NOTE_AR}
      </p>
    </div>
  );

  const selectedAccount =
    usableAccounts.find((account) => account.code === selectedAccountCode) ?? null;

  const renderAnatomy = () => (
    <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
      <p className="text-xs font-bold text-[var(--emg-ink)]">
        {isEn ? "Account anatomy" : "تشريح الحساب"}
      </p>
      {selectedAccount ? (
        <div className="mt-2 space-y-1.5 text-[11px] leading-relaxed">
          <p>
            <span className="font-bold text-[var(--emg-ink)]">
              {isEn ? selectedAccount.nameEn : selectedAccount.nameAr}
            </span>{" "}
            <span className="num-tabular text-[var(--emg-muted)]" dir="ltr">
              {selectedAccount.code}
            </span>
          </p>
          <p className="text-[var(--emg-muted)]">
            {isEn
              ? CATEGORY_META[selectedAccount.category].labelEn
              : CATEGORY_META[selectedAccount.category].labelAr}{" "}
            ·{" "}
            {selectedAccount.normalBalance === "debit"
              ? isEn
                ? "Debit normal"
                : "مدين طبيعي"
              : isEn
                ? "Credit normal"
                : "دائن طبيعي"}
            {selectedAccount.isContra
              ? isEn
                ? " · Contra"
                : " · حساب عكسي"
              : ""}
          </p>
          <p className="text-[var(--emg-muted)]">
            {isEn ? "Increases by" : "تزيد بـ"}:{" "}
            <span className="font-semibold text-[var(--emg-ink)]">
              {selectedAccount.normalBalance === "debit"
                ? isEn
                  ? "Debit · Dr"
                  : "مدين · Dr"
                : isEn
                  ? "Credit · Cr"
                  : "دائن · Cr"}
            </span>
          </p>
          <p className="text-[var(--emg-muted)]">
            {isEn ? "Decreases by" : "تنقص بـ"}:{" "}
            <span className="font-semibold text-[var(--emg-ink)]">
              {selectedAccount.normalBalance === "debit"
                ? isEn
                  ? "Credit · Cr"
                  : "دائن · Cr"
                : isEn
                  ? "Debit · Dr"
                  : "مدين · Dr"}
            </span>
          </p>
          <p className="text-[var(--emg-muted)]">
            {isEn ? "Appears in" : "تظهر في"}:{" "}
            <span className="font-semibold text-[var(--emg-ink)]">
              {selectedAccount.statementGroup.startsWith("balance_sheet")
                ? isEn
                  ? "Statement of Financial Position"
                  : "قائمة المركز المالي"
                : isEn
                  ? "Income Statement"
                  : "قائمة الدخل"}
            </span>
          </p>
          <p className="text-[var(--emg-muted)]">
            {isEn
              ? STATEMENT_LABELS[selectedAccount.statementGroup].en
              : STATEMENT_LABELS[selectedAccount.statementGroup].ar}
          </p>
          {selectedAccount.isContra ? (
            <p className="rounded-lg border border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] p-2 text-[var(--emg-warning)]">
              {isEn
                ? "Contra account: it reduces the related account instead of increasing it."
                : "حساب عكسي: بيقلل قيمة الحساب المرتبط به بدال ما يزيده."}
            </p>
          ) : null}
        </div>
      ) : (
        <p className="mt-1 text-[11px] text-[var(--emg-muted)]">
          {isEn
            ? "Select an account from a journal line to see its anatomy."
            : "اختار حسابًا من سطر القيد لعرض تشريحه."}
        </p>
      )}
    </div>
  );

  const renderBalanceCard = () => (
    <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
      <p className="text-xs font-bold text-[var(--emg-ink)]">
        {isEn ? "Balance status" : "حالة التوازن"}
      </p>
      <div className="mt-2 space-y-1 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--emg-muted)]">{isEn ? "Debit · Dr" : "مدين · Dr"}</span>
          <Money minor={totals.debit} currency={false} className="font-bold" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[var(--emg-muted)]">{isEn ? "Credit · Cr" : "دائن · Cr"}</span>
          <Money minor={totals.credit} currency={false} className="font-bold" />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-[var(--emg-border)] pt-1">
          <span className="text-[var(--emg-muted)]">{isEn ? "Difference" : "الفرق"}</span>
          <Money minor={totals.difference} currency={false} className="font-bold" />
        </div>
      </div>
      <span className={cn("emg-badge mt-2", isBalanced ? "emg-badge-success" : "emg-badge-danger")}>
        {isBalanced ? (
          <Check size={11} aria-hidden="true" />
        ) : (
          <AlertTriangle size={11} aria-hidden="true" />
        )}
        {isBalanced
          ? isEn
            ? "Balanced ✓"
            : "متوازن ✓"
          : isEn
            ? "Unbalanced ⚠"
            : "غير متوازن ⚠"}
      </span>
      {hasUserEdited && totals.difference !== 0 ? <p className="mt-2 text-xs font-semibold leading-relaxed text-[#B42E2A]">{state.explanationTone === "colleague" && !isEn ? balanceWarning : getFeedback("balanceError", state.explanationTone, isEn)}</p> : null}
    </div>
  );

  const renderMobileBalanceBar = () => (
    <div
      className="sticky z-30 mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2.5 shadow-[0_-1px_2px_rgba(23,43,44,0.04)] lg:hidden"
      style={{ bottom: "calc(4rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-[10px] text-[var(--emg-muted)]">{isEn ? "Debit · Dr" : "مدين · Dr"}</p>
          <Money minor={totals.debit} currency={false} className="text-xs font-bold" />
        </div>
        <div>
          <p className="text-[10px] text-[var(--emg-muted)]">{isEn ? "Credit · Cr" : "دائن · Cr"}</p>
          <Money minor={totals.credit} currency={false} className="text-xs font-bold" />
        </div>
        <div>
          <p className="text-[10px] text-[var(--emg-muted)]">{isEn ? "Difference" : "الفرق"}</p>
          <Money minor={totals.difference} currency={false} className="text-xs font-bold" />
        </div>
      </div>
      <div className="mt-1.5 flex justify-center">
        <span className={cn("emg-badge", isBalanced ? "emg-badge-success" : "emg-badge-danger")}>
          {isBalanced ? (
            <Check size={11} aria-hidden="true" />
          ) : (
            <AlertTriangle size={11} aria-hidden="true" />
          )}
          {isBalanced
            ? isEn
              ? "Balanced ✓"
              : "متوازن ✓"
            : isEn
              ? "Unbalanced ⚠"
              : "غير متوازن ⚠"}
        </span>
      </div>
      {hasUserEdited && totals.difference !== 0 ? <p className="mt-1 text-center text-[11px] font-semibold leading-snug text-[#B42E2A]">{state.explanationTone === "colleague" && !isEn ? balanceWarning : getFeedback("balanceError", state.explanationTone, isEn)}</p> : null}
    </div>
  );

  return (
    <section className="emg-card emg-card-pad">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="emg-section-title">
            <BookOpenIcon />
            {isEn ? "New journal entry" : "قيد يومي جديد"}
          </h2>
          <p className="mt-1 text-xs text-[var(--emg-muted)]">
            {isEn
              ? "All amounts are entered in EGP and stored as integer piastres."
              : "كل المبالغ بالجنيه المصري وتُحفظ كوحدات صحيحة (بريزات)."}
          </p>
        </div>
        <span className="emg-badge">
          <CodeText code="JE-DRAFT" />
        </span>
      </div>

      {readOnly ? (
        <div className="emg-banner-warning mt-3 flex items-start gap-2">
          <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
          <p>
            {isEn
              ? "Preview role REVIEWER is read-only — switch to STUDENT or OWNER from My Profile."
              : "معاينة دور REVIEWER للعرض فقط — بدّل إلى STUDENT أو OWNER من تبويب ملفي"}
          </p>
        </div>
      ) : null}

      {(initialDraft || lastAutoSavedAt) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="emg-badge emg-badge-success">
            <Check size={11} aria-hidden="true" />
            {isEn ? "Draft saved automatically" : "مسودة محفوظة تلقائيًا"}
          </span>
          <button
            type="button"
            className="emg-btn emg-btn-ghost min-h-11 px-2 text-xs"
            onClick={() => {
              resetToFreshDraft();
              onReset();
            }}
          >
            <RefreshCw size={14} aria-hidden="true" />
            {isEn ? "Clear and start over" : "إلغاء وتفريغ"}
          </button>
        </div>
      )}

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <div>
          <label className="emg-label" htmlFor="entry-date">
            {isEn ? "Date" : "التاريخ"}
          </label>
          <input
            id="entry-date"
            type="date" dir="ltr" aria-describedby="entry-date-fmt"
            className="emg-input num-tabular"
            value={dateISO}
            onChange={(event) => updateTextField("dateISO", event.target.value)}
            disabled={readOnly}
          />
<DateFormatHint id="entry-date-fmt" />
        </div>
        <div>
          <label className="emg-label" htmlFor="entry-description">
            {isEn ? "Entry description" : "وصف القيد"}
          </label>
          <input
            id="entry-description"
            className="emg-input"
            value={description}
            onChange={(event) => updateTextField("description", event.target.value)}
            placeholder={isEn ? "e.g. Credit purchase from supplier" : "مثال: شراء بضاعة من مورد"}
            disabled={readOnly}
          />
        </div>
        <div>
          <label className="emg-label" htmlFor="entry-reference">
            {isEn ? "Reference document (optional)" : "المستند المرجعي (اختياري)"}
          </label>
          <input
            id="entry-reference"
            className="emg-input num-tabular"
            dir="ltr"
            value={referenceDoc}
            onChange={(event) => updateTextField("referenceDoc", event.target.value)}
            placeholder="INV-1042"
            disabled={readOnly}
          />
        </div>
        <div>
          <label className="emg-label" htmlFor="entry-attachments">
            {isEn ? "Attachments meta (optional)" : "بيانات المرفقات (اختياري)"}
          </label>
          <input
            id="entry-attachments"
            className="emg-input"
            value={attachmentsMeta[0] ?? ""}
            onChange={(event) => updateAttachments(event.target.value)}
            placeholder={isEn ? "Invoice + purchase order" : "فاتورة + أمر شراء"}
            disabled={readOnly}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {/* Desktop table */}
          <div className="hidden lg:block">
            <div className="mb-2 grid grid-cols-[auto_minmax(140px,1fr)_96px_96px_44px] items-center gap-2 text-[10px] font-bold text-[var(--emg-muted)]">
              <span className="w-6 text-center">#</span>
              <span>{isEn ? "Account" : "الحساب"}</span>
              <span className="text-center">{isEn ? "Debit · Dr" : "مدين · Dr"}</span>
              <span className="text-center">{isEn ? "Credit · Cr" : "دائن · Cr"}</span>
              <span className="text-center">{isEn ? "Remove" : "حذف"}</span>
            </div>
            <div className="space-y-2">
              {lines.map((line, index) => (
                <div
                  key={line.id}
                  className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2.5"
                >
                  <div className="grid grid-cols-[auto_minmax(140px,1fr)_96px_96px_44px] items-center gap-2">
                    <span className="num-tabular w-6 text-center text-[11px] font-bold text-[var(--emg-muted)]" dir="ltr">
                      {index + 1}
                    </span>
                    <AccountPicker
                      api={api}
                      accounts={usableAccounts}
                      value={line.accountCode}
                      onSelect={(code) => setLineAccount(line.id, code)}
                      disabled={readOnly}
                    />
                    <input
                      className="emg-input num-tabular"
                      dir="ltr"
                      inputMode="decimal"
                      value={line.debitInput}
                      onChange={(event) => setLineAmount(line.id, "debit", event.target.value)}
                      onBlur={() => blurAmount(line.id, "debit")}
                      placeholder="0.00"
                      aria-label={isEn ? "Debit amount" : "قيمة المدين"}
                      disabled={readOnly}
                    />
                    <input
                      className="emg-input num-tabular"
                      dir="ltr"
                      inputMode="decimal"
                      value={line.creditInput}
                      onChange={(event) => setLineAmount(line.id, "credit", event.target.value)}
                      onBlur={() => blurAmount(line.id, "credit")}
                      placeholder="0.00"
                      aria-label={isEn ? "Credit amount" : "قيمة الدائن"}
                      disabled={readOnly}
                    />
                    <button
                      type="button"
                      className="emg-icon-btn h-11 w-11"
                      onClick={() => removeLine(line.id)}
                      aria-label={isEn ? "Remove line" : "حذف السطر"}
                      disabled={readOnly}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto]">
                    <input
                      className="emg-input"
                      value={line.lineMemo}
                      onChange={(event) => updateLine(line.id, { lineMemo: event.target.value })}
                      placeholder={isEn ? "Line memo" : "بيان السطر"}
                      aria-label={isEn ? "Line memo" : "بيان السطر"}
                      disabled={readOnly}
                    />
                    <button
                      type="button"
                      className="emg-btn emg-btn-ghost min-h-11 text-xs"
                      onClick={() => toggleParty(line.id)}
                      disabled={readOnly}
                    >
                      {line.partyOpen
                        ? isEn
                          ? "Hide party"
                          : "إخفاء الطرف"
                        : isEn
                          ? "Add party"
                          : "طرف التعامل"}
                    </button>
                  </div>
                  {line.partyOpen ? (
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <select
                        className="emg-select"
                        value={line.partyType ?? ""}
                        onChange={(event) =>
                          setPartyField(line.id, "partyType", event.target.value)
                        }
                        aria-label={isEn ? "Party type" : "نوع الطرف"}
                        disabled={readOnly}
                      >
                        <option value="">{isEn ? "—" : "—"}</option>
                        <option value="customer">
                          {isEn ? "Customer" : "عميل"}
                        </option>
                        <option value="supplier">
                          {isEn ? "Supplier" : "مورد"}
                        </option>
                        <option value="employee">
                          {isEn ? "Employee" : "موظف"}
                        </option>
                      </select>
                      <input
                        className="emg-input"
                        value={line.partyName ?? ""}
                        onChange={(event) =>
                          setPartyField(line.id, "partyName", event.target.value)
                        }
                        placeholder={isEn ? "Party name" : "اسم الطرف"}
                        aria-label={isEn ? "Party name" : "اسم الطرف"}
                        disabled={readOnly}
                      />
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          {/* Mobile stacked cards */}
          <div className="space-y-2 lg:hidden">
            {lines.map((line, index) => (
              <div
                key={line.id}
                className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="num-tabular text-[11px] font-bold text-[var(--emg-muted)]" dir="ltr">
                    #{index + 1}
                  </span>
                  <button
                    type="button"
                    className="emg-icon-btn h-11 w-11"
                    onClick={() => removeLine(line.id)}
                    aria-label={isEn ? "Remove line" : "حذف السطر"}
                    disabled={readOnly}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-2">
                  <AccountPicker
                    api={api}
                    accounts={usableAccounts}
                    value={line.accountCode}
                    onSelect={(code) => setLineAccount(line.id, code)}
                    disabled={readOnly}
                  />
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    className={cn(
                      "emg-btn min-h-11 text-xs",
                      line.mobileSide === "debit"
                        ? "emg-btn-primary"
                        : "emg-btn-secondary",
                    )}
                    onClick={() => setLineSide(line.id, "debit")}
                    aria-pressed={line.mobileSide === "debit"}
                    disabled={readOnly}
                  >
                    <ArrowDownLeft size={14} aria-hidden="true" />
                    {isEn ? "Debit · Dr" : "مدين · Dr"}
                  </button>
                  <button
                    type="button"
                    className={cn(
                      "emg-btn min-h-11 text-xs",
                      line.mobileSide === "credit"
                        ? "emg-btn-primary"
                        : "emg-btn-secondary",
                    )}
                    onClick={() => setLineSide(line.id, "credit")}
                    aria-pressed={line.mobileSide === "credit"}
                    disabled={readOnly}
                  >
                    <ArrowUpRight size={14} aria-hidden="true" />
                    {isEn ? "Credit · Cr" : "دائن · Cr"}
                  </button>
                </div>
                <input
                  className="emg-input num-tabular mt-2"
                  dir="ltr"
                  inputMode="decimal"
                  value={
                    line.mobileSide === "debit" ? line.debitInput : line.creditInput
                  }
                  onChange={(event) =>
                    setLineAmount(line.id, line.mobileSide, event.target.value)
                  }
                  onBlur={() => blurAmount(line.id, line.mobileSide)}
                  placeholder="0.00"
                  aria-label={isEn ? "Amount" : "المبلغ"}
                  disabled={readOnly}
                />
                <div className="mt-2">
                  <button
                    type="button"
                    className="emg-btn emg-btn-ghost min-h-11 text-xs"
                    onClick={() => toggleParty(line.id)}
                    disabled={readOnly}
                  >
                    {line.partyOpen
                      ? isEn
                        ? "Hide details"
                        : "إخفاء التفاصيل"
                      : isEn
                        ? "Line memo & party"
                        : "بيان السطر والطرف"}
                  </button>
                  {line.partyOpen ? (
                    <div className="mt-2 space-y-2">
                      <input
                        className="emg-input"
                        value={line.lineMemo}
                        onChange={(event) =>
                          updateLine(line.id, { lineMemo: event.target.value })
                        }
                        placeholder={isEn ? "Line memo" : "بيان السطر"}
                        aria-label={isEn ? "Line memo" : "بيان السطر"}
                        disabled={readOnly}
                      />
                      <select
                        className="emg-select"
                        value={line.partyType ?? ""}
                        onChange={(event) =>
                          setPartyField(line.id, "partyType", event.target.value)
                        }
                        aria-label={isEn ? "Party type" : "نوع الطرف"}
                        disabled={readOnly}
                      >
                        <option value="">—</option>
                        <option value="customer">
                          {isEn ? "Customer" : "عميل"}
                        </option>
                        <option value="supplier">
                          {isEn ? "Supplier" : "مورد"}
                        </option>
                        <option value="employee">
                          {isEn ? "Employee" : "موظف"}
                        </option>
                      </select>
                      <input
                        className="emg-input"
                        value={line.partyName ?? ""}
                        onChange={(event) =>
                          setPartyField(line.id, "partyName", event.target.value)
                        }
                        placeholder={isEn ? "Party name" : "اسم الطرف"}
                        aria-label={isEn ? "Party name" : "اسم الطرف"}
                        disabled={readOnly}
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="emg-btn emg-btn-secondary w-full"
            onClick={addLine}
            disabled={readOnly}
          >
            <Plus size={15} aria-hidden="true" />
            {isEn ? "Add new line" : "إضافة سطر جديد"}
          </button>

          {state.taxConfig.enabled ? (
            <div className="lg:hidden">{renderTaxHelper()}</div>
          ) : null}

          {showValidation && validation && !validation.valid ? (
            <div className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-danger-text)]">
                <AlertTriangle size={14} aria-hidden="true" />
                {isEn ? "Please fix the following issues:" : "راجع المشاكل التالية:"}
              </p>
              <ul className="mt-1 space-y-1 text-[11px] leading-relaxed text-[var(--emg-danger-text)]">
                {validation.issues.map((issue, index) => (
                  <li key={`${issue.code}-${index}`}>
                    • {isEn ? issue.messageEn : issue.messageAr}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={handleSaveDraft}
              disabled={readOnly}
            >
              <Save size={15} aria-hidden="true" />
              {isEn ? "Save draft" : "حفظ كمسودة"}
            </button>
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={() => {
                setValidation(uiValidation);
                setShowValidation(true);
                if (!uiValidation.valid) {
                  api.showToast(
                    uiValidation.issues[0]?.messageAr ??
                      (isEn ? "The entry is not balanced." : "القيد غير متوازن."),
                    "error",
                  );
                }
              }}
            >
              <RefreshCw size={15} aria-hidden="true" />
              {isEn ? "Check balance" : "فحص التوازن"}
            </button>
            <button
              type="button"
              className={cn(
                "emg-btn",
                canPost ? "emg-btn-primary" : "emg-btn-secondary opacity-60",
              )}
              aria-disabled={!canPost}
              onClick={handlePost}
            >
              <Send size={15} aria-hidden="true" />
              {isEn ? "Post entry" : "ترحيل القيد"}
            </button>
          </div>

          {!canPost ? (
            <p className="emg-danger-text text-[11px] font-semibold">
              {isEn
                ? "The entry is not valid yet — use «Check balance» to see the exact reasons."
                : "القيد غير صالح بعد — استخدم «فحص التوازن» لعرض الأسباب بالضبط."}
            </p>
          ) : null}

          {renderMobileBalanceBar()}
        </div>

        <aside className="hidden space-y-3 lg:block">
          {state.beginnerMode ? (
            renderAnatomy()
          ) : (
            <div className="emg-banner-info">
              {isEn
                ? "Account anatomy is tucked away in advanced mode."
                : "تشريح الحساب مطوي في الوضع المتقدم."}
            </div>
          )}

          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-muted)]">
              <Lightbulb size={13} aria-hidden="true" className="text-[var(--emg-warning)]" />
              {isEn ? "Quick reminder" : "تذكير سريع"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-ink)]">
              {toneText(state.explanationTone, TONE_REMINDER)}
            </p>
            <p className="mt-1 text-[10px] font-semibold text-[var(--emg-secondary)]">
              {isEn ? `Tone: ${state.explanationTone}` : `روح الشرح: ${state.explanationTone}`}
            </p>
          </div>

          {renderBalanceCard()}

          {state.taxConfig.enabled ? renderTaxHelper() : null}
        </aside>
      </div>
    </section>
  );
}

function BookOpenIcon() {
  return (
    <svg
      width={17}
      height={17}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="text-[var(--emg-brand)]"
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  );
}
