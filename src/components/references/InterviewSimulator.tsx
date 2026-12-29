import { useMemo, useState } from "react";
import {
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  Check,
  Cpu,
  Factory,
  Globe,
  HardHat,
  HeartPulse,
  Hotel,
  Landmark,
  Mic,
  Search,
  Send,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  UserRound,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { ROLE_GROUP_LABELS, type RoleGroup } from "@/data/accountingRoles";
import { INTERVIEW_ROLES } from "@/data/interview/roles";
import { INTERVIEW_SECTORS } from "@/data/interview/sectors";
import {
  buildSession,
  buildSmartQuestions,
  extractFirstName,
  greetingByTime,
  type ExperienceLevel,
  type RoundType,
  type SessionQuestion,
} from "@/data/interview/sessionGenerator";
import { evaluateAnswerSmart, type EvalResult } from "@/data/interview/evaluators";
import { STRATEGY_META } from "@/data/interview/evalConfig";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   InterviewSimulator — محاكي الإنترفيو (smart engine, 100% local)
   Welcome + intro (name/age/city/experience), 30 roles, 14 sectors,
   3 round types, calm chat UI with no timer, smart 6-strategy evaluation,
   final report with smart questions, sessions saved locally.
   ========================================================================== */

const ATTEMPTS_KEY = "emg_interview_attempts_v1";
const SESSIONS_KEY = "zerosum_interview_sessions_v1";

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

/* Axis feedback. The CONTENT axis reuses the strategy evaluator's score (the
   main score shown above it), so the two can never contradict each other, and
   every comment is picked from the band its own score actually falls in. */
function evaluateAxes(question: SessionQuestion, answer: string, smart: EvalResult): AxisFeedback[] {
  void question;
  const normalized = normalizeText(answer);
  const words = answer.trim().split(/\s+/).filter(Boolean);

  const contentScore = Math.max(0, Math.min(100, Math.round(smart.score)));
  const contentReason =
    contentScore >= 80 && smart.missing.length === 0
      ? "غطّيت كل النقاط الجوهرية المطلوبة في السؤال ده."
      : smart.missing.length > 0
        ? `${contentScore >= 55 ? "قربت" : "المضمون لسه ناقص"} — ناقصك تتكلم عن: ${smart.missing.slice(0, 3).join("، ")}.`
        : contentScore >= 55
          ? `إجابتك قريبة: ${smart.summaryAr}`
          : `المضمون لسه ضعيف: ${smart.summaryAr}`;

  const markerHits = STRUCTURE_MARKERS.filter((marker) => normalized.includes(normalizeText(marker))).length;
  const sentences = answer.split(/[.!؟\n]/).filter((part) => part.trim().length > 3).length;
  const structureScore = Math.min(
    100,
    Math.round(Math.min(markerHits, 3) * 22 + Math.min(sentences, 4) * 8 + (words.length >= 35 ? 10 : 0)),
  );
  const structureReason =
    structureScore >= 70
      ? "كلامك مرتّب بتسلسل واضح (مشكلة ← خطوة ← نتيجة)."
      : structureScore >= 40
        ? "الترتيب مقبول، بس محتاج روابط أوضح بين الخطوات: «أولًا… بعد كده… والنتيجة…»."
        : "رتّب إجابتك: ابدأ بالمشكلة بجملة، وبعدين الخطوة اللي عملتها، واختم بالنتيجة أو الأثر برقم.";

  const casualHits = CASUAL_MARKERS.filter((marker) => normalized.includes(normalizeText(marker))).length;
  let languageScore = 55 + Math.min(words.length, 60) / 60 * 30 - casualHits * 12;
  if (words.length < 15) languageScore -= 20;
  languageScore = Math.max(5, Math.min(100, Math.round(languageScore)));
  const languageReason =
    casualHits > 0
      ? "خفّف التعبيرات العامية الزايدة واستبدلها بصياغة مهنية هادية بنفس المعنى."
      : words.length < 15
        ? "إجابتك قصيرة جدًا على سؤال مهني: وسّعها لأربع أو خمس جمل مرتّبة."
        : languageScore >= 70
          ? "لغتك مهنية ومناسبة لجو المقابلة."
          : "لغتك مقبولة — وسّع الجمل شوية وخلّي المصطلحات أدق مهنيًا.";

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

const SECTOR_ICONS: Record<string, typeof Briefcase> = {
  general: Briefcase,
  restaurant: UtensilsCrossed,
  trading: Store,
  manufacturing: Factory,
  construction: HardHat,
  realestate: Building2,
  hotel: Hotel,
  retail: ShoppingCart,
  ecommerce: Globe,
  healthcare: HeartPulse,
  logistics: Truck,
  accounting_office: Calculator,
  tech: Cpu,
  bank: Landmark,
};

const TRANSITIONS = [
  "تمام يا {name}…",
  "جميل جدًا يا {name}، طيب لو قابلت الموقف ده…",
  "هايل يا {name}، قربنا نخلص…",
  "ممتاز يا {name}، السؤال الجاي مهم…",
  "واضح يا {name}، نكمل…",
];

const EXPERIENCES: { id: ExperienceLevel; ar: string; en: string }[] = [
  { id: "student", ar: "طالب", en: "Student" },
  { id: "fresh", ar: "حديث تخرج", en: "Fresh graduate" },
  { id: "mid", ar: "خبرة 1–3 سنوات", en: "1–3 years" },
  { id: "senior", ar: "خبرة +3 سنوات", en: "3+ years" },
];

const ROUND_TYPES: { id: RoundType; ar: string; en: string }[] = [
  { id: "full", ar: "مقابلة كاملة", en: "Full interview" },
  { id: "technical", ar: "فنية + قطاع العمل", en: "Technical + sector" },
  { id: "hr", ar: "HR ومواقف", en: "HR & situations" },
];

interface AnsweredItem {
  question: SessionQuestion;
  smart: EvalResult;
  axes: AxisFeedback[];
  revealed: boolean;
}

export default function InterviewSimulator({
  api,
  onWeakestKnown,
  onOpenLesson,
}: {
  api: AppApi;
  onWeakestKnown?: (axis: InterviewAxis | null, roleId: string | null) => void;
  onOpenLesson?: (lessonId: string) => void;
}) {
  const { isEn } = api;

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [city, setCity] = useState("");
  const [experience, setExperience] = useState<ExperienceLevel>("fresh");
  const [roleQuery, setRoleQuery] = useState("");
  const [roleId, setRoleId] = useState<string>(INTERVIEW_ROLES[0]?.id ?? "");
  const [sectorId, setSectorId] = useState<string>("general");
  const [roundType, setRoundType] = useState<RoundType>("full");
  const [jobAd, setJobAd] = useState("");

  const [session, setSession] = useState<SessionQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [answered, setAnswered] = useState<AnsweredItem[]>([]);
  const [stats, setStats] = useState<SavedAttemptStats>(() => readStats());
  const [started, setStarted] = useState(false);

  const role = INTERVIEW_ROLES.find((item) => item.id === roleId) ?? INTERVIEW_ROLES[0];
  const firstName = extractFirstName(name) || "صديقي";

  const filteredRoles = useMemo(() => {
    const normalized = normalizeText(roleQuery).trim();
    if (!normalized) return INTERVIEW_ROLES;
    return INTERVIEW_ROLES.filter((item) =>
      normalizeText([item.titleAr, item.titleEn, ...item.alternateTitles].join(" ")).includes(normalized),
    );
  }, [roleQuery]);

  const current = session[index];
  const finished = started && session.length > 0 && index >= session.length;

  const startRound = () => {
    if (!name.trim()) return;
    const questions = buildSession({
      name: name.trim(),
      firstName,
      age: age.trim(),
      city: city.trim(),
      experience,
      roleId: role?.id ?? "",
      sectorId,
      roundType,
      jobAd,
    });
    setSession(questions);
    setIndex(0);
    setAnswerText("");
    setAnswered([]);
    setStarted(true);
  };

  const submitAnswer = () => {
    if (!current || answerText.trim().length < 3) return;
    const smart = evaluateAnswerSmart({
      strategy: current.strategy,
      answer: answerText,
      concepts: current.concepts,
      steps: current.steps,
      expectedValue: current.expectedValue,
      explanationKeywords: current.explanationKeywords,
      journalAccounts: current.journalAccounts,
    });
    const axes = evaluateAxes(current, answerText, smart);
    setAnswered((previous) => [...previous, { question: current, smart, axes, revealed: false }]);
    const nextStats = saveAttempt(axes);
    setStats(nextStats);
    onWeakestKnown?.(nextStats.weakestAxis, role?.id ?? null);
  };

  const revealModel = () => {
    if (!current) return;
    setAnswered((previous) => [
      ...previous,
      {
        question: current,
        smart: {
          strategy: current.strategy,
          score: 0,
          covered: [],
          missing: ["لم تُجب — عرض النموذجية للتعلم"],
          flags: [],
          summaryAr: "عرضت الإجابة النموذجية للتعلم دون محاولة.",
        },
        axes: [
          { axis: "content", score: 0, reasonAr: "لم تُجب." },
          { axis: "structure", score: 0, reasonAr: "لم تُجب." },
          { axis: "language", score: 0, reasonAr: "لم تُجب." },
        ],
        revealed: true,
      },
    ]);
  };

  const nextQuestion = () => {
    setIndex((value) => value + 1);
    setAnswerText("");
  };

  const saveSession = () => {
    try {
      const raw = window.localStorage.getItem(SESSIONS_KEY);
      const list = raw ? (JSON.parse(raw) as unknown[]) : [];
      const record = {
        id: `session-${Date.now()}`,
        date: new Date().toISOString(),
        name: name.trim(),
        roleId: role?.id ?? "",
        sectorId,
        roundType,
        scores: answered.map((item) => ({
          questionId: item.question.id,
          smartScore: item.smart.score,
          axes: Object.fromEntries(item.axes.map((axis) => [axis.axis, axis.score])),
        })),
      };
      window.localStorage.setItem(SESSIONS_KEY, JSON.stringify([record, ...list].slice(0, 20)));
    } catch {
      // Storage unavailable — the report remains visible in this session.
    }
  };

  const sessionAverages = useMemo(() => {
    if (answered.length === 0) return null;
    const avg = (axis: InterviewAxis) =>
      Math.round(
        answered.reduce((sum, item) => sum + (item.axes.find((entry) => entry.axis === axis)?.score ?? 0), 0) /
          answered.length,
      );
    const smartAvg = Math.round(answered.reduce((sum, item) => sum + item.smart.score, 0) / answered.length);
    return { content: avg("content"), structure: avg("structure"), language: avg("language"), smartAvg };
  }, [answered]);

  const transition = TRANSITIONS[index % TRANSITIONS.length].replace("{name}", firstName);
  const lastAnswered = answered[answered.length - 1];

  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-base font-bold text-[var(--emg-ink)]">
        <Mic size={17} aria-hidden="true" className="text-[var(--emg-brand)]" />
        {isEn ? "Interview simulator (smart local engine)" : "محاكي الإنترفيو (محرك ذكي محلي)"}
      </h2>

      {!started || finished ? (
        <div className="space-y-3 rounded-2xl border border-[var(--emg-border)] bg-white p-4">
          {finished ? (
            <div className="space-y-3 rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3.5">
              <p className="text-sm font-bold text-[var(--emg-ink)]">
                {isEn ? `Round complete, ${firstName}!` : `خلصت الجولة يا ${firstName}!`}
              </p>
              {sessionAverages ? (
                <div className="grid gap-2 sm:grid-cols-3">
                  {(Object.keys(AXIS_LABEL) as InterviewAxis[]).map((axis) => (
                    <div key={axis} className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface)] p-3">
                      <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                        {isEn ? AXIS_LABEL[axis].en : AXIS_LABEL[axis].ar}
                      </p>
                      <p dir="ltr" className="num-tabular mt-0.5 text-xl font-bold text-[#047857]">
                        {sessionAverages[axis]}
                        <span className="text-[10px] text-[var(--emg-muted)]"> / 100</span>
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
              <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
                {isEn ? "Strengths: " : "نقاط قوتك: "}
                <span className="font-bold">
                  {sessionAverages
                    ? isEn
                      ? AXIS_LABEL[(Object.keys(sessionAverages).find((axis) => sessionAverages[axis as InterviewAxis] === Math.max(sessionAverages.content, sessionAverages.structure, sessionAverages.language)) ?? "content") as InterviewAxis].en
                      : AXIS_LABEL[(Object.keys(sessionAverages).find((axis) => sessionAverages[axis as InterviewAxis] === Math.max(sessionAverages.content, sessionAverages.structure, sessionAverages.language)) ?? "content") as InterviewAxis].ar
                    : "—"}
                </span>
              </p>
              <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
                {isEn ? "Needs review: " : "ما يحتاج مراجعة: "}
                <span className="font-bold">
                  {stats.weakestAxis
                    ? isEn
                      ? AXIS_LABEL[stats.weakestAxis].en
                      : AXIS_LABEL[stats.weakestAxis].ar
                    : "—"}
                </span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(new Set(answered.map((item) => item.question.lessonId).filter(Boolean))).map((lessonId) => (
                  <button
                    key={lessonId}
                    type="button"
                    onClick={() => onOpenLesson?.(lessonId as string)}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-[var(--emg-border)] bg-[var(--emg-surface)] px-3 text-[11px] font-bold text-[var(--emg-brand)] transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40"
                  >
                    <BookOpen size={12} aria-hidden="true" />
                    {isEn ? "Related lesson" : "درس مرتبط"}
                  </button>
                ))}
              </div>
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                  {isEn ? "Smart questions to ask the interviewer" : "أسئلة ذكية تطرحها أنت على المحاوِر"}
                </p>
                <ul className="space-y-1">
                  {buildSmartQuestions({
                    name: name.trim(),
                    firstName,
                    age: age.trim(),
                    city: city.trim(),
                    experience,
                    roleId: role?.id ?? "",
                    sectorId,
                    roundType,
                    jobAd,
                  }).map((question) => (
                    <li key={question} className="text-[11px] leading-relaxed text-[var(--emg-ink)]">
                      • {question}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="num-tabular text-[10px] leading-relaxed text-[var(--emg-muted)]" dir="ltr">
                {stats.count} attempts saved locally
              </p>
            </div>
          ) : (
            <div className="space-y-2 rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3.5">
              <p className="text-sm font-bold leading-relaxed text-[var(--emg-ink)]">
                {greetingByTime()}، منوّرنا النهاردة! قبل ما نبدأ الكلام في المحاسبة، ممكن تشرفنا باسمك وسنك ومنين؟
              </p>
              <p className="text-[11px] leading-relaxed text-[var(--emg-muted)]">
                المقابلة هادية تمامًا — اقرأ وفكّر وجاوب براحتك، مفيش أي توقيت.
              </p>
            </div>
          )}

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="space-y-2">
              <label className="block">
                <span className="emg-label">{isEn ? "Your name (required)" : "اسمك (مطلوب)"}</span>
                <input
                  dir="auto"
                  className="emg-input w-full max-w-full min-w-0"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder={isEn ? "e.g. Islam Mahmoud" : "مثال: إسلام محمود"}
                  aria-label={isEn ? "Your name" : "اسمك"}
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="emg-label">{isEn ? "Age (optional)" : "السن (اختياري)"}</span>
                  <input
                    dir="auto"
                    className="emg-input w-full max-w-full min-w-0"
                    value={age}
                    onChange={(event) => setAge(event.target.value)}
                    placeholder={isEn ? "23" : "23"}
                    aria-label={isEn ? "Age" : "السن"}
                  />
                </label>
                <label className="block">
                  <span className="emg-label">{isEn ? "City (optional)" : "المدينة (اختياري)"}</span>
                  <input
                    dir="auto"
                    className="emg-input w-full max-w-full min-w-0"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder={isEn ? "Mansoura" : "المنصورة"}
                    aria-label={isEn ? "City" : "المدينة"}
                  />
                </label>
              </div>
              <div>
                <p className="emg-label">{isEn ? "Experience level" : "مستوى الخبرة"}</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {EXPERIENCES.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={experience === option.id}
                      onClick={() => setExperience(option.id)}
                      className={cn(
                        "min-h-10 cursor-pointer rounded-full border px-3 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40",
                        experience === option.id
                          ? "relative z-10 border-[#047857] bg-[#047857] text-white"
                          : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                      )}
                    >
                      {isEn ? option.en : option.ar}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block">
                <span className="emg-label">{isEn ? "Search the 30 roles" : "ابحث في الـ 30 وظيفة"}</span>
                <span className="relative block">
                  <Search size={15} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]" />
                  <input
                    dir="auto"
                    className="emg-input ps-10 w-full max-w-full min-w-0"
                    value={roleQuery}
                    onChange={(event) => setRoleQuery(event.target.value)}
                    placeholder={isEn ? "Tax, AR, audit…" : "ضرائب، عملاء، مراجعة…"}
                    aria-label={isEn ? "Search roles" : "بحث في الوظائف"}
                  />
                </span>
              </label>
              <label className="block">
                <span className="emg-label">{isEn ? "Target role (A-F)" : "نوع الوظيفة المحاسبية (A–F)"}</span>
                <select
                  dir="auto"
                  className="emg-select w-full max-w-full min-w-0"
                  value={role?.id ?? ""}
                  onChange={(event) => setRoleId(event.target.value)}
                  size={6}
                  aria-label={isEn ? "Choose role" : "اختار الوظيفة"}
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
          </div>

          <div>
            <p className="emg-label">{isEn ? "Employment sector" : "مكان التوظيف / القطاع"}</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
              {INTERVIEW_SECTORS.map((sector) => {
                const Icon = SECTOR_ICONS[sector.id] ?? Briefcase;
                const active = sectorId === sector.id;
                return (
                  <button
                    key={sector.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSectorId(sector.id)}
                    className={cn(
                      "relative z-10 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                      active
                        ? "border-[#047857] bg-[#047857] text-white"
                        : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                    )}
                  >
                    <Icon size={14} aria-hidden="true" className={cn("shrink-0", active && "emg-pop")} />
                    <span className="min-w-0 truncate">{isEn ? sector.shortEn : sector.shortAr}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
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
                dir="auto"
                className="emg-textarea min-h-20 w-full max-w-full min-w-0"
                value={jobAd}
                onChange={(event) => setJobAd(event.target.value)}
                placeholder={isEn ? "Paste the ad and questions will re-rank toward its tasks…" : "الصق الإعلان وهنرتّب الأسئلة حوالين مهامه…"}
              />
            </label>
          </div>

          <button
            type="button"
            onClick={startRound}
            disabled={!name.trim()}
            className="relative z-10 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-sm font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <Sparkles size={16} aria-hidden="true" />
            {finished ? (isEn ? "Start a new round" : "ابدأ جولة جديدة") : isEn ? "Start the interview" : "ابدأ المقابلة"}
          </button>
          {finished ? (
            <button
              type="button"
              onClick={saveSession}
              className="emg-btn emg-btn-secondary w-full sm:w-auto"
            >
              <Check size={15} aria-hidden="true" />
              {isEn ? "Save this session locally" : "احفظ الجولة محليًا"}
            </button>
          ) : null}
        </div>
      ) : current ? (
        <div className="space-y-3 rounded-2xl border border-[var(--emg-border)] bg-white p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="num-tabular emg-badge" dir="ltr">
              {index + 1} / {session.length}
            </span>
            <span className="emg-badge emg-badge-gold">
              {role ? (isEn ? role.titleEn : role.titleAr) : ""}
            </span>
            <span className="emg-badge">{current.badgeLabel}</span>
          </div>

          {index > 0 ? (
            <p className="text-xs font-semibold text-[var(--emg-muted)]">{transition}</p>
          ) : null}

          <div className="flex items-start gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#047857] text-white" aria-hidden="true">
              <UserRound size={17} />
            </span>
            <div className="min-w-0 flex-1 rounded-2xl rounded-tr-sm border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3.5">
              <p className="text-[10px] font-bold text-[var(--emg-muted)]">
                {isEn ? "Interviewer" : "المحاوِر"}
              </p>
              <p className="mt-1 text-sm font-bold leading-relaxed text-[var(--emg-ink)]">{current.questionAr}</p>
            </div>
          </div>

          <label className="block">
            <span className="emg-label">{isEn ? "Your answer (write as you would speak it)" : "إجابتك (اكتبها زي ما هتقولها)"}</span>
            <textarea
              dir="auto"
              className="emg-textarea min-h-36 w-full max-w-full min-w-0"
              value={answerText}
              onChange={(event) => setAnswerText(event.target.value)}
              disabled={Boolean(lastAnswered && lastAnswered.question.id === current.id)}
              placeholder={isEn ? "Problem ← step you took ← result/impact…" : "مشكلة ← خطوة عملتها ← نتيجة أو أثر…"}
            />
          </label>

          {!lastAnswered || lastAnswered.question.id !== current.id ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={submitAnswer}
                disabled={answerText.trim().length < 3}
                className="relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={14} aria-hidden="true" />
                {isEn ? "Submit answer" : "إرسال الإجابة"}
              </button>
              <button
                type="button"
                onClick={revealModel}
                className="emg-btn emg-btn-secondary min-h-11"
              >
                <BookOpen size={14} aria-hidden="true" />
                {isEn ? "I don't know — show the model answer" : "مش عارف — اعرض لي الإجابة النموذجية"}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                    {isEn ? STRATEGY_META[lastAnswered.smart.strategy].titleEn : STRATEGY_META[lastAnswered.smart.strategy].titleAr}
                  </p>
                  <p dir="ltr" className="num-tabular text-xl font-bold text-[#047857]">
                    {lastAnswered.smart.score}
                    <span className="text-[10px] text-[var(--emg-muted)]"> / 100</span>
                  </p>
                </div>
                <div className="emg-progress-track mt-1 h-1.5">
                  <span className="emg-progress-fill" style={{ transform: `scaleX(${lastAnswered.smart.score / 100})` }} />
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--emg-muted)]">{lastAnswered.smart.summaryAr}</p>
                {lastAnswered.smart.covered.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {lastAnswered.smart.covered.map((item) => (
                      <span key={item} className="emg-badge emg-badge-success">
                        <Check size={9} aria-hidden="true" />
                        {item}
                      </span>
                    ))}
                  </div>
                ) : null}
                {lastAnswered.smart.missing.length > 0 ? (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {lastAnswered.smart.missing.map((item) => (
                      <span key={item} className="emg-badge emg-badge-danger">
                        {item}
                      </span>
                    ))}
                  </div>
                ) : null}
                {lastAnswered.smart.flags.map((flag) => (
                  <p key={flag} className="mt-1.5 text-[11px] font-semibold leading-relaxed text-[#B42E2A]">
                    {flag}
                  </p>
                ))}
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                {lastAnswered.axes.map((item) => (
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
                  {isEn ? `Model answer, ${firstName}` : `الإجابة النموذجية يا ${firstName}`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--emg-ink)]">{current.modelAr}</p>
                <p className="mt-1.5 text-[11px] font-semibold leading-relaxed text-[var(--emg-ink)]">
                  {isEn ? "Tip: " : "نصيحة يا "}
                  {firstName}
                  {isEn ? ": " : ": "}
                  {current.tipAr}
                </p>
              </div>

              <button
                type="button"
                onClick={nextQuestion}
                className="relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
              >
                {index >= session.length - 1 ? (isEn ? "Finish round" : "انهي الجولة") : isEn ? "Next question" : "السؤال اللي بعده ←"}
              </button>
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
