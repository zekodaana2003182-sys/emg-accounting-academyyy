import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Check, Clock3, LogOut, Send } from "lucide-react";
import { gradeFinalExam, remainingExamSeconds } from "@/engine/finalExamEngine";
import { PRACTICE_TYPE_LABELS } from "@/utils/practiceGrading";
import { cn } from "@/utils/cn";
import type { ExamResult, ExamSession } from "@/types/exam";

interface Props {
  session: ExamSession;
  onComplete: (result: ExamResult, questionIds: string[], wrongLessonIds?: string[]) => void;
  onExit: () => void;
}

export default function FinalExamSession({ session, onComplete, onExit }: Props) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [remaining, setRemaining] = useState(() => remainingExamSeconds(session.deadline));
  const [confirmation, setConfirmation] = useState<"exit" | "submit" | null>(null);
  const answersRef = useRef(answers);
  const finished = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const confirmationRef = useRef(confirmation);
  confirmationRef.current = confirmation;
  const pendingRoute = useRef<string | null>(null);
  const initialUrl = useRef(window.location.href);
  const callbacks = useRef({ onComplete, onExit });
  callbacks.current = { onComplete, onExit };

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const result = gradeFinalExam(session.questions, answersRef.current, session.startedAt);
    const wrongLessonIds = session.questions.filter(question => answersRef.current[question.id] !== question.correctIndex).map(question => question.lessonId);
    callbacks.current.onComplete(result, session.questions.map(question => question.id), wrongLessonIds);
  }, [session]);

  useEffect(() => {
    const tick = () => {
      const value = remainingExamSeconds(session.deadline);
      setRemaining(value);
      if (value === 0) finish();
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", tick); window.removeEventListener("pageshow", tick); };
  }, [session.deadline, finish]);

  useEffect(() => {
    const root = document.getElementById("root");
    const priorInert = root?.inert ?? false;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    if (root) root.inert = true;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (finished.current) return;
      event.preventDefault();
      event.returnValue = "هتخسر تقدمك في الامتحان — تخرج؟";
    };
    const preventNavigation = (event: Event) => {
      if (finished.current || window.location.href === initialUrl.current) return;
      pendingRoute.current = window.location.href;
      event.stopImmediatePropagation();
      window.history.replaceState(null, "", initialUrl.current);
      setConfirmation("exit");
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setConfirmation(current => current ? null : "exit");
        return;
      }
      if (event.key !== "Tab") return;
      const container = confirmationRef.current ? confirmRef.current : panelRef.current;
      const nodes = [...(container?.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex="0"]') ?? [])].filter(node => node.offsetParent !== null);
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (!first) return;
      if (event.shiftKey && (document.activeElement === first || document.activeElement === container)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("hashchange", preventNavigation, true);
    window.addEventListener("popstate", preventNavigation, true);
    document.addEventListener("keydown", keyboard, true);
    return () => {
      if (root) root.inert = priorInert;
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("hashchange", preventNavigation, true);
      window.removeEventListener("popstate", preventNavigation, true);
      document.removeEventListener("keydown", keyboard, true);
      previousFocus?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (confirmation) confirmRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, [confirmation]);

  const question = session.questions[index];
  const unanswered = session.questions.length - Object.keys(answers).length;
  const timeLabel = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
  const goTo = (next: number) => {
    setIndex(next);
    window.setTimeout(() => questionRef.current?.focus({ preventScroll: true }), 0);
  };
  const exit = () => {
    finished.current = true;
    const route = pendingRoute.current;
    callbacks.current.onExit();
    if (route) window.setTimeout(() => { window.location.href = route; }, 0);
  };

  return createPortal(
    <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="final-exam-session-title" tabIndex={-1} data-testid="final-exam-session" dir="rtl" className="emg-interactions fixed inset-0 z-[100] overflow-y-auto bg-[var(--emg-bg)] text-[var(--emg-ink)] outline-none">
      <div className="mx-auto min-h-full w-full max-w-5xl px-4 pb-6 sm:px-6" inert={confirmation !== null}>
        <header className="relative border-b border-[var(--emg-border)] py-5 pl-32">
          <p className="text-xs font-bold text-[var(--emg-brand)]">ZeroSum</p>
          <h1 id="final-exam-session-title" className="mt-1 text-lg font-bold">الامتحان النهائي الشامل</h1>
          <p className="mt-1 text-xs text-[var(--emg-muted)]">السؤال <bdi dir="ltr" className="num-tabular">{index + 1} / {session.questions.length}</bdi></p>
          <div data-testid="exam-timer" aria-label={`متبقي ${timeLabel}`} className={cn("absolute left-0 top-5 flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-sm font-bold", remaining < 300 ? "border-[var(--emg-danger)] text-[var(--emg-danger-text)]" : "border-[var(--emg-border)] text-[var(--emg-ink)]")}>
            <Clock3 size={15} aria-hidden="true" /><span>متبقي <bdi dir="ltr" className="num-tabular">{timeLabel}</bdi></span>
          </div>
        </header>

        <nav aria-label="أسئلة الامتحان" className="py-4">
          <div className="grid grid-cols-9 gap-1.5 sm:grid-cols-[repeat(15,minmax(0,1fr))]">
            {session.questions.map((item, position) => <button key={item.id} type="button" data-testid="exam-number" data-answered={answers[item.id] !== undefined} aria-label={`السؤال ${position + 1}${answers[item.id] !== undefined ? "، تمت الإجابة" : "، لم تتم الإجابة"}`} aria-current={position === index ? "step" : undefined} onClick={() => goTo(position)} className={cn("num-tabular min-h-9 min-w-0 rounded-md border text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--emg-secondary)]", answers[item.id] !== undefined ? "border-[#047857] bg-[#047857] text-white" : "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-muted)]", position === index && "ring-2 ring-[var(--emg-gold)] ring-offset-1 ring-offset-[var(--emg-bg)]")}><bdi dir="ltr">{position + 1}</bdi></button>)}
          </div>
          <p className="mt-2 text-[11px] text-[var(--emg-muted)]">الأخضر: تمت الإجابة. الرمادي: لسه. تقدر ترجع وتعدّل أي إجابة قبل التسليم.</p>
        </nav>

        <section data-testid="exam-current-question" data-question-id={question.id} data-question-type={question.type} className="min-w-0 space-y-4 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-4 sm:p-6">
          <p className="text-xs font-bold text-[var(--emg-brand)]"><bdi dir="ltr">{question.level}</bdi> · {PRACTICE_TYPE_LABELS[question.type]}</p>
          <h2 ref={questionRef} tabIndex={-1} className="num-tabular whitespace-pre-line text-sm font-bold leading-loose outline-none sm:text-base">{question.question}</h2>
          <div role="radiogroup" aria-label="اختيارات الإجابة" className="space-y-2">
            {question.options.map((option, optionIndex) => <button key={optionIndex} type="button" role="radio" aria-checked={answers[question.id] === optionIndex} data-testid="exam-option" onClick={() => {
              if (finished.current || remainingExamSeconds(session.deadline) === 0) { finish(); return; }
              const next = { ...answersRef.current, [question.id]: optionIndex };
              answersRef.current = next;
              setAnswers(next);
            }} className={cn("flex min-h-12 w-full items-start gap-3 rounded-lg border p-3 text-start text-sm leading-relaxed transition-colors", answers[question.id] === optionIndex ? "border-[var(--emg-brand)] bg-[var(--emg-surface-alt)]" : "border-[var(--emg-border)] hover:border-[var(--emg-secondary)]")}><span className={cn("num-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px]", answers[question.id] === optionIndex ? "border-[#047857] bg-[#047857] text-white" : "border-[var(--emg-border)] text-[var(--emg-muted)]")}>{answers[question.id] === optionIndex ? <Check size={13} aria-hidden="true" /> : optionIndex + 1}</span><span className="num-tabular min-w-0 whitespace-pre-line break-words">{option}</span></button>)}
          </div>
        </section>

        <footer className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button type="button" disabled={index === 0} className="emg-btn emg-btn-secondary min-h-11" onClick={() => goTo(index - 1)}><ArrowRight size={15} aria-hidden="true" />السابق</button>
            <p data-testid="exam-answered-count" className="num-tabular text-xs text-[var(--emg-muted)]">تمت الإجابة <bdi dir="ltr">{Object.keys(answers).length} / {session.questions.length}</bdi></p>
            <button type="button" disabled={index === session.questions.length - 1} className="emg-btn emg-btn-secondary min-h-11" onClick={() => goTo(index + 1)}>التالي<ArrowLeft size={15} aria-hidden="true" /></button>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-[var(--emg-border)] pt-3">
            <button type="button" data-testid="exam-submit" className="emg-btn emg-btn-primary min-h-11 flex-1 text-white" onClick={() => unanswered ? setConfirmation("submit") : finish()}><Send size={15} aria-hidden="true" />سلّم</button>
            <button type="button" data-testid="exam-exit" className="emg-btn emg-btn-secondary min-h-11" onClick={() => { pendingRoute.current = null; setConfirmation("exit"); }}><LogOut size={15} aria-hidden="true" />خروج</button>
          </div>
        </footer>
      </div>

      {confirmation ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div ref={confirmRef} role="alertdialog" aria-modal="true" aria-labelledby="exam-confirm-title" data-testid="exam-confirm" className="w-full max-w-md space-y-4 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-5">
          <h2 id="exam-confirm-title" className="text-base font-bold">{confirmation === "exit" ? "هتخسر تقدمك في الامتحان — تخرج؟" : `فيه ${unanswered} أسئلة من غير إجابة — تسلّم؟`}</h2>
          <p className="text-sm leading-relaxed text-[var(--emg-muted)]">{confirmation === "exit" ? "لو خرجت، المحاولة دي مش هيتسجل لها نتيجة، وتقدر تبدأ من جديد." : "الأسئلة الفاضية هتتحسب من غير درجات. التصحيح يشمل إجاباتك الحالية فقط."}</p>
          <div className="flex flex-wrap gap-2"><button type="button" className="emg-btn emg-btn-secondary min-h-11" onClick={() => { pendingRoute.current = null; setConfirmation(null); }}>كمّل الامتحان</button><button type="button" data-testid="exam-confirm-action" className={cn("emg-btn min-h-11", confirmation === "exit" ? "emg-btn-danger" : "emg-btn-primary text-white")} onClick={confirmation === "exit" ? exit : finish}>{confirmation === "exit" ? "اخرج بدون حفظ نتيجة" : "سلّم الآن"}</button></div>
        </div>
      </div> : null}
    </div>, document.body,
  );
}