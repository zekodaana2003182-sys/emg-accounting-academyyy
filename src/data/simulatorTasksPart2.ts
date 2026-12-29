/* ==========================================================================
   ZeroSum — Simulator January 2026 Tasks 11–18 (Phase 5B)
   All amounts are strict integer minor units (piastres). ZERO float math.
   ========================================================================== */

import type {
  BusinessDocumentSpec,
  SimulatorTask,
  SimulatorTaskStep,
} from "../types/simulator";
import type { JournalEntry, PartyType } from "../types/accounting";

const NILE_SUPPLIER = "شركة النيل لتوزيع الأجهزة";
const AFAQ_CUSTOMER = "مكتب الأفق للتجهيزات";

function doc(
  refAr: string,
  refEn: string,
  titleAr: string,
  titleEn: string,
  dateISO: string,
  partyType: PartyType | undefined,
  partyName: string | undefined,
  subtotalMinor: number,
  totalMinor: number,
  lines: BusinessDocumentSpec["lines"],
  extra?: Partial<BusinessDocumentSpec>,
): BusinessDocumentSpec {
  return {
    refAr,
    refEn,
    titleAr,
    titleEn,
    dateISO,
    partyType,
    partyName,
    lines,
    subtotalMinor,
    totalMinor,
    paymentMethodAr: extra?.paymentMethodAr,
    stampAr: extra?.stampAr ?? "معتمد تدريبيًا",
    notesAr: extra?.notesAr,
    taxMinor: extra?.taxMinor,
  };
}

function step(
  stepId: string,
  dateISO: string,
  titleAr: string,
  titleEn: string,
  document: BusinessDocumentSpec,
  trailStage: SimulatorTaskStep["trailStage"],
  expectedLines: SimulatorTaskStep["expectedLines"],
  hintAr: string,
  hintEn: string,
  extra?: Partial<SimulatorTaskStep>,
): SimulatorTaskStep {
  return {
    stepId,
    dateISO,
    titleAr,
    titleEn,
    document,
    trailStage,
    expectedLines,
    hintAr,
    hintEn,
    ...extra,
  };
}

/* --------------------------------------------------------------------------
   Task 11 expected subsidiary balances (piastres)
   -------------------------------------------------------------------------- */

export const TASK11_TARGETS = {
  customerName: AFAQ_CUSTOMER,
  customerControlCode: "1030" as const,
  customerTaxOffMinor: 2000000, // 20,000.00 Dr
  customerTaxOnMinor: 3050000, // 30,500.00 Dr (60,920.00 − 3,420.00 CN-001 − 27,000.00 CHQ-4410)
  supplierName: NILE_SUPPLIER,
  supplierControlCode: "2010" as const,
  supplierTaxOffMinor: 3000000, // 30,000.00 Cr
  supplierTaxOnMinor: 5240000, // 52,400.00 Cr
};

/* --------------------------------------------------------------------------
   Task 15 — Messy Real-World Inbox (3 trapped docs, ZERO ledger posting)
   -------------------------------------------------------------------------- */

export interface InboxReasonOption {
  code: string;
  labelAr: string;
  labelEn: string;
}

export const INBOX_REASONS: InboxReasonOption[] = [
  {
    code: "duplicate_invoice",
    labelAr: "فاتورة مكررة مسجلة بالفعل",
    labelEn: "Duplicate invoice already recorded",
  },
  {
    code: "missing_mandatory_fields",
    labelAr: "مستند ناقص بيانات إلزامية / أذون واعتماد",
    labelEn: "Missing mandatory fields / GRN & approval",
  },
  {
    code: "amount_mismatch",
    labelAr: "عدم تطابق مبلغ الإيصال مع التحويل البنكي",
    labelEn: "Receipt amount mismatches bank slip",
  },
  {
    code: "wrong_period",
    labelAr: "فاتورة تخص فترة محاسبية أخرى",
    labelEn: "Invoice belongs to a different period",
  },
];

export interface MessyInboxDoc {
  id: "doc_dup" | "doc_missing" | "doc_mismatch";
  ref: string;
  titleAr: string;
  titleEn: string;
  dateISO: string;
  partyAr: string;
  partyEn: string;
  amountMinor: number;
  secondaryAmountMinor?: number;
  expectedReason: "duplicate_invoice" | "missing_mandatory_fields" | "amount_mismatch";
  flagsAr: string[];
  flagsEn: string[];
  document: BusinessDocumentSpec;
  riskAlertAr: string;
  riskAlertEn: string;
}

export const MESSY_INBOX_DOCS: MessyInboxDoc[] = [
  {
    id: "doc_dup",
    ref: "INV-NIL-101 (نسخة ثانية)",
    titleAr: "فاتورة شراء مكررة — شركة النيل",
    titleEn: "Duplicate purchase invoice — Nile Co.",
    dateISO: "2026-01-31",
    partyAr: NILE_SUPPLIER,
    partyEn: "Nile Trading & Equipment Co.",
    amountMinor: 16000000, // 160,000.00 net
    expectedReason: "duplicate_invoice",
    flagsAr: [
      "نفس رقم الفاتورة INV-NIL-101 المسجلة في المهمة 3 بتاريخ 05/01/2026",
      "وصلت مرة أخرى بالبريد الإلكتروني كمرفق مكرر",
      "تسجيلها يضاعف المخزون (1040) والموردين (2010) بمبلغ 160,000.00!",
    ],
    flagsEn: [
      "Same invoice number INV-NIL-101 already booked in Task 3 on 05/01/2026",
      "Arrived again via email as a duplicate attachment",
      "Posting it would double Inventory (1040) and AP (2010) by 160,000.00!",
    ],
    document: doc(
      "INV-NIL-101",
      "INV-NIL-101",
      "فاتورة شركة النيل لتوزيع الأجهزة (مرفق بريد)",
      "Nile Trading invoice (email copy)",
      "2026-01-05",
      "supplier",
      NILE_SUPPLIER,
      16000000,
      16000000,
      [
        { descriptionAr: "15 × لابتوب تجاري", descriptionEn: "15 × commercial laptop", qty: 15, amountMinor: 15000000 },
        { descriptionAr: "20 × كيبورد ميكانيكي", descriptionEn: "20 × mechanical keyboard", qty: 20, amountMinor: 1000000 },
      ],
      { stampAr: "مشتبه تكرار", notesAr: "المرفق وصل مجددًا بتاريخ 31/01/2026 بدون إشارة أنه نسخة للعلم فقط." },
    ),
    riskAlertAr: "تحذير تدقيق: تسجيل INV-NIL-101 مرة ثانية يضخّم الأصول والخصوم بمبلغ 160,000.00 ويؤدي لدفع مزدوج للمورد!",
    riskAlertEn: "Audit alert: Booking INV-NIL-101 again inflates Assets & AP by 160,000.00 and risks double payment!",
  },
  {
    id: "doc_missing",
    ref: "NO-REF-??",
    titleAr: "فاتورة بدون بيانات أساسية أو إذن استلام",
    titleEn: "Invoice missing vendor ID, date, GRN & approval",
    dateISO: "2026-01-31",
    partyAr: "غير محدد (بدون اسم قانوني أو رقم ضريبي)",
    partyEn: "Unspecified (no legal name or tax ID)",
    amountMinor: 1850000, // 18,500.00
    expectedReason: "missing_mandatory_fields",
    flagsAr: [
      "لا يوجد اسم قانوني للمورد ولا رقم تسجيل ضريبي",
      "لا يوجد تاريخ إصدار أو رقم فاتورة تسلسلي",
      "مفقود: إذن إضافة مخزني (GRN) + توقيع اعتماد مدير الإدارة",
    ],
    flagsEn: [
      "Missing legal vendor name and tax registration ID",
      "Missing issue date and sequential invoice number",
      "Missing GRN receiving slip and department manager approval",
    ],
    document: doc(
      "بدون رقم",
      "NO-REF",
      "مستند ورقي غير مكتمل — توريد مستلزمات",
      "Incomplete paper bill — supplies",
      "2026-01-31",
      undefined,
      "مكتب مجهول الهوية",
      1850000,
      1850000,
      [
        { descriptionAr: "مستلزمات متفرقة (غير مفصلة)", descriptionEn: "Misc supplies (unitemized)", amountMinor: 1850000 },
      ],
      { stampAr: "غير معتمد", notesAr: "ورقة مطبوعة بدون ختم ولا رقم ضريبي ولا GRN." },
    ),
    riskAlertAr: "تحذير تدقيق: تسجيل مستند بلا اسم مورد أو تاريخ أو GRN يخالف الرقابة الداخلية ويفقد الشركة إثبات المصروف!",
    riskAlertEn: "Audit alert: Booking an invoice with no legal vendor, date, or GRN violates internal controls and auditability!",
  },
  {
    id: "doc_mismatch",
    ref: "REC-889 / TR-889",
    titleAr: "تعارض مبلغ إيصال الصرف مع إشعار التحويل البنكي",
    titleEn: "Amount mismatch: receipt vs bank transfer slip",
    dateISO: "2026-01-31",
    partyAr: "شركة النور للصيانة",
    partyEn: "Al-Nour Maintenance Co.",
    amountMinor: 1250000, // 12,500.00 receipt
    secondaryAmountMinor: 1050000, // 10,500.00 bank slip
    expectedReason: "amount_mismatch",
    flagsAr: [
      "إيصال الاستلام REC-889 مكتوب فيه: 12,500.00 ج.م",
      "إشعار التحويل البنكي المرفق مكتوب فيه: 10,500.00 ج.م",
      "يوجد فرق غير مفسّر قدره 2,000.00 ج.م قبل أي قيد!",
    ],
    flagsEn: [
      "Receipt REC-889 states: 12,500.00 EGP",
      "Attached bank transfer slip states: 10,500.00 EGP",
      "Unexplained variance of 2,000.00 EGP before posting!",
    ],
    document: doc(
      "REC-889",
      "REC-889",
      "إيصال استلام REC-889 + إشعار تحويل بنكي TR-889",
      "Receipt REC-889 + bank transfer slip TR-889",
      "2026-01-31",
      "supplier",
      "شركة النور للصيانة",
      1250000,
      1250000,
      [
        { descriptionAr: "مبلغ الإيصال REC-889", descriptionEn: "Receipt REC-889 amount", amountMinor: 1250000 },
        { descriptionAr: "مبلغ إشعار التحويل البنكي الفعلي TR-889", descriptionEn: "Actual bank slip TR-889 amount", amountMinor: 1050000 },
      ],
      { stampAr: "تعارض مبالغ", notesAr: "لا تسجّل قبل المطابقة مع البنك والمورد وتحديد سبب فرق الـ 2,000.00." },
    ),
    riskAlertAr: "تحذير تدقيق: فرق الـ 2,000.00 بين الإيصال والتحويل سيفسد تسوية البنك فورًا. ارفض التسجيل واطلب توضيحًا رسميًا!",
    riskAlertEn: "Audit alert: The 2,000.00 variance will break bank reconciliation immediately. Reject and request clarification!",
  },
];

/* --------------------------------------------------------------------------
   Task 16 — Seeded erroneous entry (balanced yet misclassified!)
   -------------------------------------------------------------------------- */

export const TASK16_ERROR_ENTRY_SPEC = {
  id: "ERR-2026-01",
  entryNumber: "ERR-2026-01",
  dateISO: "2026-01-27",
  amountMinor: 320000, // 3,200.00
  descriptionAr: "مصروف كهرباء وصيانة إنترنت (مُرحّل خطأ كأصل ثابت!)",
  referenceDoc: "UTIL-ERR-01",
  wrongAccountCode: "1050",
  correctAccountCode: "5040",
  bankAccountCode: "1020",
  expectedErrorType: "asset_vs_expense" as const,
};

export function buildTask16ErrorEntry(taxSnapshot: {
  enabled: boolean;
  ratePercent: number;
  treatment: JournalEntry["taxTreatmentSnapshot"];
}): JournalEntry {
  const iso = "2026-01-27";
  return {
    id: TASK16_ERROR_ENTRY_SPEC.id,
    entryNumber: TASK16_ERROR_ENTRY_SPEC.entryNumber,
    dateISO: iso,
    description: "سداد كهرباء ومرافق/صيانة شهر يناير — تم تصنيفه بالخطأ كأصل ثابت",
    referenceDoc: TASK16_ERROR_ENTRY_SPEC.referenceDoc,
    status: "posted",
    lines: [
      {
        id: "ERR-2026-01-L1",
        accountCode: "1050",
        debitMinor: 320000,
        creditMinor: 0,
        lineMemo: "تصنيف خاطئ لمصروف مرافق كأصل ثابت",
      },
      {
        id: "ERR-2026-01-L2",
        accountCode: "1020",
        debitMinor: 0,
        creditMinor: 320000,
        lineMemo: "تحويل بنكي — فاتورة مرافق وصيانة",
      },
    ],
    idempotencyKey: "ERR-2026-01",
    totalDebitMinor: 320000,
    totalCreditMinor: 320000,
    taxEnabledSnapshot: taxSnapshot.enabled,
    taxRateSnapshot: taxSnapshot.ratePercent,
    taxTreatmentSnapshot: taxSnapshot.treatment,
    periodKey: "2026-01",
    createdAt: `${iso}T10:00:00.000Z`,
    updatedAt: `${iso}T10:00:00.000Z`,
    postedAt: `${iso}T10:00:00.000Z`,
    sourceModule: "adjustment",
  };
}

export const TASK16_ERROR_TYPE_OPTIONS = [
  {
    code: "asset_vs_expense",
    labelAr: "تصنيف مصروف دوري كأصل ثابت (asset_vs_expense)",
    labelEn: "Recurring expense misclassified as Fixed Asset (asset_vs_expense)",
  },
  {
    code: "forgot_cogs_perpetual",
    labelAr: "نسيان قيد تكلفة البضاعة المباعة",
    labelEn: "Missing perpetual COGS entry",
  },
  {
    code: "contra_account_wrong_side",
    labelAr: "وضع حساب عكسي في الجانب الخطأ",
    labelEn: "Contra account posted on wrong side",
  },
  {
    code: "cash_equals_revenue",
    labelAr: "الخلط بين التحصيل الكاش والإيراد",
    labelEn: "Equating cash collected with revenue",
  },
];

/* --------------------------------------------------------------------------
   Task 17 — Interactive Bank Reconciliation Lab data (exact piastres)
   -------------------------------------------------------------------------- */

export interface BankRecItem {
  id: "br_fee" | "br_dep" | "br_out";
  side: "book" | "bank";
  titleAr: string;
  titleEn: string;
  dateISO: string;
  ref: string;
  amountMinor: number; // signed from company bank perspective (+ inflow, - outflow)
  requiresBookEntry: boolean;
  descriptionAr: string;
  descriptionEn: string;
  partyType?: PartyType;
  partyName?: string;
}

export const BANK_REC_CONFIG = {
  asOfDateISO: "2026-01-31",
  companyBookBeforeMinor: 61620000, // 616,200.00 Dr
  clearedBaseMovementsMinor: 62420000, // 624,200.00 cleared
  bankStatementEndingMinor: 62880000, // 628,800.00 Cr
  adjustedTargetMinor: 62080000, // 620,800.00 === 620,800.00
};

export const BANK_REC_ITEMS: BankRecItem[] = [
  {
    id: "br_fee",
    side: "book",
    titleAr: "مصروفات وعمولات بنكية شهر يناير",
    titleEn: "January bank service fees",
    dateISO: "2026-01-31",
    ref: "BNK-FEE-01",
    amountMinor: -40000, // (400.00)
    requiresBookEntry: true,
    descriptionAr: "خصمها البنك مباشرة من الحساب ولم تُسجل بعد في دفاتر الشركة. المطلوب: قيد تسوية (من 5060 إلى 1020).",
    descriptionEn: "Charged directly by the bank and not yet recorded in company books. Post Dr 5060 / Cr 1020.",
  },
  {
    id: "br_dep",
    side: "book",
    titleAr: "إيداع/تحويل مباشر من عميل",
    titleEn: "Direct deposit from customer",
    dateISO: "2026-01-30",
    ref: "BNK-DEP-01",
    amountMinor: 500000, // +5,000.00
    requiresBookEntry: true,
    partyType: "customer",
    partyName: AFAQ_CUSTOMER,
    descriptionAr: "حوّله مكتب الأفق للتجهيزات مباشرة على البنك ولم يصل إشعاره للمحاسب بعد. المطلوب: قيد تسوية (من 1020 إلى 1030).",
    descriptionEn: "Direct transfer from Afaq Office not yet booked. Post Dr 1020 / Cr 1030 (tagged customer).",
  },
  {
    id: "br_out",
    side: "bank",
    titleAr: "شيك/دفع إيجار معلق لم يُصرف بعد (#RENT-JAN-01)",
    titleEn: "Unpresented rent payment (#RENT-JAN-01)",
    dateISO: "2026-01-26",
    ref: "RENT-JAN-01",
    amountMinor: -800000, // (8,000.00)
    requiresBookEntry: false,
    descriptionAr: "مسجل في دفاترنا يوم 26/01، لكنه ما زال معلقًا بالمقاصة في البنك حتى أول فبراير. يظهر في جانب البنك فقط بدون أي قيد إضافي!",
    descriptionEn: "Already booked on 26/01, still clearing in the bank until early February. Bank side ONLY — NO book entry!",
  },
];

/* --------------------------------------------------------------------------
   Tasks 11–18 definitions (matching SimulatorTask interface)
   -------------------------------------------------------------------------- */

const PHASE5B_INTRO = {
  colleague: "دخلنا في تقفيل الشهر والمواقف الحقيقية في الشغل. امشِ خطوة خطوة وراجع الأثر قبل الترحيل.",
  calm_lecturer: "تغطي هذه المهام المراجعة والتسويات والضبط الداخلي ثم إقفال الفترة المالية واستخراج القوائم.",
  direct_pro: "Reconcile → adjust → reject bad docs → debug TB → bank rec → close period.",
};

export const SIMULATOR_TASKS_PART2: SimulatorTask[] = [
  {
    id: "sim_t11",
    order: 11,
    dateISO: "2026-01-25",
    department: "general_ledger",
    titleAr: "مراجعة الأستاذ المساعد ومطابقة حسابات الرقابة",
    titleEn: "Subsidiary ledger & control account check",
    descriptionAr: "طابق أرصدة العملاء (1030) والموردين (2010) التفصيلية مع أرصدة الأستاذ العام دون أي قيد.",
    descriptionEn: "Reconcile AR (1030) and AP (2010) subsidiary totals against GL control accounts (no entry).",
    trailStage: "أرشفة",
    intro: PHASE5B_INTRO,
    debrief: {
      colleague: "ممتاز! كده اتأكدنا إن كشف كل عميل ومورد مطابق تمامًا لحساب الرقابة، والفرق 0.00.",
      calm_lecturer: "تطابق الأستاذ المساعد مع حساب الرقابة هو خط الدفاع الأول ضد أخطاء التوجيه وتجميع الأرصدة.",
      direct_pro: "AR 1030 and AP 2010 reconciled to subsidiary totals with 0.00 variance.",
    },
    steps: [
      step(
        "sim_t11_s1",
        "2026-01-25",
        "فحص مطابقة العملاء والموردين",
        "Verify AR & AP reconciliation",
        doc(
          "SUB-CHK-01",
          "SUB-CHK-01",
          "مذكرة مطابقة الأستاذ المساعد",
          "Subsidiary reconciliation memo",
          "2026-01-25",
          undefined,
          undefined,
          0,
          0,
          [
            { descriptionAr: "رصيد العملاء المستهدف 1030 — مكتب الأفق (30,500.00 بالضريبة / 20,000.00 بدونها)", descriptionEn: "AR 1030 target — Afaq Office (30,500.00 tax on / 20,000.00 tax off)", amountMinor: 3050000 },
            { descriptionAr: "رصيد الموردين المستهدف 2010 — شركة النيل (52,400.00 بالضريبة / 30,000.00 بدونها)", descriptionEn: "AP 2010 target — Nile Co. (52,400.00 tax on / 30,000.00 tax off)", amountMinor: 5240000 },
          ],
          { stampAr: "فحص فقط", notesAr: "مهمة فحص ومطابقة بدون قيد يومية — لذلك يظهر إجمالي المستند 0.00، والأرقام أعلاه أرصدة مستهدفة للمطابقة لا مبالغ قيد." },
        ),
        "أرشفة",
        [],
        "راجع أن المهام 1–10 مكتملة مع وسوم الأطراف (customer/supplier) ليصبح الفرق 0.00.",
        "Ensure Tasks 1–10 are complete with party tags so the variance equals 0.00.",
      ),
    ],
  },
  {
    id: "sim_t12",
    order: 12,
    dateISO: "2026-01-26",
    department: "expenses_rev",
    titleAr: "المصروفات والاستحقاقات (الإيجار والمرافق)",
    titleEn: "Rent & accrued utilities expenses",
    descriptionAr: "سجّل إيجار يناير المعلّق بالمقاصة حتى فبراير، ثم أثبت مصروف المرافق المستحق وغير المسدد.",
    descriptionEn: "Record January rent pending bank clearing, then accrue unpaid January utilities.",
    trailStage: "قيد يومية",
    intro: PHASE5B_INTRO,
    debrief: {
      colleague: "برافو! فرّقنا بين مصروف اتصرف فعلًا من البنك وبين مصروف مستحق لسه ماتدفعش (2020).",
      calm_lecturer: "يقتضي مبدأ الاستحقاق تحميل الفترة بكافة مصروفاتها سواء سُددت نقدًا أم بقيت التزامًا مستحقًا.",
      direct_pro: "Rent recognized on payment/clearing date (5030/1020); utilities accrued to 2020 (5040/2020).",
    },
    steps: [
      step(
        "sim_t12_s1",
        "2026-01-26",
        "إيجار مقر يناير (#RENT-JAN-01)",
        "January office rent (#RENT-JAN-01)",
        doc(
          "RENT-JAN-01",
          "RENT-JAN-01",
          "أمر دفع إيجار المقر والمخزن — يناير 2026",
          "Office & warehouse rent payment — Jan 2026",
          "2026-01-26",
          undefined,
          "مالك العقار",
          800000,
          800000,
          [{ descriptionAr: "إيجار شهر يناير 2026", descriptionEn: "January 2026 rent", amountMinor: 800000 }],
          {
            paymentMethodAr: "شيك / تحويل بنكي",
            stampAr: "معلق بالمقاصة",
            notesAr: "قيد مسجل يوم 26/01 ومعلق بالمقاصة في البنك حتى أول فبراير",
          },
        ),
        "قيد يومية",
        [
          { accountCode: "5030", nameAr: "الإيجار", debitMinor: 800000, creditMinor: 0 },
          { accountCode: "1020", nameAr: "البنك", debitMinor: 0, creditMinor: 800000 },
        ],
        "الإيجار 5030 مدين بمبلغ 8,000.00، والبنك 1020 دائن بمبلغ 8,000.00.",
        "Debit Rent 5030 for 8,000.00 and credit Bank 1020 for 8,000.00.",
      ),
      step(
        "sim_t12_s2",
        "2026-01-28",
        "مرافق مستحقة (#UTIL-JAN-01)",
        "Accrued utilities (#UTIL-JAN-01)",
        doc(
          "UTIL-JAN-01",
          "UTIL-JAN-01",
          "مطالبة كهرباء ومياه وإنترنت — يناير 2026",
          "Electricity, water & internet bill — Jan 2026",
          "2026-01-28",
          undefined,
          "شركة الكهرباء والمرافق",
          150000,
          150000,
          [{ descriptionAr: "استهلاك مرافق شهر يناير (تُسدد في فبراير)", descriptionEn: "Jan utilities usage (payable in Feb)", amountMinor: 150000 }],
          {
            paymentMethodAr: "مستحق السداد في فبراير",
            stampAr: "استحقاق",
            notesAr: "لم تُسدد نقدًا حتى نهاية يناير — التزام مستحق على الشركة.",
          },
        ),
        "قيد يومية",
        [
          { accountCode: "5040", nameAr: "الكهرباء والمرافق", debitMinor: 150000, creditMinor: 0 },
          { accountCode: "2020", nameAr: "مصروفات مستحقة", debitMinor: 0, creditMinor: 150000 },
        ],
        "طالما لم تُسدد بعد، الطرف الدائن هو مصروفات مستحقة 2020 وليس الصندوق أو البنك!",
        "Because it is unpaid, credit Accrued Expenses 2020 — not Cash or Bank!",
        { misconceptionId: "prepaid_vs_accrued" },
      ),
    ],
  },
  {
    id: "sim_t13",
    order: 13,
    dateISO: "2026-01-29",
    department: "payroll",
    titleAr: "كشف رواتب يناير 2026",
    titleEn: "January 2026 payroll sheet",
    descriptionAr: "سجّل إجمالي رواتب 25,000.00 (22,000.00 تحويل بنكي + 3,000.00 مستحقات/استقطاعات معلّقة).",
    descriptionEn: "Record gross payroll 25,000.00 (22,000.00 bank transfer + 3,000.00 pending deductions/dues).",
    trailStage: "قيد يومية",
    intro: PHASE5B_INTRO,
    debrief: {
      colleague: "تمام! حملنا المصروف بالإجمالي 25,000.00 وأثبتنا المستحقات المعلّقة 3,000.00 في 2020.",
      calm_lecturer: "يُثبت مصروف الرواتب بإجمالي الاستحقاق، بينما تُفصل المبالغ المؤجلة في حساب الالتزامات المستحقة. لاحظ أن ضرائب كسب العمل والتأمينات الفعلية تحتاج مراجعة القواعد المصرية المحدّثة.",
      direct_pro: "Dr 5020 25,000.00 | Cr 1020 22,000.00 + Cr 2020 3,000.00. Verify real statutory payroll tax/social insurance rules outside training.",
    },
    steps: [
      step(
        "sim_t13_s1",
        "2026-01-29",
        "ترحيل كشف الرواتب #PAY-2026-01",
        "Post payroll sheet #PAY-2026-01",
        doc(
          "PAY-2026-01",
          "PAY-2026-01",
          "كشف رواتب يناير 2026 — مبسط للتدريب",
          "January 2026 payroll sheet — simplified",
          "2026-01-29",
          "employee",
          "فريق عمل EMG Trading",
          2500000,
          2500000,
          [
            { descriptionAr: "صافي رواتب محوّلة بنكيًا", descriptionEn: "Net salaries wired by bank", amountMinor: 2200000 },
            { descriptionAr: "تأمينات اجتماعية مستحقة — حصة الموظفين 11% تدريبيًا (حساب 2080)", descriptionEn: "Social insurance payable — employees 11% (training) (2080)", amountMinor: 275000 },
            { descriptionAr: "ضريبة كسب العمل المستحقة — تقدير تدريبي (حساب 2085)", descriptionEn: "Payroll (salaries) tax payable — training estimate (2085)", amountMinor: 25000 },
          ],
          {
            paymentMethodAr: "تحويل بنكي + استحقاق مؤجل",
            stampAr: "معتمد تدريبيًا",
            notesAr: "ملاحظة قانونية: حساب ضريبة كسب العمل والتأمينات الاجتماعية الفعلية يتطلب مراجعة القوانين المصرية السارية والخبير المختص.",
          },
        ),
        "قيد يومية",
        [
          { accountCode: "5020", nameAr: "الرواتب", debitMinor: 2500000, creditMinor: 0 },
          { accountCode: "1020", nameAr: "البنك", debitMinor: 0, creditMinor: 2200000 },
          { accountCode: "2080", nameAr: "تأمينات اجتماعية مستحقة", debitMinor: 0, creditMinor: 275000 },
          { accountCode: "2085", nameAr: "ضريبة كسب العمل المستحقة", debitMinor: 0, creditMinor: 25000 },
        ],
        "إجمالي الرواتب 5020 مدين 25,000.00، البنك 1020 دائن 22,000.00 (الصافي)، والاستقطاعات 3,000.00 التزامات للجهات: 2080 تأمينات اجتماعية مستحقة دائن 2,750.00 + 2085 ضريبة كسب العمل المستحقة دائن 250.00 (ليست 2020 ولا 2030 ضريبة المخرجات).",
        "Dr Salaries 5020 25,000.00, Cr Bank 1020 22,000.00, Cr Accrued Expenses 2020 3,000.00.",
      ),
    ],
  },
  {
    id: "sim_t14",
    order: 14,
    dateISO: "2026-01-31",
    department: "fixed_assets",
    titleAr: "الإهلاك الشهري واستبعاد أصل ثابت",
    titleEn: "Monthly depreciation & asset disposal",
    descriptionAr: "احسب قسط إهلاك يناير بطريقة القسط الثابت، ثم سجّل بيع طابعة الليزر مع إثبات الخسارة.",
    descriptionEn: "Post January straight-line depreciation, then record the laser printer disposal and loss.",
    trailStage: "قيد يومية",
    intro: PHASE5B_INTRO,
    debrief: {
      colleague: "شغل عالي! قفلنا 1060 بالمدين في الاستبعاد فبقي صافي الأصول 47,200.00 بالضبط.",
      calm_lecturer: "عند استبعاد أصل ثابت يجب إلغاء كلٍّ من تكلفته التاريخية ومجمع إهلاكه. ملاحظة: في الأدلة الموسعة يُخصص حساب مستقل لخسارة الاستبعاد ضمن الفئة 5 بدلًا من 5060.",
      direct_pro: "Dep: 60k / 60m = 1,000.00. Disposal: Dr 1020 10,800 + Dr 1060 200 + Dr 5060 1,000 | Cr 1050 12,000.",
    },
    steps: [
      step(
        "sim_t14_s1",
        "2026-01-31",
        "قسط إهلاك يناير (#DEP-2026-01)",
        "January depreciation (#DEP-2026-01)",
        doc(
          "DEP-2026-01",
          "DEP-2026-01",
          "جدول الإهلاك الشهري — قسط ثابت",
          "Monthly depreciation schedule — straight line",
          "2026-01-31",
          undefined,
          undefined,
          100000,
          100000,
          [
            {
              descriptionAr: "أصول ثابتة 60,000.00 ÷ 60 شهرًا (5 سنوات)",
              descriptionEn: "Fixed assets 60,000.00 ÷ 60 months (5 yrs)",
              amountMinor: 100000,
            },
          ],
          { stampAr: "تسوية جردية", notesAr: "يشمل طابعة الليزر (12,000.00 ÷ 60 = 200.00 شهريًا)." },
        ),
        "قيد يومية",
        [
          { accountCode: "5050", nameAr: "مصروف الإهلاك", debitMinor: 100000, creditMinor: 0 },
          { accountCode: "1060", nameAr: "مجمع الإهلاك", debitMinor: 0, creditMinor: 100000 },
        ],
        "مصروف الإهلاك 5050 مدين 1,000.00، ومجمع الإهلاك (حساب عكسي) 1060 دائن 1,000.00.",
        "Dr Depreciation Expense 5050 1,000.00, Cr Accumulated Depreciation 1060 1,000.00.",
        { misconceptionId: "contra_account_wrong_side" },
      ),
      step(
        "sim_t14_s2",
        "2026-01-31",
        "بيع/استبعاد طابعة الليزر (#DISP-001)",
        "Laser printer disposal (#DISP-001)",
        doc(
          "DISP-001",
          "DISP-001",
          "محضر بيع واستبعاد أصل ثابت — طابعة ليزر",
          "Fixed asset disposal memo — laser printer",
          "2026-01-31",
          undefined,
          "مشتري معدات مكتبية",
          1200000,
          1080000,
          [
            { descriptionAr: "التكلفة التاريخية للطابعة (1050)", descriptionEn: "Historical cost (1050)", amountMinor: 1200000 },
            { descriptionAr: "مجمع إهلاك يناير للطابعة (1060)", descriptionEn: "Jan accumulated dep (1060)", amountMinor: -20000 },
            { descriptionAr: "صافي القيمة الدفترية = 11,800.00 | حصيلة البيع للبنك", descriptionEn: "NBV 11,800.00 | Bank proceeds", amountMinor: 1080000 },
          ],
          {
            paymentMethodAr: "تحويل بنكي",
            stampAr: "استبعاد",
            notesAr: "خسارة الاستبعاد = 11,800.00 − 10,800.00 = 1,000.00 تُسجل مدينًا في 4060 أرباح/خسائر استبعاد أصول (حساب مستقل غير تشغيلي، مثل درس الإهلاك والاستبعاد). فرضية تدريبية: بيع الأصل المستعمل في هذه المهمة معفى من ضريبة القيمة المضافة التدريبية، فلا ضريبة مخرجات على الحصيلة 10,800.00.",
          },
        ),
        "قيد يومية",
        [
          { accountCode: "1020", nameAr: "البنك", debitMinor: 1080000, creditMinor: 0 },
          { accountCode: "1060", nameAr: "مجمع الإهلاك", debitMinor: 20000, creditMinor: 0 },
          { accountCode: "4060", nameAr: "أرباح/خسائر استبعاد أصول", debitMinor: 100000, creditMinor: 0 },
          { accountCode: "1050", nameAr: "الأصول الثابتة", debitMinor: 0, creditMinor: 1200000 },
        ],
        "مجمع الإهلاك 1060 دائن بطبيعته؛ لذا عند إلغائه في الاستبعاد يُكتب **مدين** 200.00! والخسارة 1,000.00 مدين في 4060 أرباح/خسائر استبعاد أصول (وليس 5060).",
        "1060 is contra-credit by nature; on disposal you must DEBIT 1060 for 200.00!",
        { misconceptionId: "contra_account_wrong_side" },
      ),
    ],
  },
  {
    id: "sim_t15",
    order: 15,
    dateISO: "2026-01-31",
    department: "purchasing_ap",
    titleAr: "مختبر صندوق الوارد الفوضوي (3 مستندات ملغومة)",
    titleEn: "Messy Real-World Inbox Lab (3 trapped docs)",
    descriptionAr: "اكتشف الفاتورة المكررة، والناقصة، والمتعارضة وارفض تسجيلها بأسباب وملاحظات مهنية بدون أي قيد.",
    descriptionEn: "Catch the duplicate, incomplete, and mismatched documents and reject them with audit notes (no entries posted).",
    trailStage: "أرشفة",
    intro: PHASE5B_INTRO,
    debrief: {
      colleague: "عاش! المحاسب الشاطر مش بيسجّل أي ورقة وخلاص — بيحمي الدفاتر من الفواتير المكررة والناقصة.",
      calm_lecturer: "الرقابة القبلية على المستندات تمنع الأخطاء المكلفة قبل وصولها إلى دفتر اليومية.",
      direct_pro: "3/3 trapped documents rejected before posting. Audit trail preserved.",
    },
    steps: [
      step(
        "sim_t15_s1",
        "2026-01-31",
        "فحص ورفض 3 مستندات مشبوهة",
        "Inspect & reject 3 trapped docs",
        MESSY_INBOX_DOCS[0].document,
        "أرشفة",
        [],
        "لا تضغط تسجيل فوري — اختر سبب الرفض واكتب ملاحظة مهنية لا تقل عن 10 أحرف لكل مستند.",
        "Do not force-post — select the exact reason and write a professional note (10+ chars) for each doc.",
      ),
    ],
  },
  {
    id: "sim_t16",
    order: 16,
    dateISO: "2026-01-31",
    department: "reporting",
    titleAr: "اكتشف الخطأ في ميزان المراجعة المتوازن!",
    titleEn: "Find & fix the error in a balanced TB",
    descriptionAr: "ميزان المراجعة فرقُه 0.00 لكنه يخفي مصروف مرافق مصنّف خطأ كأصل ثابت (ERR-2026-01).",
    descriptionEn: "TB difference is 0.00, yet a utilities expense is misclassified as Fixed Asset (ERR-2026-01).",
    trailStage: "قيد يومية",
    intro: PHASE5B_INTRO,
    debrief: {
      colleague: "يا سلام! كده عرفنا إن توازن ميزان المراجعة مش كفاية، وصححنا الخطأ بقيد عكسي + قيد صحيح.",
      calm_lecturer: "التصحيح المهني يتم بإلغاء القيد الخاطئ بقيد عكسي موثق ثم إثبات القيد الصحيح مع مذكرة توضيحية للمدير.",
      direct_pro: "Identified ERR-2026-01 (asset_vs_expense) → reversed → rebooked Dr 5040 / Cr 1020 + manager memo.",
    },
    steps: [
      step(
        "sim_t16_s1",
        "2026-01-27",
        "تحديد، عكس، وتصحيح ERR-2026-01",
        "Identify, reverse & correct ERR-2026-01",
        doc(
          "ERR-2026-01",
          "ERR-2026-01",
          "مراجعة القيد ERR-2026-01 (تصنيف خاطئ)",
          "Audit review of ERR-2026-01",
          "2026-01-27",
          undefined,
          undefined,
          320000,
          320000,
          [
            { descriptionAr: "الخطأ المسجل: 1050 الأصول الثابتة مدين", descriptionEn: "Wrong debit: 1050 Fixed Assets", amountMinor: 320000 },
            { descriptionAr: "الصحيح: 5040 الكهرباء والمرافق مدين", descriptionEn: "Correct debit: 5040 Utilities Expense", amountMinor: 320000 },
          ],
          { stampAr: "مطلوب تصحيح", notesAr: "القيد الخاطئ: مدين 1050 / دائن 1020 بمبلغ 3,200.00 (الدفع من البنك صحيح، والتبويب خطأ). التصحيح: (1) تحديد الخطأ، (2) قيد عكسي فعلي ثم الصحيح مدين 5040 / دائن 1020 — أو قيد واحد يصحّح الأثر بالكامل (4 سطور مجمّعة أو إعادة تبويب مدين 5040 / دائن 1050)، (3) مذكرة مدير. الشرط: ألا يبقى 1050 مضخّمًا بعد الترحيل." },
        ),
        "قيد يومية",
        [
          { accountCode: "5040", nameAr: "الكهرباء والمرافق", debitMinor: 320000, creditMinor: 0 },
          { accountCode: "1020", nameAr: "البنك", debitMinor: 0, creditMinor: 320000 },
        ],
        "اعكس ERR-2026-01 بزر القيد العكسي ثم رحّل Dr 5040 / Cr 1020 بمبلغ 3,200.00 — أو، بدون زر العكس، رحّل القيد المجمّع (Dr 1020 / Cr 1050 + Dr 5040 / Cr 1020) أو إعادة التبويب Dr 5040 / Cr 1050. المصحّح يقبل أي حل يترك 1050 بلا تضخيم و5040 مدينًا بـ 3,200.00، واكتب مذكرة المدير.",
        "Reverse ERR-2026-01 first, then post Dr 5040 / Cr 1020 for 3,200.00 with a manager memo.",
      ),
    ],
  },
  {
    id: "sim_t17",
    order: 17,
    dateISO: "2026-01-31",
    department: "treasury_banks",
    titleAr: "مذكرة تسوية البنك التفاعلية",
    titleEn: "Interactive Bank Reconciliation Lab",
    descriptionAr: "طابق رصيد الدفتر (616,200.00) مع كشف البنك الدائن (628,800.00) للوصول إلى 620,800.00.",
    descriptionEn: "Reconcile book balance (616,200.00) to bank statement Cr balance (628,800.00) at 620,800.00.",
    trailStage: "تسوية بنكية",
    intro: PHASE5B_INTRO,
    debrief: {
      colleague: "تمام التمام! البنك والدفتر وصلوا لنفس الرقم 620,800.00 ومن غير ما نلمس الإيجار المعلق.",
      calm_lecturer: "بنود كشف البنك غير المسجلة فقط هي التي تحتاج قيود تسوية في الدفاتر، أما الشيكات والمدفوعات المعلقة فتعدل جانب البنك فقط.",
      direct_pro: "Adjusted Book 620,800.00 === Adjusted Bank 620,800.00 (diff 0.00). Unpresented rent left untouched.",
    },
    steps: [
      step(
        "sim_t17_s1",
        "2026-01-31",
        "تسوية بنكية — 31/01/2026",
        "Bank reconciliation — 31/01/2026",
        doc(
          "BNK-REC-01",
          "BNK-REC-01",
          "كشف حساب بنكي مختصر — يناير 2026",
          "Mock bank statement — Jan 2026",
          "2026-01-31",
          undefined,
          "بنك مصر التجاري (تدريبي)",
          62880000,
          62880000,
          [
            { descriptionAr: "صافي حركات متطابقة (Cleared)", descriptionEn: "Cleared base movements", amountMinor: 62420000 },
            { descriptionAr: "مصروفات بنكية مخصومة", descriptionEn: "Bank fees charged", amountMinor: -40000 },
            { descriptionAr: "إيداع مباشر من مكتب الأفق للتجهيزات", descriptionEn: "Direct deposit from Afaq", amountMinor: 500000 },
          ],
          { stampAr: "رصيد دائن", notesAr: "الرصيد في كشف البنك يظهر دائن (Cr) لأن وديعة الشركة التزام على البنك." },
        ),
        "تسوية بنكية",
        [],
        "رحّل قيد العمولات (400.00) والإيداع المباشر (5,000.00) فقط — ولا تعمل قيدًا للإيجار المعلق (8,000.00).",
        "Post adjustments for fees (400.00) and direct deposit (5,000.00) only — NEVER for unpresented rent (8,000.00).",
      ),
    ],
  },
  {
    id: "sim_t18",
    order: 18,
    dateISO: "2026-01-31",
    department: "reporting",
    titleAr: "إقفال شهر يناير والقوائم المالية والوسام",
    titleEn: "Month-end close, statements & badge",
    descriptionAr: "تحقق من 6 شروط جاهزية، نفّذ قيد الإقفال CL-2026-01، واقرأ القوائم المالية الختامية واحصل على الوسام.",
    descriptionEn: "Verify 6 close checks, post CL-2026-01, inspect post-close statements, and earn your badge.",
    trailStage: "أرشفة",
    intro: PHASE5B_INTRO,
    debrief: {
      colleague: "مبروك! كده خلصت محاكاة شهر كامل كاملة زي أي محاسب محترف في شركة تجارية حقيقية.",
      calm_lecturer: "تم إقفال الفترة 2026-01 وترحيل صافي الخسارة إلى الأرباح المحتجزة (3020) مع بقاء قائمة الدخل واضحة للتحليل.",
      direct_pro: "Period 2026-01 closed via CL-2026-01. BS balanced diff 0.00. Simulator badge earned.",
    },
    steps: [
      step(
        "sim_t18_s1",
        "2026-01-31",
        "إقفال الفترة 2026-01",
        "Close period 2026-01",
        doc(
          "CL-2026-01",
          "CL-2026-01",
          "مذكرة إقفال شهر يناير 2026",
          "January 2026 closing memo",
          "2026-01-31",
          undefined,
          "EMG Trading",
          0,
          0,
          [
            { descriptionAr: "تحويل أرصدة الفئة 4 و 5 إلى الأرباح المحتجزة 3020", descriptionEn: "Close categories 4 & 5 into Retained Earnings 3020", amountMinor: 0 },
          ],
          { stampAr: "إقفال شهري", notesAr: "الإقفال هنا مباشر من حسابات الفئتين 4 و5 إلى 3020 الأرباح المحتجزة في قيد واحد (CL-2026-01) — النتيجة نفسها لو مرّت على 3050 ملخص الدخل (حساب موسّع تستخدمه دروس شركات الأشخاص)، لكن الخطوة الوسيطة لا تضيف هنا إلا قيدًا إضافيًا. بعد الإقفال يُمنع الترحيل داخل 2026-01، بينما تظل مبيعات وخسارة يناير ظاهرة في قائمة الدخل." },
        ),
        "أرشفة",
        [],
        "أكمل بنود التحقق الستة ثم اضغط إقفال الفترة وترحيل قيد CL-2026-01.",
        "Complete all 6 checklist items then click Close 2026-01 & post CL-2026-01.",
      ),
    ],
  },
];

export const ALL_SIMULATOR_TASK_IDS_1_TO_18 = [
  "sim_t01",
  "sim_t02",
  "sim_t03",
  "sim_t04",
  "sim_t05",
  "sim_t06",
  "sim_t07",
  "sim_t08",
  "sim_t09",
  "sim_t10",
  "sim_t11",
  "sim_t12",
  "sim_t13",
  "sim_t14",
  "sim_t15",
  "sim_t16",
  "sim_t17",
  "sim_t18",
] as const;
