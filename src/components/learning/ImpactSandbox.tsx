import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Check,
  ChevronLeft,
  ChevronRight,
  Landmark,
  Layers,
  Play,
  Receipt,
  RotateCcw,
  Search,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Drawer from "@/components/common/Drawer";
import TrainingTaxStatus from "@/components/common/TrainingTaxStatus";
import { Money } from "@/components/common/Amount";
import {
  EXPECTED_CUMULATIVE,
  IMPACT_EVENTS,
  IMPACT_EVENT_META,
  type ImpactBucketDeltas,
  type ImpactEvent,
} from "@/data/impactEvents";
import { ACADEMY_TRACKS, ACADEMY_TRACK_BY_ID, type TrackId } from "@/data/tracks";
import { ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import { toneText } from "@/data/onboardingContent";
import { formatMoneyMinor } from "@/utils/money";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   ImpactSandbox — visual impact before Dr/Cr jargon.
   - Single-event mode and cumulative 8-event story mode.
   - Seven animated impact cards with event deltas and running totals.
   - Live accounting-equation proof, Profit ≠ Cash callout, account tags,
     optional balanced journal preview and the exact cumulative proof pill.
   ========================================================================== */

interface ImpactSandboxProps {
  api: AppApi;
  open: boolean;
  onClose: () => void;
}

interface CardDef {
  id: keyof ImpactBucketDeltas;
  labelAr: string;
  labelEn: string;
  icon: typeof Layers;
  emphasized?: boolean;
}

const CARDS: CardDef[] = [
  { id: "assets", labelAr: "الأصول", labelEn: "Assets", icon: Layers },
  { id: "liabilities", labelAr: "الخصوم", labelEn: "Liabilities", icon: Landmark },
  { id: "equity", labelAr: "حقوق الملكية", labelEn: "Equity", icon: Wallet },
  { id: "revenue", labelAr: "صافي الإيرادات", labelEn: "Net Sales", icon: TrendingUp },
  { id: "expenses", labelAr: "المصروفات والتكلفة", labelEn: "Expenses", icon: Receipt },
  { id: "netProfit", labelAr: "صافي الربح", labelEn: "Net Profit", icon: Sparkles, emphasized: true },
  { id: "actualCash", labelAr: "الكاش الفعلي", labelEn: "Actual Cash", icon: Banknote, emphasized: true },
];

const EMPTY_BUCKETS: ImpactBucketDeltas = {
  assets: 0,
  liabilities: 0,
  equity: 0,
  revenue: 0,
  expenses: 0,
  netProfit: 0,
  actualCash: 0,
  capital: 0,
};

function sumBuckets(events: ImpactEvent[]): ImpactBucketDeltas {
  const totals = { ...EMPTY_BUCKETS };
  for (const event of events) {
    totals.assets += event.bucketDeltas.assets;
    totals.liabilities += event.bucketDeltas.liabilities;
    totals.equity += event.bucketDeltas.equity;
    totals.revenue += event.bucketDeltas.revenue;
    totals.expenses += event.bucketDeltas.expenses;
    totals.netProfit += event.bucketDeltas.netProfit;
    totals.actualCash += event.bucketDeltas.actualCash;
    totals.capital += event.bucketDeltas.capital;
  }
  return totals;
}

function DeltaPill({ delta, isEn }: { delta: number; isEn: boolean }) {
  if (delta === 0) {
    return (
      <span className="emg-badge">
        <span className="num-tabular" dir="ltr">
          — 0.00
        </span>
        {isEn ? "no impact" : "بدون أثر"}
      </span>
    );
  }
  const positive = delta > 0;
  return (
    <span
      className={cn(
        "emg-badge",
        positive ? "emg-badge-success" : "emg-badge-danger",
      )}
    >
      {positive ? (
        <ArrowUpRight size={10} aria-hidden="true" />
      ) : (
        <ArrowDownLeft size={10} aria-hidden="true" />
      )}
      <span className="num-tabular" dir="ltr">
        {positive
          ? `+${formatMoneyMinor(delta)}`
          : formatMoneyMinor(delta)}
      </span>
      {isEn ? "" : positive ? "زيادة" : "نقص"}
    </span>
  );
}

function ProofRow({
  labelAr,
  labelEn,
  value,
  isEn,
}: {
  labelAr: string;
  labelEn: string;
  value: number;
  isEn: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[var(--emg-muted)]">{isEn ? labelEn : labelAr}</span>
      <Money
        minor={value}
        currency={false}
        className="text-[11px] font-bold text-[var(--emg-ink)]"
      />
    </div>
  );
}

/* The cumulative story always replays the original 8-event sequence so the
   EXPECTED_CUMULATIVE proof stays exact; new situations live in event mode. */
const STORY_EVENTS = IMPACT_EVENTS.slice(0, 8);

export default function ImpactSandbox({ api, open, onClose }: ImpactSandboxProps) {
  const { state, isEn } = api;
  const [mode, setMode] = useState<"event" | "story">("event");
  const [eventIndex, setEventIndex] = useState(0);
  const [storyStep, setStoryStep] = useState(0);
  const [storyPlaying, setStoryPlaying] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [trackFilter, setTrackFilter] = useState<"all" | TrackId>("all");
  const [query, setQuery] = useState("");

  const filteredEvents = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return IMPACT_EVENTS.filter((event) => {
      const meta = IMPACT_EVENT_META[event.id];
      if (trackFilter !== "all" && meta?.trackId !== trackFilter) return false;
      if (!normalized) return true;
      const lesson = meta?.lessonId
        ? ALL_AVAILABLE_LESSON_BY_ID.get(meta.lessonId)
        : undefined;
      const haystack = [
        event.titleAr,
        event.titleEn,
        event.descriptionAr,
        event.descriptionEn,
        lesson?.titleAr ?? "",
        lesson?.titleEn ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [trackFilter, query]);

  useEffect(() => {
    setEventIndex(0);
  }, [trackFilter, query]);

  const eventList = mode === "event" ? filteredEvents : STORY_EVENTS;

  const currentEvent: ImpactEvent =
    mode === "event"
      ? (filteredEvents[eventIndex] ?? filteredEvents[0] ?? IMPACT_EVENTS[0])
      : STORY_EVENTS[Math.max(0, storyStep - 1)];

  const cumulativeEvents = useMemo(
    () => STORY_EVENTS.slice(0, storyStep),
    [storyStep],
  );

  const cumulativeBuckets = useMemo(
    () => sumBuckets(cumulativeEvents),
    [cumulativeEvents],
  );

  const buckets: ImpactBucketDeltas =
    mode === "event" ? currentEvent.bucketDeltas : cumulativeBuckets;

  const accountBalances = useMemo(() => {
    const map = new Map<string, { code: string; nameAr: string; balance: number }>();
    for (const event of cumulativeEvents) {
      for (const delta of event.accountDeltas) {
        const existing = map.get(delta.code);
        if (existing) {
          existing.balance += delta.deltaMinor;
        } else {
          map.set(delta.code, {
            code: delta.code,
            nameAr: delta.nameAr,
            balance: delta.deltaMinor,
          });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.code.localeCompare(b.code),
    );
  }, [cumulativeEvents]);

  const balanceOf = (code: string): number =>
    accountBalances.find((account) => account.code === code)?.balance ?? 0;

  const cash1010 = balanceOf("1010");
  const bank1020 = balanceOf("1020");
  const totalCash = cash1010 + bank1020;
  const ar1030 = balanceOf("1030");
  const inventory1040 = balanceOf("1040");
  const fixedAssets1050 = balanceOf("1050");
  const totalAssets = totalCash + ar1030 + inventory1040 + fixedAssets1050;
  const ap2010 = balanceOf("2010");
  const accrued2020 = balanceOf("2020");
  const totalLiabilities = ap2010 + accrued2020;
  const capital3010 = balanceOf("3010");
  const netProfit = buckets.netProfit;
  const equity = capital3010 + netProfit;
  const equationDifference = totalAssets - (totalLiabilities + equity);

  const bucketsForCheck =
    mode === "event" ? currentEvent.bucketDeltas : cumulativeBuckets;
  const checkDifference =
    bucketsForCheck.assets - (bucketsForCheck.liabilities + bucketsForCheck.equity);

  useEffect(() => {
    if (!storyPlaying) return;
    if (storyStep >= STORY_EVENTS.length) {
      setStoryPlaying(false);
      return;
    }
    const interval = state.reducedMotion ? 250 : 900;
    const timer = window.setTimeout(() => {
      setStoryStep((step) => Math.min(step + 1, STORY_EVENTS.length));
    }, interval);
    return () => window.clearTimeout(timer);
  }, [storyPlaying, storyStep, state.reducedMotion]);

  const goPrevious = () => {
    setStoryPlaying(false);
    if (mode === "event") {
      setEventIndex((index) => Math.max(0, index - 1));
    } else {
      setStoryStep((step) => Math.max(0, step - 1));
    }
  };

  const goNext = () => {
    setStoryPlaying(false);
    if (mode === "event") {
      setEventIndex((index) => Math.min(Math.max(eventList.length - 1, 0), index + 1));
    } else {
      setStoryStep((step) => Math.min(STORY_EVENTS.length, step + 1));
    }
  };

  const currentDeltaFor = (cardId: keyof ImpactBucketDeltas): number =>
    currentEvent.bucketDeltas[cardId];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={isEn ? "Live Impact Sandbox" : "محوّل الأثر اللحظي"}
      subtitle={
        isEn
          ? "Impact before jargon — single event or cumulative 8-event story."
          : "الأثر قبل المصطلح — حدث منفرد أو قصة متتالية 8 أحداث."
      }
      footer={
        <button type="button" className="emg-btn emg-btn-primary w-full" onClick={onClose}>
          {isEn ? "Close" : "إغلاق"}
        </button>
      }
    >
      <div className="space-y-3">
        <span data-testid="impact-drawer-tax-status" data-enabled={state.taxConfig.enabled} data-rate={state.taxConfig.defaultRatePercent} className={cn("emg-badge", state.taxConfig.enabled ? "emg-badge-success" : "emg-badge-contra")}>
          {isEn ? "Training tax: " : "الضريبة التدريبية: "}<TrainingTaxStatus taxConfig={state.taxConfig} isEn={isEn} />
        </span>
        {/* Mode toggle — explicit white text + z-10 on the active dark pill */}
        <div className="grid grid-cols-2 gap-1 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-1">
          <button
            type="button"
            onClick={() => setMode("event")}
            aria-pressed={mode === "event"}
            className={cn(
              "relative z-10 flex min-h-11 items-center justify-center rounded-full px-2 text-[11px] font-bold transition-colors",
              mode === "event"
                ? "bg-[var(--emg-brand)] text-white"
                : "text-[var(--emg-muted)]",
            )}
          >
            {isEn ? "Single event" : "حدث منفرد"}
          </button>
          <button
            type="button"
            onClick={() => setMode("story")}
            aria-pressed={mode === "story"}
            className={cn(
              "relative z-10 flex min-h-11 items-center justify-center rounded-full px-2 text-[11px] font-bold transition-colors",
              mode === "story"
                ? "bg-[var(--emg-brand)] text-white"
                : "text-[var(--emg-muted)]",
            )}
          >
            {isEn ? "Cumulative story (8 events)" : "قصة متتالية (8 أحداث)"}
          </button>
        </div>

        {/* Track filter + search (event mode only) */}
        {mode === "event" ? (
          <div className="space-y-2">
            <div
              className="flex gap-1.5 overflow-x-auto pb-1"
              role="group"
              aria-label={isEn ? "Filter by track" : "فلتر حسب المسار"}
            >
              <button
                type="button"
                aria-pressed={trackFilter === "all"}
                onClick={() => setTrackFilter("all")}
                className={cn(
                  "relative z-10 inline-flex min-h-9 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                  trackFilter === "all"
                    ? "border-[#047857] bg-[#047857] text-white"
                    : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                )}
              >
                {isEn ? "All tracks" : "كل المسارات"}
                <span className="num-tabular ms-1" dir="ltr">
                  ({IMPACT_EVENTS.length})
                </span>
              </button>
              {ACADEMY_TRACKS.map((track) => {
                const count = IMPACT_EVENTS.filter(
                  (event) => IMPACT_EVENT_META[event.id]?.trackId === track.id,
                ).length;
                const active = trackFilter === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTrackFilter(track.id)}
                    className={cn(
                      "relative z-10 inline-flex min-h-9 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full border px-3 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                      active
                        ? "border-[#047857] bg-[#047857] text-white"
                        : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                    )}
                  >
                    {isEn ? track.titleEn : track.titleAr}
                    <span className="num-tabular ms-1" dir="ltr">
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="relative">
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]"
              />
              <input
                className="emg-input ps-10"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={isEn ? "Search a situation or lesson…" : "ابحث بالموقف أو الدرس…"}
                aria-label={isEn ? "Search situations" : "بحث في المواقف"}
              />
            </div>
          </div>
        ) : null}

        {/* Event strip + navigation */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="emg-icon-btn h-11 w-11"
            onClick={goPrevious}
            aria-label={isEn ? "Previous" : "السابق"}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
          <div className="flex flex-1 gap-1.5 overflow-x-auto pb-1">
            {eventList.length === 0 ? (
              <p className="px-2 py-2 text-[11px] font-semibold text-[var(--emg-muted)]">
                {isEn ? "No situations match this filter." : "مفيش مواقف مطابقة للفلتر ده."}
              </p>
            ) : null}
            {eventList.map((event, index) => {
              const applied =
                mode === "event" ? index === eventIndex : index < storyStep;
              const active =
                mode === "event"
                  ? index === eventIndex
                  : index === storyStep - 1;
              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => {
                    setStoryPlaying(false);
                    if (mode === "event") setEventIndex(index);
                    else setStoryStep(index + 1);
                  }}
                  aria-pressed={active}
                  className={cn(
                    "num-tabular relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition-colors",
                    active
                      ? "border-[var(--emg-brand)] bg-[var(--emg-brand)] text-white"
                      : applied
                        ? "border-[var(--emg-secondary)] bg-[var(--emg-surface-alt)] text-[var(--emg-brand)]"
                        : "border-[var(--emg-border)] bg-[var(--emg-surface)] text-[var(--emg-muted)]",
                  )}
                  dir="ltr"
                  title={isEn ? event.titleEn : event.titleAr}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="emg-icon-btn h-11 w-11"
            onClick={goNext}
            aria-label={isEn ? "Next" : "التالي"}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
        </div>

        {mode === "story" ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="emg-btn emg-btn-primary min-h-11"
              onClick={() => {
                if (storyStep >= STORY_EVENTS.length) setStoryStep(0);
                setStoryPlaying(true);
              }}
            >
              <Play size={15} aria-hidden="true" />
              {isEn ? "Play all sequentially" : "شغّل الكل بالتتابع"}
            </button>
            <button
              type="button"
              className="emg-btn emg-btn-secondary min-h-11"
              onClick={() => {
                setStoryPlaying(false);
                setStoryStep(0);
              }}
            >
              <RotateCcw size={15} aria-hidden="true" />
              {isEn ? "Reset story" : "إعادة ضبط القصة"}
            </button>
            <span className="num-tabular emg-badge" dir="ltr">
              {storyStep} / {STORY_EVENTS.length}
            </span>
          </div>
        ) : null}

        {/* Current event */}
        <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="num-tabular emg-badge emg-badge-gold" dir="ltr">
              {mode === "event" ? eventIndex + 1 : storyStep}
            </span>
            <p className="text-sm font-bold text-[var(--emg-ink)]">
              {isEn ? currentEvent.titleEn : currentEvent.titleAr}
            </p>
          </div>
          {(() => {
            const meta = IMPACT_EVENT_META[currentEvent.id];
            const track = meta ? ACADEMY_TRACK_BY_ID.get(meta.trackId) : undefined;
            const lesson = meta?.lessonId
              ? ALL_AVAILABLE_LESSON_BY_ID.get(meta.lessonId)
              : undefined;
            if (!track) return null;
            return (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="emg-badge">
                  {isEn ? track.titleEn : track.titleAr}
                </span>
                {lesson ? (
                  <span className="text-[11px] font-semibold text-[var(--emg-brand)]">
                    {isEn ? lesson.titleEn : lesson.titleAr}
                  </span>
                ) : null}
              </div>
            );
          })()}
          <p className="mt-1 text-xs leading-relaxed text-[var(--emg-muted)]">
            {isEn ? currentEvent.descriptionEn : currentEvent.descriptionAr}
          </p>
        </div>

        {/* Instant impact on the three statements */}
        <div className="space-y-1.5">
          <p className="emg-label">
            {isEn ? "Instant impact on the statements" : "الأثر اللحظي على القوائم"}
          </p>
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3 text-[11px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-bold text-[var(--emg-ink)]">
                {isEn ? "Income statement" : "قائمة الدخل"}:
              </span>
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Revenue" : "الإيرادات"} <DeltaPill delta={currentDeltaFor("revenue")} isEn={isEn} />
              </span>
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Expenses" : "المصروفات"} <DeltaPill delta={currentDeltaFor("expenses")} isEn={isEn} />
              </span>
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Net profit" : "صافي الربح"} <DeltaPill delta={currentDeltaFor("netProfit")} isEn={isEn} />
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--emg-border)] pt-1.5">
              <span className="font-bold text-[var(--emg-ink)]">
                {isEn ? "Financial position" : "المركز المالي"}:
              </span>
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Assets" : "الأصول"} <DeltaPill delta={currentDeltaFor("assets")} isEn={isEn} />
              </span>
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Liabilities" : "الخصوم"} <DeltaPill delta={currentDeltaFor("liabilities")} isEn={isEn} />
              </span>
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Equity" : "حقوق الملكية"} <DeltaPill delta={currentDeltaFor("equity")} isEn={isEn} />
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--emg-border)] pt-1.5">
              <span className="font-bold text-[var(--emg-ink)]">
                {isEn ? "Cash flows" : "التدفقات النقدية"}:
              </span>
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Actual cash" : "الكاش الفعلي"} <DeltaPill delta={currentDeltaFor("actualCash")} isEn={isEn} />
              </span>
            </div>
          </div>
        </div>

        {/* Seven impact cards */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {CARDS.map((card) => {
            const Icon = card.icon;
            const delta = currentDeltaFor(card.id);
            return (
              <div
                key={`${mode}-${eventIndex}-${storyStep}-${card.id}`}
                className={cn(
                  "rounded-xl border p-2.5",
                  card.emphasized
                    ? "border-[var(--emg-secondary)] bg-[var(--emg-surface-alt)]"
                    : "border-[var(--emg-border)] bg-[var(--emg-surface)]",
                  delta !== 0 ? "impact-pulse" : "",
                )}
              >
                <p className="flex items-center gap-1 text-[10px] font-bold text-[var(--emg-muted)]">
                  <Icon size={12} aria-hidden="true" />
                  {isEn ? card.labelEn : card.labelAr}
                </p>
                <div className="mt-1">
                  <DeltaPill delta={delta} isEn={isEn} />
                </div>
                {mode === "story" ? (
                  <div className="mt-1">
                    <p className="text-[10px] text-[var(--emg-muted)]">
                      {isEn ? "Running total" : "الإجمالي التراكمي"}
                    </p>
                    <Money
                      minor={buckets[card.id]}
                      currency={false}
                      className="text-xs font-bold text-[var(--emg-ink)]"
                    />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Live balance check */}
        <div
          className={cn(
            "rounded-xl border p-3 text-xs font-semibold",
            checkDifference === 0
              ? "border-[#c7e6d5] bg-[var(--emg-success-bg)] text-[var(--emg-success)]"
              : "border-[var(--emg-danger)] bg-[#FDECEC] text-[var(--emg-danger-text)]",
          )}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {checkDifference === 0 ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <AlertTriangle size={14} aria-hidden="true" />
            )}
            <span>
              {isEn
                ? "Assets = Liabilities + Equity"
                : "الأصول = الخصوم + حقوق الملكية"}
            </span>
            <span className="ms-auto flex items-center gap-1">
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Difference" : "الفرق"}:
              </span>
              <Money
                minor={checkDifference}
                currency={false}
                className="font-bold"
              />
              {checkDifference === 0 ? " ✓" : " ⚠"}
            </span>
          </div>
        </div>

        {/* Profit vs Cash callout */}
        {currentEvent.isDivergent ? (
          <div className="rounded-xl border border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-warning)]">
              <Sparkles size={14} aria-hidden="true" />
              {isEn
                ? currentEvent.divergenceTitleEn
                : currentEvent.divergenceTitleAr}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--emg-ink)]">
              {toneText(state.explanationTone, currentEvent.toneVariants)}
            </p>
          </div>
        ) : null}

        {/* Account-level breakdown */}
        <div>
          <p className="emg-label">
            {isEn ? "Account-level breakdown" : "تفصيل الحسابات"}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {mode === "event"
              ? currentEvent.accountDeltas.map((delta) => (
                  <span key={delta.code} className="emg-badge">
                    <span className="num-tabular" dir="ltr">
                      {delta.code}
                    </span>
                    {delta.nameAr}
                    <DeltaPill delta={delta.deltaMinor} isEn={isEn} />
                  </span>
                ))
              : accountBalances.map((account) => {
                  const eventDelta = currentEvent.accountDeltas.find(
                    (delta) => delta.code === account.code,
                  )?.deltaMinor;
                  return (
                    <span key={account.code} className="emg-badge">
                      <span className="num-tabular" dir="ltr">
                        {account.code}
                      </span>
                      {account.nameAr}
                      <Money
                        minor={account.balance}
                        currency={false}
                        className="font-bold"
                      />
                      {eventDelta !== undefined && eventDelta !== 0 ? (
                        <DeltaPill delta={eventDelta} isEn={isEn} />
                      ) : null}
                    </span>
                  );
                })}
          </div>
        </div>

        {/* Journal preview toggle */}
        <div>
          <button
            type="button"
            className="emg-btn emg-btn-secondary w-full"
            onClick={() => setShowJournal((value) => !value)}
            aria-expanded={showJournal}
          >
            <Receipt size={15} aria-hidden="true" />
            {isEn
              ? "Show the matching journal entry (Dr / Cr)"
              : "شوف القيد المحاسبي المقابل (مدين / دائن)"}
          </button>
          <div className="accordion-body" data-open={showJournal}>
            <div className="accordion-inner">
              <div className="mt-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-2.5">
                {currentEvent.journalLines.map((line, index) => (
                  <div
                    key={`${line.accountCode}-${index}`}
                    className="flex flex-wrap items-center justify-between gap-1 border-b border-[var(--emg-border)] py-1.5 last:border-0"
                  >
                    <span className="text-[11px]">
                      <span className="num-tabular font-bold" dir="ltr">
                        {line.accountCode}
                      </span>{" "}
                      {line.nameAr}
                    </span>
                    {line.debitMinor > 0 ? (
                      <span className="num-tabular text-[11px] font-semibold text-[var(--emg-success)]" dir="ltr">
                        Dr {formatMoneyMinor(line.debitMinor)}
                      </span>
                    ) : (
                      <span className="num-tabular text-[11px] font-semibold text-[var(--emg-brand)]" dir="ltr">
                        Cr {formatMoneyMinor(line.creditMinor)}
                      </span>
                    )}
                  </div>
                ))}
                <p className="mt-2 text-[10px] leading-relaxed text-[var(--emg-muted)]">
                  {currentEvent.journalNoteAr}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Cumulative proof pill */}
        {mode === "story" ? (
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--emg-ink)]">
              <Check size={14} aria-hidden="true" />
              {isEn ? "Live cumulative proof" : "إثبات القصة المتتالية"}
            </p>
            <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
              <ProofRow labelAr="الصندوق" labelEn="Cash" value={cash1010} isEn={isEn} />
              <ProofRow labelAr="البنك" labelEn="Bank" value={bank1020} isEn={isEn} />
              <ProofRow labelAr="الكاش الإجمالي" labelEn="Total cash" value={totalCash} isEn={isEn} />
              <ProofRow labelAr="الأصول" labelEn="Total assets" value={totalAssets} isEn={isEn} />
              <ProofRow labelAr="الخصوم" labelEn="Liabilities" value={totalLiabilities} isEn={isEn} />
              <ProofRow labelAr="حقوق الملكية" labelEn="Equity" value={equity} isEn={isEn} />
              <ProofRow labelAr="رأس المال" labelEn="Capital" value={capital3010} isEn={isEn} />
              <ProofRow labelAr="صافي الربح" labelEn="Net profit" value={netProfit} isEn={isEn} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-[var(--emg-border)] pt-2 text-[11px] font-bold text-[var(--emg-ink)]">
              <Check size={13} aria-hidden="true" className="text-[var(--emg-success)]" />
              <span>{isEn ? "Equation proof" : "إثبات المعادلة"}:</span>
              <Money minor={totalAssets} currency={false} />
              <span>=</span>
              <Money minor={totalLiabilities} currency={false} />
              <span>+</span>
              <Money minor={equity} currency={false} />
              <span className="text-[var(--emg-muted)]">
                {isEn ? "Difference" : "الفرق"}:
              </span>
              <Money minor={equationDifference} currency={false} />
              {equationDifference === 0 ? " ✓" : " ⚠"}
            </div>
            {storyStep === STORY_EVENTS.length ? (
              <div className="mt-2 rounded-lg border border-[var(--emg-warning)] bg-[var(--emg-warning-bg)] p-2 text-[11px] font-bold text-[var(--emg-warning)]">
                {isEn ? "Net Profit" : "صافي الربح"}:{" "}
                <Money minor={netProfit} currency={false} /> ·{" "}
                {isEn ? "Net cash increase after capital" : "صافي الزيادة في الكاش بعد رأس المال"}:{" "}
                <Money minor={totalCash - capital3010} currency={false} /> —{" "}
                {isEn ? "Profit ≠ Cash!" : "الربح ≠ الكاش!"}
              </div>
            ) : null}
            <p className="mt-2 text-[10px] text-[var(--emg-muted)]">
              {isEn
                ? `Expected all-8 proof: assets ${formatMoneyMinor(EXPECTED_CUMULATIVE.totalAssets)} = liabilities ${formatMoneyMinor(EXPECTED_CUMULATIVE.totalLiabilities)} + equity ${formatMoneyMinor(EXPECTED_CUMULATIVE.equity)} (difference 0.00).`
                : `التوقع بعد كل الأحداث الـ8: الأصول ${formatMoneyMinor(EXPECTED_CUMULATIVE.totalAssets)} = الخصوم ${formatMoneyMinor(EXPECTED_CUMULATIVE.totalLiabilities)} + حقوق الملكية ${formatMoneyMinor(EXPECTED_CUMULATIVE.equity)} (الفرق 0.00).`}
            </p>
          </div>
        ) : null}
      </div>
    </Drawer>
  );
}
