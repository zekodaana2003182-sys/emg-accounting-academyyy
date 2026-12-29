import { segmentLatinRuns, splitEnglishAsides, splitTitleAside } from "@/utils/bidiText";
import { cn } from "@/utils/cn";

/* ==========================================================================
   BidiText — Arabic stays Arabic; every Latin run / code (PO-014, GRN-021,
   INV-NIL-101, 3-Way Match …) is isolated in its own <bdi dir="ltr"> so it can
   never flip, re-order or drag the surrounding Arabic punctuation.
   ========================================================================== */

export function IsolatedLatin({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {segmentLatinRuns(text).map((segment, index) =>
        segment.kind === "ltr" ? (
          <bdi key={index} dir="ltr" className={cn("num-tabular", className)}>
            {segment.value}
          </bdi>
        ) : (
          <span key={index}>{segment.value}</span>
        ),
      )}
    </>
  );
}

/** Arabic title on the main line, the English term (if any) on a quiet secondary line below. */
export function ArabicTitleWithAside({
  text,
  asideClassName,
}: {
  text: string;
  asideClassName?: string;
}) {
  const { title, aside } = splitTitleAside(text);
  return (
    <>
      <IsolatedLatin text={title} />
      {aside ? (
        <bdi
          dir="ltr"
          className={cn("emg-en-aside mt-0.5 block text-start text-[0.78em] font-semibold text-[var(--emg-muted)]", asideClassName)}
        >
          {aside}
        </bdi>
      ) : null}
    </>
  );
}

/** Plain (non-glossary) Arabic text: English asides move to a quiet secondary line, Latin runs are isolated. */
export function AsideText({ text, asideClassName }: { text: string; asideClassName?: string }) {
  const { main, asides } = splitEnglishAsides(text);
  return (
    <>
      <IsolatedLatin text={main} />
      {asides.length ? (
        <bdi
          dir="ltr"
          data-testid="en-aside"
          className={cn("emg-en-aside mt-0.5 block text-start text-[0.85em] font-semibold text-[var(--emg-muted)]", asideClassName)}
        >
          {asides.join(" · ")}
        </bdi>
      ) : null}
    </>
  );
}
