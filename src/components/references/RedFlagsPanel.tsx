import { useState } from "react";
import { AlertTriangle, ChevronDown, ShieldAlert } from "lucide-react";
import { RED_FLAGS } from "@/data/jobReadyData";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   RedFlagsPanel — كشف علامات الخطر في إعلانات الوظائف والشركات
   Collapsed by default; open state persisted in zerosum_redflags_open_v1.
   Checklist ticks stay session-local (never touches progress storage).
   ========================================================================== */

const OPEN_KEY = "zerosum_redflags_open_v1";

export default function RedFlagsPanel({ api }: { api: AppApi }) {
  const { isEn } = api;
  const [checkedFlags, setCheckedFlags] = useState<string[]>([]);
  const [open, setOpen] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(OPEN_KEY) === "1";
    } catch {
      return false;
    }
  });

  const toggleFlag = (id: string) => {
    setCheckedFlags((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  const toggleOpen = () => {
    setOpen((value) => {
      const next = !value;
      try {
        window.localStorage.setItem(OPEN_KEY, next ? "1" : "0");
      } catch {
        // Storage unavailable — collapse still works for this session.
      }
      return next;
    });
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-white">
      <button
        type="button"
        onClick={toggleOpen}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
      >
        <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-[var(--emg-ink)]">
          <ShieldAlert size={16} aria-hidden="true" className="shrink-0 text-[#B42E2A]" />
          <span className="min-w-0">
            <span className="block">
              {isEn ? "Red flags in job ads and companies" : "كشف علامات الخطر في إعلانات الوظائف والشركات"}
            </span>
            <span className="num-tabular mt-0.5 block text-[11px] font-semibold text-[var(--emg-muted)]" dir="ltr">
              {checkedFlags.length} / {RED_FLAGS.length}
            </span>
          </span>
        </span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={cn("shrink-0 text-[var(--emg-muted)] transition-transform", open ? "rotate-180" : "rotate-0")}
        />
      </button>
      <div className="accordion-body" data-open={open}>
        <div className="accordion-inner">
          <div className="space-y-1.5 border-t border-[var(--emg-border)] p-4">
            {RED_FLAGS.map((flag) => {
              const checked = checkedFlags.includes(flag.id);
              return (
                <label
                  key={flag.id}
                  className={cn(
                    "flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2.5 text-[11px] leading-relaxed transition",
                    checked ? "border-[#B42E2A]/40 bg-[#FFF5F5]" : "border-[var(--emg-border)] bg-white hover:border-[#047857]/30",
                  )}
                >
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#B42E2A]"
                    checked={checked}
                    onChange={() => toggleFlag(flag.id)}
                  />
                  <span className="min-w-0">
                    <span className="block font-bold text-[var(--emg-ink)]">{flag.flagAr}</span>
                    <span className="mt-0.5 block text-[var(--emg-muted)]">{flag.whyAr}</span>
                    <span className="mt-0.5 block font-semibold text-[#B42E2A]">
                      <AlertTriangle size={10} aria-hidden="true" className="me-0.5 inline-block" />
                      {flag.actionAr}
                    </span>
                  </span>
                </label>
              );
            })}
            {checkedFlags.length > 0 ? (
              <p className="mt-2 rounded-lg border border-[#B42E2A]/30 bg-[#FFF5F5] px-3 py-2 text-[11px] font-bold leading-relaxed text-[#B42E2A]">
                {isEn
                  ? "You marked real danger signs. Pause, verify the company, and never pay or sign blank papers."
                  : "علّمت على علامات خطر حقيقية. وقّف، اتحقق من الشركة، وممنوع تدفع أو توقّع على بياض."}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
