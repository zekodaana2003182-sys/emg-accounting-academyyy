import { useEffect, useState } from "react";
import { AlertTriangle, Check, X } from "lucide-react";
import {
  getUnresolvedMistakesForTarget,
  markMistakeResolved,
  type MistakeLogEntry,
} from "@/utils/mistakeLog";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   SmartReminderBanner — quiet in-context reminder.
   Shows only when the learner opens a lesson, Excel formula, or glossary
   term that has an unresolved logged mistake. Tone-aware copy, soft red
   card (#FFF5F5, #B42E2A/30 border, gold touch), one-tap resolution.
   ========================================================================== */

export default function SmartReminderBanner({
  api,
  lessonId,
  excelFunctionId,
  excelFunctionIds,
  termId,
}: {
  api: AppApi;
  lessonId?: string;
  excelFunctionId?: string;
  /** Several Excel functions at once → still ONE reminder card (no duplicates). */
  excelFunctionIds?: string[];
  termId?: string;
}) {
  const idsKey = (excelFunctionIds ?? []).join("|");
  const collect = (): MistakeLogEntry[] => {
    const ids = excelFunctionIds ?? [];
    if (ids.length === 0) return getUnresolvedMistakesForTarget({ lessonId, excelFunctionId, termId });
    const seen = new Set<string>();
    return ids.flatMap((id) => getUnresolvedMistakesForTarget({ excelFunctionId: id })).filter((entry) => !seen.has(entry.id) && Boolean(seen.add(entry.id)));
  };
  const { state, isEn } = api;
  const [pending, setPending] = useState<MistakeLogEntry[]>(collect);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    setPending(collect());
    setDismissed(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, excelFunctionId, termId, idsKey]);

  if (dismissed || pending.length === 0) return null;
  const mistake = pending[0];

  const reminderText = isEn
    ? "Reminder: you stumbled on this exact point in a challenge before. Here is the correct rule."
    : state.explanationTone === "colleague"
      ? `خد بالك يا بشمحاسب، إنت كنت وقعت في الحتة دي قبل كده في ${mistake.source === "review" ? "المراجعة اليومية" : "التحدي"}!`
      : state.explanationTone === "calm_lecturer"
        ? "تذكير هادئ: واجهت هذا الخطأ من قبل. راجع القاعدة الصحيحة التالية بهدوء."
        : "تذكير سريع: خطأ سابق في النقطة دي — القاعدة الصحيحة تحت.";

  const handleResolved = () => {
    markMistakeResolved(mistake.id);
    setPending((previous) => previous.filter((item) => item.id !== mistake.id));
  };

  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-xl border border-[#B42E2A]/30 border-s-4 border-s-[#D6AD73] bg-[#FFF5F5] p-3"
    >
      <AlertTriangle size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[#B42E2A]" />
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-xs font-bold leading-relaxed text-[#B42E2A]">{reminderText}</p>
        <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
          <span className="font-bold">{mistake.titleAr}: </span>
          {mistake.correctAnswerText}
        </p>
        <p className="line-clamp-2 text-[11px] leading-relaxed text-[var(--emg-muted)]">
          {mistake.explanationAr}
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleResolved}
            className="relative z-10 inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-[#047857] bg-[#047857] px-3 text-[11px] font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
          >
            <Check size={13} aria-hidden="true" />
            {isEn ? "Got it ✓" : "خلاص فهمتها ✓"}
          </button>
          {pending.length > 1 ? (
            <span className="num-tabular text-[10px] font-semibold text-[var(--emg-muted)]" dir="ltr">
              +{pending.length - 1}
            </span>
          ) : null}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label={isEn ? "Hide reminder for now" : "إخفاء التذكير مؤقتًا"}
        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--emg-muted)] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
