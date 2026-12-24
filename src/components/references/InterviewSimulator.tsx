import { useMemo, useState } from "react";
import { Check, Mic, Search, Send, Sparkles, UserRound } from "lucide-react";
import { INTERVIEW_ROLES, INTERVIEW_ROLE_BY_ID, ROLE_GROUPS } from "@/data/interview/roles";
import { INTERVIEW_SECTORS, INTERVIEW_SECTOR_BY_ID } from "@/data/interview/sectors";
import {
  generateInterviewSession,
  type SessionQuestion,
} from "@/data/interview/sessionGenerator";
import { cn } from "@/utils/cn";
import type { AppApi } from "@/types/ui";

/* ==========================================================================
   InterviewSimulator — محاكي الإنترفيو (ZeroSum, 100% local)
   Human-style interview: welcome + intro (name/age/city/experience), then
   role + sector picks, then a calm chat with instant local evaluation.
   No time pressure anywhere — the candidate answers at their own pace.
   Sessions are saved locally in zerosum_interview_sessions_v1.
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

interface SavedSession {
  id: string;
  dateISO: string;
  roleId: string;
  sectorId: string;
  name: string;
  average: number;
  answered: number;
  total: number;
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

function saveSession(session: SavedSession): void {
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    const list: SavedSession[] = raw ? (JSON.parse(raw) as SavedSession[]) : [];
    list.unshift(session);
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(list.slice(0, 20)));
  } catch {
    // Ignore storage errors — the report remains visible in this session.
  }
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

function evaluateAnswer(question: SessionQuestion, answer: string): AxisFeedback[] {
  const normalized = normalizeText(answer);
  const words = answer.trim().split(/\s+/).filter(Boolean);

  const hits = question.requiredConcepts.filter((concept) => {
    const normalizedConcept = normalizeText(concept);
    return normalizedConcept
      .split(/\s+/)
      .some((part) => part.length >= 3 && normalized.includes(part));
  });
  const bonusHits = question.bonusKeywords.filter((concept) => {
    const normalizedConcept = normalizeText(concept);
    return normalizedConcept
      .split(/\s+/)
      .some((part) => part.length >= 3 && normalized.includes(part));
  });
  const contentRatio =
    question.requiredConcepts.length > 0
      ? hits.length / question.requiredConcepts.length
      : 1;
  const contentScore = Math.min(
    100,
    Math.round(contentRatio * 85 + Math.min(bonusHits.length, 2) * 5 + Math.min(words.length, 40) / 40 * 15),
  );
  const missing = question.requiredConcepts.filter((concept) => !hits.includes(concept));
  const contentReason =
    missing.length === 0
      ? "غطّيت كل النقاط الجوهرية المطلوبة في السؤال ده."
      : `ناقصك تتكلم عن: ${missing.slice(0, 3).join("، ")}. دي العناصر اللي المقابل بيستنى يسمعها.`;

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

const EXPERIENCE_OPTIONS = [
  { id: "student", ar: "طالب", en: "Student" },
  { id: "fresh", ar: "حديث تخرج", en: "Fresh graduate" },
  { id: "mid", ar: "خبرة 1–3 سنوات", en: "1-3 years" },
  { id: "senior", ar: "خبرة +3 سنوات", en: "3+ years" },
] as const;

function firstNameOf(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const compound = ["عبد", "ابو", "أبو", "ام", "أم", "ابا", "أبا"];
  if (parts.length > 1 && compound.includes(parts[0])) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0];
}

function greetingByTime(): string {
  const hour = new Date().getHours();
  return hour < 12 ? "صباح الخير" : "مساء الخير";
}

const TRANSITIONS = [
  "تمام يا {name}…",
  "جميل جدًا يا {name}، طيب لو قابلت الموقف ده…",
  "هايل يا {name}، قربنا نخلص…",
  "ممتاز يا {name}، السؤال اللي جاي مهم…",
  "رائع يا {name}، خلينا نكمل…",
];

type Phase = "welcome" | "setup" | "chat" | "report";

export default function InterviewSimulator({
  api,
  onWeakestKnown,
}: {
  api: AppApi;
  onWeakestKnown?: (axis: InterviewAxis | null, roleId: string | null) => void;
}) {
  const { isEn } = api;

  const [phase, setPhase] = useState<Phase>("welcome");
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [city, setCity] = useState("");
  const [experience, setExperience] = useState<string>("");

  const [roleQuery, setRoleQuery] = useState("");
  const [roleId, setRoleId] = useState<string>(INTERVIEW_ROLES[0]?.id ?? "");
  const [sectorId, setSectorId] = useState<string>("general");

  const [queue, setQueue] = useState<SessionQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answerText, setAnswerText] = useState("");
  const [feedback, setFeedback] = useState<AxisFeedback[] | null>(null);
  const [stats, setStats] = useState<SavedAttemptStats>(() => readStats());
  const [scores, setScores] = useState<number[]>([]);

  const firstName = firstNameOf(fullName) || "صديقي";
  const role = INTERVIEW_ROLE_BY_ID.get(roleId) ?? INTERVIEW_ROLES[0];
  const sector = INTERVIEW_SECTOR_BY_ID.get(sectorId) ?? INTERVIEW_SECTORS[0];

  const filteredRoles = useMemo(() => {
    const normalized = normalizeText(roleQuery).trim();
    if (!normalized) return INTERVIEW_ROLES;
    return INTERVIEW_ROLES.filter((item) =>
      normalizeText([item.titleAr, item.titleEn].join(" ")).includes(normalized),
    );
  }, [roleQuery]);

  const current = queue[index];
  const finished = phase === "report";

  const startInterview = () => {
    const session = generateInterviewSession(roleId, sectorId);
    setQueue(session);
    setIndex(0);
    setAnswerText("");
    setFeedback(null);
    setScores([]);
    setPhase("chat");
  };

  const submitAnswer = () => {
    if (!current || feedback || answerText.trim().length < 3) return;
    const result = evaluateAnswer(current, answerText);
    setFeedback(result);
    const average = Math.round(result.reduce((sum, item) => sum + item.score, 0) / result.length);
    setScores((previous) => [...previous, average]);
    const nextStats = saveAttempt(result);
    setStats(nextStats);
    onWeakestKnown?.(nextStats.weakestAxis, role?.id ?? null);
  };

  const revealModel = () => {
    if (!current || feedback) return;
    setFeedback([
      { axis: "content", score: 0, reasonAr: "اخترت تشوف الإجابة النموذجية — ركّز فيها على النقاط الجوهرية." },
      { axis: "structure", score: 0, reasonAr: "لاحظ ترتيب الإجابة النموذجية: مشكلة ← خطوة ← نتيجة." },
      { axis: "language", score: 0, reasonAr: "لاحظ الصياغة المهنية الهادية في النموذج." },
    ]);
    setScores((previous) => [...previous, 0]);
  };

  const nextQuestion = () => {
    if (index >= queue.length - 1) {
      const average =
        scores.length > 0 ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : 0;
      saveSession({
        id: `session_${Date.now()}`,
        dateISO: new Date().toISOString(),
        roleId,
        sectorId,
        name: firstName,
        average,
        answered: scores.length,
        total: queue.length,
      });
      setPhase("report");
      return;
    }
    setIndex((value) => value + 1);
    setAnswerText("");
    setFeedback(null);
  };

  const resetAll = () => {
    setPhase("welcome");
    setQueue([]);
    setIndex(0);
    setAnswerText("");
    setFeedback(null);
    setScores([]);
  };

  const transition = TRANSITIONS[Math.min(index, TRANSITIONS.length - 1)].replace("{name}", firstName);
  const averageScore =
    scores.length > 0 ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : 0;

  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-2 text-base font-bold text-[var(--emg-ink)]">
        <Mic size={17} aria-hidden="true" className="text-[var(--emg-brand)]" />
        {isEn ? "Interview simulator" : "محاكي الإنترفيو"}
      </h2>

      {phase === "welcome" ? (
        <div className="space-y-3 rounded-2xl border border-[var(--emg-border)] bg-white p-4">
          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3.5">
            <p className="text-sm font-bold leading-relaxed text-[var(--emg-ink)]">
              {greetingByTime()}، منوّرنا النهاردة! قبل ما نبدأ الكلام في المحاسبة، ممكن تشرفنا باسمك وسنك ومنين؟
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? "A calm human-style interview — no time pressure. Answer at your own pace."
                : "مقابلة بشرية هادية — من غير أي مؤقتات. جاوب براحتك تمامًا."}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="emg-label">{isEn ? "Your name (required)" : "الاسم (مطلوب)"}</span>
              <input
                className="emg-input"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder={isEn ? "e.g. Islam Mahmoud" : "مثال: إسلام محمود"}
                aria-label={isEn ? "Your name" : "اسمك"}
              />
            </label>
            <label className="block">
              <span className="emg-label">{isEn ? "Age (optional)" : "السن (اختياري)"}</span>
              <input
                dir="ltr"
                inputMode="numeric"
                className="emg-input num-tabular"
                value={age}
                onChange={(event) => setAge(event.target.value.replace(/[^\d]/g, "").slice(0, 2))}
                placeholder="24"
                aria-label={isEn ? "Your age" : "سنك"}
              />
            </label>
            <label className="block">
              <span className="emg-label">{isEn ? "City / governorate (optional)" : "المدينة / المحافظة (اختياري)"}</span>
              <input
                className="emg-input"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                placeholder={isEn ? "e.g. Cairo" : "مثال: القاهرة"}
                aria-label={isEn ? "Your city" : "مدينتك"}
              />
            </label>
            <div>
              <p className="emg-label">{isEn ? "Experience level (optional)" : "مستوى الخبرة (اختياري)"}</p>
              <div className="flex flex-wrap gap-1.5">
                {EXPERIENCE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={experience === option.id}
                    onClick={() => setExperience(experience === option.id ? "" : option.id)}
                    className={cn(
                      "min-h-9 cursor-pointer rounded-full border px-3 text-[11px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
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

          <button
            type="button"
            onClick={() => setPhase("setup")}
            disabled={fullName.trim().length < 2}
            className="relative z-10 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-sm font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <Sparkles size={16} aria-hidden="true" />
            {isEn ? "Continue" : "كمّل"}
          </button>
        </div>
      ) : null}

      {phase === "setup" ? (
        <div className="space-y-3 rounded-2xl border border-[var(--emg-border)] bg-white p-4">
          <p className="text-sm font-bold leading-relaxed text-[var(--emg-ink)]">
            {isEn
              ? `Welcome, ${firstName}! Choose your role and workplace sector.`
              : `أهلًا بيك يا ${firstName}! اختار نوع الوظيفة ومكان التوظيف.`}
          </p>

          <label className="block">
            <span className="emg-label">{isEn ? "Search roles" : "بحث سريع في الوظائف"}</span>
            <span className="relative block">
              <Search size={15} aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--emg-muted)]" />
              <input
                className="emg-input ps-10"
                value={roleQuery}
                onChange={(event) => setRoleQuery(event.target.value)}
                placeholder={isEn ? "Tax, AR, audit…" : "ضرائب، عملاء، مراجعة…"}
                aria-label={isEn ? "Search roles" : "بحث في الوظائف"}
              />
            </span>
          </label>

          <label className="block">
            <span className="emg-label">{isEn ? "Accounting role type (30 roles)" : "نوع الوظيفة المحاسبية (30 وظيفة)"}</span>
            <select
              dir="auto"
              className="emg-select w-full max-w-full min-w-0"
              value={role?.id ?? ""}
              onChange={(event) => setRoleId(event.target.value)}
              size={6}
              aria-label={isEn ? "Choose role" : "اختار الوظيفة"}
            >
              {ROLE_GROUPS.map((group) => (
                <optgroup key={group.id} label={`${group.ar} · ${group.en}`}>
                  {filteredRoles
                    .filter((item) => item.group === group.id)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.titleAr} ({item.titleEn})
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>

          <div>
            <p className="emg-label">{isEn ? "Workplace / sector (14 options)" : "مكان التوظيف / القطاع (14 خيارًا)"}</p>
            <div
              className="flex gap-1.5 overflow-x-auto pb-1"
              role="group"
              aria-label={isEn ? "Choose sector" : "اختار القطاع"}
            >
              {INTERVIEW_SECTORS.map((item) => {
                const Icon = item.icon;
                const active = sectorId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSectorId(item.id)}
                    className={cn(
                      "relative z-10 inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]",
                      active
                        ? "border-[#047857] bg-[#047857] text-white"
                        : "border-[var(--emg-border)] bg-white text-[var(--emg-ink)] hover:border-[#047857]/40",
                    )}
                  >
                    <Icon size={14} aria-hidden="true" className={cn("shrink-0", active && "emg-pop")} />
                    {isEn ? item.titleEn : item.titleAr}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={startInterview}
            className="relative z-10 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-sm font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98] sm:w-auto"
          >
            <Sparkles size={16} aria-hidden="true" />
            {isEn ? "Start the interview" : "ابدأ المقابلة"}
          </button>
        </div>
      ) : null}

      {phase === "chat" && current ? (
        <div className="space-y-3 rounded-2xl border border-[var(--emg-border)] bg-white p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="num-tabular emg-badge" dir="ltr">
              {index + 1} / {queue.length}
            </span>
            <span className="emg-badge emg-badge-gold">
              {role ? (isEn ? role.titleEn : role.titleAr) : ""}
            </span>
            <span className="emg-badge">
              {current.kind === "role"
                ? isEn
                  ? `Technical — ${sector.titleEn}`
                  : `فني — ${sector.titleAr}`
                : current.kind === "sector"
                  ? isEn
                    ? "Practical situation"
                    : "موقف عملي"
                  : current.kind === "behavioral"
                    ? isEn
                      ? "Behavioral"
                      : "سلوكي"
                    : isEn
                      ? "Your questions"
                      : "أسئلتك للمحاور"}
            </span>
          </div>

          <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--emg-brand)]">
              <UserRound size={13} aria-hidden="true" />
              {isEn ? "Interviewer" : "المحاوِر"}
            </p>
            <p className="mt-1 text-sm font-bold leading-relaxed text-[var(--emg-ink)]">
              {index === 0
                ? `أهلًا بيك يا ${firstName}! تشرفنا بيك جدًا${city.trim() ? ` وبأهل ${city.trim()}` : ""}. ممكن تكلمنا عن نفسك ومشوارك في المحاسبة لحد دلوقتي براحتك؟`
                : `${transition} ${current.questionAr}`}
            </p>
          </div>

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

          {!feedback ? (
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
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--emg-border)] bg-white px-5 text-xs font-bold text-[var(--emg-brand)] transition hover:border-[#047857]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
              >
                {isEn ? "Don't know — show model answer" : "مش عارف — وريني الإجابة النموذجية"}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {current.kind !== "candidate" ? (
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
              ) : null}

              <div className="rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3">
                <p className="text-[11px] font-bold text-[var(--emg-success)]">
                  {isEn ? `Model answer, ${firstName}` : `الإجابة النموذجية يا ${firstName}`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--emg-ink)]">{current.modelAnswer}</p>
              </div>

              <div className="rounded-xl border border-[var(--emg-border)] bg-[var(--emg-surface-alt)] p-3">
                <p className="text-[11px] font-bold text-[var(--emg-ink)]">
                  {isEn ? `Tip, ${firstName}` : `نصيحة يا ${firstName}`}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-muted)]">{current.tip}</p>
              </div>

              {current.commonMistake ? (
                <div className="rounded-xl border border-[#f3c9c7] bg-[#FFF5F5] p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#B42E2A]">
                    <Check size={13} aria-hidden="true" />
                    {isEn ? "Common mistake to avoid" : "خطأ شائع تتجنبه"}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--emg-ink)]">{current.commonMistake}</p>
                </div>
              ) : null}

              <button
                type="button"
                onClick={nextQuestion}
                className="relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
              >
                {index >= queue.length - 1 ? (isEn ? "Finish interview" : "انهي المقابلة") : isEn ? "Next question" : "السؤال اللي بعده ←"}
              </button>
            </div>
          )}
        </div>
      ) : null}

      {finished ? (
        <div className="space-y-3 rounded-2xl border border-[var(--emg-border)] bg-white p-4">
          <div className="space-y-2 rounded-xl border border-[#c7e6d5] bg-[var(--emg-success-bg)] p-3.5">
            <p className="text-sm font-bold text-[var(--emg-ink)]">
              {isEn ? `Interview complete, ${firstName}` : `خلصت المقابلة يا ${firstName}`}
            </p>
            <p className="text-xs leading-relaxed text-[var(--emg-muted)]">
              {isEn
                ? `Role: ${role?.titleEn} · Sector: ${sector.titleEn}`
                : `الوظيفة: ${role?.titleAr} · القطاع: ${sector.titleAr}`}
            </p>
            <p dir="ltr" className="num-tabular text-2xl font-bold text-[#047857]">
              {averageScore}
              <span className="text-xs text-[var(--emg-muted)]"> / 100</span>
            </p>
            <p className="text-xs leading-relaxed text-[var(--emg-ink)]">
              {averageScore >= 75
                ? `نقاط قوتك يا ${firstName} واضحة: إجابات منظمة ومضمون قوي. ركّز على التعمق في الأمثلة الرقمية.`
                : averageScore >= 50
                  ? `بداية طيبة يا ${firstName}. ركّز على النقاط الجوهرية في كل سؤال واربط إجابتك بمستند أو رقم.`
                  : `لا بأس يا ${firstName} — المقابلة الأولى للتعلم. راجع الإجابات النموذجية وحاول جولة جديدة.`}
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
          <button
            type="button"
            onClick={resetAll}
            className="relative z-10 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#047857] bg-[#047857] px-5 text-xs font-bold text-white transition hover:bg-[#065F46] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]/40 active:scale-[0.98]"
          >
            <Sparkles size={14} aria-hidden="true" />
            {isEn ? "Start a new interview" : "ابدأ مقابلة جديدة"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
