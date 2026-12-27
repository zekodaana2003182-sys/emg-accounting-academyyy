/* ==========================================================================
   ZeroSum — instant global search (local, no network).
   Indexed: 52 lessons (title + description + study-guide section titles),
   20 glossary terms, 24 roles, 18 interview questions, 12 Excel functions.
   Arabic is normalised on both sides so "إهلاك" = "اهلاك" = "الإهلاك":
   diacritics / tatweel removed, أ إ آ ٱ → ا, ة → ه, ى → ي, ؤ → و, ئ → ي.
   ========================================================================== */

import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";
import { getLessonStudyGuide } from "@/data/studyGuidesIndex";
import { GLOSSARY_TERMS } from "@/data/glossaryTerms";
import { ACCOUNTING_ROLES } from "@/data/accountingRoles";
import { INTERVIEW_QUESTIONS } from "@/data/postGradTracks";
import { EXCEL_FORMULAS } from "@/data/excelAccountingData";
import { JOB_AD_TERMS } from "@/data/jobAdTerms";
import { ACADEMY_TRACK_BY_ID, getTrackIdForLesson } from "@/data/tracks";
import { cleanPreviewText } from "@/utils/previewText";

export type SearchKind = "lesson" | "term" | "role" | "interview" | "excel" | "jobterm";

export interface SearchItem {
  kind: SearchKind;
  id: string;
  title: string;
  context: string;
  /** Fields by weight: title (3) · key words (2) · description (1). */
  titleNorm: string;
  keyNorm: string;
  descNorm: string;
}
export interface SearchGroup { kind: SearchKind; labelAr: string; items: SearchItem[] }

export const MAX_PER_KIND = 5;
const KIND_ORDER: { kind: SearchKind; labelAr: string }[] = [
  { kind: "lesson", labelAr: "الدروس" },
  { kind: "term", labelAr: "المصطلحات" },
  { kind: "role", labelAr: "الوظائف" },
  { kind: "interview", labelAr: "أسئلة الإنترفيو" },
  { kind: "excel", labelAr: "دوال Excel" },
  { kind: "jobterm", labelAr: "مصطلحات إعلانات التوظيف" },
];

/** Arabic-aware normalisation (see header). */
export function normalizeSearch(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const GUIDE_SECTION_TITLES = ["الشرح والمفاهيم الأساسية", "القواعد والمعادلات", "الجدول والخطوات", "الأخطاء الشائعة", "النقاط الأساسية وورقة المراجعة", "مصادر الدرس"];
const norm = (...parts: (string | undefined)[]) => normalizeSearch(parts.filter(Boolean).join(" "));

let cache: SearchItem[] | null = null;

function buildIndex(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const lesson of ALL_AVAILABLE_LESSONS) {
    const guide = getLessonStudyGuide(lesson.id);
    const trackId = getTrackIdForLesson(lesson.id);
    const track = trackId ? ACADEMY_TRACK_BY_ID.get(trackId)?.titleAr : undefined;
    items.push({
      kind: "lesson",
      id: lesson.id,
      title: lesson.titleAr,
      context: `درس ${lesson.order}${track ? ` · ${track}` : ""}`,
      titleNorm: norm(lesson.titleAr, lesson.titleEn),
      keyNorm: norm(lesson.skillTitleAr, ...GUIDE_SECTION_TITLES, ...(guide?.coreConcepts.map((concept) => concept.titleAr) ?? [])),
      descNorm: norm(cleanPreviewText(lesson.intro.colleague), cleanPreviewText(lesson.intro.calm_lecturer), ...lesson.objectivesAr.map(cleanPreviewText), guide?.overviewAr),
    });
  }
  for (const term of GLOSSARY_TERMS) {
    items.push({ kind: "term", id: term.id, title: term.termAr, context: `مصطلح · ${term.termEn}`, titleNorm: norm(term.termAr, term.termEn), keyNorm: norm(...term.synonymsAr), descNorm: norm(term.simpleAr, term.academicAr) });
  }
  for (const role of ACCOUNTING_ROLES) {
    items.push({ kind: "role", id: role.id, title: role.titleAr, context: `وظيفة · ${role.groupLabelAr}`, titleNorm: norm(role.titleAr, role.titleEn), keyNorm: norm(...role.alternateTitles), descNorm: norm(role.summaryAr) });
  }
  for (const question of INTERVIEW_QUESTIONS) {
    items.push({ kind: "interview", id: question.id, title: question.questionAr, context: `سؤال إنترفيو · ${question.category}`, titleNorm: norm(question.questionAr), keyNorm: norm(question.category), descNorm: norm(question.whyAskedAr, question.strongAnswerAr) });
  }
  for (const formula of EXCEL_FORMULAS) {
    items.push({ kind: "excel", id: formula.id, title: `${formula.name} — ${formula.titleAr}`, context: "دالة Excel", titleNorm: norm(formula.name, formula.titleAr), keyNorm: norm(formula.formulaSyntaxLtr), descNorm: norm(formula.whenToUseAr, formula.egExampleAr) });
  }
  for (const term of JOB_AD_TERMS) {
    items.push({ kind: "jobterm", id: term.id, title: `${term.termEn} — ${term.termAr}`, context: "مصطلح إعلانات توظيف", titleNorm: norm(term.termEn, term.termAr), keyNorm: norm(...term.keywordsAr), descNorm: norm(term.plainAr, term.actionAr) });
  }
  return items;
}

function scoreItem(item: SearchItem, tokens: string[], phrase: string): number {
  let total = 0;
  for (const token of tokens) {
    if (item.titleNorm.includes(token)) total += 3;
    else if (item.keyNorm.includes(token)) total += 2;
    else if (item.descNorm.includes(token)) total += 1;
    else return 0; // every word must appear somewhere
  }
  if (item.titleNorm.startsWith(phrase)) total += 3;
  else if (item.titleNorm.includes(phrase)) total += 2;
  return total;
}

/** Results grouped by type (max 5 per type); empty groups are dropped. */
export function searchAll(query: string): SearchGroup[] {
  const phrase = normalizeSearch(query);
  if (phrase.length < 1) return [];
  const tokens = phrase.split(" ").filter(Boolean);
  cache ??= buildIndex();
  const scored = cache
    .map((item, order) => ({ item, order, score: scoreItem(item, tokens, phrase) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.order - b.order);
  return KIND_ORDER.map(({ kind, labelAr }) => ({
    kind,
    labelAr,
    items: scored.filter((row) => row.item.kind === kind).slice(0, MAX_PER_KIND).map((row) => row.item),
  })).filter((group) => group.items.length > 0);
}
