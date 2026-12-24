/* ==========================================================================
   ZeroSum — Interview roles (30 roles in 6 groups, Egyptian market)
   ========================================================================== */

export type RoleGroupId =
  | "daily"
  | "general"
  | "cost"
  | "tax"
  | "audit"
  | "sector";

export interface InterviewRole {
  id: string;
  titleAr: string;
  titleEn: string;
  group: RoleGroupId;
}

export const ROLE_GROUPS: { id: RoleGroupId; ar: string; en: string }[] = [
  { id: "daily", ar: "البداية والتشغيل اليومي", en: "Daily Operations" },
  { id: "general", ar: "الحسابات العامة والتقارير", en: "General Accounting & Reporting" },
  { id: "cost", ar: "التكاليف والتخطيط", en: "Costing & Planning" },
  { id: "tax", ar: "الضرائب والرواتب والالتزامات", en: "Tax, Payroll & Compliance" },
  { id: "audit", ar: "المراجعة والرقابة", en: "Audit & Control" },
  { id: "sector", ar: "تخصصات قطاعية وتشغيلية", en: "Sector Specialties" },
];

export const INTERVIEW_ROLES: InterviewRole[] = [
  /* ------------------------- Daily operations (8) ------------------------- */
  { id: "junior_general", titleAr: "محاسب مبتدئ / عام", titleEn: "Junior / General Accountant", group: "daily" },
  { id: "ar_accountant", titleAr: "محاسب عملاء", titleEn: "AR Accountant", group: "daily" },
  { id: "ap_accountant", titleAr: "محاسب موردين", titleEn: "AP Accountant", group: "daily" },
  { id: "treasury_cashier", titleAr: "محاسب خزينة وبنوك", titleEn: "Treasury / Cashier", group: "daily" },
  { id: "petty_cash", titleAr: "محاسب عُهد ومصروفات", titleEn: "Petty Cash Accountant", group: "daily" },
  { id: "billing_invoicing", titleAr: "محاسب فواتير ومبيعات", titleEn: "Billing Accountant", group: "daily" },
  { id: "inventory_accountant", titleAr: "محاسب مخازن", titleEn: "Inventory Accountant", group: "daily" },
  { id: "data_entry", titleAr: "مدخل بيانات مالية", titleEn: "Accounting Data Entry", group: "daily" },
  /* ------------------------- General & reporting (5) ------------------------- */
  { id: "senior_r2r", titleAr: "محاسب أول", titleEn: "Senior / R2R Accountant", group: "general" },
  { id: "fixed_assets", titleAr: "محاسب أصول ثابتة", titleEn: "Fixed Assets Accountant", group: "general" },
  { id: "gl_accountant", titleAr: "محاسب قيود وتسويات", titleEn: "GL Accountant", group: "general" },
  { id: "chief_accountant", titleAr: "رئيس حسابات", titleEn: "Chief Accountant", group: "general" },
  { id: "accounting_manager", titleAr: "مدير حسابات", titleEn: "Accounting Manager", group: "general" },
  /* ------------------------- Costing & planning (4) ------------------------- */
  { id: "cost_accountant", titleAr: "محاسب تكاليف", titleEn: "Cost Accountant", group: "cost" },
  { id: "cost_controller", titleAr: "مراقب تكاليف", titleEn: "Cost Controller", group: "cost" },
  { id: "management_accountant", titleAr: "محاسب إداري", titleEn: "Management Accountant", group: "cost" },
  { id: "financial_analyst", titleAr: "محلل مالي وموازنات", titleEn: "Financial Analyst / FP&A", group: "cost" },
  /* ------------------------- Tax, payroll & compliance (3) ------------------------- */
  { id: "tax_accountant", titleAr: "محاسب ضرائب", titleEn: "Tax Accountant", group: "tax" },
  { id: "payroll_accountant", titleAr: "محاسب رواتب وتأمينات", titleEn: "Payroll Accountant", group: "tax" },
  { id: "einvoicing_specialist", titleAr: "أخصائي فاتورة وإيصال إلكتروني", titleEn: "E-Invoicing Specialist", group: "tax" },
  /* ------------------------- Audit & control (3) ------------------------- */
  { id: "internal_auditor", titleAr: "مراجع داخلي", titleEn: "Internal Auditor", group: "audit" },
  { id: "external_auditor", titleAr: "مراجع خارجي", titleEn: "External Auditor", group: "audit" },
  { id: "financial_controller", titleAr: "مراقب مالي", titleEn: "Financial Controller", group: "audit" },
  /* ------------------------- Sector specialties (7) ------------------------- */
  { id: "night_auditor", titleAr: "مراجع ليلي فندقي", titleEn: "Night Auditor", group: "sector" },
  { id: "site_accountant", titleAr: "محاسب موقع ومستخلصات", titleEn: "Site / Project Accountant", group: "sector" },
  { id: "branch_pos", titleAr: "محاسب فروع ونقاط بيع", titleEn: "Branch / POS Accountant", group: "sector" },
  { id: "ecommerce_accountant", titleAr: "محاسب تجارة إلكترونية", titleEn: "E-Commerce Accountant", group: "sector" },
  { id: "bank_accountant", titleAr: "محاسب بنك", titleEn: "Bank Accountant", group: "sector" },
  { id: "healthcare_claims", titleAr: "محاسب مستشفيات ومطالبات", titleEn: "Healthcare / Claims Accountant", group: "sector" },
  { id: "logistics_freight", titleAr: "محاسب شحن وتخليص", titleEn: "Logistics / Freight Accountant", group: "sector" },
];

export const INTERVIEW_ROLE_BY_ID = new Map<string, InterviewRole>(
  INTERVIEW_ROLES.map((role) => [role.id, role]),
);
