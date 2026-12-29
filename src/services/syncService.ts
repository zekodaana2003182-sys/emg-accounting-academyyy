import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";
import {
  hasMeaningfulProgress,
  isSameProgress,
  mergeProgressData,
  summarizeProgress,
  type ProgressData,
  type ProgressSummary,
} from "@/services/progressMerge";

/* ==========================================================================
   ZeroSum — Cloud sync service (Supabase `progress` table: user_id, data jsonb,
   updated_at). localStorage stays the on-device source of truth; the cloud row
   mirrors the progress keys. On sign-in, if BOTH the device and the cloud hold
   different real progress, nothing is overwritten: the learner chooses
   (merge / use cloud / keep local & upload) and a pre-sync backup is kept in
   memory before any replacement. Guests never touch the network.
   ========================================================================== */

/** Progress keys mirrored to the cloud (names unchanged). */
export const SYNC_KEYS = [
  "emg_academy_v1",
  "emg_interview_checked_v1",
  "emg_workplace_checklists_v1",
  "emg_career_checklist_v1",
  "emg_question_variants_v1",
  "emg_skipped_unlocks_v1",
  "emg_mistakes_log_v1",
  "emg_daily_v1",
  "emg_interview_attempts_v1",
  "emg_first30_notes_v1",
] as const;

/** Keys stored as plain text (not JSON) by their owners. */
const RAW_TEXT_KEYS = new Set<string>(["emg_first30_notes_v1"]);

export type SyncStatus = "guest" | "idle" | "syncing" | "synced" | "error" | "offline" | "conflict";
export type ConflictChoice = "merge" | "server" | "local";

interface SyncSnapshot {
  user: User | null;
  status: SyncStatus;
  lastSyncedAt: string | null;
  /** Present while waiting for the learner's choice. */
  conflict: { local: ProgressSummary; cloud: ProgressSummary } | null;
  /** A pre-sync copy of this device's progress is held in memory (this session only). */
  hasPreSyncBackup: boolean;
}

let snapshot: SyncSnapshot = { user: null, status: "guest", lastSyncedAt: null, conflict: null, hasPreSyncBackup: false };
const listeners = new Set<() => void>();
let pendingCloud: ProgressData | null = null;
let preSyncBackup: ProgressData | null = null;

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
   Local key helpers (read/write exactly like the owning modules do)
   -------------------------------------------------------------------------- */

export function readAllKeys(): ProgressData {
  const out: ProgressData = {};
  for (const key of SYNC_KEYS) {
    try {
      const raw = window.localStorage.getItem(key);
      out[key] = raw === null ? null : RAW_TEXT_KEYS.has(key) ? raw : JSON.parse(raw);
    } catch {
      out[key] = null;
    }
  }
  return out;
}

/** Writes the given values back (only keys present in `data`; null removes). */
export function writeAllKeys(data: ProgressData): void {
  for (const key of SYNC_KEYS) {
    if (!(key in data)) continue;
    const value = data[key];
    try {
      if (value === null || value === undefined) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, RAW_TEXT_KEYS.has(key) && typeof value === "string" ? value : JSON.stringify(value));
    } catch {
      /* storage blocked — keep working in memory */
    }
  }
}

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

/* --------------------------------------------------------------------------
   Cloud operations
   -------------------------------------------------------------------------- */

async function fetchProgressRow(userId: string): Promise<ProgressData | null> {
  const { data, error } = await supabase.from("progress").select("data").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  const rowData = (data as { data?: unknown } | null)?.data;
  return rowData && typeof rowData === "object" ? (rowData as ProgressData) : null;
}

async function upsertProgress(userId: string, data: ProgressData): Promise<void> {
  const { error } = await supabase
    .from("progress")
    .upsert({ user_id: userId, data, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) throw error;
}

/* --------------------------------------------------------------------------
   Debounced sync
   -------------------------------------------------------------------------- */

let syncTimer: number | null = null;
let lastFingerprint = fingerprint();

function scheduleSync() {
  if (snapshot.status === "conflict") return; // never upload before the learner chooses
  if (syncTimer !== null) window.clearTimeout(syncTimer);
  setSnapshot({ status: navigator.onLine ? "syncing" : "offline" });
  syncTimer = window.setTimeout(() => {
    syncTimer = null;
    void flushSync();
  }, 1200);
}

async function flushSync() {
  const userId = snapshot.user?.id;
  if (!userId || !isSupabaseConfigured || snapshot.status === "conflict") return;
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
  if (!snapshot.user || !isSupabaseConfigured) return;
  scheduleSync();
}

/* --------------------------------------------------------------------------
   Session lifecycle
   -------------------------------------------------------------------------- */

function enterConflict(local: ProgressData, cloud: ProgressData) {
  pendingCloud = cloud;
  setSnapshot({ status: "conflict", conflict: { local: summarizeProgress(local), cloud: summarizeProgress(cloud) } });
}

/**
 * After sign-in:
 *  - cloud empty  → upload this device's progress (first sign-in).
 *  - device has no real progress → load the cloud copy.
 *  - both hold the same progress → just mark synced.
 *  - both hold DIFFERENT real progress → conflict: the learner chooses (no overwrite).
 */
export async function handleSignedIn(user: User): Promise<void> {
  setSnapshot({ user, status: "syncing" });
  if (!isSupabaseConfigured) {
    setSnapshot({ status: "guest" });
    return;
  }
  try {
    const cloud = await fetchProgressRow(user.id);
    const local = readAllKeys();
    const cloudHasData = Boolean(cloud && hasMeaningfulProgress(cloud));
    if (!cloud || !cloudHasData) {
      if (hasMeaningfulProgress(local)) await upsertProgress(user.id, local);
    } else if (!hasMeaningfulProgress(local)) {
      preSyncBackup = local;
      writeAllKeys(cloud);
      setSnapshot({ hasPreSyncBackup: true });
    } else if (!isSameProgress(local, cloud, SYNC_KEYS)) {
      enterConflict(local, cloud);
      return;
    }
    lastFingerprint = fingerprint();
    setSnapshot({ status: "synced", lastSyncedAt: new Date().toISOString(), conflict: null });
  } catch {
    setSnapshot({ status: navigator.onLine ? "error" : "offline" });
  }
}

/**
 * Applies the learner's choice. A copy of this device's progress is kept in
 * memory BEFORE any replacement. Returns whether the app must reload its state.
 */
export async function resolveSyncConflict(choice: ConflictChoice): Promise<{ reload: boolean }> {
  const cloud = pendingCloud;
  const local = readAllKeys();
  if (!cloud) {
    setSnapshot({ status: "synced", conflict: null });
    return { reload: false };
  }
  preSyncBackup = local;
  const result = choice === "merge" ? mergeProgressData(local, cloud) : choice === "server" ? cloud : local;
  if (choice !== "local") writeAllKeys(result);
  pendingCloud = null;
  lastFingerprint = fingerprint();
  setSnapshot({ conflict: null, hasPreSyncBackup: true, status: "syncing" });
  const userId = snapshot.user?.id;
  if (userId && isSupabaseConfigured) {
    try {
      await upsertProgress(userId, readAllKeys());
      lastFingerprint = fingerprint();
      setSnapshot({ status: "synced", lastSyncedAt: new Date().toISOString() });
    } catch {
      setSnapshot({ status: navigator.onLine ? "error" : "offline" });
    }
  } else {
    setSnapshot({ status: snapshot.user ? "error" : "guest" });
  }
  return { reload: choice !== "local" };
}

/** Restores this device's progress as it was before the last sync replacement (this session only). */
export function restorePreSyncBackup(): boolean {
  if (!preSyncBackup) return false;
  writeAllKeys(preSyncBackup);
  preSyncBackup = null;
  setSnapshot({ hasPreSyncBackup: false });
  requestSync();
  return true;
}

export function handleSignedOut() {
  if (syncTimer !== null) {
    window.clearTimeout(syncTimer);
    syncTimer = null;
  }
  pendingCloud = null;
  setSnapshot({ user: null, status: "guest", lastSyncedAt: null, conflict: null });
}

/* --------------------------------------------------------------------------
   Watcher: detect changes made by non-App modules + reconnect sync
   -------------------------------------------------------------------------- */

let watcherStarted = false;

export function startSyncWatcher() {
  if (watcherStarted) return;
  watcherStarted = true;

  window.setInterval(() => {
    if (!snapshot.user || !isSupabaseConfigured || snapshot.status === "conflict") return;
    const fp = fingerprint();
    if (fp !== lastFingerprint) {
      lastFingerprint = fp;
      scheduleSync();
    }
  }, 4000);

  window.addEventListener("online", () => {
    if (snapshot.user && isSupabaseConfigured && snapshot.status !== "conflict") {
      lastFingerprint = "";
      scheduleSync();
    }
  });

  window.addEventListener("offline", () => {
    if (snapshot.user && snapshot.status !== "conflict") setSnapshot({ status: "offline" });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && snapshot.user && isSupabaseConfigured && snapshot.status !== "conflict") {
      const fp = fingerprint();
      if (fp !== lastFingerprint) {
        lastFingerprint = fp;
        scheduleSync();
      }
    }
  });
}

/* Development-only hook to exercise the conflict dialog without a live project
   (stripped from production builds: import.meta.env.DEV is false there). */
if (import.meta.env.DEV && typeof window !== "undefined") {
  (window as unknown as { __zerosumSync?: unknown }).__zerosumSync = {
    simulateConflict(cloud: ProgressData) {
      setSnapshot({ user: { id: "dev-user", email: "dev@example.com" } as User });
      enterConflict(readAllKeys(), cloud);
    },
    readAllKeys,
  };
}
