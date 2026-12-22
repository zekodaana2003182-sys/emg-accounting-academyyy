import { useMemo, useState } from "react";
import { Check, Plus, Sparkles, X } from "lucide-react";
import { GLOSSARY_TERMS } from "@/data/glossaryTerms";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   InlineGlossaryText — parses [[termId|display text]] tokens into dotted
   underlined buttons. Tapping opens an inline glossary panel inside the
   current drawer (no second Drawer, so we never stack drawers) with the real
   glossary entry and a working "أضف لمراجعتي" toggle.
   ========================================================================== */

interface InlineGlossaryTextProps {
  api: AppApi;
  text: string;
  className?: string;
}

type TextPart =
  | { kind: "text"; value: string }
  | { kind: "token"; value: string; termId: string };

const TOKEN_REGEX = /\[\[([a-z0-9_]+)\|([^\]]+)\]\]/g;

export default function InlineGlossaryText({
  api,
  text,
  className,
}: InlineGlossaryTextProps) {
  const { state } = api;
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);

  const parts = useMemo<TextPart[]>(() => {
    const result: TextPart[] = [];
    let lastIndex = 0;
    TOKEN_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = TOKEN_REGEX.exec(text)) !== null) {
      if (match.index > lastIndex) {
        result.push({ kind: "text", value: text.slice(lastIndex, match.index) });
      }
      result.push({
        kind: "token",
        value: match[2],
        termId: match[1],
      });
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) {
      result.push({ kind: "text", value: text.slice(lastIndex) });
    }
    return result;
  }, [text]);

  const selectedTerm = selectedTermId
    ? GLOSSARY_TERMS.find((term) => term.id === selectedTermId) ?? null
    : null;
  const inQueue = selectedTerm
    ? (state.reviewQueueIds ?? []).includes(selectedTerm.id)
    : false;

  return (
    <>
      <span className={cn("inline", className)}>
        {parts.map((part, index) => {
          if (part.kind === "text") {
            return <span key={`text-${index}`}>{part.value}</span>;
          }
          const term = GLOSSARY_TERMS.find((item) => item.id === part.termId);
          if (!term) {
            return <span key={`token-${index}`}>{part.value}</span>;
          }
          return (
            <button
              key={`token-${index}`}
              type="button"
              onClick={() =>
                setSelectedTermId((current) =>
                  current === term.id ? null : term.id,
                )
              }
              className="inline min-h-[24px] cursor-pointer rounded px-0.5 text-[var(--emg-secondary)] underline decoration-dotted underline-offset-2 transition-colors hover:text-[var(--emg-brand)] hover:decoration-solid"
              title={`${term.termAr} — ${term.termEn}`}
              aria-label={`${term.termAr} — ${term.termEn}`}
            >
              {part.value}
            </button>
          );
        })}
      </span>

      {selectedTerm ? (
        <div className="mt-2 rounded-xl border border-[var(--emg-secondary)] bg-[var(--emg-surface-alt)] p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-brand)]">
                <Sparkles size={13} aria-hidden="true" />
                {selectedTerm.termAr}
              </p>
              <p className="num-tabular mt-0.5 text-[10px] text-[var(--emg-muted)]" dir="ltr">
                {selectedTerm.termEn}
              </p>
            </div>
            <button
              type="button"
              className="emg-icon-btn h-9 w-9"
              onClick={() => setSelectedTermId(null)}
              aria-label="إغلاق المصطلح"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--emg-ink)]">
            {selectedTerm.simpleAr}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
            {selectedTerm.exampleAr}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button
              type="button"
              className="emg-btn emg-btn-secondary min-h-11 px-3 text-[11px]"
              onClick={() => api.toggleGlossaryReview(selectedTerm.id)}
            >
              {inQueue ? (
                <Check size={13} aria-hidden="true" />
              ) : (
                <Plus size={13} aria-hidden="true" />
              )}
              {inQueue
                ? "تمت الإضافة ✓"
                : "أضف لمراجعتي"}
            </button>
            {selectedTerm.relatedCoaCodes.length > 0 ? (
              <span className="emg-badge">
                {selectedTerm.relatedCoaCodes.map((code) => (
                  <span key={code} className="num-tabular" dir="ltr">
                    {code}
                  </span>
                ))}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
