import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardCopy,
  FileText,
  GraduationCap,
  Layers,
  ListChecks,
  Lock,
  Play,
  ShieldCheck,
  Sparkles,
  Table2,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  CAREER_SALARY_DISCLAIMER_AR,
  getCareerDossier,
} from "@/data/careerDossiers";
import { ACCOUNTING_ROLES } from "@/data/accountingRoles";
import { INTERVIEW_QUESTIONS } from "@/data/postGradTracks";
import { WORKPLACE_TEMPLATES } from "@/data/workplaceTemplates";
import {
  buildCareerPlanCopyText,
  copyPlainText,
  getCareerPlanProgress,
  readCareerChecklists,
  setTargetCareerRole,
  toggleDossierChecklistIndex,
  type CareerChecklistsMap,
} from "@/utils/careerChecklist";
import { cn } from "@/utils/cn";
import { getLessonUnlock, wasLessonSkipped } from "@/utils/lessonUnlock";
import LockedLessonActions from "@/components/learning/LockedLessonActions";
import { getFeedback, pickEgyptianFeedback } from "@/data/egyptianFeedback";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   CareerDossierPanel — Interactive 4-section Career Dossier view
   - ALL React hooks strictly ABOVE every early return.
   - 4 compact inner pills safe on 360px mobile (active: text-white relative z-10).
   - Interactive 90-day checklist persisted safely in `emg_career_checklist_v1`.
   - Zero fabricated salaries/URLs/cert fees; Latin numerals only.
   ========================================================================== */

type DossierSubTab = "overview" | "tools" | "study" | "ladder";

interface CareerDossierPanelProps {
  api: AppApi;
  dossierId: string;
  titleAr?: string;
  titleEn?: string;
  onOpenLesson?: (lessonId: string) => void;
}

const DOSSIER_TABS: {
  id: DossierSubTab;
  labelAr: string;
  labelEn: string;
  icon: typeof Briefcase;
}[] = [
  {
    id: "overview",
    labelAr: "نظرة عامة ويومك على المكتب",
    labelEn: "Overview & Daily Desk",
    icon: Briefcase,
  },
  {
    id: "tools",
    labelAr: "الأدوات والمستندات",
    labelEn: "Tools & Documents",
    icon: Table2,
  },
  {
    id: "study",
    labelAr: "خطة مذاكرة المسار",
    labelEn: "Study Plan",
    icon: GraduationCap,
  },
  {
    id: "ladder",
    labelAr: "السلّم الوظيفي وأول 90 يوم",
    labelEn: "Ladder & First 90 Days",
    icon: TrendingUp,
  },
];

export default function CareerDossierPanel({
  api,
  dossierId,
  titleAr,
  titleEn,
  onOpenLesson,
}: CareerDossierPanelProps) {
  const { state, isEn, openReferencesSection, openTab, showToast } = api;
  const [activeTab, setActiveTab] = useState<DossierSubTab>("overview");
  const [checklists, setChecklists] = useState<CareerChecklistsMap>(() =>
    readCareerChecklists(),
  );
  const [copied, setCopied] = useState(false);
  const [careerMessage] = useState(() => pickEgyptianFeedback("careerProgress"));

  // Reset inner pill cleanly when switching to a different role/track
  useEffect(() => {
    setActiveTab("overview");
    setCopied(false);
    setChecklists(readCareerChecklists());
  }, [dossierId]);

  const dossier = useMemo(() => getCareerDossier(dossierId), [dossierId]);

  const targetRoleMeta = useMemo(() => {
    if (!dossier) return null;
    return ACCOUNTING_ROLES.find((r) => r.id === dossier.targetRoleId) ?? null;
  }, [dossier]);

  const displayTitleAr = titleAr ?? targetRoleMeta?.titleAr ?? "المسار الوظيفي";
  const displayTitleEn = titleEn ?? targetRoleMeta?.titleEn ?? "Career Path";

  const studyProgress = useMemo(() => {
    if (!dossier) {
      return {
        lessons: [],
        completedIds: new Set<string>(),
        doneCount: 0,
        totalCount: 0,
        nextLesson: null,
      };
    }
    return getCareerPlanProgress(dossier, state);
  }, [dossier, state]);

  const linkedTemplates = useMemo(() => {
    if (!dossier) return [];
    const set = new Set(dossier.linkedTemplateIds);
    return WORKPLACE_TEMPLATES.filter((tpl) => set.has(tpl.id));
  }, [dossier]);

  const linkedInterviews = useMemo(() => {
    if (!dossier) return [];
    const set = new Set(dossier.linkedInterviewIds);
    return INTERVIEW_QUESTIONS.filter((q) => set.has(q.id));
  }, [dossier]);

  const checkedIndices = useMemo(() => {
    if (!dossier) return [];
    return checklists[dossier.id] ?? [];
  }, [checklists, dossier]);

  const checkedSet = useMemo(() => new Set(checkedIndices), [checkedIndices]);

  const handleToggleChecklist = useCallback(
    (index: number) => {
      if (!dossier) return;
      const nextMap = toggleDossierChecklistIndex(dossier.id, index);
      setChecklists(nextMap);
      const total = dossier.first90DaysChecklistAr.length;
      const before = checkedIndices.filter((item) => item < total).length;
      const after = (nextMap[dossier.id] ?? []).filter((item) => item < total).length;
      if (total > 0 && after > before && [25, 50, 75, 100].some((milestone) => before / total * 100 < milestone && after / total * 100 >= milestone)) {
        showToast(`${getFeedback("careerProgress", state.explanationTone, isEn)} ${Math.round(after / total * 100)}%`, "success");
      }
    },
    [dossier, checkedIndices, showToast, state.explanationTone, isEn],
  );

  const handleCopyPlan = useCallback(async () => {
    if (!dossier) return;
    const text = buildCareerPlanCopyText(
      displayTitleAr,
      dossier,
      studyProgress.lessons,
      checkedIndices,
    );
    const ok = await copyPlainText(text);
    if (ok) {
      setCopied(true);
      showToast(
        isEn ? "Career plan copied" : "تم نسخ خطة المسار ✓",
        "success",
      );
      window.setTimeout(() => setCopied(false), 2600);
    } else {
      showToast(
        isEn
          ? "Could not copy automatically — please copy manually."
          : "تعذّر النسخ التلقائي في هذا المتصفح.",
        "error",
      );
    }
  }, [dossier, displayTitleAr, studyProgress.lessons, checkedIndices, showToast, isEn]);

  const handleSetTargetRole = useCallback(() => {
    if (!dossier) return;
    setTargetCareerRole(
      api,
      dossier.targetRoleId,
      targetRoleMeta?.titleAr ?? displayTitleAr,
      targetRoleMeta?.titleEn ?? displayTitleEn,
    );
  }, [api, dossier, targetRoleMeta, displayTitleAr, displayTitleEn]);

  // Early return strictly AFTER all hooks
  if (!dossier) {
    return (
      <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-xs text-[var(--emg-muted)]">
        {isEn
          ? "No detailed career dossier found for this role yet."
          : "لا يتوفر ملف مهني تفصيلي لهذا المسار حاليًا."}
      </div>
    );
  }

  const isTarget = state.targetRoleId === dossier.targetRoleId;
  const studyRatio =
    studyProgress.totalCount > 0
      ? studyProgress.doneCount / studyProgress.totalCount
      : 0;
  const checklistTotal = dossier.first90DaysChecklistAr.length;
  const checklistDone = checkedIndices.filter((i) => i < checklistTotal).length;

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3.5 sm:p-4">
      {/* Header + Target Role Button */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="emg-badge emg-badge-gold">
              <Sparkles size={11} aria-hidden="true" />
              {isEn ? "Career Dossier" : "الملف المهني التفصيلي"}
            </span>
            <span
              className="num-tabular emg-badge"
              dir="ltr"
            >
              {isEn ? "Path lessons " : "دروس المسار "}
              {studyProgress.doneCount} / {studyProgress.totalCount}
            </span>
          </div>
          <h3 className="mt-1.5 text-sm font-bold text-[var(--emg-ink)] sm:text-base">
            {isEn ? displayTitleEn : displayTitleAr}
          </h3>
        </div>

        {isTarget ? (
          <span className="emg-badge emg-badge-success min-h-10 px-3 text-xs">
            <Check size={13} aria-hidden="true" />
            {isEn ? "Target career path ✓" : "مسارك الوظيفي المستهدف ✓"}
          </span>
        ) : (
          <button
            type="button"
            onClick={handleSetTargetRole}
            className="relative z-10 inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-[#047857] bg-[#047857] px-3 text-xs font-bold text-white transition-colors hover:bg-[#065F46]"
          >
            <Target size={14} aria-hidden="true" />
            {isEn
              ? "Set as my target career path"
              : "اعتمد كمساري الوظيفي المستهدف"}
          </button>
        )}
      </div>

      {/* 4 Compact Inner Pills — horizontal scroll safe on 360px mobile */}
      <div
        className="flex gap-1.5 overflow-x-auto pb-1"
        role="tablist"
        aria-label={isEn ? "Career dossier sections" : "أقسام الملف المهني"}
      >
        {DOSSIER_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "min-h-10 shrink-0 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition-colors",
                active
                  ? "relative z-10 border-[#047857] bg-[#047857] text-white"
                  : "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
              )}
            >
              <Icon size={13} aria-hidden="true" className="shrink-0" />
              <span className="whitespace-nowrap">
                {isEn ? tab.labelEn : tab.labelAr}
              </span>
            </button>
          );
        })}
      </div>

      {/* --------------------- Tab 1: Overview & Daily Desk --------------------- */}
      {activeTab === "overview" ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
              {dossier.summaryAr}
            </p>
            <p className="mt-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2.5 text-[11px] leading-relaxed text-[var(--emg-muted)]">
              <span className="font-bold text-[var(--emg-ink)]">
                مين يناسب المسار ده؟{" "}
              </span>
              {dossier.whoFitsAr}
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <RoutineCard
              title="يوميًا"
              items={dossier.dayToDay.dailyAr}
            />
            <RoutineCard
              title="أسبوعيًا"
              items={dossier.dayToDay.weeklyAr}
            />
            <RoutineCard
              title="شهريًا"
              items={dossier.dayToDay.monthlyAr}
            />
          </div>

          <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-success)]">
              <CheckCircle2 size={13} aria-hidden="true" />
              مؤشرات الأداء (KPIs) اللي بتقيس شطارتك
            </p>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[var(--emg-ink)]">
              {dossier.kpisAr.map((kpi) => (
                <li key={kpi}>• {kpi}</li>
              ))}
            </ul>
          </div>

          <div className="emg-banner-warning flex items-start gap-2">
            <ShieldCheck size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
            <p className="text-[11px] leading-relaxed">
              {CAREER_SALARY_DISCLAIMER_AR}
            </p>
          </div>
        </div>
      ) : null}

      {/* --------------------- Tab 2: Tools & Documents --------------------- */}
      {activeTab === "tools" ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
              <FileText size={13} aria-hidden="true" />
              المستندات وأكواد دليل الحسابات
            </p>
            <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-[var(--emg-ink)]">
              {dossier.documentsAndAccountsAr.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--emg-border)] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
              <Table2 size={13} aria-hidden="true" />
              أهم دوال Excel لهذا المسار
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {dossier.excelSkills.map((skill) => (
                <div
                  key={skill.formula}
                  className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5"
                >
                  <span
                    className="num-tabular inline-block rounded-md bg-[#065F46] px-2 py-0.5 font-mono text-[11px] font-bold text-white"
                    dir="ltr"
                  >
                    {skill.formula}
                  </span>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                    {skill.whyAr}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
              <Layers size={13} aria-hidden="true" />
              برامج المحاسبة والـ ERP الشائعة
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
              {dossier.softwareCategoryNoteAr}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#B42E2A]">
              <AlertTriangle size={13} aria-hidden="true" />
              أفخاخ المبتدئين اللي لازم تتجنبها
            </p>
            <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#B42E2A]">
              {dossier.commonRookieTrapsAr.map((trap) => (
                <li key={trap}>• {trap}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-brand)]">
              <Award size={13} aria-hidden="true" />
              ملاحظة أمينة عن الشهادات
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
              {dossier.honestCertNoteAr}
            </p>
          </div>
        </div>
      ) : null}

      {/* --------------------- Tab 3: Study Plan --------------------- */}
      {activeTab === "study" ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[var(--emg-ink)]">
                تقدّمك الفعلي في دروس المسار
              </span>
              <span
                className="num-tabular font-bold text-[var(--emg-brand)]"
                dir="ltr"
              >
                {studyProgress.doneCount} / {studyProgress.totalCount}
              </span>
            </div>
            <div className="emg-progress-track mt-2">
              <span
                className="emg-progress-fill"
                style={{ transform: `scaleX(${studyRatio})` }}
              />
            </div>
            <p className="mt-2 flex items-start gap-1 text-[10px] leading-relaxed text-[var(--emg-muted)]">
              <Lock size={11} aria-hidden="true" className="mt-0.5 shrink-0" />
              {isEn
                ? "«Locked» below only refers to opening a lesson inside My Journey (sequential access). This dossier is fully readable, and «Set as my target career path» works at any time."
                : "«مقفل» تحت يخص فتح الدرس داخل رحلتي بالتتابع فقط — محتوى الملف المهني ده متاح للقراءة كاملًا، وزر «اعتمد كمساري الوظيفي المستهدف» شغال في أي وقت."}
            </p>
            {studyProgress.doneCount > 0 ? <p className="num-tabular mt-2 text-xs font-semibold text-[#047857]">{state.explanationTone === "colleague" && !isEn ? careerMessage : getFeedback("careerProgress", state.explanationTone, isEn)} {Math.round(studyRatio * 100)}%</p> : null}
          </div>

          <ul className="space-y-2">
            {studyProgress.lessons.map((lesson) => {
              const done = studyProgress.completedIds.has(lesson.id);
              const access = getLessonUnlock(lesson.id, state);
              return (
                <li
                  key={lesson.id}
                  className={cn(
                    "flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5",
                    done
                      ? "border-[#c7e6d5] bg-[var(--emg-success-bg)]"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface)]",
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span
                      className={cn(
                        "num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold",
                        done
                          ? "bg-[var(--emg-success)] text-white"
                          : "bg-[#065F46] text-white",
                      )}
                      dir="ltr"
                    >
                      {done ? <Check size={13} aria-hidden="true" /> : lesson.order}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[var(--emg-ink)]">
                        {isEn ? lesson.titleEn : lesson.titleAr}
                      </p>
                      <p className="num-tabular text-[10px] text-[var(--emg-muted)]">
                        L{lesson.level} · ~{lesson.estimatedMinutes}{" "}
                        {isEn ? "min" : "دقيقة"}
                        {done ? (isEn ? " · Completed" : " · مكتمل") : ""}
                      </p>
                      {!access.unlocked ? (
                        <p className="mt-1 flex items-start gap-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                          <Lock size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                          {isEn ? access.reasonEn : access.reasonAr}
                        </p>
                      ) : null}
                      {wasLessonSkipped(lesson.id) && !done ? <p className="mt-1 text-[11px] font-semibold text-[#6E4E1F]">{isEn ? "Skipped by challenge · not mastered" : "تم التخطي بالاختبار · لم يُسجّل إتقان"}</p> : null}
                    </div>
                  </div>

                  {onOpenLesson && !access.unlocked ? <LockedLessonActions api={api} lessonId={lesson.id} /> : onOpenLesson ? (
                    <button
                      type="button"
                      onClick={() => { if (access.unlocked) onOpenLesson(lesson.id); }}
                      className={cn(
                        "min-h-9 shrink-0 inline-flex items-center gap-1 rounded-lg border px-2.5 text-[11px] font-bold transition-colors",
                        done
                          ? "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]"
                          : "relative z-10 border-[#047857] bg-[#047857] text-white hover:bg-[#065F46]",
                      )}
                    >
                      {access.unlocked ? <Play size={11} aria-hidden="true" /> : <Lock size={11} aria-hidden="true" />}
                      {!access.unlocked ? (isEn ? "Locked" : "مقفل") : done
                        ? isEn
                          ? "Review"
                          : "راجع الدرس"
                        : isEn
                          ? "Open lesson"
                          : "افتح الدرس"}
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {/* Shortcuts to Templates, Interview Bank & EMG Trading Simulator */}
          <div className="grid gap-2 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => openReferencesSection("templates")}
              className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-start transition-colors hover:border-[var(--emg-secondary)]"
            >
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
                <FileText size={13} aria-hidden="true" />
                قوالب العمل المرتبطة
              </p>
              <p className="num-tabular mt-1 text-[10px] text-[var(--emg-muted)]">
                {linkedTemplates.length} قالب:{" "}
                {linkedTemplates.map((t) => t.titleAr).slice(0, 1).join("")}
                {linkedTemplates.length > 1 ? "…" : ""}
              </p>
            </button>

            <button
              type="button"
              onClick={() => openReferencesSection("postgrad")}
              className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-start transition-colors hover:border-[var(--emg-secondary)]"
            >
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
                <GraduationCap size={13} aria-hidden="true" />
                بنك أسئلة الإنترفيو
              </p>
              <p className="num-tabular mt-1 text-[10px] text-[var(--emg-muted)]">
                {linkedInterviews.length} سؤال مرتبط بالمسار
              </p>
            </button>

            <button
              type="button"
              onClick={() => openTab("workspace")}
              className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 text-start transition-colors hover:border-[var(--emg-secondary)]"
            >
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
                <Briefcase size={13} aria-hidden="true" />
                محاكي EMG Trading
              </p>
              <p className="mt-1 text-[10px] text-[var(--emg-muted)]">
                طبّق القيود والمطابقات عمليًا
              </p>
            </button>
          </div>
        </div>
      ) : null}

      {/* --------------------- Tab 4: Career Ladder & First 90 Days --------------------- */}
      {activeTab === "ladder" ? (
        <div className="space-y-3">
          {/* Career Ladder */}
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
              <TrendingUp size={13} aria-hidden="true" />
              السلّم الوظيفي للمسار
            </p>
            <ol className="mt-2 space-y-2">
              {dossier.careerLadder.map((step, index) => (
                <li
                  key={step.titleAr}
                  className="flex items-start gap-2.5 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface)] p-2.5"
                >
                  <span
                    className="num-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#065F46] text-[10px] font-bold text-white"
                    dir="ltr"
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[var(--emg-ink)]">
                      {step.titleAr}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--emg-muted)]">
                      مهارة الانتقال: {step.skillToAdvanceAr}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Interactive First 90 Days Checklist */}
          <div className="rounded-xl border border-[var(--emg-border)] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
                <ListChecks size={14} aria-hidden="true" />
                قائمة أول 90 يوم في الوظيفة (محفوظة محليًا)
              </p>
              <span className="num-tabular emg-badge" dir="ltr">
                {isEn ? "90-day plan " : "خطة 90 يوم "}
                {checklistDone} / {checklistTotal}
              </span>
            </div>

            <div className="mt-2 space-y-1.5">
              {dossier.first90DaysChecklistAr.map((item, idx) => {
                const checked = checkedSet.has(idx);
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => handleToggleChecklist(idx)}
                    className={cn(
                      "flex min-h-11 w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-start text-xs transition-colors",
                      checked
                        ? "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-ink)]"
                        : "border-[var(--emg-border)] bg-[var(--emg-surface-alt)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                        checked
                          ? "border-[var(--emg-success)] bg-[var(--emg-success)] text-white"
                          : "border-[var(--emg-border)] bg-[var(--emg-surface)]",
                      )}
                      aria-hidden="true"
                    >
                      {checked ? <Check size={12} /> : null}
                    </span>
                    <span
                      className={cn(
                        "leading-relaxed",
                        checked && "line-through opacity-80",
                      )}
                    >
                      {item}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Copy Plan Button */}
          <button
            type="button"
            onClick={handleCopyPlan}
            className="emg-btn emg-btn-secondary w-full min-h-11"
          >
            {copied ? (
              <Check size={15} aria-hidden="true" />
            ) : (
              <ClipboardCopy size={15} aria-hidden="true" />
            )}
            {copied ? "تم النسخ ✓" : "نسخ خطة المسار"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function RoutineCard({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <div className="rounded-xl border border-[var(--emg-border)] p-3">
      <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-ink)]">
        <span
          className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--emg-secondary)]"
          aria-hidden="true"
        />
        {title}
      </p>
      <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
        {items.map((item) => (
          <li key={item}>• {item}</li>
        ))}
      </ul>
    </div>
  );
}
