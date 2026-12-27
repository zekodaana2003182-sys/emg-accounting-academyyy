import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

/* ==========================================================================
   ZeroSum — Cloud sync service (Supabase `progress` table).
   The 7 localStorage keys stay the source of truth on-device; the cloud
   `progress` row (user_id, data jsonb, updated_at) mirrors them so a
   signed-in learner keeps progress across devices. Guests never touch
   the network. Offline writes keep working locally and sync on reconnect.
   ========================================================================== */

/** The 7 keys mirrored to the cloud (names/structure unchanged). */
export const SYNC_KEYS = [
  "emg_academy_v1",
  "emg_interview_checked_v1",
  "emg_workplace_checklists_v1",
  "emg_career_checklist_v1",
  "emg_question_variants_v1",
  "emg_skipped_unlocks_v1",
  "emg_mistakes_log_v1",
] as const;

export type SyncStatus = "guest" | "idle" | "syncing" | "synced" | "error" | "offline";

interface SyncSnapshot {
  user: User | null;
  status: SyncStatus;
  lastSyncedAt: string | null;
}

let snapshot: SyncSnapshot = { user: null, status: "guest", lastSyncedAt: null };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function getSyncSnapshot(): SyncSnapshot {
  return snapshot;
}

export function subscribeSync(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function setSnapshot(patch: Partial<SyncSnapshot>) {
  snapshot = { ...snapshot, ...patch };
  emit();
}

/* --------------------------------------------------------------------------
   Local key helpers (read/write exactly like the existing code does)
   -------------------------------------------------------------------------- */

/** Read all 7 keys as parsed JSON values (null when absent/unparseable). */
export function readAllKeys(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of SYNC_KEYS) {
    try {
      const raw = window.localStorage.getItem(key);
      out[key] = raw ? JSON.parse(raw) : null;
    } catch {
      out[key] = null;
    }
  }
  return out;
}

/** Write cloud data back into the 7 keys (only present, non-null values). */
export function writeAllKeys(data: Record<string, unknown>): void {
  for (const key of SYNC_KEYS) {
    if (!(key in data)) continue;
    const value = data[key];
    try {
      if (value === null || value === undefined) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage blocked — keep working in memory */
    }
  }
}

/** Cheap fingerprint of the 7 keys to detect changes without deep compare. */
function fingerprint(): string {
  let acc = "";
  for (const key of SYNC_KEYS) {
    try {
      acc += window.localStorage.getItem(key) ?? "";
    } catch {
      /* ignore */
    }
    acc += "|";
  }
  return acc;
}

function hasLocalData(): boolean {
  return SYNC_KEYS.some((key) => {
    try {
      return window.localStorage.getItem(key) !== null;
    } catch {
      return false;
    }
  });
}

/* --------------------------------------------------------------------------
   Cloud operations
   -------------------------------------------------------------------------- */

async function fetchProgressRow(userId: string): Promise<Record<string, unknown> | null> {
  const { data, error } = await supabase
    .from("progress")
    .select("data")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  const rowData = (data as { data?: unknown } | null)?.data;
  return rowData && typeof rowData === "object" ? (rowData as Record<string, unknown>) : null;
}

async function upsertProgress(userId: string, data: Record<string, unknown>): Promise<void> {
  const { error } = await supabase.from("progress").upsert(
    { user_id: userId, data, updated_at: new Date().toISOString() },
    { onConflict: "user_id" },
  );
  if (error) throw error;
}

/* --------------------------------------------------------------------------
   Debounced sync (one request per burst of changes)
   -------------------------------------------------------------------------- */

let syncTimer: number | null = null;
let lastFingerprint = fingerprint();
let pendingUserId: string | null = null;

function scheduleSync(userId: string) {
  pendingUserId = userId;
  if (syncTimer !== null) window.clearTimeout(syncTimer);
  setSnapshot({ status: navigator.onLine ? "syncing" : "offline" });
  syncTimer = window.setTimeout(() => {
    syncTimer = null;
    void flushSync();
  }, 1200);
}

async function flushSync() {
  const userId = pendingUserId ?? snapshot.user?.id ?? null;
  if (!userId || !isSupabaseConfigured) return;
  if (!navigator.onLine) {
    setSnapshot({ status: "offline" });
    return;
  }
  setSnapshot({ status: "syncing" });
  try {
    await upsertProgress(userId, readAllKeys());
    lastFingerprint = fingerprint();
    setSnapshot({ status: "synced", lastSyncedAt: new Date().toISOString() });
  } catch {
    setSnapshot({ status: "error" });
  }
}

/** Public: ask for a (debounced) cloud sync of the current local keys. */
export function requestSync() {
  const userId = snapshot.user?.id;
  if (!userId || !isSupabaseConfigured) return;
  scheduleSync(userId);
}

/* --------------------------------------------------------------------------
   Session lifecycle
   -------------------------------------------------------------------------- */

/**
 * After a successful sign-in:
 *  - cloud row exists  → load it into localStorage (cloud wins)
 *  - no cloud row but local data exists → first-login merge (upload local once)
 *  - neither → nothing to do (fresh account)
 */
export async function handleSignedIn(user: User): Promise<void> {
  setSnapshot({ user, status: "syncing" });
  if (!isSupabaseConfigured) {
    setSnapshot({ status: "guest" });
    return;
  }
  try {
    const cloudData = await fetchProgressRow(user.id);
    if (cloudData && Object.keys(cloudData).length > 0) {
      writeAllKeys(cloudData);
      lastFingerprint = fingerprint();
      setSnapshot({ status: "synced", lastSyncedAt: new Date().toISOString() });
    } else if (hasLocalData()) {
      await upsertProgress(user.id, readAllKeys());
      lastFingerprint = fingerprint();
      setSnapshot({ status: "synced", lastSyncedAt: new Date().toISOString() });
    } else {
      setSnapshot({ status: "synced", lastSyncedAt: new Date().toISOString() });
    }
  } catch {
    setSnapshot({ status: "error" });
  }
}

export function handleSignedOut() {
  if (syncTimer !== null) {
    window.clearTimeout(syncTimer);
    syncTimer = null;
  }
  pendingUserId = null;
  setSnapshot({ user: null, status: "guest", lastSyncedAt: null });
}

/* --------------------------------------------------------------------------
   Watcher: detect changes in the 6 non-AppState keys + reconnect sync
   -------------------------------------------------------------------------- */

let watcherStarted = false;

export function startSyncWatcher() {
  if (watcherStarted) return;
  watcherStarted = true;

  window.setInterval(() => {
    if (!snapshot.user || !isSupabaseConfigured) return;
    const fp = fingerprint();
    if (fp !== lastFingerprint) {
      lastFingerprint = fp;
      scheduleSync(snapshot.user.id);
    }
  }, 4000);

  window.addEventListener("online", () => {
    if (snapshot.user && isSupabaseConfigured) {
      lastFingerprint = ""; // force a sync on reconnect
      scheduleSync(snapshot.user.id);
    }
  });

  window.addEventListener("offline", () => {
    if (snapshot.user) setSnapshot({ status: "offline" });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && snapshot.user && isSupabaseConfigured) {
      const fp = fingerprint();
      if (fp !== lastFingerprint) {
        lastFingerprint = fp;
        scheduleSync(snapshot.user.id);
      }
    }
  });
}
