import { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Layers,
  Sparkles,
  Table2,
  Clock,
} from "lucide-react";
import {
  EXCEL_CORE_FUNCTIONS,
  EXCEL_PRACTICAL_ADDITIONS,
  EXCEL_SEPARATOR_WARNING_AR,
  EXCEL_TEMPLATE_BADGE_AR,
  EXCEL_TEMPLATE_BADGE_EN,
  EXCEL_TEMPLATES,
  SOFTWARE_BADGE_AR,
  SOFTWARE_BADGE_EN,
  SOFTWARE_TIERS,
  SOFTWARE_TOOLS,
} from "@/data/roadmapIndex";
import { cn } from "@/utils/cn";
import { WORKPLACE_TEMPLATES } from "@/data/workplaceTemplates";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   RoadmapIndexView — 16 tools including Excel (15 accounting programs + Excel)
   grouped by Tier 1–3, plus the Excel accounting lab index.
   Honest preview only: no invented links, prices, or fake players.
   ========================================================================== */

type RoadmapMode = "software" | "excel";

export default function RoadmapIndexView({ api }: { api: AppApi }) {
  const { isEn } = api;
  const [mode, setMode] = useState<RoadmapMode>("software");

  const accountingToolCount = SOFTWARE_TOOLS.filter((tool) => tool.id !== "microsoft_excel").length;

  return (
    <div className="space-y-4">
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="emg-section-title">
              <Layers size={17} aria-hidden="true" />
              {isEn ? "Software & Excel roadmap" : "خريطة البرامج ومعمل Excel"}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "A market-oriented index of accounting software and the Excel functions used in accounting work. No invented links or prices."
                : "خريطة بأدوات المحاسبة المستخدمة في السوق ومع دالة Excel المستخدمة في العمل المحاسبي. مفيش روابط أو أسعار وهمية."}
            </p>
          </div>
          <span className="emg-badge emg-badge-gold">
            <Sparkles size={11} aria-hidden="true" />
            {isEn ? "Honest preview" : "معاينة أمينة"}
          </span>
        </div>

        {/* Sub-toggle */}
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-1">
          <button
            type="button"
            onClick={() => setMode("software")}
            aria-pressed={mode === "software"}
            className={cn(
              "flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-[11px] font-bold transition-colors",
              mode === "software"
                ? "bg-[var(--emg-brand)] text-white"
                : "text-[var(--emg-muted)]",
            )}
          >
            <Layers size={13} aria-hidden="true" />
            <span className="hidden truncate sm:inline">
              {isEn ? `Software & tools (${SOFTWARE_TOOLS.length} incl. Excel)` : `البرامج والأدوات (${SOFTWARE_TOOLS.length} شاملة Excel)`}
            </span>
            <span className="truncate sm:hidden">
              {isEn ? `Tools (${SOFTWARE_TOOLS.length})` : `الأدوات (${SOFTWARE_TOOLS.length})`}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMode("excel")}
            aria-pressed={mode === "excel"}
            className={cn(
              "flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-[11px] font-bold transition-colors",
              mode === "excel"
                ? "bg-[var(--emg-brand)] text-white"
                : "text-[var(--emg-muted)]",
            )}
          >
            <Table2 size={13} aria-hidden="true" />
            <span>{isEn ? "Excel lab" : "معمل Excel"}</span>
          </button>
        </div>

        <p className="mt-2 text-[10px] leading-relaxed text-[var(--emg-muted)]">
          {isEn
            ? `${SOFTWARE_TOOLS.length} tools in total including Microsoft Excel (${accountingToolCount} accounting programs + Excel) — Excel is also covered in the Excel lab.`
            : `إجمالي ${SOFTWARE_TOOLS.length} أداة شاملة Microsoft Excel (${accountingToolCount} برنامجًا محاسبيًا + Excel) — وExcel مشروح كمان في معمل Excel.`}
        </p>
      </section>

      {mode === "software" ? (
        <div className="space-y-3">
          {SOFTWARE_TIERS.map((tier) => {
            const tools = SOFTWARE_TOOLS.filter((tool) => tool.tier === tier.tier);
            return (
              <section key={tier.tier} className="emg-card overflow-hidden">
                <div className="border-b border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-4 py-3">
                  <p className="text-sm font-bold text-[var(--emg-ink)]">
                    {isEn ? tier.labelEn : tier.labelAr}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--emg-muted)]">
                    {tier.captionAr}
                    {tier.tier === 1
                      ? isEn
                        ? " Microsoft Excel is also in the Excel lab."
                        : " Microsoft Excel أيضًا في معمل Excel."
                      : ""}
                  </p>
                </div>
                <div className="grid gap-2.5 p-3 sm:grid-cols-2 lg:grid-cols-3">
                  {tools.map((tool) => (
                    <div
                      key={tool.id}
                      className="flex flex-col gap-1.5 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3"
                    >
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="num-tabular emg-badge emg-badge-gold" dir="ltr">
                          T{tier.tier}
                        </span>
                        <span className="emg-badge">{isEn ? tool.companySizeEn : tool.companySizeAr}</span>
                      </div>
                      <p className="text-sm font-bold leading-snug text-[var(--emg-ink)]">
                        {isEn ? tool.nameEn : tool.nameAr}
                      </p>
                      {isEn ? null : (
                        <p className="text-[10px] leading-relaxed text-[var(--emg-muted)]" dir="ltr">
                          {tool.nameEn}
                        </p>
                      )}
                      <p className="text-[11px] leading-relaxed text-[var(--emg-muted)]">
                        {isEn ? tool.focusEn : tool.focusAr}
                      </p>
                      <p className="text-[11px] leading-relaxed text-[var(--emg-warning)]">
                        {tool.arabNoteAr}
                        {tool.noteEn ? ` (${tool.noteEn})` : ""}
                      </p>
                      <span className="emg-badge mt-auto w-fit">
                        {isEn ? SOFTWARE_BADGE_EN : SOFTWARE_BADGE_AR}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          {/* Core functions */}
          <section className="emg-card emg-card-pad">
            <h2 className="emg-section-title">
              <Table2 size={17} aria-hidden="true" />
              {isEn ? "18 core Excel functions" : "18 دالة Excel أساسية"}
            </h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {EXCEL_CORE_FUNCTIONS.map((fn) => (
                <span key={fn} className="emg-badge num-tabular" dir="ltr">
                  {fn}
                </span>
              ))}
            </div>
          </section>

          {/* Practical additions */}
          <section className="emg-card emg-card-pad">
            <h2 className="emg-section-title">
              <Sparkles size={17} aria-hidden="true" />
              {isEn ? "Practical additions" : "إضافات عملية"}
            </h2>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {EXCEL_PRACTICAL_ADDITIONS.map((fn) => (
                <span key={fn} className="emg-badge num-tabular" dir="ltr">
                  {fn}
                </span>
              ))}
            </div>
            <div className="emg-banner-warning mt-3 flex items-start gap-2">
              <AlertTriangle size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
              <p>{EXCEL_SEPARATOR_WARNING_AR}</p>
            </div>
          </section>

          {/* Templates */}
          <section className="emg-card emg-card-pad">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="emg-section-title">
                <BookOpen size={17} aria-hidden="true" />
                {isEn ? "Excel templates index" : "فهرس قوالب Excel"}
              </h2>
              <span className="emg-badge emg-badge-contra">
                {isEn ? EXCEL_TEMPLATE_BADGE_EN : EXCEL_TEMPLATE_BADGE_AR}
              </span>
            </div>

            <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
              <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                {isEn ? `Available now: ${WORKPLACE_TEMPLATES.length} paper workplace templates (copy / print)` : `المتاح الآن فعلًا: ${WORKPLACE_TEMPLATES.length} نماذج عمل ورقية جاهزة للنسخ والطباعة (جاهز للشغل ← المستندات)`}
              </p>
              <ul className="mt-1.5 grid gap-1 text-[11px] text-[var(--emg-ink)] sm:grid-cols-2">
                {WORKPLACE_TEMPLATES.map((template) => (
                  <li key={template.id} className="flex items-start gap-1.5">
                    <CheckCircle2 size={12} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-success)]" />
                    {template.titleAr}
                  </li>
                ))}
              </ul>
              <p className="mt-1.5 text-[10px] text-[var(--emg-muted)]">{isEn ? "The Excel files below are planned and not available for download yet." : "ملفات Excel اللي تحت مخطط لها ومش متاحة للتحميل لسه."}</p>
            </div>

            <div className="mt-3">
              <p className="text-[11px] font-bold text-[var(--emg-muted)]">
                {isEn ? `Planned Excel templates — coming soon (${EXCEL_TEMPLATES.filter((template) => template.kind === "approved").length})` : `قوالب Excel مخطط لها — قريبًا (${EXCEL_TEMPLATES.filter((template) => template.kind === "approved").length})`}
              </p>
              <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                {EXCEL_TEMPLATES.filter((template) => template.kind === "approved").map((template) => (
                  <div
                    key={template.id}
                    className="flex items-center gap-1.5 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 py-2 text-xs text-[var(--emg-ink)]"
                  >
                    <Clock size={13} aria-hidden="true" className="shrink-0 text-[var(--emg-muted)]" />
                    <span className="num-tabular font-semibold" dir="ltr">
                      {template.nameEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3">
              <p className="text-[11px] font-bold text-[var(--emg-muted)]">
                {isEn ? `Daily add-ons — coming soon (${EXCEL_TEMPLATES.filter((template) => template.kind === "daily").length})` : `إضافات يومية — قريبًا (${EXCEL_TEMPLATES.filter((template) => template.kind === "daily").length})`}
              </p>
              <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                {EXCEL_TEMPLATES.filter((template) => template.kind === "daily").map((template) => (
                  <div
                    key={template.id}
                    className="flex items-center gap-1.5 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2.5 py-2 text-xs text-[var(--emg-ink)]"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--emg-secondary)]" aria-hidden="true" />
                    <span className="num-tabular font-semibold" dir="ltr">
                      {template.nameEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="emg-banner-info mt-3">
              {isEn
                ? "You can explore ready-to-use checklists and drafts inside the Workplace Templates tab."
                : "تقدر تستعرض نماذج العمل وقوائم المراجعة الجاهزة من تبويب «نماذج العمل»."}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
