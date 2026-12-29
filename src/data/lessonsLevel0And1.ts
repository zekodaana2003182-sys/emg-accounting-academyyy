/* ==========================================================================
   ZeroSum — Level 0 & 1 New Lessons (Phase 6A)
   Three complete LessonDefinition entries:
   - lesson_0_daily_math (Level 0, order 2)
   - lesson_1_coa_documents (Level 1, order 5)
   - lesson_1_principles (Level 1, order 6)
   All tones (colleague / calm_lecturer / direct_pro), real glossary tokens,
   and crisp customNoteAr on wrong options. Zero TODO stubs.
   ========================================================================== */

import type { LessonDefinition } from "../types/lesson";

const TRAINING_VAT_NOTE_AR =
  "نسبة تدريبية افتراضية وليست تحديدًا للمعاملة الضريبية القانونية";

export const LESSONS_LEVEL_0_AND_1_EXTRA: LessonDefinition[] = [
  /* ------------------------------------------------------------------------
     Lesson 2 (Level 0 · order 2) — Everyday Accounting Math
     ------------------------------------------------------------------------ */
  {
    id: "lesson_0_daily_math",
    level: 0,
    order: 2,
    skillId: "skill_l0_daily_math",
    skillTitleAr: "رياضيات المحاسبة اليومية",
    skillTitleEn: "Everyday Accounting Math",
    titleAr: "رياضيات المحاسبة اليومية",
    titleEn: "Everyday Accounting Math",
    estimatedMinutes: 9,
    prerequisites: ["lesson_0_profit_cash"],
    objectivesAr: [
      "تحسب الخصم التجاري أولًا قبل إضافة أي ضريبة تدريبية (14%).",
      "تستخرج الصافي من المبلغ الشامل بالقسمة على 1.14 وليس بالضرب في 0.86.",
      "تحسب [[profit_vs_cash|مجمل الربح]] وهامش الربح من صافي الإيراد وليس من الإجمالي الشامل.",
    ],
    objectivesEn: [
      "Apply trade discount first before adding any training tax (14%).",
      "Extract net amount from tax-inclusive totals by dividing by 1.14, never multiplying by 0.86.",
      "Compute gross profit and margin from net revenue, not tax-inclusive totals.",
    ],
    intro: {
      colleague: `في الشغل اليومي بتقابلك فواتير عليها خصم ونسبة ضريبة تدريبية 14% (${TRAINING_VAT_NOTE_AR}). النهارده هنظبط حسبتها بسرعة ومن غير لخبطة القسمة والضرب.`,
      calm_lecturer: `تعتمد الفواتير التجارية اليومية على ترتيب رياضي دقيق: الخصم التجاري أولًا، ثم الضريبة التدريبية 14% (${TRAINING_VAT_NOTE_AR}). كما يجب استخراج الصافي بالقسمة على 1.14 عند إعطاء المبلغ الشامل.`,
      direct_pro: `Order of operations: Subtotal → less discount → Net → plus 14% training VAT (${TRAINING_VAT_NOTE_AR}) = Total. Reverse: Net = Gross ÷ 1.14.`,
    },
    corePointsAr: [
      "الترتيب الصحيح للفاتورة: الإجمالي قبل الخصم ← طرح الخصم = الصافي ← إضافة 14% = الإجمالي النهائي.",
      `ملاحظة مهمة: نسبة 14% هنا هي ${TRAINING_VAT_NOTE_AR}.`,
      "لاستخراج الصافي من مبلغ شامل 14%: الصافي = المبلغ الشامل ÷ 1.14 (والضريبة = الشامل − الصافي).",
      "خطأ شائع جدًا: الضرب في 0.86 أو 0.14 مباشرة على المبلغ الشامل يعطي رقمًا خاطئًا لأن النسبة محسوبة على الصافي.",
      "هامش مجمل الربح = (مجمل الربح ÷ صافي الإيراد) × 100 — بعد استبعاد الضريبة من [[revenue_expenses|الإيراد]].",
    ],
    corePointsEn: [
      "Correct invoice order: Gross subtotal − discount = Net; Net + 14% = Final total.",
      "Important note: 14% here is a hypothetical training rate, not a determination of legal tax treatment.",
      "Extracting net from a 14%-inclusive amount: Net = Inclusive ÷ 1.14; Tax = Inclusive − Net.",
      "Common trap: multiplying an inclusive amount by 0.86 or 0.14 yields the wrong net and tax.",
      "Gross margin = (Gross Profit ÷ Net Revenue) × 100, always excluding tax from revenue.",
    ],
    deskBridge: {
      studiedAr: "النسب المئوية، الخصم التجاري، واستخراج الصافي من المبلغ الشامل.",
      inOfficeAr:
        "لما المورد يبعتلك عرض سعر شامل 14% أو فاتورة عليها خصم 5%، لازم تراجع كل رقم بالآلة الحاسبة قبل ما تسجل القيد أو تعتمد الصرف.",
      documentHintAr:
        `عرض السعر + فاتورة المورد + أمر الشراء. (${TRAINING_VAT_NOTE_AR}).`,
      mistakeToAvoidAr:
        "ضرب المبلغ الشامل في 0.86 لاستخراج الصافي بدل القسمة على 1.14.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "تخيل المبلغ الصافي = 100 قرش، وحطينا عليه 14 قرش ضريبة تدريبية فبقى 114 قرش. لو معاك الـ 114 وعايز ترجع للـ 100 لازم تقسم على 1.14 مش تشيل 14% من الـ 114!",
        calm_lecturer:
          "النسبة المئوية تُحسب من قاعدة الأساس (100%). بعد إضافة 14% يصبح الإجمالي 114% من الصافي، ولذلك فإن الرجوع للأساس يتم بالقسمة على 1.14.",
        direct_pro:
          "Gross = 1.14 × Net. Therefore Net = Gross ÷ 1.14. Taking 14% of Gross discounts the tax portion too.",
      },
      simplerExample: {
        colleague:
          `فاتورة بـ 114.00 شاملة 14% (${TRAINING_VAT_NOTE_AR}): لو قسمت 114 ÷ 1.14 يطلع الصافي 100.00 والضريبة 14.00 بالظبط.`,
        calm_lecturer:
          "مبلغ شامل 114.00 ÷ 1.14 = صافي 100.00 وضريبة تدريبية 14.00. أما 114 × 0.86 = 98.04 وهو رقم غير صحيح.",
        direct_pro:
          "114.00 ÷ 1.14 = 100.00 Net + 14.00 VAT. Trap: 114.00 × 0.86 = 98.04 (wrong).",
      },
      stepByStep: {
        colleague: [
          "اضرب الكمية في سعر الوحدة عشان تجيب الإجمالي المبدئي.",
          "اطرح نسبة الخصم عشان توصل للصافي بعد الخصم.",
          "لو عايز الإجمالي الشامل اضرب الصافي × 1.14.",
          "لو معاك الإجمالي الشامل وعايز الصافي اقسم ÷ 1.14.",
        ],
        calm_lecturer: [
          "احسب قيمة البضاعة قبل الخصم (الكمية × السعر).",
          "احسب قيمة الخصم التجاري واطرحه للوصول إلى الصافي.",
          `احسب الضريبة التدريبية 14% على الصافي (${TRAINING_VAT_NOTE_AR}).`,
          "تحقق دائمًا: الصافي + الضريبة = الإجمالي النهائي.",
        ],
        direct_pro: [
          "1. Qty × Unit Price = Subtotal.",
          "2. Subtotal × (1 − Discount%) = Net.",
          "3. Net × 1.14 = Inclusive Total (or Inclusive ÷ 1.14 = Net).",
          "4. Gross Profit = Net Revenue − COGS.",
        ],
      },
      impactTable: [
        {
          label: "الخصم التجاري قبل الضريبة",
          effect: "down",
          note: "يخفض الوعاء (الصافي) قبل حساب أي ضريبة تدريبية أو [[revenue_expenses|إيراد]].",
        },
        {
          label: "إضافة 14% (تدريبية)",
          effect: "up",
          note: `ترفع إجمالي الفاتورة المستحق، لكن لا تُعد إيرادًا للشركة (${TRAINING_VAT_NOTE_AR}).`,
        },
        {
          label: "استخراج الصافي ÷ 1.14",
          effect: "none",
          note: "يعيد فصل الإيراد الصافي عن الضريبة التدريبية بدقة تامة.",
        },
      ],
    },
    workedExample: {
      titleAr: "فاتورة لابتوبات مع خصم 5% وضريبة تدريبية 14%",
      scenarioLines: [
        "اشترى عميل 10 أجهزة بسعر 10,000.00 للجهاز الواحد.",
        "يوجد خصم تجاري 5% على إجمالي الأجهزة.",
        `تُضاف ضريبة تدريبية 14% على الصافي (${TRAINING_VAT_NOTE_AR}).`,
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "الإجمالي قبل الخصم",
          detailAr: "10 × 10,000.00 = 100,000.00.",
          visualTag: "100,000.00",
        },
        {
          stepNumber: 2,
          titleAr: "طرح الخصم التجاري 5%",
          detailAr:
            "الخصم = 100,000.00 × 0.05 = 5,000.00. الصافي بعد الخصم = 100,000.00 − 5,000.00 = 95,000.00.",
          visualTag: "−5%",
        },
        {
          stepNumber: 3,
          titleAr: "إضافة الضريبة التدريبية 14%",
          detailAr: `95,000.00 × 0.14 = 13,300.00 (${TRAINING_VAT_NOTE_AR}).`,
          visualTag: "+14%",
        },
        {
          stepNumber: 4,
          titleAr: "الإجمالي النهائي للفاتورة",
          detailAr: "95,000.00 + 13,300.00 = 108,300.00.",
          visualTag: "108,300.00",
        },
      ],
      verificationAr:
        "تحقق عكسي: 108,300.00 ÷ 1.14 = 95,000.00 الصافي | 108,300.00 − 95,000.00 = 13,300.00 الضريبة التدريبية ✓.",
    },
    fadedExample: {
      promptAr: `إيصال بيع إجماليه 11,400.00 شامل ضريبة تدريبية 14% (${TRAINING_VAT_NOTE_AR}). كم الصافي وكم قيمة الضريبة التدريبية؟`,
      givenSummaryLines: [
        "المبلغ الشامل = 11,400.00.",
        `نسبة الضريبة التدريبية = 14% (${TRAINING_VAT_NOTE_AR}).`,
        "المطلوب: فصل الصافي عن الضريبة التدريبية.",
      ],
      missingLabelAr: "الصافي والضريبة التدريبية",
      options: [
        {
          id: "A",
          labelAr: "الصافي 10,000.00 | الضريبة التدريبية 1,400.00",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "الصافي 9,804.00 | الضريبة التدريبية 1,596.00",
          isCorrect: false,
          customNoteAr:
            "إنت ضربت 11,400.00 × 0.86 — وده فخ شائع! الضريبة محسوبة على الصافي مش على الشامل، فلازم تقسم ÷ 1.14.",
        },
        {
          id: "C",
          labelAr: "الصافي 11,400.00 | الضريبة التدريبية 1,596.00",
          isCorrect: false,
          customNoteAr:
            "المبلغ 11,400.00 شامل الضريبة أصلًا، فما ينفعش نضيف عليه 1,596.00 مرة تانية.",
        },
        {
          id: "D",
          labelAr: "الصافي 10,200.00 | الضريبة التدريبية 1,200.00",
          isCorrect: false,
          customNoteAr:
            "14% من 10,200.00 تساوي 1,428.00 مش 1,200.00 — جرّب القسمة الدقيقة: 11,400.00 ÷ 1.14.",
        },
      ],
      solutionExplain: {
        colleague: `الصافي = 11,400.00 ÷ 1.14 = 10,000.00، والضريبة التدريبية = 11,400.00 − 10,000.00 = 1,400.00 (${TRAINING_VAT_NOTE_AR}).`,
        calm_lecturer: `باستخدام معادلة استخراج الصافي: 11,400.00 ÷ 1.14 = 10,000.00 صافي، ويبقى 1,400.00 ضريبة تدريبية. للتحقق: 10,000.00 × 1.14 = 11,400.00 (${TRAINING_VAT_NOTE_AR}).`,
        direct_pro: `Net = 11,400.00 ÷ 1.14 = 10,000.00; Training VAT = 1,400.00 (${TRAINING_VAT_NOTE_AR}). Check: 10,000.00 × 1.14 = 11,400.00.`,
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l0_dm_discount_vat",
        titleAr: "فاتورة كراسي مع خصم 10% وضريبة تدريبية 14%",
        scenarioAr: `اشترت الشركة 4 كراسي مكتبية بسعر 2,500.00 للكرسي الواحد، بخصم تجاري 10%، ثم ضريبة تدريبية 14% (${TRAINING_VAT_NOTE_AR}). احسب الصافي والإجمالي النهائي.`,
        hintAr:
          "احسب 4 × 2,500.00 أولًا، ثم اطرح 10% للوصول للصافي، ثم اضرب الصافي × 1.14.",
        options: [
          {
            id: "A",
            labelAr: "الصافي 9,000.00 | الإجمالي 10,260.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "الصافي 9,000.00 | الإجمالي 10,400.00",
            isCorrect: false,
            customNoteAr:
              "حسبت 14% على الـ 10,000.00 قبل الخصم (1,400.00)، لكن الضريبة التدريبية تُحسب على الصافي 9,000.00 = 1,260.00.",
          },
          {
            id: "C",
            labelAr: "الصافي 10,000.00 | الإجمالي 11,400.00",
            isCorrect: false,
            customNoteAr:
              "نسيت تطرح الخصم التجاري 10% (1,000.00) قبل حساب الضريبة التدريبية.",
          },
          {
            id: "D",
            labelAr: "الصافي 8,600.00 | الإجمالي 10,260.00",
            isCorrect: false,
            customNoteAr:
              "10% من 10,000.00 هي 1,000.00 فيكون الصافي 9,000.00، وليس 8,600.00.",
          },
        ],
        verificationLines: [
          "4 × 2,500.00 = 10,000.00 قبل الخصم.",
          "الخصم 10% = 1,000.00 ← الصافي = 9,000.00.",
          `الضريبة التدريبية 14% × 9,000.00 = 1,260.00 ← الإجمالي = 10,260.00 (${TRAINING_VAT_NOTE_AR}).`,
        ],
        praise: {
          colleague:
            "ممتاز! طرحت الخصم الأول وطلعت الصافي 9,000.00، وبعدين ضفت 14% فبقى الإجمالي 10,260.00.",
          calm_lecturer:
            "إجابة دقيقة: تطبيق الخصم التجاري أولًا يعطي صافيًا قدره 9,000.00 وإجماليًا شامل الضريبة التدريبية 10,260.00.",
          direct_pro:
            "Correct. 10,000.00 − 10% = 9,000.00 Net; 9,000.00 × 1.14 = 10,260.00 Total.",
        },
      },
      {
        contextId: "ctx_l0_dm_gross_to_net_margin",
        titleAr: "استخراج صافي الإيراد ومجمل الربح من فاتورة شاملة",
        scenarioAr: `بعنا طابعة بمبلغ 5,700.00 شامل ضريبة تدريبية 14% (${TRAINING_VAT_NOTE_AR})، وكانت تكلفتها علينا 3,500.00. احسب صافي الإيراد ومجمل الربح.`,
        hintAr:
          "استخرج صافي الإيراد بقسمة 5,700.00 ÷ 1.14 أولًا، ثم اطرح التكلفة 3,500.00.",
        options: [
          {
            id: "A",
            labelAr: "صافي الإيراد 5,000.00 | مجمل الربح 1,500.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "صافي الإيراد 5,700.00 | مجمل الربح 2,200.00",
            isCorrect: false,
            misconceptionId: "cash_equals_revenue",
            customNoteAr:
              "دخلت الضريبة التدريبية (700.00) ضمن الإيراد والربح! الضريبة ليست إيرادًا للشركة ولا تزيد الربح.",
          },
          {
            id: "C",
            labelAr: "صافي الإيراد 4,902.00 | مجمل الربح 1,402.00",
            isCorrect: false,
            customNoteAr:
              "ضربت 5,700.00 × 0.86 بدل القسمة ÷ 1.14، فطلع الصافي أقل من الحقيقي بـ 98.00.",
          },
          {
            id: "D",
            labelAr: "صافي الإيراد 5,000.00 | مجمل الربح 5,000.00",
            isCorrect: false,
            misconceptionId: "forgot_cogs_perpetual",
            customNoteAr:
              "نسيت تطرح تكلفة الطابعة (3,500.00) من صافي الإيراد عشان توصل لمجمل الربح.",
          },
        ],
        verificationLines: [
          "صافي الإيراد = 5,700.00 ÷ 1.14 = 5,000.00 (الضريبة التدريبية = 700.00).",
          "مجمل الربح = 5,000.00 − 3,500.00 = 1,500.00.",
          "هامش مجمل الربح = (1,500.00 ÷ 5,000.00) × 100 = 30.00% ✓.",
        ],
        praise: {
          colleague:
            "برافو! شلت الضريبة صح بالقسمة على 1.14 ووصلت لصافي إيراد 5,000.00 ومجمل ربح 1,500.00 (هامش 30.00%).",
          calm_lecturer:
            "إجابة صحيحة: صافي الإيراد 5,000.00 بعد استبعاد الضريبة التدريبية، ومجمل الربح 1,500.00 بهامش 30.00%.",
          direct_pro:
            "Correct. Net Revenue = 5,700.00 ÷ 1.14 = 5,000.00. Gross Profit = 1,500.00 (30.00% margin).",
        },
      },
    ],
    summary: {
      colleague: `كده ظبطت أهم 3 حسابات يومية: الخصم قبل الضريبة، استخراج الصافي ÷ 1.14 مش × 0.86، وهامش الربح من الصافي دايمًا. (${TRAINING_VAT_NOTE_AR}).`,
      calm_lecturer: `خلاصة الدرس: الخصم التجاري يُطرح أولًا، والصافي يُستخرج من المبلغ الشامل بالقسمة على 1.14، ومجمل الربح يُقاس من صافي الإيراد. (${TRAINING_VAT_NOTE_AR}).`,
      direct_pro: `Discount before VAT. Gross ÷ 1.14 = Net (never × 0.86). Margin = (Net − COGS) ÷ Net. (${TRAINING_VAT_NOTE_AR}).`,
    },
    relatedCoaCodes: ["4010", "4030", "5010", "5015", "2030", "2031"],
    relatedGlossaryIds: ["revenue_expenses", "cogs", "profit_vs_cash"],
    autoSearchQuery:
      "حساب الخصم التجاري واستخراج الضريبة من المبلغ الشامل محاسبة",
  },

  /* ------------------------------------------------------------------------
     Lesson 5 (Level 1 · order 5) — Chart of Accounts & Source Documents
     ------------------------------------------------------------------------ */
  {
    id: "lesson_1_coa_documents",
    level: 1,
    order: 5,
    skillId: "skill_l1_coa_docs",
    skillTitleAr: "دليل الحسابات والمستندات والدورة المستندية",
    skillTitleEn: "Chart of Accounts & Source Documents",
    titleAr: "دليل الحسابات والمستندات والدورة المستندية",
    titleEn: "Chart of Accounts & Source Documents",
    estimatedMinutes: 11,
    prerequisites: ["lesson_1_debit_credit"],
    objectivesAr: [
      "تميز بين الـ 19 حسابًا الأساسيًا والأكواد الـ 6 المحجوزة للتوسع في [[chart_of_accounts|دليل الحسابات]].",
      "تتحقق من البيانات الإلزامية في أي فاتورة أو مستند صرف قبل التسجيل.",
      "تطبق المطابقة الثلاثية (3-Way Match) بين أمر الشراء وإذن الإضافة والفاتورة.",
    ],
    objectivesEn: [
      "Distinguish the 19 baseline accounts from the 6 reserved expansion codes in the Chart of Accounts.",
      "Verify mandatory fields on any invoice or payment voucher before booking.",
      "Apply 3-Way Match between PO, GRN, and Supplier Invoice.",
    ],
    intro: {
      colleague:
        "أي قيد شاطر بيبدأ من مستند سليم وكود حساب صح. النهارده هنتعلم خريطة دليل الحسابات في EMG Trading وإزاي نطبق المطابقة الثلاثية عشان ما ندفعش مليم غلط.",
      calm_lecturer:
        "ينقسم دليل حسابات EMG Trading إلى 19 حسابًا أساسيًا و6 أكواد محجوزة لحالات متقدمة. ولا يُرحّل أي قيد دون مستند مؤيد مكتمل ومطابق عبر الدورة المستندية.",
      direct_pro:
        "CoA = 19 baseline + 6 reserved codes. No document, no entry. Purchases require 3-Way Match: quantities and prices agreed across PO, GRN, and the supplier invoice before payment.",
    },
    corePointsAr: [
      "الـ 19 حسابًا الأساسيًا مقسمة على 5 فئات: أصول (1010–1060)، خصوم (2010–2030)، حقوق ملكية (3010–3020)، إيرادات (4010–4020)، ومصروفات (5010–5060).",
      "الـ 6 أكواد المحجوزة للتوسع: 1011 [[petty_cash|العُهد النقدية]]، 1035 أوراق القبض، 2015 أوراق الدفع، 4030 خصم مسموح به، 5015 خصم مكتسب، و2031 ضريبة مدخلات (تدريبية).",
      "البيانات الإلزامية للفاتورة: رقم الفاتورة، التاريخ، اسم المورد/العميل، وصف الأصناف والكميات والأسعار، الإجمالي، وطريقة السداد.",
      "المطابقة الثلاثية (3-Way Match): نطابق أمر الشراء (PO) + إذن الإضافة للمخزن (GRN) + فاتورة المورد قبل اعتماد الصرف.",
      "عند وجود فرق كمية أو تلف: لا نصرف الفاتورة كاملة — نوقف الفرق ونطلب إشعار دائن (Credit Note) ونثبت المستلم السليم فقط.",
    ],
    corePointsEn: [
      "19 baseline accounts span 5 categories: Assets (1010–1060), Liabilities (2010–2030), Equity (3010–3020), Revenue (4010–4020), Expenses (5010–5060).",
      "6 reserved codes: 1011 Petty Cash, 1035 Notes Receivable, 2015 Notes Payable, 4030 Sales Discounts, 5015 Purchase Discounts, 2031 Training Input VAT.",
      "Mandatory invoice fields: invoice number, date, party name, item descriptions/qty/prices, total, and payment method.",
      "3-Way Match: compare Purchase Order (PO) + Goods Received Note (GRN) + Supplier Invoice before paying.",
      "On quantity shortage or damage: hold the difference, request a credit note, and book only intact goods received.",
    ],
    deskBridge: {
      studiedAr: "أكواد دليل الحسابات وشروط المستند والمطابقة الثلاثية.",
      inOfficeAr:
        "في مكتب الحسابات: فاتورة من غير إذن مخزن (GRN) أو سلفة من غير اسم الموظف بترجع فورًا وما بتتسجلش على الدفاتر.",
      documentHintAr:
        "PO (أمر شراء) ← GRN (إذن إضافة مخزني) ← فاتورة المورد ← إذن صرف معتمد.",
      mistakeToAvoidAr:
        "إثبات الفاتورة كما وصلت من المورد رغم أن المخزن استلم كمية أقل أو بضاعة تالفة.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "الدليل زي دولاب ملفات بـ 5 أدراج كبيرة (1–5)، والمطابقة الثلاثية زي ما تسأل 3 شهود قبل ما تدفع: المشتريات طلبت كام (PO)؟ المخزن استلم كام سليم (GRN)؟ والمورد بيحاسبنا على كام (Invoice)؟",
        calm_lecturer:
          "دليل الحسابات يضمن تصنيفًا موحدًا للعمليات، والدورة المستندية توفر رقابة داخلية تمنع الصرف بالخطأ أو التكرار.",
        direct_pro:
          "CoA = structured taxonomy. 3-Way Match = three-source internal control (PO vs GRN vs Invoice).",
      },
      simplerExample: {
        colleague:
          "لو طلبت 5 طابعات والمخزن استلم 4 بس، والفاتورة جت بـ 5: ندفع ثمن الـ 4 اللي دخلوا المخزن، ونوقف ثمن الواحدة الناقصة لحد ما توصل أو يجي إشعار دائن.",
        calm_lecturer:
          "الأصل المحاسبي هو إثبات ما دخل فعليًا إلى حيازة الشركة بحالة سليمة، وتجميد الفارق إلى حين تسويته مستنديًا.",
        direct_pro:
          "PO 5, GRN 4, Invoice 5 → Book 4, hold 1 pending delivery or credit note.",
      },
      stepByStep: {
        colleague: [
          "راجع بيانات الفاتورة: رقم، تاريخ، اسم طرف، أصناف ومبلغ.",
          "طابق أمر الشراء مع إذن الإضافة مع الفاتورة (كمية وسعر).",
          "لو فيه فرق، جمّد مبلغ الفرق واطلب إشعار دائن.",
          "اختار كود الحساب الصح من الدليل وسجّل اسم الطرف في [[general_ledger|الأستاذ المساعد]].",
        ],
        calm_lecturer: [
          "تحقق من اكتمال الحقول الإلزامية في المستند المؤيد.",
          "أجرِ المطابقة الثلاثية للكميات والأسعار والمواصفات.",
          "أثبت القيمة المطابقة فقط واحتفظ بإشعار الفرق للمتابعة.",
          "رحّل القيد على الكود الصحيح (أساسي أو محجوز مفعّل) مع ربط الطرف.",
        ],
        direct_pro: [
          "1. Validate mandatory invoice fields.",
          "2. Run 3-Way Match (PO / GRN / Invoice).",
          "3. Book intact received qty only; request CN for variance.",
          "4. Assign correct CoA code + mandatory party tag (AR/AP/Employee).",
        ],
      },
      impactTable: [
        {
          label: "كود 1011 / 1035 / 2015",
          effect: "none",
          note: "أكواد محجوزة لمواقف محددة: عُهد موظفين، شيكات واردة بالخزينة، وشيكات صادرة للموردين.",
        },
        {
          label: "كود 4030 و5015",
          effect: "down",
          note: "[[contra_account|حسابات عكسية]]: 4030 مدين يخفض المبيعات، و5015 دائن يخفض تكلفة المشتريات.",
        },
        {
          label: "اختلاف GRN عن الفاتورة",
          effect: "down",
          note: "يُوقف الصرف للفرق ويُثبت المستلم السليم فقط مع طلب إشعار دائن.",
        },
      ],
    },
    workedExample: {
      titleAr: "مطابقة ثلاثية لأمر شراء لابتوبات (PO-014)",
      scenarioLines: [
        "أمر الشراء PO-014: طلب 15 لابتوب × 10,000.00 = 150,000.00.",
        "إذن الإضافة GRN-021: استلم المخزن 14 لابتوب سليم فقط = 140,000.00.",
        "فاتورة المورد وصلت بـ 15 لابتوب = 150,000.00.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "مقارنة الكميات",
          detailAr:
            "PO = 15 | الفاتورة = 15 | GRN (الاستلام الفعلي) = 14. يوجد عجز 1 لابتوب.",
          visualTag: "فرق 1",
        },
        {
          stepNumber: 2,
          titleAr: "حساب مبلغ التجميد",
          detailAr:
            "قيمة الوحدة الناقصة = 1 × 10,000.00 = 10,000.00 (يُعلّق صرفها لحين التسوية).",
          visualTag: "تجميد",
        },
        {
          stepNumber: 3,
          titleAr: "الإثبات المحاسبي الصحيح",
          detailAr:
            "يُثبت 140,000.00 فقط للمستلم السليم: Dr 1040 المخزون 140,000.00 | Cr 2010 الموردون 140,000.00 (مع اسم المورد).",
          visualTag: "3-Way",
        },
      ],
      verificationAr:
        "المُثبت في الدفاتر 140,000.00 مطابق للـ GRN، والفرق 10,000.00 موقوف لحين وصول الجهاز أو إشعار دائن ✓.",
    },
    fadedExample: {
      promptAr:
        "صرفنا سلفة عُهدة نقدية قدرها 5,000.00 للموظف «أحمد سامي» لتغطية نثريات المكتب. أي كود حساب وتصنيف هو الصحيح؟",
      givenSummaryLines: [
        "المبلغ = 5,000.00 كاش من الصندوق (1010).",
        "المستلم = الموظف أحمد سامي.",
        "الغرض = عُهدة نثرية تُسوّى لاحقًا بفواتير.",
      ],
      missingLabelAr: "كود الحساب وتصنيفه الصحيح",
      options: [
        {
          id: "A",
          labelAr: "1011 العُهد النقدية (أصل متداول + اسم الموظف)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "5060 مصروفات إدارية فورًا بدون اسم الموظف",
          isCorrect: false,
          misconceptionId: "asset_vs_expense",
          customNoteAr:
            "السلفة لسه ما اتصرفتش فعليًا في مصروف — هي فلوس في ذمة الموظف وتبقى أصل (1011) لحد ما يسويها بإيصالات.",
        },
        {
          id: "C",
          labelAr: "1030 العملاء (أصل متداول)",
          isCorrect: false,
          customNoteAr:
            "1030 للعملاء اللي اشتروا بضاعة بالآجل فقط، مش لسُلف الموظفين.",
        },
        {
          id: "D",
          labelAr: "2010 الموردون (خصم متداول)",
          isCorrect: false,
          customNoteAr:
            "2010 التزام علينا لموردين، لكن العُهدة مبلغ لينا عند الموظف (أصل مدين 1011).",
        },
      ],
      solutionExplain: {
        colleague:
          "العُهدة لسه فلوس الشركة بس في إيد الموظف أحمد سامي، فبتتسجل على 1011 (أصل متداول + اسم الموظف) ولما يجيب الفواتير بنسويها على 5060.",
        calm_lecturer:
          "يُصنف مبلغ السلفة ضمن حساب 1011 العُهد النقدية كأصل متداول مع إلزامية تحديد اسم الموظف للمتابعة في الأستاذ المساعد.",
        direct_pro:
          "Dr 1011 Petty Cash 5,000.00 (employee tag: أحمد سامي) / Cr 1010 Cash 5,000.00. Expense only on settlement.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l1_coa_3way_match",
        titleAr: "المطابقة الثلاثية لشحنة شاشات (PO-022)",
        scenarioAr:
          "أمر الشراء PO-022 لـ 10 شاشات × 3,000.00 = 30,000.00. إذن الإضافة GRN-030 أثبت استلام 8 شاشات سليمة فقط (وشاشتين تالفتين أُرجعتا). فاتورة المورد وصلت بـ 10 شاشات = 30,000.00. ما الإجراء الصحيح؟",
        hintAr:
          "احسب قيمة الشاشتين التالفتين (2 × 3,000.00) وقيمة الـ 8 السليمة (8 × 3,000.00).",
        options: [
          {
            id: "A",
            labelAr:
              "إيقاف الصرف وطلب إشعار دائن بـ 6,000.00 وإثبات 24,000.00 فقط للمستلم السليم",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "إثبات وصرف الفاتورة كاملة بـ 30,000.00 ثم خصم الفرق السنة القادمة",
            isCorrect: false,
            customNoteAr:
              "دفع قيمة بضاعة تالفة أو غير مستلمة مخالفة صريحة لرقابة المطابقة الثلاثية ويعرض الشركة لخسارة نقدية.",
          },
          {
            id: "C",
            labelAr: "تسجيل الشاشتين التالفتين كمصروفات إدارية 5060 بـ 6,000.00",
            isCorrect: false,
            misconceptionId: "asset_vs_expense",
            customNoteAr:
              "الشاشات التالفة اتردت للمورد، فالشركة مش مسؤولة تتحملها كمصروف.",
          },
          {
            id: "D",
            labelAr: "إلغاء الفاتورة بالكامل وعدم إثبات حتى الـ 8 شاشات السليمة",
            isCorrect: false,
            customNoteAr:
              "الـ 8 شاشات دخلت المخزن فعليًا وسليمة، فلازم نثبت التزامها (24,000.00) ونوقف فقط فرق التالف (6,000.00).",
          },
        ],
        verificationLines: [
          "PO-022: 10 × 3,000.00 = 30,000.00 | GRN-030: 8 سليمة = 24,000.00.",
          "الفرق = 2 تالفة × 3,000.00 = 6,000.00 (يُطلب بها إشعار دائن).",
          "القيد الصحيح: Dr 1040 المخزون 24,000.00 | Cr 2010 الموردون 24,000.00 ✓.",
        ],
        praise: {
          colleague:
            "عينك صقر! وقفت الـ 6,000.00 بتاعة الشاشتين التالفتين وطلبت إشعار دائن، وسجلت الـ 24,000.00 السليمة بس.",
          calm_lecturer:
            "تطبيق سليم للمطابقة الثلاثية: إثبات المستلم السليم فقط وتجميد الفارق لحين صدور الإشعار الدائن.",
          direct_pro:
            "Correct 3-Way Match: Book 24,000.00 (8 intact); hold 6,000.00 and request credit note.",
        },
      },
      {
        contextId: "ctx_l1_coa_classification",
        titleAr: "تصنيف 3 بنود داخل أكواد EMG Trading",
        scenarioAr:
          "أمامك 3 بنود في نفس الأسبوع: (1) شيك وارد من عميل محفوظ داخل الخزينة لحين التحصيل، (2) فاتورة كهرباء الشهر لم تُدفع بعد، (3) خصم سداد مبكر حصلنا عليه من مورد. اختر الحساب الصحيح لكل بند بالترتيب.",
        hintAr:
          "راجع أوراق القبض، والالتزامات المستحقة، وحسابات الخصم العكسية المحجوزة.",
        options: [
          {
            id: "A",
            labelAr:
              "شيك بالخزينة: أوراق القبض (أصل متداول) | كهرباء غير مدفوعة: مصروفات مستحقة (التزام) | خصم مكتسب من مورد: خصم مكتسب (تخفيض مصروف)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr:
              "شيك بالخزينة: البنك (أصل متداول) | كهرباء غير مدفوعة: الكهرباء والمرافق (مصروف) | خصم مكتسب من مورد: خصم مسموح به (إيراد عكسي)",
            isCorrect: false,
            misconceptionId: "bank_statement_perspective_swap",
            customNoteAr:
              "الشيك لسه ما اتحصلش في البنك (1035 مش 1020)، والكهرباء غير المدفوعة تحتاج التزام (2020)، والخصم المكتسب 5015 مش 4030.",
          },
          {
            id: "C",
            labelAr:
              "شيك بالخزينة: أوراق الدفع (التزام) | كهرباء غير مدفوعة: مصروفات مستحقة (التزام) | خصم مكتسب من مورد: خصم مكتسب (تخفيض مصروف)",
            isCorrect: false,
            customNoteAr:
              "2015 أوراق دفع (شيك صادر علينا)، أما الشيك الوارد من عميل فهو أصل (1035 أوراق قبض).",
          },
          {
            id: "D",
            labelAr:
              "شيك بالخزينة: أوراق القبض (أصل متداول) | كهرباء غير مدفوعة: الموردون (التزام) | خصم مكتسب من مورد: خصم مسموح به (إيراد عكسي)",
            isCorrect: false,
            misconceptionId: "contra_account_wrong_side",
            customNoteAr:
              "4030 خصم مسموح به للعملاء (عكسي إيراد مدين). خصم المورد المكتسب هو 5015 (عكسي تكلفة دائن).",
          },
        ],
        verificationLines: [
          "1035 أوراق القبض: شيك وارد تحت التحصيل (أصل متداول مدين).",
          "2020 مصروفات مستحقة: فاتورة كهرباء تخص الفترة ولم تُدفع (التزام دائن).",
          "5015 خصم مكتسب: خصم سداد مبكر من مورد (حساب عكسي دائن يخفض التكلفة).",
        ],
        praise: {
          colleague:
            "ممتاز! فرقت بين أوراق القبض 1035، المستحقات 2020، والخصم المكتسب 5015 من غير أي لخبطة.",
          calm_lecturer:
            "تصنيف دقيق وفق دليل حسابات EMG Trading بما يشمل الحسابات المحجوزة والعكسية.",
          direct_pro:
            "Correct: 1035 (Notes Receivable), 2020 (Accrued Expenses), 5015 (Purchase Discounts).",
        },
      },
    ],
    summary: {
      colleague:
        "دايمًا: مستند كامل ← مطابقة ثلاثية (PO / GRN / Invoice) ← كود حساب صح + اسم طرف في الأستاذ المساعد.",
      calm_lecturer:
        "الالتزام بدليل الحسابات الموحّد (19 أساسي + 6 محجوز) وبإجراءات المطابقة الثلاثية يضمن دقة السجلات وسلامة الصرف.",
      direct_pro:
        "Complete source docs → 3-Way Match → accurate CoA code (baseline/reserved) + party tag.",
    },
    relatedCoaCodes: [
      "1011",
      "1035",
      "2015",
      "2020",
      "2031",
      "4030",
      "5015",
      "1040",
      "2010",
    ],
    relatedGlossaryIds: [
      "chart_of_accounts",
      "petty_cash",
      "notes_rec_pay",
      "contra_account",
      "general_ledger",
    ],
    autoSearchQuery:
      "شرح دليل الحسابات والدورة المستندية المطابقة الثلاثية محاسبة",
  },

  /* ------------------------------------------------------------------------
     Lesson 6 (Level 1 · order 6) — Core Accounting Principles
     ------------------------------------------------------------------------ */
  {
    id: "lesson_1_principles",
    level: 1,
    order: 6,
    skillId: "skill_l1_principles",
    skillTitleAr: "المبادئ والفروض المحاسبية الأساسية",
    skillTitleEn: "Core Accounting Principles",
    titleAr: "المبادئ والفروض المحاسبية الأساسية",
    titleEn: "Core Accounting Principles",
    estimatedMinutes: 10,
    prerequisites: ["lesson_1_equation"],
    objectivesAr: [
      "تفصل ذمة الشركة عن ذمة المالك الشخصية (الكيان المستقل).",
      "تطبق [[accrual_basis|مبدأ الاستحقاق]] والمقابلة لقياس ربح الفترة بدقة.",
      "تميز بين التكلفة التاريخية، الاستمرارية، الحيطة والحذر، والأهمية النسبية في مواقف العمل.",
    ],
    objectivesEn: [
      "Separate company finances from the owner's personal finances (Economic Entity).",
      "Apply accrual basis and matching to measure period profit accurately.",
      "Apply historical cost, going concern, conservatism, and materiality in daily work.",
    ],
    intro: {
      colleague:
        "المبادئ المحاسبية مش كلام نظري عشان نحفظه — دي قواعد اللعب اللي بتجاوب على أسئلة حقيقية: أدفع مصاريف المالك من الشركة؟ أسجل ربح على كلام شفهي؟ أعمل إهلاك لدباسة بـ 60 جنيه؟",
      calm_lecturer:
        "تشكل الفروض والمبادئ المحاسبية السبعة الإطار المرجعي الذي يضبط الاعتراف بالإيراد والمصروف وتقييم الأصول وفصل الذمة المالية للمنشأة.",
      direct_pro:
        "7 core rules: Entity, Accrual, Matching, Historical Cost, Going Concern, Conservatism, Materiality.",
    },
    corePointsAr: [
      "الكيان المستقل (Economic Entity): الشركة شخص مالي مستقل؛ مصاريف المالك الشخصية ليست مصروفات شركة.",
      "[[accrual_basis|الاستحقاق]] (Accrual): الإيراد والمصروف يُسجلان عند حدوثهما/استحقاقهما وليس عند حركة الكاش فقط.",
      "المقابلة (Matching): نحمّل كل فترة بالمصروفات التي ساهمت في تحقيق إيرادات نفس الفترة.",
      "التكلفة التاريخية (Historical Cost): يُسجّل الأصل بتكلفة شرائه الفعلية لا بسعر السوق المتوقع.",
      "الاستمرارية (Going Concern): نفترض أن الشركة مستمرة في العمل، لذا نوزع تكلفة الأصول عبر [[depreciation|الإهلاك]].",
      "الحيطة والحذر (Conservatism): لا نسجّل أرباحًا غير محققة، لكن نحتاط للخسائر المحتملة الموثّقة.",
      "الأهمية النسبية (Materiality): البند الصغير جدًا (مثل دباسة 60.00) يُسجّل كمصروف فوري دون تعقيد إهلاك 3 سنوات.",
    ],
    corePointsEn: [
      "Economic Entity: keep owner personal spending strictly separate from company expenses.",
      "Accrual Basis: record revenues and expenses when earned/incurred, not just when cash moves.",
      "Matching: charge each period with the expenses that helped earn that period's revenues.",
      "Historical Cost: carry assets at original purchase cost, not rumored market price.",
      "Going Concern: assume the business continues operating, justifying depreciation over useful life.",
      "Conservatism: do not recognize unrealized gains; anticipate probable, documented losses.",
      "Materiality: expense immaterial low-value items (like a 60.00 stapler) immediately.",
    ],
    deskBridge: {
      studiedAr: "المبادئ والفروض المحاسبية السبعة.",
      inOfficeAr:
        "لما صاحب الشركة يدفع مصاريف مدرسة أولاده من كارت الشركة أو لما مدير مبيعات يقولك «العميل وعدنا الشهر الجاي» — المبادئ هي اللي تحسم القرار.",
      documentHintAr:
        "قرارات الاعتراف بالإيراد + كشف المسحوبات الشخصية + سياسة الحد الأدنى لرسملة الأصول الثابتة.",
      mistakeToAvoidAr:
        "إثبات إيراد بوعد شفهي، أو رفع قيمة أصل بالسعر الشفهي في السوق، أو إدخال مصاريف المالك الشخصية في مصاريف الشركة.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "تخيل المبادئ السبعة زي حكم الماتش: الكيان المستقل بيحدد مين جوه الملعب، الاستحقاق والمقابلة بيحسبوا كل شوط لوحده، والحيطة والحذر بتمنعك تحتفل بجول لسه ما دخلش!",
        calm_lecturer:
          "تعمل المبادئ المحاسبية معًا لضمان عدالة القوائم المالية وقابليتها للمقارنة بين الفترات دون مبالغة أو إخفاء التزامات.",
        direct_pro:
          "Accounting principles act as guardrails preventing overstated revenue, hidden expenses, or blended personal accounts.",
      },
      simplerExample: {
        colleague:
          "لو دباسة بـ 60.00 هتعيش 3 سنين: إهلاكها السنوي 20.00 ملوش قيمة حقيقية في القوائم، فبنحطها مصروف 60.00 فورًا (الأهمية النسبية).",
        calm_lecturer:
          "رغم أن الدباسة تخدم أكثر من سنة، فإن ضآلة قيمتها تجعل معالجتها كمصروف فوري أصح عمليًا وفق مبدأ الأهمية النسبية.",
        direct_pro:
          "60.00 stapler lasting 3 years → expense immediately (Materiality). 15,000.00 laptop → capitalize and depreciate.",
      },
      stepByStep: {
        colleague: [
          "اسأل: دي تخص الشركة ولا المالك شخصيًا؟ (كيان مستقل).",
          "اسأل: الخدمة اتقدمت/الاستفادة حصلت الشهر ده؟ (استحقاق ومقابلة).",
          "اسأل: السعر ده فاتورة حقيقية ولا توقع سوق؟ (تكلفة تاريخية وحيطة وحذر).",
          "اسأل: الرقم ده مؤثر في القرارات ولا صغير جدًا؟ (أهمية نسبية).",
        ],
        calm_lecturer: [
          "حدد صاحب المعاملة (الشركة أم المالك).",
          "حدد الفترة المحاسبية التي تخصها المعاملة بغض النظر عن السداد.",
          "قيّم الأصل بتكلفته التاريخية وتحقق من عدم تسجيل أرباح ورقية.",
          "راعِ الأهمية النسبية عند التمييز بين الرسملة والمصروف الفوري.",
        ],
        direct_pro: [
          "1. Entity check (business vs owner).",
          "2. Period check (Accrual & Matching).",
          "3. Measurement check (Historical Cost & Conservatism).",
          "4. Threshold check (Materiality).",
        ],
      },
      impactTable: [
        {
          label: "الكيان المستقل",
          effect: "none",
          note: "يفصل مسحوبات المالك عن [[revenue_expenses|مصروفات الشركة]] فلا يشوّه صافي الربح.",
        },
        {
          label: "الاستحقاق والمقابلة",
          effect: "down",
          note: "يحمل كل شهر بمصروفه الحقيقي (ولو لم يُدفع بعد عبر 2020).",
        },
        {
          label: "التكلفة التاريخية والحيطة",
          effect: "none",
          note: "يبقي [[assets|الأصل]] بسعر الشراء ويمنع تسجيل أرباح ورقية غير محققة.",
        },
      ],
    },
    workedExample: {
      titleAr: "موقفان يوميان في ديسمبر",
      scenarioLines: [
        "دفع المالك مصاريف مدرسة أولاده 18,000.00 من حساب بنك EMG Trading (1020).",
        "أنجزت الشركة خدمة صيانة لعميل في ديسمبر بقيمة 9,000.00 وسيدفعها العميل في يناير.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "فصل مصاريف المالك (الكيان المستقل)",
          detailAr:
            "الـ 18,000.00 ليست مصروف شركة. تُسجل كمسحوبات/جاري مالك مقابل دائن 1020 البنك، ولا تؤثر على صافي الربح.",
          visualTag: "كيان مستقل",
        },
        {
          stepNumber: 2,
          titleAr: "إيراد ديسمبر المحصّل في يناير (الاستحقاق)",
          detailAr:
            "الخدمة تمت في ديسمبر؛ يُثبت إيراد 9,000.00 في ديسمبر: Dr 1030 العملاء 9,000.00 | Cr 4010 إيرادات 9,000.00.",
          visualTag: "استحقاق",
        },
      ],
      verificationAr:
        "نتيجة ديسمبر: مصروفات الشركة لم تتضخم بـ 18,000.00 شخصية، وإيراد ديسمبر شمل الـ 9,000.00 المستحقة فعلًا ✓.",
    },
    fadedExample: {
      promptAr:
        "مكتب اشتريناه بمبلغ 10,000.00 وسُمع في السوق إنه بيساوي دلوقتي 15,000.00 (لم يُبع). بكام يفضل مسجّل في الدفاتر؟",
      givenSummaryLines: [
        "تكلفة الشراء الموثقة = 10,000.00.",
        "سعر متداول شفهيًا في السوق = 15,000.00.",
        "المكتب مستمر في الاستخدام داخل الشركة ولم يُبع.",
      ],
      missingLabelAr: "القيمة الصحيحة في الدفاتر",
      options: [
        {
          id: "A",
          labelAr: "10,000.00 (لا نسجّل أرباحًا ورقية غير محققة)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "15,000.00 مع إثبات ربح 5,000.00 في قائمة الدخل",
          isCorrect: false,
          customNoteAr:
            "ده يخالف مبدأ التكلفة التاريخية ومبدأ الحيطة والحذر — ممنوع إثبات ربح ورقي من مجرد كلام في السوق.",
        },
        {
          id: "C",
          labelAr: "12,500.00 كمتوسط بين السعرين",
          isCorrect: false,
          customNoteAr:
            "مفيش مبدأ محاسبي بياخد المتوسط؛ المرجع الموثق هو التكلفة التاريخية الفعلية (10,000.00).",
        },
        {
          id: "D",
          labelAr: "5,000.00 فرق السعر فقط",
          isCorrect: false,
          customNoteAr:
            "المكتب تكلفته الفعلية المدفوعة 10,000.00 — ده المبلغ اللي لازم يظهر به كأصل.",
        },
      ],
      solutionExplain: {
        colleague:
          "وفق التكلفة التاريخية والحيطة والحذر: يفضل المكتب مسجّل بـ 10,000.00، ومفيش ربح بيتسجل غير لما نبيع فعلًا.",
        calm_lecturer:
          "تُقيّم الأصول الثابتة بالتكلفة التاريخية (10,000.00)، ويمنع مبدأ الحيطة والحذر الاعتراف بأرباح غير محققة قبل البيع الفعلي.",
        direct_pro:
          "Historical Cost + Conservatism: carry at 10,000.00; zero unrealized gain recognized.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l1_pr_matching_accrual",
        titleAr: "وعد شفهي بالبيع + إيجار ديسمبر غير مدفوع",
        scenarioAr:
          "في 28 ديسمبر وعدنا عميل شفهيًا إنه هيشتري بضاعة بـ 50,000.00 في يناير (ولم تُسلَّم بعد). وفي نفس الوقت وصلت فاتورة إيجار ديسمبر 8,000.00 وستُدفع يوم 5 يناير. كم نثبت في ديسمبر كإيراد وكمصروف إيجار؟",
        hintAr:
          "الوعد الشفهي ليس بيعًا ولا تسليمًا؛ بينما إيجار ديسمبر يخص ديسمبر حتى لو دُفع في يناير.",
        options: [
          {
            id: "A",
            labelAr:
              "إيراد 0.00 (لم يُسلَّم بعد) | مصروف إيجار 8,000.00 (مبدأ الاستحقاق والمقابلة)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "إيراد 50,000.00 | مصروف إيجار 0.00",
            isCorrect: false,
            misconceptionId: "prepaid_vs_accrued",
            customNoteAr:
              "عكست المبدأين! سجلت إيراد غير محقق من وعد شفهي، وأجّلت مصروف إيجار ديسمبر الفعلي لمجرد إنه ما اتدفعش لسه.",
          },
          {
            id: "C",
            labelAr: "إيراد 50,000.00 | مصروف إيجار 8,000.00",
            isCorrect: false,
            customNoteAr:
              "الإيجار صح (8,000.00)، لكن الوعد الشفهي لسه ما بقاش إيراد لحد ما البضاعة تتسلم.",
          },
          {
            id: "D",
            labelAr: "إيراد 0.00 | مصروف إيجار 0.00",
            isCorrect: false,
            misconceptionId: "prepaid_vs_accrued",
            customNoteAr:
              "عدم الدفع الكاش لا يلغي إيجار ديسمبر — طبق مبدأ الاستحقاق: Dr 5030 / Cr 2020 بـ 8,000.00.",
          },
        ],
        verificationLines: [
          "الوعد الشفهي بـ 50,000.00 → إيراد ديسمبر 0.00 (مبدأ الحيطة والحذر والاعتراف بالإيراد).",
          "إيجار ديسمبر 8,000.00 → مصروف ديسمبر 8,000.00 مقابل 2020 مصروفات مستحقة (الاستحقاق والمقابلة).",
        ],
        praise: {
          colleague:
            "مظبوط جدًا! ما صدقتش الوعد الشفهي، وحمّلت ديسمبر بإيجاره الحقيقي 8,000.00 رغم إنه هيتدفع في يناير.",
          calm_lecturer:
            "إجابة ممتازة تعكس فهمك السليم لمبادئ الاستحقاق والمقابلة والحيطة والحذر.",
          direct_pro:
            "Correct. Dec Revenue = 0.00 (not delivered); Dec Rent = 8,000.00 (Accrual & Matching: Dr 5030 / Cr 2020).",
        },
      },
      {
        contextId: "ctx_l1_pr_entity_materiality",
        titleAr: "دباسة بـ 60.00 وهاتف شخصي للمالك بـ 15,000.00",
        scenarioAr:
          "تم دفع بندين من كاش الشركة: دباسة مكتب بـ 60.00 عمرها المتوقع 3 سنوات، وهاتف شخصي للمالك بـ 15,000.00. كيف تُعالج كل بند محاسبيًا؟",
        hintAr:
          "تذكر: الأهمية النسبية للبنود الصغيرة جدًا، والكيان المستقل لمصاريف المالك الشخصية.",
        options: [
          {
            id: "A",
            labelAr:
              "الدباسة مصروف فوري 60.00 (الأهمية النسبية) | الهاتف الشخصي حساب جاري/مسحوبات مالك 15,000.00 (الكيان المستقل)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr:
              "الدباسة أصل ثابت يُهلك على 3 سنوات | الهاتف الشخصي مصروفات إدارية 5060",
            isCorrect: false,
            customNoteAr:
              "إهلاك دباسة بـ 60.00 على 3 سنوات يضيع الوقت دون أثر جوهري، وإدخال هاتف المالك الشخصي كمصروف يكسر مبدأ الكيان المستقل.",
          },
          {
            id: "C",
            labelAr: "البندان معًا مصروفات إدارية 5060 بإجمالي 15,060.00",
            isCorrect: false,
            customNoteAr:
              "الهاتف الشخصي للمالك مش مصروف شركة! لازم يتفصل في مسحوبات/جاري المالك.",
          },
          {
            id: "D",
            labelAr: "البندان معًا أصول ثابتة 1050 بإجمالي 15,060.00",
            isCorrect: false,
            misconceptionId: "asset_vs_expense",
            customNoteAr:
              "الهاتف الشخصي ليس أصلًا للشركة، والدباسة صغيرة القيمة وتُحمّل كمصروف فوري بالأهمية النسبية.",
          },
        ],
        verificationLines: [
          "دباسة 60.00 → مصروف فوري (5060) طبقًا لمبدأ الأهمية النسبية.",
          "هاتف شخصي للمالك 15,000.00 → مسحوبات/جاري مالك طبقًا لمبدأ الكيان المستقل.",
        ],
        praise: {
          colleague:
            "10/10! فصلت مصروف المالك الشخصي (الكيان المستقل) وما وجعتش دماغك بإهلاك دباسة بـ 60.00 (الأهمية النسبية).",
          calm_lecturer:
            "تطبيق متقن لكل من مبدأ الأهمية النسبية ومبدأ الكيان المستقل في موقف عملي واقعي.",
          direct_pro:
            "Correct. 60.00 stapler → expense immediately (Materiality). 15,000.00 personal phone → owner drawings (Entity).",
        },
      },
    ],
    summary: {
      colleague:
        "السبعة مبادئ بيحموك من 3 غلطات كبيرة: خلط فلوس المالك بالشركة، تسجيل ربح على ورق/وعد، وتضييع وقتك في إهلاك دبابيس!",
      calm_lecturer:
        "المبادئ السبعة (الكيان المستقل، الاستحقاق، المقابلة، التكلفة التاريخية، الاستمرارية، الحيطة والحذر، الأهمية النسبية) هي الأساس الذي تقوم عليه عدالة القوائم المالية.",
      direct_pro:
        "Entity · Accrual · Matching · Historical Cost · Going Concern · Conservatism · Materiality.",
    },
    relatedCoaCodes: [
      "1010",
      "1020",
      "1030",
      "1050",
      "2020",
      "3010",
      "4010",
      "5030",
      "5060",
    ],
    relatedGlossaryIds: [
      "accrual_basis",
      "profit_vs_cash",
      "assets",
      "liabilities",
      "financial_accounting",
      "depreciation",
    ],
    autoSearchQuery: "شرح المبادئ والفروض المحاسبية ببساطة أمثلة عملية",
  },
];
