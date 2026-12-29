import { useEffect, useMemo, useRef, useState } from "react";
import { Briefcase, ChevronDown, GraduationCap, Play, Search, X } from "lucide-react";
import {
  JOB_AD_TERMS,
  JOB_AD_TERM_BY_ID,
  JOB_AD_TERM_CATEGORIES,
  JOB_AD_TERM_COVERAGE_LABEL,
  type JobAdTerm,
  type JobAdTermCategory,
} from "@/data/jobAdTerms";
import { ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import LessonReadOnlyDrawer from "@/components/references/LessonReadOnlyDrawer";
import { normalizeSearch } from "@/utils/globalSearch";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   JobAdTermsView — «مصطلحات لحديثي التخرج في إعلانات التوظيف»
   A collapsible section inside References → Jobs (#references/jobs), below
   the 24-role directory. 27 accordion cards: plain Egyptian meaning, what
   you actually do if hired, and a real ZeroSum lesson link (locked lessons
   open their preview card through the normal route). Local only — no new
   localStorage key; state lives in memory.
   ========================================================================== */

type CategoryFilter = "all" | JobAdTermCategory;

const COVERAGE_BADGE_CLASS: Record<JobAdTerm["coverage"], string> = {
  covered: "emg-badge emg-badge-success",
  foundation: "emg-badge emg-badge-gold",
  advanced: "emg-badge",
};

export default function JobAdTermsView({ api }: { api: AppApi }) {
  const { isEn } = api;
  const [sectionOpen, setSectionOpen] = useState(false);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [openCards, setOpenCards] = useState<ReadonlySet<string>>(new Set());
  /* Read-only lesson explanation (never the journey path, never a state write). */
  const [readOnlyLessonId, setReadOnlyLessonId] = useState<string | null>(null);
  const cardRefs = useRef(new Map<string, HTMLElement>());

  /* Debounced instant search (same 150ms rhythm as the other reference views). */
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(queryInput), 150);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  /* Deep link from the global header search (sessionStorage "emg_search_target"):
     expand the section, clear filters, open the matching card and scroll to it. */
  useEffect(() => {
    const apply = () => {
      try {
        const raw = window.sessionStorage.getItem("emg_search_target");
        if (!raw) return;
        const target = JSON.parse(raw) as { kind?: string; id?: string };
        if (target.kind !== "jobterm") return;
        window.sessionStorage.removeItem("emg_search_target");
        const targetId = target.id;
        if (!targetId || !JOB_AD_TERM_BY_ID.has(targetId)) return;
        setSectionOpen(true);
        setCategory("all");
        setQueryInput("");
        setQuery("");
        setOpenCards(new Set([targetId]));
        window.setTimeout(() => {
          cardRefs.current.get(targetId)?.scrollIntoView({ block: "center", behavior: "smooth" });
        }, 350);
      } catch {
        /* nothing to focus */
      }
    };
    apply();
    window.addEventListener("emg-search-target", apply);
    return () => window.removeEventListener("emg-search-target", apply);
  }, []);

  const filtered = useMemo(() => {
    const phrase = normalizeSearch(query);
    const tokens = phrase.split(" ").filter(Boolean);
    return JOB_AD_TERMS.filter((term) => {
      if (category !== "all" && term.category !== category) return false;
      if (tokens.length === 0) return true;
      const haystack = normalizeSearch(
        [term.termEn, term.termAr, term.plainAr, term.actionAr, ...term.keywordsAr].join(" "),
      );
      return tokens.every((token) => haystack.includes(token));
    });
  }, [query, category]);

  const allVisibleOpen = filtered.length > 0 && filtered.every((term) => openCards.has(term.id));

  const toggleCard = (id: string) => {
    setOpenCards((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllVisible = () => {
    setOpenCards((previous) => {
      if (filtered.every((term) => previous.has(term.id))) {
        const next = new Set(previous);
        filtered.forEach((term) => next.delete(term.id));
        return next;
      }
      const next = new Set(previous);
      filtered.forEach((term) => next.add(term.id));
      return next;
    });
  };

  const clearFilters = () => {
    setQueryInput("");
    setQuery("");
    setCategory("all");
  };

  return (
    <section className="emg-card overflow-hidden" aria-label={isEn ? "Job-ad terms for fresh graduates" : "مصطلحات لحديثي التخرج في إعلانات التوظيف"}>
      {/* Collapsible section header */}
      <button
        type="button"
        onClick={() => setSectionOpen((value) => !value)}
        aria-expanded={sectionOpen}
        aria-label={isEn ? "Toggle job-ad terms section" : "طي أو فتح قسم مصطلحات إعلانات التوظيف"}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
      >
        <span className="flex min-w-0 items-start gap-2.5">
          <GraduationCap size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-brand)]" />
          <span className="min-w-0">
            <span className="block text-sm font-bold text-[var(--emg-ink)]">
              {isEn ? "Job-ad terms for fresh graduates" : "مصطلحات لحديثي التخرج في إعلانات التوظيف"}
            </span>
            <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "You see this wording in job ads and it feels hard? Here is what it means in plain Egyptian, and what you will actually do if hired."
                : "بتشوف الكلام ده في إعلانات الشغل وتفتكره صعب؟ هنا معناه بالبلدي وإنت فعلًا هتعمل إيه لو اتقبلت."}
            </span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="num-tabular emg-badge">
            <bdi dir="ltr">{JOB_AD_TERMS.length}</bdi> {isEn ? "job-ad terms" : "مصطلح إعلانات"}
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn("text-[var(--emg-muted)] transition-transform", sectionOpen ? "rotate-180" : "rotate-0")}
          />
        </span>
      </button>

      <div className="accordion-body" data-open={sectionOpen}>
        <div className="accordion-inner">
          <div className="space-y-3 border-t border-[var(--emg-border)] p-3.5">
            {/* Light toolbar: instant search + filter pills + counter + expand/collapse all */}
            <div className="relative">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
              />
              <input
                className="emg-input"
                value={queryInput}
                onChange={(event) => setQueryInput(event.target.value)}
                placeholder={isEn ? "Search EN / AR / meaning…" : "ابحث بالإنجليزي أو العربي أو المعنى…"}
                aria-label={isEn ? "Search job-ad terms" : "بحث في مصطلحات إعلانات التوظيف"}
                /* inline: the unlayered .emg-input padding would otherwise win over utilities */
                style={{ paddingInlineStart: "2.75rem", paddingInlineEnd: "2.75rem" }}
              />
              {queryInput ? (
                <button
                  type="button"
                  className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--emg-muted)] hover:bg-[var(--emg-surface-alt)]"
                  onClick={() => {
                    setQueryInput("");
                    setQuery("");
                  }}
                  aria-label={isEn ? "Clear search" : "مسح البحث"}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                className="emg-chip"
                data-active={category === "all"}
                onClick={() => setCategory("all")}
                aria-pressed={category === "all"}
              >
                {isEn ? "All" : "الكل"}
              </button>
              {JOB_AD_TERM_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="emg-chip"
                  data-active={category === item.id}
                  onClick={() => setCategory(item.id)}
                  aria-pressed={category === item.id}
                >
                  {isEn ? item.en : item.ar}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="num-tabular text-[11px] font-bold text-[var(--emg-muted)]" dir="ltr">
                {filtered.length} / {JOB_AD_TERMS.length}
              </span>
              <button
                type="button"
                data-testid="jobterms-toggle-all"
                onClick={toggleAllVisible}
                aria-pressed={allVisibleOpen}
                disabled={filtered.length === 0}
                className="relative z-10 inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#047857]/40 bg-white px-3 text-[11px] font-bold text-[#047857] transition-colors hover:bg-[#F2F7F6] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronDown size={13} aria-hidden="true" className={cn("transition-transform", allVisibleOpen ? "rotate-180" : "rotate-0")} />
                {allVisibleOpen ? (isEn ? "Collapse all" : "اطوِ الكل") : (isEn ? "Expand all" : "افتح الكل")}
              </button>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-4 text-center">
                <p className="text-sm font-bold text-[var(--emg-ink)]">
                  {isEn ? "No terms match" : "مفيش مصطلحات مطابقة"}
                </p>
                <p className="mt-1 text-xs text-[var(--emg-muted)]">
                  {isEn ? "Try a different search or filter." : "جرّب بحث أو فلترة تانية."}
                </p>
                <button type="button" className="emg-btn emg-btn-secondary mt-3" onClick={clearFilters}>
                  {isEn ? "Clear search & filters" : "مسح البحث والفلترة"}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {filtered.map((term) => (
                  <JobAdTermCard
                    key={term.id}
                    term={term}
                    open={openCards.has(term.id)}
                    onToggle={() => toggleCard(term.id)}
                    onReadLesson={setReadOnlyLessonId}
                    isEn={isEn}
                    registerRef={(node) => {
                      if (node) cardRefs.current.set(term.id, node);
                      else cardRefs.current.delete(term.id);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Read-only lesson explanation (never the journey path). */}
      <LessonReadOnlyDrawer
        api={api}
        lessonId={readOnlyLessonId}
        onClose={() => setReadOnlyLessonId(null)}
      />
    </section>
  );
}

function JobAdTermCard({
  term,
  open,
  onToggle,
  onReadLesson,
  isEn,
  registerRef,
}: {
  term: JobAdTerm;
  open: boolean;
  onToggle: () => void;
  onReadLesson: (lessonId: string) => void;
  isEn: boolean;
  registerRef: (node: HTMLElement | null) => void;
}) {
  const coverage = JOB_AD_TERM_COVERAGE_LABEL[term.coverage];
  return (
    <article
      ref={registerRef}
      data-testid="jobterm-card"
      data-id={term.id}
      className="overflow-hidden rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)]"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={`${isEn ? "Toggle term" : "طي أو فتح المصطلح"}: ${term.termAr} — ${term.termEn}`}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-3 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
      >
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <bdi dir="ltr" className="num-tabular text-[13px] font-bold text-[var(--emg-brand)]">
            {term.termEn}
          </bdi>
          <span className="text-[13px] font-bold text-[var(--emg-ink)]">{term.termAr}</span>
          <span className={COVERAGE_BADGE_CLASS[term.coverage]}>{isEn ? coverage.en : coverage.ar}</span>
        </span>
        <ChevronDown
          size={17}
          aria-hidden="true"
          className={cn("shrink-0 text-[var(--emg-muted)] transition-transform", open ? "rotate-180" : "rotate-0")}
        />
      </button>

      <div className="accordion-body" data-open={open}>
        <div className="accordion-inner">
          <div className="space-y-2.5 border-t border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3.5">
            <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
              <span className="text-xs font-bold text-[var(--emg-brand)]">
                {isEn ? "What does it mean in plain Egyptian? " : "يعني إيه بالبلدي؟ "}
              </span>
              {term.plainAr}
            </p>
            <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
              <span className="text-xs font-bold text-[var(--emg-brand)]">
                {isEn ? "What will you actually do if hired? " : "هتعمل إيه فعلًا لو اتقبلت؟ "}
              </span>
              {term.actionAr}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[var(--emg-brand)]">
                {isEn ? "Where to train it?" : "فين تتدرّب عليه؟"}
              </span>
              {term.lessonIds.map((lessonId) => {
                const lesson = ALL_AVAILABLE_LESSON_BY_ID.get(lessonId);
                if (!lesson) return null;
                return (
                  <button
                    key={lessonId}
                    type="button"
                    onClick={() => onReadLesson(lessonId)}
                    aria-label={`${isEn ? "Read explanation of" : "قراءة شرح"}: ${isEn ? lesson.titleEn : lesson.titleAr}`}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#047857]/40 bg-white px-3 text-[11px] font-bold text-[#047857] transition-colors hover:bg-[#F2F7F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                  >
                    <Play size={12} aria-hidden="true" />
                    {isEn ? lesson.titleEn : lesson.titleAr}
                  </button>
                );
              })}
              {term.practiceStepAr ? (
                <span className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                  <Briefcase size={12} aria-hidden="true" className="mt-0.5 shrink-0" />
                  {term.practiceStepAr}
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
