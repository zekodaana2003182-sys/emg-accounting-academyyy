import { useMemo, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import AccountPicker from "@/components/workspace/AccountPicker";
import { getPracticeAccounts } from "@/data/practiceAccounts";
import { gradePracticeEntry, type PracticeEntryDraft } from "@/utils/practiceGrading";
import { parseMoneyToMinor } from "@/utils/money";
import type { JournalQuestionVariant } from "@/utils/questionBankTypes";
import type { AppApi } from "@/types/ui";

const blank = (): PracticeEntryDraft => ({ account: "", debit: "", credit: "" });

export default function PracticeEntryEditor({ api, question, disabled, onSubmit }: {
  api: AppApi;
  question: JournalQuestionVariant;
  disabled: boolean;
  onSubmit: (correct: boolean, reason: string) => void;
}) {
  const [rows, setRows] = useState<PracticeEntryDraft[]>([blank(), blank()]);
  const submitting = useRef(false);
  const accounts = useMemo(() => getPracticeAccounts(api.state.customAccounts), [api.state.customAccounts]);
  const update = (index: number, patch: Partial<PracticeEntryDraft>) => setRows(current => current.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row));
  const total = (side: "debit" | "credit") => rows.reduce((sum, row) => sum + (parseMoneyToMinor(row[side]) ?? 0), 0) / 100;
  const money = (value: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

  return (
    <form className="mt-3 min-w-0 space-y-3" data-testid="practice-entry-editor" onSubmit={event => {
      event.preventDefault();
      if (disabled || submitting.current) return;
      submitting.current = true;
      const verdict = gradePracticeEntry(question, rows);
      onSubmit(verdict.correct, verdict.reason);
    }}>
      <p className="text-xs leading-relaxed text-[var(--emg-muted)]">اختار الحسابات من نفس دليل الحسابات القابل للبحث، واكتب المبلغ في مدين أو دائن. الحسابات المكملة هنا للتدريب فقط؛ لن يُرحّل أي قيد إلى دفاترك.</p>
      <div className="space-y-3">
        {rows.map((row, index) => (
          <fieldset key={index} data-testid="practice-entry-row" disabled={disabled} className="min-w-0 space-y-2 border-b border-[var(--emg-border)] pb-3">
            <legend className="mb-2 text-xs font-bold text-[var(--emg-ink)]">سطر <bdi dir="ltr" className="num-tabular">{index + 1}</bdi></legend>
            <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
              <div className="col-span-2 min-w-0 sm:col-span-1">
                <AccountPicker api={api} accounts={accounts} value={row.account} onSelect={account => update(index, { account })} disabled={disabled} label={`اختر حساب السطر ${index + 1}`} />
              </div>
              {(["debit", "credit"] as const).map(side => (
                <label key={side} className="block min-w-0 space-y-1 text-xs font-bold text-[var(--emg-ink)]">
                  <span>{side === "debit" ? "مدين" : "دائن"}</span>
                  <input aria-label={`${side === "debit" ? "مدين" : "دائن"} السطر ${index + 1}`} data-side={side} inputMode="decimal" autoComplete="off" dir="ltr" className="emg-input num-tabular min-h-11 min-w-0 w-full" value={row[side]} onChange={event => update(index, { [side]: event.target.value })} placeholder="0.00" disabled={disabled} />
                </label>
              ))}
              {rows.length > 2 ? <button type="button" aria-label={`حذف سطر التدريب ${index + 1}`} className="emg-btn emg-btn-secondary col-span-2 min-h-11 justify-center sm:col-span-1" disabled={disabled} onClick={() => setRows(current => current.filter((_, rowIndex) => rowIndex !== index))}><Trash2 size={15} aria-hidden="true" /></button> : <span className="hidden sm:block" />}
            </div>
          </fieldset>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--emg-muted)]">
        <button type="button" className="emg-btn emg-btn-secondary min-h-11" disabled={disabled || rows.length >= 12} onClick={() => setRows(current => [...current, blank()])}><Plus size={14} aria-hidden="true" />إضافة سطر</button>
        <p className="num-tabular">مدين <bdi dir="ltr">{money(total("debit"))}</bdi> / دائن <bdi dir="ltr">{money(total("credit"))}</bdi></p>
      </div>
      <button type="submit" disabled={disabled} className="emg-btn emg-btn-primary relative z-10 min-h-11 text-white">تحقق من الإجابة</button>
    </form>
  );
}