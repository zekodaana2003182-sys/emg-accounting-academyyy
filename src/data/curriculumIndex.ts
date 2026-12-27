/* ==========================================================================
   ZeroSum — Unified 18-Lesson Curriculum Index (Phase 6C)
   - Preserves EXACT IDs & skillIds of lessons 1..12 so existing
     emg_academy_v1 progress is never lost.
   - Maps all 18 active lessons across Levels 0–3 with prerequisite graph.
   ========================================================================== */

import { STARTER_LESSONS } from "./starterLessons";
import { LESSONS_LEVEL_0_AND_1_EXTRA } from "./lessonsLevel0And1";
import { LESSONS_LEVEL_2_PART_A } from "./lessonsLevel2PartA";
import { LESSONS_LEVEL_2_AND_3_FINAL } from "./lessonsLevel2And3Final";
import { LESSON_PROVISIONS } from "./lessonProvisions";
import { LESSONS_SUPPLEMENTARY } from "./lessonsSupplementary";
import { LESSONS_ADVANCED_STANDARDS } from "./lessonsAdvancedStandards";
import { LESSONS_COST_FOUNDATIONS } from "./lessonsCostFoundations";
import { LESSONS_COST_OPERATIONS } from "./lessonsCostOperations";
import { LESSONS_MANAGERIAL_DECISIONS } from "./lessonsManagerialDecisions";
import { LESSONS_MANAGERIAL_PLANNING } from "./lessonsManagerialPlanning";
import { LESSONS_TAX_PART_A } from "./lessonsTaxPartA";
import { LESSONS_TAX_PART_B } from "./lessonsTaxPartB";
import { LESSONS_PARTNERSHIP_A } from "./lessonsPartnershipA";
import { LESSONS_PARTNERSHIP_B } from "./lessonsPartnershipB";
import type { SkillProgress } from "../types/domain";
import type { LessonDefinition } from "../types/lesson";
import { withLessonPractice } from "./lessonPracticeAdditions";

export type CurriculumLevelId = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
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
    titleAr: "الدورة اليومية والنقدية والعملاء",
    titleEn: "Daily Cycle, Cash & Customers",
    goalAr: "العمليات التمويلية والقيود والأستاذ وتصحيح الأخطاء والخزينة والعملاء وتسوية البنك.",
    goalEn: "Financing operations, journals, ledgers, error correction, cash, customers, and bank reconciliation.",
    iconLabel: "L2",
  },
  {
    level: 3,
    titleAr: "التسويات والمخزون والأصول والإقفال",
    titleEn: "Adjustments, Inventory, Assets & Closing",
    goalAr: "الشيكات والمخزون والتسويات والإهلاك والمخصصات وقيود الإقفال والمتاجرة.",
    goalEn: "Cheques, inventory, adjustments, depreciation, provisions, closing, and trading.",
    iconLabel: "L3",
  },
  {
    level: 4,
    titleAr: "القوائم المالية والمعايير (IAS / IFRS)",
    titleEn: "Financial Statements & Standards (IAS / IFRS)",
    goalAr: "إعداد وقراءة القوائم والتدفقات النقدية ومعايير الإيراد والإيجار والعرض والتحليل.",
    goalEn: "Prepare and read statements and cash flows, plus revenue, leases, presentation, and analysis standards.",
    iconLabel: "L4",
  },
  {
    level: 5,
    titleAr: "محاسبة التكاليف",
    titleEn: "Cost Accounting",
    goalAr: "ماهية التكاليف وتبويب عناصرها وتدفق الإنتاج والمواد والعمل والتكاليف غير المباشرة.",
    goalEn: "Costing foundations, classification, production flow, materials, labor, and overhead.",
    iconLabel: "L5",
  },
  {
    level: 6,
    titleAr: "المحاسبة الإدارية واتخاذ القرار",
    titleEn: "Managerial Accounting & Decisions",
    goalAr: "مدخل الإدارية وجودة المعلومات والتعادل المتقدم والقرارات والتسعير وتخطيط المخزون.",
    goalEn: "Managerial introduction, information quality, advanced CVP, decisions, pricing, and inventory planning.",
    iconLabel: "L6",
  },
  {
    level: 7,
    titleAr: "الضرائب والرواتب والالتزامات المصرية",
    titleEn: "Egyptian Taxes, Payroll & Obligations",
    goalAr: "ضريبة القيمة المضافة والتسجيل والامتثال والإقرار والاستيراد وضريبة الدخل والخصم.",
    goalEn: "VAT, registration and compliance, returns, imports, income tax, and withholding.",
    iconLabel: "L7",
  },
  {
    level: 8,
    titleAr: "محاسبة الشركات والموضوعات المتقدمة",
    titleEn: "Corporate Accounting & Advanced Topics",
    goalAr: "شركات الأشخاص كاملة: التكوين والجاري والتوزيع والإقفال والتعديل والانضمام والتصفية.",
    goalEn: "Partnerships in full: formation, currents, distributions, closing, adjustments, admission, and liquidation.",
    iconLabel: "L8",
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
    order: 8,
    id: "lesson_2_journal_entries",
    level: 2,
    titleAr: "القيود اليومية البسيطة والمركبة وعكس القيود",
    titleEn: "Simple, Compound & Reversing Journal Entries",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_1_debit_credit"],
    batch: "6B",
  },
  {
    order: 9,
    id: "lesson_2_ledgers_tb",
    level: 2,
    titleAr: "الأستاذ العام والمساعد وميزان المراجعة",
    titleEn: "General & Subsidiary Ledgers and Trial Balance",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_2_journal_entries"],
    batch: "6B",
  },
  {
    order: 11,
    id: "lesson_2_cash_petty",
    level: 2,
    titleAr: "الخزينة والعُهد النقدية وجرد الصندوق",
    titleEn: "Cash Vault, Petty Cash & Cash Count",
    estimatedMinutes: 10,
    prerequisiteIds: ["lesson_2_journal_entries"],
    batch: "6B",
  },
  {
    order: 13,
    id: "lesson_2_bank_rec",
    level: 2,
    titleAr: "مذكرة تسوية البنك",
    titleEn: "Bank Reconciliation Statement",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_2_cash_petty"],
    batch: "6B",
  },
  {
    order: 14,
    id: "lesson_2_checks",
    level: 3,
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
    order: 15,
    id: "lesson_2_inventory",
    level: 3,
    titleAr: "الجرد المستمر والدوري وتكلفة البضاعة المباعة",
    titleEn: "Perpetual vs. Periodic Inventory & COGS",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_2_ar_ap"],
    batch: "6C",
  },
  {
    order: 16,
    id: "lesson_2_adjustments",
    level: 3,
    titleAr: "التسويات الجردية (المستحق والمقدم)",
    titleEn: "Adjusting Entries (Accrued & Prepaid)",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_1_principles", "lesson_2_ledgers_tb"],
    batch: "6C",
  },
  {
    order: 17,
    id: "lesson_2_depreciation",
    level: 3,
    titleAr: "الإهلاك الشهري والمخصصات واستبعاد الأصول",
    titleEn: "Monthly Depreciation, Provisions & Asset Disposal",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_2_adjustments"],
    batch: "6C",
  },

  {
    order: 18,
    id: "lesson_2_provisions",
    level: 3,
    titleAr: "المخصصات والديون المشكوك فيها ومخصص الديون المعدومة",
    titleEn: "Provisions, Doubtful Debts & Allowance for Doubtful Accounts",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_2_adjustments", "lesson_2_ar_ap"],
    batch: "6C",
  },

  /* ------------------------- Level 3 (Orders 17-19) ----------------------- */
  {
    order: 19,
    id: "lesson_3_closing",
    level: 3,
    titleAr: "قيود الإقفال وقفل الفترة المالية",
    titleEn: "Closing Entries & Period Close",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_2_adjustments", "lesson_2_depreciation", "lesson_2_provisions"],
    batch: "6C",
  },
  {
    order: 21,
    id: "lesson_3_statements",
    level: 4,
    titleAr: "إعداد وقراءة القوائم المالية الأساسية",
    titleEn: "Preparing & Reading Core Financial Statements",
    estimatedMinutes: 14,
    prerequisiteIds: ["lesson_3_closing"],
    batch: "6C",
  },
  {
    order: 22,
    id: "lesson_3_cashflow_ratios",
    level: 4,
    titleAr: "قائمة التدفقات النقدية والنسب المالية",
    titleEn: "Cash Flow Statement & Financial Ratios",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_3_statements"],
    batch: "6C",
  },
  {
    order: 7,
    id: "lesson_2_financing_ops",
    level: 2,
    titleAr: "العمليات التمويلية: رأس المال والمسحوبات والقروض",
    titleEn: "Financing Operations: Capital, Drawings & Loans",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_1_equation"],
    batch: "6C",
  },
  {
    order: 10,
    id: "lesson_2_errors_correction",
    level: 2,
    titleAr: "الأخطاء المحاسبية وتصحيحها: منهج المقارنة وعدم المسح",
    titleEn: "Accounting Errors & Correction: Compare, Reverse, Document",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_2_ledgers_tb"],
    batch: "6C",
  },
  {
    order: 20,
    id: "lesson_2_trading_cogs",
    level: 3,
    titleAr: "القوائم في المنشآت التجارية: من المشتريات إلى تكلفة البضاعة المباعة",
    titleEn: "Trading Company Statements: From Purchases to COGS",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_2_inventory"],
    batch: "6C",
  },
  {
    order: 23,
    id: "lesson_3_ifrs15_revenue",
    level: 4,
    titleAr: "الاعتراف بالإيراد (IFRS 15): متى يتحقق فعلًا؟",
    titleEn: "Revenue Recognition (IFRS 15): When Is It Really Earned?",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_3_statements"],
    batch: "6C",
  },
  {
    order: 24,
    id: "lesson_3_ifrs16_leases",
    level: 4,
    titleAr: "عقود الإيجار (IFRS 16): حق الاستخدام والتزام الإيجار",
    titleEn: "Leases (IFRS 16): Right-of-Use Asset & Lease Liability",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_3_statements"],
    batch: "6C",
  },
  {
    order: 25,
    id: "lesson_3_fx_differences",
    level: 4,
    titleAr: "فروق أسعار الصرف: من فاتورة الاستيراد حتى التسوية",
    titleEn: "FX Differences: From Import Invoice to Settlement",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_3_statements"],
    batch: "6C",
  },
  {
    order: 26,
    id: "lesson_3_ias1_presentation",
    level: 4,
    titleAr: "العرض المالي (IAS 1): الأرقام الصح محتاجة عرض صح",
    titleEn: "Presentation (IAS 1): Right Numbers Need Right Display",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_3_statements"],
    batch: "6C",
  },
  {
    order: 27,
    id: "lesson_3_deferred_tax",
    level: 4,
    titleAr: "الضريبة المؤجلة: ليه ضريبة القوائم غير ضريبة الإقرار؟",
    titleEn: "Deferred Tax: Why Statement Tax Differs from the Return",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_3_statements", "lesson_2_depreciation"],
    batch: "6C",
  },
  {
    order: 28,
    id: "lesson_3_ias7_analysis",
    level: 4,
    titleAr: "تقوية IAS 7 وتحليل القوائم: أرقام بتقود قرارات مش نسب صماء",
    titleEn: "IAS 7 & Analysis: Numbers That Drive Decisions, Not Blind Ratios",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_3_cashflow_ratios"],
    batch: "6C",
  },
  {
    order: 29,
    id: "lesson_cost_01_foundations",
    level: 5,
    titleAr: "ماهية محاسبة التكاليف وتصميم نظام التكاليف",
    titleEn: "What Cost Accounting Is & Designing the Cost System",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_1_equation"],
    batch: "6C",
  },
  {
    order: 30,
    id: "lesson_cost_02_classification",
    level: 5,
    titleAr: "تبويب عناصر التكاليف وسلوكها: طبيعة ووظيفة ومباشرة وسلوك",
    titleEn: "Classifying Costs: Nature, Function, Traceability & Behavior",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_cost_01_foundations"],
    batch: "6C",
  },
  {
    order: 31,
    id: "lesson_cost_03_flow_theories",
    level: 5,
    titleAr: "تدفق تكلفة الإنتاج وقوائم التكاليف: الكلية والمتغيرة والمستغلة",
    titleEn: "Production Cost Flow & Cost Statements: Absorption, Variable & Capacity",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_cost_02_classification"],
    batch: "6C",
  },
  {
    order: 32,
    id: "lesson_cost_04_materials",
    level: 5,
    titleAr: "تكلفة المواد والرقابة عليها: من الشراء لتسعير المنصرف",
    titleEn: "Materials Cost & Control: Purchase to Issue Pricing",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_cost_03_flow_theories"],
    batch: "6C",
  },
  {
    order: 33,
    id: "lesson_cost_05_labor",
    level: 5,
    titleAr: "تكلفة العمل البشري: قياس الوقت والضائع والإضافي",
    titleEn: "Labor Cost: Time Measurement, Idle Time & Overtime",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_cost_04_materials"],
    batch: "6C",
  },
  {
    order: 34,
    id: "lesson_cost_06_overhead",
    level: 5,
    titleAr: "التكاليف غير المباشرة: من التوزيع الأولي لمراكز الخدمات لمعدل التحميل",
    titleEn: "Overhead: Primary Distribution, Service Centers & Absorption Rates",
    estimatedMinutes: 14,
    prerequisiteIds: ["lesson_cost_05_labor"],
    batch: "6C",
  },
  {
    order: 35,
    id: "lesson_man_01_introduction",
    level: 6,
    titleAr: "مدخل المحاسبة الإدارية وجودة المعلومات المحاسبية",
    titleEn: "Managerial Accounting: Purpose, Decisions & Information Quality",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_cost_01_foundations"],
    batch: "6C",
  },
  {
    order: 36,
    id: "lesson_man_02_advanced_cvp",
    level: 6,
    titleAr: "إضافات متقدمة في التعادل: المربعات الصغرى والرافعة والمزيج والضريبة",
    titleEn: "Advanced Break-Even: Least Squares, Leverage, Mix, Tax & Indifference",
    estimatedMinutes: 14,
    prerequisiteIds: ["lesson_cost_03_flow_theories"],
    batch: "6C",
  },
  {
    order: 37,
    id: "lesson_man_03_decisions",
    level: 6,
    titleAr: "قرارات قصيرة الأجل: طلبية خاصة وصنع أو شراء وإيقاف وتشغيل إضافي",
    titleEn: "Short-Term Decisions: Special Orders, Make-or-Buy, Drop, Process Further",
    estimatedMinutes: 14,
    prerequisiteIds: ["lesson_man_02_advanced_cvp"],
    batch: "6C",
  },
  {
    order: 38,
    id: "lesson_man_04_pricing",
    level: 6,
    titleAr: "قرارات التسعير: من التكلفة إلى سعر السوق رايح جاي",
    titleEn: "Pricing Decisions: Cost-Plus, Target Margin & Target Costing",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_man_03_decisions"],
    batch: "6C",
  },
  {
    order: 39,
    id: "lesson_man_05_inventory",
    level: 6,
    titleAr: "تخطيط ورقابة المخزون السلعي: الحجم الاقتصادي ونقطة إعادة الطلب",
    titleEn: "Inventory Planning & Control: EOQ, Reorder Point & Safety Stock",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_man_04_pricing"],
    batch: "6C",
  },
  {
    order: 40,
    id: "lesson_tax_01_vat_basics",
    level: 7,
    titleAr: "أساسيات ضريبة القيمة المضافة VAT: مدخلات ومخرجات وقيود",
    titleEn: "Egyptian VAT Foundations: Inputs, Outputs & Entries",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_2_ar_ap"],
    batch: "6C",
  },
  {
    order: 41,
    id: "lesson_tax_02_registration",
    level: 7,
    titleAr: "التسجيل وملف الامتثال الضريبي: إلزامي واختياري وتحديث وإلغاء",
    titleEn: "Registration & the Tax Compliance File: Mandatory, Voluntary, Updates, Deregistration",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_tax_01_vat_basics"],
    batch: "6C",
  },
  {
    order: 42,
    id: "lesson_tax_03_timing_place",
    level: 7,
    titleAr: "التوقيت ومكان التوريد والإشعارات الدائنة: إمتى وفين وليه؟",
    titleEn: "When & Where Tax Falls Due: Timing, Place of Supply & Notes",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_tax_02_registration"],
    batch: "6C",
  },
  {
    order: 43,
    id: "lesson_tax_04_return_esystem",
    level: 7,
    titleAr: "الإقرار المتكامل والمنظومة الإلكترونية: من الدفتر للإقرار",
    titleEn: "The Integrated Return & E-System: From Ledgers to Filing",
    estimatedMinutes: 14,
    prerequisiteIds: ["lesson_tax_03_timing_place"],
    batch: "6C",
  },
  {
    order: 44,
    id: "lesson_tax_05_imports_exports",
    level: 7,
    titleAr: "الاستيراد والتصدير والتالف: حدود الخضوع وسعر الصفر",
    titleEn: "Imports, Exports & Damaged Goods: Scope Edges & Zero Rating",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_tax_04_return_esystem"],
    batch: "6C",
  },
  {
    order: 45,
    id: "lesson_tax_06_income_withholding",
    level: 7,
    titleAr: "ضريبة الدخل والخصم والتحصيل والعقارات: منظومة أوسع من VAT",
    titleEn: "Beyond VAT: Income Tax, Withholding at Source & Real-Estate Taxes",
    estimatedMinutes: 14,
    prerequisiteIds: ["lesson_tax_05_imports_exports", "lesson_3_deferred_tax"],
    batch: "6C",
  },
  {
    order: 46,
    id: "lesson_corp_01_introduction",
    level: 8,
    titleAr: "مدخل إلى محاسبة الشركات: شركات الأشخاص وأنواعها",
    titleEn: "Introduction to Company Accounting: Partnership Forms",
    estimatedMinutes: 12,
    prerequisiteIds: ["lesson_1_equation"],
    batch: "6C",
  },
  {
    order: 47,
    id: "lesson_corp_02_formation",
    level: 8,
    titleAr: "تكوين رأسمال شركة التضامن: نقدي وعيني ومنشأة قائمة",
    titleEn: "Forming Partnership Capital: Cash, In-Kind & Going Concerns",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_corp_01_introduction"],
    batch: "6C",
  },
  {
    order: 48,
    id: "lesson_corp_03_current_distributions",
    level: 8,
    titleAr: "الحسابات الجارية والتوزيعات: فوائد ومسحوبات ومكافآت وقروض شركاء",
    titleEn: "Current Accounts & Distributions: Interest, Drawings, Salaries & Loans",
    estimatedMinutes: 14,
    prerequisiteIds: ["lesson_corp_02_formation"],
    batch: "6C",
  },
  {
    order: 49,
    id: "lesson_corp_04_closing_final",
    level: 8,
    titleAr: "التسويات الجردية والحسابات الختامية: من المتاجرة لتوزيع الربح",
    titleEn: "Closing Adjustments & Final Accounts: Trading to Appropriation",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_corp_03_current_distributions"],
    batch: "6C",
  },
  {
    order: 50,
    id: "lesson_corp_05_capital_adjustment",
    level: 8,
    titleAr: "تعديل رأس المال: إعادة تقدير وزيادة وتخفيض",
    titleEn: "Capital Adjustment: Revaluation, Increase & Reduction",
    estimatedMinutes: 13,
    prerequisiteIds: ["lesson_corp_04_closing_final"],
    batch: "6C",
  },
  {
    order: 51,
    id: "lesson_corp_06_admission_retirement",
    level: 8,
    titleAr: "انضمام وانفصال ووفاة شريك: الشهرة والتضحية وتسوية الحقوق",
    titleEn: "Admission, Retirement & Death: Goodwill, Sacrifice & Settlements",
    estimatedMinutes: 14,
    prerequisiteIds: ["lesson_corp_05_capital_adjustment"],
    batch: "6C",
  },
  {
    order: 52,
    id: "lesson_corp_07_liquidation",
    level: 8,
    titleAr: "انقضاء وتصفية شركات التضامن: من المصفي لآخر جنيه",
    titleEn: "Partnership Liquidation: Realization, Insolvency & Final Distribution",
    estimatedMinutes: 14,
    prerequisiteIds: ["lesson_corp_06_admission_retirement"],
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
RAW_AVAILABLE_MAP.set(LESSON_PROVISIONS.id, LESSON_PROVISIONS);
for (const lesson of LESSONS_SUPPLEMENTARY) RAW_AVAILABLE_MAP.set(lesson.id, lesson);
for (const lesson of LESSONS_ADVANCED_STANDARDS) RAW_AVAILABLE_MAP.set(lesson.id, lesson);
for (const lesson of LESSONS_COST_FOUNDATIONS) RAW_AVAILABLE_MAP.set(lesson.id, lesson);
for (const lesson of LESSONS_COST_OPERATIONS) RAW_AVAILABLE_MAP.set(lesson.id, lesson);
for (const lesson of LESSONS_MANAGERIAL_DECISIONS) RAW_AVAILABLE_MAP.set(lesson.id, lesson);
for (const lesson of LESSONS_MANAGERIAL_PLANNING) RAW_AVAILABLE_MAP.set(lesson.id, lesson);
for (const lesson of LESSONS_TAX_PART_A) RAW_AVAILABLE_MAP.set(lesson.id, lesson);
for (const lesson of LESSONS_TAX_PART_B) RAW_AVAILABLE_MAP.set(lesson.id, lesson);
for (const lesson of LESSONS_PARTNERSHIP_A) RAW_AVAILABLE_MAP.set(lesson.id, lesson);
for (const lesson of LESSONS_PARTNERSHIP_B) RAW_AVAILABLE_MAP.set(lesson.id, lesson);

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
      level: item.level,
    };
  })
  .sort((a, b) => a.order - b.order)
  .map(withLessonPractice);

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
