import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/utils/cn";

/* ==========================================================================
   Destructive-action confirmation modal (never stacked on top of a drawer).
   Escape closes, focus moves in, body scroll lock is cleaned up.
   ========================================================================== */

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  requireText?: string;
  requireTextHint?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "تأكيد",
  cancelLabel = "إلغاء",
  tone = "danger",
  requireText,
  requireTextHint,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const [typed, setTyped] = useState("");
  const typedRef = useRef(typed);
  const onConfirmRef = useRef(onConfirm);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    typedRef.current = typed;
  }, [typed]);

  useEffect(() => {
    onConfirmRef.current = onConfirm;
    onCloseRef.current = onClose;
  }, [onConfirm, onClose]);

  useEffect(() => {
    if (!open) return;
    setTyped("");
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      if (requireText) inputRef.current?.focus();
      else cancelRef.current?.focus();
    }, 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
      }
      if (event.key === "Enter" && requireText && document.activeElement === inputRef.current) {
        event.preventDefault();
        if (typedRef.current === requireText) onConfirmRef.current();
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
    // typed is intentionally not a dependency; Enter handler reads latest render closure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, requireText]);

  if (!open) return null;

  const blocked = requireText ? typed !== requireText : false;
  const Icon = tone === "danger" ? AlertTriangle : Info;

  return createPortal(
    <div className="modal-scrim" onClick={onClose}>
      <div
        className="modal-panel"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3 p-4 pb-2">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={
              tone === "danger"
                ? { background: "#FDECEC", color: "var(--emg-danger-text)" }
                : { background: "var(--emg-surface-alt)", color: "var(--emg-brand)" }
            }
            aria-hidden="true"
          >
            <Icon size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-base font-bold text-[var(--emg-ink)]">
              {title}
            </h2>
            <div className="mt-1 text-sm leading-relaxed text-[var(--emg-muted)]">{message}</div>
          </div>
          <button type="button" className="emg-icon-btn" onClick={onClose} aria-label="إغلاق">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {requireText ? (
          <div className="px-4 pb-3">
            {requireTextHint ? (
              <p className="mb-2 text-xs text-[var(--emg-muted)]">{requireTextHint}</p>
            ) : null}
            <input
              ref={inputRef}
              className="emg-input num-tabular"
              dir="ltr"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              placeholder={requireText}
              aria-label={requireTextHint ?? `اكتب ${requireText}`}
              autoComplete="off"
            />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--emg-border)] p-4 pt-3">
          <button ref={cancelRef} type="button" className="emg-btn emg-btn-secondary" onClick={onClose}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={cn("emg-btn", tone === "danger" ? "emg-btn-danger" : "emg-btn-primary")}
            onClick={onConfirm}
            disabled={blocked}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
