import { useEffect } from "react";
import { Check, Flame, Target } from "lucide-react";
import { formatMinutesAr } from "@/components/learning/CurriculumPathView";
import { normalizeDaily, summarizeDaily, useDaily } from "@/utils/dailyProgress";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   DailyGoalCard — "النهاردة 12 / 30 دقيقة" + progress bar + streak + weekly line.
   The goal is the learner's `dailyMinutes` setting (ملفي ← الإعدادات). Minutes come from
   real activity inside lessons and the simulator (emg_daily_v1).
   ========================================================================== */

/** "يوم واحد" / "يومان" / "3 أيام" … / "12 يومًا". */
export function daysAr(count: number): string {
  if (count === 1) return "يوم واحد";
  if (count === 2) return "يومان";
  if (count >= 3 && count <= 10) return `${count} أيام`;
  return `${count} ${count === 0 ? "أيام" : "يومًا"}`;
}

/** "درس واحد" / "درسان" / "4 دروس" … / "12 درسًا". */
export function lessonsAr(count: number): string {
  if (count === 1) return "درس واحد";
  if (count === 2) return "درسان";
  if (count >= 3 && count <= 10) return `${count} دروس`;
  return `${count} ${count === 0 ? "دروس" : "درسًا"}`;
}

/** «غيّر الهدف»: open My Profile → settings and scroll to the daily-time section. */
function goToDailyGoalSetting() {
  window.location.hash = "#profile/backup";
  let tries = 0;
  const tick = () => {
    const target = document.getElementById("daily-time-setting");
    if (target) {
      target.scrollIntoView({ block: "center", behavior: "smooth" });
      target.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
      return;
    }
    tries += 1;
    if (tries < 25) window.setTimeout(tick, 120);
  };
  window.setTimeout(tick, 200);
}

export default function DailyGoalCard({ api }: { api: AppApi }) {
  const data = useDaily();
  const goal = api.state.dailyMinutes;
  // A full day without activity zeroes the streak — persist that as soon as the card shows.
  useEffect(() => { normalizeDaily(); }, []);
  const summary = summarizeDaily(data);
  const minutes = summary.today.minutes;
  const reached = minutes >= goal;
  const ratio = Math.min(minutes / goal, 1);

  return (
    <section data-testid="daily-goal-card" aria-label="الهدف اليومي" className="rounded-2xl border border-[var(--emg-border)] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p data-testid="daily-goal-today" className="num-tabular flex items-center gap-1.5 text-sm font-bold text-[var(--emg-ink)]">
          <Target size={15} aria-hidden="true" className="text-[var(--emg-brand)]" />
          النهاردة <bdi dir="ltr">{minutes} / {goal}</bdi> دقيقة
        </p>
        <span data-testid="daily-goal-streak" className={cn("num-tabular inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold", summary.streak > 0 ? "border-[#ead9b8] bg-[var(--emg-warning-bg)] text-[#6E4E1F]" : "border-[var(--emg-border)] text-[var(--emg-muted)]")}>
          <Flame size={12} aria-hidden="true" />
          سلسلة: {daysAr(summary.streak)}<span data-testid="streak-hint" className="ms-1 text-[10px] font-normal text-[var(--emg-muted)]">(بتتحسب في كل يوم تحقق فيه هدفك اليومي)</span>
        </span>
      </div>
      <div className="emg-progress-track mt-2.5 h-2" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(minutes, goal)} aria-label="تقدم الهدف اليومي">
        {/* explicit width: the shared fill class only scales, it needs a width to scale from */}
        <span className="emg-progress-fill" style={{ width: "100%", transform: `scaleX(${ratio})` }} />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p data-testid="daily-goal-week" className="num-tabular text-xs text-[var(--emg-muted)]">الأسبوع ده: {lessonsAr(summary.weekLessons)} · {formatMinutesAr(summary.weekMinutes)}</p>
        <div className="flex items-center gap-2">
          {reached ? <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--emg-success)]"><Check size={12} aria-hidden="true" />حققت هدف النهاردة</span> : null}
          <button type="button" onClick={goToDailyGoalSetting} data-testid="change-daily-goal" className="min-h-8 cursor-pointer rounded-md text-[11px] font-bold text-[var(--emg-brand)] underline decoration-dotted underline-offset-4">غيّر الهدف</button>
        </div>
      </div>
    </section>
  );
}
