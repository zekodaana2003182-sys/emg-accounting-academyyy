import { useState, useSyncExternalStore } from "react";
import { CloudDownload, CloudUpload, GitMerge, Loader2, ShieldCheck } from "lucide-react";
import { getSyncSnapshot, resolveSyncConflict, subscribeSync, type ConflictChoice } from "@/services/syncService";
import type { ProgressSummary } from "@/services/progressMerge";

/* ==========================================================================
   SyncConflictModal — appears when this device AND the cloud both hold
   different progress after sign-in. Nothing is overwritten until the learner
   picks one option; a copy of the device progress is kept in memory first.
   ========================================================================== */

const dateLabel = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" }) : "—";

function SummaryColumn({ title, summary }: { title: string; summary: ProgressSummary }) {
  const rows: [string, number][] = [
    ["دروس متقنة", summary.lessons],
    ["مهارات مثبتة", summary.skills],
    ["قيود في المعمل", summary.entries],
    ["مهام محاكي مكتملة", summary.simulatorTasks],
    ["أخطاء في السجل", summary.mistakes],
  ];
  return (
    <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
      <p className="text-xs font-bold text-[var(--emg-ink)]">{title}</p>
      <ul className="mt-2 space-y-1 text-[11px] text-[var(--emg-muted)]">
        {rows.map(([label, value]) => (
          <li key={label} className="flex items-center justify-between gap-2">
            <span>{label}</span>
            <bdi dir="ltr" className="num-tabular font-bold text-[var(--emg-ink)]">{value}</bdi>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] text-[var(--emg-muted)]">آخر حفظ: {dateLabel(summary.savedAtISO)}</p>
    </div>
  );
}

export default function SyncConflictModal({ onReload }: { onReload: () => void }) {
  const snap = useSyncExternalStore(subscribeSync, getSyncSnapshot);
  const [busy, setBusy] = useState<ConflictChoice | null>(null);
  if (snap.status !== "conflict" || !snap.conflict) return null;

  const choose = async (choice: ConflictChoice) => {
    setBusy(choice);
    const { reload } = await resolveSyncConflict(choice);
    setBusy(null);
    if (reload) onReload();
  };

  const options: { id: ConflictChoice; titleAr: string; bodyAr: string; Icon: typeof GitMerge; primary?: boolean }[] = [
    { id: "merge", titleAr: "دمج التقدّمين (موصى به)", bodyAr: "اتحاد الدروس المتقنة والمهارات والقيود وسجل الأخطاء والملاحظات، مع أخذ الأحدث زمنيًا لكل عنصر.", Icon: GitMerge, primary: true },
    { id: "server", titleAr: "استخدام نسخة السيرفر", bodyAr: "تقدّم الجهاز ده هيتستبدل بنسخة حسابك السحابية (مع نسخة احتياطية مؤقتة في الذاكرة).", Icon: CloudDownload },
    { id: "local", titleAr: "الاحتفاظ بالنسخة المحلية ورفعها", bodyAr: "تقدّم الجهاز ده هيتحفظ على حسابك بدل النسخة السحابية الحالية.", Icon: CloudUpload },
  ];

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-3 sm:items-center" dir="rtl">
      <div role="dialog" aria-modal="true" aria-labelledby="sync-conflict-title" data-testid="sync-conflict-modal" className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-4 shadow-[var(--emg-shadow-pop)]">
        <h2 id="sync-conflict-title" className="flex items-center gap-2 text-base font-bold text-[var(--emg-ink)]">
          <ShieldCheck size={18} aria-hidden="true" className="text-[var(--emg-brand)]" />
          لقينا تقدّمين مختلفين
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
          الجهاز ده فيه تقدّم كزائر، وحسابك على السيرفر فيه تقدّم تاني. مش هنكتب فوق أي نسخة من غير ما تختار.
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <SummaryColumn title="على الجهاز ده" summary={snap.conflict.local} />
          <SummaryColumn title="على حسابك (السيرفر)" summary={snap.conflict.cloud} />
        </div>
        <div className="mt-3 space-y-2">
          {options.map(({ id, titleAr, bodyAr, Icon, primary }) => (
            <button
              key={id}
              type="button"
              data-testid={`sync-choice-${id}`}
              disabled={busy !== null}
              onClick={() => void choose(id)}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 disabled:opacity-60 ${primary ? "border-[#047857] bg-[var(--emg-surface-alt)]" : "border-[var(--emg-border)] hover:border-[#047857]/40"}`}
            >
              {busy === id ? <Loader2 size={18} aria-hidden="true" className="mt-0.5 shrink-0 animate-spin text-[var(--emg-brand)]" /> : <Icon size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-brand)]" />}
              <span className="min-w-0">
                <span className="block text-sm font-bold text-[var(--emg-ink)]">{titleAr}</span>
                <span className="mt-0.5 block text-[11px] leading-relaxed text-[var(--emg-muted)]">{bodyAr}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[10px] leading-relaxed text-[var(--emg-muted)]">
          قبل أي استبدال بنحفظ نسخة احتياطية مؤقتة من تقدّم الجهاز في الذاكرة، وتقدر تسترجعها من «ملفي ← المزامنة السحابية» طول الجلسة.
        </p>
      </div>
    </div>
  );
}
