import { useMemo, useState } from "react";
import { Check, Mic, Search, Sparkles, X } from "lucide-react";
import { ACCOUNTING_ROLES, ROLE_GROUP_LABELS, type RoleGroup } from "@/data/accountingRoles";
import {
  INTERVIEW_BANK,
  type InterviewBankQuestion,
  type InterviewLevelFilter,
  type InterviewType,
} from "@/data/interviewBank";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   InterviewSimulator — محاكي الإنترفيو (rule-based, 100% local)
   Setup: role from the 24 (A-F) with search, level, round type, and an
   optional pasted job ad that re-ranks questions toward its tasks.
   Instant evaluation on 4 separate axes after every answer, with saved
   attempts and weakest axes in localStorage.
   ========================================================================== */

const ATTEMPTS_KEY = "emg_interview_attempts_v1";

export type InterviewAxis = "content" | "structure" | "language";

export interface AxisFeedback {
  axis: InterviewAxis;
  score: number;
  reasonAr: string;
}

interface SavedAttemptStats {
  count: number;
  sums: Record<InterviewAxis, number>;
  weakestAxis: InterviewAxis | null;
  updatedAt: string;
}

function readStats(): SavedAttemptStats {
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedAttemptStats;
      if (parsed && typeof parsed.count === "number" && parsed.sums) return parsed;
    }
  } catch {
    // Storage unavailable — the simulator still works for this session.
  }
  return { count: 0, sums: { content: 0, structure: 0, language: 0 }, weakestAxis: null, updatedAt: "" };
}

function saveAttempt(feedback: AxisFeedback[]): SavedAttemptStats {
  const previous = readStats();
  const sums = { ...previous.sums };
  for (const item of feedback) sums[item.axis] += item.score;
  const count = previous.count + 1;
  const averages: [InterviewAxis, number][] = (Object.keys(sums) as InterviewAxis[]).map((axis) => [
    axis,
    sums[axis] / count,
  ]);
  averages.sort((a, b) => a[1] - b[1]);
  const next: SavedAttemptStats = {
    count,
    sums,
    weakestAxis: averages[0]?.[0] ?? null,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors — evaluation remains visible in this session.
  }
  return next;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}

const STRUCTURE_MARKERS = ["اولا", "أولا", "بعدين", "بعد كده", "ثم", "النتيجه", "النتيجة", "اخيرا", "أخيرا", "بالتالي", "عشان كده", "الخطوه", "الخطوة"];
const CASUAL_MARKERS = ["عشان خاطر", "كده خالص", "بتاع الشغل", "اوي اوي", "أوي أوي", "يعني بص", "مش عارف اقول ايه"];

function evaluateAnswer(question: InterviewBankQuestion, answer: string): AxisFeedback[] {
  const normalized = normalizeText(answer);
  const words = answer.trim().split(/\s+/).filter(Boolean);

  /* Axis 1: accounting/professional content via keyword coverage. */
  const hits = question.keywords.filter((keyword) => {
    const normalizedKeyword = normalizeText(keyword);
    return normalizedKeyword
      .split(/\s+/)
      .some((part) => part.length >= 3 && normalized.includes(part));
  });
  const contentRatio = question.keywords.length > 0 ? hits.length / question.keywords.length : 0;
  const contentScore = Math.min(100, Math.round(contentRatio * 85 + Math.min(words.length, 40) / 40 * 15));
  const missing = question.keywords.filter((keyword) => !hits.includes(keyword));
  const contentReason =
    missing.length === 0
      ? "غطّيت كل النقاط الجوهرية المطلوبة في السؤال ده."
      : `ناقصك تتكلم عن: ${missing.slice(0, 3).join("، ")}. دي العناصر اللي المقابل بيستنى يسمعها.`;

  /* Axis 2: speech order and logic via sequence markers and flow. */
  const markerHits = STRUCTURE_MARKERS.filter((marker) => normalized.includes(normalizeText(marker))).length;
  const sentences = answer.split(/[.!؟\n]/).filter((part) => part.trim().length > 3).length;
  const structureScore = Math.min(
    100,
    Math.round(Math.min(markerHits, 3) * 22 + Math.min(sentences, 4) * 8 + (words.length >= 35 ? 10 : 0)),
  );
  const structureReason =
    markerHits >= 2
      ? "كلامك مرتّب بتسلسل واضح (مشكلة ← خطوة ← نتيجة)."
      : "رتّب إجابتك: ابدأ بالمشكلة بجملة، وبعدين الخطوة اللي عملتها، واختم بالنتيجة أو الأثر برقم.";

  /* Axis 3: language strength and professionalism. */
  const casualHits = CASUAL_MARKERS.filter((marker) => normalized.includes(normalizeText(marker))).length;
  let languageScore = 55 + Math.min(words.length, 60) / 60 * 30 - casualHits * 12;
  if (words.length < 15) languageScore -= 20;
  languageScore = Math.max(5, Math.min(100, Math.round(languageScore)));
  const languageReason =
    casualHits > 0
      ? "خفّف التعبيرات العامية الزايدة واستبدلها بصياغة مهنية هادية بنفس المعنى."
      : words.length < 15
        ? "إجابتك قصيرة جدًا على سؤال مهني: وسّعها لأربع أو خمس جمل مرتّبة."
        : "لغتك مهنية ومناسبة لجو المقابلة.";

  return [
    { axis: "content", score: contentScore, reasonAr: contentReason },
    { axis: "structure", score: structureScore, reasonAr: structureReason },
    { axis: "language", score: languageScore, reasonAr: languageReason },
  ];
}

const AXIS_LABEL: Record<InterviewAxis, { ar: string; en: string }> = {
  content: { ar: "المضمون المحاسبي والمهني", en: "Accounting content" },
  structure: { ar: "ترتيب الكلام ومنطقيته", en: "Structure & logic" },
  language: { ar: "قوة اللغة والاحترافية", en: "Language & professionalism" },
};

const ROUND_TYPES: { id: InterviewType | "full"; ar: string; en: string }[] = [
  { id: "hr", ar: "HR وسلوكية", en: "HR & Behavioral" },
  { id: "technical", ar: "فنية", en: "Technical" },
  { id: "situational", ar: "مواقف شركات يومية", en: "Daily Situations" },
  { id: "full", ar: "مقابلة كاملة", en: "Full Interview" },
];

export default function InterviewSimulator({
  api,
  onWeakestKnown,
}: {
  api: AppApi;
  onWeakestKnown?: (axis: InterviewAxis | null, roleId: string | null) => void;
}) {
  const { isEn } = api;

  const [roleQuery, setRoleQuery] = useState("");
  const [roleId, setRoleId] = useState<string>(ACCOUNTING_ROLES[0]?.id ?? "");
  const [level, setLevel] = useState<"fresh" | "experienced">("fresh");
  const [roundType, setRoundType] = useState<InterviewType | "full">("full");
  const [jobAd, setJobAd] = useState("");

  const [queue, setQueue] = useState<InterviewBankQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [feedback, setFeedback] = useState<AxisFeedback[] | null>(null);
  const [stats, setStats] = useState<SavedAttemptStats>(() => readStats());
  const [started, setStarted] = useState(false);

  const role = ACCOUNTING_ROLES.find((item) => item.id === roleId) ?? ACCOUNTING_ROLES[0];
  const roleGroup: RoleGroup = role.group;

  const filteredRoles = useMemo(() => {
    const normalized = normalizeText(roleQuery).trim();
    if (!normalized) return ACCOUNTING_ROLES;
    return ACCOUNTING_ROLES.filter((item) =>
      normalizeText([item.titleAr, item.titleEn, ...item.alternateTitles].join(" ")).includes(normalized),
    );
  }, [roleQuery]);

  const startRound = () => {
    const levelMatches = (item: InterviewBankQuestion) =>
      item.level === "both" || item.level === (level as InterviewLevelFilter);
    let pool = INTERVIEW_BANK.filter(
      (item) => (item.groups === "all" || item.groups.includes(roleGroup)) && levelMatches(item),
    );
    if (roundType !== "full") pool = pool.filter((item) => item.type === roundType);
    const adNorm = normalizeText(jobAd);
    const scored = pool.map((item) => {
      const overlap = adNorm
        ? item.keywords.filter((keyword) => adNorm.includes(normalizeText(keyword))).length
        : 0;
      return { item, overlap };
    });
    scored.sort((a, b) => b.overlap - a.overlap);
    const ordered = scored.map((entry) => entry.item);
    const limit = roundType === "full" ? 6 : 5;
    setQueue(ordered.slice(0, Math.max(1, Math.min(limit, ordered.length))));
    setIndex(0);
    setAnswerText("");
    setFeedback(null);
    setStarted(true);
  };

  const current = queue[index];
  const finished = started && queue.length > 0 && index >= queue.length;

  const submitAnswer = () => {
    if (!current || feedback || answerText.trim().length < 3) return;
    const result = evaluateAnswer(current, answerText);
    setFeedback(result);
    const nextStats = saveAttempt(result);
    setStats(nextStats);
    onWeakestKnown?.(nextStats.weakestAxis, role?.id ?? null);
  };

  const nextQuestion = () => {
    setIndex((value) => value + 1);
    setAnswerText("");
    setFeedback(null);
  };

  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-base font-bold text-[var(--emg-ink)]">
        <Mic size={17} aria-hidden="true" className="text-[var(--emg-brand)]" />
        {isEn ? "Interview simulator (local rules engine)" : "محاكي الإنترفيو (تقييم محلي بالقواعد)"}
      </h2>

      {!started || finished ? (
        <div className="space-y-3 rounded-2xl border border-[var(--emg-border)] bg-white p-4">
          {finished ? (
            <div className="space-y-2 rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3.5">
              <p className="text-sm font-bold text-[var(--emg-ink)]">
                {isEn ? "Round complete" : "خلصت الجولة"}
              </p>
              <p className="num-tabular text-xs leading-relaxed text-[var(--emg-muted)]" dir="ltr">
                {stats.count} attempts saved locally
              </p>
              {stats.weakestAxis ? (
                <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
                  {isEn ? "Your weakest axis so far: " : "أضعف محور عندك لحد دلوقتي: "}
                  <span className="font-bold">{isEn ? AXIS_LABEL[stats.weakestAxis].en : AXIS_LABEL[stats.weakestAxis].ar}</span>
                  {isEn ? " — target it in your 7-day plan below." : " — ركّز عليه في خطة الـ 7 أيام تحت."}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="space-y-2">
              <label className="block">
                <span className="emg-label">{isEn ? "Search the 24 roles" : "ابحث في الـ 24 وظيفة"}</span>
                <span className="relative block">
                  <Search size={15} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]" />
                  <input
                    className="emg-input ps-10"
                    value={roleQuery}
                    onChange={(event) => setRoleQuery(event.target.value)}
                    placeholder={isEn ? "Tax, AR, audit…" : "ضرائب، عملاء، مراجعة…"}
                  />
                </span>
              </label>
              <label className="block">
                <span className="emg-label">{isEn ? "Target role (A-F)" : "الوظيفة المستهدفة (A–F)"}</span>
                <select
                  dir="auto"
                  className="emg-select w-full max-w-full min-w-0"
                  value={role?.id ?? ""}
                  onChange={(event) => setRoleId(event.target.value)}
                  size={6}
                >
                  {(["A", "B", "C", "D", "E", "F"] as RoleGroup[]).map((group) => (
                    <optgroup key={group} label={`${group} · ${ROLE_GROUP_LABELS[group]}`}>
                      {filteredRoles
                        .filter((item) => item.group === group)
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.titleAr} ({item.titleEn})
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            </div>

            <div className="space-y-2">
              <div>
                <p className="emg-label">{isEn ? "Level" : "المستوى"}</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: "fresh" as const, ar: "حديث تخرج", en: "Fresh graduate" },
                      { id: "experienced" as const, ar: "خبرة 1–3 سنوات", en: "1-3 years" },
                    ]
                  ).map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={level === option.id}
                      onClick={() => setLevel(option.id)}
                      className={cn(
                        "min-h-10 cursor-pointer rounded-full border px-3 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
                        level === option.id
                          ? "relative z-10 border-[#047857] bg-[#047857] text-white"
                          : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                      )}
                    >
                      {isEn ? option.en : option.ar}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="emg-label">{isEn ? "Round type" : "نوع الجولة"}</p>
                <div className="flex flex-wrap gap-1.5">
                  {ROUND_TYPES.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={roundType === option.id}
                      onClick={() => setRoundType(option.id)}
                      className={cn(
                        "min-h-9 cursor-pointer rounded-full border px-3 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
                        roundType === option.id
                          ? "relative z-10 border-[#047857] bg-[#047857] text-white"
                          : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                      )}
                    >
                      {isEn ? option.en : option.ar}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block">
                <span className="emg-label">{isEn ? "Optional: paste a job ad to focus questions" : "اختياري: الصق إعلان وظيفة لتركيز الأسئلة"}</span>
                <textarea
                  className="emg-textarea min-h-20"
                  value={jobAd}
                  onChange={(event) => setJobAd(event.target.value)}
                  placeholder={isEn ? "Paste the ad and questions will re-rank toward its tasks…" : "الصق الإعلان وهنرتّب الأسئلة حوالين مهامه…"}
                />
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={startRound}
            className="relative z-10 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-sm font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] sm:w-auto"
          >
            <Sparkles size={16} aria-hidden="true" />
            {finished ? (isEn ? "Start a new round" : "ابدأ جولة جديدة") : isEn ? "Start the interview" : "ابدأ المقابلة"}
          </button>
        </div>
      ) : current ? (
        <div className="space-y-3 rounded-2xl border border-[var(--emg-border)] bg-white p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="num-tabular emg-badge" dir="ltr">
              {index + 1} / {queue.length}
            </span>
            <span className="emg-badge emg-badge-gold">
              {role ? (isEn ? role.titleEn : role.titleAr) : ""}
            </span>
            <span className="emg-badge">
              {current.type === "hr" ? (isEn ? "HR" : "سلوكي") : current.type === "technical" ? (isEn ? "Technical" : "فني") : isEn ? "Situation" : "موقف"}
            </span>
          </div>

          <p className="text-base font-bold leading-relaxed text-[var(--emg-ink)]">{current.questionAr}</p>

          <label className="block">
            <span className="emg-label">{isEn ? "Your answer (write as you would speak it)" : "إجابتك (اكتبها زي ما هتقولها)"}</span>
            <textarea
              className="emg-textarea min-h-36"
              value={answerText}
              onChange={(event) => setAnswerText(event.target.value)}
              disabled={Boolean(feedback)}
              placeholder={isEn ? "Problem ← step you took ← result/impact…" : "مشكلة ← خطوة عملتها ← نتيجة أو أثر…"}
            />
          </label>
          <p className="text-[10px] leading-relaxed text-[var(--emg-muted)]">
            {isEn ? "Strong skeleton: " : "هيكل إجابة قوية: "}
            {current.structureAr}
          </p>

          {!feedback ? (
            <button
              type="button"
              onClick={submitAnswer}
              disabled={answerText.trim().length < 3}
              className="relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check size={14} aria-hidden="true" />
              {isEn ? "Evaluate my answer" : "قيّم إجابتي"}
            </button>
          ) : (
            <div className="space-y-2.5">
              <div className="grid gap-2 sm:grid-cols-3">
                {feedback.map((item) => (
                  <div key={item.axis} className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                    <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                      {isEn ? AXIS_LABEL[item.axis].en : AXIS_LABEL[item.axis].ar}
                    </p>
                    <p dir="ltr" className="num-tabular mt-0.5 text-xl font-bold text-[#047857]">
                      {item.score}
                      <span className="text-[10px] text-[var(--emg-muted)]"> / 100</span>
                    </p>
                    <div className="emg-progress-track mt-1 h-1.5">
                      <span className="emg-progress-fill" style={{ transform: `scaleX(${item.score / 100})` }} />
                    </div>
                    <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--emg-muted)]">{item.reasonAr}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#f3c9c7] bg-[#FFF5F5] p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#B42E2A]">
                  <X size={13} aria-hidden="true" />
                  {isEn ? "Common mistake to avoid" : "خطأ شائع تتجنبه"}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-ink)]">{current.mistakeAr}</p>
              </div>

              <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
                <p className="text-[11px] font-bold text-[var(--emg-success)]">
                  {isEn ? "Improved model answer" : "نموذج إجابة محسّنة طبيعي"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--emg-ink)]">{current.modelAr}</p>
              </div>

              <button
                type="button"
                onClick={nextQuestion}
                className="relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
              >
                {index >= queue.length - 1 ? (isEn ? "Finish round" : "انهي الجولة") : isEn ? "Next question" : "السؤال اللي بعده ←"}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
