import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Compass,
  Copy,
  Layers,
  Search,
  Sparkles,
} from "lucide-react";
import {
  ACCOUNTING_SOFTWARE_GUIDE,
  SOFTWARE_CATEGORIES,
  SOFTWARE_DISCLAIMER_AR,
  SOFTWARE_DISCLAIMER_EN,
  type AccountingSoftwareItem,
  type SoftwareCategory,
  TOOLS_COUNT_INCLUDING_EXCEL,
} from "@/data/accountingSoftware";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   AccountingSoftwareGuide — Arab-World Accounting & ERP Guide (Phase 7A)
   - Honest disclaimer banner (no prices, no raw URLs, no legal guarantees).
   - Category filter pills with crisp contrast (`text-white relative z-10`).
   - 3-choice Interactive Software Finder (company size + level + main goal).
   - Responsive 1-col (mobile 360px) / 2-col (desktop) card grid.
   - Copyable search-hint string (zero external links).
   ========================================================================== */

type CategoryFilter = "all" | SoftwareCategory;
type FinderSize = "small" | "mid" | "large";
type FinderLevel = "beginner" | "intermediate" | "advanced";
type FinderGoal = "daily_books" | "inventory_ops" | "remote_career";

function computeFinderMatches(
  size: FinderSize,
  level: FinderLevel,
  goal: FinderGoal,
): string[] {
  if (goal === "remote_career") {
    return size === "large"
      ? ["excel_sheets", "quickbooks_online", "sap_b1_netsuite"]
      : ["excel_sheets", "quickbooks_online", "zoho_books"];
  }
  if (size === "large" || level === "advanced") {
    return ["excel_sheets", "sap_b1_netsuite", "odoo_accounting"];
  }
  if (size === "mid" || goal === "inventory_ops") {
    return level === "beginner"
      ? ["excel_sheets", "odoo_accounting", "daftra"]
      : ["odoo_accounting", "onyx_pro", "smacc"];
  }
  return ["excel_sheets", "daftra", "qoyod"];
}

function categoryBadgeLabel(category: SoftwareCategory, isEn: boolean): string {
  const found = SOFTWARE_CATEGORIES.find((item) => item.id === category);
  if (!found) return category;
  return isEn ? found.en : found.ar;
}

export default function AccountingSoftwareGuide({ api }: { api: AppApi }) {
  const { isEn } = api;
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [finderOpen, setFinderOpen] = useState(true);
  const [size, setSize] = useState<FinderSize>("small");
  const [level, setLevel] = useState<FinderLevel>("beginner");
  const [goal, setGoal] = useState<FinderGoal>("daily_books");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const recommendedIds = useMemo(
    () => new Set(computeFinderMatches(size, level, goal)),
    [size, level, goal],
  );

  const recommendedTools = useMemo(() => {
    const order = computeFinderMatches(size, level, goal);
    return order
      .map((id) => ACCOUNTING_SOFTWARE_GUIDE.find((item) => item.id === id))
      .filter((item): item is AccountingSoftwareItem => Boolean(item));
  }, [size, level, goal]);

  const filtered = useMemo(() => {
    if (category === "all") return ACCOUNTING_SOFTWARE_GUIDE;
    return ACCOUNTING_SOFTWARE_GUIDE.filter((item) => item.category === category);
  }, [category]);

  const handleCopySearch = async (item: AccountingSoftwareItem) => {
    const text = item.searchHintAr;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement("textarea");
        el.value = text;
        el.setAttribute("readonly", "true");
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 2000);
    } catch {
      api.showToast(
        isEn ? "Could not copy — select the text manually." : "تعذّر النسخ التلقائي — انسخ عبارة البحث يدويًا.",
        "info",
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Header + Honest disclaimer */}
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="emg-section-title">
              <Layers size={17} aria-hidden="true" />
              {isEn
                ? "Arab-World Accounting & ERP Software Guide"
                : "دليل برامج المحاسبة والـ ERP في مصر والعالم العربي"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? `${TOOLS_COUNT_INCLUDING_EXCEL} neutral, non-sponsored tools including Excel: from daily spreadsheets and Arabic cloud SMEs to mid-size ERPs and enterprise overviews.`
                : `${TOOLS_COUNT_INCLUDING_EXCEL} ${TOOLS_COUNT_INCLUDING_EXCEL >= 11 ? "أداة تعليمية محايدة" : "أدوات تعليمية محايدة"} شاملة Excel وبدون رعاية تجارية: من الجداول اليومية والسحابي للصغيرة إلى الـ ERP والمؤسسات الكبرى.`}
            </p>
          </div>
          <span className="num-tabular emg-badge emg-badge-gold shrink-0" dir="ltr">
            {TOOLS_COUNT_INCLUDING_EXCEL} {isEn ? "tools incl. Excel" : TOOLS_COUNT_INCLUDING_EXCEL >= 11 ? "أداة شاملة Excel" : "أدوات شاملة Excel"}
          </span>
        </div>

        <div className="emg-banner-warning mt-3 flex items-start gap-2">
          <AlertTriangle size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-[#B42E2A]" />
          <p className="text-[11px] font-semibold leading-relaxed text-[#B42E2A]">
            {isEn ? SOFTWARE_DISCLAIMER_EN : SOFTWARE_DISCLAIMER_AR}
          </p>
        </div>

        {/* Category filter pills (horizontal scroll safe on 360px) */}
        <div
          className="mt-3 flex gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label={isEn ? "Filter accounting software" : "تصفية برامج المحاسبة"}
        >
          {SOFTWARE_CATEGORIES.map((pill) => {
            const active = category === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(pill.id)}
                className={cn(
                  "relative z-10 min-h-11 shrink-0 rounded-full border px-3.5 text-xs font-bold transition-colors",
                  active
                    ? "border-[#047857] bg-[#047857] text-white"
                    : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                )}
              >
                {isEn ? pill.en : pill.ar}
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive 3-choice Software Finder */}
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[var(--emg-ink)]">
              <Compass size={16} aria-hidden="true" className="text-[var(--emg-brand)]" />
              {isEn ? "Quick Software Finder (3 choices)" : "مساعد اختيار البرنامج السريع (3 اختيارات)"}
            </h3>
            <p className="mt-0.5 text-[11px] text-[var(--emg-muted)]">
              {isEn
                ? "Pick your context to highlight the best 3 starting tools below."
                : "اختر وضعك الحالي ليُبرز لك أقرب 3 أدوات مناسبة للبداية فورًا."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFinderOpen((prev) => !prev)}
            className="emg-btn emg-btn-secondary min-h-10 px-3 text-xs"
            aria-expanded={finderOpen}
          >
            {finderOpen ? (isEn ? "Hide" : "إخفاء") : isEn ? "Show" : "إظهار"}
          </button>
        </div>

        <div className="accordion-body" data-open={finderOpen}>
          <div className="accordion-inner">
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {/* Choice 1: Company Size */}
              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                  {isEn ? "1. Company size" : "1. حجم الشركة"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {(
                    [
                      { id: "small" as const, ar: "صغيرة", en: "Small" },
                      { id: "mid" as const, ar: "متوسطة", en: "Mid-size" },
                      { id: "large" as const, ar: "كبيرة", en: "Large" },
                    ] as const
                  ).map((opt) => {
                    const active = size === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSize(opt.id)}
                        className={cn(
                          "relative z-10 min-h-9 rounded-lg border px-2.5 text-[11px] font-bold transition-colors",
                          active
                            ? "border-[#065F46] bg-[#065F46] text-white"
                            : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)]",
                        )}
                      >
                        {isEn ? opt.en : opt.ar}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Choice 2: Current Level */}
              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                  {isEn ? "2. Your current level" : "2. مستواك الحالي"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {(
                    [
                      { id: "beginner" as const, ar: "مبتدئ", en: "Beginner" },
                      { id: "intermediate" as const, ar: "متوسط", en: "Intermediate" },
                      { id: "advanced" as const, ar: "متقدم", en: "Advanced" },
                    ] as const
                  ).map((opt) => {
                    const active = level === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setLevel(opt.id)}
                        className={cn(
                          "relative z-10 min-h-9 rounded-lg border px-2.5 text-[11px] font-bold transition-colors",
                          active
                            ? "border-[#065F46] bg-[#065F46] text-white"
                            : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)]",
                        )}
                      >
                        {isEn ? opt.en : opt.ar}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Choice 3: Main Goal */}
              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                  {isEn ? "3. Main goal" : "3. هدفك الأساسي"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {(
                    [
                      { id: "daily_books" as const, ar: "حسابات يومية", en: "Daily books" },
                      { id: "inventory_ops" as const, ar: "مخزون وفروع", en: "Inventory/ERP" },
                      { id: "remote_career" as const, ar: "عمل عن بُعد/إنجليزي", en: "Remote/EN" },
                    ] as const
                  ).map((opt) => {
                    const active = goal === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setGoal(opt.id)}
                        className={cn(
                          "relative z-10 min-h-9 rounded-lg border px-2.5 text-[11px] font-bold transition-colors",
                          active
                            ? "border-[#065F46] bg-[#065F46] text-white"
                            : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)]",
                        )}
                      >
                        {isEn ? opt.en : opt.ar}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
              <span className="flex items-center gap-1 text-[11px] font-bold text-[var(--emg-success)]">
                <Sparkles size={13} aria-hidden="true" />
                {isEn ? "Top matches for you:" : "أقرب ترشيحات لحالتك:"}
              </span>
              {recommendedTools.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => setCategory("all")}
                  className="relative z-10 rounded-full border border-[#047857] bg-[#047857] px-2.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#065F46]"
                >
                  {isEn ? tool.nameEn : tool.nameAr}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Cards Grid (1 col on mobile 360px, 2 cols on desktop) */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {filtered.map((item) => {
          const isMatch = recommendedIds.has(item.id);
          const isCopied = copiedId === item.id;

          return (
            <article
              key={item.id}
              className={cn(
                "emg-card flex h-full flex-col p-4 transition-colors",
                isMatch && "border-[#047857] ring-1 ring-[#047857]/20",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-[var(--emg-ink)]">
                    {isEn ? item.nameEn : item.nameAr}
                  </h3>
                  <p
                    className="mt-0.5 text-[11px] text-[var(--emg-muted)]"
                    dir={isEn ? "rtl" : "ltr"}
                  >
                    {isEn ? item.nameAr : item.nameEn}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  {isMatch ? (
                    <span className="emg-badge emg-badge-success">
                      <Sparkles size={10} aria-hidden="true" />
                      {isEn ? "Suggested" : "مقترح لك"}
                    </span>
                  ) : null}
                  <span className="emg-badge">{categoryBadgeLabel(item.category, isEn)}</span>
                  <span className="emg-badge">
                    {isEn ? item.difficultyEn : item.difficulty}
                  </span>
                </div>
              </div>

              <p className="mt-2.5 text-xs font-semibold leading-relaxed text-[var(--emg-ink)]">
                {isEn ? item.bestForEn : item.bestForAr}
              </p>

              <p className="mt-1.5 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                {isEn ? item.arabContextNoteEn : item.arabContextNoteAr}
              </p>

              <div className="mt-3 space-y-2">
                <div>
                  <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                    {isEn ? "Core modules:" : "الوحدات الأساسية:"}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {(isEn ? item.coreModulesEn : item.coreModulesAr).map((mod) => (
                      <span key={mod} className="emg-badge text-[10px]">
                        {mod}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                    {isEn ? "Must-learn skills:" : "المهارات اللي لازم تتقنها:"}
                  </p>
                  <ul className="mt-1 space-y-1">
                    {(isEn ? item.mustLearnSkillsEn : item.mustLearnSkillsAr).map((skill) => (
                      <li
                        key={skill}
                        className="flex items-start gap-1.5 text-[11px] leading-snug text-[var(--emg-ink)]"
                      >
                        <Check
                          size={12}
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-[var(--emg-success)]"
                        />
                        <span>{skill}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Copyable search hint — zero external URLs */}
              <div className="mt-auto pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 text-[10px] font-bold text-[var(--emg-muted)]">
                      <Search size={11} aria-hidden="true" />
                      {isEn ? "Search phrase (no external link):" : "عبارة بحث مقترحة (بدون رابط خارجي):"}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-semibold text-[var(--emg-ink)]">
                      {item.searchHintAr}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopySearch(item)}
                    className={cn(
                      "relative z-10 inline-flex min-h-9 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold transition-colors",
                      isCopied
                        ? "border-[#047857] bg-[#047857] text-white"
                        : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                    )}
                  >
                    {isCopied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                    {isCopied ? (isEn ? "Copied" : "تم النسخ") : isEn ? "Copy" : "نسخ"}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
