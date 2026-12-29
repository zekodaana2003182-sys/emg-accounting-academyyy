import DateFormatHint from "@/components/common/DateFormatHint";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  ArrowLeftRight,
  BookOpen,
  Briefcase,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileText,
  HelpCircle,
  Languages,
  Layers,
  MessageSquareText,
  NotebookPen,
  Pencil,
  Percent,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Upload,
  UserCog,
  X,
  UserRound,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import ConfirmModal from "@/components/common/ConfirmModal";
import ComprehensiveReviewPanel from "@/components/review/ComprehensiveReviewPanel";
import FinalExamPanel from "@/components/review/FinalExamPanel";
import PortfolioExportButton from "@/components/profile/PortfolioExportButton";
import TrainingTaxStatus from "@/components/common/TrainingTaxStatus";
import MistakeLogPanel from "@/components/profile/MistakeLogPanel";
import DailyReviewCard from "@/components/learning/DailyReviewCard";
import BackupAndSafetyPanel from "@/components/profile/BackupAndSafetyPanel";
import SyncStatusCard from "@/components/profile/SyncStatusCard";
import { getSyncSnapshot, subscribeSync } from "@/services/syncService";
import AppUserGuidePanel from "@/components/profile/AppUserGuidePanel";
import {
  PERMISSION_LABELS,
  ROLE_LABELS,
  ROLE_PERMISSIONS_MATRIX,
  TAX_DISCLAIMER_AR,
  TAX_TREATMENT_LABELS,
  type RolePermissions,
} from "@/config/emgConfig";
import { setTargetCareerRole } from "@/utils/careerChecklist";
import {
  DAILY_TIME_OPTIONS,
  JOURNEY_PATHWAYS,
  LANGUAGE_OPTIONS,
  STARTING_TRACKS,
  TONE_OPTIONS,
  toneText,
} from "@/data/onboardingContent";
import {
  formatDateDDMMYYYY,
  formatDateTimeAR,
  formatPercent,
  parseMoneyToMinor,
  todayISODate,
} from "@/utils/money";
import { createId } from "@/utils/helpers";
import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";
import { readSkipUnlocks } from "@/utils/skipUnlockStorage";
import { keyForSlug, PROFILE_SUB_SLUG, type RouteSubProps } from "@/utils/routeHash";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";
import type {
  AppStateV1,
  AuditActionType,
  DemoRole,
  ExperienceLogEntry,
  ExperienceTag,
  ExplanationTone,
  LearningLanguageMode,
  TaxTreatment,
  UserStartingTrack,
} from "@/types/domain";

/* ==========================================================================
   Tab 4 — ملفي (My Profile)
   Learning preferences, Experience Log CRUD, Training Tax Control,
   Demo Role Preview Matrix, Backup & Reset, Audit Log viewer.
   ========================================================================== */

const EXPERIENCE_TAGS: ExperienceTag[] = [
  "مستندات",
  "قيود",
  "بنك وخزينة",
  "برامج",
  "موقف شغل",
  "أخرى",
];

interface ExperienceForm {
  dateISO: string;
  title: string;
  tag: ExperienceTag;
  situation: string;
  mistakeOrChallenge: string;
  solutionLearned: string;
}

const EMPTY_EXPERIENCE: ExperienceForm = {
  dateISO: todayISODate(),
  title: "",
  tag: "موقف شغل",
  situation: "",
  mistakeOrChallenge: "",
  solutionLearned: "",
};

type ProfileSubTab = "review" | "sync" | "settings";

interface ProfileTabProps extends RouteSubProps {
  api: AppApi;
  onOpenLesson?: (lessonId: string) => void;
  guideOpenSignal?: number;
  onStateRestored?: (nextState: AppStateV1) => void;
  onResetComplete?: () => void;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
}

export default function ProfileTab({
  api,
  onOpenLesson,
  guideOpenSignal,
  routeSub,
  onRouteSubChange,
  onStateRestored,
  onResetComplete,
  onOpenAuth,
  onSignOut,
}: ProfileTabProps) {
  const { state, isEn, openTab, openReferencesSection } = api;
  const [subTab, setSubTab] = useState<ProfileSubTab>(
    () => keyForSlug<ProfileSubTab>(PROFILE_SUB_SLUG, routeSub) ?? "review",
  );

  /* Hash routing: URL → sub-tab (back / forward) and sub-tab → URL. */
  const reportRouteSub = useRef(onRouteSubChange);
  reportRouteSub.current = onRouteSubChange;
  useEffect(() => {
    const requested = keyForSlug<ProfileSubTab>(PROFILE_SUB_SLUG, routeSub);
    if (requested) setSubTab((current) => (current === requested ? current : requested));
  }, [routeSub]);
  useEffect(() => {
    reportRouteSub.current?.(PROFILE_SUB_SLUG[subTab]);
  }, [subTab]);
  const [guideOpen, setGuideOpen] = useState(false);
  const syncSnap = useSyncExternalStore(subscribeSync, getSyncSnapshot);
  /* Live progress legend: completed lessons / all lessons, plus skip-challenge unlocks. */
  const masteredLessonsCount = (state.completedLessonIds ?? []).length;
  const totalLessonsCount = ALL_AVAILABLE_LESSONS.length;
  const skippedUnlocksCount = Object.keys(readSkipUnlocks()).length;

  useEffect(() => {
    if (guideOpenSignal && guideOpenSignal > 0) {
      setGuideOpen(true);
    }
  }, [guideOpenSignal]);

  return (
    <div className="space-y-4">
      <header className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-bold"
            style={{ background: "var(--emg-ink)", color: "var(--emg-gold)" }}
            aria-hidden="true"
          >
            {state.learnerName.trim()
              ? state.learnerName.trim().charAt(0).toUpperCase()
              : syncSnap.user?.email
                ? syncSnap.user.email.charAt(0).toUpperCase()
                : <UserRound size={22} aria-label={isEn ? "Guest" : "زائر"} />}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold text-[var(--emg-ink)]">
              {state.learnerName.trim() || (isEn ? "Your profile" : "ملفي")}
            </h1>
            <p className="mt-0.5 text-xs text-[var(--emg-muted)]">
              {isEn
                ? `Demo role: ${ROLE_LABELS[state.demoRole].en}`
                : `الدور التجريبي: ${ROLE_LABELS[state.demoRole].ar}`}
            </p>
          </div>
          <span className="emg-badge emg-badge-gold">
            <ShieldCheck size={11} aria-hidden="true" />
            {isEn ? "Browser only" : "المتصفح فقط"}
          </span>
          <button
            type="button"
            onClick={() => openTab("challenges")}
            className="inline-flex min-h-9 cursor-pointer items-center text-[11px] font-bold text-[var(--emg-brand)] underline decoration-[var(--emg-border)] underline-offset-4 transition hover:decoration-[var(--emg-brand)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
          >
            {isEn ? "Go to Challenges tab" : "روح لتبويب التحديات"}
          </button>
          <PortfolioExportButton api={api} />
        </div>

        {/* Compact segmented switch safe on 360px mobile */}
        <div
          className="mt-3 grid grid-cols-3 gap-1.5 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-1"
          role="tablist"
          aria-label={isEn ? "Profile sections" : "أقسام ملفي"}
        >
          {(
            [
              {
                id: "review" as const,
                ar: "تقدّمي والمراجعة",
                shortAr: "تقدّمي",
                en: "Progress & Review",
              },
              {
                id: "sync" as const,
                ar: "المزامنة السحابية",
                shortAr: "المزامنة",
                en: "Cloud Sync",
              },
              {
                id: "settings" as const,
                ar: "النسخ الاحتياطي والإعدادات",
                shortAr: "الإعدادات",
                en: "Backup & Settings",
              },
            ] as const
          ).map((item) => {
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(item.id)}
                className={cn(
                  "relative z-10 min-h-10 rounded-full px-3 text-[11px] font-bold transition-colors sm:text-xs",
                  active
                    ? "bg-[#047857] text-white"
                    : "text-[var(--emg-ink)] hover:bg-[var(--emg-surface)]",
                )}
              >
                <span className={cn("inline-block", active && "emg-pop")}>{isEn ? item.en : <><span className="sm:hidden">{item.shortAr}</span><span className="hidden sm:inline">{item.ar}</span></>}</span>
              </button>
            );
          })}
        </div>
      </header>


      {/* Prominent Expandable Interactive User Guide */}
      <section className="emg-card overflow-hidden">
        <button
          type="button"
          onClick={() => setGuideOpen((prev) => !prev)}
          aria-expanded={guideOpen}
          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-start transition-colors hover:bg-[var(--emg-surface-alt)]"
        >
          <span className="flex min-w-0 items-center gap-2.5">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#065F46] text-white"
              aria-hidden="true"
            >
              <HelpCircle size={17} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-[var(--emg-ink)]">
                {isEn ? "Complete User Guide" : "دليل الاستخدام الكامل"}
              </span>
              <span className="block max-w-[46ch] text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                {isEn
                  ? "Quick guide explaining where every feature lives and how to use it step by step."
                  : "شرح مبسّط لمكان كل ميزة في الأكاديمية وإزاي تستفيد منها خطوة بخطوة."}
              </span>
            </span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={cn(
              "shrink-0 text-[var(--emg-muted)] transition-transform",
              guideOpen ? "rotate-180" : "rotate-0",
            )}
          />
        </button>

        {guideOpen ? (
          <div className="border-t border-[var(--emg-border)] p-3.5 sm:p-4">
            <AppUserGuidePanel
              api={api}
              onOpenLesson={onOpenLesson}
              onJumpToTab={openTab}
              onJumpToReferences={openReferencesSection}
            />
          </div>
        ) : null}
      </section>

      {subTab === "sync" ? (
        <SyncStatusCard
          isEn={isEn}
          onOpenAuth={onOpenAuth ?? (() => {})}
          onSignOut={onSignOut ?? (() => {})}
          onRestored={() => window.location.reload()}
        />
      ) : subTab === "review" ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5 px-1 text-[11px] font-bold text-[var(--emg-muted)]">
            <span className="rounded-full border border-[var(--emg-border)] bg-white px-2.5 py-1">
              {isEn ? "Progress: mastery " : "التقدّم: إتقان "}
              <bdi dir="ltr" className="num-tabular">{masteredLessonsCount}/{totalLessonsCount}</bdi>
              {isEn ? " · Unlock challenge" : " · تخطّي باختبار"}
              {skippedUnlocksCount > 0 ? <bdi dir="ltr" className="num-tabular"> {skippedUnlocksCount}</bdi> : null}
            </span>
            <span className="rounded-full border border-[var(--emg-border)] bg-white px-2.5 py-1">{isEn ? "Review: due review" : "المراجعة: مراجعة مستحقة"}</span>
            <span className="rounded-full border border-[var(--emg-border)] bg-white px-2.5 py-1">{isEn ? "Final assessment: comprehensive quiz" : "التقييم النهائي: الاختبار الشامل"}</span>
          </div>
          <DailyReviewCard api={api} />
          <MistakeLogPanel api={api} onOpenLesson={onOpenLesson} />
          <ComprehensiveReviewPanel api={api} onOpenLesson={onOpenLesson} finalAssessment={<FinalExamPanel api={api} onOpenLesson={onOpenLesson} />} />
        </div>
      ) : (
        <div className="space-y-4">
          <BackupAndSafetyPanel
            api={api}
            onStateRestored={onStateRestored}
            onResetComplete={onResetComplete}
          />
          <PreferencesSection api={api} />
          <ExperienceLogSection api={api} />
          <TaxSection api={api} />
          <RolePreviewSection api={api} />
          <AuditLogSection api={api} />
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------------------
   Shared switch
   -------------------------------------------------------------------------- */

function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className="emg-switch"
      onClick={() => onChange(!checked)}
    >
      <span className="emg-switch-thumb" />
    </button>
  );
}

/* --------------------------------------------------------------------------
   1. Learning preferences
   -------------------------------------------------------------------------- */

const TONE_SUBTITLE_EN: Record<ExplanationTone, string> = {
  colleague: "Warm and practical",
  calm_lecturer: "Calm and structured",
  direct_pro: "Crisp bullets + English terms",
};

const TONE_PREVIEW: Record<ExplanationTone, { colleague: string; calm_lecturer: string; direct_pro: string }> = {
  colleague: {
    colleague: "هنشوف القيد سوا خطوة بخطوة ومن غير تعقيد.",
    calm_lecturer: "",
    direct_pro: "",
  },
  calm_lecturer: {
    colleague: "",
    calm_lecturer: "سأشرح لك القاعدة بأسلوب هادئ ومنظّم قبل التطبيق.",
    direct_pro: "",
  },
  direct_pro: {
    colleague: "",
    calm_lecturer: "",
    direct_pro: "Dr / Cr — نقطة واحدة، مثال عملي، ومصطلح إنجليزي مباشر.",
  },
};

/* 5 core career paths. Any previously saved role id from the 24-role
   directory maps automatically to its core path without breaking storage. */
const CAREER_PATHS_5: {
  id: string;
  ar: string;
  en: string;
  subAr: string;
  subEn: string;
  primaryRoleId: string;
  roleIds: string[];
  icon: typeof BookOpen;
}[] = [
  {
    id: "general",
    ar: "محاسب عام (قيود وإقفال)",
    en: "General Accountant (Entries & Closing)",
    subAr: "قيود يومية وأستاذ عام وإقفال شهري",
    subEn: "Journals, general ledger and monthly close",
    primaryRoleId: "gl_accountant",
    roleIds: ["junior_general", "gl_accountant", "financial_reporting", "intercompany", "fixed_assets", "payroll_accountant", "treasury_cashier", "petty_cash", "erp_consultant"],
    icon: BookOpen,
  },
  {
    id: "arap",
    ar: "عملاء وموردين (AR/AP)",
    en: "AR / AP Accountant",
    subAr: "فواتير وتحصيل وسداد ومتابعة أرصدة",
    subEn: "Invoicing, collections, payments and balances",
    primaryRoleId: "ar_accountant",
    roleIds: ["ar_accountant", "ap_accountant", "billing_invoicing", "ecommerce_acc", "import_lc"],
    icon: ArrowLeftRight,
  },
  {
    id: "cost",
    ar: "تكاليف ومخازن",
    en: "Cost & Inventory",
    subAr: "تكلفة منتج وجرد ومخزون وهالك",
    subEn: "Product costing, counts, inventory and waste",
    primaryRoleId: "cost_accountant",
    roleIds: ["inventory_accountant", "cost_accountant", "construction_acc", "fb_hospitality"],
    icon: Layers,
  },
  {
    id: "tax_audit",
    ar: "ضرائب ومراجعة",
    en: "Tax & Audit",
    subAr: "التزام ضريبي ومراجعة وضوابط داخلية",
    subEn: "Tax compliance, audit and internal controls",
    primaryRoleId: "tax_accountant",
    roleIds: ["tax_accountant", "internal_auditor", "external_auditor", "internal_control"],
    icon: Percent,
  },
  {
    id: "analysis",
    ar: "تحليل مالي",
    en: "Financial Analysis",
    subAr: "قوائم ونسب وموازنات وقرارات",
    subEn: "Statements, ratios, budgets and decisions",
    primaryRoleId: "financial_analyst",
    roleIds: ["financial_analyst", "financial_controller"],
    icon: Target,
  },
];

function PreferencesSection({ api }: { api: AppApi }) {
  const { state, isEn, patchState, addAudit, showToast, retakeDiagnostic } = api;
  const [nameDraft, setNameDraft] = useState(state.learnerName);

  useEffect(() => {
    setNameDraft(state.learnerName);
  }, [state.learnerName]);

  const canSaveName = nameDraft.trim() !== state.learnerName;

  const saveName = () => {
    patchState({ learnerName: nameDraft.trim() });
    showToast(isEn ? "Name saved" : "تم حفظ الاسم", "success");
  };

  const setPathway = (pathwayId: "pre_employment" | "post_employment") => {
    if (state.activeJourneyPathway === pathwayId) return;
    patchState({ activeJourneyPathway: pathwayId });
    addAudit({
      actionType: "journey_pathway_changed",
      summaryAr: "تم تغيير المسار من تبويب ملفي",
      beforeValue: state.activeJourneyPathway,
      afterValue: pathwayId,
    });
    showToast(isEn ? "Pathway updated" : "تم تحديث المسار", "info");
  };

  const setTone = (tone: ExplanationTone) => {
    if (state.explanationTone === tone) return;
    patchState({ explanationTone: tone });
    addAudit({
      actionType: "tone_changed",
      summaryAr: "تم تغيير روح الشرح",
      beforeValue: state.explanationTone,
      afterValue: tone,
    });
    showToast(isEn ? "Explanation tone updated" : "تم تحديث روح الشرح", "success");
  };

  const setLanguage = (mode: LearningLanguageMode) => {
    if (state.languageMode === mode) return;
    patchState({ languageMode: mode });
    addAudit({
      actionType: "language_changed",
      summaryAr: "تم تغيير لغة الواجهة واتجاهها",
      beforeValue: state.languageMode,
      afterValue: mode,
    });
    showToast(
      isEn
        ? "Interface switched to Arabic (RTL)"
        : "اتجاه الواجهة RTL",
      "info",
    );
  };

  const track = STARTING_TRACKS.find((item) => item.value === state.startingTrack);

  const setStartingTrack = (nextTrack: UserStartingTrack) => {
    if (state.startingTrack === nextTrack) return;
    const prev = state.startingTrack ?? "غير محدد";
    if (nextTrack === "absolute_beginner") {
      patchState({
        startingTrack: nextTrack,
        recommendedStartLevel: 0,
        beginnerMode: true,
        activeJourneyPathway: "pre_employment",
      });
    } else if (nextTrack === "rusty_grad") {
      patchState({
        startingTrack: nextTrack,
        recommendedStartLevel: 1,
        beginnerMode: false,
        activeJourneyPathway: "pre_employment",
      });
    } else {
      patchState({
        startingTrack: nextTrack,
        recommendedStartLevel: 2,
        beginnerMode: false,
        activeJourneyPathway: "post_employment",
      });
    }
    const nextMeta = STARTING_TRACKS.find((item) => item.value === nextTrack);
    addAudit({
      actionType: "journey_pathway_changed",
      summaryAr: "تم تبديل مسار البداية من تبويب ملفي",
      beforeValue: prev,
      afterValue: nextTrack,
    });
    showToast(
      isEn
        ? `Switched track to ${nextMeta?.labelEn ?? nextTrack}`
        : `تم التبديل إلى: ${nextMeta?.labelAr ?? nextTrack}`,
      "success",
    );
  };

  return (
    <section className="emg-card emg-card-pad">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="emg-section-title">
            <Sparkles size={17} aria-hidden="true" />
            {isEn ? "Learning track & preferences" : "المسار التعليمي والوظيفي"}
          </h2>
          <p className="mt-1 max-w-[46ch] text-xs leading-relaxed text-slate-600 sm:text-[13px]">
            {isEn
              ? "Switch your learning track, adjust explanation tone, and update your profile details anytime."
              : "بدّل مسارك التعليمي أو أسلوب الشرح وعدّل بياناتك وقت ما تحب."}
          </p>
        </div>
        <span className="emg-badge">{isEn ? "Saved locally" : "محفوظ محليًا"}</span>
      </div>

      <div className="mt-4 space-y-4">
        {/* Clear track + interface language (moved from the top bar) */}
        <div className="grid gap-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3 sm:grid-cols-2">
          <div>
            <p className="emg-label">{isEn ? "Choose your track" : "اختيار المسار"}</p>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { value: "absolute_beginner" as const, ar: "مبتدئ", en: "Beginner" },
                  { value: "rusty_grad" as const, ar: "مراجعة", en: "Refresher" },
                ] as const
              ).map((item) => {
                const active = state.startingTrack === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStartingTrack(item.value)}
                    className={cn(
                      "relative z-10 min-h-10 cursor-pointer rounded-full border px-3 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                      active
                        ? "border-[#047857] bg-[#047857] text-white"
                        : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                    )}
                  >
                    {isEn ? item.en : item.ar}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="emg-label" htmlFor="profile-name">
            {isEn ? "Learner name" : "اسم المتعلّم"}
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="profile-name"
              className="emg-input max-w-md flex-1"
              value={nameDraft}
              onChange={(event) => setNameDraft(event.target.value.slice(0, 40))}
              placeholder={isEn ? "Your name" : "اسمك"}
              maxLength={40}
            />
            <button
              type="button"
              className="emg-btn emg-btn-primary"
              onClick={saveName}
              disabled={!canSaveName}
            >
              <Save size={15} aria-hidden="true" />
              {isEn ? "Save name" : "حفظ الاسم"}
            </button>
          </div>
        </div>

        {/* Track + diagnostic + retake */}
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="text-[10px] font-semibold text-[var(--emg-muted)]">
              {isEn ? "Starting track" : "نقطة البداية"}
            </p>
            <p className="mt-0.5 text-xs font-bold text-[var(--emg-ink)]">
              {track ? (isEn ? track.labelEn : track.labelAr) : isEn ? "Not set" : "غير محدد"}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="text-[10px] font-semibold text-[var(--emg-muted)]">
              {isEn ? "Diagnostic score" : "نتيجة التشخيص"}
            </p>
            <p className="num-tabular mt-0.5 text-xs font-bold text-[var(--emg-ink)]" dir="ltr">
              {state.diagnosticScore === null
                ? isEn
                  ? "Not tested"
                  : "مفيش اختبار"
                : `${state.diagnosticScore}/5 · Level ${state.recommendedStartLevel}`}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="text-[10px] font-semibold text-[var(--emg-muted)]">
              {isEn ? "Beginner mode" : "وضع المبتدئين"}
            </p>
            <p className="mt-0.5 text-xs font-bold text-[var(--emg-ink)]">
              {state.beginnerMode
                ? isEn
                  ? "ON"
                  : "مفعّل"
                : isEn
                  ? "OFF"
                  : "مش مفعّل"}
            </p>
          </div>
        </div>

        <button type="button" className="emg-btn emg-btn-secondary" onClick={retakeDiagnostic}>
          <RotateCcw size={15} aria-hidden="true" />
          {isEn ? "Retake the diagnostic quiz" : "إعادة الاختبار التشخيصي"}
        </button>

        {/* Compact Track Switcher (switch anytime without clearing storage) */}
        <div>
          <p className="emg-label">
            {isEn ? "Switch starting track (instant)" : "تبديل مسار البداية (فوري)"}
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {STARTING_TRACKS.map((item) => {
              const active = state.startingTrack === item.value;
              const shortTagAr =
                item.value === "absolute_beginner"
                  ? "مسار التأسيس من الصفر · Level 0"
                  : item.value === "rusty_grad"
                    ? "مسار التنشيط السريع · Level 1"
                    : "مسار العمل الفعلي · Level 2";
              const shortTagEn =
                item.value === "absolute_beginner"
                  ? "From Zero · Level 0"
                  : item.value === "rusty_grad"
                    ? "Fast Refresher · Level 1"
                    : "Practitioner · Level 2";
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStartingTrack(item.value)}
                  className={cn(
                    "relative z-10 min-h-11 rounded-xl border p-2.5 text-start transition-colors",
                    active
                      ? "border-[#047857] bg-[#047857] text-white"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                  )}
                >
                  <span className="block text-xs font-bold">
                    {isEn ? item.labelEn : item.labelAr}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block text-[10px]",
                      active ? "text-white/85" : "text-[var(--emg-muted)]",
                    )}
                  >
                    {isEn ? shortTagEn : shortTagAr}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "Switching tracks updates your recommended start level and default lesson mode without losing or faking any progress."
              : "التبديل يغيّر نقطة الانطلاق المقترحة ووضع عرض الدروس فورًا، بدون مسح أو تزوير أي تقدّم."}
          </p>
        </div>

        {/* Target career path — compact 5 core paths (saved 24-role choices map automatically) */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="emg-label mb-0 flex items-center gap-2">
              <span
                aria-hidden="true"
                className="emg-card-art pointer-events-none flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[var(--emg-border)] bg-[var(--emg-success-bg)] text-[var(--emg-brand)] active:scale-95"
              >
                <Briefcase size={26} strokeWidth={1.9} />
              </span>
              {isEn ? "Your career path" : "مسارك الوظيفي"}
            </p>
            <button
              type="button"
              onClick={() => api.openReferencesSection("roles")}
              className="text-[11px] font-bold text-[var(--emg-brand)] underline-offset-2 hover:underline"
            >
              {isEn ? "Browse full dossiers" : "استعرض الملفات المهنية"}
            </button>
          </div>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {CAREER_PATHS_5.map((path) => {
              const Icon = path.icon;
              const active = path.roleIds.includes(state.targetRoleId ?? "");
              return (
                <button
                  key={path.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTargetCareerRole(api, path.primaryRoleId)}
                  className={cn(
                    "flex w-full cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-start transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                    active
                      ? "relative z-10 border-[#047857] bg-[#047857] text-white"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[#047857]/40",
                  )}
                >
                  <span
                    className={cn(
                      "pointer-events-none flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                      active ? "bg-white/15 text-white" : "bg-[var(--emg-surface-alt)] text-[var(--emg-brand)]",
                    )}
                    aria-hidden="true"
                  >
                    <Icon size={17} />
                  </span>
                  <span className="pointer-events-none min-w-0 flex-1">
                    <span className="block text-xs font-bold leading-snug">
                      {isEn ? path.en : path.ar}
                    </span>
                    <span className={cn("mt-0.5 block text-[10px] leading-relaxed", active ? "text-white/85" : "text-[var(--emg-muted)]")}>
                      {isEn ? path.subEn : path.subAr}
                    </span>
                    {active ? (
                      <span className="mt-1 block text-[10px] font-bold">
                        {isEn ? "Your saved choice is mapped to this path" : "اختيارك المحفوظ مربوط بهذا المسار تلقائيًا"}
                      </span>
                    ) : null}
                  </span>
                  {active ? <Check size={15} aria-hidden="true" className="mt-0.5 shrink-0" /> : null}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "Progress labels: Progress = 2/2 mastery and the unlock challenge · Review = due review · Final assessment = the comprehensive quiz below."
              : "المسميات الثابتة: التقدّم = إتقان 2/2 وتخطّي باختبار · المراجعة = مراجعة مستحقة · التقييم النهائي = الاختبار الشامل بالأسفل."}
          </p>
        </div>

        {/* Pathway */}
        <div>
          <p className="emg-label">{isEn ? "Active pathway" : "المسار الحالي"}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {JOURNEY_PATHWAYS.map((pathway) => {
              const active = state.activeJourneyPathway === pathway.id;
              return (
                <button
                  key={pathway.id}
                  type="button"
                  onClick={() => setPathway(pathway.id)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-xl border p-3 text-start transition-colors",
                    active
                      ? "border-[var(--emg-brand)] bg-[var(--emg-surface-alt)]"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                  )}
                >
                  <span className="flex items-center gap-2 text-xs font-bold text-[var(--emg-ink)]">
                    {active ? (
                      <CheckCircle2 size={15} aria-hidden="true" className="text-[var(--emg-success)]" />
                    ) : (
                      <Compass size={15} aria-hidden="true" className="text-[var(--emg-muted)]" />
                    )}
                    {isEn ? pathway.titleEn : pathway.titleAr}
                  </span>
                  <span className="mt-1 block text-[11px] leading-relaxed text-[var(--emg-muted)]">
                    {isEn ? pathway.shortEn : pathway.shortAr}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tone */}
        <div>
          <p className="emg-label">{isEn ? "Explanation tone" : "روح الشرح"}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {TONE_OPTIONS.map((option) => {
              const active = state.explanationTone === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTone(option.value)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-xl border p-3 text-start transition-colors",
                    active
                      ? "border-[var(--emg-brand)] bg-[var(--emg-surface-alt)]"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
                  )}
                >
                  <span className="block text-xs font-bold text-[var(--emg-ink)]">
                    {isEn ? option.labelEn : option.labelAr}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-[var(--emg-muted)]">
                    {isEn ? TONE_SUBTITLE_EN[option.value] : option.subtitleAr}
                  </span>
                  <span className="mt-1 block text-[11px] leading-relaxed text-[var(--emg-muted)]">
                    {toneText(option.value, TONE_PREVIEW[option.value])}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Language */}
        <div>
          <p className="emg-label">{isEn ? "Language & direction" : "اللغة واتجاه الواجهة"}</p>
          <div className="flex flex-wrap gap-2">
            {LANGUAGE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setLanguage(option.value as LearningLanguageMode)}
                className="emg-chip"
                data-active={state.languageMode === option.value}
                aria-pressed={state.languageMode === option.value}
              >
                <Languages size={13} aria-hidden="true" />
                {isEn ? option.labelEn : option.labelAr}
                <span className="num-tabular rounded-full border border-current px-1.5 py-0.5 text-[9px] font-bold" dir="ltr">
                  {option.direction.toUpperCase()}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-[var(--emg-muted)]">
            {isEn ? "Direction: RTL" : "اتجاه الواجهة: RTL"}
          </p>
        </div>

        {/* Daily time */}
        <div id="daily-time-setting" className="scroll-mt-24">
          <p className="emg-label">{isEn ? "Daily time" : "الوقت اليومي"}</p>
          <div className="flex flex-wrap gap-2">
            {DAILY_TIME_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className="emg-chip"
                data-active={state.dailyMinutes === option}
                onClick={() => patchState({ dailyMinutes: option })}
                aria-pressed={state.dailyMinutes === option}
              >
                <span className="num-tabular" dir="ltr">
                  {option}
                </span>
                {isEn ? "min" : "دقيقة"}
              </button>
            ))}
          </div>
        </div>

        {/* Switches */}
        <div className="divide-y divide-[var(--emg-border)] rounded-xl border border-[var(--emg-border)]">
          <div className="flex items-center justify-between gap-3 p-3">
            <div>
              <p className="text-xs font-bold text-[var(--emg-ink)]">
                {isEn ? "Beginner mode" : "وضع المبتدئين"}
              </p>
              <p className="text-[11px] text-[var(--emg-muted)]">
                {isEn
                  ? "Tucks advanced tracks into a collapsed accordion."
                  : "بيطوي المسارات المتقدمة في أكورديون."}
              </p>
            </div>
            <Switch
              checked={state.beginnerMode}
              onChange={(next) => {
                patchState({ beginnerMode: next });
                showToast(
                  next
                    ? isEn
                      ? "Beginner mode ON"
                      : "وضع المبتدئين مفعّل"
                    : isEn
                      ? "Advanced mode ON"
                      : "وضع المتقدمين مفعّل",
                  "info",
                );
              }}
              label={isEn ? "Beginner mode" : "وضع المبتدئين"}
            />
          </div>
          <div className="flex items-center justify-between gap-3 p-3">
            <div>
              <p className="text-xs font-bold text-[var(--emg-ink)]">
                {isEn ? "Reduce motion (fast performance)" : "تقليل الحركات (وضع الأداء السريع)"}
              </p>
              <p className="text-[11px] text-[var(--emg-muted)]">
                {isEn
                  ? "Persists and sets data-reduced-motion on the html element."
                  : "بيتحفظ ويُفعّل data-reduced-motion على عنصر html."}
              </p>
            </div>
            <Switch
              checked={state.reducedMotion}
              onChange={(next) => {
                patchState({ reducedMotion: next });
                showToast(
                  next
                    ? isEn
                      ? "Reduced motion ON"
                      : "تقليل الحركات مفعّل"
                    : isEn
                      ? "Reduced motion OFF"
                      : "تقليل الحركات مش مفعّل",
                  "info",
                );
              }}
              label={isEn ? "Reduce motion" : "تقليل الحركات"}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------
   2. Experience log CRUD
   -------------------------------------------------------------------------- */

function ExperienceLogSection({ api }: { api: AppApi }) {
  const { state, isEn, patchState, addAudit, showToast } = api;
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ExperienceForm>(EMPTY_EXPERIENCE);
  const [formError, setFormError] = useState("");
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [tagFilter, setTagFilter] = useState<ExperienceTag | "all">("all");
  const [deleteTarget, setDeleteTarget] = useState<ExperienceLogEntry | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(queryInput), 150);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return state.experienceLog
      .filter((entry) => (tagFilter === "all" ? true : entry.tag === tagFilter))
      .filter((entry) => {
        if (!normalized) return true;
        return `${entry.title} ${entry.situation} ${entry.mistakeOrChallenge} ${entry.solutionLearned}`
          .toLowerCase()
          .includes(normalized);
      });
  }, [state.experienceLog, tagFilter, query]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_EXPERIENCE, dateISO: todayISODate() });
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (entry: ExperienceLogEntry) => {
    setEditingId(entry.id);
    setForm({
      dateISO: entry.dateISO,
      title: entry.title,
      tag: entry.tag,
      situation: entry.situation,
      mistakeOrChallenge: entry.mistakeOrChallenge,
      solutionLearned: entry.solutionLearned,
    });
    setFormError("");
    setFormOpen(true);
  };

  const saveEntry = () => {
    if (!form.dateISO) {
      setFormError(isEn ? "Choose a valid date." : "اختار تاريخ صحيح.");
      return;
    }
    if (!form.title.trim()) {
      setFormError(isEn ? "Write an entry title." : "اكتب عنوان للسجل.");
      return;
    }
    if (!form.solutionLearned.trim()) {
      setFormError(isEn ? "Write the solution you learned." : "اكتب الدرس اللي اتعلمته.");
      return;
    }

    if (editingId) {
      const before = state.experienceLog.find((entry) => entry.id === editingId);
      patchState({
        experienceLog: state.experienceLog.map((entry) =>
          entry.id === editingId
            ? {
                ...entry,
                dateISO: form.dateISO,
                title: form.title.trim(),
                tag: form.tag,
                situation: form.situation.trim(),
                mistakeOrChallenge: form.mistakeOrChallenge.trim(),
                solutionLearned: form.solutionLearned.trim(),
              }
            : entry,
        ),
      });
      addAudit({
        actionType: "experience_updated",
        summaryAr: "تم تعديل سجل خبرة",
        beforeValue: before?.title,
        afterValue: form.title.trim(),
      });
      showToast(isEn ? "Experience entry updated" : "تم تعديل سجل الخبرة", "success");
    } else {
      const entry: ExperienceLogEntry = {
        id: createId("exp"),
        dateISO: form.dateISO,
        title: form.title.trim(),
        tag: form.tag,
        situation: form.situation.trim(),
        mistakeOrChallenge: form.mistakeOrChallenge.trim(),
        solutionLearned: form.solutionLearned.trim(),
        createdAt: new Date().toISOString(),
      };
      patchState({ experienceLog: [entry, ...state.experienceLog] });
      addAudit({
        actionType: "experience_added",
        summaryAr: "تم إضافة سجل خبرة",
        afterValue: `${entry.title} · ${entry.tag}`,
      });
      showToast(isEn ? "Experience entry added" : "تمت إضافة سجل الخبرة", "success");
    }
    setFormOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    patchState({
      experienceLog: state.experienceLog.filter((entry) => entry.id !== deleteTarget.id),
    });
    addAudit({
      actionType: "experience_deleted",
      summaryAr: "تم حذف سجل خبرة",
      beforeValue: deleteTarget.title,
      afterValue: "—",
    });
    showToast(isEn ? "Experience entry deleted" : "تم حذف سجل الخبرة", "success");
    setDeleteTarget(null);
  };

  return (
    <section className="emg-card emg-card-pad">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="emg-section-title">
            <NotebookPen size={17} aria-hidden="true" />
            {isEn ? "Experience Log" : "دفتر اكتساب الخبرة"}
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "Document real work situations: what happened, the mistake, and the lesson. It is stored locally only."
              : "وثّق مواقف الشغل الحقيقية: اللي حصل، والغلط، والدرس اللي اتعلمته. المحتوى محفوظ في المتصفح بس."}
          </p>
        </div>
        <button type="button" className="emg-btn emg-btn-primary" onClick={openAdd}>
          <Plus size={16} aria-hidden="true" />
          {isEn ? "Add entry" : "إضافة سجل"}
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          className="emg-chip"
          data-active={tagFilter === "all"}
          onClick={() => setTagFilter("all")}
        >
          {isEn ? "All tags" : "كل الوسوم"}
        </button>
        {EXPERIENCE_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            className="emg-chip"
            data-active={tagFilter === tag}
            onClick={() => setTagFilter(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      <div className="relative mt-2">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
        />
        <input
          className="emg-input pe-10"
          value={queryInput}
          onChange={(event) => setQueryInput(event.target.value)}
          placeholder={isEn ? "Search entries…" : "ابحث في سجلات الخبرة…"}
          aria-label={isEn ? "Search experience log" : "بحث في سجل الخبرة"}
        />
        {queryInput ? (
          <button
            type="button"
            className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--emg-muted)] hover:bg-[var(--emg-surface-alt)]"
            onClick={() => {
              setQueryInput("");
              setQuery("");
            }}
            aria-label={isEn ? "Clear search" : "مسح البحث"}
          >
            <X size={15} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--emg-muted)]">
        <span className="num-tabular" dir="ltr">
          {filtered.length} / {state.experienceLog.length}
        </span>
        <span>{isEn ? "Newest first" : "الأحدث أولًا"}</span>
      </div>

      {state.experienceLog.length === 0 ? (
        <div className="mt-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-4 text-center">
          <NotebookPen size={24} aria-hidden="true" className="mx-auto text-[var(--emg-muted)]" />
          <p className="mt-2 text-sm font-bold text-[var(--emg-ink)]">
            {isEn ? "Your experience log is empty" : "دفتر الخبرة فاضي دلوقتي"}
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn
              ? "Add the first real situation from your work or studies: what happened, the mistake you made, and the solution you learned. This becomes your achievement file."
              : "ابدأ بأول موقف حقيقي من الشغل أو الدراسة: اللي حصل، والغلط اللي حصل، والدرس اللي اتعلمته. الدفتر ده هيبقى ملف إنجازاتك."}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="mt-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-4 text-center text-xs text-[var(--emg-muted)]">
          {isEn ? "No entries match your search." : "مفيش سجلات مطابقة للبحث."}
        </p>
      ) : (
        <ul className="mt-2 space-y-2">
          {filtered.map((entry) => (
            <li key={entry.id} className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="num-tabular text-[11px] font-semibold text-[var(--emg-secondary)]" dir="ltr">
                      {formatDateDDMMYYYY(entry.dateISO)}
                    </span>
                    <span className="emg-badge emg-badge-contra">{entry.tag}</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[var(--emg-ink)]">{entry.title}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    className="emg-icon-btn"
                    onClick={() => openEdit(entry)}
                    aria-label={isEn ? "Edit entry" : "تعديل السجل"}
                  >
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="emg-icon-btn text-[var(--emg-danger-text)]"
                    onClick={() => setDeleteTarget(entry)}
                    aria-label={isEn ? "Delete entry" : "حذف السجل"}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <dl className="mt-2 space-y-1 text-[11px] leading-relaxed">
                <div>
                  <dt className="font-bold text-[var(--emg-muted)]">{isEn ? "Situation" : "الموقف"}</dt>
                  <dd className="text-[var(--emg-ink)]">{entry.situation || "—"}</dd>
                </div>
                <div>
                  <dt className="font-bold text-[var(--emg-muted)]">
                    {isEn ? "Mistake / challenge" : "الغلط أو التحدي"}
                  </dt>
                  <dd className="text-[var(--emg-ink)]">{entry.mistakeOrChallenge || "—"}</dd>
                </div>
                <div>
                  <dt className="font-bold text-[var(--emg-muted)]">
                    {isEn ? "Solution learned" : "الدرس/الحل"}
                  </dt>
                  <dd className="font-semibold text-[var(--emg-success)]">
                    {entry.solutionLearned || "—"}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      )}

      <Drawer
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId
          ? isEn
            ? "Edit experience entry"
            : "تعديل سجل الخبرة"
          : isEn
            ? "Add experience entry"
            : "إضافة سجل خبرة"}
        subtitle={
          isEn
            ? "Saved locally in this browser. No backend."
            : "بيتحفظ محليًا في المتصفح. مفيش سيرفر."
        }
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="emg-btn emg-btn-secondary" onClick={() => setFormOpen(false)}>
              {isEn ? "Cancel" : "إلغاء"}
            </button>
            <button type="button" className="emg-btn emg-btn-primary" onClick={saveEntry}>
              <Save size={15} aria-hidden="true" />
              {isEn ? "Save entry" : "حفظ السجل"}
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="emg-label" htmlFor="exp-date">
                {isEn ? "Date" : "التاريخ"}
              </label>
              <input
                id="exp-date"
                type="date" dir="ltr" aria-describedby="exp-date-fmt"
                className="emg-input num-tabular"
                value={form.dateISO}
                onChange={(event) => setForm((previous) => ({ ...previous, dateISO: event.target.value }))}
              />
<DateFormatHint id="exp-date-fmt" />
            </div>
            <div>
              <label className="emg-label" htmlFor="exp-tag">
                {isEn ? "Tag" : "الوسم"}
              </label>
              <select
                id="exp-tag"
                className="emg-select"
                value={form.tag}
                onChange={(event) =>
                  setForm((previous) => ({ ...previous, tag: event.target.value as ExperienceTag }))
                }
              >
                {EXPERIENCE_TAGS.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="emg-label" htmlFor="exp-title">
              {isEn ? "Title" : "العنوان"}
            </label>
            <input
              id="exp-title"
              className="emg-input"
              value={form.title}
              onChange={(event) => setForm((previous) => ({ ...previous, title: event.target.value }))}
              placeholder={isEn ? "e.g. Missing invoice in the ledger" : "مثال: فاتورة ناقصة في الأستاذ"}
            />
          </div>
          <div>
            <label className="emg-label" htmlFor="exp-situation">
              {isEn ? "Situation" : "الموقف"}
            </label>
            <textarea
              id="exp-situation"
              className="emg-textarea"
              value={form.situation}
              onChange={(event) => setForm((previous) => ({ ...previous, situation: event.target.value }))}
              placeholder={isEn ? "What happened…" : "اللي حصل إيه؟"}
            />
          </div>
          <div>
            <label className="emg-label" htmlFor="exp-mistake">
              {isEn ? "Mistake / challenge" : "الغلط أو التحدي"}
            </label>
            <textarea
              id="exp-mistake"
              className="emg-textarea"
              value={form.mistakeOrChallenge}
              onChange={(event) => setForm((previous) => ({ ...previous, mistakeOrChallenge: event.target.value }))}
              placeholder={isEn ? "What was the problem?" : "المشكلة كانت إيه؟"}
            />
          </div>
          <div>
            <label className="emg-label" htmlFor="exp-solution">
              {isEn ? "Solution learned" : "الدرس / الحل اللي اتعلمته"}
            </label>
            <textarea
              id="exp-solution"
              className="emg-textarea"
              value={form.solutionLearned}
              onChange={(event) => setForm((previous) => ({ ...previous, solutionLearned: event.target.value }))}
              placeholder={isEn ? "What did you learn?" : "اتعلمت إيه؟"}
            />
          </div>
          {formError ? (
            <p className="emg-danger-text rounded-xl border border-[var(--emg-danger)] bg-[#FDECEC] p-2.5 text-xs font-semibold">
              ⚠ {formError}
            </p>
          ) : null}
        </div>
      </Drawer>

      <ConfirmModal
        open={deleteTarget !== null}
        title={isEn ? "Delete experience entry?" : "حذف سجل الخبرة؟"}
        message={
          isEn
            ? `The entry "${deleteTarget?.title ?? ""}" will be permanently removed from this browser. This cannot be undone.`
            : `هيتم حذف السجل «${deleteTarget?.title ?? ""}» نهائيًا من المتصفح. الخطوة دي مش قابلة للتراجع.`
        }
        confirmLabel={isEn ? "Delete" : "حذف"}
        cancelLabel={isEn ? "Cancel" : "إلغاء"}
        tone="danger"
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </section>
  );
}

/* --------------------------------------------------------------------------
   3. Training tax control
   -------------------------------------------------------------------------- */

function TaxSection({ api }: { api: AppApi }) {
  const { state, isEn, patchState, addAudit, showToast } = api;
  const permissions = ROLE_PERMISSIONS_MATRIX[state.demoRole];
  const canEdit = permissions.canEditTax;
  const [rateDraft, setRateDraft] = useState(state.taxConfig.defaultRatePercent.toFixed(2));
  const [rateError, setRateError] = useState("");

  useEffect(() => {
    setRateDraft(state.taxConfig.defaultRatePercent.toFixed(2));
  }, [state.taxConfig.defaultRatePercent]);

  const saveRate = () => {
    if (!canEdit) return;
    const minor = parseMoneyToMinor(rateDraft);
    if (minor === null) {
      setRateError(
        isEn
          ? "Enter a numeric rate with at most 2 decimals (0–100)."
          : "اكتب نسبة رقمية بحد أقصى رقمين عشريين (0–100).",
      );
      return;
    }
    const rate = minor / 100;
    if (rate < 0 || rate > 100) {
      setRateError(isEn ? "Rate must be between 0 and 100." : "النسبة لازم تكون بين 0 و 100.");
      return;
    }
    if (rate === state.taxConfig.defaultRatePercent) {
      setRateError("");
      showToast(isEn ? "Rate unchanged" : "النسبة زي ما هي", "info");
      return;
    }
    patchState({
      taxConfig: {
        ...state.taxConfig,
        defaultRatePercent: rate,
        lastUpdatedAt: new Date().toISOString(),
      },
    });
    addAudit({
      actionType: "tax_rate_change",
      summaryAr: "تم تغيير نسبة الضريبة التدريبية",
      beforeValue: formatPercent(state.taxConfig.defaultRatePercent),
      afterValue: formatPercent(rate),
    });
    setRateError("");
    showToast(isEn ? "Training tax rate updated" : "تم تحديث نسبة الضريبة التدريبية", "success");
  };

  /* The on/off switch is available to every role; rate and treatment stay
     restricted by `canEditTax`. */
  const toggleTax = () => {
    const next = !state.taxConfig.enabled;
    patchState({
      taxConfig: { ...state.taxConfig, enabled: next, lastUpdatedAt: new Date().toISOString() },
    });
    addAudit({
      actionType: "tax_toggle",
      summaryAr: next ? "تم تفعيل الضريبة التدريبية" : "تم إيقاف الضريبة التدريبية",
      beforeValue: String(state.taxConfig.enabled),
      afterValue: String(next),
    });
    showToast(
      next
        ? isEn
          ? "Training tax ON"
          : "الضريبة التدريبية مفعّلة"
        : isEn
          ? "Training tax OFF"
          : "الضريبة التدريبية مطفأة",
      "info",
    );
  };

  const setTreatment = (treatment: TaxTreatment) => {
    if (!canEdit || state.taxConfig.defaultTreatment === treatment) return;
    patchState({
      taxConfig: {
        ...state.taxConfig,
        defaultTreatment: treatment,
        lastUpdatedAt: new Date().toISOString(),
      },
    });
    addAudit({
      actionType: "tax_treatment_change",
      summaryAr: "تم تغيير معاملة الضريبة التدريبية",
      beforeValue: state.taxConfig.defaultTreatment,
      afterValue: treatment,
    });
    showToast(isEn ? "Tax treatment updated" : "تم تحديث معاملة الضريبة", "success");
  };

  return (
    <section className="emg-card emg-card-pad">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="emg-section-title">
          <Percent size={17} aria-hidden="true" />
          {isEn ? "Training tax control" : "إعدادات الضريبة التدريبية"}
        </h2>
        <span
          data-testid="tax-settings-status"
          data-enabled={state.taxConfig.enabled}
          data-rate={state.taxConfig.defaultRatePercent}
          className={cn(
            "emg-badge num-tabular",
            state.taxConfig.enabled ? "emg-badge-success" : "emg-badge-contra",
          )}
        >
          {state.taxConfig.enabled ? "✓" : "⚠"}
          <TrainingTaxStatus taxConfig={state.taxConfig} isEn={isEn} />
        </span>
      </div>

      <div className="emg-banner-warning mt-3 flex items-start gap-2">
        <span aria-hidden="true">⚠</span>
        <p>{isEn ? "Default training rate, not a legal tax treatment determination" : TAX_DISCLAIMER_AR}</p>
      </div>

      <p className="emg-banner-info mt-2">
        {isEn
          ? "Future posted entries will save a snapshot of the settings at posting time (taxRateSnapshot) so editing the rate here never changes accounting history."
          : "القيود المرحّلة مستقبلًا ستحفظ لقطة من الإعداد وقت الترحيل (taxRateSnapshot) بحيث لا يؤدي تعديل النسبة هنا لتغيير التاريخ المحاسبي."}
      </p>

      <div className="mt-3 divide-y divide-[var(--emg-border)] rounded-xl border border-[var(--emg-border)]">
        <div className="flex items-center justify-between gap-3 p-3">
          <div>
            <p className="text-xs font-bold text-[var(--emg-ink)]">
              {isEn ? "Enable training tax" : "تفعيل الضريبة التدريبية"}
            </p>
            <p className="text-[11px] text-[var(--emg-muted)]">
              {isEn ? "Default OFF for the training demo." : "افتراضي OFF في التجربة التعليمية."}
            </p>
          </div>
          <Switch checked={state.taxConfig.enabled} onChange={toggleTax} label="تفعيل الضريبة التدريبية" />
        </div>

        <div className="p-3">
          <label className="emg-label" htmlFor="tax-rate">
            {isEn ? "Default rate (%)" : "النسبة الافتراضية (%)"}
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="tax-rate"
              className="emg-input num-tabular max-w-[160px]"
              dir="ltr"
              inputMode="decimal"
              value={rateDraft}
              onChange={(event) => {
                const value = event.target.value.replace(/[^\d.]/g, "");
                const firstDot = value.indexOf(".");
                const cleaned =
                  firstDot >= 0
                    ? value.slice(0, firstDot + 1) + value.slice(firstDot + 1).replace(/\./g, "")
                    : value;
                setRateDraft(cleaned.slice(0, 6));
                setRateError("");
              }}
              disabled={!canEdit}
              aria-invalid={Boolean(rateError)}
            />
            <button
              type="button"
              className="emg-btn emg-btn-secondary"
              onClick={saveRate}
              disabled={!canEdit}
            >
              <Save size={15} aria-hidden="true" />
              {isEn ? "Save rate" : "حفظ النسبة"}
            </button>
          </div>
          {rateError ? (
            <p className="emg-danger-text mt-1 text-[11px] font-semibold">⚠ {rateError}</p>
          ) : (
            <p className="num-tabular mt-1 text-[11px] text-[var(--emg-muted)]" dir="ltr">
              {formatPercent(state.taxConfig.defaultRatePercent)}
            </p>
          )}
        </div>

        <div className="p-3">
          <p className="emg-label">{isEn ? "Tax treatment" : "معاملة الضريبة"}</p>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(TAX_TREATMENT_LABELS) as TaxTreatment[]).map((treatment) => (
              <button
                key={treatment}
                type="button"
                className="emg-chip"
                data-active={state.taxConfig.defaultTreatment === treatment}
                onClick={() => setTreatment(treatment)}
                disabled={!canEdit}
                aria-pressed={state.taxConfig.defaultTreatment === treatment}
              >
                {isEn ? TAX_TREATMENT_LABELS[treatment].en : TAX_TREATMENT_LABELS[treatment].ar}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--emg-surface-alt)] p-3">
          <span className="text-[11px] text-[var(--emg-muted)]">
            {isEn ? "Last updated" : "آخر تحديث"}
          </span>
          <span className="num-tabular text-[11px] font-semibold text-[var(--emg-ink)]" dir="ltr">
            {formatDateTimeAR(state.taxConfig.lastUpdatedAt)}
          </span>
        </div>
      </div>

      {!canEdit ? (
        <p className="emg-banner-info mt-2">
          {isEn
            ? `Preview role (${state.demoRole}) is read-only — switch to OWNER or ADMIN from the Demo Role Preview to edit training tax.`
            : `معاينة الدور الحالي (${state.demoRole}) للعرض فقط — بدّل إلى OWNER أو ADMIN من معاينة الأدوار التجريبية عشان تعدّل الضريبة.`}
        </p>
      ) : null}
    </section>
  );
}

/* --------------------------------------------------------------------------
   4. Demo role preview
   -------------------------------------------------------------------------- */

const DEMO_ROLES: DemoRole[] = ["OWNER", "ADMIN", "INSTRUCTOR", "STUDENT", "REVIEWER"];

function RolePreviewSection({ api }: { api: AppApi }) {
  const { state, isEn, patchState, addAudit, showToast } = api;
  const permissions = ROLE_PERMISSIONS_MATRIX[state.demoRole];

  const switchRole = (role: DemoRole) => {
    if (state.demoRole === role) return;
    patchState({ demoRole: role });
    addAudit({
      actionType: "role_preview_changed",
      summaryAr: `تم تغيير المعاينة إلى دور ${role}`,
      beforeValue: state.demoRole,
      afterValue: role,
    });
    showToast(isEn ? `Preview role: ${role}` : `الدور التجريبي: ${role}`, "info");
  };

  const permissionKeys = Object.keys(PERMISSION_LABELS) as (keyof RolePermissions)[];

  return (
    <section className="emg-card emg-card-pad">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="emg-section-title">
          <UserCog size={17} aria-hidden="true" />
          {isEn ? "Role permission preview" : "معاينة صلاحيات الأدوار"}
        </h2>
        <span className="emg-badge emg-badge-contra">
          {isEn ? "Local simulation" : "محاكاة محلية"}
        </span>
      </div>

      <div className="emg-banner-warning mt-3 flex items-start gap-2">
        <span aria-hidden="true">⚠</span>
        <p>
          {isEn
            ? "Local role preview only — this app stores all data inside your browser with no external server."
            : "معاينة محلية لصلاحيات الأدوار فقط — جميع البيانات محفوظة داخل متصفحك بدون خادم خارجي."}
        </p>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {DEMO_ROLES.map((role) => {
          const active = state.demoRole === role;
          return (
            <button
              key={role}
              type="button"
              onClick={() => switchRole(role)}
              aria-pressed={active}
              className={cn(
                "rounded-xl border p-2.5 text-start transition-colors",
                active
                  ? "border-[var(--emg-brand)] bg-[var(--emg-surface-alt)]"
                  : "border-[var(--emg-border)] bg-[var(--emg-surface)] hover:border-[var(--emg-secondary)]",
              )}
            >
              <span className="flex items-center gap-1.5">
                {active ? (
                  <CheckCircle2 size={14} aria-hidden="true" className="text-[var(--emg-success)]" />
                ) : (
                  <span className="h-3.5 w-3.5 rounded-full border border-[var(--emg-border)]" aria-hidden="true" />
                )}
                <span className="num-tabular text-xs font-bold text-[var(--emg-ink)]" dir="ltr">
                  {role}
                </span>
              </span>
              <span className="mt-0.5 block text-[10px] text-[var(--emg-muted)]">
                {isEn ? ROLE_LABELS[role].en : ROLE_LABELS[role].ar}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-[11px] leading-relaxed text-[var(--emg-muted)]">
        {isEn ? ROLE_LABELS[state.demoRole].descriptionAr : ROLE_LABELS[state.demoRole].descriptionAr}
      </p>

      <div className="mt-3 overflow-hidden rounded-xl border border-[var(--emg-border)]">
        <table className="w-full border-collapse text-start">
          <thead>
            <tr className="bg-[var(--emg-surface-alt)]">
              <th className="px-3 py-2 text-start text-[11px] font-bold text-[var(--emg-ink)]">
                {isEn ? "Capability" : "القدرة"}
              </th>
              <th className="px-3 py-2 text-center text-[11px] font-bold text-[var(--emg-ink)]">
                {state.demoRole}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--emg-border)]">
            {permissionKeys.map((key) => {
              const allowed = key === "canEditTax" || permissions[key];
              return (
                <tr key={key} data-testid={key === "canEditTax" ? "tax-permission-row" : undefined}>
                  <td className="px-3 py-2 text-xs text-[var(--emg-ink)]">
                    {isEn ? PERMISSION_LABELS[key].en : PERMISSION_LABELS[key].ar}
                    {key === "canEditTax" ? <p className="mt-1 text-[10px] leading-relaxed text-[var(--emg-muted)]">{isEn ? "The training on/off switch is available to every role; rate and treatment editing keep their existing permissions." : "التشغيل والإطفاء متاحان للجميع للتدريب؛ تعديل النسبة والمعاملة يظل حسب صلاحية الدور."}</p> : null}
                  </td>
                  <td className="px-3 py-2 text-center">
                    {allowed ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--emg-success-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--emg-success)]">
                        <Check size={12} aria-hidden="true" />
                        {key === "canEditTax" && !permissions.canEditTax ? (isEn ? "Allowed for training" : "مسموح للتدريب") : (isEn ? "Allowed" : "مسموح")}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[11px] font-bold text-[var(--emg-muted)]">
                        <X size={12} aria-hidden="true" />
                        {isEn ? "Blocked" : "ممنوع"}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------
   5. Audit log
   -------------------------------------------------------------------------- */

function auditIcon(actionType: AuditActionType): typeof FileText {
  switch (actionType) {
    case "tax_toggle":
    case "tax_rate_change":
    case "tax_treatment_change":
      return Percent;
    case "account_created":
    case "account_toggled":
      return Layers;
    case "role_preview_changed":
      return UserCog;
    case "tone_changed":
      return MessageSquareText;
    case "language_changed":
      return Languages;
    case "journey_pathway_changed":
      return Compass;
    case "backup_imported":
      return Upload;
    case "data_reset":
      return RotateCcw;
    case "onboarding_completed":
      return Sparkles;
    case "preview_lesson_answered":
      return Play;
    case "target_role_selected":
      return Target;
    case "glossary_review_toggled":
      return BookOpen;
    case "first_month_checklist_toggled":
      return CalendarRange;
    case "experience_added":
    case "experience_updated":
    case "experience_deleted":
      return NotebookPen;
    default:
      return FileText;
  }
}

function AuditLogSection({ api }: { api: AppApi }) {
  const { state, isEn } = api;
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(queryInput), 150);
    return () => window.clearTimeout(timer);
  }, [queryInput]);

  const entries = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return [...state.auditLog]
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .filter((entry) => {
        if (!normalized) return true;
        return `${entry.summaryAr} ${entry.actorRole} ${entry.actionType}`
          .toLowerCase()
          .includes(normalized);
      });
  }, [state.auditLog, query]);

  return (
    <section className="emg-card emg-card-pad">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="emg-section-title">
          <FileText size={17} aria-hidden="true" />
          {isEn ? "Audit log" : "سجل التدقيق"}
        </h2>
        <span className="num-tabular emg-badge" dir="ltr">
          {state.auditLog.length}
        </span>
      </div>

      <div className="relative mt-3">
        <Search
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
        />
        <input
          className="emg-input pe-10"
          value={queryInput}
          onChange={(event) => setQueryInput(event.target.value)}
          placeholder={isEn ? "Search audit events…" : "ابحث في أحداث التدقيق…"}
          aria-label={isEn ? "Search audit log" : "بحث في سجل التدقيق"}
        />
        {queryInput ? (
          <button
            type="button"
            className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--emg-muted)] hover:bg-[var(--emg-surface-alt)]"
            onClick={() => {
              setQueryInput("");
              setQuery("");
            }}
            aria-label={isEn ? "Clear search" : "مسح البحث"}
          >
            <X size={15} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {entries.length === 0 ? (
        <div className="mt-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-4 text-center">
          <CheckCircle2 size={22} aria-hidden="true" className="mx-auto text-[var(--emg-success)]" />
          <p className="mt-1 text-sm font-bold text-[var(--emg-ink)]">
            {isEn ? "No audit events yet" : "مفيش أحداث تدقيق لسه"}
          </p>
          <p className="mt-1 text-xs text-[var(--emg-muted)]">
            {isEn
              ? "Every real change (tone, language, tax, accounts, roles, backups) is recorded here."
              : "كل تغيير حقيقي (الروح، اللغة، الضريبة، الحسابات، الأدوار، النسخ) بيتسجل هنا."}
          </p>
        </div>
      ) : (
        <ul className="mt-2 space-y-2">
          {entries.map((entry) => {
            const Icon = auditIcon(entry.actionType);
            return (
              <li key={entry.id} className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
                <div className="flex items-start gap-2">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{ background: "var(--emg-surface-alt)", color: "var(--emg-brand)" }}
                    aria-hidden="true"
                  >
                    <Icon size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold leading-relaxed text-[var(--emg-ink)]">
                      {entry.summaryAr}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      <span className="num-tabular rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-muted)]" dir="ltr">
                        {formatDateTimeAR(entry.timestamp)}
                      </span>
                      <span className="num-tabular rounded-full border border-[var(--emg-border)] px-2 py-0.5 text-[10px] font-bold text-[var(--emg-brand)]" dir="ltr">
                        {entry.actorRole}
                      </span>
                    </div>
                    {entry.beforeValue !== undefined || entry.afterValue !== undefined ? (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[10px]">
                        <span className="rounded-md bg-[var(--emg-surface-alt)] px-1.5 py-0.5 font-semibold text-[var(--emg-muted)]">
                          {isEn ? "Before" : "قبل"}: {entry.beforeValue ?? "—"}
                        </span>
                        <span aria-hidden="true">←</span>
                        <span className="rounded-md bg-[var(--emg-success-bg)] px-1.5 py-0.5 font-semibold text-[var(--emg-success)]">
                          {isEn ? "After" : "بعد"}: {entry.afterValue ?? "—"}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-2 flex items-center gap-1.5 text-[10px] text-[var(--emg-muted)]">
        <CalendarRange size={12} aria-hidden="true" />
        {isEn
          ? "Newest first · timestamps displayed DD/MM/YYYY HH:mm · stored locally only."
          : "الأحدث أولًا · التاريخ/TIME بالشكل DD/MM/YYYY HH:mm · محفوظ محليًا بس."}
      </p>
    </section>
  );
}
