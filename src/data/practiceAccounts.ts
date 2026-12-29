import { BASELINE_ACCOUNTS, EXPANDED_TRAINING_ACCOUNTS, RESERVED_EXPANSION_ACCOUNTS } from "@/config/emgConfig";

/* Official names of the expanded training codes (emgConfig) win over local labels. */
const OFFICIAL_TRAINING_NAME = new Map(EXPANDED_TRAINING_ACCOUNTS.map((account) => [account.code, account.nameAr]));
import type { Account, AccountCategory, NormalBalance } from "@/types/domain";

const supplementary = [
  ["1070", "مصروفات مدفوعة مقدمًا", 1, "debit"],
  ["1080", "إيرادات مستحقة وأصول عقود", 1, "debit"],
  ["1090", "مخصص خسائر ائتمانية للعملاء", 1, "credit"],
  ["1100", "إنتاج تحت التشغيل", 1, "debit"],
  ["1110", "إنتاج تام", 1, "debit"],
  ["1120", "مواد خام", 1, "debit"],
  ["1130", "أصول حق الاستخدام", 1, "debit"],
  ["1140", "شهرة متفق عليها في مثال الشراكة", 1, "debit"],
  ["1150", "دفعات وخصم تحت حساب ضريبة الدخل", 1, "debit"],
  ["1160", "أصل ضريبي مؤجل", 1, "debit"],
  ["1170", "أراضٍ", 1, "debit"],
  ["2040", "إيرادات مقدمة والتزامات عقود", 2, "credit"],
  ["2050", "قروض بنكية", 2, "credit"],
  ["2051", "الجزء المتداول من القروض", 2, "credit"],
  ["2060", "التزامات إيجار", 2, "credit"],
  ["2070", "مخصص ضمان والتزامات مقدرة", 2, "credit"],
  ["2080", "تأمينات اجتماعية مستحقة", 2, "credit"],
  ["2090", "ضريبة دخل حالية مستحقة", 2, "credit"],
  ["2100", "التزام ضريبي مؤجل", 2, "credit"],
  ["2110", "خصم من المنبع مستحق التوريد", 2, "credit"],
  ["2120", "قرض شريك مستحق", 2, "credit"],
  ["2130", "مستحقات شريك منفصل", 2, "credit"],
  ["3011", "رأس مال الشريك أحمد", 3, "credit"],
  ["3012", "رأس مال الشريك باسم", 3, "credit"],
  ["3013", "رأس مال الشريك كريم", 3, "credit"],
  ["3030", "مسحوبات المالك", 3, "debit"],
  ["3041", "جاري الشريك أحمد", 3, "credit"],
  ["3042", "جاري الشريك باسم", 3, "credit"],
  ["3050", "ملخص الدخل وتوزيع الأرباح", 3, "credit"],
  ["3060", "حساب التصفية", 3, "credit"],
  ["3070", "حساب إعادة التقدير", 3, "credit"],
  ["4040", "إيرادات خدمات", 4, "credit"],
  ["4050", "أرباح فروق عملة", 4, "credit"],
  ["4060", "أرباح استبعاد أصول", 4, "credit"],
  ["5070", "مصروف فوائد", 5, "debit"],
  ["5080", "مصروف خسائر ائتمانية ومخصصات", 5, "debit"],
  ["5090", "أجور صناعية مباشرة", 5, "debit"],
  ["5100", "تكاليف صناعية غير مباشرة", 5, "debit"],
  ["5110", "خسائر غير عادية وهدر", 5, "debit"],
  ["5120", "خسائر فروق عملة", 5, "debit"],
  ["5130", "مصروف ضريبة الدخل", 5, "debit"],
] as const;

// These are lesson-only accounts, never inserted into the learner's real ledger.
export const PRACTICE_SUPPLEMENTARY_ACCOUNTS: Account[] = supplementary.map(([code, localName, category, normalBalance]) => { const name = OFFICIAL_TRAINING_NAME.get(code) ?? localName; return ({
  code,
  nameAr: name,
  nameEn: name,
  category: category as AccountCategory,
  normalBalance: normalBalance as NormalBalance,
  isContra: code === "1090" || code === "3030",
  parentCode: null,
  active: true,
  isSystemBaseline: false,
  synonymsAr: [name],
  descriptionAr: "حساب تدريبي للتمرين فقط؛ لا يضيف قيدًا إلى الدفاتر.",
  descriptionEn: "Lesson-only practice account. Does not post to the ledger.",
  statementGroup: category === 1 ? "balance_sheet_current" : category === 2 ? "balance_sheet_liability" : category === 3 ? "balance_sheet_equity" : category === 4 ? "income_revenue" : "income_expense",
}); });

export function getPracticeAccounts(customAccounts: Account[] = []): Account[] {
  return [...new Map([...BASELINE_ACCOUNTS, ...RESERVED_EXPANSION_ACCOUNTS, ...PRACTICE_SUPPLEMENTARY_ACCOUNTS, ...customAccounts].map(account => [account.code, account])).values()];
}

export function practiceAccountName(code: string): string {
  return getPracticeAccounts().find(account => account.code === code)?.nameAr ?? code;
}