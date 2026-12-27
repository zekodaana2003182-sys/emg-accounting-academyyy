import { Component, StrictMode, type ErrorInfo, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

const EMG_STORAGE_KEYS = [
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

interface RootErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class RootErrorBoundary extends Component<
  { children: ReactNode },
  RootErrorBoundaryState
> {
  state: RootErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): RootErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "حدث خطأ غير متوقع أثناء تشغيل التطبيق.",
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error details are rendered in the fallback card for transparent recovery.
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleClearAndReset = () => {
    try {
      for (const key of EMG_STORAGE_KEYS) {
        window.localStorage.removeItem(key);
      }
    } catch {
      // Ignore storage access errors in restricted browsing contexts.
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4 text-[#0F2A26]"
      >
        <div className="w-full max-w-lg rounded-2xl border border-[#EAE8E1] bg-white p-6 shadow-sm">
          <h1 className="text-lg font-bold text-[#1E242B]">
            حدث خطأ غير متوقع في تشغيل الأكاديمية
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#5B6470]">
            يمكنك إعادة تحميل الصفحة أو مسح بيانات المتصفح المحفوظة والبدء من الصفر إذا استمرت المشكلة.
          </p>
          <p
            dir="ltr"
            className="mt-3 rounded-xl border border-[#EBCBC9] bg-[#FDF3F2] p-3 font-mono text-xs text-[#B42E2A]"
          >
            {this.state.message}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={this.handleReload}
              className="relative z-10 rounded-xl bg-[#047857] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              إعادة تحميل
            </button>
            <button
              type="button"
              onClick={this.handleClearAndReset}
              className="rounded-xl border border-[#D8B4B2] bg-white px-4 py-2.5 text-sm font-semibold text-[#B42E2A] transition hover:bg-[#FDF3F2]"
            >
              مسح بيانات المتصفح والبدء من الصفر
            </button>
          </div>
        </div>
      </div>
    );
  }
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>,
);
