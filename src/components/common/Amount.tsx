import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { formatMoneyMinor } from "@/utils/money";

interface MoneyProps {
  minor: number;
  /** Show the " EGP" suffix. Defaults to true. */
  currency?: boolean;
  currencyLabel?: string;
  plus?: boolean;
  className?: string;
}

/**
 * Money figure with strict Latin digits, tabular numerals, and
 * `dir="ltr"` + `unicode-bidi: isolate` so RTL never flips parentheses.
 */
export function Money({
  minor,
  currency = true,
  currencyLabel = "EGP",
  plus = false,
  className,
}: MoneyProps) {
  return (
    <span className={cn("num-tabular money-ltr", className)} dir="ltr">
      {formatMoneyMinor(minor, { showCurrency: currency, currencyLabel, showPlus: plus })}
    </span>
  );
}

/** Generic Latin-digit, tabular-numeral wrapper for codes / percentages / dates. */
export function Num({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("num-tabular money-ltr", className)} dir="ltr">
      {children}
    </span>
  );
}
