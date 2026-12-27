import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/* ==========================================================================
   ZeroSum — Supabase connection (auth + cloud sync).
   Reads VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY (Vite) or the
   NEXT_PUBLIC_* aliases from environment variables, with hardcoded
   fallbacks so the app still boots as a guest when unconfigured.
   ========================================================================== */

const env = import.meta.env as Record<string, string | undefined>;

const SUPABASE_URL =
  env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";

const SUPABASE_ANON_KEY =
  env.VITE_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

/** True only when real credentials are provided (otherwise guest mode). */
export const isSupabaseConfigured =
  SUPABASE_URL !== "https://placeholder.supabase.co" && SUPABASE_ANON_KEY !== "placeholder-anon-key";

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
