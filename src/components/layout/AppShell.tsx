import { useCallback, useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  Compass,
  Gamepad2,
  HelpCircle,
  Layers,
  Moon,
  SlidersHorizontal,
  Sun,
} from "lucide-react";
import ZeroSumLogo from "@/components/common/ZeroSumLogo";
import { useTheme } from "@/utils/theme";
import ErrorBoundary from "@/components/common/ErrorBoundary";
import HomeTab from "@/components/tabs/HomeTab";
import WorkspaceTab from "@/components/tabs/WorkspaceTab";
import ReferencesTab from "@/components/tabs/ReferencesTab";
import ChallengesHub from "@/components/challenges/ChallengesHub";
import ProfileTab from "@/components/tabs/ProfileTab";
import { getMistakes } from "@/utils/mistakeLog";
import { COMPANY_CONFIG } from "@/config/emgConfig";
import { cn } from "@/utils/cn";
import GlobalSearch from "@/components/layout/GlobalSearch";
import AuthBar from "@/components/auth/AuthBar";
import { L } from "@/utils/helpers";
import type { AppApi, ReferencesSection, TabId } from "@/types/ui";

/* ==========================================================================
   App shell — clean minimal top bar (desktop) full-width to 1920px,
   compact mobile top bar + EXACTLY 4 mobile bottom tabs.
   ========================================================================== */

interface AppShellProps {
  api: AppApi;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  referencesSection: ReferencesSection;
  onReferencesSectionChange: (section: ReferencesSection) => void;
  /** Hash-routing: the internal screen requested by the URL, and its reporter. */
  routeSub?: string | null;
  onRouteSubChange?: (sub: string | null) => void;
  onOpenLesson?: (lessonId: string) => void;
  onOpenUserGuide?: () => void;
  guideOpenSignal?: number;
  onStateRestored?: (nextState: import("@/types/domain").AppStateV1) => void;
  onResetComplete?: () => void;
  onOpenAuth?: () => void;
  onSignOut?: () => void;
}

const NAV_ITEMS: {
  id: TabId;
  ar: string;
  en: string;
  icon: typeof Compass;
}[] = [
  { id: "home", ar: "رحلتي", en: "My Journey", icon: Compass },
  { id: "workspace", ar: "المعمل", en: "Workshop", icon: Layers },
  { id: "references", ar: "المراجع", en: "References", icon: BookOpen },
  { id: "challenges", ar: "التحديات", en: "Challenges", icon: Gamepad2 },
  { id: "profile", ar: "ملفي", en: "My Profile", icon: SlidersHorizontal },
];

function navLabels(isEn: boolean) {
  return NAV_ITEMS.map((item) => ({
    ...item,
    label: isEn ? item.en : item.ar,
  }));
}

const PAGE_TITLES: Record<TabId, { ar: string; en: string }> = {
  home: { ar: "رحلتي", en: "My Journey" },
  workspace: { ar: "المعمل", en: "Workshop" },
  references: { ar: "المراجع", en: "References" },
  challenges: { ar: "التحديات", en: "Challenges" },
  profile: { ar: "ملفي", en: "My Profile" },
};

function pageTitle(tab: TabId, isEn: boolean): string {
  const entry = PAGE_TITLES[tab];
  return isEn ? entry.en : entry.ar;
}

function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const label = isDark
    ? "التبديل إلى الوضع الفاتح"
    : "التبديل إلى الوضع الداكن";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
      className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[var(--emg-brand)] transition-colors hover:bg-[var(--emg-surface-alt)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--emg-secondary)]/40 active:scale-95 sm:h-10 sm:w-10"
    >
      {isDark ? (
        <Sun size={18} aria-hidden="true" />
      ) : (
        <Moon size={18} aria-hidden="true" />
      )}
    </button>
  );
}

function SavedToast({ visible, isEn }: { visible: boolean; isEn: boolean }) {
  if (!visible) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[85] flex justify-center px-4 lg:bottom-6" role="status" aria-live="polite">
      <span className="fade-in inline-flex items-center gap-1.5 rounded-full border border-[#c7e6d5] bg-[var(--emg-success-bg)] px-3 py-1.5 text-[11px] font-bold text-[var(--emg-success)] shadow-sm">
        <Check size={12} aria-hidden="true" />
        {isEn ? "Saved locally" : "تم الحفظ محليًا"}
      </span>
    </div>
  );
}

export default function AppShell({
  api,
  activeTab,
  onTabChange,
  referencesSection,
  onReferencesSectionChange,
  routeSub,
  onRouteSubChange,
  onOpenLesson,
  onOpenUserGuide,
  guideOpenSignal,
  onStateRestored,
  onResetComplete,
  onOpenAuth,
  onSignOut,
}: AppShellProps) {
  const { isEn, saveStatus } = api;
  const items = navLabels(isEn);
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => item.id === activeTab),
  );

  const [savedToastVisible, setSavedToastVisible] = useState(false);
  const prevSaveStatus = useRef(saveStatus);
  const savedToastTimer = useRef<number | null>(null);

  useEffect(() => {
    const wasSaving = prevSaveStatus.current === "saving";
    prevSaveStatus.current = saveStatus;
    if (!wasSaving || saveStatus !== "saved") return;
    setSavedToastVisible(true);
    if (savedToastTimer.current) window.clearTimeout(savedToastTimer.current);
    savedToastTimer.current = window.setTimeout(() => setSavedToastVisible(false), 2500);
  }, [saveStatus]);

  useEffect(() => {
    return () => {
      if (savedToastTimer.current) window.clearTimeout(savedToastTimer.current);
    };
  }, []);

  /* A locked lesson is routed to the same entry point: the app shows the preview card instead of the player. */
  const openUnlockedLesson = useCallback((lessonId: string) => {
    onOpenLesson?.(lessonId);
  }, [onOpenLesson]);

  const title = pageTitle(activeTab, isEn);

  const activeTabNode =
    activeTab === "home" ? (
      <HomeTab api={api} onOpenUserGuide={onOpenUserGuide} onOpenLesson={openUnlockedLesson} />
    ) : activeTab === "workspace" ? (
      <WorkspaceTab api={api} routeSub={routeSub} onRouteSubChange={onRouteSubChange} />
    ) : activeTab === "references" ? (
      <ReferencesTab
        api={api}
        section={referencesSection}
        onSectionChange={onReferencesSectionChange}
        onOpenLesson={openUnlockedLesson}
      />
    ) : activeTab === "challenges" ? (
      <ChallengesHub api={api} routeSub={routeSub} onRouteSubChange={onRouteSubChange} />
    ) : (
      <ProfileTab
        api={api}
        onOpenLesson={openUnlockedLesson}
        guideOpenSignal={guideOpenSignal}
        routeSub={routeSub}
        onRouteSubChange={onRouteSubChange}
        onStateRestored={onStateRestored}
        onResetComplete={onResetComplete}
        onOpenAuth={onOpenAuth}
        onSignOut={onSignOut}
      />
    );

  return (
    <div className="emg-interactions min-h-dvh bg-[var(--emg-bg)]">
      {/* ---------------- Mobile top bar ---------------- */}
      <header className="app-mobile-topbar">
        <div className="mx-auto flex h-14 w-full max-w-[1920px] items-center gap-1.5 px-3 sm:gap-2 sm:px-6 lg:px-10 xl:px-12">
          {/* Logo: fixed real width on phones (never clipped at the right edge), natural size from sm up. */}
          <button type="button" onClick={() => onTabChange("home")} aria-label={isEn ? "ZeroSum — My Journey" : "ZeroSum — رحلتي"} className="shrink-0 cursor-pointer rounded-xl transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--emg-secondary)]/40 active:scale-95">
            <span className="pointer-events-none block"><ZeroSumLogo size="sm" className="h-auto w-[106px] min-[420px]:w-[120px] sm:h-7 sm:w-auto" /></span>
          </button>
          {/* Title block: whitespace-nowrap + a real min width, so «المعمل» can never be squeezed into «المعـ» next to the currency chip. */}
          <div className="min-w-[3.75rem] flex-1 ps-1.5">
            <p className="truncate whitespace-nowrap text-sm font-bold leading-tight text-[var(--emg-ink)]">
              {title}
            </p>
            <p className="flex items-center gap-1 whitespace-nowrap text-[10px] leading-tight text-[var(--emg-muted)]">
              <span className="hidden truncate sm:inline">{COMPANY_CONFIG.name} ·</span>
              <span>ج.م</span>
              <bdi dir="ltr" className="hidden sm:inline">EGP</bdi>
            </p>
          </div>
          <ThemeToggleButton />
          <AuthBar onOpenAuth={onOpenAuth ?? (() => {})} onSignOut={onSignOut ?? (() => {})} />
          <GlobalSearch api={api} onOpenLesson={onOpenLesson} variant="mobile" />
          {onOpenUserGuide ? (
            <button
              type="button"
              onClick={onOpenUserGuide}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--emg-brand)] transition-colors hover:bg-[var(--emg-surface-alt)] sm:h-10 sm:w-10"
              aria-label={isEn ? "User Guide" : "دليل الاستخدام"}
              title={isEn ? "User Guide" : "دليل الاستخدام"}
            >
              <HelpCircle size={18} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </header>

      <div className="app-main">
        {/* ---------------- Minimal Clean Desktop Top Bar ---------------- */}
        <header className="app-desktop-topbar">
          <div className="mx-auto flex h-16 w-full max-w-[1920px] items-center justify-between gap-4 px-6 lg:px-10 xl:px-12">
            {/* Start (Right in RTL): Logo + Brand */}
            <button
              type="button"
              onClick={() => onTabChange("home")}
              className="flex shrink-0 items-center gap-2.5 rounded-xl px-1 py-1 text-start transition-opacity hover:opacity-90"
            >
              <ZeroSumLogo size="md" />
              <span className="sr-only">ZeroSum</span>
            </button>

            {/* Center: Minimal Navigation with Subtle Gold Underline */}
            <nav
              className="flex shrink-0 items-center gap-1"
              aria-label={L("التنقل الرئيسي", "Main navigation", isEn)}
            >
              {items.map((item) => {
                const active = item.id === activeTab;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative inline-flex h-16 shrink-0 items-center px-3.5 text-sm font-semibold whitespace-nowrap transition-colors",
                      active
                        ? "text-[var(--emg-ink)]"
                        : "text-[var(--emg-muted)] hover:text-[var(--emg-ink)]",
                    )}
                  >
                    <span className={cn("emg-nav-label", active && "emg-pop")}>{item.label}</span>
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-t-full bg-[#D6AD73]"
                      />
                    ) : null}
                  </button>
                );
              })}
            </nav>

            {/* End (Left in RTL): Essential Compact Controls — zero clipping */}
            <div className="flex shrink-0 items-center gap-2">
              <GlobalSearch api={api} onOpenLesson={onOpenLesson} variant="desktop" />
              <AuthBar onOpenAuth={onOpenAuth ?? (() => {})} onSignOut={onSignOut ?? (() => {})} />
              <ThemeToggleButton />
              {onOpenUserGuide ? (
                <button
                  type="button"
                  onClick={onOpenUserGuide}
                  aria-label={isEn ? "User Guide" : "دليل الاستخدام"}
                  title={isEn ? "User Guide" : "دليل الاستخدام"}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--emg-brand)] transition-colors hover:bg-[var(--emg-surface-alt)]"
                >
                  <HelpCircle size={18} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1920px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8 xl:px-12">
          <ErrorBoundary key={activeTab} scope={title}>
            <div key={activeTab} className="tab-enter">
              {activeTabNode}
            </div>
          </ErrorBoundary>
        </main>
      </div>

      <SavedToast visible={savedToastVisible} isEn={isEn} />

      {/* ---------------- Mobile bottom nav — EXACTLY 5 tabs ---------------- */}
      <nav className="app-bottom-nav" aria-label={L("التنقل السفلي", "Bottom navigation", isEn)}>
        <div className="relative grid grid-cols-5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 z-10 h-[3px] w-1/5 rounded-b-md bg-[#D6AD73]"
            style={{
              insetInlineStart: 0,
              transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
              transform: `translateX(${(isEn ? activeIndex : -activeIndex) * 100}%)`,
            }}
          />
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeTab;
            const showMistakeDot =
              item.id === "challenges" &&
              getMistakes().some((mistake) => !mistake.resolved);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-16 flex-col items-center justify-center gap-1 px-0.5 pb-1 pt-2 text-[11px] font-semibold leading-tight transition-colors",
                  active ? "text-[var(--emg-brand)]" : "text-[var(--emg-muted)]",
                )}
              >
                <span className="relative inline-flex">
                  <Icon size={19} strokeWidth={active ? 2.4 : 1.8} aria-hidden="true" className={active ? "emg-pop" : undefined} />
                  {showMistakeDot ? (
                    <span className="absolute -end-1 -top-0.5 h-2 w-2 rounded-full bg-[#B42E2A]" aria-hidden="true" />
                  ) : null}
                </span>
                <span className="whitespace-nowrap leading-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
