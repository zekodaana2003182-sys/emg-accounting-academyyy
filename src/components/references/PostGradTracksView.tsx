import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  Check,
  ChevronDown,
  Compass,
  GraduationCap,
  HelpCircle,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  CAREER_TRACKS,
  CERTIFICATIONS_DISCLAIMER_AR,
  CERTIFICATIONS_DISCLAIMER_EN,
  CERTIFICATIONS_OVERVIEW,
  INTERVIEW_CATEGORIES,
  INTERVIEW_QUESTIONS,
  type CareerTrackId,
  type InterviewCategory,
} from "@/data/postGradTracks";
import { ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import CareerDossierPanel from "@/components/references/CareerDossierPanel";
import LessonAccessButton from "@/components/learning/LessonAccessButton";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   PostGradTracksView — Career Tracks, Certifications & 18 Interview Q&As
   - Segmented toggle: `المسارات والشهادات` | `بنك أسئلة الإنترفيو (18)`
   - Track selector chips with 3-stage roadmap (0-6, 6-18, 18-36+ months).
   - Honest certifications overview (zero fabricated fees/pass rates/URLs).
   - Interview Q&A bank with category filters, search, accordion reveal,
     direct lesson jump (when `onOpenLesson` is provided), and local
     self-tracking stored safely in `emg_interview_checked_v1`.
   ========================================================================== */

interface PostGradTracksViewProps {
  api: AppApi;
  onOpenLesson?: (lessonId: string) => void;
}

type PostGradMode = "tracks" | "interviews";
type InterviewFilter = "all" | InterviewCategory;

const INTERVIEW_STORAGE_KEY = "emg_interview_checked_v1";

function loadCheckedQuestions(): string[] {
  try {
    const raw = window.localStorage.getItem(INTERVIEW_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function saveCheckedQuestions(ids: string[]): void {
  try {
    window.localStorage.setItem(INTERVIEW_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export default function PostGradTracksView({
  api,
  onOpenLesson,
}: PostGradTracksViewProps) {
  const { isEn } = api;
  const [mode, setMode] = useState<PostGradMode>("tracks");
  const [selectedTrackId, setSelectedTrackId] =
    useState<CareerTrackId>("general_accounting");
  const [category, setCategory] = useState<InterviewFilter>("all");
  const [query, setQuery] = useState("");
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(
    INTERVIEW_QUESTIONS[0]?.id ?? null,
  );
  const [checkedIds, setCheckedIds] = useState<string[]>(() =>
    loadCheckedQuestions(),
  );

  const activeTrack =
    CAREER_TRACKS.find((item) => item.id === selectedTrackId) ??
    CAREER_TRACKS[0];

  const linkedCerts = useMemo(
    () =>
      CERTIFICATIONS_OVERVIEW.filter((cert) =>
        activeTrack.suggestedCertIds.includes(cert.id),
      ),
    [activeTrack],
  );

  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds]);

  const filteredQuestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return INTERVIEW_QUESTIONS.filter((item) => {
      if (category !== "all" && item.category !== category) return false;
      if (!normalized) return true;
      const haystack = [
        item.questionAr,
        item.whyAskedAr,
        item.strongAnswerAr,
        item.trapToAvoidAr,
        item.category,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [category, query]);

  const toggleChecked = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      saveCheckedQuestions(next);
      return next;
    });
  };

  const trackLesson = ALL_AVAILABLE_LESSON_BY_ID.get(activeTrack.relatedLessonId);

  return (
    <div className="space-y-4">
      {/* Header + Segmented toggle */}
      <section className="emg-card emg-card-pad">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h2 className="emg-section-title">
              <GraduationCap size={17} aria-hidden="true" />
              {isEn
                ? "Post-Graduation Tracks & Interview Bank"
                : "مسارات ما بعد التخرج وبنك الإنترفيو"}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "5 career roadmaps, honest certification overviews, and 18 realistic accounting interview Q&As with self-tracking."
                : "5 مسارات وظيفية، ونظرة أمينة على الشهادات المهنية، و18 سؤال إنترفيو واقعي مع تتبّع ذاتي للمراجعة."}
            </p>
          </div>
          <span className="num-tabular emg-badge emg-badge-gold shrink-0" dir="ltr">
            {checkedIds.length}/{INTERVIEW_QUESTIONS.length}{" "}
            {isEn ? "reviewed" : "تمت مراجعته"}
          </span>
        </div>

        {/* Segmented switch */}
        <div
          className="mt-3 grid grid-cols-2 gap-1 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-1"
          role="tablist"
          aria-label={isEn ? "Post-graduation sections" : "أقسام ما بعد التخرج"}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "tracks"}
            onClick={() => setMode("tracks")}
            className={cn(
              "relative z-10 flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-bold transition-colors",
              mode === "tracks"
                ? "bg-[#174B4E] text-white"
                : "text-[var(--emg-ink)]",
            )}
          >
            <Compass size={14} aria-hidden="true" className="shrink-0" />
            <span className="truncate">
              {isEn ? "Tracks & Certs" : "المسارات والشهادات"}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "interviews"}
            onClick={() => setMode("interviews")}
            className={cn(
              "relative z-10 flex min-h-11 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-bold transition-colors",
              mode === "interviews"
                ? "bg-[#174B4E] text-white"
                : "text-[var(--emg-ink)]",
            )}
          >
            <HelpCircle size={14} aria-hidden="true" className="shrink-0" />
            <span className="num-tabular truncate">
              {isEn
                ? `Interview Q&A (${INTERVIEW_QUESTIONS.length})`
                : `بنك أسئلة الإنترفيو (${INTERVIEW_QUESTIONS.length})`}
            </span>
          </button>
        </div>
      </section>

      {mode === "tracks" ? (
        <div className="space-y-4">
          {/* Track Selector Chips */}
          <section className="emg-card emg-card-pad">
            <p className="text-xs font-bold text-[var(--emg-ink)]">
              {isEn ? "Choose a career track:" : "اختر المسار المهني:"}
            </p>
            <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
              {CAREER_TRACKS.map((track) => {
                const active = track.id === activeTrack.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedTrackId(track.id)}
                    className={cn(
                      "relative z-10 min-h-11 shrink-0 rounded-full border px-3.5 text-xs font-bold transition-colors",
                      active
                        ? "border-[#174B4E] bg-[#174B4E] text-white"
                        : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                    )}
                  >
                    {isEn ? track.titleEn : track.titleAr}
                  </button>
                );
              })}
            </div>

            {/* Active Track Details */}
            <div className="mt-3 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-[var(--emg-ink)]">
                    {isEn ? activeTrack.titleEn : activeTrack.titleAr}
                  </h3>
                  <p
                    className="text-[11px] text-[var(--emg-muted)]"
                    dir={isEn ? "rtl" : "ltr"}
                  >
                    {isEn ? activeTrack.titleAr : activeTrack.titleEn}
                  </p>
                </div>
                {onOpenLesson && trackLesson ? (
                  <LessonAccessButton lessonId={trackLesson.id} api={api} label={isEn ? `Open Lesson ${trackLesson.order}` : `افتح الدرس ${trackLesson.order}`} onOpenLesson={onOpenLesson} />
                ) : trackLesson ? (
                  <span className="num-tabular emg-badge emg-badge-gold">
                    {isEn
                      ? `Lesson ${trackLesson.order}`
                      : `الدرس ${trackLesson.order}`}
                  </span>
                ) : null}
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-[var(--emg-ink)]">
                <span className="font-bold">
                  {isEn ? "Best fit: " : "يناسبك لو: "}
                </span>
                {isEn ? activeTrack.fitForEn : activeTrack.fitForAr}
              </p>

              {/* 3-Stage Roadmap */}
              <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                {[
                  {
                    periodAr: "0–6 شهور",
                    periodEn: "0–6 Months",
                    labelAr: "التأسيس والانطلاقة",
                    labelEn: "Foundation",
                    body: isEn ? activeTrack.stage0to6En : activeTrack.stage0to6Ar,
                  },
                  {
                    periodAr: "6–18 شهر",
                    periodEn: "6–18 Months",
                    labelAr: "الاعتماد والاستقلالية",
                    labelEn: "Ownership",
                    body: isEn ? activeTrack.stage6to18En : activeTrack.stage6to18Ar,
                  },
                  {
                    periodAr: "18–36+ شهر",
                    periodEn: "18–36+ Months",
                    labelAr: "التقدم والقيادة",
                    labelEn: "Senior / Growth",
                    body: isEn ? activeTrack.stage18to36En : activeTrack.stage18to36Ar,
                  },
                ].map((stage, index) => (
                  <div
                    key={stage.periodEn}
                    className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="relative z-10 num-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#103537] text-[10px] font-bold text-white"
                        dir="ltr"
                      >
                        {index + 1}
                      </span>
                      <span className="num-tabular text-[11px] font-bold text-[var(--emg-brand)]">
                        {isEn ? stage.periodEn : stage.periodAr}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-bold text-[var(--emg-ink)]">
                      {isEn ? stage.labelEn : stage.labelAr}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                      {stage.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Recommended Tools & EMG Bridge */}
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
                  <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                    {isEn ? "Recommended tools:" : "الأدوات المقترحة:"}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {activeTrack.recommendedToolsAr.map((tool) => (
                      <span key={tool} className="emg-badge">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
                  <p className="flex items-center gap-1 text-[11px] font-bold text-[var(--emg-success)]">
                    <Sparkles size={12} aria-hidden="true" />
                    {isEn ? "Start inside EMG Academy:" : "ابدأ داخل أكاديمية EMG:"}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                    {isEn ? activeTrack.emgBridgeTipEn : activeTrack.emgBridgeTipAr}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <CareerDossierPanel
            api={api}
            dossierId={activeTrack.id}
            titleAr={activeTrack.titleAr}
            titleEn={activeTrack.titleEn}
            onOpenLesson={onOpenLesson}
          />

          {/* Certifications Overview */}
          <section className="emg-card emg-card-pad">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-[var(--emg-ink)]">
                <Award size={16} aria-hidden="true" className="text-[var(--emg-brand)]" />
                {isEn
                  ? "Professional Certifications Overview"
                  : "نظرة عامة أمينة على الشهادات المهنية"}
              </h3>
              <span className="num-tabular emg-badge" dir="ltr">
                {CERTIFICATIONS_OVERVIEW.length}
              </span>
            </div>

            <div className="emg-banner-warning mt-2.5 flex items-start gap-2">
              <AlertTriangle
                size={15}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#B42E2A]"
              />
              <p className="text-[11px] font-semibold leading-relaxed text-[#B42E2A]">
                {isEn ? CERTIFICATIONS_DISCLAIMER_EN : CERTIFICATIONS_DISCLAIMER_AR}
              </p>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
              {CERTIFICATIONS_OVERVIEW.map((cert) => {
                const isSuggested = linkedCerts.some((c) => c.id === cert.id);
                return (
                  <article
                    key={cert.id}
                    className={cn(
                      "rounded-xl border p-3.5 transition-colors",
                      isSuggested
                        ? "border-[#174B4E] bg-[var(--emg-surface)] ring-1 ring-[#174B4E]/15"
                        : "border-[var(--emg-border)] bg-[var(--emg-surface)]",
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="relative z-10 num-tabular rounded-lg bg-[#103537] px-2.5 py-1 text-xs font-bold text-white"
                        dir="ltr"
                      >
                        {cert.code}
                      </span>
                      {isSuggested ? (
                        <span className="emg-badge emg-badge-success">
                          <Check size={10} aria-hidden="true" />
                          {isEn ? "Linked to track" : "مرتبطة بالمسار المختار"}
                        </span>
                      ) : null}
                    </div>
                    <h4 className="mt-2 text-xs font-bold text-[var(--emg-ink)]">
                      {isEn ? cert.nameEn : cert.nameAr}
                    </h4>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-ink)]">
                      <span className="font-bold">
                        {isEn ? "Best for: " : "الأنسب لـ: "}
                      </span>
                      {isEn ? cert.bestForEn : cert.bestForAr}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
                      <span className="font-bold text-[var(--emg-ink)]">
                        {isEn ? "Focus: " : "التركيز: "}
                      </span>
                      {isEn ? cert.focusEn : cert.focusAr}
                    </p>
                    <p className="mt-2 rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2 text-[10px] leading-relaxed text-[#B42E2A]">
                      {isEn ? cert.disclaimerEn : cert.disclaimerAr}
                    </p>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        /* --------------------- Interview Q&A Bank (18) --------------------- */
        <section className="emg-card emg-card-pad space-y-3">
          {/* Progress strip */}
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[var(--emg-ink)]">
                {isEn ? "Self-review progress" : "تقدّمك في مراجعة الأسئلة"}
              </span>
              <span className="num-tabular font-bold text-[var(--emg-brand)]" dir="ltr">
                {checkedIds.length} / {INTERVIEW_QUESTIONS.length}
              </span>
            </div>
            <div className="emg-progress-track mt-2">
              <span
                className="emg-progress-fill"
                style={{
                  transform: `scaleX(${checkedIds.length / INTERVIEW_QUESTIONS.length})`,
                }}
              />
            </div>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
            />
            <input
              className="emg-input pe-10"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={
                isEn
                  ? "Search interview questions…"
                  : "ابحث داخل أسئلة وإجابات الإنترفيو…"
              }
              aria-label={isEn ? "Search interview bank" : "بحث في بنك الإنترفيو"}
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={isEn ? "Clear search" : "مسح البحث"}
                className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--emg-muted)] hover:bg-[var(--emg-surface-alt)]"
              >
                <X size={15} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* Category filter pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {INTERVIEW_CATEGORIES.map((pill) => {
              const active = category === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(pill.id)}
                  className={cn(
                    "relative z-10 min-h-10 shrink-0 rounded-full border px-3 text-[11px] font-bold transition-colors",
                    active
                      ? "border-[#174B4E] bg-[#174B4E] text-white"
                      : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)]",
                  )}
                >
                  {isEn ? pill.en : pill.ar}
                </button>
              );
            })}
          </div>

          {/* Accordion list */}
          {filteredQuestions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--emg-border)] p-6 text-center text-xs text-[var(--emg-muted)]">
              {isEn
                ? "No interview questions match your search."
                : "لا توجد أسئلة مطابقة لبحثك الحالي."}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredQuestions.map((item) => {
                const indexInAll =
                  INTERVIEW_QUESTIONS.findIndex((q) => q.id === item.id) + 1;
                const open = expandedQuestionId === item.id;
                const checked = checkedSet.has(item.id);
                const linkedLesson = item.relatedLessonId
                  ? ALL_AVAILABLE_LESSON_BY_ID.get(item.relatedLessonId)
                  : undefined;

                return (
                  <article
                    key={item.id}
                    className={cn(
                      "overflow-hidden rounded-xl border transition-colors",
                      checked
                        ? "border-[#c7e6d5] bg-[var(--emg-surface)]"
                        : "border-[var(--emg-border)] bg-[var(--emg-surface)]",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedQuestionId((prev) =>
                          prev === item.id ? null : item.id,
                        )
                      }
                      aria-expanded={open}
                      className="flex min-h-11 w-full items-start justify-between gap-2.5 px-3.5 py-3 text-start hover:bg-[var(--emg-surface-alt)]"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-2.5">
                        <span
                          className={cn(
                            "relative z-10 num-tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold",
                            checked
                              ? "border border-[var(--emg-success)] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
                              : "bg-[#103537] text-white",
                          )}
                          dir="ltr"
                        >
                          {checked ? (
                            <Check size={13} aria-hidden="true" />
                          ) : (
                            String(indexInAll).padStart(2, "0")
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold leading-snug text-[var(--emg-ink)]">
                            {item.questionAr}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1">
                            <span className="emg-badge text-[10px]">
                              {isEn ? item.categoryEn : item.category}
                            </span>
                            <span className="emg-badge text-[10px]">
                              {isEn ? item.difficultyEn : item.difficulty}
                            </span>
                          </div>
                        </div>
                      </div>
                      <ChevronDown
                        size={16}
                        aria-hidden="true"
                        className={cn(
                          "mt-1 shrink-0 text-[var(--emg-muted)] transition-transform",
                          open ? "rotate-180" : "rotate-0",
                        )}
                      />
                    </button>

                    <div className="accordion-body" data-open={open}>
                      <div className="accordion-inner">
                        <div className="space-y-2.5 border-t border-[var(--emg-border)] p-3.5">
                          <div className="rounded-lg border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                            <p className="text-[11px] font-bold text-[var(--emg-brand)]">
                              ليه المحاور بيسألك السؤال ده؟
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-[var(--emg-ink)]">
                              {item.whyAskedAr}
                            </p>
                          </div>

                          <div className="rounded-lg border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-2.5">
                            <p className="text-[11px] font-bold text-[var(--emg-success)]">
                              الإجابة النموذجية المختصرة
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-[var(--emg-ink)]">
                              {item.strongAnswerAr}
                            </p>
                          </div>

                          <div className="rounded-lg border border-[var(--emg-danger)] bg-[#FDECEC] p-2.5">
                            <p className="flex items-center gap-1 text-[11px] font-bold text-[#B42E2A]">
                              <AlertTriangle size={12} aria-hidden="true" />
                              الفخ اللي بيقع فيه الخريج
                            </p>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#B42E2A]">
                              {item.trapToAvoidAr}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => toggleChecked(item.id)}
                              className={cn(
                                "relative z-10 inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors",
                                checked
                                  ? "border-[#174B4E] bg-[#174B4E] text-white"
                                  : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-ink)] hover:border-[var(--emg-secondary)]",
                              )}
                            >
                              <Check size={14} aria-hidden="true" />
                              {checked ? "راجعته ✓" : "علّمه كـ راجعته"}
                            </button>

                            {linkedLesson && onOpenLesson ? (
                              <LessonAccessButton lessonId={linkedLesson.id} api={api} label={isEn ? `Review Lesson ${linkedLesson.order}` : `راجع الدرس ${linkedLesson.order}`} onOpenLesson={onOpenLesson} />
                            ) : linkedLesson ? (
                              <span className="num-tabular emg-badge">
                                {isEn
                                  ? `Lesson ${linkedLesson.order}`
                                  : `الدرس ${linkedLesson.order}`}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
