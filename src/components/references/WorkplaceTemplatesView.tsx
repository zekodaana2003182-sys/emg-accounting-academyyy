import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ClipboardCheck,
  Copy,
  FileText,
  RotateCcw,
} from "lucide-react";
import {
  TEMPLATE_CATEGORIES,
  TEMPLATES_DISCLAIMER_AR,
  TEMPLATES_DISCLAIMER_EN,
  WORKPLACE_TEMPLATES,
  type TemplateCategory,
  type WorkplaceTemplate,
} from "@/data/workplaceTemplates";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   WorkplaceTemplatesView — 6 Copy-Ready Workplace Templates & Checklists
   - Safe `localStorage` persistence ONLY in `emg_workplace_checklists_v1`.
   - Zero edits to `emg_academy_v1` schema.
   - Category pills with explicit `text-white relative z-10`.
   - Expandable cards with interactive checklist + copyable plain-text draft.
   ========================================================================== */

type TemplateFilter = "all" | TemplateCategory;
type ChecklistStore = Record<string, number[]>;

const CHECKLIST_STORAGE_KEY = "emg_workplace_checklists_v1";

function loadChecklists(): ChecklistStore {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const clean: ChecklistStore = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (Array.isArray(value)) {
        clean[key] = value.filter((item): item is number => typeof item === "number");
      }
    }
    return clean;
  } catch {
    return {};
  }
}

function saveChecklists(store: ChecklistStore): void {
  try {
    window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

function categoryBadge(category: TemplateCategory, isEn: boolean): string {
  const found = TEMPLATE_CATEGORIES.find((item) => item.id === category);
  if (!found) return category;
  return isEn ? found.en : found.ar;
}

export default function WorkplaceTemplatesView({ api }: { api: AppApi }) {
  const { isEn } = api;
  const [category, setCategory] = useState<TemplateFilter>("all");
  const [expandedId, setExpandedId] = useState<string | null>(() => {
    try {
      const stored = window.localStorage.getItem("zerosum_templates_open_v1");
      return stored && WORKPLACE_TEMPLATES.some((item) => item.id === stored)
        ? stored
        : null;
    } catch {
      return null;
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checks, setChecks] = useState<ChecklistStore>(() => loadChecklists());

  const filtered = useMemo(() => {
    if (category === "all") return WORKPLACE_TEMPLATES;
    return WORKPLACE_TEMPLATES.filter((item) => item.category === category);
  }, [category]);

  const toggleItem = (templateId: string, itemIdx: number) => {
    setChecks((prev) => {
      const current = prev[templateId] ?? [];
      const nextArr = current.includes(itemIdx)
        ? current.filter((i) => i !== itemIdx)
        : [...current, itemIdx];
      const next: ChecklistStore = { ...prev, [templateId]: nextArr };
      saveChecklists(next);
      return next;
    });
  };

  const resetTemplateChecks = (templateId: string) => {
    setChecks((prev) => {
      const next: ChecklistStore = { ...prev, [templateId]: [] };
      saveChecklists(next);
      return next;
    });
  };

  const handleCopyText = async (template: WorkplaceTemplate) => {
    try {
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(template.bodyText);
      } else {
        const el = document.createElement("textarea");
        el.value = template.bodyText;
        el.setAttribute("readonly", "true");
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopiedId(template.id);
      api.showToast(isEn ? "Copied ✓" : "تم النسخ ✓", "success");
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === template.id ? null : prev));
      }, 2000);
    } catch {
      api.showToast(
        isEn
          ? "Could not copy — select the template text manually."
          : "تعذّر النسخ التلقائي — انسخ نص النموذج يدويًا.",
        "info",
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Header + Disclaimer + Category pills */}
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="emg-section-title">
              <FileText size={17} aria-hidden="true" />
              {isEn
                ? "Workplace Templates & Checklists"
                : "نماذج العمل وقوائم التحقق الجاهزة"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "6 practical Arabic templates ready to copy into Word, Email, or WhatsApp, with saved local verification checklists."
                : "6 نماذج عربية عملية جاهزة للنسخ إلى Word أو البريد أو واتساب، مع قوائم تحقق تفاعلية محفوظة محليًا."}
            </p>
          </div>
          <span className="num-tabular emg-badge emg-badge-gold shrink-0" dir="ltr">
            {WORKPLACE_TEMPLATES.length} {isEn ? "templates" : "نماذج"}
          </span>
        </div>

        <div className="emg-banner-warning mt-3 flex items-start gap-2">
          <AlertTriangle
            size={15}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-[#B42E2A]"
          />
          <p className="text-[11px] font-semibold leading-relaxed text-[#B42E2A]">
            {isEn ? TEMPLATES_DISCLAIMER_EN : TEMPLATES_DISCLAIMER_AR}
          </p>
        </div>

        <div
          className="mt-3 flex gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label={isEn ? "Template categories" : "تصنيفات نماذج العمل"}
        >
          {TEMPLATE_CATEGORIES.map((pill) => {
            const active = category === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(pill.id)}
                className={cn(
                  "relative z-10 min-h-11 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition-colors",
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

      {/* Expandable Template Cards */}
      <div className="space-y-3">
        {filtered.map((template) => {
          const open = expandedId === template.id;
          const ticked = checks[template.id] ?? [];
          const doneCount = ticked.filter(
            (idx) => idx >= 0 && idx < template.checklistItemsAr.length,
          ).length;
          const totalCount = template.checklistItemsAr.length;
          const allDone = totalCount > 0 && doneCount === totalCount;
          const isCopied = copiedId === template.id;

          return (
            <article
              key={template.id}
              className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-surface)]"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedId((prev) => {
                    const next = prev === template.id ? null : template.id;
                    try {
                      if (next) window.localStorage.setItem("zerosum_templates_open_v1", next);
                      else window.localStorage.removeItem("zerosum_templates_open_v1");
                    } catch {
                      // Storage unavailable — collapse still works for this session.
                    }
                    return next;
                  })
                }
                aria-expanded={open}
                className="flex min-h-11 w-full items-start justify-between gap-3 px-4 py-3.5 text-start transition-colors hover:bg-[var(--emg-surface-alt)]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="text-sm font-bold text-[var(--emg-ink)]">
                      {isEn ? template.titleEn : template.titleAr}
                    </h3>
                    <span className="emg-badge text-[10px]">
                      {categoryBadge(template.category, isEn)}
                    </span>
                    <span
                      className={cn(
                        "num-tabular emg-badge text-[10px]",
                        allDone && "emg-badge-success",
                      )}
                      dir="ltr"
                    >
                      <ClipboardCheck size={10} aria-hidden="true" />
                      {doneCount} / {totalCount}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                    {template.whenToUseAr}
                  </p>
                </div>
                <ChevronDown
                  size={17}
                  aria-hidden="true"
                  className={cn(
                    "mt-1 shrink-0 text-[var(--emg-muted)] transition-transform",
                    open ? "rotate-180" : "rotate-0",
                  )}
                />
              </button>

              <div className="accordion-body" data-open={open}>
                <div className="accordion-inner">
                  <div className="grid grid-cols-1 gap-3 border-t border-[var(--emg-border)] p-4 lg:grid-cols-2">
                    {/* Interactive Checklist */}
                    <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
                          <ClipboardCheck
                            size={14}
                            aria-hidden="true"
                            className="text-[var(--emg-brand)]"
                          />
                          {isEn ? "Verification checklist" : "قائمة التحقق التفاعلية"}
                        </p>
                        <div className="flex items-center gap-2">
                          <span
                            className="num-tabular text-[11px] font-bold text-[var(--emg-brand)]"
                            dir="ltr"
                          >
                            {doneCount} / {totalCount}
                          </span>
                          {doneCount > 0 ? (
                            <button
                              type="button"
                              onClick={() => resetTemplateChecks(template.id)}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 text-[10px] font-bold text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]"
                            >
                              <RotateCcw size={11} aria-hidden="true" />
                              إعادة ضبط العلامات
                            </button>
                          ) : null}
                        </div>
                      </div>

                      <div className="emg-progress-track mt-2">
                        <span
                          className="emg-progress-fill"
                          style={{
                            transform: `scaleX(${
                              totalCount > 0 ? doneCount / totalCount : 0
                            })`,
                          }}
                        />
                      </div>

                      <ul className="mt-2.5 space-y-1.5">
                        {template.checklistItemsAr.map((itemText, idx) => {
                          const checked = ticked.includes(idx);
                          return (
                            <li key={idx}>
                              <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2.5 py-2 text-xs leading-relaxed text-[var(--emg-ink)] transition-colors hover:border-[var(--emg-secondary)]">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleItem(template.id, idx)}
                                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#047857]"
                                />
                                <span
                                  className={cn(
                                    checked && "text-[var(--emg-muted)] line-through",
                                  )}
                                >
                                  {itemText}
                                </span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {/* Copyable Plain-Text Template Preview */}
                    <div className="flex flex-col rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
                          <FileText
                            size={14}
                            aria-hidden="true"
                            className="text-[var(--emg-brand)]"
                          />
                          {isEn ? "Ready-to-copy draft" : "النص الجاهز للنسخ"}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopyText(template)}
                          className={cn(
                            "relative z-10 inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors",
                            isCopied
                              ? "border-[#047857] bg-[#047857] text-white"
                              : "border-[#047857] bg-[#047857] text-white hover:bg-[#065F46]",
                          )}
                        >
                          {isCopied ? (
                            <Check size={13} aria-hidden="true" />
                          ) : (
                            <Copy size={13} aria-hidden="true" />
                          )}
                          {isCopied ? "تم النسخ ✓" : isEn ? "Copy text" : "نسخ النص"}
                        </button>
                      </div>

                      <pre
                        dir="rtl"
                        className="mt-2.5 max-h-80 flex-1 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3 font-sans text-[11px] leading-relaxed text-[var(--emg-ink)]"
                      >
                        {template.bodyText}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
