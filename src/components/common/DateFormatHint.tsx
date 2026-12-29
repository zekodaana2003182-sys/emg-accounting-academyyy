/* ==========================================================================
   DateFormatHint — Arabic caption for a native <input type="date">.
   The control itself prints «mm/dd/yyyy» in the browser's language; this caption
   states the same field order in Arabic (derived from the real browser locale),
   and is wired to the input through aria-describedby.
   ========================================================================== */

const PART_AR: Record<string, string> = { day: "يوم", month: "شهر", year: "سنة" };

export function dateFieldOrderAr(locale?: string): string {
  try {
    const parts = new Intl.DateTimeFormat(locale ?? (typeof navigator !== "undefined" ? navigator.language : undefined)).formatToParts(new Date(2031, 11, 25));
    const order = parts.filter((part) => PART_AR[part.type]).map((part) => PART_AR[part.type]);
    if (order.length === 3) return order.join(" / ");
  } catch {
    /* fall through to the default order */
  }
  return "شهر / يوم / سنة";
}

export default function DateFormatHint({ id }: { id: string }) {
  return (
    <p id={id} className="mt-1 text-[10px] leading-tight text-[var(--emg-muted)]">
      ترتيب التاريخ: <bdi dir="ltr" className="font-semibold">{dateFieldOrderAr()}</bdi>
    </p>
  );
}
