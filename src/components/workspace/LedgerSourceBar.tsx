import { ArrowLeftRight } from "lucide-react";
import { cn } from "@/utils/cn";

/* ==========================================================================
   LedgerSourceBar — one fixed line stating WHICH ledger a statements / trial
   balance screen is built from, with a switch to the other ledger:
   - "lab": the lab's daily journal entries (state.journalEntries)
   - "sim": the EMG Trading simulator (state.simulatorState.entries)
   The two ledgers are separate books; this bar keeps the source explicit so no
   screen shows figures without saying where they come from.
   ========================================================================== */

export type LedgerSource = "lab" | "sim";

interface LedgerSourceBarProps {
  source: LedgerSource;
  isEn: boolean;
  onSwitch?: () => void;
  className?: string;
}

export default function LedgerSourceBar({
  source,
  isEn,
  onSwitch,
  className,
}: LedgerSourceBarProps) {
  const isLab = source === "lab";
  const label = isLab
    ? isEn
      ? "Ledger: Lab (daily journal entries)"
      : "الدفتر: المعمل (القيود اليومية)"
    : isEn
      ? "Ledger: Simulator (EMG Trading)"
      : "الدفتر: المحاكي (EMG Trading)";
  const action = isLab
    ? isEn
      ? "Open simulator ledger"
      : "افتح دفتر المحاكي"
    : isEn
      ? "Open lab ledger"
      : "افتح دفتر المعمل";

  return (
    <div
      data-ledger-source={source}
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-3 py-1",
        className,
      )}
    >
      <p className="min-w-0 text-[11px] font-bold text-[var(--emg-ink)]">{label}</p>
      {onSwitch ? (
        <button
          type="button"
          onClick={onSwitch}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface)] px-3 text-[11px] font-bold text-[var(--emg-brand)] transition-colors hover:border-[var(--emg-secondary)]"
        >
          <ArrowLeftRight size={13} aria-hidden="true" />
          {action}
        </button>
      ) : null}
    </div>
  );
}
