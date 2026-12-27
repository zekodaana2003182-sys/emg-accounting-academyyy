import { useState } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import RichText from "@/components/learning/RichText";
import PracticeFeedback from "@/components/learning/PracticeFeedback";
import { cn } from "@/utils/cn";
import type { GuidedTask, LessonOption } from "@/types/lesson";
import type { AppApi } from "@/types/ui";
import type { McqQuestionVariant } from "@/utils/questionBankTypes";

export default function AdditionalGuidedPractice({ api, task }: { api: AppApi; task: GuidedTask }) {
  const [answer, setAnswer] = useState<LessonOption | null>(null);
  const question: McqQuestionVariant = { id: task.contextId, type: "mcq", titleAr: "التدريب الموجّه الثاني", scenarioAr: task.promptAr, hintAr: task.givenSummaryLines.join(" "), options: task.options, verificationLines: [task.solutionExplain[api.state.explanationTone]], praise: task.solutionExplain };
  return (
    <section data-testid="guided-practice" data-type="guided" className="space-y-3 border-t border-[var(--emg-border)] pt-5">
      <h3 className="text-sm font-bold text-[var(--emg-ink)]">التدريب الموجّه 2 من 2</h3>
      <p className="emg-banner-warning flex items-start gap-2"><AlertTriangle size={15} aria-hidden="true" className="mt-0.5 shrink-0" /><span>تدريب موجّه — لا يُحتسب ضمن شرط الإتقان</span></p>
      <p className="text-sm font-bold leading-relaxed text-[var(--emg-ink)]"><RichText api={api} text={task.promptAr} /></p>
      <ol className="space-y-1 text-xs leading-relaxed text-[var(--emg-muted)]">{task.givenSummaryLines.map((line, index) => <li key={index}><bdi className="num-tabular" dir="ltr">{index + 1}.</bdi> <RichText api={api} text={line} /></li>)}</ol>
      <p className="text-xs font-bold text-[var(--emg-ink)]">{task.missingLabelAr}</p>
      <div className="space-y-2">{task.options.map(option => <button key={option.id} type="button" disabled={answer !== null} onClick={() => setAnswer(option)} className={cn("min-h-11 w-full rounded-xl border p-3 text-start text-xs font-semibold text-[var(--emg-ink)] transition-colors", answer && option.isCorrect ? "border-[var(--emg-success)] bg-[var(--emg-success-bg)]" : answer?.id === option.id ? "border-[var(--emg-danger)] bg-[var(--emg-surface-alt)]" : "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]")}>{option.labelAr}</button>)}</div>
      {answer ? <>
        <PracticeFeedback api={api} question={question} correct={answer.isCorrect} detail={answer.customNoteAr} />
        <button type="button" onClick={() => setAnswer(null)} className="emg-btn emg-btn-secondary min-h-11"><RotateCcw size={14} aria-hidden="true" />حاول تاني</button>
      </> : null}
    </section>
  );
}