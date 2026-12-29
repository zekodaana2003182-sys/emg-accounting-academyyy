import { ACCOUNT_SHORT_NAME } from "@/utils/accountLabels";
import type { JournalAnswerLine } from "@/utils/questionBankTypes";

/* ==========================================================================
   ZeroSum — tolerant parser for typed journal answers ("تخطّي باختبار").
   Accepts "1040 المخزون | مدين | 9,000.00", "1040 | debit | 9000",
   Arabic-Indic digits, thousands separators, "Dr/Cr", and a bare account
   name ("المخزون | مدين | 9000"). Returns null for a line it cannot read.
   ========================================================================== */

const norm = (value: string) =>
  value.trim().replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

const CODE_BY_NAME = new Map<string, string>([...ACCOUNT_SHORT_NAME].map(([code, name]) => [norm(name).replace(/^ال/, ""), code]));

/** "9,000.00" / "٩٬٠٠٠٫٠٠" / "9000 ج.م" → 9000 (NaN when unreadable). */
export function parseAmountText(value: string): number {
  const cleaned = norm(value).replace(/[٬,\s]/g, "").replace(/٫/g, ".").replace(/(?:ج\.?م\.?|جنيه|egp)$/i, "");
  return /^\d+(\.\d+)?$/.test(cleaned) ? Number(cleaned) : Number.NaN;
}

/** Numeric (non-journal) answers may be negative: «-19,750.00», «−19,750», «(19,750.00)» (accounting loss). */
export function parseSignedAmountText(value: string): number {
  const raw = value.trim();
  const paren = /^\(\s*(.+?)\s*\)$/.exec(raw);
  const negative = Boolean(paren) || /^[-\u2212\u2013]/.test(raw);
  const body = paren ? paren[1] : raw.replace(/^[-\u2212\u2013]\s*/, "");
  const amount = parseAmountText(body);
  return Number.isFinite(amount) ? (negative ? -amount : amount) : Number.NaN;
}

function parseSide(value: string): "debit" | "credit" | null {
  const side = norm(value).toLowerCase().replace(/[.:]/g, "");
  if (["مدين", "debit", "dr", "مدين(dr)"].includes(side)) return "debit";
  if (["داين", "دائن", "credit", "cr", "دائن(cr)"].includes(side)) return "credit";
  return null;
}

function parseAccount(value: string): string {
  const text = norm(value);
  const code = text.match(/\d{4,5}/)?.[0];
  if (code) return code;
  const name = text.replace(/[()]/g, "").trim().replace(/^ال/, "");
  return CODE_BY_NAME.get(name) ?? value.trim();
}

export function parseJournalAnswerLines(text: string): (JournalAnswerLine | null)[] {
  return text
    .split("\n")
    .filter((line) => line.trim())
    .map((line) => {
      const parts = line.split(/[|｜\t]/).map((part) => part.trim()).filter(Boolean);
      if (parts.length < 3) return null;
      const side = parseSide(parts[1]);
      const amount = parseAmountText(parts[2]);
      if (!side || !Number.isFinite(amount)) return null;
      return { account: parseAccount(parts[0]), side, amount };
    });
}
