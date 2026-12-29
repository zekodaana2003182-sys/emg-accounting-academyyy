import { useEffect, useState } from "react";
import {
  BookOpen,
  Briefcase,
  Calculator,
  ChevronDown,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  MonitorSmartphone,
  PenLine,
  Play,
  RefreshCcw,
  ShieldAlert,
  Table2,
} from "lucide-react";
import { cn } from "@/utils/cn";
import { ACCOUNTING_ROLES } from "@/data/accountingRoles";
import { GLOSSARY_TERMS } from "@/data/glossaryTerms";
import { TOOLS_COUNT_INCLUDING_EXCEL } from "@/data/accountingSoftware";
import { INTERVIEW_QUESTIONS } from "@/data/postGradTracks";
import { EXCEL_FORMULAS } from "@/data/excelAccountingData";
import { WORKPLACE_TEMPLATES } from "@/data/workplaceTemplates";
import RolesDirectoryView from "@/components/references/RolesDirectoryView";
import JobAdTermsView from "@/components/references/JobAdTermsView";
import GlossaryView from "@/components/references/GlossaryView";
import RoadmapIndexView from "@/components/references/RoadmapIndexView";
import AccountingSoftwareGuide from "@/components/references/AccountingSoftwareGuide";
import PostGradTracksView from "@/components/references/PostGradTracksView";
import ExcelForAccountantsGuide from "@/components/references/ExcelForAccountantsGuide";
import WorkplaceTemplatesView from "@/components/references/WorkplaceTemplatesView";
import FirstMonthHub from "@/components/home/FirstMonthHub";
import QuickCalculators from "@/components/references/QuickCalculators";
import RedFlagsPanel from "@/components/references/RedFlagsPanel";
import CvToolsPanel from "@/components/references/CvToolsPanel";
import DocumentsLibrary from "@/components/references/DocumentsLibrary";
import InterviewSimulator, { type InterviewAxis } from "@/components/references/InterviewSimulator";
import CareerLaunchPanel from "@/components/references/CareerLaunchPanel";
import type { AppApi, ReferencesSection } from "@/types/ui";

/* ==========================================================================
   Tab 3 — المراجع (References)
   24-role directory, bilingual glossary, software/Excel guides, post-grad tracks,
   interview bank & workplace templates. Horizontal scroll pills safe on 360px mobile.
   ========================================================================== */

interface ReferencesTabProps {
  api: AppApi;
  section: ReferencesSection;
  onSectionChange: (section: ReferencesSection) => void;
  onOpenLesson?: (lessonId: string) => void;
}

const SECTIONS: {
  id: ReferencesSection;
  ar: string;
  en: string;
  shortAr: string;
  shortEn: string;
  blurbAr: string;
  blurbEn: string;
  icon: typeof Briefcase;
}[] = [
  {
    id: "cycle",
    ar: "الدورة المحاسبية",
    en: "Accounting Cycle",
    shortAr: "الدورة",
    shortEn: "Cycle",
    blurbAr: "الدورة المحاسبية في شاشة واحدة وفروع المحاسبة الـ 6 — مراجعة سريعة قبل المقابلات.",
    blurbEn: "The accounting cycle on one screen plus the 6 branches — a fast pre-interview recap.",
    icon: RefreshCcw,
  },
  {
    id: "calculators",
    ar: "الحاسبات السريعة",
    en: "Quick Calculators",
    shortAr: "الحاسبات",
    shortEn: "Calculators",
    blurbAr: "5 حاسبات فورية: ضريبة القيمة المضافة، هامش الربح والإضافة، سعر البيع المستهدف، الإهلاك، ونقطة التعادل.",
    blurbEn: "5 instant calculators: VAT, margin vs markup, target price, depreciation, and break-even.",
    icon: Calculator,
  },
  {
    id: "glossary",
    ar: "المصطلحات الأساسية",
    en: "Core Terms",
    shortAr: "المصطلحات",
    shortEn: "Terms",
    blurbAr: "20 مصطلحًا محاسبيًا ثنائي اللغة للمراجعة السريعة قبل الإنترفيو — ابحث واحفظ اللي عايز تراجعه.",
    blurbEn: "20 bilingual terms for a fast pre-interview review — search and save what you want to revise.",
    icon: BookOpen,
  },
  {
    id: "excel",
    ar: "Excel العملي",
    en: "Practical Excel",
    shortAr: "Excel العملي",
    shortEn: "Excel",
    blurbAr: "أهم 12 دالة يومية للمحاسب مع أمثلة وأخطاء شائعة وتمرين اختيار الدالة الصح.",
    blurbEn: "12 essential Excel formulas with examples, common errors, and practice drills.",
    icon: Table2,
  },
  {
    id: "software",
    ar: "برامج المحاسبة",
    en: "Accounting Software",
    shortAr: "برامج المحاسبة",
    shortEn: "Software",
    blurbAr: "قارن بين أشهر برامج المحاسبة والـ ERP في مصر والخليج عشان تعرف أنسبهم لشغلك.",
    blurbEn: "Compare leading accounting and ERP systems used across Egypt and the Gulf.",
    icon: MonitorSmartphone,
  },
  {
    id: "roadmap",
    ar: "خريطة Excel",
    en: "Excel Roadmap",
    shortAr: "خريطة Excel",
    shortEn: "Roadmap",
    blurbAr: "نظرة شاملة على مهارات البرامج المحاسبية وإكسيل المطلوبة في سوق العمل.",
    blurbEn: "An overview of essential accounting software and Excel skills for the job market.",
    icon: Layers,
  },
  {
    id: "roles",
    ar: "دليل الوظائف",
    en: "Accounting Roles",
    shortAr: "دليل الوظائف",
    shortEn: "Roles",
    blurbAr: "استعرض 24 وظيفة محاسبية بمهامها اليومية وأدواتها وحدّد هدفك الوظيفي بوضوح.",
    blurbEn: "Browse 24 accounting roles with daily duties, tools, and set your career target.",
    icon: Briefcase,
  },
  {
    id: "postgrad",
    ar: "مسارات بعد التخرج وبنك الإنترفيو",
    en: "Post-Grad & Interviews",
    shortAr: "مسارات بعد التخرج",
    shortEn: "Post-Grad",
    blurbAr: "اكتشف مسارات التطوير بعد التخرج وتدرّب على أهم أسئلة الإنترفيو بإجاباتها النموذجية.",
    blurbEn: "Explore post-graduation career tracks and practice key interview questions.",
    icon: GraduationCap,
  },
  {
    id: "cv",
    ar: "تجهيز الـ CV والإنترفيو",
    en: "CV & Interview",
    shortAr: "CV والإنترفيو",
    shortEn: "CV & Interview",
    blurbAr: "فاحص الـ CV مقابل الإعلان ومحاكي الإنترفيو — جهّز نفسك قبل التقديم.",
    blurbEn: "CV vs job-ad checker and the interview simulator — get ready before applying.",
    icon: PenLine,
  },
  {
    id: "guide",
    ar: "دليل البداية والأمان",
    en: "Starter Guide & Safety",
    shortAr: "البداية والأمان",
    shortEn: "Guide & Safety",
    blurbAr: "خطة أول أسبوع في الشغل وعلامات التحذير اللي لازم تاخد بالك منها.",
    blurbEn: "Your first-week plan at work and the red flags to watch for.",
    icon: ShieldAlert,
  },
  {
    id: "templates",
    ar: "نماذج العمل",
    en: "Workplace Templates",
    shortAr: "نماذج العمل",
    shortEn: "Templates",
    blurbAr: "قوالب وقوائم مراجعة عملية جاهزة تساعدك تنظّم شغلك اليومي وملفات الإقفال.",
    blurbEn: "Practical checklists and templates to organize daily tasks and monthly closes.",
    icon: FileText,
  },
];

const ACCOUNTING_BRANCHES_6: { nameAr: string; jobAr: string; pathAr: string }[] = [
  { nameAr: "المحاسبة المالية", jobAr: "تسجيل العمليات وإعداد القوائم المالية للمستفيدين الخارجيين.", pathAr: "محاسب عام" },
  { nameAr: "محاسبة التكاليف", jobAr: "حساب تكلفة المنتج والرقابة على عناصر التكلفة والهالك.", pathAr: "تكاليف ومخازن" },
  { nameAr: "المحاسبة الإدارية", jobAr: "معلومات وموازنات داخلية تساعد الإدارة على القرار.", pathAr: "تحليل مالي" },
  { nameAr: "محاسبة الضرائب", jobAr: "ضريبة القيمة المضافة VAT والخصم والإضافة والإقرارات والفحص مع مصلحة الضرائب المصرية وفق النسبة السارية.", pathAr: "ضرائب ومراجعة" },
  { nameAr: "المحاسبة الحكومية", jobAr: "محاسبة الجهات الحكومية والموازنة العامة للدولة.", pathAr: "محاسب عام" },
  { nameAr: "المراجعة الخارجية", jobAr: "فحص مستقل للقوائم وإبداء رأي فني محايد عليها.", pathAr: "ضرائب ومراجعة" },
];

const VIDEO_LINK_GROUPS: { titleAr: string; links: { labelAr: string; url: string }[] }[] = [
  {
    titleAr: "تأسيس: الربح والكاش والمعادلة المحاسبية",
    links: [
      { labelAr: "أحمد أبو زيد — المحاضرة الأولى (فهم المحاسبة قبل القيود)", url: "https://www.youtube.com/watch?v=ilge57WKuz8" },
      { labelAr: "moneytalks_info — الميزانية في 4 دقائق (الأنشطة الثلاثة ومثال مصروف الجيب)", url: "https://www.youtube.com/watch?v=9LFRVooLuv8" },
    ],
  },
  {
    titleAr: "قيود وأستاذ وميزان مراجعة وفروع المحاسبة",
    links: [
      { labelAr: "Mohammed A.Hassan — دورة مبادئ المحاسبة المالية (القائمة الكاملة)", url: "https://www.youtube.com/playlist?list=PLySiPMvmEyCTG5EThKH8s6mHTYkctPsj8" },
      { labelAr: "Mohammed A.Hassan — فروع المحاسبة الـ 6", url: "https://www.youtube.com/watch?v=7FYCg_S_ZYc" },
      { labelAr: "Mohammed A.Hassan — الدورة المحاسبية والدورة المستندية", url: "https://www.youtube.com/watch?v=E5PdALBJrBk" },
      { labelAr: "Mohammed A.Hassan — ميزان المراجعة وأنواعه وفوائده", url: "https://www.youtube.com/watch?v=MoutOmUM8NU" },
      { labelAr: "محاسبة أونلاين — المحاضرة الأولى (الحساب العام والفرعي وطبيعة الحسابات)", url: "https://www.youtube.com/watch?v=Nn_dCEm6ZiY" },
    ],
  },
  {
    titleAr: "قوائم مالية ورواتب وضرائب",
    links: [
      { labelAr: "محاسبة أونلاين — المحاسبة المالية من الصفر بالترتيب (القائمة المرتّبة)", url: "https://www.youtube.com/playlist?list=PLu_thiusDzq94YSQw43pt-PaXOkD2mq_D" },
      { labelAr: "محاسبة أونلاين — الكورس التجميعي في 4 ساعات (القوائم + الرواتب + الضرائب)", url: "https://www.youtube.com/watch?v=K2ELU0gfkYI" },
    ],
  },
];

type ReferenceGroup = "technical" | "ready" | "jobs";

const REFERENCE_GROUPS: { id: ReferenceGroup; ar: string; en: string; icon: typeof Briefcase }[] = [
  { id: "technical", ar: "المرجع الفني", en: "Technical Reference", icon: BookOpen },
  { id: "ready", ar: "جاهز للشغل", en: "Job Ready", icon: FileText },
  { id: "jobs", ar: "الوظائف", en: "Careers", icon: Briefcase },
];

const SECTION_GROUP: Record<ReferencesSection, ReferenceGroup> = {
  cycle: "technical",
  calculators: "technical",
  glossary: "technical",
  roadmap: "technical",
  software: "technical",
  excel: "technical",
  templates: "ready",
  cv: "ready",
  guide: "ready",
  roles: "jobs",
  postgrad: "jobs",
};

const CYCLE_STEPS_AR = [
  "مستند مؤيّد",
  "تحليل العملية",
  "قيد اليومية",
  "الترحيل للأستاذ",
  "ميزان المراجعة",
  "التسويات الجردية",
  "القوائم المالية",
  "قيود الإقفال",
];
const CYCLE_STEPS_EN = [
  "Source document",
  "Analyze",
  "Journal entry",
  "Post to ledger",
  "Trial balance",
  "Adjustments",
  "Financial statements",
  "Closing entries",
];

export default function ReferencesTab({
  api,
  section,
  onSectionChange,
  onOpenLesson,
}: ReferencesTabProps) {
  const { isEn } = api;
  const [branchesOpen, setBranchesOpen] = useState(false);
  const [videosOpen, setVideosOpen] = useState(false);
  const [weakestAxis, setWeakestAxis] = useState<InterviewAxis | null>(null);
  const [interviewRoleId, setInterviewRoleId] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<ReferenceGroup>(() => SECTION_GROUP[section]);
  /* The job-ready sub-tab follows the URL (#references/cv · templates · guide). */
  const readyTab: "cv" | "docs" | "guide" = section === "cv" ? "cv" : section === "guide" ? "guide" : "docs";

  /* External jumps (for example from My Profile) always land in the right group. */
  useEffect(() => {
    setActiveGroup(SECTION_GROUP[section]);
  }, [section]);

  const activeMeta = SECTIONS.find((item) => item.id === section) ?? SECTIONS[0];
  const groupSections = SECTIONS.filter((item) => SECTION_GROUP[item.id] === activeGroup);

  return (
    <div className="space-y-4">
      <header className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-secondary)]">
              <BookOpen size={13} aria-hidden="true" />
              {isEn ? "References" : "المراجع"}
            </p>
            <h1 className="mt-1 text-xl font-bold text-[var(--emg-ink)] sm:text-2xl">
              {isEn ? "Accounting reference library" : "مكتبة المراجع المحاسبية"}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "A complete, searchable reference: 24 roles, 20 bilingual terms, and the software & Excel roadmap. Everything is stored locally in this browser."
                : "مرجع بحثي كامل: 24 وظيفة، و20 مصطلحًا محاسبيًا ثنائي اللغة، و27 مصطلح إعلانات توظيف، وخريطة البرامج وExcel. كل البيانات محفوظة محليًا في المتصفح."}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="emg-badge emg-badge-gold">
              <Briefcase size={11} aria-hidden="true" />
              <span className="num-tabular" dir="ltr">
                {ACCOUNTING_ROLES.length}
              </span>
              {isEn ? "roles" : "وظائف"}
            </span>
            <span className="emg-badge">
              <BookOpen size={11} aria-hidden="true" />
              <span className="num-tabular" dir="ltr">
                {GLOSSARY_TERMS.length}
              </span>
              {isEn ? "accounting terms" : "مصطلح محاسبي"}
            </span>
            <span className="emg-badge">
              <MonitorSmartphone size={11} aria-hidden="true" />
              <span className="num-tabular" dir="ltr">
                {TOOLS_COUNT_INCLUDING_EXCEL}
              </span>
              {isEn ? "tools incl. Excel" : TOOLS_COUNT_INCLUDING_EXCEL >= 11 ? "أداة شاملة Excel" : "أدوات شاملة Excel"}
            </span>
            <span className="emg-badge">
              <GraduationCap size={11} aria-hidden="true" />
              <span className="num-tabular" dir="ltr">
                {INTERVIEW_QUESTIONS.length}
              </span>
              {isEn ? "Q&As" : "سؤال"}
            </span>
            <span className="emg-badge">
              <Table2 size={11} aria-hidden="true" />
              <span className="num-tabular" dir="ltr">
                {EXCEL_FORMULAS.length}
              </span>
              Excel
            </span>
            <span className="emg-badge">
              <FileText size={11} aria-hidden="true" />
              <span className="num-tabular" dir="ltr">
                {WORKPLACE_TEMPLATES.length}
              </span>
              {isEn ? "templates" : "نماذج"}
            </span>
          </div>
        </div>

        {/* Three clean groups: technical reference, job ready, careers */}
        <div className="mt-4 grid grid-cols-3 gap-1.5" role="tablist" aria-label={isEn ? "Reference groups" : "مجموعات المراجع"}>
          {REFERENCE_GROUPS.map((group) => {
            const GroupIcon = group.icon;
            const active = activeGroup === group.id;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveGroup(group.id);
                  const first = SECTIONS.find((item) => SECTION_GROUP[item.id] === group.id);
                  if (first && SECTION_GROUP[section] !== group.id) onSectionChange(first.id);
                }}
                className={cn(
                  "relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                  active
                    ? "border-[#047857] bg-[#047857] text-white"
                    : "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-ink)] hover:border-[#047857]/40",
                )}
              >
                <GroupIcon size={14} aria-hidden="true" className={cn("shrink-0", active && "emg-pop")} />
                <span className="whitespace-nowrap">{isEn ? group.en : group.ar}</span>
              </button>
            );
          })}
        </div>

        {/* Horizontal scroll sub-tab pills — crisp & safe on 360px mobile */}
        <div
          className="mt-3 flex gap-1.5 overflow-x-auto pb-1"
          role="tablist"
          aria-label={isEn ? "Reference sections" : "أقسام المراجع"}
        >
          {activeGroup === "ready" ? (
            (
              [
                { id: "cv" as const, ar: "تجهيز الـ CV والإنترفيو", en: "CV & Interview", shortAr: "CV والإنترفيو", shortEn: "CV & Interview", Icon: PenLine },
                { id: "docs" as const, ar: "المستندات والنماذج", en: "Documents & Templates", shortAr: "المستندات", shortEn: "Documents", Icon: FileText },
                { id: "guide" as const, ar: "دليل البداية والأمان", en: "Starter Guide & Safety", shortAr: "البداية والأمان", shortEn: "Guide & Safety", Icon: ShieldAlert },
              ]
            ).map((item) => {
              const active = readyTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSectionChange(item.id === "cv" ? "cv" : item.id === "guide" ? "guide" : "templates")}
                  className={cn(
                    "relative z-10 inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors",
                    active
                      ? "border-[#047857] bg-[#047857] text-white"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                  )}
                >
                  <item.Icon size={14} aria-hidden="true" className={cn("shrink-0", active && "emg-pop")} />
                  <span className="hidden whitespace-nowrap sm:inline">
                    {isEn ? item.en : item.ar}
                  </span>
                  <span className="whitespace-nowrap sm:hidden">
                    {isEn ? item.shortEn : item.shortAr}
                  </span>
                </button>
              );
            })
          ) : (
            groupSections.map((item) => {
            const Icon = item.icon;
            const active = item.id === section;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSectionChange(item.id)}
                className={cn(
                  "relative z-10 inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition-colors",
                  active
                    ? "border-[#047857] bg-[#047857] text-white"
                    : "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                )}
              >
                <Icon size={14} aria-hidden="true" className={cn("shrink-0", active && "emg-pop")} />
                <span className="hidden whitespace-nowrap sm:inline">
                  {isEn ? item.en : item.ar}
                </span>
                <span className="whitespace-nowrap sm:hidden">
                  {isEn ? item.shortEn : item.shortAr}
                </span>
              </button>
            );
          })
          )}
        </div>
      </header>

      {/* Job-ready group: exactly ONE sub-tab is visible at a time */}
      {activeGroup === "ready" && readyTab === "cv" ? (
        <>
          <CvToolsPanel api={api} />
          <InterviewSimulator
            api={api}
            onWeakestKnown={(axis, roleId) => {
              setWeakestAxis(axis);
              setInterviewRoleId(roleId);
            }}
            onOpenLesson={onOpenLesson}
          />
        </>
      ) : null}
      {activeGroup === "ready" && readyTab === "docs" ? (
        <>
          <section className="emg-card emg-card-pad space-y-3">
            <div>
              <h2 className="text-base font-bold text-[var(--emg-ink)]">
                {isEn ? "Practical desk tools" : "قسم عملي على المكتب"}
              </h2>
              <p className="mt-1 max-w-[52ch] text-xs leading-relaxed text-[var(--emg-muted)]">
                {isEn
                  ? "What to do with the paper in your hand, and how theory maps to desk work."
                  : "أعمل إيه في الورقة اللي في إيدي؟ وإزاي اللي درسته بيتحول لشغل فعلي على المكتب."}
              </p>
            </div>
            <FirstMonthHub api={api} cardIds={["documents", "translator"]} embedded />
          </section>
          <DocumentsLibrary api={api} />
          <WorkplaceTemplatesView api={api} />
        </>
      ) : null}
      {activeGroup === "ready" && readyTab === "guide" ? (
        <>
          <CareerLaunchPanel
            api={api}
            weakestAxis={weakestAxis}
            interviewRoleId={interviewRoleId}
            onOpenLesson={onOpenLesson}
          />
          <RedFlagsPanel api={api} />
        </>
      ) : null}

      {/* Technical group: exactly ONE sub-tab is visible at a time */}
      {activeGroup === "technical" && section === "cycle" ? (
        <>
      <section className="emg-card emg-card-pad space-y-2.5">
        <h2 className="text-base font-bold text-[var(--emg-ink)]">
          {isEn ? "The accounting cycle on one screen" : "الدورة المحاسبية في شاشة واحدة"}
        </h2>
        <p className="text-[11px] leading-relaxed text-[var(--emg-muted)]">
          {isEn ? "A fast pre-interview recap of the full cycle." : "مراجعة سريعة قبل المقابلات لخطوات الدورة كاملة."}
        </p>
        <ol className="flex flex-wrap items-center gap-1.5">
          {(isEn ? CYCLE_STEPS_EN : CYCLE_STEPS_AR).map((step, index, steps) => (
            <li key={step} className="flex items-center gap-1.5">
              <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-3 text-[11px] font-bold text-[var(--emg-ink)]">
                <span className="num-tabular flex h-5 w-5 items-center justify-center rounded-full bg-[#047857] text-[10px] font-bold text-white" dir="ltr">
                  {index + 1}
                </span>
                {step}
              </span>
              {index < steps.length - 1 ? (
                <span aria-hidden="true" className="text-[var(--emg-muted)]">←</span>
              ) : null}
            </li>
          ))}
        </ol>
      </section>

      {/* Collapsed: the 6 accounting branches, each tagged to its core career path */}
      <section className="emg-card overflow-hidden">
        <button
          type="button"
          onClick={() => setBranchesOpen((value) => !value)}
          aria-expanded={branchesOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
        >
          <span className="text-sm font-bold text-[var(--emg-ink)]">
            {isEn ? "The 6 branches of accounting" : "فروع المحاسبة الـ 6"}
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn("shrink-0 text-[var(--emg-muted)] transition-transform", branchesOpen ? "rotate-180" : "rotate-0")}
          />
        </button>
        <div className="accordion-body" data-open={branchesOpen}>
          <div className="accordion-inner">
            <div className="overflow-x-auto border-t border-[var(--emg-border)]">
              <table className="w-full min-w-[520px] border-collapse text-start text-[11px]">
                <thead>
                  <tr className="bg-[#047857] text-white">
                    <th className="whitespace-nowrap px-3 py-2 text-start font-bold">{isEn ? "Branch" : "الفرع"}</th>
                    <th className="whitespace-nowrap px-3 py-2 text-start font-bold">{isEn ? "What it does" : "وظيفته"}</th>
                    <th className="whitespace-nowrap px-3 py-2 text-start font-bold">{isEn ? "Career path in My Profile" : "مسار ملفي"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--emg-border)]">
                  {ACCOUNTING_BRANCHES_6.map((branch) => (
                    <tr key={branch.nameAr}>
                      <td className="whitespace-nowrap px-3 py-2 font-bold text-[var(--emg-ink)]">{branch.nameAr}</td>
                      <td className="px-3 py-2 leading-relaxed text-[var(--emg-muted)]">{branch.jobAr}</td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <button
                          type="button"
                          onClick={() => api.openTab("profile")}
                          className="cursor-pointer rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-brand)] transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                        >
                          {branch.pathAr}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Collapsed: verified video links grouped by level (cycle tab only) */}
      <section className="emg-card overflow-hidden">
        <button
          type="button"
          onClick={() => setVideosOpen((value) => !value)}
          aria-expanded={videosOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-start transition hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
        >
          <span className="flex items-center gap-2 text-sm font-bold text-[var(--emg-ink)]">
            <Play size={16} aria-hidden="true" className="text-[var(--emg-brand)]" />
            {isEn ? "Verified video links" : "روابط فيديو موثّقة"}
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn("shrink-0 text-[var(--emg-muted)] transition-transform", videosOpen ? "rotate-180" : "rotate-0")}
          />
        </button>
        <div className="accordion-body" data-open={videosOpen}>
          <div className="accordion-inner">
            <div className="space-y-3 border-t border-[var(--emg-border)] p-3.5">
              {VIDEO_LINK_GROUPS.map((group) => (
                <div key={group.titleAr} className="space-y-1.5">
                  <p className="text-[11px] font-bold text-[var(--emg-muted)]">{group.titleAr}</p>
                  {group.links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-10 items-start justify-between gap-2 rounded-xl border border-[var(--emg-border)] bg-white px-3 py-2 transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                    >
                      <span className="min-w-0">
                        <span className="block text-[11px] font-bold leading-relaxed text-[var(--emg-brand)]">{link.labelAr}</span>
                        <span className="block text-[10px] leading-relaxed text-[var(--emg-muted)]">
                          {isEn ? "External YouTube video — opens in a new tab." : "فيديو خارجي على YouTube — يفتح في تبويب جديد."}
                        </span>
                      </span>
                      <ExternalLink size={12} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--emg-brand)]" />
                    </a>
                  ))}
                </div>
              ))}
              <p className="text-[10px] leading-relaxed text-[var(--emg-muted)]">
                {isEn
                  ? "Note: terms in the moneytalks_info video are in Algerian/French dialect: التثبيتات = الأصول الثابتة، الإهتلاك = الإهلاك، الاستغلال = التشغيل."
                  : "ملاحظة: المصطلحات في فيديو moneytalks_info باللهجة الجزائرية/الفرنسية: التثبيتات = الأصول الثابتة، الإهتلاك = الإهلاك، الاستغلال = التشغيل."}
              </p>
            </div>
          </div>
        </div>
      </section>

        </>
      ) : null}

      {/* Technical sub-tabs: exactly one panel under the sub-tab bar */}
      {activeGroup === "technical" && section === "calculators" ? (
        <QuickCalculators api={api} description={isEn ? activeMeta.blurbEn : activeMeta.blurbAr} />
      ) : null}
      {activeGroup === "technical" && section === "glossary" ? (
        <GlossaryView api={api} />
      ) : null}
      {activeGroup === "technical" && section === "excel" ? (
        <ExcelForAccountantsGuide api={api} />
      ) : null}
      {activeGroup === "technical" && section === "software" ? (
        <AccountingSoftwareGuide api={api} />
      ) : null}
      {activeGroup === "technical" && section === "roadmap" ? (
        <RoadmapIndexView api={api} />
      ) : null}

      {/* Active section concise 1-line intro (unboxed, airy) */}
      {!(activeGroup === "technical" && section === "calculators") ? (
        <div className="px-1">
          <h2 className="text-base font-bold text-[var(--emg-ink)]">
            {isEn ? activeMeta.en : activeMeta.ar}
          </h2>
          <p className="mt-1 max-w-[46ch] text-xs leading-relaxed text-slate-600 sm:text-[13px]">
            {isEn ? activeMeta.blurbEn : activeMeta.blurbAr}
          </p>
        </div>
      ) : null}

      {section === "roles" ? (
        <>
          <JobAdTermsView api={api} />
          <RolesDirectoryView api={api} onOpenLesson={onOpenLesson} />
        </>
      ) : section === "postgrad" ? (
        <PostGradTracksView api={api} onOpenLesson={onOpenLesson} />
      ) : null}
    </div>
  );
}
