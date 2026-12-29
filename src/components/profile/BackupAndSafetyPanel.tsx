import { useRef, useState, type ChangeEvent } from "react";
import {
  AlertTriangle,
  Check,
  Download,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import {
  clearAllEmgLocalData,
  downloadBackupFile,
  parseAndValidateBackup,
  restoreBackupPayload,
  type BackupSummary,
  type EmgBackupPayloadV1,
} from "@/services/backupService";
import { formatDateTimeAR } from "@/utils/money";
import { getFeedback } from "@/data/egyptianFeedback";
import type { AppStateV1 } from "@/types/domain";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   BackupAndSafetyPanel — Phase 8 Versioned JSON Backup & Safe 2-Step Reset
   - Exports/restores all 3 keys:
     emg_academy_v1, emg_interview_checked_v1, emg_workplace_checklists_v1
   - Import validates FIRST and shows preview + explicit confirm/cancel.
   - 2-step reset requires exact Arabic word "امسح".
   ========================================================================== */

const RESET_CONFIRM_WORD = "امسح";

interface PendingRestore {
  filename: string;
  payload: EmgBackupPayloadV1;
  summary: BackupSummary;
}

export default function BackupAndSafetyPanel({
  api,
  onStateRestored,
  onResetComplete,
}: {
  api: AppApi;
  onStateRestored?: (nextState: AppStateV1) => void;
  onResetComplete?: () => void;
}) {
  const { state, showToast } = api;
  const fileRef = useRef<HTMLInputElement>(null);
  const [exportedFile, setExportedFile] = useState<string | null>(null);
  const [importError, setImportError] = useState("");
  const [pending, setPending] = useState<PendingRestore | null>(null);
  const [resetExpanded, setResetExpanded] = useState(false);
  const [resetInput, setResetInput] = useState("");

  const handleExport = () => {
    const result = downloadBackupFile(state);
    if (result.ok) {
      setExportedFile(result.filename);
      showToast(getFeedback("backupSaved", state.explanationTone, api.isEn), "success");
      window.setTimeout(() => setExportedFile(null), 3000);
    } else {
      showToast("تعذّر تنزيل النسخة الاحتياطية من المتصفح.", "error");
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setImportError("");
    setPending(null);

    if (!file.name.toLowerCase().endsWith(".json")) {
      setImportError("اختر ملف نسخة احتياطية بصيغة .json فقط.");
      return;
    }

    try {
      const rawText = await file.text();
      const validated = parseAndValidateBackup(rawText);
      if (!validated.ok) {
        setImportError(validated.errorAr);
        return;
      }
      setPending({
        filename: file.name,
        payload: validated.payload,
        summary: validated.summary,
      });
    } catch {
      setImportError("تعذّرت قراءة الملف المختار. لم تتغير بياناتك الحالية.");
    }
  };

  const confirmRestore = () => {
    if (!pending) return;
    const restored = restoreBackupPayload(pending.payload);
    if (onStateRestored) {
      onStateRestored(restored.normalizedState);
    } else {
      api.patchState(restored.normalizedState);
    }
    setPending(null);
    setImportError("");
    showToast(
      restored.ok
        ? "تمت استعادة النسخة الاحتياطية بنجاح"
        : "تمت استعادة البيانات في الذاكرة لكن تعذّر الحفظ الكامل في المتصفح",
      restored.ok ? "success" : "info",
    );
  };

  const canConfirmReset = resetInput.trim() === RESET_CONFIRM_WORD;

  const confirmReset = () => {
    if (!canConfirmReset) return;
    clearAllEmgLocalData();
    setResetExpanded(false);
    setResetInput("");
    setPending(null);
    setImportError("");
    if (onResetComplete) {
      onResetComplete();
    } else {
      window.location.reload();
    }
  };

  return (
    <section className="emg-card emg-card-pad space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="emg-section-title">
            <ShieldCheck size={17} aria-hidden="true" />
            النسخ الاحتياطي والبيانات
          </h2>
          <p className="mt-1 max-w-[46ch] text-xs leading-relaxed text-slate-600 sm:text-[13px]">
            احفظ نسخة احتياطية JSON من كل تقدّمك واسترجعها وقت ما تحب — بياناتك محفوظة على جهازك فقط.
          </p>
        </div>
        <span className="num-tabular emg-badge emg-badge-gold shrink-0" dir="ltr">
          v1 JSON
        </span>
      </div>

      {/* Bundled keys info */}
      <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-[11px] leading-relaxed text-[var(--emg-muted)]">
        <p className="font-bold text-[var(--emg-ink)]">
          تشمل النسخة الاحتياطية جميع مفاتيح التقدّم، ومعها نتائج الإنترفيو وملاحظات أول 30 يوم وتفضيل المظهر:
        </p>
        <ul className="mt-1 flex flex-wrap gap-1.5" dir="ltr">
          <li className="rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--emg-ink)]">
            emg_academy_v1
          </li>
          <li className="rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--emg-ink)]">
            emg_interview_checked_v1
          </li>
          <li className="rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--emg-ink)]">
            emg_workplace_checklists_v1
          </li>
          <li className="rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--emg-ink)]">
            emg_career_checklist_v1
          </li>
          <li className="rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--emg-ink)]">emg_question_variants_v1</li>
          <li className="rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--emg-ink)]">emg_skipped_unlocks_v1</li>
          <li className="rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--emg-ink)]">emg_mistakes_log_v1</li>
                  <li className="rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--emg-ink)]">
            emg_interview_attempts_v1
          </li>
          <li className="rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--emg-ink)]">
            emg_first30_notes_v1
          </li>
          <li className="rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--emg-ink)]">
            zerosum_theme_v1
          </li>
        </ul>
      </div>

      {/* Export / Import buttons */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={handleExport}
          className="relative z-10 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-4 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
        >
          {exportedFile ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <Download size={16} aria-hidden="true" />
          )}
          {exportedFile ? "تم التنزيل ✓" : "تصدير نسخة احتياطية JSON"}
        </button>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="emg-btn emg-btn-secondary min-h-11"
        >
          <Upload size={16} aria-hidden="true" />
          استيراد نسخة احتياطية JSON
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        onChange={handleFileChange}
        className="hidden"
        aria-label="اختيار ملف نسخة احتياطية JSON"
      />

      {exportedFile ? (
        <p className="rounded-lg border border-[#c7e6d5] bg-[var(--emg-success-bg)] px-3 py-2 text-[11px] font-semibold text-[var(--emg-success)]">
          تم حفظ الملف: <code dir="ltr">{exportedFile}</code>
        </p>
      ) : null}

      {importError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3 text-xs font-semibold text-[#B42E2A]"
        >
          <AlertTriangle size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
          <p className="leading-relaxed">{importError}</p>
        </div>
      ) : null}

      {/* Import Preview + Explicit Confirm/Cancel */}
      {pending ? (
        <div className="rounded-xl border border-[#047857] bg-[var(--emg-surface-alt)] p-3.5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[var(--emg-ink)]">
                معاينة النسخة قبل الاستعادة
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--emg-muted)]">
                الملف: <code dir="ltr">{pending.filename}</code> · صُدّرت:{" "}
                <span className="num-tabular" dir="ltr">
                  {formatDateTimeAR(pending.payload.exportedAtIso)}
                </span>
              </p>
            </div>
            <span className="num-tabular emg-badge" dir="ltr">
              v{pending.payload.schemaVersion}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
              <p className="text-[10px] text-[var(--emg-muted)]">الدروس المكتملة</p>
              <p className="num-tabular text-sm font-bold text-[var(--emg-ink)]" dir="ltr">
                {pending.summary.completedLessons}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
              <p className="text-[10px] text-[var(--emg-muted)]">المهارات المتقنة</p>
              <p className="num-tabular text-sm font-bold text-[var(--emg-ink)]" dir="ltr">
                {pending.summary.masteredSkills}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
              <p className="text-[10px] text-[var(--emg-muted)]">قيود محاكي EMG</p>
              <p className="num-tabular text-sm font-bold text-[var(--emg-ink)]" dir="ltr">
                {pending.summary.simulatorPostedCount}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
              <p className="text-[10px] text-[var(--emg-muted)]">أسئلة الإنترفيو</p>
              <p className="num-tabular text-sm font-bold text-[var(--emg-ink)]" dir="ltr">
                {pending.summary.interviewCheckedCount}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
              <p className="text-[10px] text-[var(--emg-muted)]">بنود القوالب</p>
              <p className="num-tabular text-sm font-bold text-[var(--emg-ink)]" dir="ltr">
                {pending.summary.checklistTicksCount}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
              <p className="text-[10px] text-[var(--emg-muted)]">خطة أول 90 يوم</p>
              <p className="num-tabular text-sm font-bold text-[var(--emg-ink)]" dir="ltr">
                {pending.summary.careerChecklistTicksCount}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
              <p className="text-[10px] text-[var(--emg-muted)]">محاولات محاكي الإنترفيو</p>
              <p className="num-tabular text-sm font-bold text-[var(--emg-ink)]" dir="ltr">
                {pending.summary.interviewAttemptsCount}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2">
              <p className="text-[10px] text-[var(--emg-muted)]">ملاحظات أول 30 يوم</p>
              <p className="text-sm font-bold text-[var(--emg-ink)]">
                {pending.summary.first30NotesChars > 0 ? "موجودة" : "لا يوجد"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={confirmRestore}
              className="relative z-10 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#047857] bg-[#047857] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
            >
              <Check size={14} aria-hidden="true" />
              استعادة هذه النسخة (يستبدل البيانات الحالية)
            </button>
            <button
              type="button"
              onClick={() => setPending(null)}
              className="emg-btn emg-btn-secondary min-h-10 px-3.5 text-xs"
            >
              إلغاء
            </button>
          </div>
        </div>
      ) : null}

      {/* Safe 2-Step Reset */}
      <div className="border-t border-[var(--emg-border)] pt-3">
        {!resetExpanded ? (
          <button
            type="button"
            onClick={() => setResetExpanded(true)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] px-3.5 text-xs font-bold text-[#B42E2A] transition-colors hover:bg-[#FAD6D6]"
          >
            <RotateCcw size={14} aria-hidden="true" />
            مسح كل التقدّم والبدء من الصفر
          </button>
        ) : (
          <div className="space-y-2.5 rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3.5">
            <div className="flex items-start gap-2 text-[#B42E2A]">
              <AlertTriangle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
              <div className="text-xs leading-relaxed">
                <p className="font-bold">تحذير نهائي قبل المسح</p>
                <p className="mt-0.5">
                  سيتم مسح جميع الدروس، والقيود، ومحاكي EMG، وأسئلة الإنترفيو المراجَعة،
                  وقوائم تحقق النماذج من هذا المتصفح. نزّل نسخة احتياطية أولًا إن كنت
                  ترغب في الاحتفاظ بتقدّمك.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="emg-reset-confirm-input"
                className="block text-[11px] font-bold text-[#B42E2A]"
              >
                اكتب كلمة <span className="underline">{RESET_CONFIRM_WORD}</span> بالضبط لتفعيل زر المسح:
              </label>
              <input
                id="emg-reset-confirm-input"
                type="text"
                value={resetInput}
                onChange={(event) => setResetInput(event.target.value)}
                placeholder={RESET_CONFIRM_WORD}
                className="emg-input mt-1.5 max-w-xs border-[var(--emg-danger)] bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!canConfirmReset}
                onClick={confirmReset}
                className="relative z-10 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#B42E2A] bg-[#B42E2A] px-3.5 text-xs font-bold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Trash2 size={14} aria-hidden="true" />
                تأكيد المسح النهائي
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetExpanded(false);
                  setResetInput("");
                }}
                className="emg-btn emg-btn-secondary min-h-10 px-3.5 text-xs"
              >
                إلغاء
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
