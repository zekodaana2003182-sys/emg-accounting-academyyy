import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, Check, ChevronDown, Sparkles } from "lucide-react";
import { toneText } from "@/data/onboardingContent";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type { ExplainAnotherWay } from "@/types/lesson";

/* ==========================================================================
   ExplainAnotherWayPanel — four tone-aware explanation modes:
   everyday analogy, simpler example, step-by-step, and impact table.
   Pure CSS grid-template-rows expansion.
   ========================================================================== */

interface ExplainAnotherWayPanelProps {
  api: AppApi;
  data: ExplainAnotherWay;
}

type ExplainTab = "analogy" | "simpler" | "step" | "table";

const TABS: { id: ExplainTab; ar: string; en: string }[] = [
  { id: "analogy", ar: "تشبيه من الحياة اليومية", en: "Everyday analogy" },
  { id: "simpler", ar: "مثال أبسط", en: "Simpler example" },
  { id: "step", ar: "خطوة بخطوة", en: "Step by step" },
  { id: "table", ar: "جدول الأثر", en: "Impact table" },
];

export default function ExplainAnotherWayPanel({
  api,
  data,
}: ExplainAnotherWayPanelProps) {
  const { state, isEn } = api;
  const [active, setActive] = useState<ExplainTab>("analogy");
  const [open, setOpen] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
      >
        <span className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
          <Sparkles size={14} aria-hidden="true" className="text-[var(--emg-warning)]" />
          {isEn ? "Want it in a simpler way?" : "عايزها بطريقة أبسط؟"}
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={cn(
            "shrink-0 text-[var(--emg-brand)] transition-transform",
            open ? "rotate-180" : "rotate-0",
          )}
        />
      </button>
      <div className="accordion-body" data-open={open}>
        <div className="accordion-inner">
          <div className="border-t border-[var(--emg-border)] p-3">
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActive(tab.id)}
            className={cn(
              "relative z-10 min-h-11 rounded-full border px-2.5 text-[11px] font-semibold transition-colors",
              active === tab.id
                ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
            )}
          >
            {isEn ? tab.en : tab.ar}
          </button>
        ))}
      </div>

      <div className="accordion-body mt-2" data-open={true}>
        <div className="accordion-inner">
          <div key={active} className="fade-slide rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            {active === "analogy" ? (
              <p className="text-sm leading-relaxed text-[var(--emg-ink)]">
                {toneText(state.explanationTone, data.analogy)}
              </p>
            ) : null}

            {active === "simpler" ? (
              <p className="text-sm leading-relaxed text-[var(--emg-ink)]">
                {toneText(state.explanationTone, data.simplerExample)}
              </p>
            ) : null}

            {active === "step" ? (
              <ol className="space-y-1.5">
                {data.stepByStep[state.explanationTone].map((step, index) => (
                  <li key={index} className="flex items-start gap-2 text-xs leading-relaxed text-[var(--emg-ink)]">
                    <span className="num-tabular flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--emg-brand)] text-[10px] font-bold text-white" dir="ltr">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            ) : null}

            {active === "table" ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-start">
                  <thead>
                    <tr className="bg-[var(--emg-surface)]">
                      <th className="px-2 py-1.5 text-[10px] font-bold text-[var(--emg-ink)]">
                        {isEn ? "Event" : "الحدث"}
                      </th>
                      <th className="px-2 py-1.5 text-[10px] font-bold text-[var(--emg-ink)]">
                        {isEn ? "Effect" : "الأثر"}
                      </th>
                      <th className="px-2 py-1.5 text-[10px] font-bold text-[var(--emg-ink)]">
                        {isEn ? "Note" : "ملاحظة"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--emg-border)]">
                    {data.impactTable.map((row, index) => (
                      <tr key={`${row.label}-${index}`}>
                        <td className="px-2 py-1.5 text-[11px] font-semibold text-[var(--emg-ink)]">
                          {row.label}
                        </td>
                        <td className="px-2 py-1.5">
                          <span
                            className={cn(
                              "emg-badge",
                              row.effect === "up"
                                ? "emg-badge-success"
                                : row.effect === "down"
                                  ? "emg-badge-danger"
                                  : "",
                            )}
                          >
                            {row.effect === "up" ? (
                              <ArrowUpRight size={10} aria-hidden="true" />
                            ) : row.effect === "down" ? (
                              <ArrowDownRight size={10} aria-hidden="true" />
                            ) : (
                              <Check size={10} aria-hidden="true" />
                            )}
                            {row.effect === "up"
                              ? isEn
                                ? "Up"
                                : "زيادة"
                              : row.effect === "down"
                                ? isEn
                                  ? "Down"
                                  : "نقص"
                                : isEn
                                  ? "No change"
                                  : "بدون تغيير"}
                          </span>
                        </td>
                        <td className="px-2 py-1.5 text-[11px] text-[var(--emg-muted)]">
                          {row.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </div>
      </div>
          </div>
        </div>
      </div>
    </div>
  );
}
