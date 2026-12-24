import { useEffect, useState } from "react";
import { ChevronDown, Map, NotebookPen } from "lucide-react";
import { COURSES_ROADMAP, FIRST_30_DAYS } from "@/data/jobReadyData";
import SevenDayPlan from "@/components/references/SevenDayPlan";
import type { InterviewAxis } from "@/components/references/InterviewSimulator";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   CareerLaunchPanel — خارطة الكورسات والشهادات + دليل أول 30 يوم
   Ordered roadmap by career goal, a practical first-30-days plan with
   locally saved notes, and the generated 7-day target-role plan.
   ========================================================================== */

const NOTES_KEY = "emg_first30_notes_v1";

export default function CareerLaunchPanel({
  api,
  weakestAxis,
  interviewRoleId,
  onOpenLesson,
}: {
  api: AppApi;
  weakestAxis: InterviewAxis | null;
  interviewRoleId?: string | null;
  onOpenLesson?: (lessonId: string) => void;
}) {
  const { isEn } = api;
  const [openWeek, setOpenWeek] = useState<number | null>(() => {
    try {
      const stored = window.localStorage.getItem("zerosum_first30_open_v1");
      if (stored === null) return null;
      const parsed = Number(stored);
      return Number.isFinite(parsed) ? parsed : null;
    } catch {
      return null;
    }
  });
  const [notes, setNotes] = useState<string>(() => {
    try {
      return window.localStorage.getItem(NOTES_KEY) ?? "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(NOTES_KEY, notes);
    } catch {
      // Notes remain in this session if storage is unavailable.
    }
  }, [notes]);

  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-base font-bold text-[var(--emg-ink)]">
        <Map size={17} aria-hidden="true" className="text-[var(--emg-brand)]" />
        {isEn ? "Courses & certificates roadmap + first 30 days" : "خارطة الكورسات والشهادات ودليل أول 30 يوم"}
      </h2>

      {/* Courses & certificates roadmap */}
      <ol className="space-y-2">
        {COURSES_ROADMAP.map((step) => (
          <li key={step.order} className="flex items-start gap-3 rounded-2xl border border-[var(--emg-border)] bg-white p-3.5">
            <span className="num-tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#047857] text-xs font-bold text-white" dir="ltr">
              {step.order}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-bold text-[var(--emg-ink)]">{step.titleAr}</span>
                <span className="emg-badge">{step.forAr}</span>
              </span>
              <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--emg-muted)]">{step.detailAr}</span>
            </span>
          </li>
        ))}
      </ol>

      {/* First 30 days guide */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-[var(--emg-ink)]">
          {isEn ? "Your first 30 days as a new accountant" : "دليل أول 30 يوم في الشغل لمحاسب جديد"}
        </p>
        {FIRST_30_DAYS.map((week) => {
          const open = openWeek === week.week;
          return (
            <article key={week.week} className="overflow-hidden rounded-2xl border border-[var(--emg-border)] bg-white">
              <button
                type="button"
                onClick={() => {
                  const next = open ? null : week.week;
                  setOpenWeek(next);
                  try {
                    if (next !== null) window.localStorage.setItem("zerosum_first30_open_v1", String(next));
                    else window.localStorage.removeItem("zerosum_first30_open_v1");
                  } catch {
                    // Storage unavailable — collapse still works for this session.
                  }
                }}
                aria-expanded={open}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
              >
                <span className="text-sm font-bold text-[var(--emg-ink)]">{week.titleAr}</span>
                <ChevronDown size={17} aria-hidden="true" className={cn("shrink-0 text-[var(--emg-muted)] transition-transform", open ? "rotate-180" : "rotate-0")} />
              </button>
              <div className="accordion-body" data-open={open}>
                <div className="accordion-inner">
                  <ul className="space-y-1.5 border-t border-[var(--emg-border)] p-4">
                    {week.focusAr.map((focus) => (
                      <li key={focus} className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--emg-secondary)]" aria-hidden="true" />
                        {focus}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}

        <label className="block rounded-2xl border border-[var(--emg-border)] bg-white p-4">
          <span className="emg-label flex items-center gap-1.5">
            <NotebookPen size={13} aria-hidden="true" />
            {isEn ? "My local notes (saved on this device)" : "ملاحظاتي المحلية (محفوظة على جهازك)"}
          </span>
          <textarea
            className="emg-textarea min-h-24"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={isEn ? "Names, systems, closing dates, questions to ask…" : "أسماء، أنظمة، مواعيد إقفال، أسئلة عايز تسألها…"}
          />
        </label>
      </div>

      <SevenDayPlan
        api={api}
        weakestAxis={weakestAxis}
        initialRoleId={interviewRoleId}
        onOpenLesson={onOpenLesson}
      />
    </section>
  );
}
