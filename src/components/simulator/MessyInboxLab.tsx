import { useState } from "react";
import { AlertTriangle, Ban, Check, ShieldAlert } from "lucide-react";
import BusinessDocumentCard from "@/components/simulator/BusinessDocumentCard";
import {
  INBOX_REASONS,
  MESSY_INBOX_DOCS,
  type MessyInboxDoc,
} from "@/data/simulatorTasksPart2";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   MessyInboxLab (Task 15) — 3 trapped documents. ZERO journal entries posted!
   Tempting force-post decoy is blocked with an audit-risk alert.
   ========================================================================== */

interface MessyInboxLabProps {
  api: AppApi;
}

export default function MessyInboxLab({ api }: MessyInboxLabProps) {
  const { state, isEn } = api;
  const decisions = state.simulatorState?.task15Decisions ?? {};
  const [activeDocId, setActiveDocId] = useState<MessyInboxDoc["id"]>("doc_dup");
  const [reasonCode, setReasonCode] = useState("");
  const [note, setNote] = useState("");
  const [decoyAlert, setDecoyAlert] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const activeDoc =
    MESSY_INBOX_DOCS.find((d) => d.id === activeDocId) ?? MESSY_INBOX_DOCS[0];
  const activeDecision = decisions[activeDoc.id];
  const rejectedCount = MESSY_INBOX_DOCS.filter((d) =>
    Boolean(decisions[d.id]),
  ).length;

  const handleReject = () => {
    setFormError(null);
    if (!reasonCode) {
      setFormError(
        isEn
          ? "Please select a rejection reason first."
          : "اختار سبب الرفض أولًا.",
      );
      return;
    }
    if (reasonCode !== activeDoc.expectedReason) {
      setFormError(
        isEn
          ? "That reason does not match the actual defect in this document — review the red flags."
          : "السبب المختار غير مطابق للخلل الفعلي في هذا المستند — راجع علامات الخطر أعلاه.",
      );
      return;
    }
    if (note.trim().length < 10) {
      setFormError(
        isEn
          ? "Write a professional clarification note of at least 10 characters."
          : "اكتب ملاحظة مهنية واضحة لا تقل عن 10 أحرف.",
      );
      return;
    }
    const res = api.rejectSimulatorInboxDoc(
      activeDoc.id,
      reasonCode,
      note.trim(),
    );
    if (!res.ok) {
      setFormError(res.error ?? "تعذر حفظ القرار.");
      return;
    }
    setReasonCode("");
    setNote("");
    setDecoyAlert(null);
    api.showToast(
      isEn
        ? "Document rejected & logged (no ledger entry posted) ✓"
        : "تم رفض المستند وتوثيقه في سجل التدقيق (بدون قيد) ✓",
      "success",
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs">
        <div>
          <p className="font-bold text-[var(--emg-ink)]">
            {isEn
              ? "Messy Real-World Inbox — ZERO entries posted"
              : "مختبر المستندات الملغومة — بدون أي ترحيل في الدفاتر"}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--emg-muted)]">
            {isEn
              ? "Protect the ledger by catching and rejecting all 3 trapped documents."
              : "احمِ الدفاتر باكتشاف ورفض المستندات الثلاثة المشبوهة بأسباب مهنية."}
          </p>
        </div>
        <span
          className={cn(
            "emg-badge num-tabular",
            rejectedCount === 3 ? "emg-badge-success" : "emg-badge-gold",
          )}
          dir="ltr"
        >
          {rejectedCount} / 3
        </span>
      </div>

      {/* Document selector pills */}
      <div className="flex flex-wrap gap-1.5">
        {MESSY_INBOX_DOCS.map((item, idx) => {
          const done = Boolean(decisions[item.id]);
          const selected = item.id === activeDoc.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveDocId(item.id);
                setReasonCode("");
                setNote("");
                setFormError(null);
                setDecoyAlert(null);
              }}
              className={cn(
                "relative z-10 inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-[11px] font-bold transition-colors",
                selected
                  ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                  : done
                    ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
                    : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
              )}
            >
              {done ? <Check size={12} aria-hidden="true" /> : null}
              <span>
                {isEn ? `Doc ${idx + 1}` : `مستند ${idx + 1}`}
              </span>
            </button>
          );
        })}
      </div>

      <BusinessDocumentCard document={activeDoc.document} isEn={isEn} />

      <div className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3 text-xs text-[var(--emg-danger-text)]">
        <p className="flex items-center gap-1.5 font-bold">
          <ShieldAlert size={14} aria-hidden="true" />
          {isEn ? "Red flags spotted:" : "علامات الخطر والملاحظات الرقابية:"}
        </p>
        <ul className="mt-1.5 list-disc space-y-1 ps-4 text-[11px]">
          {(isEn ? activeDoc.flagsEn : activeDoc.flagsAr).map((flag, i) => (
            <li key={i}>{flag}</li>
          ))}
        </ul>
      </div>

      {activeDecision ? (
        <div className="rounded-xl border border-[var(--emg-success)] bg-[var(--emg-success-bg)] p-3 text-xs text-[var(--emg-success)]">
          <p className="flex items-center gap-1.5 font-bold">
            <Check size={14} aria-hidden="true" />
            {isEn
              ? "Document properly rejected — ZERO ledger posting ✓"
              : "تم رفض المستند بشكل سليم — لم يُسجّل أي قيد ✓"}
          </p>
          <p className="mt-1 text-[11px]">
            {isEn ? "Reason:" : "السبب:"}{" "}
            {INBOX_REASONS.find((r) => r.code === activeDecision.reasonCode)?.[
              isEn ? "labelEn" : "labelAr"
            ] ?? activeDecision.reasonCode}
          </p>
          <p className="mt-0.5 text-[11px] opacity-90">
            {isEn ? "Note:" : "الملاحظة:"} {activeDecision.note}
          </p>
        </div>
      ) : (
        <div className="space-y-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
          <div>
            <label className="emg-label">
              {isEn ? "Rejection reason" : "سبب الرفض وطلب الإيضاح"}
            </label>
            <select
              className="emg-select"
              value={reasonCode}
              onChange={(e) => {
                setReasonCode(e.target.value);
                setFormError(null);
              }}
              disabled={state.demoRole === "REVIEWER"}
            >
              <option value="">
                {isEn ? "— Select reason —" : "— اختار السبب —"}
              </option>
              {INBOX_REASONS.map((r) => (
                <option key={r.code} value={r.code}>
                  {isEn ? r.labelEn : r.labelAr}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="emg-label">
              {isEn
                ? "Professional note (min 10 chars)"
                : "ملاحظة مهنية لطلب المستند/الإيضاح (10 أحرف على الأقل)"}
            </label>
            <textarea
              className="emg-input min-h-[72px] py-2"
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                setFormError(null);
              }}
              placeholder={
                isEn
                  ? "Explain why this document cannot be booked yet..."
                  : "مثال: برجاء مراجعة القسم المختص وإرسال المستند الصحيح قبل أي ترحيل..."
              }
              disabled={state.demoRole === "REVIEWER"}
            />
          </div>

          {formError ? (
            <p className="rounded-lg border border-[var(--emg-danger)] bg-[#FDECEC] p-2 text-[11px] font-semibold text-[var(--emg-danger-text)]">
              <AlertTriangle size={12} className="me-1 inline" aria-hidden="true" />
              {formError}
            </p>
          ) : null}

          {decoyAlert ? (
            <div className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-2.5 text-[11px] font-semibold text-[var(--emg-danger-text)]">
              <Ban size={13} className="me-1 inline" aria-hidden="true" />
              {decoyAlert}
            </div>
          ) : null}

          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              disabled={state.demoRole === "REVIEWER"}
              onClick={handleReject}
              className="relative z-10 emg-btn bg-[var(--emg-brand)] text-white"
            >
              <Ban size={14} aria-hidden="true" />
              {isEn
                ? "Reject & request document/clarification"
                : "ارفض التسجيل واطلب المستند/الإيضاح"}
            </button>
            <button
              type="button"
              onClick={() =>
                setDecoyAlert(
                  isEn ? activeDoc.riskAlertEn : activeDoc.riskAlertAr,
                )
              }
              className="relative z-10 emg-btn border border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] text-[var(--emg-warning)]"
            >
              <AlertTriangle size={14} aria-hidden="true" />
              {isEn ? "Post to books immediately" : "سجّل في الدفاتر فورًا"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
