import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  HelpCircle,
  RotateCcw,
  Search,
  Table2,
  X,
} from "lucide-react";
import {
  EXCEL_DRILLS,
  EXCEL_ERRORS,
  EXCEL_FORMULA_CATEGORIES,
  EXCEL_FORMULAS,
  EXCEL_SEPARATOR_NOTE_AR,
  EXCEL_SEPARATOR_NOTE_EN,
  PIVOT_CHECKLIST,
  type ExcelFormulaCategory,
  type ExcelFormulaItem,
} from "@/data/excelAccountingData";
import SmartReminderBanner from "@/components/common/SmartReminderBanner";
import { getMistakes } from "@/utils/mistakeLog";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   ExcelForAccountantsGuide — Practical Excel Guide (Phase 7B)
   - Segmented toggle: الدوال الأساسية (12) | الأخطاء والـ Pivot | اختبر نفسك (4)
   - Search + category filter pills with explicit `text-white relative z-10`.
   - Copyable `dir="ltr"` monospace formula boxes with clipboard fallback.
   - 5 common errors + 5-step PivotTable checklist.
   - Interactive 4-question formula-selection drill with #B42E2A trap notes.
   ========================================================================== */

type ExcelMode = "formulas" | "errors_pivot" | "drills";
type FormulaFilter = "all" | ExcelFormulaCategory;

function categoryLabel(category: ExcelFormulaCategory, isEn: boolean): string {
  const found = EXCEL_FORMULA_CATEGORIES.find((item) => item.id === category);
  if (!found) return category;
  return isEn ? found.en : found.ar;
}

export default function ExcelForAccountantsGuide({ api }: { api: AppApi }) {
  const { isEn } = api;
  const [mode, setMode] = useState<ExcelMode>("formulas");
  const [category, setCategory] = useState<FormulaFilter>("all");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  /* Deep link from the lesson popovers / global search (sessionStorage "emg_search_target"). */
  useEffect(() => {
    const apply = () => {
      try {
        const raw = window.sessionStorage.getItem("emg_search_target");
        if (!raw) return;
        const target = JSON.parse(raw) as { kind?: string; id?: string; query?: string };
        if (target.kind !== "excel") return;
        window.sessionStorage.removeItem("emg_search_target");
        const formula = EXCEL_FORMULAS.find((item) => item.id === target.id);
        if (formula) { setMode("formulas"); setCategory("all"); setQuery(formula.name); }
      } catch {
        /* nothing to focus */
      }
    };
    apply();
    window.addEventListener("emg-search-target", apply);
    return () => window.removeEventListener("emg-search-target", apply);
  }, []);

  const filteredFormulas = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return EXCEL_FORMULAS.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!normalized) return true;
      const haystack = [
        item.name,
        item.titleAr,
        item.whenToUseAr,
        item.formulaSyntaxLtr,
        item.egExampleAr,
        item.commonTrapAr,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [category, query]);

  const handleCopyFormula = async (item: ExcelFormulaItem) => {
    const text = item.formulaSyntaxLtr;
    try {
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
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
        isEn
          ? "Could not copy — select the formula manually."
          : "تعذّر النسخ التلقائي — انسخ المعادلة يدويًا.",
        "info",
      );
    }
  };

  const correctCount = useMemo(
    () =>
      EXCEL_DRILLS.filter((drill) => answers[drill.id] === drill.correctIndex)
        .length,
    [answers],
  );
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="space-y-4">
      {/* Header + Segmented toggle */}
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="emg-section-title">
              <Table2 size={17} aria-hidden="true" />
              {isEn
                ? "Practical Excel for Junior Accountants"
                : "دليل Excel العملي للمحاسب المبتدئ"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "12 copy-ready accounting formulas, 5 common error fixes, a 5-step PivotTable checklist, and 4 quick formula drills."
                : "12 دالة أساسية جاهزة للنسخ، ودليل أسرع حل لأشهر 5 أخطاء، وخطوات PivotTable، و4 اختبارات سريعة لاختيار الدالة."}
            </p>
          </div>
          <span className="num-tabular emg-badge emg-badge-gold shrink-0" dir="ltr">
            {EXCEL_FORMULAS.length} {isEn ? "formulas" : "دالة"}
          </span>
        </div>

        {/* Segmented toggle — 3 crisp pills */}
        <div
          className="mt-3 flex gap-1.5 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:gap-1 sm:rounded-full sm:border sm:border-[var(--emg-border)] sm:bg-[var(--emg-surface-alt)] sm:p-1"
          role="tablist"
          aria-label={isEn ? "Excel guide sections" : "أقسام دليل Excel"}
        >
          {(
            [
              {
                id: "formulas" as const,
                ar: `الدوال الأساسية (${EXCEL_FORMULAS.length})`,
                en: `Formulas (${EXCEL_FORMULAS.length})`,
              },
              {
                id: "errors_pivot" as const,
                ar: "الأخطاء والـ Pivot",
                en: "Errors & Pivot",
              },
              {
                id: "drills" as const,
                ar: `اختبر نفسك (${EXCEL_DRILLS.length})`,
                en: `Quick Drills (${EXCEL_DRILLS.length})`,
              },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={cn(
                  "relative z-10 min-h-11 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition-colors sm:border-transparent sm:px-2",
                  active
                    ? "border-[#047857] bg-[#047857] text-white"
                    : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] sm:bg-transparent",
                )}
              >
                <span className="num-tabular">{isEn ? tab.en : tab.ar}</span>
              </button>
            );
          })}
        </div>
      </section>

      {mode === "formulas" ? (
        <div className="space-y-3">
          {/* Smart reminders for unresolved Excel mistakes */}
          {(() => {
            const ids = Array.from(
              new Set(
                getMistakes()
                  .filter((mistake) => !mistake.resolved && mistake.excelFunctionId)
                  .map((mistake) => mistake.excelFunctionId as string),
              ),
            );
            // One card for all pending Excel mistakes (it shows "+N" for the rest) — no duplicated reminders.
            return ids.length > 0 ? <SmartReminderBanner key={ids.join("|")} api={api} excelFunctionIds={ids} /> : null;
          })()}

          {/* Search + Category filter + Locale note */}
          <section className="emg-card emg-card-pad space-y-3">
            <div className="relative">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
              />
              <input
                className="emg-input ps-10"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={
                  isEn
                    ? "Search SUMIFS, VLOOKUP, duplicates, dates…"
                    : "ابحث عن دالة أو مهمة مثل: تكرار الفاتورة، توازن القيد، XLOOKUP…"
                }
                aria-label={isEn ? "Search Excel formulas" : "بحث في دوال Excel"}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={isEn ? "Clear search" : "مسح البحث"}
                  className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--emg-muted)] hover:bg-[var(--emg-surface-alt)]"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {EXCEL_FORMULA_CATEGORIES.map((pill) => {
                const active = category === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(pill.id)}
                    className={cn(
                      "relative z-10 min-h-10 shrink-0 whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition-colors",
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

            <p className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-3 py-2 text-[11px] leading-relaxed text-[var(--emg-muted)]">
              {isEn ? EXCEL_SEPARATOR_NOTE_EN : EXCEL_SEPARATOR_NOTE_AR}
            </p>
          </section>

          {/* Formula Cards Grid */}
          {filteredFormulas.length === 0 ? (
            <div className="emg-card p-6 text-center text-xs text-[var(--emg-muted)]">
              {isEn
                ? "No formulas match your search."
                : "لا توجد دوال مطابقة لبحثك الحالي."}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {filteredFormulas.map((item) => {
                const isCopied = copiedId === item.id;
                return (
                  <article
                    key={item.id}
                    className="emg-card flex h-full flex-col p-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <span
                          className="relative z-10 num-tabular inline-block rounded-lg bg-[#065F46] px-2.5 py-1 font-mono text-xs font-bold text-white"
                          dir="ltr"
                        >
                          {item.name}
                        </span>
                        <h3 className="mt-2 text-sm font-bold text-[var(--emg-ink)]">
                          {item.titleAr}
                        </h3>
                      </div>
                      <span className="emg-badge shrink-0">
                        {categoryLabel(item.category, isEn)}
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[var(--emg-muted)]">
                      {item.whenToUseAr}
                    </p>

                    {/* Copyable LTR Monospace Formula Box */}
                    <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-[var(--emg-muted)]">
                          {isEn ? "Formula syntax" : "صيغة الدالة"}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyFormula(item)}
                          className={cn(
                            "relative z-10 inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold transition-colors",
                            isCopied
                              ? "border-[#047857] bg-[#047857] text-white"
                              : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                          )}
                        >
                          {isCopied ? (
                            <Check size={12} aria-hidden="true" />
                          ) : (
                            <Copy size={12} aria-hidden="true" />
                          )}
                          {isCopied ? "تم النسخ ✓" : isEn ? "Copy" : "نسخ"}
                        </button>
                      </div>
                      <code
                        dir="ltr"
                        className="num-tabular mt-1.5 block overflow-x-auto whitespace-nowrap rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2.5 py-2 font-mono text-[11px] font-semibold text-[#065F46]"
                      >
                        {item.formulaSyntaxLtr}
                      </code>
                    </div>

                    <div className="mt-2.5 rounded-lg border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-2.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                      <span className="font-bold text-[var(--emg-success)]">
                        {isEn ? "Accounting example: " : "مثال محاسبي: "}
                      </span>
                      {item.egExampleAr}
                    </div>

                    <div className="mt-2 rounded-lg border border-[var(--emg-danger)] bg-[#FDECEC] p-2.5 text-[11px] leading-relaxed text-[#B42E2A]">
                      <AlertTriangle
                        size={12}
                        aria-hidden="true"
                        className="me-1 inline-block align-[-2px]"
                      />
                      <span className="font-bold">
                        {isEn ? "Common trap: " : "فخ شائع: "}
                      </span>
                      {item.commonTrapAr}
                    </div>

                    {item.versionNoteAr ? (
                      <p className="mt-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2 text-[10px] font-semibold leading-relaxed text-[var(--emg-ink)]">
                        {item.versionNoteAr}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : mode === "errors_pivot" ? (
        <div className="space-y-4">
          {/* Common Excel Errors */}
          <section className="emg-card emg-card-pad">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[var(--emg-ink)]">
                <AlertTriangle size={16} aria-hidden="true" className="text-[#B42E2A]" />
                {isEn
                  ? "5 Most Common Excel Errors"
                  : "أشهر 5 أخطاء في Excel وحلها السريع"}
              </h3>
              <span className="num-tabular emg-badge" dir="ltr">
                {EXCEL_ERRORS.length}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 lg:grid-cols-2">
              {EXCEL_ERRORS.map((err) => (
                <article
                  key={err.code}
                  className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3"
                >
                  <div className="flex items-center gap-2">
                    <code
                      dir="ltr"
                      className="rounded-md border border-[var(--emg-danger)] bg-[#FDECEC] px-2 py-0.5 font-mono text-xs font-bold text-[#B42E2A]"
                    >
                      {err.code}
                    </code>
                    <span className="text-xs font-bold text-[var(--emg-ink)]">
                      {err.meaningAr}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                    <span className="font-bold text-[var(--emg-ink)]">
                      السبب الأشهر:{" "}
                    </span>
                    {err.commonCauseAr}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-success)]">
                    <span className="font-bold">أسرع حل: </span>
                    <span className="text-[var(--emg-ink)]">{err.fastestFixAr}</span>
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* 5-Step PivotTable Checklist */}
          <section className="emg-card emg-card-pad">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-[var(--emg-ink)]">
              <Table2 size={16} aria-hidden="true" className="text-[var(--emg-brand)]" />
              {isEn
                ? "5-Step PivotTable Guide (Monthly Expenses)"
                : "دليل PivotTable في 5 خطوات (ملخص المصروفات الشهري)"}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "Build a clean summary by account and month without complex nested formulas."
                : "لخّص آلاف القيود حسب الحساب والشهر في دقيقتين وبأعلى دقة رقابية."}
            </p>

            <ol className="mt-3 space-y-2">
              {PIVOT_CHECKLIST.map((item) => (
                <li
                  key={item.step}
                  className="flex items-start gap-2.5 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3"
                >
                  <span
                    className="relative z-10 num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#047857] text-xs font-bold text-white"
                    dir="ltr"
                  >
                    {item.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[var(--emg-ink)]">
                      {item.titleAr}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                      {item.detailAr}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      ) : (
        /* --------------------- Interactive 4 Drills --------------------- */
        <section className="emg-card emg-card-pad space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
                <HelpCircle size={15} aria-hidden="true" className="text-[var(--emg-brand)]" />
                {isEn ? "Formula selection drills" : "تحدي اختيار الدالة المناسبة"}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--emg-muted)]">
                {isEn
                  ? "Local practice only — does not affect course mastery."
                  : "تدريب محلي سريع — لا يؤثر على شروط إتقان الدروس."}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="num-tabular emg-badge emg-badge-gold" dir="ltr">
                {correctCount}/{EXCEL_DRILLS.length}
              </span>
              {answeredCount > 0 ? (
                <button
                  type="button"
                  onClick={() => setAnswers({})}
                  className="emg-btn emg-btn-secondary min-h-9 px-2.5 text-[11px]"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  {isEn ? "Reset" : "إعادة"}
                </button>
              ) : null}
            </div>
          </div>

          <div className="space-y-3">
            {EXCEL_DRILLS.map((drill, dIndex) => {
              const chosen = answers[drill.id];
              const answered = chosen !== undefined;
              const isRight = answered && chosen === drill.correctIndex;

              return (
                <article
                  key={drill.id}
                  className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3.5"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className="relative z-10 num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#065F46] text-[11px] font-bold text-white"
                      dir="ltr"
                    >
                      {dIndex + 1}
                    </span>
                    <p className="text-xs font-bold leading-relaxed text-[var(--emg-ink)]">
                      {drill.scenarioAr}
                    </p>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    {drill.options.map((opt, optIdx) => {
                      const picked = chosen === optIdx;
                      const isCorrectOpt = optIdx === drill.correctIndex;
                      const isFormula = opt.trim().startsWith("=");
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [drill.id]: optIdx,
                            }))
                          }
                          className={cn(
                            "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-xs font-semibold transition-colors",
                            !answered &&
                              "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                            answered &&
                              isCorrectOpt &&
                              "border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-ink)]",
                            answered &&
                              picked &&
                              !isCorrectOpt &&
                              "border-[var(--emg-danger)] bg-[#FDECEC] text-[#B42E2A]",
                            answered &&
                              !picked &&
                              !isCorrectOpt &&
                              "border-[var(--emg-border)] text-[var(--emg-muted)] opacity-75",
                          )}
                        >
                          <span
                            dir={isFormula ? "ltr" : undefined}
                            className={cn(
                              "min-w-0 flex-1 break-words",
                              isFormula && "font-mono text-[11px]",
                            )}
                          >
                            {opt}
                          </span>
                          {answered && isCorrectOpt ? (
                            <Check
                              size={14}
                              aria-hidden="true"
                              className="shrink-0 text-[var(--emg-success)]"
                            />
                          ) : answered && picked ? (
                            <AlertTriangle
                              size={14}
                              aria-hidden="true"
                              className="shrink-0 text-[#B42E2A]"
                            />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>

                  {answered ? (
                    <div className="mt-2.5 space-y-1.5">
                      <div
                        className={cn(
                          "rounded-lg border p-2.5 text-[11px] leading-relaxed",
                          isRight
                            ? "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-ink)]"
                            : "border-[var(--emg-danger)] bg-[#FDECEC] text-[#B42E2A]",
                        )}
                      >
                        <span className="font-bold">
                          {isRight ? "إجابة صحيحة! " : "جرّب مراجعة الاختيار — "}
                        </span>
                        {drill.explanationAr}
                      </div>
                      <p className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 py-2 text-[11px] leading-relaxed text-[#B42E2A]">
                        <span className="font-bold">الفخ: </span>
                        {drill.trapAr}
                      </p>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
