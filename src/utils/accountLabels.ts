import {
  BASELINE_ACCOUNTS,
  EXPANDED_TRAINING_ACCOUNTS,
  RESERVED_EXPANSION_ACCOUNTS,
} from "@/config/emgConfig";
import { PRACTICE_SUPPLEMENTARY_ACCOUNTS } from "@/data/practiceAccounts";
import type { Account } from "@/types/domain";

/* ==========================================================================
   ZeroSum — account code labels (DISPLAY LAYER).
   One source for "code → Arabic name + official classification" covering the
   19 baseline, the 6 reserved and the 9 expanded training codes (emgConfig),
   plus the lesson-only practice codes. `annotateAccountCodes` appends the name
   next to a bare code ("Dr 1020" → "Dr 1020 البنك") and skips codes whose
   name is already written right before or after them, dates and years.
   ========================================================================== */

const OFFICIAL: Account[] = [...BASELINE_ACCOUNTS, ...RESERVED_EXPANSION_ACCOUNTS, ...EXPANDED_TRAINING_ACCOUNTS];
const ACCOUNT_BY_CODE = new Map<string, Account>([
  ...PRACTICE_SUPPLEMENTARY_ACCOUNTS.map((account) => [account.code, account] as const),
  ...OFFICIAL.map((account) => [account.code, account] as const),
]);

/** "أوراق القبض (شيكات تحت التحصيل)" → "أوراق القبض". */
const shortName = (name: string) => name.replace(/\s*\([^)]*\)\s*$/, "").trim();

export const ACCOUNT_SHORT_NAME = new Map<string, string>(
  [...ACCOUNT_BY_CODE].map(([code, account]) => [code, shortName(account.nameAr)]),
);
export const KNOWN_ACCOUNT_CODES: string[] = [...ACCOUNT_SHORT_NAME.keys()];

export function getAccountByCode(code: string): Account | undefined {
  return ACCOUNT_BY_CODE.get(code);
}

const KIND_OVERRIDES: Record<string, string> = {
  "3030": "حقوق ملكية (عكسي)",
  "3050": "حساب إقفال مؤقت",
  "3060": "حساب تصفية مؤقت",
  "4060": "أرباح/خسائر غير تشغيلية",
};

/** Official classification shown with a code: أصل متداول، التزام، إيراد عكسي… */
export function accountKindAr(code: string): string {
  if (KIND_OVERRIDES[code]) return KIND_OVERRIDES[code];
  const account = ACCOUNT_BY_CODE.get(code);
  if (!account) return "";
  switch (account.category) {
    case 1:
      if (account.isContra) return "أصل عكسي";
      return account.statementGroup === "balance_sheet_non_current" ? "أصل غير متداول" : "أصل متداول";
    case 2:
      return "التزام";
    case 3:
      return "حقوق ملكية";
    case 4:
      return account.isContra ? "إيراد عكسي" : "إيراد";
    default:
      return account.isContra ? "تخفيض مصروف" : "مصروف";
  }
}

/** "1035" → "أوراق القبض (أصل متداول)". */
export function accountNameWithKind(code: string): string {
  const name = ACCOUNT_SHORT_NAME.get(code);
  return name ? `${name} (${accountKindAr(code)})` : code;
}

/* ---------------- name detection around a code ---------------- */

const EXTRA_KEYS: Record<string, string[]> = {
  "1010": ["الصندوق", "صندوق", "الخزينة", "خزينة", "الخزنة"],
  "1011": ["العُهد", "العهد", "العُهدة", "العهدة", "عُهدة", "عهدة"],
  "1020": ["البنك", "بنك"],
  "1030": ["العملاء", "عملاء", "العميل"],
  "1035": ["أوراق القبض", "أوراق قبض"],
  "1040": ["المخزون", "مخزون"],
  "1050": ["الأصول الثابتة", "أصول ثابتة", "الأصل الثابت", "أصل ثابت"],
  "1060": ["مجمع الإهلاك", "مجمع إهلاك"],
  "2010": ["الموردون", "الموردين", "موردون", "موردين"],
  "2015": ["أوراق الدفع", "أوراق دفع"],
  "2020": ["مصروفات مستحقة", "المستحقات", "مستحقة"],
  "3010": ["رأس المال", "رأس مال"],
  "3020": ["الأرباح المحتجزة", "أرباح محتجزة"],
  "4010": ["إيرادات المبيعات", "إيراد المبيعات", "إيراد مبيعات", "المبيعات"],
  "4020": ["مردودات المبيعات", "مردودات"],
  "4030": ["خصم مسموح به", "الخصم المسموح به"],
  "5010": ["تكلفة البضاعة المباعة", "تكلفة البضاعة", "تكلفة المبيعات"],
  "5015": ["خصم مكتسب", "الخصم المكتسب"],
  "5020": ["الرواتب", "رواتب"],
  "5030": ["الإيجار", "إيجار"],
  "5040": ["الكهرباء والمرافق", "الكهرباء", "مرافق"],
  "5050": ["مصروف الإهلاك"],
  "5060": ["مصروفات إدارية", "إدارية"],
  "4060": ["استبعاد"],
  "5110": ["خسائر غير عادية", "هدر"],
};

const NAME_KEYS = new Map<string, string[]>(
  [...ACCOUNT_SHORT_NAME].map(([code, name]) => {
    const synonyms = (ACCOUNT_BY_CODE.get(code)?.synonymsAr ?? []).filter((value) => value.length >= 4);
    const keys = new Set([name, name.replace(/^ال/, ""), ...synonyms, ...(EXTRA_KEYS[code] ?? [])]);
    return [code, [...keys].filter((key) => key.length >= 3).sort((a, b) => b.length - a.length)];
  }),
);

const MONTHS_OR_YEAR = /(?:سنة|عام|العام|لعام|يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر)\s*$/;

/** True when the account name is already written right before/after the code (or it is a date/year). */
export function isAccountCodeNamed(text: string, index: number, code: string): boolean {
  const keys = NAME_KEYS.get(code);
  if (!keys) return true;
  const before = text.slice(Math.max(0, index - 26), index);
  if (MONTHS_OR_YEAR.test(before)) return true;
  const after = text.slice(index + code.length, index + code.length + 40).replace(/^[\s\u00A0\-–—:()«»]+/, "");
  if (/^م(?![\u0621-\u064A])/.test(after)) return true; // "2020م" is a year
  return keys.some((key) => after.startsWith(key) || before.includes(key));
}

const CODE_PATTERN = new RegExp(`(?<![\\d.,/\\-])(${KNOWN_ACCOUNT_CODES.join("|")})(?!\\d)(?![.,]\\d)`, "g");

/** Appends the Arabic account name after every bare known code. Idempotent. */
export function annotateAccountCodes(text: string): string {
  if (!text) return text;
  return text.replace(CODE_PATTERN, (match: string, code: string, offset: number) => {
    if (isAccountCodeNamed(text, offset, code)) return match;
    return `${code} ${ACCOUNT_SHORT_NAME.get(code)}`;
  });
}

/** Known account codes mentioned in a text (deduplicated, first-seen order). */
export function accountCodesIn(text: string): string[] {
  const seen = new Set<string>();
  for (const match of text.matchAll(CODE_PATTERN)) seen.add(match[1]);
  return [...seen];
}
