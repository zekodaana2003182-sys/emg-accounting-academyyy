/* ==========================================================================
   EMG Accounting Academy — Adaptive Track Mode Helper
   Maps existing `emg_academy_v1` profile fields cleanly into 4 UX modes
   without adding or mutating persisted storage schemas.
   ========================================================================== */

import type { AppStateV1, ExplanationTone } from "../types/domain";

export type TrackMode = "beginner" | "refresher" | "practitioner" | "default";

export type LessonViewMode = "beginner" | "fast";

export function resolveTrackMode(
  profile: Pick<
    AppStateV1,
    "startingTrack" | "recommendedStartLevel" | "beginnerMode"
  >,
): TrackMode {
  if (profile.startingTrack === "absolute_beginner") return "beginner";
  if (profile.startingTrack === "rusty_grad") return "refresher";
  if (profile.startingTrack === "working_accountant") return "practitioner";

  // Skipped onboarding or legacy backup without startingTrack:
  if (profile.recommendedStartLevel >= 2) return "practitioner";
  if (profile.recommendedStartLevel === 1) return "refresher";
  return "default";
}

export function getDefaultLessonMode(trackMode: TrackMode): LessonViewMode {
  return trackMode === "refresher" || trackMode === "practitioner"
    ? "fast"
    : "beginner";
}

export function getSuggestedToneForLessonMode(
  lessonMode: LessonViewMode,
): ExplanationTone {
  return lessonMode === "fast" ? "direct_pro" : "calm_lecturer";
}

export const TRACK_MODE_META: Record<
  TrackMode,
  {
    badgeAr: string;
    badgeEn: string;
    summaryAr: string;
    summaryEn: string;
    preferredStartLessonId: string;
    preferredStartLevel: 0 | 1 | 2;
  }
> = {
  beginner: {
    badgeAr: "مسار التأسيس من الصفر",
    badgeEn: "Foundations from Zero Track",
    summaryAr:
      "خطوة هادية ومنظمة من الصفر: نبدأ بالفرق بين الربح والكاش قبل القيود، وبأمثلة وتشبيهات يومية.",
    summaryEn:
      "Calm step-by-step path from zero: profit vs. cash before journal entries, with everyday analogies.",
    preferredStartLessonId: "lesson_0_profit_cash",
    preferredStartLevel: 0,
  },
  refresher: {
    badgeAr: "مسار التنشيط السريع",
    badgeEn: "Fast Refresher Track",
    summaryAr:
      "تركيز على تنشيط ذاكرتك وربط النظري بمحاكي EMG Trading وبنك أسئلة الإنترفيو — مع ترك Level 0 كمراجعة اختيارية.",
    summaryEn:
      "Focused on refreshing concepts fast and linking theory to the EMG Trading simulator & interview bank — Level 0 stays optional.",
    preferredStartLessonId: "lesson_1_equation",
    preferredStartLevel: 1,
  },
  practitioner: {
    badgeAr: "مسار التطبيق والعمل الفعلي",
    badgeEn: "Hands-On Practitioner Track",
    summaryAr:
      "ابدأ بمراجعة التأسيس من Level 1 ثم تقدّم بالتسلسل، مع إتاحة محاكي EMG Trading والمراجع دائمًا.",
    summaryEn:
      "Refresh from Level 1 and progress in order; the EMG Trading simulator and references remain available.",
    preferredStartLessonId: "lesson_1_equation",
    preferredStartLevel: 1,
  },
  default: {
    badgeAr: "المسار الشامل الكامل",
    badgeEn: "Full Guided Path",
    summaryAr:
      "تُفتح الدروس الـ 18 بالترتيب من التأسيس وحتى القوائم المالية والتحليل بعد إثبات الإتقان.",
    summaryEn:
      "Unlock all 18 lessons in sequence from foundations to financial statements and analysis.",
    preferredStartLessonId: "lesson_0_profit_cash",
    preferredStartLevel: 0,
  },
};
