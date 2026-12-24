/* ==========================================================================
   ZeroSum — Synonym dictionary for interview evaluation.
   Groups of equivalent Arabic/English terms (normalized forms).
   ========================================================================== */

export const SYNONYM_GROUPS: Record<string, string[]> = {
  excel: ["excel", "اكسيل", "إكسل", "اكسل", "اكسيل"],
  university: ["جامعة", "جامع", "كليه", "كلية", "معهد"],
  commerce: ["تجاره", "تجارة", "محاسبه", "محاسبة"],
  journal: ["قيود", "قيد", "قيود يوميه", "قيود يومية", "journal", "entries"],
  ledger: ["دفتر", "دفاتر", "استاذ", "أستاذ", "ledger"],
  trialBalance: ["ميزان", "ميزان مراجعه", "ميزان مراجعة", "trial balance"],
  bankRec: ["تسويه بنكيه", "تسوية بنكية", "مطابقه بنكيه", "مطابقة بنكية", "bank reconciliation"],
  vat: ["ضريبه", "ضريبة", "قيمه مضافه", "قيمة مضافة", "vat"],
  depreciation: ["اهلاك", "إهلاك", "اهلاكات", "depreciation"],
  inventory: ["مخزون", "جرد", "inventory"],
  audit: ["مراجعه", "مراجعة", "تدقيق", "audit"],
  payroll: ["رواتب", "مرتبات", "payroll", "salaries"],
  tax: ["ضرائب", "ضريبه", "ضريبة", "tax"],
  cost: ["تكاليف", "تكلفه", "تكلفة", "cost"],
  margin: ["هامش", "هامش ربح", "margin"],
  markup: ["اضافه", "إضافة", "markup"],
  breakeven: ["تعادل", "نقطه تعادل", "نقطة تعادل", "break even", "breakeven"],
  experience: ["خبره", "خبرة", "experience"],
  training: ["تدريب", "تدربت", "training"],
  scientific: ["علميه", "علمية", "scientific", "اكاديميه", "أكاديمية"],
  graduation: ["خريج", "تخرجت", "graduation", "graduate"],
  pos: ["pos", "نقطه بيع", "نقطة بيع", "كاشير"],
  foodcost: ["food cost", "تكلفه طبق", "تكلفة طبق"],
  shrinkage: ["shrinkage", "نقص", "هالك"],
  retention: ["retention", "ضمان", "ضمان محتجزه", "ضمان محتجزة"],
  mostakhlas: ["مستخلص", "مستخلصات", "مستخلص شهري"],
  claims: ["claims", "مطالبات", "مطالبة"],
  saas: ["saas", "اشتراك", "اشتراكات"],
  burn: ["burn", "حرق", "معدل حرق"],
  kyc: ["kyc", "اعرف عميلك", "اعرف عميلك"],
  lc: ["lc", "اعتماد مستندي", "اعتماد"],
  wip: ["wip", "انتاج تحت التشغيل", "إنتاج تحت التشغيل"],
  deferred: ["مؤجل", "مقدمات", "مقدمات عملاء"],
  petty: ["عهد", "عهد نقديه", "عهدة نقدية", "petty cash"],
  threeway: ["مطابقه ثلاثيه", "مطابقة ثلاثية", "3-way", "three way"],
  reversal: ["عكسي", "عكس", "قيد عكسي", "reversal", "reversing"],
  documentation: ["توثيق", "موثق", "سبب", "documentation"],
  escalation: ["تصعيد", "اصعد", "أصعد", "escalate"],
  refusal: ["رفض", "ارفض", "أرفض", "refuse"],
  alternative: ["بديل", "بدائل", "alternative"],
};

/** All synonyms for a concept key (including the key itself). */
export function synonymsFor(key: string): string[] {
  return SYNONYM_GROUPS[key] ?? [key];
}
