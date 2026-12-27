import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Check, RefreshCw, X } from "lucide-react";
import { logMistake } from "@/utils/mistakeLog";
import { recordDaily } from "@/utils/dailyProgress";
import { applyReviewResult, getDueReviewItems, pickReviewQuestion, REVIEW_SESSION_MAX, type DueReviewItem } from "@/utils/dailyReview";
import { checkJournalAnswer, checkMcqAnswer, checkNumericAnswer } from "@/utils/questionPicker";
import { todayISODate } from "@/utils/money";
import type { JournalAnswerLine, PickedQuestion, QuestionVariant } from "@/utils/questionBankTypes";
import type { LessonOption } from "@/types/lesson";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   DailyReviewCard — "مراجعة النهاردة (N) — 10 دقايق" + the review session.
   N = skills whose reviewDueAt <= today (hidden at 0). The session asks ONE
   question per due skill (max 10) and updates the spaced-repetition schedule.
   Used in رحلتي (top of the page) and in ملفي ← تقدّمي والمراجعة.
   ========================================================================== */

function correctAnswerText(question: QuestionVariant): string {
  if (question.type === "mcq") return question.options.find((option) => option.isCorrect)?.labelAr ?? "";
  if (question.type === "numeric") return String(question.correctValue);
  return question.correctLines.map((line) => `${line.account} | ${line.side === "debit" ? "مدين" : "دائن"} | ${line.amount}`).join(" ؛ ");
}

function parseJournalLines(text: string): (JournalAnswerLine | null)[] {
  return text.split("\n").filter((line) => line.trim()).map((line) => {
    const [account = "", rawSide = "", amount = ""] = line.split("|").map((part) => part.trim());
    const side = rawSide.toLowerCase();
    if (side !== "debit" && side !== "credit" && side !== "مدين" && side !== "دائن") return null;
    return { account, side: side === "debit" || side === "مدين" ? "debit" : "credit", amount: Number(amount.replace(/,/g, "")) };
  });
}

interface Verdict { correct: boolean; given: string }

function ReviewSession({ api, items, onClose }: { api: AppApi; items: DueReviewItem[]; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [answered, setAnswered] = useState(0);
  const [right, setRight] = useState(0);
  const [done, setDone] = useState(false);
  const picked = useRef<Record<number, PickedQuestion>>({});
  const panelRef = useRef<HTMLDivElement>(null);

  const item = items[index];
  const pickedQuestion = item ? (picked.current[index] ??= pickReviewQuestion(item.skill, item.lesson)) : null;
  const question = pickedQuestion?.question ?? null;

  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); onClose(); } };
    window.addEventListener("keydown", onKey, true);
    return () => { document.body.style.overflow = before; window.removeEventListener("keydown", onKey, true); };
  }, [onClose]);

  const grade = (correct: boolean, given: string) => {
    if (!item || !question || verdict) return;
    const nowISO = new Date().toISOString();
    const today = todayISODate();
    // Always read the latest skill record (the session updates it after every answer).
    api.patchState((previous) => {
      const current = previous.skillProgress[item.skill.skillId] ?? item.skill;
      return { skillProgress: { ...previous.skillProgress, [current.skillId]: applyReviewResult(current, correct, nowISO, today) } };
    });
    if (!correct) {
      logMistake({
        dedupKey: `review:${item.lesson.id}:${question.id}`,
        source: "review",
        category: question.type === "journal" ? "entry" : question.type === "numeric" ? "balance" : "term",
        titleAr: question.titleAr,
        wrongChoiceText: given || "—",
        correctAnswerText: correctAnswerText(question),
        explanationAr: question.verificationLines.join(" "),
        lessonId: item.lesson.id,
      });
    }
    recordDaily("reviews", 1, api.state.dailyMinutes);
    setAnswered((value) => value + 1);
    if (correct) setRight((value) => value + 1);
    setVerdict({ correct, given });
  };

  const submitTyped = () => {
    if (!question) return;
    if (question.type === "numeric") grade(checkNumericAnswer(question, answer), answer);
    else if (question.type === "journal") {
      const lines = parseJournalLines(answer);
      grade(!lines.includes(null) && checkJournalAnswer(question, lines.filter((line): line is JournalAnswerLine => line !== null)), answer);
    }
  };

  const next = () => {
    if (index >= items.length - 1) { setDone(true); return; }
    setIndex(index + 1);
    setAnswer("");
    setVerdict(null);
  };

  const wrong = answered - right;
  return (
    <div className="emg-interactions modal-scrim emg-skip-scrim" data-testid="daily-review-session" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={panelRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="daily-review-title" className="modal-panel overflow-y-auto outline-none">
        <div className="space-y-4 p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="num-tabular text-xs font-bold text-[#6E4E1F]" data-testid="daily-review-counter">
                {done ? "نتيجة المراجعة" : <>مراجعة النهاردة · <bdi dir="ltr">{index + 1}/{items.length}</bdi></>}
              </p>
              <h2 id="daily-review-title" className="mt-1 text-lg font-bold text-[var(--emg-ink)]">{done ? "خلّصت مراجعة النهاردة" : item?.lesson.skillTitleAr ?? "مراجعة"}</h2>
            </div>
            <button type="button" onClick={onClose} aria-label="إغلاق" className="emg-icon-btn shrink-0"><X size={18} /></button>
          </div>

          {done ? (
            <div className="space-y-4">
              <p data-testid="daily-review-summary" className="num-tabular text-base font-bold leading-relaxed text-[var(--emg-ink)]">
                {`جاوبت ${answered}، صح ${right}، واللي غلط رجع بكره`}
              </p>
              {wrong > 0 ? <p className="text-xs text-[var(--emg-muted)]">الأسئلة الغلط اتسجّلت في سجل الأخطاء (ملفي ← تقدّمي والمراجعة).</p> : null}
              <button type="button" data-testid="daily-review-back" className="relative z-10 emg-btn emg-btn-primary w-full text-white" onClick={() => { onClose(); api.openTab("home"); }}>ارجع لرحلتي</button>
            </div>
          ) : question ? (
            <div data-testid="daily-review-question" className="space-y-3">
              <p className="font-bold text-[var(--emg-ink)]">{question.titleAr}</p>
              <p className="num-tabular whitespace-pre-line text-sm leading-relaxed text-[var(--emg-ink)]">{question.scenarioAr}</p>
              {question.type === "mcq" ? (
                <div className="space-y-2">
                  {question.options.map((option: LessonOption, optionIndex: number) => {
                    const chosen = verdict && verdict.given === option.labelAr;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={Boolean(verdict)}
                        onClick={() => grade(checkMcqAnswer(question, option.id), option.labelAr)}
                        className={`flex min-h-11 w-full items-start gap-2 rounded-xl border p-3 text-start text-sm text-[var(--emg-ink)] transition-colors ${
                          verdict && option.isCorrect ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)]" : chosen && !verdict.correct ? "border-[var(--emg-danger)] bg-[#FDECEC]" : "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[#047857]"
                        }`}
                      >
                        <span className="num-tabular shrink-0 font-bold text-[#047857]">{optionIndex + 1}.</span>
                        <span className="num-tabular min-w-0 break-words">{option.labelAr}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <label htmlFor="review-answer" className="block text-sm font-bold">{question.type === "numeric" ? "إجابتك الرقمية" : "سطور القيد: الحساب | مدين/دائن | المبلغ"}</label>
                  {question.type === "numeric" ? (
                    <input id="review-answer" dir="ltr" inputMode="decimal" value={answer} disabled={Boolean(verdict)} onChange={(event) => setAnswer(event.target.value)} className="emg-input num-tabular" />
                  ) : (
                    <textarea id="review-answer" dir="ltr" value={answer} disabled={Boolean(verdict)} onChange={(event) => setAnswer(event.target.value)} className="emg-textarea num-tabular min-h-24" placeholder={"1010 | debit | 100.00\n3010 | credit | 100.00"} />
                  )}
                  <button type="button" disabled={!answer.trim() || Boolean(verdict)} onClick={submitTyped} className="relative z-10 emg-btn emg-btn-primary text-white">تحقق من الإجابة</button>
                </div>
              )}

              {verdict ? (
                <div data-testid="daily-review-verdict" role="status" className={`rounded-xl border p-3 text-sm ${verdict.correct ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)]" : "border-[var(--emg-danger)] bg-[#FDECEC]"}`}>
                  <p className="flex items-center gap-1.5 font-bold text-[var(--emg-ink)]">
                    {verdict.correct ? <Check size={15} aria-hidden="true" className="text-[var(--emg-success)]" /> : <AlertTriangle size={15} aria-hidden="true" className="text-[#B42E2A]" />}
                    {verdict.correct ? "صح ✓ — المراجعة الجاية بعد أيام أكتر" : "غلط — هترجع لك بكره"}
                  </p>
                  {!verdict.correct ? <p className="mt-1.5 leading-relaxed text-[var(--emg-ink)]"><strong>الإجابة الصحيحة: </strong>{correctAnswerText(question)}</p> : null}
                  {question.verificationLines.length ? <p className="mt-1.5 text-xs leading-relaxed text-[var(--emg-muted)]">{question.verificationLines.join(" ")}</p> : null}
                  <button type="button" data-testid="daily-review-next" onClick={next} className="relative z-10 emg-btn emg-btn-primary mt-3 w-full text-white">{index >= items.length - 1 ? "شوف النتيجة" : "التالي"}</button>
                </div>
              ) : <p className="text-xs text-[var(--emg-muted)]">بدون تلميحات — سؤال واحد من الدرس لكل مهارة مستحقة.</p>}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function DailyReviewCard({ api, className }: { api: AppApi; className?: string }) {
  const [sessionItems, setSessionItems] = useState<DueReviewItem[] | null>(null);
  const due = useMemo(() => getDueReviewItems(api.state.skillProgress, todayISODate()), [api.state.skillProgress]);
  const count = due.length;
  // While a session is open the list must not change under it, so it is frozen at start.
  if (count === 0 && !sessionItems) return null;
  return (
    <>
      {count > 0 ? (
        <section data-testid="daily-review-card" className={className}>
          <button
            type="button"
            data-testid="daily-review-start"
            onClick={() => setSessionItems(due.slice(0, REVIEW_SESSION_MAX))}
            className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-[#ead9b8] bg-[var(--emg-warning-bg)] p-3.5 text-start transition hover:border-[#D6AD73] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.99]"
          >
            <span className="pointer-events-none flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/70 text-[#6E4E1F]" aria-hidden="true"><RefreshCw size={18} /></span>
            <span className="pointer-events-none min-w-0 flex-1">
              <span data-testid="daily-review-title" className="num-tabular block text-sm font-bold text-[var(--emg-ink)]">مراجعة النهاردة (<bdi dir="ltr">{count}</bdi>) — 10 دقايق</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-[var(--emg-muted)]">سؤال واحد لكل مهارة مستحقة — المراجعة المتباعدة بتثبّت اللي اتعلمته.</span>
            </span>
            <span className="pointer-events-none shrink-0 rounded-full bg-[#047857] px-3 py-1.5 text-xs font-bold text-white">ابدأ</span>
          </button>
        </section>
      ) : null}
      {sessionItems ? <ReviewSession api={api} items={sessionItems} onClose={() => setSessionItems(null)} /> : null}
    </>
  );
}
