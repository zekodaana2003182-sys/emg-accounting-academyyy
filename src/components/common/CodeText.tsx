import { cn } from "@/utils/cn";

/* ==========================================================================
   CodeText — a raw code (JE-DRAFT, OPEN-0001, CAP-2026-01, EGP …) shown with a
   clear Arabic label next to it. Only the CODE itself is forced LTR (inside an
   isolated <bdi>), so it never reorders against the surrounding Arabic text.
   ========================================================================== */

/** Arabic label for the raw codes the UI exposes; null = no special meaning (plain LTR code). */
export function codeLabelAr(code: string): string | null {
  const value = code.trim();
  if (value === "JE-DRAFT") return "مسودة قيد";
  if (/^OPEN-\d+/i.test(value)) return "قيد افتتاحي";
  if (/^CAP-\d{4}-\d+/i.test(value)) return "مستند رأس المال";
  if (/^CLOSE-\d+/i.test(value)) return "قيد إقفال";
  if (value === "EGP") return "ج.م";
  return null;
}

interface CodeTextProps {
  code: string;
  /** Override the automatic Arabic label. */
  label?: string;
  /** Hide the Arabic label (keeps only the isolated LTR code). */
  hideLabel?: boolean;
  className?: string;
  codeClassName?: string;
}

export default function CodeText({ code, label, hideLabel, className, codeClassName }: CodeTextProps) {
  const text = hideLabel ? null : (label ?? codeLabelAr(code));
  return (
    <span className={cn("inline-flex min-w-0 max-w-full flex-wrap items-baseline gap-x-1", className)}>
      {text ? <span>{text}</span> : null}
      <bdi dir={/^[\x20-\x7E]+$/.test(code) ? "ltr" : "auto"} className={cn("num-tabular", text && "text-[0.92em] opacity-80", codeClassName)}>
        {code}
      </bdi>
    </span>
  );
}

/** Plain-string version for places that only accept text (e.g. a Drawer title): «قيد افتتاحي OPEN-0001». */
export function titleWithCode(code: string): string {
  const label = codeLabelAr(code);
  return label ? `${label} \u2066${code}\u2069` : code;
}
