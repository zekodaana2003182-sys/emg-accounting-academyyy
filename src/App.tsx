import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Info } from "lucide-react";
import AppShell from "@/components/layout/AppShell";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import PreviewLessonDrawer from "@/components/onboarding/PreviewLessonDrawer";
import LessonPlayer from "@/components/learning/LessonPlayer";
import SkipLessonChallengeModal from "@/components/learning/SkipLessonChallengeModal";
import LockedLessonPreviewCard from "@/components/learning/LockedLessonPreviewCard";
import { ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import { getCurrentJourneyLesson, getLessonUnlock } from "@/utils/lessonUnlock";
import { saveSkipUnlock } from "@/utils/skipUnlockStorage";
import { countSkipChallengeQuestions } from "@/utils/questionPicker";
import { recordDaily } from "@/utils/dailyProgress";
import { closeLessonPreviewRoute, openLessonRoute } from "@/utils/lessonRoute";
import { createInitialState, loadState, persistState } from "@/services/dataRepository";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  handleSignedIn,
  handleSignedOut,
  requestSync,
  startSyncWatcher,
} from "@/services/syncService";
import AuthModal, { PasswordRecoveryModal } from "@/components/auth/AuthModal";
import SyncConflictModal from "@/components/auth/SyncConflictModal";
import { BASELINE_ACCOUNTS, RESERVED_EXPANSION_ACCOUNTS } from "@/config/emgConfig";
import {
  buildSamplePracticeEntries,
  createReversingEntry,
  hasSamplePracticeEntries,
  postJournalEntry,
} from "@/engine/accountingEngine";
import {
  buildClosingEntry,
  previewPeriodClose,
  validatePeriodReopen,
} from "@/engine/financialStatements";
import { hasOpeningCapital } from "@/engine/openingEntry";
import {
  buildRouteHash,
  defaultRouteSub,
  parseRouteHash,
  REFERENCE_SUB_SLUG,
  referenceSectionForSlug,
  unknownRouteReason,
} from "@/utils/routeHash";
import {
  recordSkillAttempt as recordSkillAttemptEngine,
  recordSpacedReviewResult,
} from "@/engine/masteryEngine";
import { createId } from "@/utils/helpers";
import { SIMULATOR_TASKS } from "@/data/simulatorTasksPart1";
import {
  buildTask16ErrorEntry,
  MESSY_INBOX_DOCS,
  SIMULATOR_TASKS_PART2,
  TASK16_ERROR_ENTRY_SPEC,
} from "@/data/simulatorTasksPart2";
import {
  gradeSimulatorEntry,
  gradeTask16NetEffect,
  resolveSimulatorAccounts,
} from "@/engine/simulatorGrader";
import type {
  AppStateV1,
  AuditLogEntry,
  SkillAttemptInput,
  TaxTreatment,
} from "@/types/domain";
import type { SimulatorState } from "@/types/simulator";
import type { JournalLine } from "@/types/accounting";
import type { JournalEntry } from "@/types/accounting";
import type {
  AppApi,
  AuditDraft,
  SaveStatus,
  StatePatch,
  ReferencesSection,
  TabId,
  ToastKind,
  ToastMessage,
} from "@/types/ui";

/* ==========================================================================
   Root App — single source of truth, debounced persistence, direction + motion
   effects, onboarding gate, toasts and per-tab error boundaries.
   ========================================================================== */

export default function App() {
  const [state, setState] = useState<AppStateV1>(() => loadState());
  /* Captured during the FIRST render: child tabs normalise an unknown sub-route (e.g. #lab/zzz) in their
     own effects, which run before this component's effects — reading the hash later would miss it. */
  const [initialUnknownRoute] = useState(() => unknownRouteReason(window.location.hash));
  const initialUnknownHandled = useRef(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  /* Deep links: the URL hash (#lab/ledger, #references/glossary …) decides the
     first screen, so a refresh returns to the same place. */
  const [initialRoute] = useState(() => parseRouteHash(window.location.hash));
  const [activeTab, setActiveTab] = useState<TabId>(initialRoute?.tab ?? "home");
  const [routeSub, setRouteSub] = useState<string | null>(initialRoute?.sub ?? null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [lessonOpen, setLessonOpen] = useState(false);
  const [retakeOpen, setRetakeOpen] = useState(false);
  const [referencesSection, setReferencesSection] = useState<ReferencesSection>(
    () =>
      (initialRoute?.tab === "references"
        ? referenceSectionForSlug(initialRoute.sub)
        : null) ?? "roles",
  );
  const [quickLessonId, setQuickLessonId] = useState<string | null>(null);
  const [guideOpenSignal, setGuideOpenSignal] = useState(0);
  const [skipTargetId, setSkipTargetId] = useState<string | null>(null);
  /* Locked lesson → preview card (the lesson itself stays locked). */
  const [previewLessonId, setPreviewLessonId] = useState<string | null>(null);
  /* Supabase auth modal (guests keep using the app locally). */
  const [authOpen, setAuthOpen] = useState(false);
  /* Opened when the learner returns from the password-recovery email link. */
  const [recoveryOpen, setRecoveryOpen] = useState(false);

  const stateRef = useRef(state);
  const toastTimer = useRef<number | null>(null);
  const routeLessonRef = useRef<string | null>(null);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const activeTabRef = useRef<TabId>(activeTab);
  const referencesSectionRef = useRef<ReferencesSection>(referencesSection);
  useEffect(() => {
    activeTabRef.current = activeTab;
    referencesSectionRef.current = referencesSection;
  }, [activeTab, referencesSection]);

  /* The ref is updated in the same tick as the state: a freshly mounted tab
     reports its screen from an effect that runs BEFORE any App effect, so the
     ref must already point at the new tab (otherwise the hash gets a wrong tab). */
  const applyActiveTab = useCallback((tab: TabId) => {
    activeTabRef.current = tab;
    setActiveTab(tab);
  }, []);

  /* ------------------------- Persistence (debounced 200ms) ------------------------- */
  useEffect(() => {
    setSaveStatus("saving");
    const timer = window.setTimeout(() => {
      persistState(state);
      setSaveStatus("saved");
      requestSync(); // mirror the 7 keys to Supabase (debounced, guests skip)
    }, 200);
    return () => window.clearTimeout(timer);
  }, [state]);

  /* ------------------------- Supabase session + cloud sync ------------------------- */
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    startSyncWatcher();
    let cancelled = false;
    const applySession = async (userId: string | null) => {
      if (cancelled) return;
      if (userId) {
        const { data } = await supabase.auth.getUser();
        if (cancelled || !data.user) return;
        await handleSignedIn(data.user);
        // Cloud data (if any) just landed in localStorage → reload App state.
        setState(loadState());
      } else {
        handleSignedOut();
      }
    };
    void supabase.auth.getSession().then(({ data }) => {
      void applySession(data.session?.user.id ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") setRecoveryOpen(true);
      void applySession(session?.user.id ?? null);
    });
    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = useCallback(async () => {
    await supabase.auth.signOut();
    handleSignedOut();
  }, []);

  /* ------------------------- Direction + motion ------------------------- */
  useEffect(() => {
    // The interface is always Arabic / RTL (the English LTR mode was removed).
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";
  }, []);

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = state.reducedMotion ? "true" : "false";
  }, [state.reducedMotion]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  /* ------------------------- State API ------------------------- */
  const patchState = useCallback((patch: StatePatch) => {
    setState((previous) => {
      const partial = typeof patch === "function" ? patch(previous) : patch;
      return { ...previous, ...partial, savedAtISO: new Date().toISOString() } as AppStateV1;
    });
  }, []);

  const addAudit = useCallback((draft: AuditDraft) => {
    const entry: AuditLogEntry = {
      id: createId("audit"),
      timestamp: new Date().toISOString(),
      actorRole: draft.actorRole ?? stateRef.current.demoRole,
      actionType: draft.actionType,
      summaryAr: draft.summaryAr,
      beforeValue: draft.beforeValue,
      afterValue: draft.afterValue,
    };
    setState((previous) => ({
      ...previous,
      auditLog: [entry, ...previous.auditLog].slice(0, 500),
      savedAtISO: new Date().toISOString(),
    }));
  }, []);

  const showToast = useCallback((message: string, kind: ToastKind = "info") => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: createId("toast"), message, kind });
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  /* Opens #lesson/<id>: the player when the lesson is open, the preview card when it is locked. */
  const openLesson = useCallback((lessonId: string) => {
    openLessonRoute(lessonId);
  }, []);

  const openSkipChallenge = useCallback((lessonId: string) => {
    const access = getLessonUnlock(lessonId, stateRef.current);
    if (access.unlocked || !access.lesson || !access.previousLesson) {
      if (!access.lesson) showToast(access.reasonAr, "info");
      return;
    }
    // Any locked lesson can be opened by solving questions of its direct previous lesson —
    // even when that lesson is locked too. With no questions to ask yet, show the preview card
    // (it says the questions are still being prepared).
    if (countSkipChallengeQuestions(access.previousLesson) === 0) {
      openLessonRoute(lessonId);
      return;
    }
    setSkipTargetId(lessonId);
  }, [showToast]);

  const closeSkipChallenge = useCallback(() => setSkipTargetId(null), []);
  const completeSkipChallenge = useCallback((targetId: string, previousId: string, result: { score: number; total: number }) => {
    const access = getLessonUnlock(targetId, stateRef.current);
    if (!access.lesson || access.previousLesson?.id !== previousId) return { ok: false, persisted: false };
    const saved = saveSkipUnlock(targetId, previousId, result);
    if (saved.ok) setState((previous) => ({ ...previous }));
    return saved;
  }, []);
  const openSkippedTarget = useCallback((lessonId: string) => {
    setSkipTargetId(null);
    openLesson(lessonId);
  }, [openLesson]);
  const closeLessonPreview = useCallback(() => {
    setPreviewLessonId(null);
    closeLessonPreviewRoute();
  }, []);
  /* Replace the card with another lesson (replaceState: no extra history entry). */
  const navigateFromPreview = useCallback((lessonId: string) => {
    setPreviewLessonId(null);
    openLessonRoute(lessonId, { replace: true });
  }, []);
  const startSkipFromPreview = useCallback((lessonId: string) => {
    setPreviewLessonId(null);
    closeLessonPreviewRoute();
    setSkipTargetId(lessonId);
  }, []);
  const returnToCurrentLesson = useCallback(() => {
    const lesson = getCurrentJourneyLesson(stateRef.current);
    setSkipTargetId(null);
    applyActiveTab("home");
    if (lesson) openLesson(lesson.id);
    else window.location.hash = "journey";
  }, [openLesson]);

  const returnToJourney = useCallback(() => {
    applyActiveTab("home");
    window.location.hash = "journey";
  }, []);

  useEffect(() => {
    if (!state.onboardingCompleted) return;
    const syncLessonHash = () => {
      const hash = window.location.hash;
      const match = /^#lesson\/([a-zA-Z0-9_-]+)$/.exec(hash);
      if (match) {
        const access = getLessonUnlock(match[1], stateRef.current);
        if (!access.lesson) {
          showToast(access.reasonAr, "info");
          window.location.replace("#journey");
          return;
        }
        if (!access.unlocked) {
          // Locked: never open the player — show the preview card over the current screen.
          if (routeLessonRef.current !== null) {
            routeLessonRef.current = null;
            setQuickLessonId(null);
          }
          setPreviewLessonId(match[1]);
          return;
        }
        setPreviewLessonId(null);
        if (routeLessonRef.current !== match[1]) {
          routeLessonRef.current = match[1];
          setQuickLessonId(match[1]);
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      } else {
        setPreviewLessonId(null);
        if (hash.startsWith("#lesson/")) {
          showToast("الدرس غير موجود.", "info");
          window.location.replace("#journey");
        }
        if (routeLessonRef.current !== null) {
          routeLessonRef.current = null;
          setQuickLessonId(null);
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      }
    };
    syncLessonHash();
    window.addEventListener("hashchange", syncLessonHash);
    return () => window.removeEventListener("hashchange", syncLessonHash);
  }, [state.onboardingCompleted, showToast]);

  /* ------------------------- Hash routing ------------------------- */
  const writeRouteHash = useCallback((tab: TabId, sub: string | null) => {
    const next = buildRouteHash(tab, sub);
    if (window.location.hash !== next) window.location.hash = next;
  }, []);

  /* back / forward / manual hash edits → screen state */
  useEffect(() => {
    if (!state.onboardingCompleted) return;
    const syncRouteFromHash = () => {
      const parsed = parseRouteHash(window.location.hash);
      const unknown = unknownRouteReason(window.location.hash);
      if (unknown) {
        showToast(unknown === "tab" ? "الرابط ده مش معروف — رجّعناك لرحلتي." : "القسم ده مش موجود — فتحنالك الصفحة الرئيسية للتبويب.", "info");
      }
      if (!parsed) {
        if (unknown === "tab") window.location.replace("#journey");
        return; // lesson routes are handled by the effect above
      }
      applyActiveTab(parsed.tab);
      setRouteSub(parsed.sub);
      if (parsed.tab === "references") {
        const section = referenceSectionForSlug(parsed.sub);
        if (section) setReferencesSection(section);
      }
    };
    window.addEventListener("hashchange", syncRouteFromHash);
    // A refresh / pasted link with an unknown path gets the same friendly message.
    const initialUnknown = initialUnknownHandled.current
      ? unknownRouteReason(window.location.hash)
      : (initialUnknownRoute ?? unknownRouteReason(window.location.hash));
    initialUnknownHandled.current = true;
    if (initialUnknown) {
      showToast(initialUnknown === "tab" ? "الرابط ده مش معروف — رجّعناك لرحلتي." : "القسم ده مش موجود — فتحنالك الصفحة الرئيسية للتبويب.", "info");
      if (initialUnknown === "tab") window.location.replace("#journey");
    }
    return () => window.removeEventListener("hashchange", syncRouteFromHash);
  }, [state.onboardingCompleted, showToast, initialUnknownRoute]);

  /* a tab reports the internal screen it shows → hash follows */
  const handleRouteSubChange = useCallback((sub: string | null) => {
    setRouteSub(sub);
    // A lesson route (#lesson/<id> → the player or the locked-lesson preview card) always wins:
    // a tab that (re)mounts underneath it must not overwrite the hash and close the card.
    if (window.location.hash.startsWith("#lesson/")) return;
    const tab = activeTabRef.current;
    const next = buildRouteHash(tab, sub);
    if (window.location.hash === next) return;
    // Keep an inner-tab segment (#lab/ledger/trial-balance) when the screen itself is unchanged.
    if (window.location.hash.startsWith(`${next}/`)) return;
    const current = parseRouteHash(window.location.hash);
    const hasDefaultScreen = defaultRouteSub(tab, referencesSectionRef.current) !== null;
    if (hasDefaultScreen && current && current.tab === tab && current.sub === null) {
      // A bare "#lab" is just being normalised to its default screen
      // (the challenges hub is a real screen, so it is never replaced).
      window.history.replaceState(null, "", next);
    } else {
      window.location.hash = next;
    }
  }, []);

  const handleTabChange = useCallback(
    (tab: TabId) => {
      if (tab !== activeTabRef.current) {
        const sub = defaultRouteSub(tab, referencesSectionRef.current);
        applyActiveTab(tab);
        setRouteSub(sub);
        writeRouteHash(tab, sub);
      }
      window.scrollTo({ top: 0, behavior: stateRef.current.reducedMotion ? "auto" : "smooth" });
    },
    [writeRouteHash],
  );

  const openPreviewLesson = useCallback(() => setLessonOpen(true), []);
  const closePreviewLesson = useCallback(() => setLessonOpen(false), []);
  const retakeDiagnostic = useCallback(() => setRetakeOpen(true), []);

  const handleReferencesSectionChange = useCallback(
    (section: ReferencesSection) => {
      setReferencesSection(section);
      const sub = REFERENCE_SUB_SLUG[section];
      setRouteSub(sub);
      if (activeTabRef.current === "references") writeRouteHash("references", sub);
    },
    [writeRouteHash],
  );

  const openReferencesSection = useCallback((section: ReferencesSection) => {
    const sub = REFERENCE_SUB_SLUG[section];
    setReferencesSection(section);
    applyActiveTab("references");
    setRouteSub(sub);
    writeRouteHash("references", sub);
    window.scrollTo({ top: 0, behavior: stateRef.current.reducedMotion ? "auto" : "smooth" });
  }, [writeRouteHash]);

  const openUserGuide = useCallback(() => {
    if (activeTabRef.current !== "profile") {
      const sub = defaultRouteSub("profile", referencesSectionRef.current);
      applyActiveTab("profile");
      setRouteSub(sub);
      writeRouteHash("profile", sub);
    }
    setGuideOpenSignal((n) => n + 1);
    window.scrollTo({ top: 0, behavior: stateRef.current.reducedMotion ? "auto" : "smooth" });
  }, [writeRouteHash]);

  /* ------------------------- Journal lab actions ------------------------- */
  const saveJournalDraft = useCallback(
    (draft: JournalEntry, options?: { logAudit?: boolean }) => {
      const logAudit = options?.logAudit ?? true;
      setState((previous) => {
        const entries = previous.journalEntries ?? [];
        const existing = entries.some((entry) => entry.id === draft.id);
        const nextEntries = existing
          ? entries.map((entry) => (entry.id === draft.id ? draft : entry))
          : [draft, ...entries];
        return {
          ...previous,
          journalEntries: nextEntries,
          savedAtISO: new Date().toISOString(),
        };
      });
      if (logAudit) {
        addAudit({
          actionType: "journal_draft_saved",
          summaryAr: `تم حفظ مسودة القيد — ${draft.description || "بدون وصف"}`,
          beforeValue: "غير محفوظ",
          afterValue: draft.id,
        });
      }
    },
    [addAudit],
  );

  const deleteJournalDraft = useCallback(
    (id: string) => {
      if (stateRef.current.demoRole === "REVIEWER") return;
      const target = (stateRef.current.journalEntries ?? []).find((entry) => entry.id === id);
      if (!target || target.status !== "draft") return;
      setState((previous) => ({
        ...previous,
        journalEntries: (previous.journalEntries ?? []).filter((entry) => entry.id !== id),
        savedAtISO: new Date().toISOString(),
      }));
      addAudit({
        actionType: "journal_draft_deleted",
        summaryAr: `تم حذف مسودة القيد — ${target.description || target.id}`,
        beforeValue: target.entryNumber,
        afterValue: "محذوفة",
      });
    },
    [addAudit],
  );

  const postJournalDraft = useCallback(
    (draft: JournalEntry, chosenTreatment?: TaxTreatment) => {
      const current = stateRef.current;
      if (current.demoRole === "REVIEWER") {
        return { ok: false as const, validation: undefined, entry: undefined };
      }
      const allAccounts = [...BASELINE_ACCOUNTS, ...(current.customAccounts ?? [])];
      const result = postJournalEntry({
        draft,
        existingEntries: current.journalEntries ?? [],
        allAccounts,
        taxConfig: current.taxConfig,
        closedPeriods: current.closedPeriods ?? [],
        nextSeq: current.nextEntrySeq ?? 1,
        chosenTreatment: chosenTreatment ?? current.taxConfig.defaultTreatment,
        applyTaxSnapshot: true,
        nowISO: new Date().toISOString(),
      });
      if (!result.ok || !result.entry) {
        return { ok: false as const, validation: result.validation, entry: undefined };
      }
      const posted = result.entry;
      setState((previous) => {
        const entries = previous.journalEntries ?? [];
        const exists = entries.some((entry) => entry.id === posted.id);
        const nextEntries = exists
          ? entries.map((entry) => (entry.id === posted.id ? posted : entry))
          : [posted, ...entries];
        return {
          ...previous,
          journalEntries: nextEntries,
          nextEntrySeq: (previous.nextEntrySeq ?? 1) + 1,
          savedAtISO: new Date().toISOString(),
        };
      });
      addAudit({
        actionType: "journal_posted",
        summaryAr: `تم ترحيل القيد ${posted.entryNumber} — ${posted.description}`,
        beforeValue: "مسودة",
        afterValue: posted.entryNumber,
      });
      return { ok: true as const, validation: undefined, entry: posted };
    },
    [addAudit],
  );

  const reverseJournalEntry = useCallback(
    (entryId: string, reversalDateISO: string, reason: string) => {
      const current = stateRef.current;
      if (current.demoRole === "REVIEWER") {
        return { ok: false as const, error: "معاينة دور REVIEWER للعرض فقط." };
      }
      const entries = current.journalEntries ?? [];
      const original = entries.find((entry) => entry.id === entryId);
      if (!original) return { ok: false as const, error: "القيد الأصلي غير موجود." };
      const result = createReversingEntry(
        original,
        entries,
        current.closedPeriods ?? [],
        reversalDateISO,
        reason,
        current.nextEntrySeq ?? 1,
        createId("je-rev"),
        new Date().toISOString(),
      );
      if (!result.ok || !result.reversingEntry || !result.updatedOriginal) {
        return { ok: false as const, error: result.error ?? "تعذر عكس القيد." };
      }
      const reversing = result.reversingEntry;
      const updatedOriginal = result.updatedOriginal;
      setState((previous) => {
        const currentEntries = previous.journalEntries ?? [];
        const hasReversing = currentEntries.some((entry) => entry.id === reversing.id);
        const nextEntries = currentEntries
          .map((entry) => {
            if (entry.id === updatedOriginal.id) return updatedOriginal;
            if (entry.id === reversing.id) return reversing;
            return entry;
          })
          .concat(hasReversing ? [] : [reversing]);
        return {
          ...previous,
          journalEntries: nextEntries,
          nextEntrySeq: (previous.nextEntrySeq ?? 1) + 1,
          savedAtISO: new Date().toISOString(),
        };
      });
      addAudit({
        actionType: "journal_reversed",
        summaryAr: `تم عكس القيد ${original.entryNumber} بقيد ${reversing.entryNumber}`,
        beforeValue: original.entryNumber,
        afterValue: reversing.entryNumber,
      });
      return { ok: true as const };
    },
    [addAudit],
  );

  const seedSampleEntries = useCallback(() => {
    const current = stateRef.current;
    if (current.demoRole === "REVIEWER") {
      return { ok: false as const, message: "معاينة دور REVIEWER للعرض فقط." };
    }
    const entries = current.journalEntries ?? [];
    if (hasSamplePracticeEntries(entries)) {
      return { ok: false as const, message: "القيود التجريبية مضافة مسبقًا." };
    }
    /* SAMPLE-001 is the same capital deposit as the automatic opening entry,
       so it is skipped when capital is already recorded (never counted twice). */
    const capitalAlreadyRecorded = hasOpeningCapital(entries);
    const samples = buildSamplePracticeEntries().filter(
      (sample) => !(capitalAlreadyRecorded && sample.id === "SAMPLE-001"),
    );
    setState((previous) => {
      const currentEntries = previous.journalEntries ?? [];
      const existingKeys = new Set(currentEntries.map((entry) => entry.idempotencyKey));
      const additions = samples.filter((sample) => !existingKeys.has(sample.idempotencyKey));
      return {
        ...previous,
        journalEntries: [...additions, ...currentEntries],
        savedAtISO: new Date().toISOString(),
      };
    });
    addAudit({
      actionType: "sample_entries_seeded",
      summaryAr: capitalAlreadyRecorded
        ? "تم إدراج قيدين تجريبيين (رأس المال مسجّل افتتاحيًا)"
        : "تم إدراج 3 قيود تجريبية للاستكشاف",
      beforeValue: "غير مضافة",
      afterValue: samples.map((sample) => sample.id).join(" · "),
    });
    return {
      ok: true as const,
      message: capitalAlreadyRecorded
        ? "تم إدراج قيدين تجريبيين (رأس المال مسجّل افتتاحيًا)"
        : "تم إدراج 3 قيود تجريبية",
    };
  }, [addAudit]);

  const recordSkillAttempt = useCallback(
    (
      skillMeta: { skillId: string; titleAr: string; titleEn: string },
      input: SkillAttemptInput,
    ) => {
      const existing = stateRef.current.skillProgress[skillMeta.skillId];
      const result = recordSkillAttemptEngine(existing, skillMeta, input);
      stateRef.current = {
        ...stateRef.current,
        skillProgress: { ...stateRef.current.skillProgress, [skillMeta.skillId]: result.updated },
        reviewQueueIds: input.type
          ? [...new Set([...stateRef.current.reviewQueueIds, input.contextId])]
          : stateRef.current.reviewQueueIds,
      };
      setState((previous) => ({
        ...previous,
        skillProgress: {
          ...previous.skillProgress,
          [skillMeta.skillId]: result.updated,
        },
        reviewQueueIds: input.type
          ? [...new Set([...previous.reviewQueueIds, input.contextId])]
          : previous.reviewQueueIds,
        savedAtISO: new Date().toISOString(),
      }));
      addAudit({
        actionType: result.justMastered
          ? "skill_mastered"
          : "skill_attempt_recorded",
        summaryAr: result.justMastered
          ? `أثبت المتعلّم كفاءة في «${skillMeta.titleAr}» (2/2 بدون مساعدة)`
          : `تم تسجيل محاولة على «${skillMeta.titleAr}»`,
        beforeValue: existing?.status ?? "not_started",
        afterValue: result.updated.status,
      });
      return result;
    },
    [addAudit],
  );

  const completeGlossaryReview = useCallback(
    (termId: string, mastered: boolean) => {
      const current = stateRef.current;
      const inQueue = current.reviewQueueIds.includes(termId);
      const nextQueue = mastered
        ? current.reviewQueueIds.filter((id) => id !== termId)
        : current.reviewQueueIds;
      setState((previous) => ({
        ...previous,
        reviewQueueIds: nextQueue,
        savedAtISO: new Date().toISOString(),
      }));
      addAudit({
        actionType: "review_completed",
        summaryAr: mastered
          ? "تم إتقان المصطلح وإزالته من المراجعة"
          : "تمت مراجعة المصطلح — هيفضل في المراجعة للمرة الجاية",
        beforeValue: inQueue ? "في المراجعة" : "غير موجود",
        afterValue: mastered ? "تم الإتقان" : "للمرة الجاية",
      });
    },
    [addAudit],
  );

  const completeSpacedReview = useCallback(
    (skillId: string, passed: boolean) => {
      const existing = stateRef.current.skillProgress[skillId];
      if (!existing) return undefined;
      const updated = recordSpacedReviewResult(
        existing,
        passed,
        new Date().toISOString(),
      );
      recordDaily("reviews", 1, stateRef.current.dailyMinutes);
      setState((previous) => ({
        ...previous,
        skillProgress: {
          ...previous.skillProgress,
          [skillId]: updated,
        },
        savedAtISO: new Date().toISOString(),
      }));
      addAudit({
        actionType: "review_completed",
        summaryAr: `تمت مراجعة ${updated.titleAr} — ${passed ? "صح ✓" : "محتاج مراجعة"}`,
        beforeValue: existing.reviewDueAt ?? "بدون تاريخ",
        afterValue: updated.reviewDueAt ?? "بدون تاريخ",
      });
      return updated;
    },
    [addAudit],
  );

  const markLessonCompleted = useCallback(
    (lessonId: string) => {
      const current = stateRef.current;
      if ((current.completedLessonIds ?? []).includes(lessonId)) return;
      recordDaily("lessons", 1, current.dailyMinutes);
      setState((previous) => ({
        ...previous,
        completedLessonIds: [
          ...(previous.completedLessonIds ?? []),
          lessonId,
        ],
        savedAtISO: new Date().toISOString(),
      }));
      addAudit({
        actionType: "lesson_completed",
        summaryAr: `تم إكمال الدرس ${lessonId}`,
        beforeValue: "غير مكتمل",
        afterValue: "مكتمل",
      });
    },
    [addAudit],
  );

  const toggleGlossaryReview = useCallback(
    (termId: string) => {
      const current = stateRef.current;
      const inQueue = current.reviewQueueIds.includes(termId);
      const nextQueue = inQueue
        ? current.reviewQueueIds.filter((id) => id !== termId)
        : [...current.reviewQueueIds, termId];
      setState((previous) => ({
        ...previous,
        reviewQueueIds: nextQueue,
        savedAtISO: new Date().toISOString(),
      }));
      addAudit({
        actionType: "glossary_review_toggled",
        summaryAr: inQueue
          ? "تمت إزالة المصطلح من المراجعة"
          : "تمت إضافة المصطلح إلى المراجعة",
        beforeValue: inQueue ? "في المراجعة" : "غير موجود",
        afterValue: inQueue ? "غير موجود" : "في المراجعة",
      });
    },
    [addAudit],
  );

  const closePeriodWithEntry = useCallback(
    (periodKey: string) => {
      const current = stateRef.current;
      if (current.demoRole === "REVIEWER") {
        return {
          ok: false as const,
          error: "معاينة دور REVIEWER للعرض فقط.",
        };
      }
      const accounts = [
        ...BASELINE_ACCOUNTS,
        ...(current.customAccounts ?? []),
        ...RESERVED_EXPANSION_ACCOUNTS,
      ];
      const preview = previewPeriodClose(
        periodKey,
        accounts,
        current.journalEntries ?? [],
        current.closedPeriods ?? [],
      );
      if (!preview.canClose) {
        return {
          ok: false as const,
          error:
            preview.blockers.join(" • ") || "لا يمكن إقفال الفترة.",
        };
      }
      const closing = buildClosingEntry(
        periodKey,
        accounts,
        current.journalEntries ?? [],
        current.nextEntrySeq ?? 1,
        new Date().toISOString(),
      );
      setState((previous) => ({
        ...previous,
        journalEntries: closing
          ? [closing, ...(previous.journalEntries ?? [])]
          : previous.journalEntries,
        closedPeriods: [...(previous.closedPeriods ?? []), periodKey],
        savedAtISO: new Date().toISOString(),
      }));
      addAudit({
        actionType: "period_closed",
        summaryAr: `تم إقفال الفترة ${periodKey}${
          closing ? ` وقيد الإقفال ${closing.entryNumber}` : ""
        }`,
        beforeValue: "مفتوحة",
        afterValue: "مقفلة",
      });
      return { ok: true as const };
    },
    [addAudit],
  );

  const reopenPeriod = useCallback(
    (periodKey: string, reason: string) => {
      const current = stateRef.current;
      const validation = validatePeriodReopen(
        periodKey,
        current.closedPeriods ?? [],
        current.journalEntries ?? [],
        reason,
        current.demoRole,
      );
      if (!validation.ok || !validation.reversalEntry) {
        return {
          ok: false as const,
          error: validation.error ?? "تعذر إعادة الفتح.",
        };
      }
      const reversal = createReversingEntry(
        validation.reversalEntry,
        current.journalEntries ?? [],
        (current.closedPeriods ?? []).filter(
          (period) => period !== periodKey,
        ),
        validation.reversalEntry.dateISO,
        `إعادة فتح ${periodKey} — ${reason.trim()}`,
        current.nextEntrySeq ?? 1,
        createId("reopen"),
        new Date().toISOString(),
      );
      if (
        !reversal.ok ||
        !reversal.reversingEntry ||
        !reversal.updatedOriginal
      ) {
        return {
          ok: false as const,
          error: reversal.error ?? "تعذر عكس قيد الإقفال.",
        };
      }
      setState((previous) => ({
        ...previous,
        journalEntries: [
          ...(previous.journalEntries ?? []).map((entry) =>
            entry.id === reversal.updatedOriginal?.id
              ? reversal.updatedOriginal!
              : entry,
          ),
          reversal.reversingEntry!,
        ],
        closedPeriods: (previous.closedPeriods ?? []).filter(
          (period) => period !== periodKey,
        ),
        savedAtISO: new Date().toISOString(),
      }));
      addAudit({
        actionType: "period_reopened",
        summaryAr: `تمت إعادة فتح الفترة ${periodKey} وعكس قيد الإقفال`,
        beforeValue: "مقفلة",
        afterValue: "مفتوحة",
      });
      return { ok: true as const };
    },
    [addAudit],
  );

  const startSimulator = useCallback(() => {
    const current = stateRef.current;
    const taxSnapshot = {
      enabled: current.taxConfig.enabled,
      ratePercent: current.taxConfig.defaultRatePercent,
      treatment: current.taxConfig.defaultTreatment,
    };
    const activatedReservedCodes = [
      "1011",
      "1035",
      "2015",
      "4030",
      "5015",
      ...(taxSnapshot.enabled ? ["2031"] : []),
    ];
    const simulatorState: SimulatorState = {
      started: true,
      startedAt: new Date().toISOString(),
      taxSnapshot,
      activatedReservedCodes,
      entries: [],
      closedPeriods: [],
      nextEntrySeq: 1,
      taskProgress: {},
      task15Decisions: {},
      task16ErrorSeeded: false,
      task16Identified: false,
      task17MatchedIds: [],
      task17FeesPosted: false,
      task17DepositPosted: false,
      badgeEarned: false,
    };
    setState((previous) => ({
      ...previous,
      simulatorState,
      savedAtISO: new Date().toISOString(),
    }));
    addAudit({
      actionType: "simulator_started",
      summaryAr: "تم بدء محاكاة يناير 2026",
      beforeValue: "غير بدأ",
      afterValue: "بدأت",
    });
    addAudit({
      actionType: "simulator_codes_activated",
      summaryAr: "تم تفعيل أكواد محجوزة داخل المحاكي",
      beforeValue: "6 أكواد محجوزة",
      afterValue: activatedReservedCodes.join(", "),
    });
  }, [addAudit]);

  const submitSimulatorStepEntry = useCallback(
    (taskId: string, stepId: string, lines: JournalLine[]) => {
      const current = stateRef.current;
      const sim = current.simulatorState;
      if (!sim) {
        return { ok: false as const, error: "المحاكي غير بدأ." };
      }
      const allTasks = [...SIMULATOR_TASKS, ...SIMULATOR_TASKS_PART2];
      const task = allTasks.find((item) => item.id === taskId);
      const step = task?.steps.find((item) => item.stepId === stepId);
      if (!task || !step) {
        return { ok: false as const, error: "المهمة أو الخطوة غير موجودة." };
      }
      const accounts = resolveSimulatorAccounts(
        current.customAccounts ?? [],
        sim.taxSnapshot.enabled,
      );
      const grade = gradeSimulatorEntry(step, sim.taxSnapshot.enabled, lines);
      if (!grade.ok) {
        return { ok: false as const, error: grade.messageAr };
      }
      const draft: JournalEntry = {
        id: createId("sim"),
        entryNumber: "SIM-DRAFT",
        dateISO: step.dateISO,
        description: `محاكي EMG Trading — ${step.titleAr}`,
        status: "draft",
        lines,
        idempotencyKey: createId("sim-idem"),
        totalDebitMinor: lines.reduce((sum, line) => sum + line.debitMinor, 0),
        totalCreditMinor: lines.reduce(
          (sum, line) => sum + line.creditMinor,
          0,
        ),
        taxEnabledSnapshot: sim.taxSnapshot.enabled,
        taxRateSnapshot: sim.taxSnapshot.ratePercent,
        taxTreatmentSnapshot: sim.taxSnapshot.treatment,
        periodKey: step.dateISO.slice(0, 7),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        sourceModule: "simulator",
      };
      const posted = postJournalEntry({
        draft,
        existingEntries: sim.entries,
        allAccounts: accounts,
        taxConfig: {
          enabled: sim.taxSnapshot.enabled,
          defaultRatePercent: sim.taxSnapshot.ratePercent,
          defaultTreatment: sim.taxSnapshot.treatment,
          lastUpdatedAt: new Date().toISOString(),
        },
        closedPeriods: sim.closedPeriods,
        nextSeq: sim.nextEntrySeq,
        applyTaxSnapshot: false,
        nowISO: new Date().toISOString(),
      });
      if (!posted.ok || !posted.entry) {
        return { ok: false as const, error: "تعذر ترحيل قيد المحاكي." };
      }
      const postedEntry = posted.entry;
      setState((previous) => ({
        ...previous,
        simulatorState: previous.simulatorState
          ? {
              ...previous.simulatorState,
              entries: [postedEntry, ...previous.simulatorState.entries],
              nextEntrySeq: previous.simulatorState.nextEntrySeq + 1,
              taskProgress: {
                ...previous.simulatorState.taskProgress,
                [taskId]: {
                  taskId,
                  stepId,
                  attemptsCount:
                    (previous.simulatorState.taskProgress[taskId]
                      ?.attemptsCount ?? 0) + 1,
                  usedHint:
                    previous.simulatorState.taskProgress[taskId]?.usedHint ??
                    false,
                  completed: true,
                  completedAt: new Date().toISOString(),
                  accuracy: "first-try-clean",
                },
              },
            }
          : previous.simulatorState,
        savedAtISO: new Date().toISOString(),
      }));
      addAudit({
        actionType: "simulator_step_completed",
        summaryAr: `تم إكمال خطوة ${step.titleAr} في المهمة ${task.titleAr}`,
        beforeValue: "غير مكتملة",
        afterValue: "مكتملة",
      });
      return { ok: true as const };
    },
    [addAudit],
  );

  const completeSimulatorTaskCheck = useCallback(
    (taskId: string, stepId: string, summaryAr: string) => {
      const current = stateRef.current;
      if (current.demoRole === "REVIEWER") {
        return { ok: false as const, error: "معاينة دور REVIEWER للعرض فقط." };
      }
      if (!current.simulatorState) {
        return { ok: false as const, error: "المحاكي غير بدأ." };
      }
      const nowISO = new Date().toISOString();
      setState((previous) => ({
        ...previous,
        simulatorState: previous.simulatorState
          ? {
              ...previous.simulatorState,
              taskProgress: {
                ...previous.simulatorState.taskProgress,
                [taskId]: {
                  taskId,
                  stepId,
                  attemptsCount:
                    (previous.simulatorState.taskProgress[taskId]
                      ?.attemptsCount ?? 0) + 1,
                  usedHint:
                    previous.simulatorState.taskProgress[taskId]?.usedHint ??
                    false,
                  completed: true,
                  completedAt: nowISO,
                  accuracy: "first-try-clean",
                },
              },
            }
          : previous.simulatorState,
        savedAtISO: nowISO,
      }));
      addAudit({
        actionType: "simulator_step_completed",
        summaryAr,
        beforeValue: "غير مكتملة",
        afterValue: "مكتملة",
      });
      return { ok: true as const };
    },
    [addAudit],
  );

  const rejectSimulatorInboxDoc = useCallback(
    (docId: string, reasonCode: string, note: string) => {
      const current = stateRef.current;
      if (current.demoRole === "REVIEWER") {
        return { ok: false as const, error: "معاينة دور REVIEWER للعرض فقط." };
      }
      const sim = current.simulatorState;
      if (!sim) return { ok: false as const, error: "المحاكي غير بدأ." };
      const docDef = MESSY_INBOX_DOCS.find((d) => d.id === docId);
      if (!docDef) return { ok: false as const, error: "المستند غير موجود." };
      if (reasonCode !== docDef.expectedReason) {
        return { ok: false as const, error: "سبب الرفض غير مطابق لخلل المستند." };
      }
      if (note.trim().length < 10) {
        return { ok: false as const, error: "اكتب ملاحظة مهنية (10 أحرف على الأقل)." };
      }
      const nowISO = new Date().toISOString();
      const nextDecisions = {
        ...(sim.task15Decisions ?? {}),
        [docId]: {
          action: "rejected" as const,
          reasonCode,
          note: note.trim(),
          completedAt: nowISO,
        },
      };
      const allRejected = MESSY_INBOX_DOCS.every((d) => Boolean(nextDecisions[d.id]));
      setState((previous) => ({
        ...previous,
        simulatorState: previous.simulatorState
          ? {
              ...previous.simulatorState,
              task15Decisions: nextDecisions,
              taskProgress: allRejected
                ? {
                    ...previous.simulatorState.taskProgress,
                    sim_t15: {
                      taskId: "sim_t15",
                      stepId: "sim_t15_s1",
                      attemptsCount: 1,
                      usedHint: false,
                      completed: true,
                      completedAt: nowISO,
                      accuracy: "first-try-clean",
                    },
                  }
                : previous.simulatorState.taskProgress,
            }
          : previous.simulatorState,
        savedAtISO: nowISO,
      }));
      addAudit({
        actionType: "simulator_doc_rejected",
        summaryAr: `تم رفض المستند المشبوه ${docDef.ref} بدون أي ترحيل — ${reasonCode}`,
        beforeValue: "قيد المراجعة",
        afterValue: "مرفوض (بدون قيد)",
      });
      return { ok: true as const };
    },
    [addAudit],
  );

  const seedSimulatorTask16Error = useCallback(() => {
    const current = stateRef.current;
    const sim = current.simulatorState;
    if (!sim) return;
    const errorId = TASK16_ERROR_ENTRY_SPEC.id;
    const errEntry = buildTask16ErrorEntry({
      enabled: sim.taxSnapshot.enabled,
      ratePercent: sim.taxSnapshot.ratePercent,
      treatment: sim.taxSnapshot.treatment,
    });
    const nowISO = new Date().toISOString();
    /* Idempotent inside the updater: StrictMode / double effects can call this twice
       with a stale ref — ERR-2026-01 must exist exactly once (a duplicate would leave
       1050 inflated after the single reversal). Legacy duplicates are removed too. */
    setState((previous) => {
      const prevSim = previous.simulatorState;
      if (!prevSim) return previous;
      const copies = prevSim.entries.filter((e) => e.id === errorId).length;
      if (copies > 1) {
        let kept = false;
        const deduped = prevSim.entries.filter((e) => {
          if (e.id !== errorId) return true;
          if (kept) return false;
          kept = true;
          return true;
        });
        return { ...previous, simulatorState: { ...prevSim, entries: deduped, task16ErrorSeeded: true, task16ErrorEntryId: errorId }, savedAtISO: nowISO };
      }
      if (copies === 1) {
        return prevSim.task16ErrorSeeded && prevSim.task16ErrorEntryId === errorId
          ? previous
          : { ...previous, simulatorState: { ...prevSim, task16ErrorSeeded: true, task16ErrorEntryId: errorId } };
      }
      if (prevSim.task16ErrorSeeded) return previous;
      return {
        ...previous,
        simulatorState: { ...prevSim, entries: [errEntry, ...prevSim.entries], task16ErrorSeeded: true, task16ErrorEntryId: errEntry.id },
        savedAtISO: nowISO,
      };
    });
  }, []);
  const identifySimulatorTask16Error = useCallback(
    (errorType: string) => {
      const current = stateRef.current;
      if (current.demoRole === "REVIEWER") {
        return { ok: false as const, error: "معاينة دور REVIEWER للعرض فقط." };
      }
      if (!current.simulatorState) {
        return { ok: false as const, error: "المحاكي غير بدأ." };
      }
      if (errorType !== TASK16_ERROR_ENTRY_SPEC.expectedErrorType) {
        return {
          ok: false as const,
          error: "نوع الخطأ غير صحيح — راجع حساب 1050 مقابل 5040.",
        };
      }
      setState((previous) => ({
        ...previous,
        simulatorState: previous.simulatorState
          ? { ...previous.simulatorState, task16Identified: true }
          : previous.simulatorState,
        savedAtISO: new Date().toISOString(),
      }));
      return { ok: true as const };
    },
    [],
  );

  const reverseSimulatorTask16Error = useCallback(() => {
    const current = stateRef.current;
    if (current.demoRole === "REVIEWER") {
      return { ok: false as const, error: "معاينة دور REVIEWER للعرض فقط." };
    }
    const sim = current.simulatorState;
    if (!sim) return { ok: false as const, error: "المحاكي غير بدأ." };
    if (sim.task16ReversedEntryId) {
      return { ok: false as const, error: "تم عكس القيد الخاطئ بالفعل." };
    }
    const original = sim.entries.find(
      (e) => e.id === (sim.task16ErrorEntryId ?? TASK16_ERROR_ENTRY_SPEC.id),
    );
    if (!original) {
      return { ok: false as const, error: "القيد الخاطئ ERR-2026-01 غير موجود." };
    }
    const nowISO = new Date().toISOString();
    const res = createReversingEntry(
      original,
      sim.entries,
      sim.closedPeriods,
      TASK16_ERROR_ENTRY_SPEC.dateISO,
      "عكس خطأ تصنيف مصروف مرافق كأصل ثابت",
      sim.nextEntrySeq,
      createId("sim-rev-t16"),
      nowISO,
    );
    if (!res.ok || !res.reversingEntry || !res.updatedOriginal) {
      return { ok: false as const, error: res.error ?? "تعذر إنشاء القيد العكسي." };
    }
    const rev = res.reversingEntry;
    const updOrig = res.updatedOriginal;
    setState((previous) => ({
      ...previous,
      simulatorState: previous.simulatorState
        ? {
            ...previous.simulatorState,
            entries: [
              rev,
              ...previous.simulatorState.entries.map((e) =>
                e.id === updOrig.id ? updOrig : e,
              ),
            ],
            nextEntrySeq: previous.simulatorState.nextEntrySeq + 1,
            task16ReversedEntryId: rev.id,
          }
        : previous.simulatorState,
      savedAtISO: nowISO,
    }));
    return { ok: true as const };
  }, []);

  const postSimulatorTask16Correction = useCallback(
    (lines: JournalLine[], managerMemo: string) => {
      const current = stateRef.current;
      if (current.demoRole === "REVIEWER") {
        return { ok: false as const, error: "معاينة دور REVIEWER للعرض فقط." };
      }
      const sim = current.simulatorState;
      if (!sim) return { ok: false as const, error: "المحاكي غير بدأ." };
      if (managerMemo.trim().length < 8) {
        return { ok: false as const, error: "اكتب مذكرة توضيحية للمدير (8 أحرف على الأقل)." };
      }
      const task16 = SIMULATOR_TASKS_PART2.find((t) => t.id === "sim_t16");
      const step16 = task16?.steps[0];
      if (!step16) return { ok: false as const, error: "المهمة 16 غير موجودة." };
      /* Net-effect grading: ERR-2026-01 + its reversal (if posted) + this entry must
         equal exactly Dr 5040 / Cr 1020 3,200.00 — so 1050 can never stay inflated.
         Accepts: reversal button + Dr 5040 / Cr 1020, or one reclassification entry. */
      const errorEntry = sim.entries.find((e) => e.id === (sim.task16ErrorEntryId ?? TASK16_ERROR_ENTRY_SPEC.id));
      if (!errorEntry) return { ok: false as const, error: "القيد الخاطئ ERR-2026-01 غير موجود." };
      const reversalEntry = sim.task16ReversedEntryId ? sim.entries.find((e) => e.id === sim.task16ReversedEntryId) : undefined;
      const t16Grade = gradeTask16NetEffect(errorEntry.lines, reversalEntry?.lines ?? [], lines, TASK16_ERROR_ENTRY_SPEC);
      if (!t16Grade.ok) return { ok: false as const, error: t16Grade.messageAr };
      const embeddedReversal = !sim.task16ReversedEntryId;
      const accounts = resolveSimulatorAccounts(
        current.customAccounts ?? [],
        sim.taxSnapshot.enabled,
      );
      const nowISO = new Date().toISOString();
      const draft: JournalEntry = {
        id: createId("sim-corr-t16"),
        entryNumber: "SIM-DRAFT",
        dateISO: TASK16_ERROR_ENTRY_SPEC.dateISO,
        description: `تصحيح ERR-2026-01 — مصروف مرافق وصيانة يناير (${managerMemo.trim()})`,
        referenceDoc: "CORR-ERR-2026-01",
        status: "draft",
        lines,
        idempotencyKey: createId("sim-corr-idem"),
        totalDebitMinor: lines.reduce((sum, l) => sum + l.debitMinor, 0),
        totalCreditMinor: lines.reduce((sum, l) => sum + l.creditMinor, 0),
        taxEnabledSnapshot: sim.taxSnapshot.enabled,
        taxRateSnapshot: sim.taxSnapshot.ratePercent,
        taxTreatmentSnapshot: sim.taxSnapshot.treatment,
        periodKey: "2026-01",
        createdAt: nowISO,
        updatedAt: nowISO,
        sourceModule: "adjustment",
      };
      const posted = postJournalEntry({
        draft,
        existingEntries: sim.entries,
        allAccounts: accounts,
        taxConfig: {
          enabled: sim.taxSnapshot.enabled,
          defaultRatePercent: sim.taxSnapshot.ratePercent,
          defaultTreatment: sim.taxSnapshot.treatment,
          lastUpdatedAt: nowISO,
        },
        closedPeriods: sim.closedPeriods,
        nextSeq: sim.nextEntrySeq,
        applyTaxSnapshot: false,
        nowISO,
      });
      if (!posted.ok || !posted.entry) {
        return { ok: false as const, error: "تعذر ترحيل القيد الصحيح." };
      }
      const corrEntry = posted.entry;
      setState((previous) => ({
        ...previous,
        simulatorState: previous.simulatorState
          ? {
              ...previous.simulatorState,
              entries: [corrEntry, ...previous.simulatorState.entries],
              nextEntrySeq: previous.simulatorState.nextEntrySeq + 1,
              task16CorrectionEntryId: corrEntry.id,
              // A single reclassification entry neutralizes 1050 itself → counts as the reversal step.
              task16ReversedEntryId: previous.simulatorState.task16ReversedEntryId ?? corrEntry.id,
              task16ManagerMemo: managerMemo.trim(),
              taskProgress: {
                ...previous.simulatorState.taskProgress,
                sim_t16: {
                  taskId: "sim_t16",
                  stepId: "sim_t16_s1",
                  attemptsCount: 1,
                  usedHint: false,
                  completed: true,
                  completedAt: nowISO,
                  accuracy: "first-try-clean",
                },
              },
            }
          : previous.simulatorState,
        savedAtISO: nowISO,
      }));
      addAudit({
        actionType: "simulator_error_fixed",
        summaryAr: embeddedReversal
          ? `تم تصحيح ERR-2026-01 بقيد إعادة تبويب واحد ألغى أثر 1050 (5040 / 1050) — ${managerMemo.trim()}`
          : `تم عكس ERR-2026-01 وترحيل القيد الصحيح (5040 / 1020) — ${managerMemo.trim()}`,
        beforeValue: "1050 (خطأ)",
        afterValue: "5040 (صحيح)",
      });
      return { ok: true as const };
    },
    [addAudit],
  );

  const toggleSimulatorTask17Match = useCallback((itemId: string) => {
    setState((previous) => {
      const sim = previous.simulatorState;
      if (!sim) return previous;
      const existing = sim.task17MatchedIds ?? [];
      const next = existing.includes(itemId)
        ? existing.filter((id) => id !== itemId)
        : [...existing, itemId];
      return {
        ...previous,
        simulatorState: { ...sim, task17MatchedIds: next },
        savedAtISO: new Date().toISOString(),
      };
    });
  }, []);

  const postSimulatorTask17Adjustment = useCallback(
    (itemId: "br_fee" | "br_dep") => {
      const current = stateRef.current;
      if (current.demoRole === "REVIEWER") {
        return { ok: false as const, error: "معاينة دور REVIEWER للعرض فقط." };
      }
      const sim = current.simulatorState;
      if (!sim) return { ok: false as const, error: "المحاكي غير بدأ." };
      if (itemId === "br_fee" && sim.task17FeesPosted) {
        return { ok: false as const, error: "تم ترحيل العمولات البنكية بالفعل." };
      }
      if (itemId === "br_dep" && sim.task17DepositPosted) {
        return { ok: false as const, error: "تم ترحيل الإيداع المباشر بالفعل." };
      }
      const accounts = resolveSimulatorAccounts(
        current.customAccounts ?? [],
        sim.taxSnapshot.enabled,
      );
      const nowISO = new Date().toISOString();
      const lines: JournalLine[] =
        itemId === "br_fee"
          ? [
              {
                id: createId("t17-fee-dr"),
                accountCode: "5060",
                debitMinor: 40000,
                creditMinor: 0,
                lineMemo: "مصروفات وعمولات بنكية شهر يناير",
              },
              {
                id: createId("t17-fee-cr"),
                accountCode: "1020",
                debitMinor: 0,
                creditMinor: 40000,
                lineMemo: "خصم عمولات بنكية من كشف البنك",
              },
            ]
          : [
              {
                id: createId("t17-dep-dr"),
                accountCode: "1020",
                debitMinor: 500000,
                creditMinor: 0,
                lineMemo: "إيداع مباشر بكشف البنك من العميل",
              },
              {
                id: createId("t17-dep-cr"),
                accountCode: "1030",
                debitMinor: 0,
                creditMinor: 500000,
                lineMemo: "تحصيل مباشر من مكتب الأفق للتجهيزات",
                partyType: "customer",
                partyName: "مكتب الأفق للتجهيزات",
              },
            ];
      const draft: JournalEntry = {
        id: createId("sim-br"),
        entryNumber: "SIM-DRAFT",
        dateISO: itemId === "br_fee" ? "2026-01-31" : "2026-01-30",
        description:
          itemId === "br_fee"
            ? "تسوية بنكية — مصروفات وعمولات بنكية يناير"
            : "تسوية بنكية — إيداع مباشر من مكتب الأفق للتجهيزات",
        referenceDoc: itemId === "br_fee" ? "BNK-FEE-01" : "BNK-DEP-01",
        status: "draft",
        lines,
        idempotencyKey: `sim-t17-${itemId}`,
        totalDebitMinor: itemId === "br_fee" ? 40000 : 500000,
        totalCreditMinor: itemId === "br_fee" ? 40000 : 500000,
        taxEnabledSnapshot: sim.taxSnapshot.enabled,
        taxRateSnapshot: sim.taxSnapshot.ratePercent,
        taxTreatmentSnapshot: sim.taxSnapshot.treatment,
        periodKey: "2026-01",
        createdAt: nowISO,
        updatedAt: nowISO,
        sourceModule: "adjustment",
      };
      const posted = postJournalEntry({
        draft,
        existingEntries: sim.entries,
        allAccounts: accounts,
        taxConfig: {
          enabled: sim.taxSnapshot.enabled,
          defaultRatePercent: sim.taxSnapshot.ratePercent,
          defaultTreatment: sim.taxSnapshot.treatment,
          lastUpdatedAt: nowISO,
        },
        closedPeriods: sim.closedPeriods,
        nextSeq: sim.nextEntrySeq,
        applyTaxSnapshot: false,
        nowISO,
      });
      if (!posted.ok || !posted.entry) {
        return { ok: false as const, error: "تعذر ترحيل قيد التسوية البنكية." };
      }
      const postedEntry = posted.entry;
      setState((previous) => ({
        ...previous,
        simulatorState: previous.simulatorState
          ? {
              ...previous.simulatorState,
              entries: [postedEntry, ...previous.simulatorState.entries],
              nextEntrySeq: previous.simulatorState.nextEntrySeq + 1,
              task17FeesPosted:
                itemId === "br_fee"
                  ? true
                  : previous.simulatorState.task17FeesPosted,
              task17DepositPosted:
                itemId === "br_dep"
                  ? true
                  : previous.simulatorState.task17DepositPosted,
              task17MatchedIds: Array.from(
                new Set([
                  ...(previous.simulatorState.task17MatchedIds ?? []),
                  itemId,
                ]),
              ),
            }
          : previous.simulatorState,
        savedAtISO: nowISO,
      }));
      return { ok: true as const };
    },
    [],
  );

  const completeSimulatorTask17 = useCallback(() => {
    const current = stateRef.current;
    if (current.demoRole === "REVIEWER") {
      return { ok: false as const, error: "معاينة دور REVIEWER للعرض فقط." };
    }
    const sim = current.simulatorState;
    if (!sim) return { ok: false as const, error: "المحاكي غير بدأ." };
    const matched = sim.task17MatchedIds ?? [];
    if (!sim.task17FeesPosted || !sim.task17DepositPosted || !matched.includes("br_out")) {
      return { ok: false as const, error: "أكمل تسوية البنود الثلاثة أولًا." };
    }
    const nowISO = new Date().toISOString();
    setState((previous) => ({
      ...previous,
      simulatorState: previous.simulatorState
        ? {
            ...previous.simulatorState,
            taskProgress: {
              ...previous.simulatorState.taskProgress,
              sim_t17: {
                taskId: "sim_t17",
                stepId: "sim_t17_s1",
                attemptsCount: 1,
                usedHint: false,
                completed: true,
                completedAt: nowISO,
                accuracy: "first-try-clean",
              },
            },
          }
        : previous.simulatorState,
      savedAtISO: nowISO,
    }));
    addAudit({
      actionType: "simulator_bank_reconciled",
      summaryAr: "تم اعتماد مذكرة تسوية البنك (620,800.00 === 620,800.00)",
      beforeValue: "616,200.00",
      afterValue: "620,800.00",
    });
    return { ok: true as const };
  }, [addAudit]);

  const closeSimulatorJanuary = useCallback(() => {
    const current = stateRef.current;
    if (current.demoRole === "REVIEWER") {
      return { ok: false as const, error: "معاينة دور REVIEWER للعرض فقط." };
    }
    const sim = current.simulatorState;
    if (!sim) return { ok: false as const, error: "المحاكي غير بدأ." };
    if (sim.closedPeriods.includes("2026-01")) {
      return { ok: false as const, error: "تم إقفال يناير 2026 بالفعل." };
    }
    const accounts = resolveSimulatorAccounts(
      current.customAccounts ?? [],
      sim.taxSnapshot.enabled,
    );
    const preview = previewPeriodClose(
      "2026-01",
      accounts,
      sim.entries,
      sim.closedPeriods,
    );
    if (!preview.canClose) {
      return {
        ok: false as const,
        error: preview.blockers.join(" • ") || "لا يمكن إقفال يناير 2026.",
      };
    }
    const nowISO = new Date().toISOString();
    const closing = buildClosingEntry(
      "2026-01",
      accounts,
      sim.entries,
      sim.nextEntrySeq,
      nowISO,
    );
    setState((previous) => ({
      ...previous,
      simulatorState: previous.simulatorState
        ? {
            ...previous.simulatorState,
            entries: closing
              ? [closing, ...previous.simulatorState.entries]
              : previous.simulatorState.entries,
            closedPeriods: [...previous.simulatorState.closedPeriods, "2026-01"],
            nextEntrySeq: previous.simulatorState.nextEntrySeq + (closing ? 1 : 0),
            completedAt: nowISO,
            badgeEarned: true,
            taskProgress: {
              ...previous.simulatorState.taskProgress,
              sim_t18: {
                taskId: "sim_t18",
                stepId: "sim_t18_s1",
                attemptsCount: 1,
                usedHint: false,
                completed: true,
                completedAt: nowISO,
                accuracy: "first-try-clean",
              },
            },
          }
        : previous.simulatorState,
      savedAtISO: nowISO,
    }));
    addAudit({
      actionType: "simulator_completed",
      summaryAr: "تم إقفال يناير 2026 بـ CL-2026-01 ومنح وسام إتمام المحاكي",
      beforeValue: "مفتوحة",
      afterValue: "مقفلة + وسام",
    });
    return { ok: true as const };
  }, [addAudit]);

  const resetSimulatorOnly = useCallback(() => {
    const current = stateRef.current;
    const taxSnapshot = {
      enabled: current.taxConfig.enabled,
      ratePercent: current.taxConfig.defaultRatePercent,
      treatment: current.taxConfig.defaultTreatment,
    };
    setState((previous) => ({
      ...previous,
      simulatorState: {
        started: false,
        taxSnapshot,
        activatedReservedCodes: [],
        entries: [],
        closedPeriods: [],
        nextEntrySeq: 1,
        taskProgress: {},
        task15Decisions: {},
        task16ErrorSeeded: false,
        task16ErrorEntryId: undefined,
        task16ReversedEntryId: undefined,
        task16CorrectionEntryId: undefined,
        task16Identified: false,
        task16ManagerMemo: undefined,
        task17MatchedIds: [],
        task17FeesPosted: false,
        task17DepositPosted: false,
        completedAt: undefined,
        badgeEarned: false,
      },
      savedAtISO: new Date().toISOString(),
    }));
    addAudit({
      actionType: "simulator_reset",
      summaryAr:
        "تم إعادة ضبط المحاكي فقط — بيانات الرحلة والقيود الرئيسية لم تتأثر",
      beforeValue: "محاكي نشط",
      afterValue: "محاكي متوقف",
    });
  }, [addAudit]);

  /* The English (LTR) interface mode was removed: the UI is always Arabic. */
  const isEn = false;

  const api: AppApi = useMemo(
    () => ({
      state,
      isEn,
      saveStatus,
      patchState,
      addAudit,
      openTab: handleTabChange,
      showToast,
      openSkipChallenge,
      openPreviewLesson,
      retakeDiagnostic,
      openReferencesSection,
      saveJournalDraft,
      deleteJournalDraft,
      postJournalDraft,
      reverseJournalEntry,
      seedSampleEntries,
      recordSkillAttempt,
      completeGlossaryReview,
      completeSpacedReview,
      markLessonCompleted,
      toggleGlossaryReview,
      closePeriodWithEntry,
      reopenPeriod,
      startSimulator,
      submitSimulatorStepEntry,
      completeSimulatorTaskCheck,
      rejectSimulatorInboxDoc,
      seedSimulatorTask16Error,
      identifySimulatorTask16Error,
      reverseSimulatorTask16Error,
      postSimulatorTask16Correction,
      toggleSimulatorTask17Match,
      postSimulatorTask17Adjustment,
      completeSimulatorTask17,
      closeSimulatorJanuary,
      resetSimulatorOnly,
    }),
    [
      state,
      isEn,
      saveStatus,
      patchState,
      addAudit,
      handleTabChange,
      showToast,
      openSkipChallenge,
      openPreviewLesson,
      retakeDiagnostic,
      openReferencesSection,
      saveJournalDraft,
      deleteJournalDraft,
      postJournalDraft,
      reverseJournalEntry,
      seedSampleEntries,
      recordSkillAttempt,
      completeGlossaryReview,
      completeSpacedReview,
      markLessonCompleted,
      toggleGlossaryReview,
      closePeriodWithEntry,
      reopenPeriod,
      startSimulator,
      submitSimulatorStepEntry,
      completeSimulatorTaskCheck,
      rejectSimulatorInboxDoc,
      seedSimulatorTask16Error,
      identifySimulatorTask16Error,
      reverseSimulatorTask16Error,
      postSimulatorTask16Correction,
      toggleSimulatorTask17Match,
      postSimulatorTask17Adjustment,
      completeSimulatorTask17,
      closeSimulatorJanuary,
      resetSimulatorOnly,
    ],
  );

  const handleStateRestored = useCallback((nextState: AppStateV1) => {
    setState(nextState);
    setQuickLessonId(null);
    routeLessonRef.current = null;
    if (window.location.hash.startsWith("#lesson/")) window.location.replace("#journey");
    setLessonOpen(false);
    setRetakeOpen(false);
    setSkipTargetId(null);
  }, []);

  const handleResetComplete = useCallback(() => {
    setState(createInitialState());
    applyActiveTab("home");
    setRouteSub(null);
    writeRouteHash("home", null);
    setQuickLessonId(null);
    routeLessonRef.current = null;
    if (window.location.hash.startsWith("#lesson/")) window.location.replace("#journey");
    setLessonOpen(false);
    setRetakeOpen(false);
    setSkipTargetId(null);
    showToast("تم مسح كل البيانات والبدء من الصفر.", "success");
  }, [showToast, writeRouteHash]);

  const needsOnboarding = !state.onboardingCompleted;
  const showOnboarding = needsOnboarding || retakeOpen;

  const toastNode = toast ? (
    <div className="toast-region" role="status" aria-live="polite">
      <div className="toast-item" data-kind={toast.kind}>
        {toast.kind === "success" ? (
          <svg
            className="check-draw h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 12l5 5L20 6" />
          </svg>
        ) : toast.kind === "error" ? (
          <AlertTriangle size={15} aria-hidden="true" />
        ) : (
          <Info size={15} aria-hidden="true" />
        )}
        <span>{toast.message}</span>
      </div>
    </div>
  ) : null;

  const skipTarget = skipTargetId ? ALL_AVAILABLE_LESSON_BY_ID.get(skipTargetId) : undefined;
  const skipPrevious = skipTarget ? getLessonUnlock(skipTarget.id, state).previousLesson : null;
  const skipNode = skipTarget && skipPrevious ? <SkipLessonChallengeModal key={skipTarget.id} api={api} target={skipTarget} previous={skipPrevious} onClose={closeSkipChallenge} onPassed={completeSkipChallenge} onOpenTarget={openSkippedTarget} onReturnCurrent={returnToCurrentLesson} /> : null;

  const previewNode = previewLessonId ? (
    <LockedLessonPreviewCard
      key={previewLessonId}
      api={api}
      lessonId={previewLessonId}
      onClose={closeLessonPreview}
      onNavigateLesson={navigateFromPreview}
      onStartSkip={startSkipFromPreview}
    />
  ) : null;

  if (showOnboarding) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-[var(--emg-bg)]">
        <OnboardingFlow
          api={api}
          mode={needsOnboarding ? "initial" : "retake"}
          onExit={() => setRetakeOpen(false)}
        />
        {toastNode}
      </div>
    );
  }

  if (quickLessonId) {
    return (
      <>
        <ErrorBoundary scope="الدرس">
          <LessonPlayer key={quickLessonId} api={api} lessonId={quickLessonId} onClose={returnToJourney} onNextLesson={openLesson} />
        </ErrorBoundary>
        {toastNode}
      </>
    );
  }

  return (
    <>
      <ErrorBoundary scope="التحميل">
        <AppShell
          api={api}
          activeTab={activeTab}
          onTabChange={handleTabChange}
          referencesSection={referencesSection}
          onReferencesSectionChange={handleReferencesSectionChange}
          routeSub={routeSub}
          onRouteSubChange={handleRouteSubChange}
          onOpenLesson={openLesson}
          onOpenUserGuide={openUserGuide}
          guideOpenSignal={guideOpenSignal}
          onStateRestored={handleStateRestored}
          onResetComplete={handleResetComplete}
          onOpenAuth={() => setAuthOpen(true)}
          onSignOut={handleSignOut}
        />
      </ErrorBoundary>
      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={() => setState(loadState())}
      />
      <PasswordRecoveryModal open={recoveryOpen} onClose={() => setRecoveryOpen(false)} />
      <SyncConflictModal onReload={() => setState(loadState())} />
      <PreviewLessonDrawer open={lessonOpen} onClose={closePreviewLesson} api={api} />
      {skipNode}
      {previewNode}
      {toastNode}
    </>
  );
}
