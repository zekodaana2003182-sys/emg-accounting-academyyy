import RichText from "@/components/learning/RichText";
import { practiceAccountName } from "@/data/practiceAccounts";
import { practiceQuestionType } from "@/utils/practiceGrading";
import type { AppApi } from "@/types/ui";
import type { QuestionVariant } from "@/utils/questionBankTypes";

const money = (value: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);

export function PracticeCorrectAnswer({ api, question }: { api: AppApi; question: QuestionVariant }) {
  return (
    <div className="min-w-0 space-y-2" data-testid="practice-correct-answer">
      <p className="font-bold text-[var(--emg-ink)]">الإجابة الصحيحة</p>
      {question.type === "journal" ? (
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <caption className="sr-only">القيد الصحيح كاملًا</caption>
            <thead className="border-b border-[var(--emg-border)] text-[var(--emg-muted)]"><tr><th className="py-2 text-start">الحساب</th><th className="px-2 py-2 text-start">مدين</th><th className="px-2 py-2 text-start">دائن</th></tr></thead>
            <tbody>{question.correctLines.map((line, index) => <tr key={index} className="border-b border-[var(--emg-border)]"><td className="py-2"><bdi dir="ltr" className="num-tabular">{line.account}</bdi><span className="mt-0.5 block">{practiceAccountName(line.account)}</span></td><td className="num-tabular whitespace-nowrap px-2 py-2"><bdi dir="ltr">{line.side === "debit" ? money(line.amount) : "0.00"}</bdi></td><td className="num-tabular whitespace-nowrap px-2 py-2"><bdi dir="ltr">{line.side === "credit" ? money(line.amount) : "0.00"}</bdi></td></tr>)}</tbody>
          </table>
        </div>
      ) : question.type === "numeric" ? <p className="num-tabular text-base font-bold text-[var(--emg-brand)]"><bdi dir="ltr">{money(question.correctValue)}</bdi></p> : <p><RichText api={api} text={question.options.find(option => option.isCorrect)?.labelAr ?? ""} /></p>}
      <div className="space-y-1 border-s-2 border-[var(--emg-secondary)] ps-3" data-testid="practice-calculation-steps">
        {question.verificationLines.map((line, index) => <p key={index} className="num-tabular whitespace-pre-line break-words leading-relaxed"><RichText api={api} text={line} /></p>)}
      </div>
    </div>
  );
}

export default function PracticeFeedback({ api, question, correct, detail, showReasoning = true }: {
  api: AppApi;
  question: QuestionVariant;
  correct: boolean;
  detail?: string;
  showReasoning?: boolean;
}) {
  const kind = practiceQuestionType(question);
  const common = question.whyCommonAr ?? (kind === "theory" ? "حفظ المصطلح من غير ربطه بوقت الاعتراف وطبيعة المعاملة ممكن يخلي الاختيارات المتشابهة تتلخبط." : "الحكم من شكل الرقم أو حركة الكاش وحدها ممكن يخلينا نغفل المعنى الاقتصادي للمعاملة.");
  return (
    <div data-testid="practice-feedback" role="status" className="min-w-0 space-y-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs leading-relaxed text-[var(--emg-ink)]">
      {!correct && showReasoning ? <div className="space-y-2">
        <p><strong className="text-[var(--emg-danger-text)]">إنت غلطت فين؟ </strong>{detail || (kind === "numeric" ? "الناتج مش مطابق للمعادلة ومعطيات السؤال ضمن سماحية 0.01. راجع الخطوات بالأرقام تحت." : "الإجابة المختارة مش مطابقة لطبيعة المعاملة أو شرط السؤال. راجع الإجابة وسببها تحت.")}</p>
        <p><strong className="text-[var(--emg-danger-text)]">ليه ده خطأ شائع؟ </strong>{common}</p>
        <p><strong className="text-[var(--emg-brand)]">فكّر فيها إزاي صح؟ </strong><RichText api={api} text={question.hintAr} /></p>
      </div> : null}
      <PracticeCorrectAnswer api={api} question={question} />
    </div>
  );
}