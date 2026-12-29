import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, LockOpen, X } from "lucide-react";
import { getFeedback, SKIP_FAILURE_TITLE } from "@/data/egyptianFeedback";
import { MISCONCEPTION_BY_ID } from "@/data/misconceptions";
import { toneText } from "@/data/onboardingContent";
import { parseJournalAnswerLines, parseSignedAmountText } from "@/utils/journalAnswerParse";
import { checkJournalAnswer, checkMcqAnswer, checkNumericAnswer, pickSkipChallengeQuestions, questionsCountAr, skipPassScore } from "@/utils/questionPicker";
import type { JournalAnswerLine, PickedQuestion, QuestionVariant } from "@/utils/questionBankTypes";
import { recordDaily } from "@/utils/dailyProgress";
import type { LessonDefinition, LessonOption } from "@/types/lesson";
import type { AppApi } from "@/types/ui";

interface Props {
  api: AppApi;
  target: LessonDefinition;
  previous: LessonDefinition;
  onClose: () => void;
  onPassed: (targetId: string, previousId: string, result: { score: number; total: number }) => { ok: boolean; persisted: boolean };
  onOpenTarget: (lessonId: string) => void;
  onReturnCurrent: () => void;
}

/* Unlock challenge: up to 5 questions on the previous lesson; passing = 80% of the questions asked
   (4 of 5; with fewer available questions: ceil(total × 0.8)). */

interface MissedQuestion { question: QuestionVariant; note: string }

function correctAnswer(question: QuestionVariant): string {
  if (question.type === "mcq") return question.options.find((option) => option.isCorrect)?.labelAr ?? "";
  if (question.type === "numeric") return String(question.correctValue);
  return question.correctLines.map((line) => `${line.account} | ${line.side === "debit" ? "مدين" : "دائن"} | ${line.amount}`).join(" ؛ ");
}

function ruleLine(line: string) {
  const equals = line.indexOf("=");
  if (equals < 0 || (line.match(/[0-9][0-9,.]*/g) ?? []).length < 2) return line;
  return <>{line.slice(0, equals).trim()}: <bdi dir="ltr" className="num-tabular inline-block">{line.slice(equals + 1).trim()}</bdi></>;
}

export default function SkipLessonChallengeModal({ api, target, previous, onClose, onPassed, onOpenTarget, onReturnCurrent }: Props) {
  const [questions, setQuestions] = useState<PickedQuestion[]>([]);
  const total = questions.length;
  const passScore = skipPassScore(total);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<"question" | "failed" | "passed" | "storage_error">("question");
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [inputError, setInputError] = useState("");
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<MissedQuestion[]>([]);
  const [persisted, setPersisted] = useState(true);
  const initialized = useRef(false);
  const submitting = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      setQuestions(pickSkipChallengeQuestions(previous).questions);
    }
  }, [previous]);

  useEffect(() => {
    submitting.current = false;
    setAnswer("");
    setInputError("");
  }, [index]);

  useEffect(() => {
    const before = document.body.style.overflow;
    const priorFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onClose(); return; }
      if (event.key !== "Tab" || !panelRef.current) return;
      event.stopPropagation();
      const nodes = [...panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled])')];
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", handleKey, true);
    return () => { document.body.style.overflow = before; window.removeEventListener("keydown", handleKey, true); priorFocus?.focus(); };
  }, [onClose]);

  const question = questions[index]?.question;
  const submit = (correct: boolean, option?: LessonOption) => {
    if (!question || submitting.current || status !== "question") return;
    submitting.current = true;
    const nextScore = score + (correct ? 1 : 0);
    if (!correct) {
      const misconception = option?.misconceptionId ? MISCONCEPTION_BY_ID.get(option.misconceptionId) : undefined;
      const misconceptionText = misconception ? toneText(api.state.explanationTone, misconception.whereWrong) : "";
      setMissed((current) => [...current, { question, note: option?.customNoteAr || misconceptionText || question.verificationLines.join(" ") }]);
    }
    setScore(nextScore);
    // No per-question verdict: the answers are reviewed together after the last question.
    if (index < total - 1) { setIndex(index + 1); return; }
    recordDaily("exam", 1, api.state.dailyMinutes); // a finished unlock test counts in today's activity
    if (nextScore >= passScore) {
      const saved = onPassed(target.id, previous.id, { score: nextScore, total });
      if (!saved.ok) { setStatus("storage_error"); return; }
      setPersisted(saved.persisted);
      setMessage(getFeedback("skipSuccess", api.state.explanationTone, api.isEn));
      // A perfect score opens the lesson at once; with a miss, the result screen shows what to review first.
      const missedCount = missed.length + (correct ? 0 : 1);
      if (saved.persisted && missedCount === 0) {
        // Passed → the target lesson opens at once; the previous lesson is NOT marked mastered.
        api.showToast(`نجحت ${nextScore}/${total} — اتفتح الدرس. التخطي مش بيسجّل الدرس السابق كمتقن.`, "success");
        onOpenTarget(target.id);
        return;
      }
      setStatus("passed");
      return;
    }
    setMessage(getFeedback("skipFailure", api.state.explanationTone, api.isEn));
    setStatus("failed");
  };

  /* Another attempt with a fresh draw of the previous lesson's questions. */
  const retry = () => {
    submitting.current = false;
    setQuestions(pickSkipChallengeQuestions(previous).questions);
    setIndex(0);
    setScore(0);
    setMissed([]);
    setMessage("");
    setAnswer("");
    setStatus("question");
  };

  const submitTyped = () => {
    if (!question) return;
    if (!answer.trim()) { setInputError("اكتب إجابتك الأول — الإجابة الفاضية مش هتتحسب."); return; }
    if (question.type === "numeric") {
      const value = parseSignedAmountText(answer);
      if (!Number.isFinite(value)) { setInputError("أدخل رقمًا صحيحًا (مثال: 12,996.00)."); return; }
      setInputError("");
      submit(checkNumericAnswer(question, String(value)));
      return;
    }
    if (question.type === "journal") {
      const lines = parseJournalAnswerLines(answer);
      if (lines.length === 0 || lines.includes(null)) {
        setInputError("في سطر مش مفهوم — اكتب كل سطر كده: 1040 المخزون | مدين | 9,000.00");
        return;
      }
      setInputError("");
      submit(checkJournalAnswer(question, lines.filter((line): line is JournalAnswerLine => line !== null)));
    }
  };

  return (
    <div className="emg-interactions modal-scrim emg-skip-scrim" data-testid="skip-challenge" data-source-lesson-id={previous.id} data-source-lesson-order={previous.order} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="skip-challenge-title" className="modal-panel overflow-y-auto outline-none">
        {status === "failed" ? (
          <div className="overflow-clip rounded-2xl border-2 border-[#B42E2A] bg-[#FFF5F5]">
            <div className="bg-[#B42E2A] p-4 text-white sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <AlertTriangle size={27} className="emg-alert-shake shrink-0" aria-hidden="true" />
                <button type="button" onClick={onClose} aria-label="إغلاق" className="rounded-lg p-1 text-white hover:bg-white/15"><X size={20} /></button>
              </div>
              <h2 id="skip-challenge-title" className="mt-3 text-lg font-bold leading-relaxed text-white sm:text-xl">{SKIP_FAILURE_TITLE}</h2>
              <p data-testid="skip-score" className="num-tabular mt-1 text-sm font-bold text-white/95">نتيجتك: <bdi dir="ltr">{score}/{total}</bdi></p>
            </div>
            <div className="space-y-3 p-4 text-[#0F2A26] sm:p-5" role="alert">
              <p data-testid="skip-need" className="text-sm font-bold">محتاج {passScore} من {total} عشان يتفتح الدرس — تقدر تعيد المحاولة أو تذاكر الأول</p>
              <p className="text-sm font-semibold">{message}</p>
              {missed.map((item, itemIndex) => (
                <div key={itemIndex} className="space-y-2 rounded-xl border border-[#EAD2D0] bg-white p-3">
                  <p className="text-sm font-bold">{item.question.titleAr}</p>
                  <p className="text-sm leading-relaxed"><strong>فين الغلط؟ </strong>{item.note}</p>
                  <p className="text-sm leading-relaxed"><strong>الإجابة الصحيحة: </strong>{correctAnswer(item.question)}</p>
                  <div className="border-s-4 border-[#B42E2A] ps-3 text-sm leading-relaxed">
                    <p className="font-bold">القاعدة:</p>
                    {item.question.verificationLines.map((line, lineIndex) => <p key={lineIndex} className="mt-1">{ruleLine(line)}</p>)}
                  </div>
                </div>
              ))}
              <div className="sticky bottom-0 -mx-4 flex flex-wrap gap-2 border-t border-[#EAE8E1] bg-[#FFF5F5] px-4 py-3 sm:-mx-5 sm:px-5">
                <button type="button" data-testid="skip-retry" onClick={retry} className="relative z-10 min-h-11 rounded-xl bg-[#B42E2A] px-4 text-sm font-bold text-white">أعد المحاولة</button>
                <button type="button" onClick={onReturnCurrent} className="emg-btn emg-btn-secondary">رجّعني لدرسي الحالي</button>
                <button type="button" onClick={onClose} className="emg-btn emg-btn-secondary">إغلاق</button>
              </div>
            </div>
          </div>
        ) : status === "passed" ? (
          <div className="space-y-4 p-5 sm:p-6">
            <LockOpen className="emg-badge-pop text-[#047857]" size={30} aria-hidden="true" />
            <h2 id="skip-challenge-title" className="text-xl font-bold text-[#0F2A26]">{message}</h2>
            <p data-testid="skip-score" className="num-tabular text-sm font-bold text-[#047857]">نتيجتك: <bdi dir="ltr">{score}/{total}</bdi></p>
            <p className="text-sm leading-relaxed text-[#4B6364]">{api.isEn ? "The target lesson is unlocked. The previous lesson is marked as skipped, not mastered." : "اتفتح الدرس المطلوب. الدرس السابق متسجل كتخطي بالاختبار، مش كإتقان للدرس."}</p>
            {!persisted ? <p role="alert" className="text-sm font-semibold text-[#B42E2A]">تعذّر الحفظ في المتصفح؛ الفتح متاح في الجلسة الحالية فقط.</p> : null}
            {missed.length > 0 ? (
              <div data-testid="skip-passed-missed" className="space-y-2">
                <p className="text-sm font-bold text-[#0F2A26]">الأسئلة اللي غلطت فيها (راجعها قبل الدرس):</p>
                {missed.map((item, itemIndex) => (
                  <div key={itemIndex} className="space-y-1.5 rounded-xl border border-[#EAD2D0] bg-white p-3 text-sm leading-relaxed text-[#0F2A26]">
                    <p className="font-bold">{item.question.titleAr}</p>
                    <p><strong>فين الغلط؟ </strong>{item.note}</p>
                    <p><strong>الإجابة الصحيحة: </strong>{correctAnswer(item.question)}</p>
                  </div>
                ))}
              </div>
            ) : null}
            <button type="button" onClick={() => onOpenTarget(target.id)} className="relative z-10 min-h-11 rounded-xl bg-[#047857] px-5 text-sm font-bold text-white">{api.isEn ? "Open lesson now" : "افتح الدرس الآن ←"}</button>
          </div>
        ) : status === "storage_error" ? (
          <div className="space-y-3 p-5"><h2 id="skip-challenge-title" className="font-bold text-[#B42E2A]">تعذّر فتح الدرس.</h2><button type="button" className="emg-btn emg-btn-secondary" onClick={onClose}>إغلاق</button></div>
        ) : (
          <div className="space-y-4 p-4 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div><p className="num-tabular text-xs font-bold text-[#6E4E1F]">{api.isEn ? `Unlock challenge · ${index + 1}/${total}` : `تحدّي فتح الدرس · ${index + 1}/${total}`}</p><h2 id="skip-challenge-title" className="mt-1 text-lg font-bold text-[#0F2A26]">{api.isEn ? "Prove your understanding" : "اختبر فهمك وافتح الدرس"}</h2></div>
              <button type="button" onClick={onClose} aria-label={api.isEn ? "Close" : "إغلاق"} className="emg-icon-btn"><X size={18} /></button>
            </div>
            <p data-testid="skip-intro" className="text-sm leading-relaxed text-[#4B6364]">{api.isEn ? `${total} unassisted questions from lesson ${previous.order}: ${previous.titleEn}. Pass mark: ${passScore} of ${total}.` : `${questionsCountAr(total)} من الدرس السابق، درس ${previous.order}: ${previous.titleAr}. النجاح بـ ${passScore} من ${total} بدون تلميح عشان يتفتح الدرس.`}</p>
            {question ? <div data-testid="skip-question" className="space-y-3 border-t border-[#EAE8E1] pt-4">
              <p className="font-bold text-[#0F2A26]">{question.titleAr}</p>
              <p className="num-tabular whitespace-pre-line text-sm leading-relaxed text-[#0F2A26]">{question.scenarioAr}</p>
              {question.type === "mcq" ? <div className="space-y-2">{question.options.map((option, optionIndex) => (
                <button key={option.id} type="button" onClick={() => submit(checkMcqAnswer(question, option.id), option)} className="flex min-h-11 w-full items-start gap-2 rounded-xl border border-[#EAE8E1] bg-white p-3 text-start text-sm text-[#0F2A26] transition-colors hover:border-[#047857]">
                  <span className="num-tabular shrink-0 font-bold text-[#047857]">{optionIndex + 1}.</span><span className="num-tabular min-w-0 break-words">{option.labelAr}</span>
                </button>
              ))}</div> : <div className="space-y-2">
                <label htmlFor="skip-answer" className="block text-sm font-bold">{question.type === "numeric" ? "إجابتك الرقمية" : "سطور القيد: الحساب | مدين/دائن | المبلغ"}</label>
                <p data-testid="skip-format-example" className="rounded-lg border border-dashed border-[#047857]/40 bg-[#FAF9F6] px-2.5 py-1.5 text-[11px] leading-relaxed text-[#0F2A26]">
                  {question.type === "numeric" ? <>مثال للتنسيق: <bdi dir="ltr">12,996.00</bdi> (الفواصل مقبولة)</> : <>مثال للتنسيق — سطر لكل حساب: <bdi dir="ltr">1040 المخزون | مدين | 9,000.00</bdi> (الكود مع الاسم أو بدونه، والفواصل مقبولة)</>}
                </p>
                {question.type === "numeric" ? <input id="skip-answer" dir="ltr" inputMode="decimal" value={answer} onChange={(event) => setAnswer(event.target.value)} className="emg-input num-tabular" /> : <textarea id="skip-answer" dir="ltr" value={answer} onChange={(event) => setAnswer(event.target.value)} className="emg-textarea num-tabular min-h-24" />}
                {inputError ? <p role="alert" data-testid="skip-input-error" className="text-xs font-bold text-[#B42E2A]">{inputError}</p> : null}
                <button type="button" onClick={submitTyped} className="relative z-10 emg-btn emg-btn-primary text-white">تحقق من الإجابة</button>
              </div>}
            </div> : <p>{api.isEn ? "Preparing questions..." : "بنجهّز الأسئلة..."}</p>}
            <p className="flex items-center gap-1 text-xs text-[#4B6364]"><Check size={13} aria-hidden="true" />{api.isEn ? "No hints; this does not grant lesson mastery." : "بدون تلميحات، والتحدي لا يسجّل إتقانًا للدرس السابق."}</p>
          </div>
        )}
      </div>
    </div>
  );
}