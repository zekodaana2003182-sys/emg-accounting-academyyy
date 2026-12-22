/* ==========================================================================
   EMG Accounting Academy — Unified 18-Lesson Curriculum Index (Phase 6C)
   - Preserves EXACT IDs & skillIds of lessons 1..12 so existing
     emg_academy_v1 progress is never lost.
   - Maps all 18 active lessons across Levels 0–3 with prerequisite graph.
   ========================================================================== */

import { STARTER_LESSONS } from "./starterLessons";
import { LESSONS_LEVEL_0_AND_1_EXTRA } from "./lessonsLevel0And1";
import { LESSONS_LEVEL_2_PART_A } from "./lessonsLevel2PartA";
import { LESSONS_LEVEL_2_AND_3_FINAL } from "./lessonsLevel2And3Final";
import type { SkillProgress } from "../types/domain";
import type { LessonDefinition } from "../types/lesson";

export type CurriculumLevelId = 0 | 1 | 2 | 3;
export type CurriculumBatch = "6A" | "6B" | "6C";

export interface CurriculumLevelMeta {
  level: CurriculumLevelId;
  titleAr: string;
  titleEn: string;
  goalAr: string;
  goalEn: string;
  iconLabel: string;
}

export interface CurriculumBlueprintItem {
  order: number;
  id: string;
  level: CurriculumLevelId;
  titleAr: string;
  titleEn: string;
  estimatedMinutes: number;
  prerequisiteIds: string[];
  batch: CurriculumBatch;
}

export const CURRICULUM_LEVELS: CurriculumLevelMeta[] = [
  {
    level: 0,
    titleAr: "التهيئة وكسر رهبة الأرقام",
    titleEn: "Foundations from Zero",
    goalAr: "هتفهم الفرق بين الربح والكاش وتضبط أساسيات رياضيات الفواتير قبل القيود.",
    goalEn: "Separate profit from cash and master everyday invoice math before journal entries.",
    iconLabel: "L0",
  },
  {
    level: 1,
    titleAr: "التأسيس المحاسبي",
    titleEn: "Core Accounting Foundations",
    goalAr: "تأسيس المعادلة المحاسبية ومنطق المدين والدائن وتسجيل أول قيودك اليومية.",
    goalEn: "Master the equation, Dr/Cr, Chart of Accounts, and your first journal entries.",
    iconLabel: "L1",
  },
  {
    level: 2,
    titleAr: "الدورة اليومية والعمليات",
    titleEn: "Daily Accounting Cycle",
    goalAr: "تسجيل القيود اليومية وترحيل الأستاذ وتسوية البنك والشيكات والمخزون والإهلاك.",
    goalEn: "Record journals, post ledgers, reconcile banks and cheques, inventory, and depreciation.",
    iconLabel: "L2",
  },
  {
    level: 3,
    titleAr: "الإقفال والقوائم المالية",
    titleEn: "Closing & Financial Reporting",
    goalAr: "إقفال الفترة المحاسبية وإعداد القوائم المالية المتوازنة وقراءة المؤشرات.",
    goalEn: "Close the period cleanly and produce balanced financial statements and ratios.",
    iconLabel: "L3",
  },
];

export const CURRICULUM_BLUEPRINT: CurriculumBlueprintItem[] = [
  /* ------------------------- Level 0 (Orders 1–2) ------------------------- */
  {
    order: 1,
    id: "lesson_0_profit_cash",
    level: 0,
    titleAr: "مشروعك الصغير: إيه الفرق بين الربح والكاش؟",
    titleEn: "Your Small Business: Profit vs. Cash Flow",
    estimatedMinutes: 8,
    prerequisiteIds: [],
    batch: "6A",
  },
  {
    order: 2,
    id: "lesson_0_daily_math",
    level: 0,
    titleAr: "رياضيات المحاسبة اليومية (النسب والخصم والضريبة التدريبية)",
    titleEn: "Everyday Accounting Math (Discounts & Training VAT)",
    estimatedMinutes: 9,
    prerequisiteIds: ["lesson_0_profit_cash"],
    batch: "6A",
  },

  /* ------------------------- Level 1 (Orders 3–6) ------------------------- */
  {
    order: 3,
    id: "lesson_1_equation",
    level: 1,
    titleAr: "المعادلة المحاسبية وتوازن الشركة",
    titleEn: "The Accounting Equation & Company Balance",
    estimatedMinutes: 10,
    prerequisiteIds: ["lesson_0_profit_cash"],
    batch: "6A",
  },
  {
    order: 4,
    id: "lesson_1_debit_credit",
    level: 1,
    titleAr: "الحسابات الخمسة، المدين والدائن، والحسابات العكسية",
    titleEn: "The Five Categories, Debit, Credit & Contra Accounts",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_1_equation"],
    batch: "6A",
  },
  {
    order: 5,
    id: "lesson_1_coa_documents",
    level: 1,
    titleAr: "دليل الحسابات والمستندات والدورة المستندية (3-Way Match)",
    titleEn: "Chart of Accounts & Source Documents (3-Way Match)",
    estimatedMinutes: 11,
    prerequisiteIds: ["lesson_1_debit_credit"],
    batch: "6A",
  },
  {
    order: 6,
    id: "lesson_1_principles",
    level: 1,
    titleAr: "المبادئ والفروض المحاسبية الأساسية",
    titleEn: "Core Accounting Principles & Assumptions",
    estimatedMinutes: 10,
    prerequisiteIds: ["lesson_1_equation"],
    batch: "6A",
  },

  /* ------------------------- Level 2 (Orders 7–15) ------------------------ */
  {
    order: 7,
    id: "lesson_2_journal_entries",
    level: 2,
    titleAr: "القيود اليومية البسيطة والمركبة وعكس القيود",
    titleEn: "Simple, Compound & Reversing Journal Entries",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_1_debit_credit"],
    batch: "6B",
  },
  {
    order: 8,
    id: "lesson_2_ledgers_tb",
    level: 2,
    titleAr: "الأستاذ العام والمساعد وميزان المراجعة",
    titleEn: "General & Subsidiary Ledgers and Trial Balance",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_2_journal_entries"],
    batch: "6B",
  },
  {
    order: 9,
    id: "lesson_2_cash_petty",
    level: 2,
    titleAr: "الخزينة والعُهد النقدية وجرد الصندوق",
    titleEn: "Cash Vault, Petty Cash & Cash Count",
    estimatedMinutes: 10,
    prerequisiteIds: ["lesson_2_journal_entries"],
    batch: "6B",
  },
  {
    order: 10,
    id: "lesson_2_bank_rec",
    level: 2,
    titleAr: "مذكرة تسوية البنك",
    titleEn: "Bank Reconciliation Statement",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_2_cash_petty"],
    batch: "6B",
  },
  {
    order: 11,
    id: "lesson_2_checks",
    level: 2,
    titleAr: "الشيكات وأوراق القبض والدفع والشيك المرتد",
    titleEn: "Cheques, Notes Receivable/Payable & Returned Cheques",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_2_bank_rec"],
    batch: "6B",
  },
  {
    order: 12,
    id: "lesson_2_ar_ap",
    level: 2,
    titleAr: "العملاء والموردين والمرتجعات والخصومات",
    titleEn: "AR/AP, Returns & Discounts",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_1_coa_documents", "lesson_2_journal_entries"],
    batch: "6B",
  },
  {
    order: 13,
    id: "lesson_2_inventory",
    level: 2,
    titleAr: "الجرد المستمر والدوري وتكلفة البضاعة المباعة",
    titleEn: "Perpetual vs. Periodic Inventory & COGS",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_2_ar_ap"],
    batch: "6C",
  },
  {
    order: 14,
    id: "lesson_2_adjustments",
    level: 2,
    titleAr: "التسويات الجردية (المستحق والمقدم)",
    titleEn: "Adjusting Entries (Accrued & Prepaid)",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_1_principles", "lesson_2_ledgers_tb"],
    batch: "6C",
  },
  {
    order: 15,
    id: "lesson_2_depreciation",
    level: 2,
    titleAr: "الإهلاك الشهري والمخصصات واستبعاد الأصول",
    titleEn: "Monthly Depreciation, Provisions & Asset Disposal",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_2_adjustments"],
    batch: "6C",
  },

  /* ------------------------- Level 3 (Orders 16–18) ----------------------- */
  {
    order: 16,
    id: "lesson_3_closing",
    level: 3,
    titleAr: "قيود الإقفال وقفل الفترة المالية",
    titleEn: "Closing Entries & Period Close",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_2_adjustments", "lesson_2_depreciation"],
    batch: "6C",
  },
  {
    order: 17,
    id: "lesson_3_statements",
    level: 3,
    titleAr: "إعداد وقراءة القوائم المالية الأساسية",
    titleEn: "Preparing & Reading Core Financial Statements",
    estimatedMinutes: 14,
    prerequisiteIds: ["lesson_3_closing"],
    batch: "6C",
  },
  {
    order: 18,
    id: "lesson_3_cashflow_ratios",
    level: 3,
    titleAr: "قائمة التدفقات النقدية والنسب المالية",
    titleEn: "Cash Flow Statement & Financial Ratios",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_3_statements"],
    batch: "6C",
  },
];

export const CURRICULUM_BLUEPRINT_BY_ID = new Map<string, CurriculumBlueprintItem>(
  CURRICULUM_BLUEPRINT.map((item) => [item.id, item]),
);

const RAW_AVAILABLE_MAP = new Map<string, LessonDefinition>();
for (const lesson of STARTER_LESSONS) RAW_AVAILABLE_MAP.set(lesson.id, lesson);
for (const lesson of LESSONS_LEVEL_0_AND_1_EXTRA) {
  RAW_AVAILABLE_MAP.set(lesson.id, lesson);
}
for (const lesson of LESSONS_LEVEL_2_PART_A) {
  RAW_AVAILABLE_MAP.set(lesson.id, lesson);
}
for (const lesson of LESSONS_LEVEL_2_AND_3_FINAL) {
  RAW_AVAILABLE_MAP.set(lesson.id, lesson);
}

/**
 * All currently active lessons ordered 1..18 per CURRICULUM_BLUEPRINT.
 * Shallow-cloned with blueprint `order` so earlier lesson files stay untouched
 * while IDs and skillIds remain 100% identical to persisted emg_academy_v1 state.
 */
export const ALL_AVAILABLE_LESSONS: LessonDefinition[] = CURRICULUM_BLUEPRINT
  .filter((item) => RAW_AVAILABLE_MAP.has(item.id))
  .map((item) => {
    const base = RAW_AVAILABLE_MAP.get(item.id)!;
    return {
      ...base,
      order: item.order,
    };
  })
  .sort((a, b) => a.order - b.order);

export const ALL_AVAILABLE_LESSON_BY_ID = new Map<string, LessonDefinition>(
  ALL_AVAILABLE_LESSONS.map((lesson) => [lesson.id, lesson]),
);

/**
 * Returns blueprint items for prerequisites of `lessonId` that are NOT yet
 * completed or demonstrated as competent in the learner's progress map.
 */
export function getUnmetPrerequisites(
  lessonId: string,
  skillProgressMap: Record<string, SkillProgress>,
  completedLessonIds: string[] = [],
): CurriculumBlueprintItem[] {
  const blueprint = CURRICULUM_BLUEPRINT_BY_ID.get(lessonId);
  if (!blueprint || blueprint.prerequisiteIds.length === 0) return [];

  const completedSet = new Set(completedLessonIds);
  const unmet: CurriculumBlueprintItem[] = [];

  for (const prereqId of blueprint.prerequisiteIds) {
    const prereqBlueprint = CURRICULUM_BLUEPRINT_BY_ID.get(prereqId);
    if (!prereqBlueprint) continue;
    const prereqLesson = ALL_AVAILABLE_LESSON_BY_ID.get(prereqId);
    const mastered = prereqLesson
      ? skillProgressMap[prereqLesson.skillId]?.status ===
        "demonstrated_competence"
      : false;
    const completed = completedSet.has(prereqId);

    if (!mastered && !completed) {
      unmet.push(prereqBlueprint);
    }
  }

  return unmet;
}
