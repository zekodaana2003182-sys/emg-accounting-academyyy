/* ==========================================================================
   bidiText — render-time helpers that keep Arabic and English apart.
   The lesson / simulator SOURCE strings are never edited: the helpers only
   change how they are displayed (English asides move to a secondary line,
   Latin runs / codes are isolated in <bdi dir="ltr">).
   ========================================================================== */

const ARABIC = "\\u0600-\\u06FF";

/* "(Accounting Profit)", "(PO)", "(3-Way Match)", "(IFRS 15)" written right after an Arabic word.
   Must start with a letter (so "(4,500.00)" / "(1020)" / "(Dr 1050)" amounts and journal lines are untouched). */
const ASIDE_RE = new RegExp(`(?<=[${ARABIC}])[ \\t]*\\(([A-Za-z0-9][A-Za-z0-9 \\-/&.']{1,40})\\)`, "g");

export interface SplitAsides {
  /** The sentence without the parenthesised English terms. */
  main: string;
  /** The English terms, de-duplicated, in order of appearance. */
  asides: string[];
}

/** True when the string is an Arabic sentence (not a code / formula / journal line). */
function isArabicSentence(text: string): boolean {
  const arabicLetters = text.match(new RegExp(`[${ARABIC}]`, "g"))?.length ?? 0;
  return arabicLetters >= 4;
}

/** Pull `(English Term)` out of the middle of an Arabic sentence. */
export function splitEnglishAsides(text: string): SplitAsides {
  if (!text || !text.includes("(") || !isArabicSentence(text)) return { main: text, asides: [] };
  const asides: string[] = [];
  const main = text.replace(ASIDE_RE, (match: string, term: string) => {
    if (!/[A-Za-z]/.test(term)) return match; // "(1020)" / "(15)" stay in place
    const clean = term.trim();
    if (!asides.includes(clean)) asides.push(clean);
    return "";
  });
  if (asides.length === 0) return { main: text, asides: [] };
  return { main: main.replace(/[ \t]{2,}/g, " ").replace(/\s+([،.؟:؛!])/g, "$1"), asides };
}

/* A run of Latin letters / digits / codes: PO-014, GRN-021, INV-NIL-101, 3-Way Match, IFRS 15 … */
const LATIN_RUN = /([A-Za-z0-9]+(?:[ \-/&._][A-Za-z0-9]+)*)/g;

export type BidiSegment = { kind: "ar" | "ltr"; value: string };

/** Split a string into Arabic segments and isolated LTR runs (runs without a Latin letter stay Arabic-side). */
export function segmentLatinRuns(text: string): BidiSegment[] {
  const out: BidiSegment[] = [];
  for (const piece of text.split(LATIN_RUN)) {
    if (!piece) continue;
    out.push({ kind: /[A-Za-z]/.test(piece) ? "ltr" : "ar", value: piece });
  }
  return out;
}

/** "title (3-Way Match)" → { title: "title", aside: "3-Way Match" } (only for an Arabic title). */
export function splitTitleAside(text: string): { title: string; aside: string | null } {
  const { main, asides } = splitEnglishAsides(text);
  return { title: main.trim(), aside: asides.length ? asides.join(" · ") : null };
}
