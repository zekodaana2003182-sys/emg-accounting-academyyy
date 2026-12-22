/* ==========================================================================
   Strict integer money utilities.
   All monetary values are stored as integer piastres (minor units).
   Formatting is done with exact integer division/modulo — zero float drift.
   ========================================================================== */

export interface MoneyFormatOptions {
  showCurrency?: boolean;
  currencyLabel?: string;
  showPlus?: boolean;
}

const ARABIC_INDIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DECIMAL_SEPARATOR = "٫"; // U+066B
const ARABIC_THOUSANDS_SEPARATOR = "٬"; // U+066C

/** Normalize Arabic-Indic + Persian digits and Arabic separators to ASCII. */
export function normalizeDigits(input: string): string {
  let out = "";
  for (const ch of String(input ?? "")) {
    const arIndex = ARABIC_INDIC_DIGITS.indexOf(ch);
    if (arIndex >= 0) {
      out += String(arIndex);
      continue;
    }
    const faIndex = PERSIAN_DIGITS.indexOf(ch);
    if (faIndex >= 0) {
      out += String(faIndex);
      continue;
    }
    if (ch === ARABIC_DECIMAL_SEPARATOR) {
      out += ".";
      continue;
    }
    if (ch === ARABIC_THOUSANDS_SEPARATOR) continue;
    out += ch;
  }
  return out;
}

/**
 * Strictly parse a money string into integer minor units (piastres).
 * Returns null for non-numeric text, more than 2 decimals, or overflow.
 * Never uses parseFloat * 100.
 */
export function parseMoneyToMinor(input: string): number | null {
  if (typeof input !== "string") return null;

  let normalized = normalizeDigits(input).trim();
  if (!normalized) return null;

  // Treat spaces and thousands commas as separators, not decimals.
  normalized = normalized.replace(/[\s,_]/g, "");
  if (!normalized) return null;

  // Optional accounting parentheses: (5,000.00)
  let negative = false;
  if (normalized.startsWith("(") && normalized.endsWith(")")) {
    negative = true;
    normalized = normalized.slice(1, -1);
  } else if (normalized.startsWith("-")) {
    negative = true;
    normalized = normalized.slice(1);
  } else if (normalized.includes("(") || normalized.includes(")")) {
    return null;
  }

  if (!/^\d+(\.\d{0,2})?$/.test(normalized)) return null;

  const [integerPart, fractionPart = ""] = normalized.split(".");
  if (fractionPart.length > 2) return null;

  const integerValue = Number(integerPart);
  if (!Number.isSafeInteger(integerValue)) return null;
  if (integerValue > Math.floor(Number.MAX_SAFE_INTEGER / 100)) return null;

  const paddedFraction = (fractionPart + "00").slice(0, 2);
  const fractionValue = Number(paddedFraction);

  const minor = integerValue * 100 + fractionValue;
  if (!Number.isSafeInteger(minor)) return null;

  return negative ? -minor : minor;
}

function groupThousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * Format integer minor units exactly.
 * - positive: 1,250.50
 * - negative: (5,000.00)
 * - optional currency suffix / plus sign
 */
export function formatMoneyMinor(minor: number, options: MoneyFormatOptions = {}): string {
  const { showCurrency = false, currencyLabel = "EGP", showPlus = false } = options ?? {};
  if (!Number.isSafeInteger(minor)) return "—";

  const negative = minor < 0;
  const absolute = Math.abs(minor);
  const whole = Math.floor(absolute / 100);
  const fraction = absolute % 100;

  let body = `${groupThousands(String(whole))}.${String(fraction).padStart(2, "0")}`;

  if (negative) {
    body = `(${body})`;
  } else if (showPlus && minor > 0) {
    body = `+${body}`;
  }

  if (showCurrency) body = `${body} ${currencyLabel}`;
  return body;
}

/** Format an integer count of minor units as a 2-decimal percent label. */
export function formatPercentMinor(minor: number): string {
  if (!Number.isSafeInteger(minor)) return "—";
  const sign = minor < 0 ? "-" : "";
  const absolute = Math.abs(minor);
  const whole = Math.floor(absolute / 100);
  const fraction = absolute % 100;
  return `${sign}${groupThousands(String(whole))}.${String(fraction).padStart(2, "0")}%`;
}

/** Format a decimal rate value (e.g. 14.5) as a 2-decimal percent label. */
export function formatPercent(value: number): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  const minor = Math.round(value * 100);
  if (!Number.isSafeInteger(minor)) return "—";
  return formatPercentMinor(minor);
}

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})/;

function isValidYmd(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

/**
 * DD/MM/YYYY without timezone shift bugs.
 * Date-only strings (YYYY-MM-DD) are parsed manually — no Date object involved.
 */
export function formatDateDDMMYYYY(iso: string): string {
  if (!iso) return "—";
  const direct = DATE_ONLY_PATTERN.exec(iso);
  if (direct) {
    const year = Number(direct[1]);
    const month = Number(direct[2]);
    const day = Number(direct[3]);
    if (!isValidYmd(year, month, day)) return "—";
    return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${String(year).padStart(4, "0")}`;
  }

  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  const day = parsed.getDate();
  const month = parsed.getMonth() + 1;
  const year = parsed.getFullYear();
  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${String(year).padStart(4, "0")}`;
}

/** Concise DD/MM/YYYY HH:mm for audit timestamps. */
export function formatDateTimeAR(iso: string): string {
  if (!iso) return "—";
  const direct = DATE_ONLY_PATTERN.exec(iso);
  if (direct && iso.length === 10) {
    return `${formatDateDDMMYYYY(iso)} 00:00`;
  }
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  const day = String(parsed.getDate()).padStart(2, "0");
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const year = String(parsed.getFullYear()).padStart(4, "0");
  const hours = String(parsed.getHours()).padStart(2, "0");
  const minutes = String(parsed.getMinutes()).padStart(2, "0");
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}

/** Today's date as YYYY-MM-DD (local, no UTC shift). */
export function todayISODate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
