import { useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  NotebookPen,
  Table2,
  Trash2,
} from "lucide-react";
import {
  clearMistakes,
  getMistakes,
  markMistakeResolved,
  markMistakeUnresolved,
  type MistakeCategory,
  type MistakeLogEntry,
  type MistakeSource,
} from "@/utils/mistakeLog";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   MistakeLogPanel — سجل أخطائي للمراجعة (inside ملفي)
   Collapsible unified mistake log with source/category filters, direct
   jumps to the linked lesson / Excel formula / glossary term, one-tap
   resolution, and a guarded clear-all.
   ========================================================================== */

type SourceFilter = "all" | "unresolved" | "resolved" | MistakeSource;
type CategoryFilter = "all" | MistakeCategory;

const SOURCE_FILTERS: { id: SourceFilter; ar: string; en: string }[] = [
  { id: "all", ar: "الكل", en: "All" },
  { id: "unresolved", ar: "غير محلول", en: "Unresolved" },
  { id: "resolved", ar: "محلول", en: "Resolved" },
  { id: "millionaire", ar: "اختبر ذاكرتك المحاسبية", en: "Memory Game" },
  { id: "trap", ar: "الفخ", en: "Trap Game" },
  { id: "review", ar: "المراجعة اليومية", en: "Daily review" },
];

const CATEGORY_FILTERS: { id: CategoryFilter; ar: string; en: string }[] = [
  { id: "all", ar: "كل الأنواع", en: "All types" },
  { id: "term", ar: "مصطلح", en: "Term" },
  { id: "excel", ar: "Excel", en: "Excel" },
  { id: "entry", ar: "قيد", en: "Entry" },
  { id: "balance", ar: "توازن", en: "Balance" },
];

const CATEGORY_LABEL: Record<MistakeCategory, { ar: string; en: string }> = {
  term: { ar: "مصطلح", en: "Term" },
  excel: { ar: "Excel", en: "Excel" },
  entry: { ar: "قيد", en: "Entry" },
  balance: { ar: "توازن", en: "Balance" },
};

export default function MistakeLogPanel({
  api,
  onOpenLesson,
}: {
  api: AppApi;
  onOpenLesson?: (lessonId: string) => void;
}) {
  const { isEn, openReferencesSection } = api;
  const [open, setOpen] = useState(false);
  const [mistakes, setMistakes] = useState<MistakeLogEntry[]>(() => getMistakes());
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [confirmingClear, setConfirmingClear] = useState(false);

  const unresolvedCount = mistakes.filter((mistake) => !mistake.resolved).length;

  const visible = mistakes.filter((mistake) => {
    if (sourceFilter === "unresolved" && mistake.resolved) return false;
    if (sourceFilter === "resolved" && !mistake.resolved) return false;
    if (
      (sourceFilter === "millionaire" || sourceFilter === "trap" || sourceFilter === "review") &&
      mistake.source !== sourceFilter
    )
      return false;
    if (categoryFilter !== "all" && mistake.category !== categoryFilter) return false;
    return true;
  });

  const refresh = () => setMistakes(getMistakes());

  const handleResolved = (id: string) => {
    markMistakeResolved(id);
    refresh();
  };

  const handleUnresolved = (id: string) => {
    markMistakeUnresolved(id);
    refresh();
  };

  const handleClear = () => {
    clearMistakes();
    setConfirmingClear(false);
    refresh();
  };

  const jumpTo = (mistake: MistakeLogEntry) => {
    if (mistake.lessonId && onOpenLesson) {
      onOpenLesson(mistake.lessonId);
    } else if (mistake.excelFunctionId) {
      openReferencesSection("excel");
    } else if (mistake.termId) {
      openReferencesSection("glossary");
    }
  };

  const hasJump = (mistake: MistakeLogEntry) =>
    Boolean(mistake.lessonId || mistake.excelFunctionId || mistake.termId);

  const jumpLabel = (mistake: MistakeLogEntry) =>
    mistake.lessonId
      ? isEn
        ? "Open lesson"
        : "افتح الدرس"
      : mistake.excelFunctionId
        ? isEn
          ? "Open Excel formula"
          : "افتح دالة Excel"
        : isEn
          ? "Open term"
          : "افتح المصطلح";

  return (
    <section id="mistake-log" className="emg-card scroll-mt-24 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B42E2A] text-white" aria-hidden="true">
            <NotebookPen size={17} />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-[var(--emg-ink)]">
              {isEn ? "My mistake log for review" : "سجل أخطائي للمراجعة"}
            </span>
            <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "Every trap and wrong answer from the challenges, in one place."
                : "كل فخ وغلطة من التحديات في مكان واحد للمراجعة."}
            </span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {unresolvedCount > 0 ? (
            <span className="num-tabular rounded-full bg-[#B42E2A] px-2 py-0.5 text-[10px] font-bold text-white" dir="ltr">
              {unresolvedCount}
            </span>
          ) : null}
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn(
              "text-[var(--emg-muted)] transition-transform",
              open ? "rotate-180" : "rotate-0",
            )}
          />
        </span>
      </button>

      <div className="accordion-body" data-open={open}>
        <div className="accordion-inner">
          <div className="space-y-3 border-t border-[var(--emg-border)] p-3.5 sm:p-4">
            {/* Filters — one horizontally scrollable row each */}
            <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label={isEn ? "Filter by source" : "تصفية حسب المصدر"}>
              {SOURCE_FILTERS.map((filter) => {
                const active = sourceFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSourceFilter(filter.id)}
                    className={cn(
                      "relative z-10 min-h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                      active
                        ? "border-[#047857] bg-[#047857] text-white"
                        : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                    )}
                  >
                    {isEn ? filter.en : filter.ar}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label={isEn ? "Filter by type" : "تصفية حسب النوع"}>
              {CATEGORY_FILTERS.map((filter) => {
                const active = categoryFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategoryFilter(filter.id)}
                    className={cn(
                      "min-h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                      active
                        ? "relative z-10 border-[#047857] bg-[#047857] text-white"
                        : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                    )}
                  >
                    {isEn ? filter.en : filter.ar}
                  </button>
                );
              })}
            </div>

            {visible.length === 0 ? (
              <p className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs leading-relaxed text-[var(--emg-muted)]">
                {mistakes.length === 0
                  ? isEn
                    ? "No mistakes logged yet. Play a challenge round and your mistakes will land here."
                    : "مفيش أخطاء مسجلة لسه. العب جولة تحديات وأخطاؤك هتظهر هنا."
                  : isEn
                    ? "Nothing matches this filter."
                    : "مفيش عناصر مطابقة للفلتر ده."}
              </p>
            ) : (
              <ul className="space-y-2">
                {visible.map((mistake) => (
                  <li
                    key={mistake.id}
                    className={cn(
                      "rounded-xl border p-3 text-xs leading-relaxed",
                      mistake.resolved
                        ? "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] opacity-75"
                        : "border-[#B42E2A]/30 bg-[#FFF5F5]",
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="min-w-0 flex-1 font-bold text-[var(--emg-ink)]">{mistake.titleAr}</p>
                      <span className="emg-badge">
                        {mistake.source === "millionaire"
                          ? "اختبر ذاكرتك المحاسبية"
                          : mistake.source === "review"
                            ? isEn
                              ? "Daily review"
                              : "المراجعة اليومية"
                            : isEn
                              ? "Trap Game"
                              : "الفخ"}
                      </span>
                      <span className="emg-badge">
                        {isEn ? CATEGORY_LABEL[mistake.category].en : CATEGORY_LABEL[mistake.category].ar}
                      </span>
                      {mistake.count > 1 ? (
                        <span className="num-tabular rounded-full bg-[#B42E2A] px-1.5 py-0.5 text-[9px] font-bold text-white" dir="ltr">
                          ×{mistake.count}
                        </span>
                      ) : null}
                      {mistake.resolved ? (
                        <span className="emg-badge emg-badge-success">
                          {isEn ? "Resolved" : "محلول"}
                        </span>
                      ) : null}
                    </div>
                    <p className="num-tabular mt-1.5 text-[var(--emg-ink)]">
                      <span className="font-bold text-[var(--emg-danger-text)]">{isEn ? "Your answer: " : "إجابتك: "}</span>
                      {mistake.wrongChoiceText}
                    </p>
                    <p className="num-tabular text-[var(--emg-ink)]">
                      <span className="font-bold text-[var(--emg-success)]">{isEn ? "Correct: " : "الصح: "}</span>
                      {mistake.correctAnswerText}
                    </p>
                    <p className="mt-1 line-clamp-3 text-[11px] text-[var(--emg-muted)]">{mistake.explanationAr}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {hasJump(mistake) ? (
                        <button
                          type="button"
                          onClick={() => jumpTo(mistake)}
                          className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#047857]/30 bg-white px-2.5 text-[11px] font-bold text-[#047857] transition hover:bg-[#F2F7F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
                        >
                          {mistake.excelFunctionId ? (
                            <Table2 size={12} aria-hidden="true" />
                          ) : (
                            <BookOpen size={12} aria-hidden="true" />
                          )}
                          {jumpLabel(mistake)}
                        </button>
                      ) : null}
                      {!mistake.resolved ? (
                        <button
                          type="button"
                          onClick={() => handleResolved(mistake.id)}
                          className="relative z-10 inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#047857] bg-[#047857] px-2.5 text-[11px] font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
                        >
                          <Check size={12} aria-hidden="true" />
                          {isEn ? "Got it ✓" : "فهمتها خلاص ✓"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          data-testid="mistake-unresolve"
                          onClick={() => handleUnresolved(mistake.id)}
                          className="relative z-10 inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2.5 text-[11px] font-bold text-[var(--emg-ink)] transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                        >
                          {isEn ? "Undo / back to review" : "تراجع / أعد للمراجعة"}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {mistakes.length > 0 ? (
              confirmingClear ? (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3">
                  <p className="min-w-0 flex-1 text-xs font-bold text-[#B42E2A]">
                    {isEn ? "Clear the whole mistake log? This cannot be undone." : "تمسح سجل الأخطاء كله؟ ده مش هيترجع."}
                  </p>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="relative z-10 inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#B42E2A] bg-[#B42E2A] px-3 text-[11px] font-bold text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
                  >
                    <Trash2 size={12} aria-hidden="true" />
                    {isEn ? "Yes, clear it" : "أيوة، امسح"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingClear(false)}
                    className="emg-btn emg-btn-secondary min-h-9 cursor-pointer px-3 text-[11px]"
                  >
                    {isEn ? "Cancel" : "إلغاء"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingClear(true)}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[var(--emg-danger)] bg-white px-3 text-[11px] font-bold text-[#B42E2A] transition hover:bg-[#FDECEC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
                >
                  <Trash2 size={12} aria-hidden="true" />
                  {isEn ? "Clear the log" : "مسح السجل"}
                </button>
              )
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
