import { useState } from "react";
import { Globe, Loader2, LogIn, Mail, UserPlus, X } from "lucide-react";
import Drawer from "@/components/common/Drawer";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { cn } from "@/utils/cn";

/* ==========================================================================
   AuthModal — email/password sign-in & sign-up + Google OAuth.
   Guests can close it and keep using the app locally (no forced login).
   ========================================================================== */

export default function AuthModal({
  open,
  onClose,
  onAuthenticated,
}: {
  open: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const reset = () => {
    setError(null);
    setNotice(null);
    setBusy(false);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!isSupabaseConfigured) {
      setError("المزامنة السحابية غير مهيأة بعد — تقدر تكمل كزائر محليًا.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;
        setNotice("تم إنشاء الحساب! لو وصلك إيميل تأكيد، أكّده وبعدين سجّل دخول.");
        setMode("signin");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        onAuthenticated();
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ، حاول مرة أخرى.");
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setError(null);
    if (!isSupabaseConfigured) {
      setError("المزامنة السحابية غير مهيأة بعد — تقدر تكمل كزائر محليًا.");
      return;
    }
    setBusy(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin },
    });
    if (oauthError) {
      setError(oauthError.message);
      setBusy(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      title={mode === "signin" ? "تسجيل الدخول" : "إنشاء حساب"}
      subtitle="زامن تقدمك بين أجهزتك — أو كمّل كزائر محليًا من غير حساب."
    >
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label htmlFor="auth-email" className="emg-label">
            الإيميل
          </label>
          <div className="relative mt-1">
            <Mail size={15} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]" />
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              dir="ltr"
              className="emg-input w-full text-start"
              style={{ paddingInlineStart: "2.5rem" }}
            />
          </div>
        </div>

        <div>
          <label htmlFor="auth-password" className="emg-label">
            كلمة المرور
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            dir="ltr"
            className="emg-input mt-1 w-full text-start"
          />
        </div>

        {error ? (
          <p role="alert" className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-2.5 text-[11px] leading-relaxed text-[#B42E2A]">
            {error}
          </p>
        ) : null}
        {notice ? (
          <p className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-2.5 text-[11px] leading-relaxed text-[var(--emg-success)]">
            {notice}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className={cn("emg-btn emg-btn-primary w-full", busy && "opacity-70")}
        >
          {busy ? <Loader2 size={16} aria-hidden="true" className="animate-spin" /> : mode === "signin" ? <LogIn size={16} aria-hidden="true" /> : <UserPlus size={16} aria-hidden="true" />}
          {mode === "signin" ? "تسجيل الدخول" : "إنشاء الحساب"}
        </button>

        <div className="flex items-center gap-2 text-[10px] text-[var(--emg-muted)]">
          <span className="h-px flex-1 bg-[var(--emg-border)]" aria-hidden="true" />
          أو
          <span className="h-px flex-1 bg-[var(--emg-border)]" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={google}
          disabled={busy}
          className="emg-btn emg-btn-secondary w-full"
        >
          <Globe size={16} aria-hidden="true" />
          سجل بجوجل
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              reset();
            }}
            className="text-[11px] font-bold text-[var(--emg-brand)] underline-offset-4 hover:underline"
          >
            {mode === "signin" ? "معندكش حساب؟ أنشئ حساب" : "عندك حساب؟ سجّل دخول"}
          </button>
          <button
            type="button"
            onClick={() => {
              reset();
              onClose();
            }}
            className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--emg-muted)] hover:text-[var(--emg-ink)]"
          >
            <X size={13} aria-hidden="true" />
            كمّل كزائر
          </button>
        </div>
      </form>
    </Drawer>
  );
}
