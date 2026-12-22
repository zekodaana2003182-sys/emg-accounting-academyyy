/* ==========================================================================
   EMG Accounting Academy — First 30 Days & Anti-Anxiety Hub (Phase 1B)
   Tone-aware first-month roadmap, universal 4-step document workflow,
   "normal vs red line" anxiety compass, and theory↔desk translator.
   ========================================================================== */

import type { ToneCopy } from "./onboardingContent";

export interface FirstMonthCheckpoint {
  id: string;
  labelAr: string;
}

export interface FirstMonthWeek {
  id: string;
  week: string;
  titleAr: string;
  titleEn: string;
  goalAr: string;
  checkpoints: FirstMonthCheckpoint[];
  questionsAr: string[];
  tip: ToneCopy;
}

export interface FirstMonthDocument {
  id: string;
  labelAr: string;
  labelEn: string;
  steps: { step: number; titleAr: string; detailAr: string }[];
}

export interface AnxietyItem {
  id: string;
  textAr: string;
  textEn: string;
}

export interface TheoryDeskCard {
  id: string;
  theoryAr: string;
  theoryEn: string;
  deskAr: string;
  deskEn: string;
  noteAr: string;
}

/* --------------------------------------------------------------------------
   1. First 30 days roadmap — 4 calm week stages
   -------------------------------------------------------------------------- */

export const FIRST_MONTH_WEEKS: FirstMonthWeek[] = [
  {
    id: "week1",
    week: "الأسبوع 1",
    titleAr: "الاستلام والمراقبة والفهم",
    titleEn: "Handover, observation & understanding",
    goalAr:
      "تفهم مكانك في الفريق، وتستلم الأرشيف وصلاحياتك، وتشوف أول قيد يتعمل أمامك.",
    checkpoints: [
      { id: "w1-c1", labelAr: "استلمت الأرشيف والمستندات المعلقة" },
      { id: "w1-c2", labelAr: "عرفت الحسابات الأساسية (1010 / 1020 / 1030)" },
      { id: "w1-c3", labelAr: "سجلت أول قيد تحت متابعة المحاسب الأول" },
    ],
    questionsAr: [
      "مين اللي بيراجع القيود قبل النشر؟",
      "إيه المستندات الناقصة في الأرشيف؟",
      "إيه الصلاحيات الممنوحة لي؟",
    ],
    tip: {
      colleague: "خليك هادي في أول أسبوع؛ اللي بتسأل عنه كويس أهون من غلط يتكلف وقت.",
      calm_lecturer:
        "فهم العملية قبل السرعة يحميك من أخطاء تتكرر. اطلب دليل الخطوات المكتوبة.",
      direct_pro: "First week = access + handover + one supervised entry.",
    },
  },
  {
    id: "week2",
    week: "الأسبوع 2",
    titleAr: "مستندات متكررة وقيود بسيطة",
    titleEn: "Recurring documents & simple entries",
    goalAr:
      "تتعامل مع الفواتير والإيصالات المتكررة، وتعمل قيود بسيطة بدون أخطاء.",
    checkpoints: [
      { id: "w2-c1", labelAr: "طابقت فاتورة شراء مع أمر الشراء" },
      { id: "w2-c2", labelAr: "سجلت إيصال قبض وإيصال صرف" },
      { id: "w2-c3", labelAr: "أرشف المستندات في مكانها الصحيح" },
    ],
    questionsAr: [
      "إيه قواعد أرشفة الفواتير؟",
      "مين يراجع القيد قبل النشر؟",
      "إيه الفرق بين المصروف والأصل الثابت؟",
    ],
    tip: {
      colleague: "ابدأ بالفواتير الصغيرة وارجع ليها قبل ما تكبر؛ دي أسهل تدريب.",
      calm_lecturer:
        "المستند الصحيح قبل القيد الصحيح. لا تُسجّل مستندًا غير مكتمل.",
      direct_pro: "Check document completeness before every entry.",
    },
  },
  {
    id: "week3",
    week: "الأسبوع 3",
    titleAr: "المطابقات اليومية",
    titleEn: "Daily reconciliations",
    goalAr:
      "تطابق البنك والموردين والعملاء، وتبلغ بأي فرق بسرعة وبدون تجميل.",
    checkpoints: [
      { id: "w3-c1", labelAr: "طابقت كشف البنك مع رصيد 1020" },
      { id: "w3-c2", labelAr: "راجعت كشف الموردين والعملاء" },
      { id: "w3-c3", labelAr: "كتبت تقرير فرق صغير وأرسلته" },
    ],
    questionsAr: [
      "إيه خطوات تسوية البنك؟",
      "مين يستلم تقرير الفرق؟",
      "إيه المستند المطلوب للتسوية؟",
    ],
    tip: {
      colleague: "لو لقيت فرق، ابعه على طول مع المستند. السكوت عنه هو الغلط.",
      calm_lecturer:
        "التسوية عمل وقائي؛ الإبلاغ المبكر عن الفرق يمنع تكوين أخطاء متراكمة.",
      direct_pro: "Report variances immediately with supporting documents.",
    },
  },
  {
    id: "week4",
    week: "الأسبوع 4",
    titleAr: "المشاركة في تقفيل الشهر",
    titleEn: "Participating in the monthly close",
    goalAr:
      "تشارك في تجهيز الإقفال وتتأكد إن الأرصدة متوازنة والملفات مرتبة.",
    checkpoints: [
      { id: "w4-c1", labelAr: "ساعدت في تجهيز ميزان المراجعة" },
      { id: "w4-c2", labelAr: "طابقت أرصدة الحسابات الكبيرة" },
      { id: "w4-c3", labelAr: "أرخت ملفات الإقفال" },
    ],
    questionsAr: [
      "إيه المستندات المطلوبة للإقفال؟",
      "مين يعتمد الإقفال؟",
      "إيه التسويات المعلقة؟",
    ],
    tip: {
      colleague: "آخر الشهر بيضغط، خليك منظم: ملف لكل حساب وكل مستند في مكانه.",
      calm_lecturer:
        "الإقفال الناجح يعتمد على ترتيب مستمر. لا تترك التسويات لآخر يوم.",
      direct_pro: "Close early: reconcile during the month, not on the last day.",
    },
  },
];

/* --------------------------------------------------------------------------
   2. Universal 4-step workflow + 5 everyday documents
   -------------------------------------------------------------------------- */

export const UNIVERSAL_WORKFLOW_STEPS = [
  { step: 1, titleAr: "افحص", titleEn: "Inspect" },
  { step: 2, titleAr: "طابق", titleEn: "Match" },
  { step: 3, titleAr: "سجّل", titleEn: "Record" },
  { step: 4, titleAr: "اختم وأرشف", titleEn: "Close & archive" },
] as const;

export const FIRST_MONTH_DOCUMENTS: FirstMonthDocument[] = [
  {
    id: "supplier_invoice",
    labelAr: "فاتورة شراء مورد",
    labelEn: "Supplier purchase invoice",
    steps: [
      { step: 1, titleAr: "افحص", detailAr: "تأكد من بيانات المورد ورقم الفاتورة والتاريخ والمبلغ." },
      { step: 2, titleAr: "طابق", detailAr: "مطابقة 3-way: أمر الشراء + إشعار الاستلام + الفاتورة." },
      { step: 3, titleAr: "سجّل", detailAr: "مدين المخزون 1040 ودائن الموردين 2010." },
      { step: 4, titleAr: "اختم وأرشف", detailAr: "اربط الفاتورة بأمر الشراء وGRN، وأرشفها في ملف المورد." },
    ],
  },
  {
    id: "cash_receipt_payment",
    labelAr: "إيصال قبض / صرف",
    labelEn: "Cash receipt / payment voucher",
    steps: [
      { step: 1, titleAr: "افحص", detailAr: "تأكد من توقيع المستلم/المدفوع له والرقم والمبلغ." },
      { step: 2, titleAr: "طابق", detailAr: "طابق المبلغ مع كشف الصندوق أو البنك." },
      { step: 3, titleAr: "سجّل", detailAr: "قبض: مدين الصندوق 1010 ودائن العملاء 1030. صرف: دائن الصندوق 1010 ومدين المصروف 5060." },
      { step: 4, titleAr: "اختم وأرشف", detailAr: "أرفق الإيصال بالقيود ووقّعه." },
    ],
  },
  {
    id: "incoming_outgoing_cheque",
    labelAr: "شيك وارد / صادر",
    labelEn: "Incoming / outgoing cheque",
    steps: [
      { step: 1, titleAr: "افحص", detailAr: "تأكد من تاريخ الشيك وتوقيعه ورقم الحساب." },
      { step: 2, titleAr: "طابق", detailAr: "طابق الشيك الوارد مع الفاتورة، والصادر مع أمر الصرف." },
      { step: 3, titleAr: "سجّل", detailAr: "وارد: مدين أوراق القبض 1035 ودائن العملاء 1030. صادر: مدين الموردين 2010 ودائن أوراق الدفع 2015." },
      { step: 4, titleAr: "اختم وأرشف", detailAr: "سجّل الشيك في دفتر الشيكات وأرشفه مع مستند الصرف." },
    ],
  },
  {
    id: "petty_cash_reconciliation",
    labelAr: "كشف تسوية عُهدة",
    labelEn: "Petty cash reconciliation",
    steps: [
      { step: 1, titleAr: "افحص", detailAr: "تأكد من عدد الإيصالات والمبالغ." },
      { step: 2, titleAr: "طابق", detailAr: "طابق الإيصالات مع الرصيد المتبقي في 1011." },
      { step: 3, titleAr: "سجّل", detailAr: "قيد تجديد العُهد: مدين 1011 ودائن الصندوق 1010." },
      { step: 4, titleAr: "اختم وأرشف", detailAr: "توقيع أمين العُهد + محضر جرد." },
    ],
  },
  {
    id: "bank_transfer_notice",
    labelAr: "إشعار تحويل بنكي",
    labelEn: "Bank transfer notice",
    steps: [
      { step: 1, titleAr: "افحص", detailAr: "تأكد من اسم البنك والمبلغ والتاريخ." },
      { step: 2, titleAr: "طابق", detailAr: "طابق الإشعار مع كشف البنك." },
      { step: 3, titleAr: "سجّل", detailAr: "تحويل وارد: مدين البنك 1020. صادر: دائن البنك 1020." },
      { step: 4, titleAr: "اختم وأرشف", detailAr: "أرشفه مع كشف البنك." },
    ],
  },
];

/* --------------------------------------------------------------------------
   3. Anxiety Compass — normal vs red line
   -------------------------------------------------------------------------- */

export const ANXIETY_NORMAL: AnxietyItem[] = [
  { id: "n1", textAr: "سؤالك سؤال في أول يوم — ده طبيعي ويظهر جدّية.", textEn: "Asking a question on your first day is normal and shows seriousness." },
  { id: "n2", textAr: "نسيان اختصار في Excel في أول أسبوع — طبيعي بيتدرب.", textEn: "Forgetting an Excel shortcut in week one is normal and learnable." },
  { id: "n3", textAr: "بطء إدخال البيانات في أول أسبوع — طبيعي مع التدريب.", textEn: "Slow data entry in week one is normal with practice." },
  { id: "n4", textAr: "تسجيل مصروف بسيط على حساب غلط واتصحح بالقيد العكسي — طبيعي.", textEn: "Recording a minor expense to the wrong account and correcting it with a reversing entry is normal." },
  { id: "n5", textAr: "مراجعة الحسابات مرتين — دليل حرص مش قلق.", textEn: "Double-checking accounts shows care, not anxiety." },
  { id: "n6", textAr: "طلب توضيح إضافي من المحاسب الأول — طبيعي جدًا.", textEn: "Asking for extra clarification from the senior accountant is completely normal." },
];

export const ANXIETY_RED_LINE: AnxietyItem[] = [
  { id: "r1", textAr: "صرف نقدي أو شيك بدون إذن صرف موقع — ممنوع فورًا.", textEn: "Cash or cheque payment without a signed voucher — stop immediately." },
  { id: "r2", textAr: "استلام عُهد أو صندوق بدون جرد موقع — ممنوع فورًا.", textEn: "Receiving petty cash or the safe without a signed count — stop immediately." },
  { id: "r3", textAr: "توقيع أرصدة لم تطابقها — ممنوع فورًا.", textEn: "Signing balances you did not verify — stop immediately." },
  { id: "r4", textAr: "حذف أو إخفاء قيد منشور بدل القيد العكسي — ممنوع فورًا.", textEn: "Deleting or hiding a posted entry instead of reversing it — stop immediately." },
  { id: "r5", textAr: "إخفاء فرق نقدي أو خطأ — ممنوع فورًا.", textEn: "Hiding a cash variance or a mistake — stop immediately." },
  { id: "r6", textAr: "مشاركة بيانات الشركة الحقيقية خارج القنوات المعتمدة — ممنوع فورًا.", textEn: "Sharing real company data outside approved channels — stop immediately." },
];

/* --------------------------------------------------------------------------
   4. Theory ↔ Desk translator
   -------------------------------------------------------------------------- */

export const THEORY_DESK_CARDS: TheoryDeskCard[] = [
  {
    id: "credit_purchase",
    theoryAr: "قيد مشتريات آجلة",
    theoryEn: "Credit purchase entry",
    deskAr: "3-way match: PO + GRN + Invoice قبل القيد",
    deskEn: "3-way match: PO + GRN + Invoice before posting",
    noteAr: "المستندات الثلاثة تحميك من دفع فاتورة غلط.",
  },
  {
    id: "bank_reconciliation",
    theoryAr: "مذكرة تسوية البنك",
    theoryEn: "Bank reconciliation",
    deskAr: "خط سطر بسطر بين كشف البنك ورصيد 1020",
    deskEn: "Line-by-line bank statement vs 1020",
    noteAr: "الفرق بيتكتب في تقرير تسوية.",
  },
  {
    id: "depreciation_entry",
    theoryAr: "قيد الإهلاك الشهري",
    theoryEn: "Monthly depreciation entry",
    deskAr: "سجل الأصول → كشف الإهلاك → قيد ملخص",
    deskEn: "Fixed asset schedule → monthly summary entry",
    noteAr: "مجمع الإهلاك 1060 ينقص الأصول.",
  },
  {
    id: "petty_cash_settlement",
    theoryAr: "تسوية العُهدة",
    theoryEn: "Petty cash settlement",
    deskAr: "1011: إيصالات + رصيد متبقي + تجديد",
    deskEn: "1011: receipts + balance + replenishment",
    noteAr: "العُهد لازم يطابق المحضر الموقّع.",
  },
];

export const FIRST_MONTH_INTRO: ToneCopy = {
  colleague: "أول شهر في شغل جديد؟ هنخفّف عليك: أول 30 يوم مقسّمين بأربع مراحل، وكل خطوة عندك هنا.",
  calm_lecturer:
    "الأول 30 يوم نهدف إلى الفهم والانتظام: استلام، مستندات متكررة، مطابقات، ثم إقفال. كل مرحلة لها خطوات تحقق واضحة.",
  direct_pro: "30-day plan: Week 1 access · Week 2 documents · Week 3 reconciliations · Week 4 close.",
};
