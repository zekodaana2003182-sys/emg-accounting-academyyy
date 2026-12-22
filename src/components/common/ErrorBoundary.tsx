import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, Download, RotateCcw } from "lucide-react";
import { safeExportSnapshot } from "@/services/dataRepository";
import { downloadJson } from "@/utils/helpers";
import { todayISODate } from "@/utils/money";

/* ==========================================================================
   Error boundary — wraps the root App and each tab body.
   Friendly Arabic fallback with Retry + Safe JSON Export (memory/localStorage).
   ========================================================================== */

interface ErrorBoundaryProps {
  children: ReactNode;
  scope?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Deliberately no console noise; the safe export button captures diagnostics.
  }

  private handleRetry = () => {
    this.setState({ hasError: false, message: "" });
  };

  private handleExport = () => {
    downloadJson(safeExportSnapshot(), `emg-academy-error-${todayISODate()}.json`);
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="emg-card emg-card-pad my-4">
        <div className="flex items-start gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ background: "var(--emg-warning-bg)", color: "var(--emg-warning)" }}
            aria-hidden="true"
          >
            <AlertTriangle size={20} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[var(--emg-ink)]">
              حصلت مشكلة غير متوقعة في {this.props.scope ?? "الجزء ده"}
            </h2>
            <p className="mt-1 text-sm text-[var(--emg-muted)]">
              بياناتك محفوظة في المتصفح وما اتمسحتش. جرّب تعيد تحميل الجزء ده، أو صدّر نسخة تشخيصية آمنة.
            </p>
            {this.state.message ? (
              <p className="mt-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2 font-mono text-[11px] text-[var(--emg-danger-text)]" dir="ltr">
                {this.state.message}
              </p>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="emg-btn emg-btn-primary" onClick={this.handleRetry}>
                <RotateCcw size={16} aria-hidden="true" />
                إعادة المحاولة
              </button>
              <button type="button" className="emg-btn emg-btn-secondary" onClick={this.handleExport}>
                <Download size={16} aria-hidden="true" />
                تصدير نسخة تشخيصية (JSON)
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
