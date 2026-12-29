import { useEffect, useState } from "react";
import { Globe, KeyRound, Loader2, LogIn, Mail, MailCheck, UserPlus, X } from "lucide-react";
import Drawer from "@/components/common/Drawer";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { cn } from "@/utils/cn";

/* ==========================================================================
   AuthModal — sign in / sign up / forgot password (+ resend confirmation) and
   PasswordRecoveryModal (set a new password after the recovery link).
   Browser validation tooltips are disabled (noValidate); every message is
   Arabic. Guests can always close and keep learning locally.
   ========================================================================== */

type Mode = "signin" | "signup" | "reset";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MIN_PASSWORD_LENGTH = 6;
const NOT_CONFIGURED_AR = "المزامنة السحابية غير مهيأة بعد — تقدر تكمل كزائر محليًا.";

const redirectUrl = () => `${window.location.origin}${window.location.pathname}`;

/** Common Supabase auth errors → clear Arabic. */
export function translateAuthError(error: unknown): string {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const seconds = message.match(/after (\d+) seconds?/i)?.[1];
  if (/email not confirmed/i.test(message)) return "البريد الإلكتروني لم يتم تأكيده بعد — افتح رسالة التأكيد في بريدك، أو اطلب إعادة إرسالها.";
  if (/invalid login credentials/i.test(message)) return "الإيميل أو كلمة المرور غير صحيحة.";
  if (/user already registered|already been registered|already exists/i.test(message)) return "الإيميل ده مسجّل بالفعل — سجّل دخول، أو استخدم «نسيت كلمة المرور؟».";
  if (/rate limit|too many requests|for security purposes|only request this/i.test(message))
    return seconds ? `طلبات كتير في وقت قصير — حاول تاني بعد ${seconds} ثانية.` : "طلبات كتير في وقت قصير — استنى شوية وحاول تاني.";
  if (/password should be at least|weak password|password is too short/i.test(message)) return `كلمة المرور قصيرة أو ضعيفة — ${MIN_PASSWORD_LENGTH} أحرف على الأقل.`;
  if (/different from the old password/i.test(message)) return "كلمة المرور الجديدة لازم تختلف عن القديمة.";
  if (/invalid format|unable to validate email|invalid email/i.test(message)) return "صيغة الإيميل غير صحيحة.";
  if (/signups? (not allowed|is disabled|disabled)/i.test(message)) return "إنشاء الحسابات متوقف حاليًا.";
  if (/session missing|expired|invalid.*token|otp|link is invalid/i.test(message)) return "رابط الاستعادة منتهي أو غير صالح — اطلب رابطًا جديدًا من «نسيت كلمة المرور؟».";
  if (/failed to fetch|network|fetch failed|load failed/i.test(message)) return "تعذّر الاتصال بالخادم — تأكد من الإنترنت وحاول تاني.";
  return "حدث خطأ غير متوقع — حاول مرة أخرى.";
}

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-[11px] font-semibold text-[var(--emg-danger-text)]">
      {text}
    </p>
  );
}

function Banner({ kind, children }: { kind: "error" | "success"; children: React.ReactNode }) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl border p-2.5 text-[11px] leading-relaxed",
        kind === "error"
          ? "border-[var(--emg-danger)] bg-[#FDECEC] text-[#B42E2A]"
          : "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-success)]",
      )}
    >
      {children}
    </div>
  );
}

export default function AuthModal({
  open,
  onClose,
  onAuthenticated,
}: {
  open: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}) {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resendEmail, setResendEmail] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setFieldErrors({});
    setError(null);
    setNotice(null);
  };

  const validate = (): boolean => {
    const next: { email?: string; password?: string } = {};
    const trimmed = email.trim();
    if (!trimmed) next.email = "اكتب الإيميل.";
    else if (!EMAIL_RE.test(trimmed)) next.email = "صيغة الإيميل غير صحيحة (مثال: name@example.com).";
    if (mode !== "reset") {
      if (!password) next.password = "اكتب كلمة المرور.";
      else if (mode === "signup" && password.length < MIN_PASSWORD_LENGTH) next.password = `كلمة المرور لازم تكون ${MIN_PASSWORD_LENGTH} أحرف على الأقل.`;
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!validate()) return;
    if (!isSupabaseConfigured) {
      setError(NOT_CONFIGURED_AR);
      return;
    }
    const trimmed = email.trim();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error: signUpError } = await supabase.auth.signUp({ email: trimmed, password, options: { emailRedirectTo: redirectUrl() } });
        if (signUpError) throw signUpError;
        setNotice("تم إنشاء الحساب! افتح إيميل التأكيد اللي وصلك ثم سجّل دخول. ملقتهوش؟ اطلب إعادة الإرسال.");
        setResendEmail(trimmed);
        setMode("signin");
      } else if (mode === "reset") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(trimmed, { redirectTo: redirectUrl() });
        if (resetError) throw resetError;
        setNotice("لو الإيميل مسجّل عندنا، هيوصلك رابط لتعيين كلمة مرور جديدة خلال دقائق. افتحه من نفس المتصفح.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: trimmed, password });
        if (signInError) throw signInError;
        onAuthenticated();
        onClose();
      }
    } catch (err) {
      const translated = translateAuthError(err);
      setError(translated);
      if (/email not confirmed/i.test(err instanceof Error ? err.message : "")) setResendEmail(trimmed);
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    if (!resendEmail || cooldown > 0) return;
    setError(null);
    if (!isSupabaseConfigured) {
      setError(NOT_CONFIGURED_AR);
      return;
    }
    setBusy(true);
    const { error: resendError } = await supabase.auth.resend({ type: "signup", email: resendEmail, options: { emailRedirectTo: redirectUrl() } });
    setBusy(false);
    if (resendError) {
      setError(translateAuthError(resendError));
      return;
    }
    setCooldown(60);
    setNotice(`اتبعت إيميل تأكيد جديد إلى ${resendEmail}. راجع البريد الوارد والسبام.`);
  };

  const google = async () => {
    setError(null);
    if (!isSupabaseConfigured) {
      setError(NOT_CONFIGURED_AR);
      return;
    }
    setBusy(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirectUrl() } });
    if (oauthError) {
      setError(translateAuthError(oauthError));
      setBusy(false);
    }
  };

  const title = mode === "signin" ? "تسجيل الدخول" : mode === "signup" ? "إنشاء حساب" : "استعادة كلمة المرور";
  const subtitle =
    mode === "reset"
      ? "اكتب إيميل حسابك وهنبعتلك رابط لتعيين كلمة مرور جديدة."
      : "زامن تقدمك بين أجهزتك — أو كمّل كزائر محليًا من غير حساب.";

  return (
    <Drawer
      open={open}
      onClose={() => {
        switchMode("signin");
        onClose();
      }}
      title={title}
      subtitle={subtitle}
    >
      <form noValidate onSubmit={submit} className="space-y-3" data-testid="auth-form" data-mode={mode}>
        <div>
          <label htmlFor="auth-email" className="emg-label">
            الإيميل
          </label>
          <div className="relative mt-1">
            <Mail size={15} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]" />
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@example.com"
              dir="ltr"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "auth-email-error" : undefined}
              className="emg-input w-full text-start"
              style={{ paddingInlineStart: "2.5rem" }}
            />
          </div>
          <FieldError id="auth-email-error" text={fieldErrors.email} />
        </div>

        {mode !== "reset" ? (
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="auth-password" className="emg-label">
                كلمة المرور
              </label>
              {mode === "signin" ? (
                <button type="button" onClick={() => switchMode("reset")} className="text-[11px] font-bold text-[var(--emg-brand)] underline-offset-4 hover:underline">
                  نسيت كلمة المرور؟
                </button>
              ) : null}
            </div>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              dir="ltr"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={[fieldErrors.password ? "auth-password-error" : "", mode === "signup" ? "auth-password-hint" : ""].filter(Boolean).join(" ") || undefined}
              className="emg-input mt-1 w-full text-start"
            />
            {mode === "signup" ? (
              <p id="auth-password-hint" className="mt-1 text-[11px] text-[var(--emg-muted)]">
                {MIN_PASSWORD_LENGTH} أحرف على الأقل — والأفضل 8 أو أكثر تجمع بين حروف وأرقام.
              </p>
            ) : null}
            <FieldError id="auth-password-error" text={fieldErrors.password} />
          </div>
        ) : null}

        {error ? <Banner kind="error">{error}</Banner> : null}
        {notice ? <Banner kind="success">{notice}</Banner> : null}

        {resendEmail && mode !== "reset" ? (
          <button type="button" onClick={resend} disabled={busy || cooldown > 0} data-testid="auth-resend" className="emg-btn emg-btn-secondary w-full">
            <MailCheck size={16} aria-hidden="true" />
            {cooldown > 0 ? `إعادة إرسال إيميل التأكيد (بعد ${cooldown} ث)` : "إعادة إرسال إيميل التأكيد"}
          </button>
        ) : null}

        <button type="submit" disabled={busy} className={cn("emg-btn emg-btn-primary w-full", busy && "opacity-70")}>
          {busy ? (
            <Loader2 size={16} aria-hidden="true" className="animate-spin" />
          ) : mode === "signin" ? (
            <LogIn size={16} aria-hidden="true" />
          ) : mode === "signup" ? (
            <UserPlus size={16} aria-hidden="true" />
          ) : (
            <KeyRound size={16} aria-hidden="true" />
          )}
          {mode === "signin" ? "تسجيل الدخول" : mode === "signup" ? "إنشاء الحساب" : "إرسال رابط الاستعادة"}
        </button>

        {mode !== "reset" ? (
          <>
            <div className="flex items-center gap-2 text-[10px] text-[var(--emg-muted)]">
              <span className="h-px flex-1 bg-[var(--emg-border)]" aria-hidden="true" />
              أو
              <span className="h-px flex-1 bg-[var(--emg-border)]" aria-hidden="true" />
            </div>
            <button type="button" onClick={google} disabled={busy} className="emg-btn emg-btn-secondary w-full">
              <Globe size={16} aria-hidden="true" />
              سجل بجوجل
            </button>
          </>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => switchMode(mode === "signin" ? "signup" : "signin")}
            className="text-[11px] font-bold text-[var(--emg-brand)] underline-offset-4 hover:underline"
          >
            {mode === "signin" ? "معندكش حساب؟ أنشئ حساب" : "عندك حساب؟ سجّل دخول"}
          </button>
          <button
            type="button"
            onClick={() => {
              switchMode("signin");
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

/** Shown after the learner opens the password-recovery link (PASSWORD_RECOVERY event). */
export function PasswordRecoveryModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirm?: string }>({});
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const next: { password?: string; confirm?: string } = {};
    if (password.length < MIN_PASSWORD_LENGTH) next.password = `كلمة المرور لازم تكون ${MIN_PASSWORD_LENGTH} أحرف على الأقل.`;
    if (confirm !== password) next.confirm = "التأكيد غير مطابق لكلمة المرور الجديدة.";
    setFieldErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError(translateAuthError(updateError));
      return;
    }
    setDone(true);
  };

  return (
    <Drawer open={open} onClose={onClose} title="تعيين كلمة مرور جديدة" subtitle="اختار كلمة مرور جديدة لحسابك.">
      {done ? (
        <div className="space-y-3">
          <Banner kind="success">تم تغيير كلمة المرور بنجاح ✓ — أنت مسجّل دخول دلوقتي.</Banner>
          <button type="button" className="emg-btn emg-btn-primary w-full" onClick={onClose}>
            تمام
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="space-y-3" data-testid="recovery-form">
          <div>
            <label htmlFor="recovery-password" className="emg-label">كلمة المرور الجديدة</label>
            <input id="recovery-password" type="password" autoComplete="new-password" dir="ltr" value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={Boolean(fieldErrors.password)} className="emg-input mt-1 w-full text-start" />
            <p className="mt-1 text-[11px] text-[var(--emg-muted)]">{MIN_PASSWORD_LENGTH} أحرف على الأقل — والأفضل 8 أو أكثر تجمع بين حروف وأرقام.</p>
            <FieldError id="recovery-password-error" text={fieldErrors.password} />
          </div>
          <div>
            <label htmlFor="recovery-confirm" className="emg-label">تأكيد كلمة المرور</label>
            <input id="recovery-confirm" type="password" autoComplete="new-password" dir="ltr" value={confirm} onChange={(event) => setConfirm(event.target.value)} aria-invalid={Boolean(fieldErrors.confirm)} className="emg-input mt-1 w-full text-start" />
            <FieldError id="recovery-confirm-error" text={fieldErrors.confirm} />
          </div>
          {error ? <Banner kind="error">{error}</Banner> : null}
          <button type="submit" disabled={busy} className="emg-btn emg-btn-primary w-full">
            {busy ? <Loader2 size={16} aria-hidden="true" className="animate-spin" /> : <KeyRound size={16} aria-hidden="true" />}
            حفظ كلمة المرور الجديدة
          </button>
        </form>
      )}
    </Drawer>
  );
}
