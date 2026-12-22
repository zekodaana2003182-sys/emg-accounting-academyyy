/* ==========================================================================
   EMG Accounting Academy — Safe browser CSV export (Phase 2B)
   - UTF-8 BOM so Excel opens Arabic text correctly.
   - RFC-4180 quoting for commas, quotes, CR/LF.
   - Formula-injection guard for text cells starting with = + - @ tab CR.
   - Numeric / formatted-money columns can be explicitly excluded from the
     guard so they are never modified needlessly.
   ========================================================================== */

import { formatMoneyMinor } from "./money";

const FORMULA_PREFIXES = ["=", "+", "-", "@", "\t", "\r"] as const;

export interface CsvCellOptions {
  /** Apply the formula-injection guard. Defaults to true for string cells. */
  guard?: boolean;
}

/** RFC-4180 escape + formula-injection guard for one cell. */
export function csvEscape(
  value: string | number | null | undefined,
  options: CsvCellOptions = {},
): string {
  if (value === null || value === undefined) return "";
  const { guard = typeof value === "string" } = options;
  let text = String(value);

  if (guard && FORMULA_PREFIXES.some((prefix) => text.startsWith(prefix))) {
    text = `'${text}`;
  }

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export interface CsvTable {
  headers: string[];
  rows: (string | number | null | undefined)[][];
  /** Column indexes containing formatted numeric/money values; never guarded. */
  numericColumns?: number[];
}

/** Build a UTF-8 BOM CSV string. Pure (no DOM side effects). */
export function toCsv(table: CsvTable): string {
  const numeric = new Set(table.numericColumns ?? []);
  const lines: string[] = [];

  lines.push(
    table.headers
      .map((header, index) => csvEscape(header, { guard: !numeric.has(index) }))
      .join(","),
  );

  for (const row of table.rows) {
    lines.push(
      row
        .map((cell, index) =>
          csvEscape(cell, {
            guard: !numeric.has(index) && typeof cell === "string",
          }),
        )
        .join(","),
    );
  }

  return `\uFEFF${lines.join("\r\n")}`;
}

/** Browser-only download. Returns false if the download cannot be created. */
export function downloadCsv(filename: string, content: string): boolean {
  try {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    return true;
  } catch {
    return false;
  }
}

/** Exact integer money formatting for CSV numeric columns. */
export function formatCsvMoney(minor: number): string {
  return formatMoneyMinor(minor, { showCurrency: false });
}
