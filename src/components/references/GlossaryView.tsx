import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Bookmark,
  Check,
  Layers,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import SmartReminderBanner from "@/components/common/SmartReminderBanner";
import { GLOSSARY_CATEGORIES, GLOSSARY_TERMS, type GlossaryCategory, type GlossaryTerm } from "@/data/glossaryTerms";
import { normalizeDigits } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   GlossaryView — 20 bilingual foundational terms with a working review
   toggle. Exports TermDetailDrawer so HomeTab can reuse the same definition
   drawer from the Quick Review strip.
   ========================================================================== */

type CategoryFilter = "all" | GlossaryCategory;

export default function GlossaryView({ api }: { api: AppApi }) {
  const { state, isEn } = api;
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [reviewOnly, setReviewOnly] = useState(false);
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);

  /* Deep link from the lesson popovers / global search (sessionStorage "emg_search_target"). */
  useEffect(() => {
    const apply = () => {
      try {
        const raw = window.sessionStorage.getItem("emg_search_target");
        if (!raw) return;
        const target = JSON.parse(raw) as { kind?: string; id?: string; query?: string };
        if (target.kind !== "glossary") return;
        window.sessionStorage.removeItem("emg_search_target");
        if (target.id && GLOSSARY_TERMS.some((term) => term.id === target.id)) setSelectedTermId(target.id);
        else if (target.query) { setQueryInput(target.query); setQuery(target.query); }
      } catch {
        /* nothing to focus */
      }
    };
    apply();
    window.addEventListener("emg-search-target", apply);
    return () => window.removeEventListener("emg-search-target", apply);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(queryInput), 150);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  const filtered = useMemo(() => {
    const normalized = normalizeDigits(query).trim().toLowerCase();
    return GLOSSARY_TERMS.filter((term) => {
      if (category !== "all" && term.category !== category) return false;
      if (reviewOnly && !state.reviewQueueIds.includes(term.id)) return false;
      if (!normalized) return true;
      const haystack = [term.termAr, term.termEn, ...term.synonymsAr].join(" ").toLowerCase();
      return haystack.includes(normalized);
    });
  }, [query, category, reviewOnly, state.reviewQueueIds]);

  const selectedTerm =
    selectedTermId === null
      ? null
      : GLOSSARY_TERMS.find((term) => term.id === selectedTermId) ?? null;

  const clearFilters = () => {
    setQueryInput("");
    setQuery("");
    setCategory("all");
    setReviewOnly(false);
  };

  return (
    <div className="space-y-4">
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="emg-section-title">
            <BookOpen size={17} aria-hidden="true" />
            {isEn ? "20 bilingual accounting terms" : "20 مصطلحًا محاسبيًا ثنائي اللغة"}
          </h2>
          <span className="num-tabular emg-badge" dir="ltr">
            {filtered.length} / {GLOSSARY_TERMS.length}
          </span>
        </div>

        <div className="relative mt-3">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
          />
          <input
            className="emg-input ps-10"
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder={isEn ? "Search AR / EN / synonyms…" : "ابحث بالعربي أو الإنجليزي أو المرادفات…"}
            aria-label={isEn ? "Search glossary" : "بحث في المصطلحات"}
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

        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            className="emg-chip"
            data-active={category === "all"}
            onClick={() => setCategory("all")}
            aria-pressed={category === "all"}
          >
            {isEn ? "All categories" : "كل التصنيفات"}
          </button>
          {GLOSSARY_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              className="emg-chip"
              data-active={category === item}
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            className="emg-chip"
            data-active={reviewOnly}
            onClick={() => setReviewOnly((value) => !value)}
            aria-pressed={reviewOnly}
          >
            <Bookmark size={13} aria-hidden="true" />
            {isEn ? "In my review list" : "في قائمة مراجعتي"}
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-4 text-center">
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
        ) : null}
      </section>

      {filtered.length > 0 ? (
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((term) => {
            const inQueue = state.reviewQueueIds.includes(term.id);
            return (
              <button
                key={term.id}
                type="button"
                onClick={() => setSelectedTermId(term.id)}
                className={cn(
                  "emg-card flex flex-col gap-2 p-3.5 text-start transition-colors hover:border-[var(--emg-secondary)]",
                  inQueue && "border-[var(--emg-brand)]",
                )}
              >
                <span className="flex flex-wrap items-center gap-1">
                  <span className="emg-badge">{term.category}</span>
                  {inQueue ? (
                    <span className="emg-badge emg-badge-success">
                      <Check size={10} aria-hidden="true" />
                      {isEn ? "In review" : "في المراجعة"}
                    </span>
                  ) : null}
                </span>
                <span className="block">
                  <span className="block text-sm font-bold text-[var(--emg-ink)]">{term.termAr}</span>
                  <span className="num-tabular mt-0.5 block text-[10px] text-[var(--emg-muted)]" dir="ltr">
                    {term.termEn}
                  </span>
                </span>
                <span className="line-clamp-3 text-xs leading-relaxed text-[var(--emg-muted)]">
                  {term.simpleAr}
                </span>
              </button>
            );
          })}
        </section>
      ) : null}

      <TermDetailDrawer
        term={selectedTerm}
        open={selectedTerm !== null}
        onClose={() => setSelectedTermId(null)}
        api={api}
        context="glossary"
      />
    </div>
  );
}

/* --------------------------------------------------------------------------
   Reusable term definition drawer (also used by HomeTab Quick Review)
   -------------------------------------------------------------------------- */

export function TermDetailDrawer({
  term,
  open,
  onClose,
  api,
  context = "glossary",
}: {
  term: GlossaryTerm | null;
  open: boolean;
  onClose: () => void;
  api: AppApi;
  context?: "glossary" | "review";
}) {
  const { state, isEn, patchState, addAudit, showToast } = api;

  if (!term) {
    return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  }

  const inQueue = state.reviewQueueIds.includes(term.id);
  const tone = state.explanationTone;
  const emphasizeAcademic = tone === "calm_lecturer";
  const emphasizeEnglish = isEn || tone === "direct_pro";

  const toggleReview = () => {
    const current = state.reviewQueueIds;
    const next = inQueue ? current.filter((id) => id !== term.id) : [...current, term.id];
    patchState({ reviewQueueIds: next });
    addAudit({
      actionType: "glossary_review_toggled",
      summaryAr: inQueue
        ? `تمت إزالة المصطلح «${term.termAr}» من المراجعة`
        : `تمت إضافة المصطلح «${term.termAr}» إلى المراجعة`,
      beforeValue: inQueue ? "في المراجعة" : "غير موجود",
      afterValue: inQueue ? "غير موجود" : "في المراجعة",
    });
    showToast(
      inQueue
        ? isEn
          ? "Removed from review"
          : "تمت الإزالة من المراجعة"
        : isEn
          ? "Added to review"
          : "تمت الإضافة إلى المراجعة",
      "success",
    );
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEn ? term.termEn : term.termAr}
      subtitle={`${term.category} · ${term.termEn}`}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className="emg-btn emg-btn-secondary" onClick={onClose}>
            {isEn ? "Close" : "إغلاق"}
          </button>
          <button
            type="button"
            className={cn("emg-btn", inQueue ? "emg-btn-secondary" : "emg-btn-primary")}
            onClick={toggleReview}
          >
            {inQueue ? (
              <>
                <Check size={16} aria-hidden="true" />
                {context === "review"
                  ? isEn
                    ? "Remove from review ✓"
                    : "إزالة من المراجعة ✓"
                  : isEn
                    ? "Added ✓"
                    : "تمت الإضافة ✓"}
              </>
            ) : (
              <>
                <Plus size={16} aria-hidden="true" />
                {isEn ? "Add to my review" : "أضف لمراجعتي"}
              </>
            )}
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        <SmartReminderBanner key={term.id} api={api} termId={term.id} />
        <div className="flex flex-wrap items-center gap-1">
          <span className="emg-badge">{term.category}</span>
          <span className={cn("emg-badge", inQueue ? "emg-badge-success" : "")}>
            <Bookmark size={10} aria-hidden="true" />
            {inQueue ? (isEn ? "In review list" : "في قائمة المراجعة") : (isEn ? "Not in review" : "مش في المراجعة")}
          </span>
        </div>

        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
          <p className="text-lg font-bold text-[var(--emg-ink)]">{term.termAr}</p>
          <p className="num-tabular mt-0.5 text-sm font-semibold text-[var(--emg-secondary)]" dir="ltr">
            {term.termEn}
          </p>
          {emphasizeEnglish ? (
            <p className="mt-1 text-[10px] font-bold text-[var(--emg-brand)]">
              {isEn ? "English term emphasized" : "المصطلح الإنجليزي ظاهر لأنه روح الشرح الحالية"}
            </p>
          ) : null}
        </div>

        <div
          className={cn(
            "rounded-xl border p-3",
            emphasizeAcademic
              ? "border-[var(--emg-brand)] bg-[var(--emg-surface-alt)]"
              : "border-[var(--emg-border)] bg-[var(--emg-surface)]",
          )}
        >
          <p className="text-[11px] font-bold text-[var(--emg-secondary)]">
            {isEn ? "Simple Egyptian explanation" : "الشرح المبسط بالعربي المصري"}
          </p>
          <p className={cn("mt-1 text-sm leading-relaxed text-[var(--emg-ink)]", emphasizeAcademic && "font-semibold")}>
            {term.simpleAr}
          </p>
        </div>

        <div
          className={cn(
            "rounded-xl border p-3",
            emphasizeAcademic
              ? "border-[var(--emg-brand)] bg-[var(--emg-surface-alt)]"
              : "border-[var(--emg-border)] bg-[var(--emg-surface)]",
          )}
        >
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-secondary)]">
            <Sparkles size={12} aria-hidden="true" />
            {isEn ? "Academic explanation" : "الشرح الأكاديمي"}
          </p>
          <p className={cn("mt-1 text-sm leading-relaxed text-[var(--emg-ink)]", emphasizeAcademic && "font-semibold")}>
            {term.academicAr}
          </p>
          {emphasizeAcademic ? (
            <p className="mt-1 text-[10px] font-bold text-[var(--emg-brand)]">
              {isEn ? "Emphasized because your tone is calm lecturer" : "مميز لأن روح الشرح الحالية «المحاضر الهادي»"}
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
          <p className="text-[11px] font-bold text-[var(--emg-success)]">
            {isEn ? "Concrete EMG Trading example" : "مثال عملي من EMG Trading"}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--emg-ink)]">{term.exampleAr}</p>
        </div>

        {term.synonymsAr.length > 0 ? (
          <div>
            <p className="emg-label">{isEn ? "Synonyms" : "المرادفات"}</p>
            <div className="flex flex-wrap gap-1.5">
              {term.synonymsAr.map((synonym) => (
                <span key={synonym} className="emg-badge">
                  {synonym}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {term.relatedCoaCodes.length > 0 ? (
          <div>
            <p className="emg-label">
              <span className="inline-flex items-center gap-1.5">
                <Layers size={12} aria-hidden="true" />
                {isEn ? "Related EMG Trading accounts" : "الحسابات المرتبطة في EMG Trading"}
              </span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {term.relatedCoaCodes.map((code) => (
                <span key={code} className="emg-badge num-tabular" dir="ltr">
                  {code}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <p className="emg-banner-info">
          {isEn
            ? "Adding this term puts it in the Quick Review strip on My Journey. Removing it clears it immediately."
            : "إضافة المصطلح دي بتظهره في شريط المراجعة السريعة في تبويب رحلتي. الإزالة بتمسحه فورًا."}
        </p>
      </div>
    </Drawer>
  );
}
