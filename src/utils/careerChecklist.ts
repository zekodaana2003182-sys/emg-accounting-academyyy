/* ==========================================================================
   EMG Accounting Academy — Shared Career Dossier Helpers
   - Persists interactive 90-day checklists in `emg_career_checklist_v1`
     safely inside try/catch (never breaks emg_academy_v1).
   - Shared target-role setter so HomeTab, ProfileTab, RolesDirectoryView,
     and CareerDossierPanel stay 100% in sync.
   - Plain-text clipboard copy with safe fallback for older/restricted views.
   ========================================================================== */

import {
  CAREER_CHECKLIST_STORAGE_KEY,
  CAREER_SALARY_DISCLAIMER_AR,
  type CareerDossier,
} from "@/data/careerDossiers";
import { ACCOUNTING_ROLES } from "@/data/accountingRoles";
import { ALL_AVAILABLE_LESSON_BY_ID } from "@/data/curriculumIndex";
import type { AppStateV1 } from "@/types/domain";
import type { LessonDefinition } from "@/types/lesson";
import type { AppApi } from "@/types/ui";

export type CareerChecklistsMap = Record<string, number[]>;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function sanitizeCareerChecklists(raw: unknown): CareerChecklistsMap {
  if (!isPlainObject(raw)) return {};
  const clean: CareerChecklistsMap = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!key.trim() || !Array.isArray(value)) continue;
    const unique = new Set<number>();
    for (const item of value) {
      if (typeof item === "number" && Number.isSafeInteger(item) && item >= 0) {
        unique.add(item);
      }
    }
    clean[key] = Array.from(unique).sort((a, b) => a - b);
  }
  return clean;
}

export function readCareerChecklists(): CareerChecklistsMap {
  try {
    const raw = window.localStorage.getItem(CAREER_CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return sanitizeCareerChecklists(parsed);
  } catch {
    return {};
  }
}

export function writeCareerChecklists(map: CareerChecklistsMap): boolean {
  try {
    window.localStorage.setItem(
      CAREER_CHECKLIST_STORAGE_KEY,
      JSON.stringify(sanitizeCareerChecklists(map)),
    );
    return true;
  } catch {
    return false;
  }
}

export function getDossierCheckedIndices(
  map: CareerChecklistsMap,
  dossierId: string,
): number[] {
  return map[dossierId] ?? [];
}

export function toggleDossierChecklistIndex(
  dossierId: string,
  index: number,
): CareerChecklistsMap {
  const current = readCareerChecklists();
  const prev = current[dossierId] ?? [];
  const exists = prev.includes(index);
  const nextList = exists
    ? prev.filter((item) => item !== index)
    : [...prev, index].sort((a, b) => a - b);
  const nextMap: CareerChecklistsMap = {
    ...current,
    [dossierId]: nextList,
  };
  writeCareerChecklists(nextMap);
  return nextMap;
}

export interface CareerPlanProgress {
  lessons: LessonDefinition[];
  completedIds: Set<string>;
  doneCount: number;
  totalCount: number;
  nextLesson: LessonDefinition | null;
}

export function getCareerPlanProgress(
  dossier: CareerDossier,
  state: AppStateV1,
): CareerPlanProgress {
  const lessons = dossier.requiredLessonIds
    .map((id) => ALL_AVAILABLE_LESSON_BY_ID.get(id))
    .filter((lesson): lesson is LessonDefinition => Boolean(lesson));

  const completedSet = new Set(state.completedLessonIds ?? []);
  const doneIds = new Set<string>();

  for (const lesson of lessons) {
    const done =
      completedSet.has(lesson.id) ||
      state.skillProgress[lesson.skillId]?.status === "demonstrated_competence";
    if (done) doneIds.add(lesson.id);
  }

  const nextLesson = lessons.find((lesson) => !doneIds.has(lesson.id)) ?? null;

  return {
    lessons,
    completedIds: doneIds,
    doneCount: doneIds.size,
    totalCount: lessons.length,
    nextLesson,
  };
}

export function setTargetCareerRole(
  api: AppApi,
  roleId: string | null,
  customLabelAr?: string,
  customLabelEn?: string,
): void {
  const { state, isEn, patchState, addAudit, showToast } = api;
  if (state.targetRoleId === roleId) return;

  const role = roleId
    ? ACCOUNTING_ROLES.find((item) => item.id === roleId) ?? null
    : null;
  const labelAr = customLabelAr ?? role?.titleAr ?? "غير محدد";
  const labelEn = customLabelEn ?? role?.titleEn ?? "Not set";

  patchState({ targetRoleId: roleId });
  addAudit({
    actionType: "target_role_selected",
    summaryAr: roleId
      ? `تم تحديد المسار الوظيفي المستهدف: ${labelAr} (${labelEn})`
      : "تم إلغاء تحديد الوظيفة المستهدفة",
    beforeValue: state.targetRoleId ?? "غير محدد",
    afterValue: role ? `${role.id} · ${role.code}` : roleId ?? "غير محدد",
  });
  showToast(
    roleId
      ? isEn
        ? `Target role saved: ${labelEn}`
        : `تم اعتماد المسار الوظيفي: ${labelAr}`
      : isEn
        ? "Target role cleared"
        : "تم إلغاء تحديد الوظيفة المستهدفة",
    "success",
  );
}

export async function copyPlainText(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function"
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy textarea fallback.
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    const ok = document.execCommand("copy");
    textarea.remove();
    return ok;
  } catch {
    return false;
  }
}

export function buildCareerPlanCopyText(
  titleAr: string,
  dossier: CareerDossier,
  lessons: LessonDefinition[],
  checkedIndices: number[],
): string {
  const checkedSet = new Set(checkedIndices);
  const lessonsBlock = lessons
    .map((lesson, idx) => `${idx + 1}. الدرس ${lesson.order}: ${lesson.titleAr}`)
    .join("\n");
  const excelBlock = dossier.excelSkills
    .map((item) => `- ${item.formula}: ${item.whyAr}`)
    .join("\n");
  const checklistBlock = dossier.first90DaysChecklistAr
    .map((step, idx) => `[${checkedSet.has(idx) ? "x" : " "}] ${step}`)
    .join("\n");
  const ladderBlock = dossier.careerLadder
    .map((step, idx) => `${idx + 1}) ${step.titleAr} — ${step.skillToAdvanceAr}`)
    .join("\n");

  return [
    `خطة المسار الوظيفي: ${titleAr}`,
    "أكاديمية EMG المحاسبية",
    "",
    "ملخص الدور:",
    dossier.summaryAr,
    "",
    "أهم معادلات Excel:",
    excelBlock,
    "",
    "خطة مذاكرة الدروس داخل الأكاديمية:",
    lessonsBlock,
    "",
    "خطة أول 90 يوم:",
    checklistBlock,
    "",
    "السلّم الوظيفي:",
    ladderBlock,
    "",
    `تنبيه: ${CAREER_SALARY_DISCLAIMER_AR}`,
  ].join("\n");
}
