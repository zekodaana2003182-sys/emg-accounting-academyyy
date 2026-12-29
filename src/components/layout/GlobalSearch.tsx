import { useEffect, useMemo, useRef, useState } from "react";
import { Lock, Search, X } from "lucide-react";
import { getLessonUnlock } from "@/utils/lessonUnlock";
import { searchAll, type SearchItem } from "@/utils/globalSearch";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   GlobalSearch — instant search in the header.
   Desktop: an input with a results dropdown. Mobile (390px): a search icon that
   opens a full-screen search. Results are grouped by type (max 5 each) with a
   context line; Enter opens the first result (a locked lesson opens its preview
   card — never the full lesson).
   ========================================================================== */

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

/** Opens the interview-bank tab and expands the matching question (without touching that screen's code). */
async function revealInterviewQuestion(questionAr: string): Promise<void> {
  const needle = questionAr.replace(/\s+/g, " ").trim().slice(0, 40);
  for (let attempt = 0; attempt < 30; attempt++) {
    await wait(120);
    const toggle = [...document.querySelectorAll<HTMLButtonElement>("button")].find((button) => (button.textContent ?? "").includes("بنك أسئلة الإنترفيو") && button.offsetParent !== null);
    if (!toggle) continue;
    const article = [...document.querySelectorAll<HTMLElement>("article")].find((node) => (node.textContent ?? "").replace(/\s+/g, " ").includes(needle));
    if (!article) {
      if (toggle.getAttribute("aria-pressed") !== "true" && toggle.getAttribute("aria-selected") !== "true") toggle.click();
      continue;
    }
    const header = article.querySelector<HTMLButtonElement>("button[aria-expanded]");
    if (header && header.getAttribute("aria-expanded") === "false") header.click();
    window.setTimeout(() => article.scrollIntoView({ block: "center", behavior: "smooth" }), 250);
    return;
  }
}

function Results({ groups, active, onChoose, onHover, api }: {
  groups: ReturnType<typeof searchAll>;
  active: number;
  onChoose: (item: SearchItem) => void;
  onHover: (index: number) => void;
  api: AppApi;
}) {
  let index = -1;
  return (
    <div data-testid="search-results" role="listbox" className="space-y-3">
      {groups.map((group) => (
        <div key={group.kind} data-testid={`search-group-${group.kind}`}>
          <p className="px-1 pb-1 text-[11px] font-bold text-[var(--emg-muted)]">{group.labelAr}</p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              index += 1;
              const position = index;
              const locked = item.kind === "lesson" && !getLessonUnlock(item.id, api.state).unlocked;
              return (
                <li key={`${item.kind}:${item.id}`}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={position === active}
                    data-testid="search-result"
                    data-kind={item.kind}
                    data-id={item.id}
                    onMouseEnter={() => onHover(position)}
                    onClick={() => onChoose(item)}
                    className={cn(
                      "flex min-h-11 w-full cursor-pointer flex-col items-start rounded-xl border px-3 py-2 text-start transition-colors",
                      position === active ? "border-[#047857] bg-[var(--emg-surface-alt)]" : "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[#047857]/50",
                    )}
                  >
                    <span className="line-clamp-2 text-xs font-bold leading-relaxed text-[var(--emg-ink)]">{item.title}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-[var(--emg-muted)]">
                      {item.context}
                      {locked ? <span className="inline-flex items-center gap-0.5 font-bold"><Lock size={10} aria-hidden="true" />مقفول</span> : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export default function GlobalSearch({ api, onOpenLesson, variant }: { api: AppApi; onOpenLesson?: (lessonId: string) => void; variant: "desktop" | "mobile" }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const groups = useMemo(() => searchAll(query), [query]);
  const flat = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const hasQuery = query.trim().length > 0;

  useEffect(() => { setActive(0); }, [query]);

  const close = () => { setOpen(false); setQuery(""); };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { event.stopPropagation(); close(); } };
    const onDown = (event: PointerEvent) => { if (variant === "desktop" && rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown, true);
    return () => { document.removeEventListener("keydown", onKey, true); document.removeEventListener("pointerdown", onDown, true); };
  }, [open, variant]);

  useEffect(() => {
    if (!open || variant !== "mobile") return undefined;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    inputRef.current?.focus();
    return () => { document.body.style.overflow = before; };
  }, [open, variant]);

  const setTarget = (kind: string, id: string) => {
    try { window.sessionStorage.setItem("emg_search_target", JSON.stringify({ kind, id })); } catch { /* ignore */ }
    window.dispatchEvent(new Event("emg-search-target"));
  };

  const choose = (item: SearchItem) => {
    close();
    inputRef.current?.blur();
    if (item.kind === "lesson") { onOpenLesson?.(item.id); return; }
    if (item.kind === "term") { setTarget("glossary", item.id); api.openReferencesSection("glossary"); return; }
    if (item.kind === "role") { setTarget("role", item.id); api.openReferencesSection("roles"); return; }
    if (item.kind === "excel") { setTarget("excel", item.id); api.openReferencesSection("excel"); return; }
    if (item.kind === "jobterm") { setTarget("jobterm", item.id); api.openReferencesSection("roles"); return; }
    api.openReferencesSection("postgrad");
    void revealInterviewQuestion(item.title);
  };

  const onInputKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") { event.preventDefault(); setActive((value) => Math.min(value + 1, Math.max(flat.length - 1, 0))); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setActive((value) => Math.max(value - 1, 0)); }
    else if (event.key === "Enter") { event.preventDefault(); const item = flat[active] ?? flat[0]; if (item) choose(item); }
  };

  const field = (
    <div className="relative">
      <Search size={15} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]" />
      <input
        ref={inputRef}
        type="search"
        data-testid="global-search-input"
        value={query}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onInputKey}
        placeholder="ابحث في الدروس والمصطلحات والوظائف…"
        aria-label="بحث عام في الأكاديمية"
        autoComplete="off"
        className="emg-input w-full text-xs [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-cancel-button]:appearance-none"
        /* inline: the unlayered .emg-input padding would otherwise win over utilities */
        style={{ height: "2.5rem", paddingInlineStart: "2.25rem", paddingInlineEnd: "2.25rem" }}
      />
      {query ? (
        <button type="button" onClick={() => { setQuery(""); inputRef.current?.focus(); }} aria-label="مسح البحث" className="absolute end-1 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--emg-muted)]"><X size={14} aria-hidden="true" /></button>
      ) : null}
    </div>
  );

  const body = hasQuery
    ? flat.length
      ? <Results groups={groups} active={active} onChoose={choose} onHover={setActive} api={api} />
      : <p data-testid="search-empty" className="rounded-xl border border-dashed border-[var(--emg-border)] p-4 text-center text-xs text-[var(--emg-muted)]">مفيش نتايج لـ «{query.trim()}»</p>
    : <p className="p-2 text-center text-xs text-[var(--emg-muted)]">اكتب كلمة: درس، مصطلح، وظيفة، سؤال إنترفيو أو دالة Excel.</p>;

  if (variant === "desktop") {
    return (
      <div ref={rootRef} data-testid="global-search-desktop" className="relative w-[200px] shrink xl:w-[280px]">
        {field}
        {open && hasQuery ? (
          <div className="absolute end-0 top-full z-50 mt-2 max-h-[70vh] w-[min(440px,92vw)] overflow-y-auto rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3 shadow-[var(--emg-shadow-pop)]">{body}</div>
        ) : null}
      </div>
    );
  }
  return (
    <>
      <button
        type="button"
        data-testid="global-search-open"
        onClick={() => setOpen(true)}
        aria-label="بحث"
        title="بحث"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--emg-brand)] transition-colors hover:bg-[var(--emg-surface-alt)] sm:h-10 sm:w-10"
      >
        <Search size={18} aria-hidden="true" />
      </button>
      {open ? (
        <div data-testid="global-search-overlay" role="dialog" aria-modal="true" aria-label="البحث" className="fixed inset-0 z-[100] flex flex-col bg-[var(--emg-bg)]">
          <div className="flex items-center gap-2 border-b border-[var(--emg-border)] bg-[var(--emg-surface)] px-4 py-2.5">
            <div className="min-w-0 flex-1">{field}</div>
            <button type="button" onClick={close} aria-label="إغلاق البحث" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--emg-ink)] hover:bg-[var(--emg-surface-alt)]"><X size={18} aria-hidden="true" /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">{body}</div>
        </div>
      ) : null}
    </>
  );
}
