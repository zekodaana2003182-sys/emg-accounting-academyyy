import { Fragment, createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Check, Plus, X } from "lucide-react";
import { ACCOUNT_SHORT_NAME, KNOWN_ACCOUNT_CODES, getAccountByCode, isAccountCodeNamed } from "@/utils/accountLabels";
import { GLOSSARY_TERMS, type GlossaryTerm } from "@/data/glossaryTerms";
import { cn } from "@/utils/cn";
import { splitEnglishAsides } from "@/utils/bidiText";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   RichText — shows a lesson string EXACTLY as written, but turns
   • the 19 baseline account codes (1010 … 5060),
   • the 20 glossary terms (and their Arabic short forms / synonyms), and
   • [[term_id|label]] markers
   into small dotted-underline buttons (same colour as the text) that open a
   popover: Arabic name · English name · one-line definition · «افتح في القاموس».
   The source text is never edited — only rendered differently (textContent is
   identical), and tapping a word never navigates by itself.
   ========================================================================== */

export interface PopoverEntry {
  key: string;
  titleAr: string;
  titleEn: string;
  definitionAr: string;
  /** Glossary term to focus when the link is used (for accounts: a related term, else a search). */
  termId?: string;
  query?: string;
}

/* Every known code (19 baseline + 6 reserved + 9 expanded training + practice codes). */
const CODES = KNOWN_ACCOUNT_CODES;
const TERM_BY_ID = new Map(GLOSSARY_TERMS.map((term) => [term.id, term]));
const ARABIC_LETTER = "\\u0621-\\u064A";

/** Arabic names a glossary term is recognised by: its title, its "/" and " و " halves, Arabic synonyms. */
function aliasesOf(term: GlossaryTerm): string[] {
  const out = new Set<string>();
  const add = (value: string) => {
    const text = value.trim();
    if (text.length >= 4 && /^[\u0600-\u06FF\s]+$/.test(text)) out.add(text);
  };
  add(term.termAr);
  for (const part of term.termAr.split(/\s\/\s|،|\sو(?=ال)/)) add(part);
  for (const synonym of term.synonymsAr) if (synonym.length >= 5) add(synonym);
  return [...out];
}

const TERM_ALIASES: { alias: string; termId: string }[] = (() => {
  const seen = new Set<string>();
  const rows: { alias: string; termId: string }[] = [];
  for (const term of GLOSSARY_TERMS) {
    for (const alias of aliasesOf(term)) {
      if (seen.has(alias)) continue;
      seen.add(alias);
      rows.push({ alias, termId: term.id });
    }
  }
  return rows.sort((a, b) => b.alias.length - a.alias.length);
})();
const TERM_ID_BY_ALIAS = new Map(TERM_ALIASES.map((row) => [row.alias, row.termId]));
const escapeRe = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/* group 1+2: [[id|label]] · group 3: account code · group 4: glossary alias (after an optional prefix letter) */
const MATCHER = new RegExp(
  `\\[\\[([a-z0-9_]+)\\|([^\\]]+)\\]\\]` +
    `|(?<![\\d.,/\\-])(${CODES.join("|")})(?!\\d)(?![.,]\\d)` +
    `|(?<![${ARABIC_LETTER}])[وبلفك]?(${TERM_ALIASES.map((row) => escapeRe(row.alias)).join("|")})(?![${ARABIC_LETTER}])`,
  "g",
);

type Part = { kind: "text"; value: string } | { kind: "token"; value: string; entry: PopoverEntry };

function entryForTerm(term: GlossaryTerm): PopoverEntry {
  return { key: `term:${term.id}`, titleAr: term.termAr, titleEn: term.termEn, definitionAr: term.simpleAr, termId: term.id };
}

function entryForCode(code: string): PopoverEntry | null {
  const account = getAccountByCode(code);
  if (!account) return null;
  const related = GLOSSARY_TERMS.find((term) => term.relatedCoaCodes.includes(code));
  return {
    key: `code:${code}`,
    titleAr: `${account.nameAr} (${code})`,
    titleEn: account.nameEn,
    definitionAr: account.descriptionAr,
    termId: related?.id,
    query: related ? undefined : account.nameAr,
  };
}

/* ---- Lesson scope ------------------------------------------------------------------
   The glossary entry «القيد العكسي» (reversing_entry) defines the accrual-reversal entry made at
   the start of a period. The two error-correction lessons use the same words for the reversal that
   cancels a wrong posted entry — so inside THOSE lessons the term is shown as plain text (no
   definition popup). The lesson strings themselves are not touched. */
const UNLINKED_TERMS_BY_LESSON: Record<string, ReadonlySet<string>> = {
  lesson_2_journal_entries: new Set(["reversing_entry"]),
  lesson_2_errors_correction: new Set(["reversing_entry"]),
};
const LessonScopeContext = createContext<string | null>(null);

export function RichTextLessonScope({ lessonId, children }: { lessonId: string | null | undefined; children: ReactNode }) {
  return <LessonScopeContext.Provider value={lessonId ?? null}>{children}</LessonScopeContext.Provider>;
}

export function parseRichText(text: string, options?: { unlinkTermIds?: ReadonlySet<string> }): Part[] {
  const unlink = options?.unlinkTermIds;
  const parts: Part[] = [];
  let last = 0;
  MATCHER.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = MATCHER.exec(text)) !== null) {
    const full = match[0];
    let tokenStart = match.index;
    const tokenEnd = match.index + full.length;
    let value = full;
    let entry: PopoverEntry | null = null;
    if (match[1]) {
      // [[term_id|label]] → the readable label (a popover when the term exists)
      value = match[2];
      const term = TERM_BY_ID.get(match[1]);
      entry = term ? entryForTerm(term) : null;
    } else if (match[3]) {
      entry = entryForCode(match[3]);
      // Show the Arabic account name next to a bare code ("1020" → "1020 البنك").
      if (entry && !isAccountCodeNamed(text, match.index, match[3])) value = `${match[3]} ${ACCOUNT_SHORT_NAME.get(match[3])}`;
    } else if (match[4]) {
      // keep the one-letter prefix (و / ب / ل / ف / ك) outside the button
      tokenStart = match.index + (full.length - match[4].length);
      value = match[4];
      const termId = TERM_ID_BY_ALIAS.get(match[4]);
      entry = termId && TERM_BY_ID.get(termId) ? entryForTerm(TERM_BY_ID.get(termId) as GlossaryTerm) : null;
    }
    if (entry && unlink && entry.termId && unlink.has(entry.termId)) {
      // term deliberately un-linked in this lesson → plain text (explicit [[id|label]] keeps its label)
      if (!match[1]) continue;
      entry = null;
    }
    if (!entry && !match[1]) continue; // unrecognised → stays plain text
    if (tokenStart > last) parts.push({ kind: "text", value: text.slice(last, tokenStart) });
    parts.push(entry ? { kind: "token", value, entry } : { kind: "text", value });
    last = tokenEnd;
  }
  if (last < text.length) parts.push({ kind: "text", value: text.slice(last) });
  return parts;
}

function Token({ api, value, entry }: { api: AppApi; value: string; entry: PopoverEntry }) {
  const [pos, setPos] = useState<{ left: number; width: number; top?: number; bottom?: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const open = pos !== null;
  const inQueue = entry.termId ? (api.state.reviewQueueIds ?? []).includes(entry.termId) : false;

  const toggle = () => {
    if (open) { setPos(null); return; }
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(320, vw - 24);
    const left = Math.max(12, Math.min(rect.left + rect.width / 2 - width / 2, vw - width - 12));
    const below = vh - rect.bottom;
    setPos(below >= 220 || below >= rect.top ? { left, width, top: rect.bottom + 8 } : { left, width, bottom: vh - rect.top + 8 });
  };

  useEffect(() => {
    if (!open) return undefined;
    const close = () => setPos(null);
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (popoverRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      close();
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { event.stopPropagation(); close(); buttonRef.current?.focus(); } };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey, true);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  const openInGlossary = () => {
    try {
      window.sessionStorage.setItem("emg_search_target", JSON.stringify(entry.termId ? { kind: "glossary", id: entry.termId } : { kind: "glossary", query: entry.query ?? entry.titleAr }));
    } catch { /* the glossary still opens */ }
    setPos(null);
    api.openReferencesSection("glossary");
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        data-richtext-token={entry.key}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={toggle}
        className="inline cursor-pointer rounded-sm border-0 bg-transparent p-0 align-baseline font-[inherit] text-[length:inherit] leading-[inherit] text-[color:inherit] underline decoration-dotted decoration-1 underline-offset-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#047857]/50"
      >
        {value}
      </button>
      {open && pos
        ? createPortal(
            <div
              ref={popoverRef}
              role="dialog"
              aria-label={`${entry.titleAr} — ${entry.titleEn}`}
              data-testid="term-popover"
              dir="rtl"
              className="fixed z-[120] rounded-xl border border-[var(--emg-secondary)] bg-[var(--emg-surface)] p-3 text-start shadow-[var(--emg-shadow-pop)]"
              style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom }}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p data-testid="term-popover-ar" className="text-sm font-bold text-[var(--emg-brand)]">{entry.titleAr}</p>
                  <p data-testid="term-popover-en" className="num-tabular mt-0.5 text-[11px] font-semibold text-[var(--emg-muted)]" dir="ltr">{entry.titleEn}</p>
                </div>
                <button type="button" onClick={() => setPos(null)} aria-label="إغلاق" className="emg-icon-btn h-8 w-8 shrink-0"><X size={14} aria-hidden="true" /></button>
              </div>
              <p data-testid="term-popover-def" className="mt-2 text-xs leading-relaxed text-[var(--emg-ink)]">{entry.definitionAr}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button type="button" data-testid="term-popover-open" onClick={openInGlossary} className="relative z-10 emg-btn emg-btn-secondary min-h-10 px-3 text-[11px]">
                  <BookOpen size={13} aria-hidden="true" />افتح في القاموس
                </button>
                {entry.termId ? (
                  <button type="button" onClick={() => api.toggleGlossaryReview(entry.termId as string)} className="emg-btn emg-btn-secondary min-h-10 px-3 text-[11px]">
                    {inQueue ? <Check size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />}
                    {inQueue ? "تمت الإضافة ✓" : "أضف لمراجعتي"}
                  </button>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

export default function RichText({ api, text, className }: { api: AppApi; text: string; className?: string }) {
  const lessonId = useContext(LessonScopeContext);
  const unlinkTermIds = lessonId ? UNLINKED_TERMS_BY_LESSON[lessonId] : undefined;
  // English terms written in brackets in the middle of an Arabic sentence move to a quiet secondary line.
  const { main, asides } = useMemo(() => splitEnglishAsides(text), [text]);
  const parts = useMemo(() => parseRichText(main, { unlinkTermIds }), [main, unlinkTermIds]);
  const aside = asides.length ? (
    <bdi dir="ltr" data-testid="en-aside" className="emg-en-aside mt-0.5 block text-start text-[0.85em] font-semibold text-[var(--emg-muted)]">
      {asides.join(" · ")}
    </bdi>
  ) : null;
  if (parts.every((part) => part.kind === "text")) {
    // Join the PARSED parts, not `main`: an un-linked [[id|label]] is already reduced to its label there.
    const plain = parts.map((part) => part.value).join("");
    return aside ? <>{plain}{aside}</> : <>{plain}</>;
  }
  return (
    <>
      <span className={cn("inline", className)}>
        {parts.map((part, index) =>
          part.kind === "text" ? <Fragment key={index}>{part.value}</Fragment> : <Token key={index} api={api} value={part.value} entry={part.entry} />,
        )}
      </span>
      {aside}
    </>
  );
}
