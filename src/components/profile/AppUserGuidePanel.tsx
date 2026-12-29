import { useCallback, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ClipboardCopy,
  Compass,
  Database,
  FileText,
  GraduationCap,
  HelpCircle,
  Layers,
  MonitorSmartphone,
  Play,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Table2,
  X,
} from "lucide-react";
import { ACCOUNTING_ROLES } from "@/data/accountingRoles";
import { TOOLS_COUNT_INCLUDING_EXCEL } from "@/data/accountingSoftware";
import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";
import {
  EXCEL_DRILLS,
  EXCEL_ERRORS,
  EXCEL_FORMULAS,
} from "@/data/excelAccountingData";
import { GLOSSARY_TERMS } from "@/data/glossaryTerms";
import { CAREER_TRACKS, INTERVIEW_QUESTIONS } from "@/data/postGradTracks";
import { WORKPLACE_TEMPLATES } from "@/data/workplaceTemplates";
import { copyPlainText } from "@/utils/careerChecklist";
import { cn } from "@/utils/cn";
import type { AppApi, ReferencesSection, TabId } from "@/types/ui";

/* ==========================================================================
   AppUserGuidePanel — Comprehensive interactive "دليل الاستخدام الكامل"
   - Explains every feature, exact location, and step-by-step usage with
     working quick-jump buttons ("روح لها الآن").
   - ALL React hooks strictly ABOVE every early return.
   - Zero external URLs, zero Unicode bold, Latin numerals only, crisp 360px.
   ========================================================================== */

type GuideSectionId = "start" | "lessons" | "lab_refs" | "progress_faq";

interface AppUserGuidePanelProps {
  api: AppApi;
  onOpenLesson?: (lessonId: string) => void;
  onJumpToTab?: (tab: TabId) => void;
  onJumpToReferences?: (section: ReferencesSection) => void;
}

interface GuideFaqItem {
  id: string;
  qAr: string;
  aAr: string;
}

const GUIDE_FAQS: GuideFaqItem[] = [
  {
    id: "faq_privacy",
    qAr: "ليه كل بياناتي مش بتظهر لصاحبي على موبايله؟",
    aAr: "لأن الأكاديمية شغالة محليًا 100% داخل متصفح جهازك فقط (بدون تسجيل دخول إجباري؛ والحساب السحابي اختياري لمزامنة التقدّم بين أجهزتك). كل متعلم له نسخته الخاصة المحفوظة على جهازه فقط، ولو حابب تشارك تقدّمك مع مدرب أو صديق تقدر تنسخ «ملخص التقدّم» من تبويب ملفي.",
  },
  {
    id: "faq_level1",
    qAr: "هل أقدر أبدأ من Level 1 على طول من غير ما أضيع وقت في البداية؟",
    aAr: "أيوة! لو اخترت مسار «خريج وناسي» هيوديك مباشرة إلى Level 1 مع إبقاء Level 0 متاحًا كمراجعة سريعة اختيارية. وكمان تقدر تفتح أي درس بحرية أو تغيّر مسارك في أي وقت من «ملفي».",
  },
  {
    id: "faq_transfer",
    qAr: "إزاي أرجّع تقدّمي لو غيرت موبايلي أو مسحت بيانات المتصفح؟",
    aAr: "قبل ما تغيّر الجهاز أو تمسح الكاش، افتح تبويب «ملفي» -> «النسخ الاحتياطي والإعدادات» -> اضغط «تصدير نسخة احتياطية JSON» واحفظ الملف في مكان آمن. على الجهاز الجديد افتح نفس القسم واضغط «استيراد نسخة احتياطية JSON» واسترجع كل دروسك والمحاكي وقوائمك.",
  },
  {
    id: "faq_error",
    qAr: "لو ظهرتلي شاشة خطأ فجأة أعمل إيه؟",
    aAr: "اضغط زر «إعادة تحميل القسم» أو حدّث الصفحة (Refresh) — بياناتك محفوظة بأمان في المتصفح ومش بتتمسح بسبب خطأ عرض. ولو المشكلة اتكررت، صدّر نسخة احتياطية JSON أولًا من «ملفي» ثم راجع المتصفح أو جرّب متصفحًا حديثًا.",
  },
];

const FIRST_LESSON_ID = "lesson_0_profit_cash";

function buildPlainGuideText(counts: {
  lessons: number;
  roles: number;
  tracks: number;
  software: number;
  interviews: number;
  excelFormulas: number;
  templates: number;
  glossary: number;
}): string {
  return [
    "دليل الاستخدام الكامل — منصة ZeroSum المحاسبية",
    "",
    "1) خريطة التبويبات الأربعة (أسفل الشاشة على الموبايل):",
    "- رحلتي: نقطة البداية اليومية، بطاقة درسك التالي، المسار الكامل (52 درسًا)، تركيز مسارك الوظيفي، والمراجعة السريعة.",
    "- المعمل: محاكي شركة EMG Trading (18 مهمة عملية من القيود حتى الإقفال والقوائم المالية).",
    `- المراجع: دليل الوظائف (${counts.roles}) ومسارات ما بعد التخرج (${counts.tracks}) والملفات المهنية، القاموس (${counts.glossary})، برامج المحاسبة (${counts.software})، بنك الإنترفيو (${counts.interviews})، Excel العملي (${counts.excelFormulas} دالة)، ونماذج العمل (${counts.templates}).`,
    "- ملفي: لوحة تقدّمك، المراجعة الشاملة والامتحان النهائي الموحّد (45 سؤالًا / 60 دقيقة)، تبديل المسار والوظيفة المستهدفة، والنسخ الاحتياطي JSON.",
    "",
    "2) اختيار المسار:",
    "- من الصفر: يبدأ من Level 0 بإيقاع تدريجي هادئ.",
    "- خريج وناسي: يبدأ مباشرة من Level 1 لتنشيط سريع مع إبقاء Level 0 اختياريًا.",
    "- يمكنك التبديل في أي وقت من تبويب ملفي بدون مسح أي تقدّم.",
    "",
    `3) طريقة المذاكرة داخل أي درس (${counts.lessons} درس):`,
    "- بدّل في أعلى الدرس بين وضع المبتدئ والوضع السريع.",
    "- افتح مذكرة الشرح الكاملة (3 أقسام: الشرح ويشمل الجدول والخطوات، الأخطاء والملخص، مصادر الدرس + زر نسخ).",
    "- اتبع تسلسل الإتقان: مثال محلول -> مثال موجّه -> مهمتان مستقلتان (قاعدة الإتقان الحقيقية 2/2).",
    "- استخدم أزرار البحث الذكي للوصول السريع لمصادر يوتيوب وOpenStax وAccountingCoach والمصادر العربية.",
    "",
    "4) الحفظ والنسخ الاحتياطي:",
    "- كل البيانات محفوظة محليًا داخل متصفحك، والحساب السحابي اختياري لمزامنة تقدّمك بين أجهزتك.",
    "- احمِ تقدّمك دوريًا عبر تصدير نسخة احتياطية JSON من تبويب ملفي، واستعدها عبر استيراد JSON على أي جهاز جديد.",
    "",
    "5) أسئلة شائعة:",
    ...GUIDE_FAQS.map((f) => `- س: ${f.qAr}\n  ج: ${f.aAr}`),
  ].join("\n");
}

export default function AppUserGuidePanel({
  api,
  onOpenLesson,
  onJumpToTab,
  onJumpToReferences,
}: AppUserGuidePanelProps) {
  const { openTab, openReferencesSection, showToast } = api;
  const [section, setSection] = useState<GuideSectionId>("start");
  const [query, setQuery] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string | null>(GUIDE_FAQS[0].id);
  const [copied, setCopied] = useState(false);

  const goTab = useCallback(
    (tab: TabId) => {
      if (onJumpToTab) {
        onJumpToTab(tab);
      } else {
        openTab(tab);
      }
    },
    [onJumpToTab, openTab],
  );

  const goRefs = useCallback(
    (refSection: ReferencesSection) => {
      if (onJumpToReferences) {
        onJumpToReferences(refSection);
      } else {
        openReferencesSection(refSection);
      }
    },
    [onJumpToReferences, openReferencesSection],
  );

  const counts = useMemo(
    () => ({
      lessons: ALL_AVAILABLE_LESSONS.length,
      roles: ACCOUNTING_ROLES.length,
      tracks: CAREER_TRACKS.length,
      software: TOOLS_COUNT_INCLUDING_EXCEL,
      interviews: INTERVIEW_QUESTIONS.length,
      excelFormulas: EXCEL_FORMULAS.length,
      excelErrors: EXCEL_ERRORS.length,
      excelDrills: EXCEL_DRILLS.length,
      templates: WORKPLACE_TEMPLATES.length,
      glossary: GLOSSARY_TERMS.length,
    }),
    [],
  );

  const sectionTabs = useMemo(
    () => [
      { id: "start" as const, label: "البداية والخريطة", icon: Compass },
      {
        id: "lessons" as const,
        label: `المذاكرة والدروس (${counts.lessons} درس)`,
        icon: BookOpen,
      },
      {
        id: "lab_refs" as const,
        label: "المعمل والمراجع والمسارات",
        icon: Layers,
      },
      {
        id: "progress_faq" as const,
        label: "تقدّمك والحفظ والأسئلة الشائعة",
        icon: ShieldCheck,
      },
    ],
    [counts.lessons],
  );

  const normalizedQuery = query.trim().toLowerCase();

  const matchesSearch = useCallback(
    (text: string) => {
      if (!normalizedQuery) return true;
      return text.toLowerCase().includes(normalizedQuery);
    },
    [normalizedQuery],
  );

  const filteredFaqs = useMemo(
    () => GUIDE_FAQS.filter((item) => matchesSearch(`${item.qAr} ${item.aAr}`)),
    [matchesSearch],
  );

  const handleCopyGuide = useCallback(async () => {
    const text = buildPlainGuideText(counts);
    const ok = await copyPlainText(text);
    if (ok) {
      setCopied(true);
      showToast("تم نسخ دليل الاستخدام ✓", "success");
      window.setTimeout(() => setCopied(false), 2600);
    } else {
      showToast("تعذّر النسخ التلقائي في هذا المتصفح.", "error");
    }
  }, [counts, showToast]);

  const tabMapCards = useMemo(
    () => [
      {
        tab: "home" as const,
        title: "رحلتي",
        icon: Compass,
        desc: "نقطة البداية اليومية: بطاقة درسك التالي، خريطة الـ 52 درسًا، تركيز مسارك الوظيفي، قاعدة الإتقان، والمراجعة السريعة.",
        cta: "روح لرحلتي الآن",
      },
      {
        tab: "workspace" as const,
        title: "المعمل",
        icon: Layers,
        desc: "محاكي شركة EMG Trading العملي (18 مهمة)، دفتر اليومية، الأستاذ العام، ميزان المراجعة، والقوائم المالية.",
        cta: "روح للمعمل الآن",
      },
      {
        tab: "references" as const,
        title: "المراجع",
        icon: BookOpen,
        desc: `مكتبتك الكاملة: ${counts.roles} وظيفة + ${counts.tracks} مسارات بملفها المهني، ${counts.glossary} مصطلحًا، ${counts.software} ${counts.software >= 11 ? "أداة" : "أدوات"} شاملة Excel، ${counts.interviews} سؤال إنترفيو، Excel، و${counts.templates} نماذج عمل.`,
        cta: "روح للمراجع الآن",
      },
      {
        tab: "profile" as const,
        title: "ملفي",
        icon: SlidersHorizontal,
        desc: "لوحة تقدّمك، المراجعة الشاملة والامتحان النهائي الموحّد (45 سؤالًا / 60 دقيقة)، تبديل مسار البداية والوظيفة المستهدفة، وتصدير/استيراد JSON.",
        cta: "أنت في ملفي الآن",
      },
    ],
    [counts],
  );

  const refTools = useMemo(
    () => [
      {
        section: "roles" as const,
        title: `دليل الوظائف (${counts.roles} وظيفة) + ملف المسار الكامل`,
        icon: Briefcase,
        desc: "افتح أي وظيفة لعرض ملف المسار الكامل: الروتين اليومي والأسبوعي والشهري، أكواد CoA ودوال Excel، تقدّم الدروس X / Y، السلّم الوظيفي، خطة أول 90 يوم، وزر «اعتمد كمساري الوظيفي المستهدف».",
        cta: "افتح الوظائف",
      },
      {
        section: "postgrad" as const,
        title: `مسارات ما بعد التخرج (${counts.tracks}) + بنك الإنترفيو (${counts.interviews} سؤال)`,
        icon: GraduationCap,
        desc: "خطط ما بعد التخرج مع نظرة أمينة على الشهادات، وبنك أسئلة الإنترفيو بإجابات نموذجية وتنبيه الفخاخ وتتبع ذاتي.",
        cta: "افتح بعد التخرج",
      },
      {
        section: "glossary" as const,
        title: `القاموس المحاسبي (${counts.glossary} مصطلحًا)`,
        icon: BookOpen,
        desc: "مصطلحات ثنائية اللغة (عربي/إنجليزي) مع إمكانية إضافتها لطابور المراجعة السريعة.",
        cta: "افتح القاموس",
      },
      {
        section: "roadmap" as const,
        title: "خريطة البرامج وExcel + دليل الحسابات وخريطة أول شهر",
        icon: Sparkles,
        desc: "من قسم «البرامج وExcel» في المراجع تتابع الترتيب المقترح للتعلم، ومن «رحلتي» تفتح خريطة أول شهر (في مسار العمل الفعلي أو ما قبل التوظيف).",
        cta: "افتح الخريطة",
      },
      {
        section: "software" as const,
        title: `برامج المحاسبة (${counts.software} ${counts.software >= 11 ? "أداة" : "أدوات"} شاملة Excel)`,
        icon: MonitorSmartphone,
        desc: "دليل مقارن لأشهر برامج المحاسبة والـ ERP في السوق العربي ومناسبتها لكل حجم شركة ووظيفة.",
        cta: "افتح البرامج",
      },
      {
        section: "excel" as const,
        title: `دليل Excel العملي (${counts.excelFormulas} دالة)`,
        icon: Table2,
        desc: `يتضمن ${counts.excelFormulas} دالة محاسبية عملية + ${counts.excelErrors} أخطاء شائعة + خطوات PivotTable + ${counts.excelDrills} تدريبات تطبيقية.`,
        cta: "افتح Excel",
      },
      {
        section: "templates" as const,
        title: `نماذج العمل الجاهزة (${counts.templates} نماذج)`,
        icon: FileText,
        desc: "قوالب عملية قابلة للنسخ مع قوائم تحقق محفوظة محليًا (إقفال الشهر، جرد الخزينة، تسوية العهدة، المطابقة الثلاثية، مراسلات العملاء والموردين).",
        cta: "افتح النماذج",
      },
    ],
    [counts],
  );

  const visibleTabMapCards = useMemo(
    () => tabMapCards.filter((card) => matchesSearch(`${card.title} ${card.desc}`)),
    [tabMapCards, matchesSearch],
  );

  const visibleRefTools = useMemo(
    () => refTools.filter((tool) => matchesSearch(`${tool.title} ${tool.desc}`)),
    [refTools, matchesSearch],
  );

  const searchActive = normalizedQuery.length > 0;

  return (
    <div className="space-y-3">
      {/* Search + Copy Toolbar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
          />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث داخل الدليل (مثل: JSON، إنترفيو، Excel، الوضع السريع)..."
            aria-label="بحث في دليل الاستخدام"
            className="emg-input pe-9 text-xs"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="مسح البحث"
              className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--emg-muted)] hover:bg-[var(--emg-surface-alt)]"
            >
              <X size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleCopyGuide}
          className="emg-btn emg-btn-secondary min-h-11 shrink-0 px-3 text-xs"
        >
          {copied ? (
            <Check size={14} aria-hidden="true" />
          ) : (
            <ClipboardCopy size={14} aria-hidden="true" />
          )}
          {copied ? "تم النسخ ✓" : "نسخ دليل الاستخدام"}
        </button>
      </div>

      {/* Compact Section Pills (safe on 360px mobile) */}
      <div
        className="flex gap-1.5 overflow-x-auto pb-1"
        role="tablist"
        aria-label="أقسام دليل الاستخدام"
      >
        {sectionTabs.map((item) => {
          const Icon = item.icon;
          const active = !searchActive && section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setQuery("");
                setSection(item.id);
              }}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition-colors",
                active
                  ? "relative z-10 border-[#047857] bg-[#047857] text-white"
                  : "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
              )}
            >
              <Icon size={13} aria-hidden="true" className="shrink-0" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </div>

      {searchActive ? (
        <p className="text-[11px] font-semibold text-[var(--emg-muted)]">
          نتائج البحث في كل أقسام الدليل عن: «{query.trim()}»
        </p>
      ) : null}

      {/* ---------------- 1. البداية والخريطة ---------------- */}
      {section === "start" || searchActive ? (
        <div className="space-y-3">
          {visibleTabMapCards.length > 0 ? (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {visibleTabMapCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.tab}
                    className="flex flex-col rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#065F46] text-white"
                        aria-hidden="true"
                      >
                        <Icon size={15} />
                      </span>
                      <p className="text-xs font-bold text-[var(--emg-ink)]">
                        {card.title}
                      </p>
                    </div>
                    <p className="mt-2 flex-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                      {card.desc}
                    </p>
                    {card.tab !== "profile" ? (
                      <button
                        type="button"
                        onClick={() => goTab(card.tab)}
                        className="emg-btn emg-btn-secondary mt-2.5 min-h-9 w-full px-3 text-[11px]"
                      >
                        <span>{card.cta}</span>
                        <ArrowLeft size={13} aria-hidden="true" className="rtl:rotate-0 ltr:rotate-180" />
                      </button>
                    ) : (
                      <span className="emg-badge emg-badge-success mt-2.5 w-fit">
                        <Check size={11} aria-hidden="true" />
                        {card.cta}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : null}

          {!searchActive ||
          matchesSearch("من الصفر خريج وناسي تخطيت المستوى Level 0 Level 1 تبديل المسار") ? (
            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3.5 space-y-2.5">
              <p className="text-xs font-bold text-[var(--emg-ink)]">
                إزاي اختيار المسار بيشتغل؟
              </p>
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                  <p className="text-[11px] font-bold text-[var(--emg-brand)]">
                    من الصفر
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                    يبدأ من <span className="num-tabular font-bold" dir="ltr">Level 0</span> بإيقاع هادئ ومبسّط لتأسيس الفرق بين الربح والكاش قبل القيود.
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                  <p className="text-[11px] font-bold text-[var(--emg-brand)]">
                    خريج وناسي
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                    يبدأ مباشرة من <span className="num-tabular font-bold" dir="ltr">Level 1</span> لتنشيط سريع، مع إبقاء <span className="num-tabular" dir="ltr">Level 0</span> متاحًا كمراجعة اختيارية.
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                  <p className="text-[11px] font-bold text-[var(--emg-brand)]">
                    لو تخطّيت الاختبار
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                    الدروس بتتفتح بالتتابع: كل درس بيتفتح لما تتقن اللي قبله (إجابتان صح بدون تلميح في سياقين مختلفين)، أو تعدّي تحدّي التخطّي بـ 4 من 5 من أسئلة الدرس السابق (من غير ما يتسجّل إتقان). وتقدر تبدّل مسارك في أي وقت من <span className="font-bold">ملفي</span> بدون فقدان أي تقدّم.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => goTab("home")}
                className="relative z-10 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#047857] bg-[#047857] px-4 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
              >
                <Compass size={14} aria-hidden="true" />
                ابدأ من رحلتي
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ---------------- 2. المذاكرة والدروس (52 درسًا) ---------------- */}
      {section === "lessons" || searchActive ? (
        !searchActive ||
        matchesSearch("درس وضع المبتدئ الوضع السريع مذكرة الشرح الكاملة مصادر الدرس مثال محلول 2/2 إتقان يوتيوب OpenStax AccountingCoach") ? (
          <div className="space-y-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3.5">
            <p className="text-xs font-bold text-[var(--emg-ink)]">
              خطوة بخطوة داخل أي درس ({counts.lessons} درس)
            </p>

            <ol className="space-y-2">
              <li className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                <p className="text-xs font-bold text-[var(--emg-ink)]">
                  1) زر التبديل الفوري في أعلى الدرس: وضع المبتدئ مقابل الوضع السريع
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                  اختار <span className="font-bold text-[var(--emg-ink)]">وضع المبتدئ</span> لو عايز شرح متمهّل خطوة بخطوة وأمثلة أبسط، أو <span className="font-bold text-[var(--emg-ink)]">الوضع السريع</span> لو بتراجع ومحتاج خلاصة القاعدة والمطبّات مباشرة.
                </p>
              </li>

              <li className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                <p className="text-xs font-bold text-[var(--emg-ink)]">
                  2) مذكرة الشرح الكاملة (مادة الدرس)
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                  بتجمع كل مادة الدرس في مكان واحد عبر 3 تبويبات داخلية:{" "}
                  <span className="font-semibold text-[var(--emg-ink)]">الشرح</span> (ويشمل الجدول والخطوات أسفل القواعد)،{" "}
                  <span className="font-semibold text-[var(--emg-ink)]">الأخطاء والملخص</span>، و
                  <span className="font-semibold text-[var(--emg-ink)]">مصادر الدرس</span>، مع زر نسخ سريع لمراجعتها لاحقًا.
                </p>
              </li>

              <li className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                <p className="text-xs font-bold text-[var(--emg-ink)]">
                  3) قاعدة الإتقان (2/2) بدون تلميح
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                  الإتقان يعني حل سؤالين مستقلين في سياقين مختلفين إجابة صحيحة وبدون أي تلميح أو كشف للإجابة. أي محاولة بمساعدة تُحسب تدريبًا فقط ولا تفتح الدرس التالي.
                </p>
              </li>

              <li className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                <p className="text-xs font-bold text-[var(--emg-ink)]">
                  4) أزرار البحث الذكي داخل مصادر الدرس
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                  توصلك بعبارات بحث جاهزة ومفصّلة على يوتيوب، والكتب المفتوحة مثل{" "}
                  <span className="font-semibold">OpenStax</span> و{" "}
                  <span className="font-semibold">AccountingCoach</span> ومصادر عربية موثوقة لتعميق فهمك من أكثر من زاوية.
                </p>
              </li>
            </ol>

            <div className="flex flex-wrap gap-2">
              {onOpenLesson ? (
                <button
                  type="button"
                  onClick={() => onOpenLesson(FIRST_LESSON_ID)}
                  className="relative z-10 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#047857] bg-[#047857] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
                >
                  <Play size={13} aria-hidden="true" />
                  افتح الدرس الأول
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => goTab("home")}
                className="emg-btn emg-btn-secondary min-h-10 px-3.5 text-xs"
              >
                <Compass size={14} aria-hidden="true" />
                افتح رحلتي
              </button>
            </div>
          </div>
        ) : null
      ) : null}

      {/* ---------------- 3. المعمل والمراجع والمسارات ---------------- */}
      {section === "lab_refs" || searchActive ? (
        <div className="space-y-3">
          {!searchActive ||
          matchesSearch("المعمل محاكي EMG Trading 18 مهمة قيود يومية أستاذ عام ميزان مراجعة تسويات إقفال قوائم") ? (
            <div className="rounded-xl border border-[#047857]/30 bg-[var(--emg-surface)] p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
                    <Layers size={15} aria-hidden="true" className="text-[var(--emg-brand)]" />
                    المعمل — محاكي EMG Trading (18 مهمة عملية)
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                    شركة تجارية كاملة تتدرب فيها على القيود اليومية، والأستاذ العام والمساعد، وميزان المراجعة، والمستندات، وتسوية البنك، والتسويات، وإقفال الشهر وإعداد القوائم المالية.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goTab("workspace")}
                  className="relative z-10 inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#047857] bg-[#047857] px-3 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
                >
                  <Layers size={13} aria-hidden="true" />
                  روح للمعمل الآن
                </button>
              </div>
            </div>
          ) : null}

          {visibleRefTools.length > 0 ? (
            <div className="space-y-2">
              {visibleRefTools.map((tool) => {
                const Icon = tool.icon;
                return (
                  <div
                    key={tool.section}
                    className="flex flex-wrap items-start justify-between gap-2.5 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <span
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#065F46] text-white"
                        aria-hidden="true"
                      >
                        <Icon size={14} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[var(--emg-ink)]">
                          {tool.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                          {tool.desc}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => goRefs(tool.section)}
                      className="emg-btn emg-btn-secondary min-h-9 shrink-0 px-3 text-[11px]"
                    >
                      {tool.cta}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : null}

          {!searchActive ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => goTab("workspace")}
                className="emg-btn emg-btn-secondary min-h-10 px-3.5 text-xs"
              >
                <Layers size={14} aria-hidden="true" />
                افتح المعمل
              </button>
              <button
                type="button"
                onClick={() => goRefs("roles")}
                className="relative z-10 inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[#047857] bg-[#047857] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
              >
                <BookOpen size={14} aria-hidden="true" />
                افتح المراجع
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* ---------------- 4. تقدّمك والحفظ والأسئلة الشائعة ---------------- */}
      {section === "progress_faq" || searchActive ? (
        <div className="space-y-3">
          {!searchActive ||
          matchesSearch("ملفي مراجعة شاملة امتحان نهائي 45 سؤالًا 60 دقيقة اختبار نسخ ملخص التقدم تبديل المسار الوظيفة المستهدفة") ? (
            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
                <SlidersHorizontal size={14} aria-hidden="true" className="text-[var(--emg-brand)]" />
                كل ما يوجد داخل تبويب «ملفي»
              </p>
              <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                <li>• <span className="font-bold text-[var(--emg-ink)]">تقدّمي والمراجعة:</span> لوحة الإنجاز + المراجعة الشاملة الديناميكية + الامتحان النهائي الموحّد (45 سؤالًا / 60 دقيقة) + نسخ ملخص التقدّم.</li>
                <li>• <span className="font-bold text-[var(--emg-ink)]">تفضيلات التعلم:</span> تبديل مسار البداية في أي وقت، واختيار أو تغيير مسارك الوظيفي المستهدف.</li>
                <li>• <span className="font-bold text-[var(--emg-ink)]">سجل الخبرة وإعدادات الضريبة التدريبية:</span> لتوثيق المواقف العملية وتجربة الضريبة تدريبيًا بأمان.</li>
              </ul>
            </div>
          ) : null}

          {!searchActive ||
          matchesSearch("خصوصية حفظ محلي متصفح تصدير JSON استيراد JSON نسخة احتياطية backup") ? (
            <div className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#B42E2A]">
                <Database size={14} aria-hidden="true" />
                الخصوصية والنسخ الاحتياطي (مهم جدًا)
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#B42E2A]">
                كل تقدّمك، وقيود المعمل، وإجابات الإنترفيو، وقوائم أول 90 يوم محفوظة <span className="font-bold">محليًا داخل متصفحك فقط</span> بدون تسجيل دخول أو سحابة. قبل مسح بيانات المتصفح أو تغيير موبايلك، افتح قسم «النسخ الاحتياطي والإعدادات» واضغط <span className="font-bold">تصدير JSON</span> لحفظ نسخة آمنة، ثم <span className="font-bold">استيراد JSON</span> لاسترجاعها في أي وقت.
              </p>
            </div>
          ) : null}

          {/* Quick FAQ */}
          {filteredFaqs.length > 0 ? (
            <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3.5 space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
                <HelpCircle size={14} aria-hidden="true" className="text-[var(--emg-brand)]" />
                أسئلة شائعة سريعة
              </p>
              <div className="space-y-1.5">
                {filteredFaqs.map((item) => {
                  const open = openFaqId === item.id || searchActive;
                  return (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)]"
                    >
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() =>
                          setOpenFaqId((prev) => (prev === item.id ? null : item.id))
                        }
                        className="flex min-h-11 w-full items-center justify-between gap-2 px-3 py-2 text-start text-xs font-bold text-[var(--emg-ink)]"
                      >
                        <span>{item.qAr}</span>
                        <ChevronDown
                          size={15}
                          aria-hidden="true"
                          className={cn(
                            "shrink-0 text-[var(--emg-muted)] transition-transform",
                            open ? "rotate-180" : "rotate-0",
                          )}
                        />
                      </button>
                      {open ? (
                        <p className="border-t border-[var(--emg-border)] bg-[var(--emg-surface)] px-3 py-2.5 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                          {item.aAr}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {searchActive &&
      visibleTabMapCards.length === 0 &&
      visibleRefTools.length === 0 &&
      filteredFaqs.length === 0 &&
      !matchesSearch("وضع المبتدئ الوضع السريع مذكرة الشرح الكاملة تصدير JSON استيراد JSON من الصفر خريج وناسي معمل EMG") ? (
        <div className="rounded-xl border border-dashed border-[var(--emg-border)] p-4 text-center text-xs text-[var(--emg-muted)]">
          لا توجد نتائج مطابقة لبحثك. جرّب كلمة أقصر مثل: درس، المعمل، JSON، إنترفيو.
        </div>
      ) : null}

      <div className="flex items-start gap-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5 text-[10px] leading-relaxed text-[var(--emg-muted)]">
        <AlertTriangle size={13} aria-hidden="true" className="mt-0.5 shrink-0 text-[#B42E2A]" />
        <span>
          كل الشروحات والنماذج لأغراض التدريب العملي — تحقّق دائمًا من القوانين واللوائح الضريبية والمعايير الرسمية الحديثة عند العمل الفعلي.
        </span>
      </div>
    </div>
  );
}
