import { Check } from "lucide-react";
import type { DocumentTrailStage } from "@/types/simulator";
import { cn } from "@/utils/cn";

/* ==========================================================================
   DocumentTrailStrip — 8-stage document cycle.
   Shows where the current task sits in the office paperwork trail.
   ========================================================================== */

const STAGES: { id: DocumentTrailStage; ar: string; en: string }[] = [
  { id: "طلب شراء", ar: "طلب شراء", en: "Purchase req." },
  { id: "أمر شراء", ar: "أمر شراء", en: "PO" },
  { id: "إذن إضافة/صرف", ar: "إذن إضافة/صرف", en: "GRN / voucher" },
  { id: "فاتورة", ar: "فاتورة", en: "Invoice" },
  { id: "قيد يومية", ar: "قيد يومية", en: "Journal" },
  { id: "صرف/تحصيل", ar: "صرف/تحصيل", en: "Payment" },
  { id: "تسوية بنكية", ar: "تسوية بنكية", en: "Bank rec" },
  { id: "أرشفة", ar: "أرشفة", en: "Archive" },
];

export default function DocumentTrailStrip({
  currentStage,
  isEn,
}: {
  currentStage: DocumentTrailStage;
  isEn: boolean;
}) {
  const currentIndex = STAGES.findIndex((stage) => stage.id === currentStage);
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1">
      {STAGES.map((stage, index) => {
        const active = index === currentIndex;
        const completed = index < currentIndex;
        return (
          <span
            key={stage.id}
            className={cn(
              "relative z-10 flex min-h-11 shrink-0 items-center gap-1 rounded-full border px-2.5 text-[10px] font-bold transition-colors",
              active
                ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                : completed
                  ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
                  : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
            )}
          >
            {completed ? (
              <Check size={11} aria-hidden="true" />
            ) : (
              <span className="num-tabular" dir="ltr">
                {index + 1}
              </span>
            )}
            <span className="hidden sm:inline">{isEn ? stage.en : stage.ar}</span>
            <span className="sm:hidden">{isEn ? stage.en : stage.ar}</span>
          </span>
        );
      })}
    </div>
  );
}
