import { ALL_AVAILABLE_LESSONS } from "@/data/curriculumIndex";
import { MILLIONAIRE_STATIC_QUESTIONS } from "@/data/millionaireBank";
import { TRAP_PROMPT_AR, TRAP_QUESTIONS } from "@/data/trapBank";
import type { ExamLevel, ExamQuestion } from "@/types/exam";
import type { IndependentQuestionType } from "@/types/lesson";
import { annotateAccountCodes } from "@/utils/accountLabels";

/** Plain exam text (same approach as previewText.ts):
 *  "[[id|الاسم]]" → "الاسم" · bare "[[some_id]]" → "some id" · stray brackets removed · spaces tidied. */
export const examPlainText = (text: string): string =>
  annotateAccountCodes(text
    .replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, "$1")
    .replace(/\[\[([^\]|]+)\]\]/g, (_match, id: string) => id.replace(/_/g, " "))
    .replace(/\[\[|\]\]/g, "")
    .replace(/[ \t\u00A0]+/g, " ")
    .trim());

/** Fixed closing line for trap questions inside the final exam (the trap title is never printed). */
export const EXAM_TRAP_PROMPT_AR = TRAP_PROMPT_AR;
const lessonsById = new Map(ALL_AVAILABLE_LESSONS.map(lesson => [lesson.id, lesson]));

function buildExamBank(): ExamQuestion[] {
  const candidates: ExamQuestion[] = [];
  for (const lesson of ALL_AVAILABLE_LESSONS) {
    for (const task of lesson.soloTasks) {
      candidates.push({
        id: `exam:${lesson.id}:${task.contextId}`,
        level: `L${lesson.level}` as ExamLevel,
        type: task.type ?? "theory",
        question: examPlainText(task.scenarioAr),
        options: task.options.map(option => examPlainText(option.labelAr)),
        correctIndex: task.options.findIndex(option => option.isCorrect),
        explanation: task.verificationLines.map(examPlainText).join("\n") || task.praise.calm_lecturer,
        skillId: lesson.skillId,
        lessonId: lesson.id,
        source: "lesson",
      });
    }
  }
  // Copy only linked, curriculum-relevant challenge questions. The original
  // banks, games, IDs, options, and explanations remain entirely untouched.
  for (const item of MILLIONAIRE_STATIC_QUESTIONS) {
    const lesson = item.lessonId ? lessonsById.get(item.lessonId) : undefined;
    if (!lesson || item.category === "excel") continue;
    const type: IndependentQuestionType = item.category === "entry" ? "entry" : item.category === "balance" && /(?:احسب|كم|رصيد|قيمة)/.test(item.questionAr) && /\d/.test(item.questionAr) ? "numeric" : "theory";
    candidates.push({ id: `exam:challenge:memory:${item.dedupKey}`, level: `L${lesson.level}` as ExamLevel, type, question: examPlainText(item.questionAr), options: item.options.map(examPlainText), correctIndex: 0, explanation: examPlainText(item.explanationAr), skillId: lesson.skillId, lessonId: lesson.id, source: "challenge" });
  }
  for (const item of TRAP_QUESTIONS) {
    const lesson = item.lessonId ? lessonsById.get(item.lessonId) : undefined;
    if (!lesson || item.category === "excel") continue;
    candidates.push({ id: `exam:challenge:trap:${item.dedupKey}`, level: `L${lesson.level}` as ExamLevel, type: item.category === "entry" ? "entry" : item.category === "term" ? "theory" : "scenario", question: `${examPlainText(item.scenarioAr)}\n${EXAM_TRAP_PROMPT_AR}`, options: item.options.map(examPlainText), correctIndex: 0, explanation: examPlainText(item.trapExplanationAr), skillId: lesson.skillId, lessonId: lesson.id, source: "challenge" });
  }
  const ids = new Set<string>();
  const stems = new Set<string>();
  return candidates.filter(question => {
    const stem = question.question.normalize("NFKC").replace(/[\s؟?،,.]+/g, " ").trim();
    const valid = question.question && question.explanation.trim() && question.options.length === 4 && new Set(question.options).size === 4 && question.correctIndex >= 0 && question.correctIndex < 4;
    if (!valid || ids.has(question.id) || stems.has(stem)) return false;
    ids.add(question.id);
    stems.add(stem);
    return true;
  });
}

export const EXAM_BANK: readonly ExamQuestion[] = buildExamBank();