/* ==========================================================================
   ZeroSum — Interview roles (30) for the interview simulator.
   Single source: the 24 directory roles (accountingRoles.ts) + 6 sector
   specialists so every prompt-listed role is selectable. IDs stay stable.
   ========================================================================== */

import { ACCOUNTING_ROLES, type RoleGroup } from "../accountingRoles";

export interface InterviewRole {
  id: string;
  titleAr: string;
  titleEn: string;
  group: RoleGroup;
  skills: string[];
  alternateTitles: string[];
  toolsCategory: string[];
}

const BASE_ROLES: InterviewRole[] = ACCOUNTING_ROLES.map((role) => ({
  id: role.id,
  titleAr: role.titleAr,
  titleEn: role.titleEn,
  group: role.group,
  skills: role.skills,
  alternateTitles: role.alternateTitles,
  toolsCategory: role.toolsCategory,
}));

const EXTRA_ROLES: InterviewRole[] = [
  {
    id: "night_auditor",
    titleAr: "مدقق ليلي (فنادق)",
    titleEn: "Night Auditor",
    group: "F",
    skills: ["تدقيق ليلي", "إغلاق يومي", "مطابقة نقاط البيع", "كشوف إشغال"],
    alternateTitles: ["Night Auditor", "مدقق ليلي"],
    toolsCategory: ["POS", "Excel"],
  },
  {
    id: "einvoicing_specialist",
    titleAr: "أخصائي فاتورة إلكترونية",
    titleEn: "E-Invoicing Specialist",
    group: "C",
    skills: ["فاتورة إلكترونية", "UUID", "منظومة", "مطابقة ضريبية"],
    alternateTitles: ["E-Invoicing Specialist", "أخصائي فاتورة إلكترونية"],
    toolsCategory: ["ETA eInvoice", "Excel"],
  },
  {
    id: "fpa_analyst",
    titleAr: "محلل تخطيط مالي (FP&A)",
    titleEn: "FP&A Analyst",
    group: "D",
    skills: ["موازنات", "تحليل انحرافات", "تنبؤ", "تقارير إدارية"],
    alternateTitles: ["FP&A Analyst", "محلل تخطيط مالي"],
    toolsCategory: ["Excel", "Power BI"],
  },
  {
    id: "site_project_acc",
    titleAr: "محاسب موقع / مشروعات",
    titleEn: "Site / Project Accountant",
    group: "F",
    skills: ["مستخلصات", "تكلفة مشروع", "مخازن موقع", "عقود مقاولات"],
    alternateTitles: ["Site Accountant", "محاسب موقع"],
    toolsCategory: ["Excel", "ERP"],
  },
  {
    id: "branch_pos_acc",
    titleAr: "محاسب فروع / نقاط بيع",
    titleEn: "Branch / POS Accountant",
    group: "F",
    skills: ["مطابقة POS", "جرد فروع", "عُهد", "تقارير مبيعات"],
    alternateTitles: ["Branch Accountant", "محاسب فروع"],
    toolsCategory: ["POS", "Excel"],
  },
  {
    id: "logistics_acc",
    titleAr: "محاسب شحن ولوجستيات",
    titleEn: "Logistics / Freight Accountant",
    group: "F",
    skills: ["شحن", "جمارك", "اعتمادات مستندية", "تكلفة نقل"],
    alternateTitles: ["Logistics Accountant", "محاسب شحن"],
    toolsCategory: ["Excel", "ERP"],
  },
];

export const INTERVIEW_ROLES: InterviewRole[] = [...BASE_ROLES, ...EXTRA_ROLES];

export const INTERVIEW_ROLE_BY_ID = new Map<string, InterviewRole>(
  INTERVIEW_ROLES.map((role) => [role.id, role]),
);
