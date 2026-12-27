/* ==========================================================================
   ZeroSum — text for the locked-lesson preview card (DISPLAY LAYER ONLY).
   Lesson data files are never edited: glossary markers like
   [[accounting_equation|المعادلة المحاسبية]] stay in the lessons (they will be
   turned into popovers later) and are only flattened to their readable label here.
   ========================================================================== */

import type { LessonDefinition } from "@/types/lesson";
import type { LessonStudyGuide } from "@/types/studyGuide";
import type { ExplanationTone } from "@/types/domain";

const LABELLED_MARKER = /\[\[[^\]|]+\|([^\]]+)\]\]/g;
const BARE_MARKER = /\[\[([^\]|]+)\]\]/g;

/** "[[id|الاسم]]" → "الاسم", and tidy glued punctuation (".،" → "،", "،." → ".", "،،" → "،", doubled dots). */
export function cleanPreviewText(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(LABELLED_MARKER, "$1")
    .replace(BARE_MARKER, (_match, id: string) => id.replace(/_/g, " "))
    .replace(/\[\[|\]\]/g, "")
    .replace(/[ \t\u00A0]+/g, " ")
    .replace(/\.\s*،/g, "،")
    .replace(/،\s*\./g, ".")
    .replace(/،(\s*،)+/g, "،")
    .replace(/(^|[^.])\.\.(?!\.)/g, "$1.")
    .replace(/\s+([،.؛؟!])/g, "$1")
    .trim();
}

function splitSentences(text: string): string[] {
  const out: string[] = [];
  let start = 0;
  const end = /[.؟!]+(?=\s|$)/g;
  let match: RegExpExecArray | null;
  while ((match = end.exec(text))) {
    out.push(text.slice(start, match.index + match[0].length).trim());
    start = match.index + match[0].length;
  }
  const tail = text.slice(start).trim();
  if (tail) out.push(tail);
  return out.filter(Boolean);
}

/** Cut at a word boundary with an ellipsis when the text is longer than `max`. */
export function shorten(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), Math.floor(max / 2))).trim()}…`;
}

/** Whole sentences until the text is long enough (≥ minChars) without passing maxChars. */
function takeSentences(text: string, { minChars = 100, maxChars = 260, maxSentences = 3 } = {}): string {
  const sentences = splitSentences(cleanPreviewText(text));
  let result = "";
  let used = 0;
  for (const sentence of sentences) {
    const next = result ? `${result} ${sentence}` : sentence;
    if (result && next.length > maxChars) break;
    result = next;
    used += 1;
    if (result.length >= minChars || used >= maxSentences) break;
  }
  return shorten(result, maxChars);
}

const normToken = (word: string): string =>
  word
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/^(وال|بال|لل|ال|و)(?=.{3,})/, "");

const tokensOf = (text: string): Set<string> =>
  new Set(
    cleanPreviewText(text)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .map(normToken)
      .filter((word) => word.length > 2),
  );

/** Share of the smaller text's words that also appear in the other (1 = one text is inside the other). */
export function overlapRatio(a: string, b: string): number {
  const A = tokensOf(a);
  const B = tokensOf(b);
  if (!A.size || !B.size) return 0;
  let common = 0;
  for (const token of A) if (B.has(token)) common += 1;
  return common / Math.min(A.size, B.size);
}

export interface PreviewPracticalLine { label: string; text: string }
export interface LessonPreviewContent {
  /** "ملخص سريع" — an introduction that is NOT the objectives list. */
  summary: string;
  /** "هتتعلّم إيه في الدرس؟" — the lesson's real objectives, cleaned. */
  objectives: string[];
  /** "هتستفاد إيه عمليًا؟" — two short lines from the lesson's own desk-bridge data. */
  practical: PreviewPracticalLine[];
}

/** Share of the letters that are Arabic (1 = pure Arabic, 0 = pure Latin). */
const arabicShare = (text: string): number => {
  const arabic = (text.match(/[\u0600-\u06FF]/g) ?? []).length;
  const latin = (text.match(/[A-Za-z]/g) ?? []).length;
  return arabic + latin === 0 ? 0 : arabic / (arabic + latin);
};
const SIMILAR = 0.6; // above this the text shares too many words with an objective…
const COPY = 0.85; //   …and above this it is practically a copy of one.
const SKILL_PREFIX = "الدرس ده بيركّز على مهارة";

export function buildLessonPreviewContent(
  lesson: LessonDefinition,
  guide: LessonStudyGuide | undefined,
  tone: ExplanationTone,
): LessonPreviewContent {
  const objectives = (lesson.objectivesAr ?? []).map((item) => cleanPreviewText(item)).filter(Boolean);
  const nearObjectives = (text: string): number => Math.max(0, ...objectives.map((item) => overlapRatio(text, item)));

  // ---- summary: intro first (Arabic version of the learner's tone), then the lesson's own opening lines
  // The learner's tone first — but the card is Arabic, so an intro that is mostly English
  // (the "direct_pro" tone often is) falls back to the Arabic versions.
  const introSource = [lesson.intro?.[tone], lesson.intro?.colleague, lesson.intro?.calm_lecturer].find(
    (text): text is string => Boolean(text) && arabicShare(text as string) >= 0.5,
  ) ?? "";
  const candidates: string[] = [];
  const intro = takeSentences(introSource);
  if (intro) candidates.push(intro);
  if (guide?.overviewAr) {
    const two = takeSentences(guide.overviewAr);
    const one = takeSentences(guide.overviewAr, { minChars: 1, maxSentences: 1 });
    if (two) candidates.push(two);
    if (one && one !== two) candidates.push(one);
  }
  const skill = cleanPreviewText(lesson.skillTitleAr);
  const skillSentence = skill ? `${SKILL_PREFIX} «${skill}» وبيربطها بشغل المحاسب اليومي.` : "";
  const real = candidates.filter((text) => text.length >= 25);
  // 1) the first real text that is clearly different from the objectives;
  // 2) else the least-similar real text, as long as it is not a copy of an objective;
  // 3) else the generic skill sentence.
  const summary =
    real.find((text) => nearObjectives(text) < SIMILAR) ??
    [...real].sort((x, y) => nearObjectives(x) - nearObjectives(y)).find((text) => nearObjectives(text) < COPY) ??
    (skillSentence || real[0] || cleanPreviewText(lesson.titleAr));

  // ---- practical: the lesson's own "studied ↔ in the office" bridge (no invented numbers)
  const office = shorten(cleanPreviewText(lesson.deskBridge?.inOfficeAr), 200);
  const mistake = shorten(cleanPreviewText(lesson.deskBridge?.mistakeToAvoidAr), 170);
  const documents = shorten(cleanPreviewText(lesson.deskBridge?.documentHintAr), 170);
  const practical: PreviewPracticalLine[] = [];
  if (office) practical.push({ label: "في المكتب فعليًا", text: office });
  else if (objectives[0]) practical.push({ label: "هتطبّقه فعليًا", text: `هتقدر تطبّق «${skill || cleanPreviewText(lesson.titleAr)}» في شغلك: ${objectives[0]}` });
  if (mistake) practical.push({ label: "غلطة هتتجنّبها", text: mistake });
  else if (documents) practical.push({ label: "المستندات اللي هتشتغل عليها", text: documents });
  if (practical.length < 2 && documents && !practical.some((line) => line.text === documents)) {
    practical.push({ label: "المستندات اللي هتشتغل عليها", text: documents });
  }
  const distinct = practical.filter((line) => overlapRatio(line.text, summary) < 0.8);

  return { summary, objectives, practical: (distinct.length ? distinct : practical).slice(0, 2) };
}
