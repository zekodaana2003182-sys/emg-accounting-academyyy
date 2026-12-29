import { useSyncExternalStore } from "react";
import { Cloud, CloudOff, Loader2, LogIn, LogOut } from "lucide-react";
import { getSyncSnapshot, subscribeSync } from "@/services/syncService";
import { cn } from "@/utils/cn";

/* ==========================================================================
   AuthBar — compact header widget.
   Signed in  → email chip + sync status + logout.
   Guest      → a subtle "login" button (never blocks the app).
   ========================================================================== */

export default function AuthBar({
  onOpenAuth,
  onSignOut,
}: {
  onOpenAuth: () => void;
  onSignOut: () => void;
}) {
  const snap = useSyncExternalStore(subscribeSync, getSyncSnapshot);

  if (!snap.user) {
    return (
      <button
        type="button"
        onClick={onOpenAuth}
        aria-label="تسجيل الدخول"
        className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] px-0 text-xs font-bold text-[var(--emg-brand)] transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 sm:h-10 sm:w-auto sm:px-3"
      >
        <LogIn size={15} aria-hidden="true" />
        <span className="hidden sm:inline">تسجيل الدخول</span>
      </button>
    );
  }

  const statusIcon =
    snap.status === "syncing" ? (
      <Loader2 size={12} aria-hidden="true" className="animate-spin" />
    ) : snap.status === "offline" || snap.status === "error" ? (
      <CloudOff size={12} aria-hidden="true" />
    ) : (
      <Cloud size={12} aria-hidden="true" />
    );

  return (
    <div className="flex shrink-0 items-center gap-1.5">
      <span
        className="hidden max-w-[140px] items-center gap-1.5 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2.5 py-1.5 text-[10px] font-bold text-[var(--emg-ink)] sm:inline-flex"
        title={snap.user.email ?? ""}
      >
        {statusIcon}
        <span className="truncate" dir="ltr">
          {snap.user.email}
        </span>
      </span>
      <button
        type="button"
        onClick={onSignOut}
        aria-label="تسجيل الخروج"
        title="تسجيل الخروج"
        className={cn(
          "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border sm:h-10 sm:w-10 border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)] transition hover:border-[#047857]/40 hover:text-[var(--emg-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
        )}
      >
        <LogOut size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
