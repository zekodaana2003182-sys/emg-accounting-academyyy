import { AsideText } from "@/components/common/BidiText";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ComponentProps } from "react";
import { RichTextLessonScope } from "@/components/learning/RichText";
import FormulaBox from "@/components/common/FormulaBox";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  ListChecks,
  Search,
  Table2,
  Video,
} from "lucide-react";
import { cn } from "@/utils/cn";
import RichText from "@/components/learning/RichText";
import type { LessonStudyGuide } from "@/types/studyGuide";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   LessonStudyGuidePanel — Self-Contained In-Lesson Textbook Panel
   - Compact 3-pill switcher: الشرح (includes table & steps) | الأخطاء والملخص | مصادر الدرس
   - Copyable plain-Arabic revision note ("نسخ مذكرة الدرس" → "تم النسخ ✓").
   - Horizontal scroll table wrapper safe on 360px mobile.
   - Safe `encodeURIComponent` search links (Google / YouTube) clearly labeled
     as external search links — ZERO invented PDF/chapter/video IDs.
   ========================================================================== */

/** Data titles sometimes start with their own "1)" — the UI numbers them already. */
const stripLeadNum = (text: string): string => text.replace(/^\s*(?:\d+|[٠-٩]+)\s*[).\-–:]\s*/, "");

export type StudyGuideTab = "concepts" | "mistakes_cheat" | "resources";
const GUIDE_TABS: StudyGuideTab[] = ["concepts", "mistakes_cheat", "resources"];
const sessionVisits = new Map<string, StudyGuideTab[]>();

/* Accordion sections (the tab each one belongs to is used by the 3 quick-jump pills). */
type GuideSectionId = "concepts" | "rules" | "table_steps" | "mistakes" | "cheat" | "resources";
const GUIDE_SECTIONS: { id: GuideSectionId; tab: StudyGuideTab }[] = [
  { id: "concepts", tab: "concepts" },
  { id: "rules", tab: "concepts" },
  { id: "table_steps", tab: "concepts" },
  { id: "mistakes", tab: "mistakes_cheat" },
  { id: "cheat", tab: "mistakes_cheat" },
  { id: "resources", tab: "resources" },
];
export const GUIDE_TITLES: Record<GuideSectionId, string> = {
  concepts: "الشرح والمفاهيم الأساسية",
  rules: "القواعد والمعادلات",
  table_steps: "الجدول والخطوات",
  mistakes: "الأخطاء الشائعة",
  cheat: "النقاط الأساسية وورقة المراجعة",
  resources: "مصادر الدرس",
};
const firstSectionOfTab = (tab: StudyGuideTab): GuideSectionId =>
  (GUIDE_SECTIONS.find((section) => section.tab === tab) ?? GUIDE_SECTIONS[0]).id;

/* One foldable section. The body is ALWAYS rendered (never unmounted), so the full text stays
   in the page; closed bodies are `inert` so keyboard focus never lands inside hidden content. */
function GuideSection({ id, title, open, onToggle, children }: {
  id: string;
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div id={id} data-guide-section={id} className="scroll-mt-28 overflow-hidden rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`${id}-body`}
        className="flex min-h-11 w-full items-center justify-between gap-2 bg-[var(--emg-surface-alt)] px-3 py-2 text-start text-xs font-bold text-[var(--emg-ink)] transition-colors hover:bg-[var(--emg-surface)]"
      >
        <span className="min-w-0">{title}</span>
        <ChevronDown size={16} aria-hidden="true" className={cn("shrink-0 text-[var(--emg-brand)] transition-transform", open ? "rotate-180" : "rotate-0")} />
      </button>
      <div id={`${id}-body`} className="accordion-body" data-open={open}>
        <div className="accordion-inner" inert={!open}>
          <div data-guide-section-body className="border-t border-[var(--emg-border)] p-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

function readVisitedTabs(lessonId: string, initialTab: StudyGuideTab): StudyGuideTab[] {
  try {
    const raw = window.sessionStorage.getItem(`emg_guide_tabs_session_v1:${lessonId}`);
    const parsed: unknown = raw ? JSON.parse(raw) : sessionVisits.get(lessonId);
    const tabs = Array.isArray(parsed) ? parsed.filter((item): item is StudyGuideTab => GUIDE_TABS.includes(item)) : [];
    return Array.from(new Set([...tabs, initialTab]));
  } catch {
    return Array.from(new Set([...(sessionVisits.get(lessonId) ?? []), initialTab]));
  }
}

function rememberVisitedTabs(lessonId: string, tabs: StudyGuideTab[]): void {
  sessionVisits.set(lessonId, tabs);
  try { window.sessionStorage.setItem(`emg_guide_tabs_session_v1:${lessonId}`, JSON.stringify(tabs)); } catch { /* Keep the in-memory session fallback. */ }
}

function buildPlainTextNote(titleAr: string, guide: LessonStudyGuide): string {
  const lines: string[] = [
    `مذكرة الدرس: ${titleAr}`,
    "ZeroSum للمحاسبة",
    "",
    "مقدمة:",
    guide.overviewAr,
    "",
    "المفاهيم الأساسية:",
  ];

  guide.coreConcepts.forEach((c) => {
    lines.push(`- ${c.titleAr}: ${c.explanationAr}`);
    lines.push(`  مثال: ${c.practicalExampleAr}`);
  });

  lines.push("", "القواعد والمعادلات:");
  guide.keyRulesOrFormulas.forEach((r) => {
    lines.push(
      `- ${r.labelAr}${r.expressionLtr ? ` (${r.expressionLtr})` : ""}: ${r.ruleTextAr}`,
    );
  });

  lines.push("", "خطوات التطبيق:");
  guide.stepByStepMethodAr.forEach((step, idx) => {
    lines.push(`${idx + 1}. ${stripLeadNum(step)}`);
  });

  lines.push("", "أخطاء شائعة يجب تجنبها:");
  guide.commonMistakes.forEach((m) => {
    lines.push(`- الخطأ: ${m.mistakeAr}`);
    lines.push(`  السبب: ${m.whyWrongAr}`);
    lines.push(`  التصحيح: ${m.fixAr}`);
  });

  lines.push("", "ورقة المراجعة السريعة:");
  guide.cheatSheetAr.forEach((bullet) => {
    lines.push(`• ${bullet}`);
  });

  lines.push("", `موضوع البحث في الكتب المفتوحة: ${guide.tailoredResources.openBookTopicAr} (${guide.tailoredResources.openBookTopicEn})`);
  return lines.join("\n");
}

function buildSearchUrl(kind: "web" | "video", query: string): string {
  const encoded = encodeURIComponent(query);
  if (kind === "video") {
    return `https://www.youtube.com/results?search_query=${encoded}`;
  }
  return `https://www.google.com/search?q=${encoded}`;
}

function LessonStudyGuidePanelInner({
  api,
  lessonId,
  lessonTitleAr,
  guide,
  corePoints,
  defaultOpen = false,
  initialTab = "concepts",
  onGoToWorked,
}: {
  api: AppApi;
  lessonId: string;
  lessonTitleAr: string;
  guide: LessonStudyGuide;
  corePoints?: string[];
  defaultOpen?: boolean;
  initialTab?: StudyGuideTab;
  onGoToWorked?: () => void;
}) {
  const { isEn, showToast } = api;
  const videoSearchQuery = `شرح ${lessonTitleAr}${lessonTitleAr.includes("محاسب") ? "" : " محاسبة"}`;
  const [open, setOpen] = useState(defaultOpen);
  const [tab, setTab] = useState<StudyGuideTab>(initialTab);
  /* Only the first section is open at first (the first section of the requested tab). */
  const [openSections, setOpenSections] = useState<GuideSectionId[]>(() => [firstSectionOfTab(initialTab)]);
  const [copiedNote, setCopiedNote] = useState(false);
  const [copiedQueryKey, setCopiedQueryKey] = useState<string | null>(null);
  const [visited, setVisited] = useState<StudyGuideTab[]>(() => readVisitedTabs(lessonId, initialTab));
  const guideRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setTab(initialTab);
    setVisited((previous) => previous.includes(initialTab) ? previous : [...previous, initialTab]);
    const first = firstSectionOfTab(initialTab);
    setOpenSections((previous) => previous.includes(first) ? previous : [...previous, first]);
  }, [initialTab]);

  useEffect(() => {
    setOpen(defaultOpen);
  }, [defaultOpen]);

  useEffect(() => {
    rememberVisitedTabs(lessonId, visited);
  }, [lessonId, visited]);

  const sectionDomId = (id: GuideSectionId) => `guide-sec-${lessonId}-${id}`;
  const isSectionOpen = (id: GuideSectionId) => openSections.includes(id);
  const allOpen = openSections.length === GUIDE_SECTIONS.length;
  const toggleAll = () => setOpenSections(allOpen ? [] : GUIDE_SECTIONS.map((section) => section.id));

  const toggleSection = (id: GuideSectionId) => {
    const section = GUIDE_SECTIONS.find((item) => item.id === id);
    const opening = !openSections.includes(id);
    setOpenSections((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]));
    if (opening && section) {
      setTab(section.tab);
      setVisited((previous) => previous.includes(section.tab) ? previous : [...previous, section.tab]);
    }
  };

  /* The 3 pills / "next" buttons open the first section of their group and jump to it. */
  const visitTab = (next: StudyGuideTab, _scroll = false) => {
    setTab(next);
    setVisited((previous) => previous.includes(next) ? previous : [...previous, next]);
    const first = firstSectionOfTab(next);
    setOpenSections((previous) => previous.includes(first) ? previous : [...previous, first]);
    window.requestAnimationFrame(() => document.getElementById(sectionDomId(first))?.scrollIntoView({
      behavior: api.state.reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    }));
  };

  const copyTextWithFallback = async (text: string, onSuccess: () => void) => {
    try {
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(text);
      } else {
        const el = document.createElement("textarea");
        el.value = text;
        el.setAttribute("readonly", "true");
        el.style.position = "fixed";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      onSuccess();
    } catch {
      showToast(
        isEn
          ? "Could not copy automatically — please copy manually."
          : "تعذّر النسخ التلقائي — يمكنك التحديد والنسخ يدويًا.",
        "info",
      );
    }
  };

  const handleCopyNote = () => {
    copyTextWithFallback(buildPlainTextNote(lessonTitleAr, guide), () => {
      setCopiedNote(true);
      window.setTimeout(() => setCopiedNote(false), 2000);
    });
  };

  const handleCopyQuery = (key: string, text: string) => {
    copyTextWithFallback(text, () => {
      setCopiedQueryKey(key);
      window.setTimeout(() => {
        setCopiedQueryKey((prev) => (prev === key ? null : prev));
      }, 2000);
    });
  };

  const tabs: { id: StudyGuideTab; ar: string; en: string }[] = [
    { id: "concepts", ar: "الشرح", en: "Guide" },
    { id: "mistakes_cheat", ar: "الأخطاء والملخص", en: "Mistakes & Sheet" },
    { id: "resources", ar: "مصادر الدرس", en: "Resources" },
  ];

  return (
    <section ref={guideRef} className="scroll-mt-48 overflow-hidden rounded-2xl border border-[#047857]/35 bg-[var(--emg-surface)]">
      <div className="flex items-center gap-1 bg-[var(--emg-surface-alt)] pe-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex min-h-12 min-w-0 flex-1 items-center justify-between gap-2 px-3.5 py-2.5 text-start transition-colors hover:bg-[#e4eceb]"
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#047857] text-white"
              aria-hidden="true"
            >
              <BookOpen size={15} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-bold text-[var(--emg-ink)]">
                {isEn
                  ? "Complete Study Guide (Lesson Chapter)"
                  : "مذكرة الشرح الكاملة (مادة الدرس)"}
              </span>
              <span className="block truncate text-[10px] text-[var(--emg-muted)]">
                {isEn
                  ? "Concepts, rules, table, steps, mistakes & open-book sources"
                  : "شرح، قواعد، جدول، خطوات الحل، أخطاء شائعة، ومصادر الدرس"}
              </span>
            </span>
          </span>
          <ChevronDown
            size={17}
            aria-hidden="true"
            className={cn(
              "shrink-0 text-[var(--emg-brand)] transition-transform",
              open ? "rotate-180" : "rotate-0",
            )}
          />
        </button>
        <button
          type="button"
          onClick={handleCopyNote}
          aria-label={isEn ? "Copy lesson note" : "نسخ مذكرة الدرس"}
          title={isEn ? "Copy lesson note" : "نسخ مذكرة الدرس"}
          className="relative z-10 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#047857]/30 bg-transparent text-[#047857] transition hover:bg-[var(--emg-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-95"
        >
          {copiedNote ? (
            <Check size={15} aria-hidden="true" className="emg-badge-pop text-[var(--emg-success)]" />
          ) : (
            <Copy size={15} aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="accordion-body" data-open={open}>
        <div className="accordion-inner">
          <div className="space-y-3 border-t border-[var(--emg-border)] p-3.5">
            {/* Compact header bar with Copy Note */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="flex max-w-full gap-1.5 overflow-x-auto pb-1"
                role="tablist"
                aria-label={isEn ? "Study guide tabs" : "أقسام مذكرة الدرس"}
              >
                {tabs.map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => visitTab(item.id)}
                      className={cn(
                        "relative z-10 min-h-9 shrink-0 whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition-colors",
                        active
                          ? "border-[#047857] bg-[#047857] text-white"
                          : "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                      )}
                    >
                      {isEn ? item.en : item.ar}
                      {visited.includes(item.id) ? <Check size={11} aria-label={isEn ? "Visited" : "تمت الزيارة"} className="ms-1 inline-block" /> : item.id === "mistakes_cheat" || item.id === "resources" ? <span className="emg-notice-dot ms-1 inline-block h-2 w-2 rounded-full bg-[#D6AD73]" aria-label={isEn ? "Not yet visited" : "لم تزر بعد"} /> : null}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                data-testid="guide-toggle-all"
                onClick={toggleAll}
                aria-pressed={allOpen}
                className="relative z-10 inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#047857]/40 bg-white px-3 text-[11px] font-bold text-[#047857] transition-colors hover:bg-[#F2F7F6]"
              >
                <ChevronDown size={13} aria-hidden="true" className={cn("transition-transform", allOpen ? "rotate-180" : "rotate-0")} />
                {allOpen ? "اطوِ الكل" : "افتح الكل"}
              </button>
            </div>

            {/* ---------------- Accordion sections: ALL guide content stays in the page; each section folds/unfolds ---------------- */}
            <div className="space-y-2" data-testid="guide-sections">
              <GuideSection id={sectionDomId("concepts")} title={GUIDE_TITLES.concepts} open={isSectionOpen("concepts")} onToggle={() => toggleSection("concepts")}>
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
                    <RichText api={api} text={guide.overviewAr} />
                  </p>

                  <div>
                    {guide.coreConcepts.map((concept, idx) => (
                      <article
                        key={idx}
                        className="border-b border-[#EAE8E1] py-3 first:pt-1 last:border-b-0"
                      >
                        <h4 className="text-xs font-bold text-[var(--emg-brand)]">
                          <span dir="ltr" className="num-tabular">{idx + 1})</span> <AsideText text={stripLeadNum(concept.titleAr)} />
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--emg-ink)]">
                          <RichText api={api} text={concept.explanationAr} />
                        </p>
                        <p className="mt-2 border-r-2 border-[#047857]/40 bg-[#F4F8F7] px-3 py-2 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                          <span className="font-bold text-[var(--emg-success)]">
                            مثال عملي:{" "}
                          </span>
                          <RichText api={api} text={concept.practicalExampleAr} />
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              </GuideSection>
              <GuideSection id={sectionDomId("rules")} title={GUIDE_TITLES.rules} open={isSectionOpen("rules")} onToggle={() => toggleSection("rules")}>
                <div className="space-y-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
                      <ListChecks size={14} aria-hidden="true" className="text-[var(--emg-brand)]" />
                      القواعد والمعادلات الأساسية
                    </p>
                    {guide.keyRulesOrFormulas.map((rule, idx) => (
                      <div
                        key={idx}
                        className="border-b border-[#EAE8E1] py-3 last:border-b-0"
                      >
                        <p className="text-xs font-bold text-[var(--emg-ink)]">
                          <AsideText text={rule.labelAr} />
                        </p>
                        {/* 1) the rule explained in Arabic words  2) the equation alone, in an isolated LTR box */}
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                          <RichText api={api} text={rule.ruleTextAr} />
                        </p>
                        {rule.expressionLtr ? (
                          <div className="mt-2">
                            <p className="mb-1 text-[10px] font-semibold text-[var(--emg-muted)]">المعادلة:</p>
                            <FormulaBox expression={rule.expressionLtr} />
                          </div>
                        ) : null}
                        {rule.noteAr ? (
                          <p className="mt-1 text-[10px] font-semibold text-[var(--emg-muted)]">
                            ملاحظة: <RichText api={api} text={rule.noteAr} />
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              </GuideSection>
              <GuideSection id={sectionDomId("table_steps")} title={GUIDE_TITLES.table_steps} open={isSectionOpen("table_steps")} onToggle={() => toggleSection("table_steps")}>
                <div className="space-y-3">
                  {/* Merged sub-section: table & steps live inside الشرح */}
                  <div className="space-y-3">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
                      <Table2 size={14} aria-hidden="true" className="text-[var(--emg-brand)]" />
                      {isEn ? "Table & steps" : "الجدول والخطوات"}
                    </p>
                    {guide.referenceTable ? (
                      <div className="space-y-1.5">
                        <p className="text-xs font-bold text-[var(--emg-ink)]">{guide.referenceTable.titleAr}</p>
                        <div className="overflow-x-auto rounded-xl border border-[var(--emg-border)]">
                          <table className="min-w-[460px] w-full border-collapse text-start text-[11px]">
                            <thead>
                              <tr className="bg-[#047857] text-white">
                                {guide.referenceTable.columnsAr.map((col, i) => (
                                  <th key={i} className="whitespace-nowrap px-2.5 py-2 text-start font-bold"><AsideText text={col} asideClassName="font-semibold text-white/80" /></th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--emg-border)] bg-[var(--emg-surface)]">
                              {guide.referenceTable.rows.map((row, rIdx) => (
                                <tr key={rIdx} className={rIdx % 2 === 1 ? "bg-[var(--emg-surface-alt)]/60" : undefined}>
                                  {row.map((cell, cIdx) => {
                                    const isNumericParen = /^\([\d,.]+\)$|^[+-]?[\d,.]+%?$/.test(cell.trim());
                                    return (
                                      <td key={cIdx} dir={isNumericParen ? "ltr" : undefined} className={cn("num-tabular px-2.5 py-2 leading-relaxed text-[var(--emg-ink)]", isNumericParen && "money-ltr font-semibold")}>
                                        <RichText api={api} text={cell} />
                                      </td>
                                    );
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ) : null}
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-[var(--emg-ink)]">خطوات التطبيق العملي وحل أي مسألة بالترتيب</p>
                      <ol className="space-y-1.5">
                        {guide.stepByStepMethodAr.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-2 border-b border-[#EAE8E1] py-2.5 last:border-b-0">
                            <span className="relative z-10 num-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#047857] text-[10px] font-bold text-white" dir="ltr">{idx + 1}</span>
                            <p className="text-xs leading-relaxed text-[var(--emg-ink)]"><RichText api={api} text={step} /></p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#047857]/25 border-s-4 border-s-[#D6AD73] bg-[#F2F7F6] px-4 py-3">
                    <p className="text-sm font-bold text-[#0F2A26]">{isEn ? "Finished the explanation? Continue with these important tabs:" : "خلّصت الشرح؟ متقفش هنا — كمّل التبويبات المهمة دي:"}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {tabs.filter((item) => item.id !== "concepts").map((item) => <button key={item.id} type="button" onClick={() => visitTab(item.id, true)} className={cn("inline-flex min-h-10 items-center gap-1 rounded-lg border px-3 text-xs font-bold", item.id === "mistakes_cheat" ? "relative z-10 border-[#047857] bg-[#047857] text-white" : "border-[#047857]/25 bg-white text-[#047857]")}>{isEn ? item.en : item.ar}{visited.includes(item.id) ? <Check size={13} aria-hidden="true" /> : null}</button>)}
                    </div>
                  </div>
                </div>
              </GuideSection>
              <GuideSection id={sectionDomId("mistakes")} title={GUIDE_TITLES.mistakes} open={isSectionOpen("mistakes")} onToggle={() => toggleSection("mistakes")}>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#B42E2A]">
                      <AlertTriangle size={14} aria-hidden="true" />
                      أكثر 3 أخطاء شائعة في هذا الدرس
                    </p>
                    {guide.commonMistakes.map((item, idx) => (
                      <article
                        key={idx}
                        className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3 text-[11px] leading-relaxed"
                      >
                        <p className="font-bold text-[#B42E2A]">
                          {idx + 1}) <RichText api={api} text={stripLeadNum(item.mistakeAr)} />
                        </p>
                        <p className="mt-1 text-[var(--emg-ink)]">
                          <span className="font-bold text-[#B42E2A]">ليه خطأ؟ </span>
                          <RichText api={api} text={item.whyWrongAr} />
                        </p>
                        <p className="mt-1 text-[var(--emg-ink)]">
                          <span className="font-bold text-[var(--emg-success)]">
                            الصواب:{" "}
                          </span>
                          <RichText api={api} text={item.fixAr} />
                        </p>
                      </article>
                    ))}
                  </div>
                </div>
              </GuideSection>
              <GuideSection id={sectionDomId("cheat")} title={GUIDE_TITLES.cheat} open={isSectionOpen("cheat")} onToggle={() => toggleSection("cheat")}>
                <div className="space-y-3">
                  {corePoints && corePoints.length > 0 ? (
                    <div>
                      <p className="text-xs font-bold text-[var(--emg-ink)]">
                        {isEn ? "Core points" : "النقاط الأساسية"}
                      </p>
                      <ul className="mt-1.5 space-y-1.5">
                        {corePoints.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-2 border-b border-[#EAE8E1] pb-1.5 text-xs leading-relaxed text-[var(--emg-ink)] last:border-b-0">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--emg-secondary)]" aria-hidden="true" />
                            <span><RichText api={api} text={point} /></span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
                    <p className="text-xs font-bold text-[var(--emg-success)]">
                      <AsideText text="ورقة المراجعة السريعة (Cheat Sheet)" />
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {guide.cheatSheetAr.map((bullet, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs leading-relaxed text-[var(--emg-ink)]"
                        >
                          <Check
                            size={13}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-[var(--emg-success)]"
                          />
                          <span><RichText api={api} text={bullet} /></span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => visitTab("resources", true)} className="relative z-10 emg-btn emg-btn-primary text-white">{isEn ? "Next: lesson resources" : "التالي: مصادر الدرس"}</button>
                    {onGoToWorked ? <button type="button" onClick={onGoToWorked} className="emg-btn emg-btn-secondary">{isEn ? "Next: worked example" : "التالي: مثال محلول ←"}</button> : null}
                  </div>
                </div>
              </GuideSection>
              <GuideSection id={sectionDomId("resources")} title={GUIDE_TITLES.resources} open={isSectionOpen("resources")} onToggle={() => toggleSection("resources")}>
                <div className="space-y-3">
                  <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                    <p className="text-xs font-bold text-[var(--emg-ink)]">
                      موضوع هذا الدرس في الكتب والمراجع المفتوحة
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[var(--emg-brand)]">
                      <AsideText text={guide.tailoredResources.openBookTopicAr} />
                    </p>
                    <p
                      dir="ltr"
                      className="mt-0.5 text-[11px] text-[var(--emg-muted)]"
                    >
                      {guide.tailoredResources.openBookTopicEn}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[var(--emg-ink)]">
                      مصادر موثوقة مقترحة لهذا الموضوع
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {guide.tailoredResources.recommendedSourcesAr.map((src, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--emg-ink)]"
                        >
                          <BookOpen
                            size={13}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-[var(--emg-brand)]"
                          />
                          <span>
                            <span className="block font-semibold"><AsideText text={src} /></span>
                            <span className="block text-[10px] text-[var(--emg-muted)]">
                              {isEn ? "Open reference — review this lesson topic in depth." : "مرجع مفتوح — راجع موضوع هذا الدرس منه بعمق أكبر."}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Search-only safe buttons */}
                  <div className="space-y-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                    <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                      روابط بحث مباشرة لهذا الدرس فقط (تفتح بحثًا خارجيًا — ليست روابط PDF ثابتة)
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <a
                        href={buildSearchUrl("web", guide.tailoredResources.searchQueryAr)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[#047857] bg-[#047857] px-2.5 text-[11px] font-bold text-white transition-colors hover:bg-[#065F46]"
                      >
                        <Search size={13} aria-hidden="true" />
                        بحث شرح/كتاب عربي
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                      <a
                        href={buildSearchUrl("web", guide.tailoredResources.searchQueryEn)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2.5 text-[11px] font-bold text-[var(--emg-brand)] transition-colors hover:border-[var(--emg-secondary)]"
                      >
                        <Search size={13} aria-hidden="true" />
                        بحث OpenStax / EN
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    </div>

                    {/* Copyable search hints */}
                    <div className="space-y-1.5 pt-1">
                      {(
                        [
                          { key: "ar", label: "عبارة البحث بالعربية", value: guide.tailoredResources.searchQueryAr, dir: "rtl" as const },
                          { key: "en", label: "English search query", value: guide.tailoredResources.searchQueryEn, dir: "ltr" as const },
                        ] as const
                      ).map((q) => (
                        <div
                          key={q.key}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] px-2.5 py-1.5"
                        >
                          <p
                            dir={q.dir}
                            className="min-w-0 flex-1 truncate text-[10px] text-[var(--emg-muted)]"
                            title={q.value}
                          >
                            <span className="font-bold text-[var(--emg-ink)]">
                              {q.label}:{" "}
                            </span>
                            {q.value}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleCopyQuery(q.key, q.value)}
                            className="shrink-0 rounded-md border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2 py-1 text-[10px] font-bold text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]"
                          >
                            {copiedQueryKey === q.key ? "تم النسخ ✓" : "نسخ"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Keep one title-based YouTube action here, next to the worked example. */}
                  <div data-testid="lesson-youtube-search" className="space-y-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                    <h3 className="flex items-start gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
                      <Video size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-brand)]" />
                      <span>فيديوهات إضافية مقترحة (بحث YouTube)</span>
                    </h3>
                    <a
                      data-testid="lesson-youtube-search-link"
                      href={buildSearchUrl("video", videoSearchQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-normal rounded-xl border border-[#047857] bg-[#047857] px-3 py-2 text-center text-xs font-bold text-white transition-colors hover:bg-[#065F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--emg-secondary)] sm:w-auto"
                    >
                      <span>ابحث عن شرح هذا الدرس على YouTube</span>
                      <ExternalLink size={15} aria-hidden="true" className="shrink-0" />
                    </a>
                    <p data-testid="lesson-youtube-search-title" className="break-words text-[11px] leading-relaxed text-[var(--emg-muted)]" dir="rtl">بحث بعنوان: {lessonTitleAr}</p>
                    <p className="text-[10px] leading-relaxed text-[var(--emg-muted)]">يفتح نتائج بحث YouTube في تبويب جديد — ليست فيديوهات موثّقة أو معتمدة من الأكاديمية.</p>
                  </div>
                  {onGoToWorked ? <button type="button" onClick={onGoToWorked} className="relative z-10 emg-btn emg-btn-primary text-white">{isEn ? "Continue to worked example" : "انتقل للمثال المحلول ←"}</button> : null}
                </div>
              </GuideSection>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Gives every RichText inside this surface its lesson, so a term can be un-linked for that lesson only. */
export default function LessonStudyGuidePanel(props: ComponentProps<typeof LessonStudyGuidePanelInner>) {
  return (
    <RichTextLessonScope lessonId={props.lessonId}>
      <LessonStudyGuidePanelInner {...props} />
    </RichTextLessonScope>
  );
}
