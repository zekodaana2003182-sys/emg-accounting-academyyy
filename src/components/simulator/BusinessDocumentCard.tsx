import { useState } from "react";
import { Check, ChevronDown, FileText } from "lucide-react";
import { Money } from "@/components/common/Amount";
import { formatDateDDMMYYYY } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { BusinessDocumentSpec } from "@/types/simulator";

/* ==========================================================================
   BusinessDocumentCard — printable HTML-rendered office paperwork.
   Collapsible on mobile; crisp tables and stamp pill.
   ========================================================================== */

interface BusinessDocumentCardProps {
  document: BusinessDocumentSpec;
  isEn: boolean;
}

export default function BusinessDocumentCard({
  document: doc,
  isEn,
}: BusinessDocumentCardProps) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)]">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-start"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <FileText size={16} aria-hidden="true" className="text-[var(--emg-brand)]" />
          <span>
            <span className="block text-xs font-bold text-[var(--emg-ink)]">
              {isEn ? doc.titleEn : doc.titleAr}
            </span>
            <span className="num-tabular block text-[10px] text-[var(--emg-muted)]" dir="ltr">
              {doc.refEn} · {formatDateDDMMYYYY(doc.dateISO)}
            </span>
          </span>
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn("shrink-0 transition-transform", open ? "rotate-180" : "rotate-0")}
        />
      </button>
      <div className="accordion-body" data-open={open}>
        <div className="accordion-inner">
          <div className="border-t border-[var(--emg-border)] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="num-tabular text-[11px] font-bold" dir="ltr">
                  {doc.refEn}
                </p>
                <p className="text-[10px] text-[var(--emg-muted)]">
                  {doc.partyName ?? (isEn ? "EMG Trading" : "EMG Trading")}
                </p>
              </div>
              <span className="emg-badge emg-badge-gold">
                <Check size={10} aria-hidden="true" />
                {doc.stampAr}
              </span>
            </div>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full border-collapse text-start">
                <thead>
                  <tr className="bg-[var(--emg-surface-alt)]">
                    <th className="px-2 py-1.5 text-[10px] font-bold">
                      {isEn ? "Description" : "البيان"}
                    </th>
                    <th className="px-2 py-1.5 text-end text-[10px] font-bold">
                      {isEn ? "Qty" : "الكمية"}
                    </th>
                    <th className="px-2 py-1.5 text-end text-[10px] font-bold">
                      {isEn ? "Amount" : "المبلغ"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--emg-border)]">
                  {doc.lines.map((line, index) => (
                    <tr key={index}>
                      <td className="px-2 py-1.5 text-[11px]">
                        {isEn ? line.descriptionEn : line.descriptionAr}
                      </td>
                      <td className="num-tabular px-2 py-1.5 text-end text-[11px]" dir="ltr">
                        {line.qty ?? "—"}
                      </td>
                      <td className="px-2 py-1.5 text-end text-[11px]">
                        <Money minor={line.amountMinor} currency={false} />
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[var(--emg-surface-alt)] font-bold">
                    <td className="px-2 py-1.5 text-[11px]" colSpan={2}>
                      {isEn ? "Subtotal" : "الإجمالي الفرعي"}
                    </td>
                    <td className="px-2 py-1.5 text-end text-[11px]">
                      <Money minor={doc.subtotalMinor} currency={false} />
                    </td>
                  </tr>
                  {doc.taxMinor ? (
                    <tr className="bg-[var(--emg-surface-alt)]">
                      <td className="px-2 py-1.5 text-[11px]" colSpan={2}>
                        {isEn ? "Training VAT" : "ضريبة تدريبية"}
                      </td>
                      <td className="px-2 py-1.5 text-end text-[11px]">
                        <Money minor={doc.taxMinor} currency={false} />
                      </td>
                    </tr>
                  ) : null}
                  <tr className="bg-[var(--emg-surface-alt)] font-bold">
                    <td className="px-2 py-1.5 text-[11px]" colSpan={2}>
                      {isEn ? "Total" : "الإجمالي"}
                    </td>
                    <td className="px-2 py-1.5 text-end text-[11px]">
                      <Money minor={doc.totalMinor} currency={false} />
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
            {doc.paymentMethodAr || doc.notesAr ? (
              <div className="mt-2 space-y-1 text-[10px] text-[var(--emg-muted)]">
                {doc.paymentMethodAr ? (
                  <p>{isEn ? "Payment:" : "طريقة الدفع:"} {doc.paymentMethodAr}</p>
                ) : null}
                {doc.notesAr ? <p>{doc.notesAr}</p> : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
