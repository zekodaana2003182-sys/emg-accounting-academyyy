import { useEffect, useRef, useState } from "react";
import { Check, ClipboardCheck, Copy, Play, RotateCcw } from "lucide-react";
import FinalExamSession from "@/components/review/FinalExamSession";
import WrongAnswerLessonLinks from "@/components/review/WrongAnswerLessonLinks";
import { ALL_AVAILABLE_LESSONS, CURRICULUM_LEVELS } from "@/data/curriculumIndex";
import { EXAM_BANK } from "@/data/exam-bank";
import { drawFinalExam, FINAL_EXAM_DURATION_SEC } from "@/engine/finalExamEngine";
import { persistState } from "@/services/dataRepository";
import { EXAM_LEVELS, type ExamResult, type ExamSession } from "@/types/exam";
import { examCooldownRemaining, examDateLabel, examResultText, latestExamResult, weakestExamLevels } from "@/utils/examResults";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

export default function FinalExamPanel({ api, onOpenLesson }: { api: AppApi; onOpenLesson?: (lessonId: string) => void }) {
  const [session, setSession] = useState<ExamSession | null>(null);
  const [shownResult, setShownResult] = useState<ExamResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [wrongLessons, setWrongLessons] = useState<string[]>([]);
  const [now, setNow] = useState(Date.now);
  const stateRef = useRef(api.state);
  stateRef.current = api.state;
  const savedSession = useRef(false);
  const latest = latestExamResult(api.state.examResults);
  const blocked = examCooldownRemaining(api.state.examResults, now) > 0;
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 30000);
    const focus = () => setNow(Date.now());
    window.addEventListener("focus", focus);
    return () => { window.clearInterval(interval); window.removeEventListener("focus", focus); };
  }, []);

  const start = () => {
    if (examCooldownRemaining(stateRef.current.examResults) > 0) { api.showToast("جرب تاني بكره", "info"); setNow(Date.now()); return; }
    try {
      const startedAt = Date.now();
      const questions = drawFinalExam(stateRef.current.examLastQuestionIds);
      savedSession.current = false;
      setShownResult(null);
      setWrongLessons([]);
      setSession({ questions, startedAt, deadline: startedAt + FINAL_EXAM_DURATION_SEC * 1000 });
    } catch {
      api.showToast("تعذّر تجهيز الامتحان. بياناتك الحالية لم تتغير.", "error");
    }
  };

  const complete = (result: ExamResult, questionIds: string[], wrongLessonIds: string[] = []) => {
    if (savedSession.current) return;
    setWrongLessons(wrongLessonIds);
    savedSession.current = true;
    const current = stateRef.current;
    const patch = { examResults: [...(current.examResults ?? []), result], examLastQuestionIds: questionIds };
    const persisted = persistState({ ...current, ...patch, savedAtISO: new Date().toISOString() });
    api.patchState(patch);
    setSession(null);
    setShownResult(result);
    setNow(Date.now());
    if (!persisted) api.showToast("النتيجة ظاهرة في الجلسة، لكن تعذّر حفظها في المتصفح. صدّر نسخة احتياطية قبل الإغلاق.", "error");
  };

  const copy = async (result: ExamResult) => {
    const text = examResultText(result);
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const field = document.createElement("textarea");
        field.value = text; field.style.position = "fixed"; field.style.opacity = "0";
        document.body.appendChild(field); field.select();
        const ok = document.execCommand("copy"); field.remove();
        if (!ok) throw new Error("Clipboard unavailable");
      }
      setCopied(true);
      api.showToast("تم نسخ نتيجتك", "success");
    } catch { api.showToast("تعذّر النسخ التلقائي. تقدر تحدد نص النتيجة وتنسخه.", "info"); }
  };

  return (
    <section data-testid="final-exam-panel" className="emg-card emg-card-pad space-y-4">
      <div className="space-y-2">
        <h2 className="emg-section-title"><ClipboardCheck size={18} aria-hidden="true" />الامتحان النهائي الشامل</h2>
        <p className="text-sm leading-relaxed text-[var(--emg-muted)]">45 سؤالًا من المستويات L0–L8، خلال 60 دقيقة. النجاح من 70%، ومحاولة جديدة كل 24 ساعة. نتيجة الامتحان لا تغيّر إتقان دروسك.</p>
        <p className="num-tabular text-xs leading-relaxed text-[var(--emg-muted)]">البنك: {EXAM_BANK.length} سؤالًا. تقريب توزيع 30% / 30% / 30% / 10% إلى 45 سؤالًا: 14 نظري، 14 قيود، 13 أرقام، 4 تحليلي، مع تمثيل المستويات حسب عدد دروسها.</p>
        {latest ? <p data-testid="last-exam-summary" className="num-tabular text-sm font-bold text-[var(--emg-ink)]">آخر امتحان: <bdi dir="ltr">{Math.round(latest.percent)}%</bdi> {latest.passed ? "ناجح" : "راسب"} — <bdi dir="ltr">{examDateLabel(latest.date)}</bdi></p> : <p className="text-xs text-[var(--emg-muted)]">لسه مفيش محاولة مسجلة. المؤقّت يبدأ لما تضغط «ابدأ».</p>}
      </div>

      {shownResult ? <div data-testid="exam-result" className="space-y-5 border-t border-[var(--emg-border)] pt-4">
        <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
          <p className="num-tabular text-6xl font-bold tracking-tight text-[var(--emg-brand)]"><bdi dir="ltr">{Math.round(shownResult.percent)}%</bdi></p>
          <div><p className={cn("text-xl font-bold", shownResult.passed ? "text-[var(--emg-brand)]" : "text-[var(--emg-danger-text)]")}>{shownResult.passed ? "ناجح" : "راسب"}</p><p className="num-tabular mt-1 text-sm text-[var(--emg-muted)]"><bdi dir="ltr">{shownResult.score} / {shownResult.total}</bdi> إجابة صحيحة</p></div>
        </div>
        <table className="w-full text-start text-sm" data-testid="exam-level-results"><caption className="mb-2 text-start font-bold">النتيجة حسب المستوى</caption><thead className="border-b border-[var(--emg-border)] text-xs text-[var(--emg-muted)]"><tr><th className="py-2 text-start">المستوى</th><th className="py-2 text-start">صح / إجمالي</th></tr></thead><tbody>{EXAM_LEVELS.map(level => <tr key={level} className="border-b border-[var(--emg-border)]"><th className="py-2 text-start font-semibold"><bdi dir="ltr">{level}</bdi></th><td className="num-tabular py-2"><bdi dir="ltr">{shownResult.byLevel[level].correct} / {shownResult.byLevel[level].total}</bdi></td></tr>)}</tbody></table>
        <div><h3 className="text-sm font-bold text-[var(--emg-ink)]">أضعف 3 مستويات للمراجعة</h3><ul className="mt-2 space-y-2">{weakestExamLevels(shownResult).map(level => {
          const lessons = ALL_AVAILABLE_LESSONS.filter(lesson => `L${lesson.level}` === level);
          const meta = CURRICULUM_LEVELS.find(item => `L${item.level}` === level);
          return <li key={level}><a className="text-sm font-semibold text-[var(--emg-brand)] underline underline-offset-4" href={`#lesson/${lessons[0].id}`} onClick={event => { if (onOpenLesson) { event.preventDefault(); onOpenLesson(lessons[0].id); } }}>ابدأ مراجعة دروس <bdi dir="ltr">{level}</bdi>: {meta?.titleAr}</a></li>;
        })}</ul></div>
        <WrongAnswerLessonLinks api={api} lessonIds={wrongLessons} />
        <p data-testid="exam-share-text" className="num-tabular select-text text-xs leading-loose text-[var(--emg-muted)]">{examResultText(shownResult)}</p>
        <div className="flex flex-wrap gap-2"><button type="button" className="emg-btn emg-btn-secondary min-h-11" onClick={() => copy(shownResult)}>{copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}انسخ نتيجتي</button><button type="button" data-testid="exam-retake" disabled={blocked} className="emg-btn emg-btn-primary min-h-11 text-white" onClick={start}><RotateCcw size={15} aria-hidden="true" />أعد الامتحان</button></div>
      </div> : <div className="flex flex-wrap gap-2"><button type="button" data-testid="exam-start" className="emg-btn emg-btn-primary min-h-11 text-white" aria-disabled={blocked} onClick={start}><Play size={15} aria-hidden="true" />ابدأ</button>{latest ? <button type="button" className="emg-btn emg-btn-secondary min-h-11" onClick={() => setShownResult(latest)}>عرض آخر نتيجة</button> : null}</div>}
      {blocked ? <p data-testid="exam-cooldown" role="status" className="emg-banner-info text-sm font-bold">جرب تاني بكره</p> : null}
      {session ? <FinalExamSession session={session} onComplete={complete} onExit={() => setSession(null)} /> : null}
    </section>
  );
}