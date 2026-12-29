import { BookOpen, Check, ChevronDown, ExternalLink, Eye, Layers } from "lucide-react";
import type { ComponentProps } from "react";
import { RichTextLessonScope } from "@/components/learning/RichText";
import { useState } from "react";
import Drawer from "@/components/common/Drawer";
import RichText from "@/components/learning/RichText";
import { ACCOUNT_SHORT_NAME } from "@/utils/accountLabels";
import LessonStudyGuidePanel from "@/components/learning/LessonStudyGuidePanel";
import ExplainAnotherWayPanel from "@/components/learning/ExplainAnotherWayPanel";
import ConfusingTwinCard from "@/components/learning/ConfusingTwinCard";
import { CONFUSING_TWIN_BY_LESSON } from "@/data/confusingTwins";
import { GLOSSARY_TERMS } from "@/data/glossaryTerms";
import { getLessonStudyGuide } from "@/data/studyGuidesIndex";
import { ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import { toneText } from "@/data/onboardingContent";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   LessonReadOnlyDrawer — read-only lesson explanation for the job-ad terms.
   Opens from the 27 term cards WITHOUT touching the journey: no stages, no
   practice, no mastery, no next-lesson, no locked card, and zero writes to
   localStorage (no activity minutes, no attempts, no review queue). Locked
   lessons are readable here too — the lock only guards the journey path.
   ========================================================================== */

function LessonReadOnlyDrawerInner({
  api,
  lessonId,
  onClose,
}: {
  api: AppApi;
  lessonId: string | null;
  onClose: () => void;
}) {
  const { isEn, state } = api;
  const lesson = lessonId ? ALL_AVAILABLE_LESSON_BY_ID.get(lessonId) : undefined;
  const tone = state.explanationTone;
  const studyGuide = lesson ? getLessonStudyGuide(lesson.id) : undefined;
  const twin = lesson ? CONFUSING_TWIN_BY_LESSON.get(lesson.id) : undefined;
  const [objectivesOpen, setObjectivesOpen] = useState(false);

  const searchQueryEncoded = lesson ? encodeURIComponent(lesson.autoSearchQuery) : "";
  const searchUrl = `https://www.google.com/search?q=${searchQueryEncoded}`;
  const searchTitle = (() => {
    try {
      return decodeURIComponent(searchQueryEncoded);
    } catch {
      return lesson?.autoSearchQuery ?? "";
    }
  })();

  return (
    <Drawer
      open={lesson !== undefined}
      onClose={onClose}
      title={lesson ? (isEn ? lesson.titleEn : lesson.titleAr) : ""}
      subtitle={
        lesson
          ? isEn
            ? `Level ${lesson.level} · ${lesson.estimatedMinutes} min · ${lesson.skillTitleEn}`
            : `المستوى ${lesson.level} · ${lesson.estimatedMinutes} دقيقة · ${lesson.skillTitleAr}`
          : undefined
      }
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className="emg-btn emg-btn-secondary" onClick={onClose}>
            {isEn ? "Back to terms" : "رجوع للمصطلحات"}
          </button>
        </div>
      }
    >
      {lesson ? (
        <div className="space-y-4">
          {/* Calm read-only banner */}
          <div className="flex items-start gap-2 rounded-xl border border-[#047857]/30 bg-[var(--emg-surface-alt)] p-3">
            <Eye size={15} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-brand)]" />
            <p className="text-[11px] leading-relaxed text-[var(--emg-ink)]">
              {isEn
                ? "Quick-read mode (explanation only) — this does not affect your journey, open the lesson, or change your progress."
                : "وضع القراءة السريعة (شرح فقط) — مش بيأثر على رحلتك ولا بيفتح الدرس أو يعدّل تقدّمك."}
            </p>
          </div>

          {/* Objectives */}
          <section className="rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3.5">
            <p className="emg-label mb-2">{isEn ? "Lesson objectives" : "أهداف الدرس"}</p>
            <ul className="space-y-1.5">
              {(isEn ? lesson.objectivesEn : lesson.objectivesAr)
                .slice(0, objectivesOpen ? undefined : 3)
                .map((objective, index) => (
                  <li key={index} className="flex items-start gap-2 text-xs leading-relaxed text-[var(--emg-ink)]">
                    <Check size={13} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-success)]" />
                    <RichText api={api} text={objective} />
                  </li>
                ))}
            </ul>
            {(isEn ? lesson.objectivesEn : lesson.objectivesAr).length > 3 ? (
              <button
                type="button"
                onClick={() => setObjectivesOpen((open) => !open)}
                aria-expanded={objectivesOpen}
                className="mt-2 inline-flex min-h-9 cursor-pointer items-center gap-1 text-[11px] font-bold text-[var(--emg-brand)] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
              >
                {objectivesOpen
                  ? isEn
                    ? "Show fewer objectives"
                    : "عرض أهداف أقل"
                  : isEn
                    ? "Show all objectives"
                    : "عرض كل الأهداف"}
                <ChevronDown
                  size={13}
                  aria-hidden="true"
                  className={cn("transition-transform", objectivesOpen ? "rotate-180" : "rotate-0")}
                />
              </button>
            ) : null}
          </section>

          {/* Full study guide: accordions, tables (overflow-x auto), YouTube search */}
          {studyGuide ? (
            <LessonStudyGuidePanel
              key={lesson.id}
              api={api}
              lessonId={lesson.id}
              lessonTitleAr={isEn ? lesson.titleEn : lesson.titleAr}
              guide={studyGuide}
              corePoints={isEn ? lesson.corePointsEn : lesson.corePointsAr}
              defaultOpen
              initialTab="concepts"
            />
          ) : null}

          {/* Studied ↔ in the office */}
          <div className="rounded-xl border border-[var(--emg-secondary)] bg-[var(--emg-surface-alt)] p-3">
            <p className="text-xs font-bold text-[var(--emg-brand)]">
              {isEn ? "From study to the office" : "اللي درسته ↔ في المكتب فعليًا"}
            </p>
            <div className="mt-2 space-y-1 text-[11px] leading-relaxed text-[var(--emg-ink)]">
              <p><span className="font-bold">{isEn ? "Studied:" : "اللي درسته:"}</span> <RichText api={api} text={lesson.deskBridge.studiedAr} /></p>
              <p><span className="font-bold">{isEn ? "In the office:" : "في المكتب:"}</span> <RichText api={api} text={lesson.deskBridge.inOfficeAr} /></p>
              <p><span className="font-bold">{isEn ? "Document hint:" : "دليل المستند:"}</span> <RichText api={api} text={lesson.deskBridge.documentHintAr} /></p>
              <p className="text-[var(--emg-danger-text)]"><span className="font-bold">{isEn ? "Mistake to avoid:" : "الغلط اللي تتفاداه:"}</span> <RichText api={api} text={lesson.deskBridge.mistakeToAvoidAr} /></p>
            </div>
          </div>

          {twin ? <ConfusingTwinCard api={api} twin={twin} /> : null}

          <ExplainAnotherWayPanel api={api} data={lesson.explainAnotherWay} />

          {/* Worked example */}
          <div className="space-y-3">
            <p className="text-sm font-bold text-[var(--emg-ink)]">{lesson.workedExample.titleAr}</p>
            <ul className="space-y-1">
              {lesson.workedExample.scenarioLines.map((line, index) => (
                <li key={index} className="flex items-start gap-2 text-xs leading-relaxed text-[var(--emg-muted)]">
                  <span className="num-tabular mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--emg-brand)] text-[10px] font-bold text-white" dir="ltr">
                    {index + 1}
                  </span>
                  <span><RichText api={api} text={line} /></span>
                </li>
              ))}
            </ul>
            <div className="space-y-2">
              {lesson.workedExample.steps.map((step) => (
                <div key={step.stepNumber} className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
                  <div className="flex items-center gap-2">
                    <span className="num-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--emg-brand)] text-[11px] font-bold text-white" dir="ltr">
                      {step.stepNumber}
                    </span>
                    <p className="text-xs font-bold text-[var(--emg-ink)]"><RichText api={api} text={step.titleAr} /></p>
                    {step.visualTag ? <span className="emg-badge emg-badge-contra">{step.visualTag}</span> : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]"><RichText api={api} text={step.detailAr} /></p>
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3 text-xs font-semibold text-[var(--emg-success)]">
              <RichText api={api} text={lesson.workedExample.verificationAr} />
            </div>
          </div>

          {/* Summary */}
          <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-success)]">
              <Check size={14} aria-hidden="true" />
              {isEn ? "Lesson summary" : "ملخص الدرس"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-ink)]">
              <RichText api={api} text={toneText(tone, lesson.summary)} />
            </p>
          </div>

          {/* Related CoA codes (read-only badges) */}
          {lesson.relatedCoaCodes.length > 0 ? (
            <div>
              <p className="emg-label">{isEn ? "Related CoA codes" : "أكواد حسابات مرتبطة"}</p>
              <div className="flex flex-wrap gap-1.5">
                {lesson.relatedCoaCodes.map((code) => (
                  <span key={code} className="emg-badge"><bdi dir="ltr" className="num-tabular">{code}</bdi> {ACCOUNT_SHORT_NAME.get(code) ?? ""}</span>
                ))}
              </div>
            </div>
          ) : null}

          {/* Related glossary (read-only badges — no review-queue writes) */}
          {lesson.relatedGlossaryIds.length > 0 ? (
            <div>
              <p className="emg-label">{isEn ? "Related glossary" : "مصطلحات مرتبطة"}</p>
              <div className="flex flex-wrap gap-1.5">
                {lesson.relatedGlossaryIds.map((termId) => {
                  const glossaryTerm = GLOSSARY_TERMS.find((term) => term.id === termId);
                  if (!glossaryTerm) return null;
                  return (
                    <span key={termId} className="emg-badge">
                      <BookOpen size={10} aria-hidden="true" />
                      {isEn ? glossaryTerm.termEn : glossaryTerm.termAr}
                    </span>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* YouTube search by lesson title */}
          <a
            href={searchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] px-3.5 py-2.5 transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Layers size={15} aria-hidden="true" className="shrink-0 text-[var(--emg-brand)]" />
              <span className="min-w-0">
                <span className="block text-xs font-bold text-[var(--emg-ink)]">
                  {isEn ? "Search this lesson on YouTube" : "ابحث عن الدرس ده على YouTube"}
                </span>
                <span className="block truncate text-[10px] text-[var(--emg-muted)]">{searchTitle}</span>
              </span>
            </span>
            <ExternalLink size={14} aria-hidden="true" className="shrink-0 text-[var(--emg-brand)]" />
          </a>
        </div>
      ) : null}
    </Drawer>
  );
}

/* Gives every RichText inside this surface its lesson, so a term can be un-linked for that lesson only. */
export default function LessonReadOnlyDrawer(props: ComponentProps<typeof LessonReadOnlyDrawerInner>) {
  return (
    <RichTextLessonScope lessonId={props.lessonId}>
      <LessonReadOnlyDrawerInner {...props} />
    </RichTextLessonScope>
  );
}
