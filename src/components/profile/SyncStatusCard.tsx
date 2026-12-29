import { useSyncExternalStore } from "react";
import { Cloud, CloudOff, History, Loader2, LogIn, LogOut, RefreshCw, ShieldAlert, UserRound } from "lucide-react";
import { getSyncSnapshot, requestSync, restorePreSyncBackup, subscribeSync } from "@/services/syncService";
import { cn } from "@/utils/cn";

/* ==========================================================================
   SyncStatusCard — «ملفي ← المزامنة السحابية» (#profile/sync).
   States: غير مسجّل / متزامن / جاري الحفظ / أوفلاين / خطأ / في انتظار اختيار الدمج,
   last sync time, manual sync, sign in / sign out, pre-sync backup restore.
   ========================================================================== */

const STATUS: Record<string, { ar: string; en: string; tone: "ok" | "busy" | "bad" | "idle" }> = {
  guest: { ar: "غير مسجّل", en: "Not signed in", tone: "idle" },
  idle: { ar: "متزامن", en: "Synced", tone: "ok" },
  synced: { ar: "متزامن", en: "Synced", tone: "ok" },
  syncing: { ar: "جاري الحفظ…", en: "Saving…", tone: "busy" },
  offline: { ar: "أوفلاين — هيتزامن لما يرجع النت", en: "Offline — will sync when back", tone: "bad" },
  error: { ar: "خطأ في المزامنة — هنحاول تاني تلقائيًا", en: "Sync error — retrying", tone: "bad" },
  conflict: { ar: "في انتظار اختيارك للدمج", en: "Waiting for your merge choice", tone: "bad" },
};

export default function SyncStatusCard({ isEn, onOpenAuth, onSignOut, onRestored }: {
  isEn: boolean;
  onOpenAuth: () => void;
  onSignOut: () => void;
  onRestored?: () => void;
}) {
  const snap = useSyncExternalStore(subscribeSync, getSyncSnapshot);
  const status = STATUS[snap.user ? snap.status : "guest"] ?? STATUS.guest;
  const Icon = !snap.user ? UserRound : snap.status === "syncing" ? Loader2 : snap.status === "conflict" ? ShieldAlert : status.tone === "bad" ? CloudOff : Cloud;
  const lastSync = snap.lastSyncedAt
    ? new Date(snap.lastSyncedAt).toLocaleString(isEn ? "en-GB" : "ar-EG", { dateStyle: "medium", timeStyle: "short" })
    : null;

  return (
    <section className="emg-card emg-card-pad" aria-label={isEn ? "Cloud sync" : "المزامنة السحابية"} data-testid="sync-status-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="emg-section-title">
          <Cloud size={16} aria-hidden="true" />
          {isEn ? "Cloud sync" : "المزامنة السحابية"}
        </h2>
        <span
          data-testid="sync-status-badge"
          data-status={snap.user ? snap.status : "guest"}
          className={cn("emg-badge", status.tone === "ok" && "emg-badge-success", status.tone === "bad" && "emg-badge-danger")}
        >
          <Icon size={13} aria-hidden="true" className={snap.user && snap.status === "syncing" ? "animate-spin" : undefined} />
          {isEn ? status.en : status.ar}
        </span>
      </div>

      {snap.user ? (
        <div className="mt-3 space-y-2">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--emg-muted)]">
            <span className="font-bold text-[var(--emg-ink)]">{isEn ? "Signed in as" : "مسجّل باسم"}</span>
            <span dir="ltr" className="num-tabular font-semibold text-[var(--emg-brand)]">{snap.user.email}</span>
          </p>
          <p className="text-[11px] text-[var(--emg-muted)]">
            {isEn ? "Last sync: " : "آخر مزامنة: "}
            <span className="num-tabular">{lastSync ?? (isEn ? "not yet" : "لسه")}</span>
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={() => requestSync()} disabled={snap.status === "conflict"} className="emg-btn emg-btn-secondary">
              <RefreshCw size={15} aria-hidden="true" />
              {isEn ? "Sync now" : "زامن دلوقتي"}
            </button>
            <button type="button" onClick={onSignOut} className="emg-btn emg-btn-secondary">
              <LogOut size={15} aria-hidden="true" />
              {isEn ? "Sign out" : "خروج"}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <p className="text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "Learning works fully on this device without an account. Sign in only if you want to sync progress across devices."
              : "التعلّم شغال بالكامل على الجهاز ده من غير حساب. سجّل دخول بس لو عايز تزامن تقدّمك بين أجهزتك."}
          </p>
          <button type="button" onClick={onOpenAuth} className="emg-btn emg-btn-primary">
            <LogIn size={15} aria-hidden="true" />
            {isEn ? "Sign in" : "تسجيل الدخول"}
          </button>
        </div>
      )}

      {snap.hasPreSyncBackup ? (
        <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5 text-[11px] leading-relaxed text-[var(--emg-muted)]">
          <p>{isEn ? "A copy of this device's progress from before the last sync is kept for this session." : "محفوظة نسخة من تقدّم الجهاز قبل آخر مزامنة — متاحة طول الجلسة دي."}</p>
          <button
            type="button"
            onClick={() => { if (restorePreSyncBackup()) onRestored?.(); }}
            className="mt-1.5 inline-flex min-h-9 items-center gap-1.5 text-[11px] font-bold text-[var(--emg-brand)] underline-offset-4 hover:underline"
          >
            <History size={13} aria-hidden="true" />
            {isEn ? "Restore my previous device progress" : "استرجاع تقدّم الجهاز السابق"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
