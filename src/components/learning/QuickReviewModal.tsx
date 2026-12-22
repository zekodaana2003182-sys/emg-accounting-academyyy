import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Eye,
  Play,
  Sparkles,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import { GLOSSARY_TERMS, type GlossaryTerm } from "@/data/glossaryTerms";
import { MASTERY_DEMO_SKILLS } from "@/data/masteryDemoSkills";
import {
  getDueReviewSkills,
  needsGentleComeback,
} from "@/engine/masteryEngine";
import { toneText, type ToneCopy } from "@/data/onboardingContent";
import { formatDateDDMMYYYY, todayISODate } from "@/utils/money";
import type { AppApi } from "@/types/ui";
import type { SkillProgress } from "@/types/domain";

/* ==========================================================================
   QuickReviewModal — 3-minute gentle review combining due spaced-repetition
   skills and bookmarked glossary terms. Zero-guilt comeback banner when the
   queue is larger than 3.
   ========================================================================== */

interface QuickReviewModalProps {
  api: AppApi;
  open: boolean;
  onClose: () => void;
}

type ReviewItem =
  | { kind: "skill"; skill: SkillProgress }
  | { kind: "term"; term: GlossaryTerm };

const COMPLETION_TONE: ToneCopy = {
  colleague: "تمام! مراجعة سريعة وحلوة. نخلي بالك نرجع مرة تانية لما تحب.",
  calm_lecturer:
    "تمت جلسة المراجعة. الالتزام بالمراجعة القصيرة المستمرة أفضل من الجلسات الطويلة.",
  direct_pro:
    "Review complete. Short, regular sessions beat one long session.",
};

export default function QuickReviewModal({
  api,
  open,
  onClose,
}: QuickReviewModalProps) {
  const { state, isEn } = api;
  const [sessionItems, setSessionItems] = useState<ReviewItem[]>([]);
  const [sessionIndex, setSessionIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [dueCount, setDueCount] = useState(0);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!open) return;
    const current = stateRef.current;
    const today = todayISODate();
    const dueSkills = getDueReviewSkills(current.skillProgress, today);
    const bookmarkedTerms = current.reviewQueueIds
      .map((id) => GLOSSARY_TERMS.find((term) => term.id === id))
      .filter((term): term is GlossaryTerm => Boolean(term));
    const items: ReviewItem[] = [
      ...dueSkills.map((skill) => ({ kind: "skill" as const, skill })),
      ...bookmarkedTerms.map((term) => ({ kind: "term" as const, term })),
    ];
    setSessionItems(items);
    setSessionIndex(0);
    setRevealed(false);
    setCompletedCount(0);
    setDueCount(items.length);
  }, [open]);

  const currentItem: ReviewItem | null = sessionItems[sessionIndex] ?? null;
  const sessionDone = sessionItems.length > 0 && sessionIndex >= sessionItems.length;
  const currentSkill =
    currentItem?.kind === "skill" ? currentItem.skill : null;
  const currentTerm =
    currentItem?.kind === "term" ? currentItem.term : null;
  const demoSkill = currentSkill
    ? MASTERY_DEMO_SKILLS.find(
        (skill) => skill.skillId === currentSkill.skillId,
      )
    : undefined;

  const currentQuestion = useMemo(() => {
    if (!currentSkill) return "";
    return isEn
      ? demoSkill?.srFlash.questionEn ??
          "Review what you learned: explain the idea in your own words before seeing the answer."
      : demoSkill?.srFlash.questionAr ??
          "راجع اللي اتعلمته: اشرح الفكرة بإيدك قبل ما تشوف الإجابة.";
  }, [currentSkill, demoSkill, isEn]);

  const currentAnswer = useMemo(() => {
    if (!currentSkill) return "";
    return isEn
      ? demoSkill?.srFlash.answerEn ??
          `${currentSkill.titleEn} — review the rule and the example.`
      : demoSkill?.srFlash.answerAr ??
          `${currentSkill.titleAr} — راجع القاعدة والمثال.`;
  }, [currentSkill, demoSkill, isEn]);

  const finishItem = () => {
    setCompletedCount((count) => count + 1);
    setSessionIndex((index) => index + 1);
    setRevealed(false);
  };

  const handleSpacedReview = (passed: boolean) => {
    if (!currentSkill) return;
    api.completeSpacedReview(currentSkill.skillId, passed);
    api.showToast(
      passed
          ? isEn
            ? "Reviewed — interval advanced"
            : "تمت المراجعة — Interval advanced"
        : isEn
          ? "Marked for review again"
          : "تمت الإشارة للمراجعة تاني",
      passed ? "success" : "info",
    );
    finishItem();
  };

  const handleGlossaryReview = (mastered: boolean) => {
    if (!currentTerm) return;
    api.completeGlossaryReview(currentTerm.id, mastered);
    api.showToast(
      mastered
        ? isEn
          ? "Term mastered and removed from review"
          : "تم إتقان المصطلح وإزالته من المراجعة"
        : isEn
          ? "Kept for next time"
          : "هيفضل للمراجعة المرة الجاية",
      mastered ? "success" : "info",
    );
    finishItem();
  };

  const comeback = needsGentleComeback(dueCount);
  const completionTone = toneText(
    state.explanationTone,
    COMPLETION_TONE,
  );

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEn ? "3-minute quick review" : "مراجعة سريعة (3 دقايق)"}
      subtitle={
        isEn
          ? "Due spaced-repetition skills + bookmarked glossary terms."
          : "المهارات المستحقة + المصطلحات المحفوظة في المراجعة."
      }
      footer={
        <button type="button" className="emg-btn emg-btn-primary w-full" onClick={onClose}>
          {isEn ? "Close" : "إغلاق"}
        </button>
      }
    >
      <div className="space-y-3">
        {comeback && sessionItems.length > 0 ? (
          <div className="rounded-xl border border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] p-3 text-xs font-semibold text-[var(--emg-warning)]">
            <div className="flex items-center gap-1.5">
              <Sparkles size={14} aria-hidden="true" />
              {isEn
                ? "Come back with a lighter plan: a quick 3-minute refresh session"
                : "ارجع بخطة مخففة: جلسة إنعاش سريعة (3 دقايق)"}
            </div>
            <p className="mt-1 text-[11px] font-normal opacity-90">
              {isEn
                ? "No streak-break penalty, no guilt. Start small and calm."
                : "مفيش عقاب ولا احساس بالذنب. ابدئي بحجم صغير وهادي."}
            </p>
          </div>
        ) : null}

        {sessionItems.length === 0 ? (
          <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-4 text-center">
            <Check size={26} aria-hidden="true" className="mx-auto text-[var(--emg-success)]" />
            <p className="mt-2 text-sm font-bold text-[var(--emg-ink)]">
              {isEn
                ? "No review is due right now."
                : "مفيش مراجعة مطلوبة دلوقتي."}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "Add glossary terms to your review list or complete a mastery practice to get due again."
                : "أضف مصطلحات لقائمة المراجعة أو أكمل تدريب الإتقان عشان يرجعلها استحقاق تاني."}
            </p>
          </div>
        ) : sessionDone ? (
          <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-4 text-center">
            <svg
              className="check-draw mx-auto h-12 w-12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--emg-success)"
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12l5 5L20 6" />
            </svg>
            <p className="mt-2 text-sm font-bold text-[var(--emg-success)]">
              {isEn ? "Review session complete!" : "تمام! خلصت جلسة المراجعة."}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
              {completionTone}
            </p>
            <p className="num-tabular mt-2 text-[11px] text-[var(--emg-muted)]">
              {completedCount} / {sessionItems.length} {isEn ? "items" : "عناصر"}
            </p>
          </div>
        ) : currentItem ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="num-tabular emg-badge" dir="ltr">
                {sessionIndex + 1} / {sessionItems.length}
              </span>
              <span className="num-tabular text-[11px] text-[var(--emg-muted)]">
                {completedCount} {isEn ? "done" : "اتعمل"}
              </span>
            </div>
            <div className="emg-progress-track">
              <span
                className="emg-progress-fill"
                style={{
                  transform: `scaleX(${sessionItems.length ? (sessionIndex + 1) / sessionItems.length : 0})`,
                }}
              />
            </div>

            {currentItem.kind === "skill" ? (
              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="emg-badge">
                    <Play size={11} aria-hidden="true" />
                    {isEn ? "Spaced repetition" : "مراجعة متباعدة"}
                  </span>
                  <span className="text-[11px] font-bold text-[var(--emg-ink)]">
                    {isEn ? currentItem.skill.titleEn : currentItem.skill.titleAr}
                  </span>
                </div>
                <p className="num-tabular mt-2 text-sm font-bold leading-relaxed text-[var(--emg-ink)]">
                  {currentQuestion}
                </p>
                {!revealed ? (
                  <button
                    type="button"
                    className="emg-btn emg-btn-secondary mt-2 w-full"
                    onClick={() => setRevealed(true)}
                  >
                    <Eye size={15} aria-hidden="true" />
                    {isEn ? "Reveal answer" : "اعرض الإجابة"}
                  </button>
                ) : (
                  <>
                    <p className="mt-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2 text-xs leading-relaxed text-[var(--emg-ink)]">
                      {currentAnswer}
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        className="emg-btn emg-btn-primary"
                        onClick={() => handleSpacedReview(true)}
                      >
                        <Check size={15} aria-hidden="true" />
                        {isEn ? "Correct ✓" : "صح ✓"}
                      </button>
                      <button
                        type="button"
                        className="emg-btn emg-btn-secondary"
                        onClick={() => handleSpacedReview(false)}
                      >
                        <AlertTriangle size={15} aria-hidden="true" />
                        {isEn ? "Needs review" : "محتاج مراجعة"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : currentTerm ? (
              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="emg-badge">
                    <Sparkles size={11} aria-hidden="true" />
                    {isEn ? "Glossary bookmark" : "مصطلح محفوظ"}
                  </span>
                  <span className="emg-badge">{currentTerm.category}</span>
                </div>
                <p className="mt-2 text-lg font-bold text-[var(--emg-ink)]">
                  {isEn ? currentTerm.termEn : currentTerm.termAr}
                </p>
                <p className="num-tabular mt-0.5 text-xs text-[var(--emg-secondary)]" dir="ltr">
                  {isEn ? currentTerm.termAr : currentTerm.termEn}
                </p>
                {!revealed ? (
                  <button
                    type="button"
                    className="emg-btn emg-btn-secondary mt-2 w-full"
                    onClick={() => setRevealed(true)}
                  >
                    <Eye size={15} aria-hidden="true" />
                    {isEn ? "Flip card" : "اقلب البطاقة"}
                  </button>
                ) : (
                  <>
                    <div className="mt-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2 text-xs leading-relaxed text-[var(--emg-ink)]">
                      <p className="font-bold">
                        {isEn ? "Simple explanation" : "الشرح المبسط"}
                      </p>
                      <p className="mt-1">{currentTerm.simpleAr}</p>
                      <p className="mt-1 font-bold text-[var(--emg-success)]">
                        {isEn ? "EMG Trading example" : "مثال EMG Trading"}
                      </p>
                      <p className="mt-0.5">{currentTerm.exampleAr}</p>
                    </div>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        className="emg-btn emg-btn-primary"
                        onClick={() => handleGlossaryReview(true)}
                      >
                        <Check size={15} aria-hidden="true" />
                        {isEn ? "Mastered — remove from review ✓" : "أتقنت المصطلح ✓"}
                      </button>
                      <button
                        type="button"
                        className="emg-btn emg-btn-secondary"
                        onClick={() => handleGlossaryReview(false)}
                      >
                        {isEn ? "Keep for next time" : "خلّيه للمرة الجاية"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : null}

            {currentItem.kind === "skill" && currentItem.skill.reviewDueAt ? (
              <p className="num-tabular text-[10px] text-[var(--emg-muted)]" dir="ltr">
                {isEn ? "Due" : "مستحق"}: {formatDateDDMMYYYY(currentItem.skill.reviewDueAt)}
              </p>
            ) : null}
          </>
        ) : null}
      </div>
    </Drawer>
  );
}
