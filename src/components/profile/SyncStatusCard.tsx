import { useSyncExternalStore } from "react";
import { Cloud, CloudOff, Loader2, LogIn, LogOut, RefreshCw } from "lucide-react";
import { getSyncSnapshot, subscribeSync, requestSync } from "@/services/syncService";
import { cn } from "@/utils/cn";

/* ==========================================================================
   SyncStatusCard — cloud sync status inside "My Profile" (ملفي).
   Shows email, sign-out, sync state (متزامن / بيحفظ) and last sync time.
   Guests see a login prompt; the app itself never blocks them.
   ========================================================================== */

export default function SyncStatusCard({
  isEn,
  onOpenAuth,
  onSignOut,
}: {
  isEn: boolean;
  onOpenAuth: () => void;
  onSignOut: () => void;
}) {
  const snap = useSyncExternalStore(subscribeSync, getSyncSnapshot);

  const statusText =
    snap.status === "syncing"
      ? isEn
        ? "Saving…"
        : "بيحفظ…"
      : snap.status === "offline"
        ? isEn
          ? "Offline — will sync when back"
          : "أوفلاين — هيتزامن لما يرجع النت"
        : snap.status === "error"
          ? isEn
            ? "Sync error — retrying"
            : "خطأ في المزامنة — بيحاول تاني"
          : isEn
            ? "Synced"
            : "متزامن";

  const statusIcon =
    snap.status === "syncing" ? (
      <Loader2 size={14} aria-hidden="true" className="animate-spin" />
    ) : snap.status === "offline" || snap.status === "error" ? (
      <CloudOff size={14} aria-hidden="true" />
    ) : (
      <Cloud size={14} aria-hidden="true" />
    );

  const lastSync = snap.lastSyncedAt
    ? new Date(snap.lastSyncedAt).toLocaleString(isEn ? "en-GB" : "ar-EG", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null;

  return (
    <section className="emg-card emg-card-pad" aria-label={isEn ? "Cloud sync" : "المزامنة السحابية"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="emg-section-title">
          <Cloud size={16} aria-hidden="true" />
          {isEn ? "Cloud sync" : "المزامنة السحابية"}
        </h2>
        {snap.user ? (
          <span
            className={cn(
              "emg-badge",
              snap.status === "synced" && "emg-badge-success",
              (snap.status === "offline" || snap.status === "error") && "emg-badge-danger",
            )}
          >
            {statusIcon}
            {statusText}
          </span>
        ) : null}
      </div>

      {snap.user ? (
        <div className="mt-3 space-y-2">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--emg-muted)]">
            <span className="font-bold text-[var(--emg-ink)]">{isEn ? "Signed in as" : "مسجل باسم"}</span>
            <span dir="ltr" className="num-tabular font-semibold text-[var(--emg-brand)]">
              {snap.user.email}
            </span>
          </p>
          {lastSync ? (
            <p className="text-[11px] text-[var(--emg-muted)]">
              {isEn ? "Last sync: " : "آخر مزامنة: "}
              <span className="num-tabular">{lastSync}</span>
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => requestSync()}
              className="emg-btn emg-btn-secondary"
            >
              <RefreshCw size={15} aria-hidden="true" />
              {isEn ? "Sync now" : "زامن دلوقتي"}
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="emg-btn emg-btn-secondary"
            >
              <LogOut size={15} aria-hidden="true" />
              {isEn ? "Sign out" : "خروج"}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <p className="text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "Sign in to keep your progress synced across devices. You can keep using the app as a guest."
              : "سجّل دخول عشان تقدمك يفضل متزامن بين أجهزتك. وتقدر تكمل كزائر محليًا من غير حساب."}
          </p>
          <button type="button" onClick={onOpenAuth} className="emg-btn emg-btn-primary">
            <LogIn size={15} aria-hidden="true" />
            {isEn ? "Sign in / Create account" : "تسجيل دخول / إنشاء حساب"}
          </button>
        </div>
      )}
    </section>
  );
}
