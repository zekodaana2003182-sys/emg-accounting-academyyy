/* ==========================================================================
   EMG Accounting Academy — Level 2 Part B & Level 3 Lessons (Phase 6C)
   Completes the full 18-lesson curriculum (orders 13–18):
   - lesson_2_inventory (order 13)
   - lesson_2_adjustments (order 14)
   - lesson_2_depreciation (order 15)
   - lesson_3_closing (order 16)
   - lesson_3_statements (order 17)
   - lesson_3_cashflow_ratios (order 18)
   Full three tones, real glossary tokens, crisp customNoteAr on every wrong
   option, and clear labels for extended CoA accounts beyond EMG 19+6.
   ========================================================================== */

import type { LessonDefinition } from "../types/lesson";

export const LESSONS_LEVEL_2_AND_3_FINAL: LessonDefinition[] = [
  /* ------------------------------------------------------------------------
     Lesson 13 (Level 2 · order 13) — Perpetual vs Periodic Inventory & COGS
     ------------------------------------------------------------------------ */
  {
    id: "lesson_2_inventory",
    level: 2,
    order: 13,
    skillId: "skill_l2_inventory",
    skillTitleAr: "الجرد المستمر والدوري وتكلفة البضاعة المباعة",
    skillTitleEn: "Perpetual vs Periodic Inventory & COGS",
    titleAr: "الجرد المستمر والدوري وتكلفة البضاعة المباعة",
    titleEn: "Perpetual vs Periodic Inventory & COGS",
    estimatedMinutes: 12,
    prerequisites: ["lesson_2_ar_ap"],
    objectivesAr: [
      "تفرّق بين [[perpetual_vs_periodic|الجرد المستمر والدوري]] ومتى يُستخدم كل منهما.",
      "تحسب [[cogs|تكلفة البضاعة المباعة]] ومخزون آخر المدة بطريقتي FIFO والمتوسط المرجح.",
      "تثبت قيدي الإيراد والتكلفة معًا عند البيع في نظام الجرد المستمر داخل EMG Trading.",
    ],
    objectivesEn: [
      "Compare perpetual vs periodic inventory systems and when each fits.",
      "Compute COGS and ending inventory under FIFO and Weighted Average.",
      "Record both revenue and cost entries on every sale under perpetual inventory.",
    ],
    intro: {
      colleague:
        "في EMG Trading شغالين بالجرد المستمر: كل بيعة فيها قيد إيراد وقيد تكلفة بيحدّث المخزون لحظيًا. النهارده هنقارنه بالجرد الدوري ونحسب تكلفة البضاعة بـ FIFO والمتوسط المرجح.",
      calm_lecturer:
        "يقارن هذا الدرس بين نظامي الجرد المستمر والدوري في تحديد تكلفة البضاعة المباعة ورصيد المخزون، مع تطبيق عملي لطريقتي الوارد أولًا صادر أولًا (FIFO) والمتوسط المرجح.",
      direct_pro:
        "Perpetual updates 1040 & 5010 at every sale. Periodic computes COGS = Beg + Net Purchases − End. Costing: FIFO vs Weighted Average.",
    },
    corePointsAr: [
      "[[perpetual_vs_periodic|الجرد المستمر]]: يحدّث المخزون (1040) والتكلفة (5010) فور كل عملية بيع أو مرتجع.",
      "الجرد الدوري: يحسب التكلفة آخر الفترة فقط بالمعادلة: أول المدة + صافي المشتريات − مخزون آخر المدة.",
      "طريقة FIFO (الوارد أولًا صادر أولًا): نبيع الأقدم تكلفةً أولًا، ويبقى الأحدث في مخزون آخر المدة.",
      "طريقة المتوسط المرجح: متوسط تكلفة الوحدة = إجمالي تكلفة البضاعة المتاحة ÷ إجمالي عدد الوحدات المتاحة.",
    ],
    corePointsEn: [
      "Perpetual updates Inventory (1040) and COGS (5010) immediately on every sale or return.",
      "Periodic calculates COGS at period end: Opening + Net Purchases − Ending Inventory.",
      "FIFO sells the oldest cost layers first, leaving newest costs in ending inventory.",
      "Weighted Average unit cost = Total Cost of Goods Available ÷ Total Units Available.",
    ],
    deskBridge: {
      studiedAr: "الجرد المستمر والدوري وطرق تسعير المخزون (FIFO والمتوسط المرجح).",
      inOfficeAr:
        "أول ما صاحب شركة تجارية يقولك «عايز أعرف عندي كام جهاز في المخزن دلوقتي وكسبنا كام في البيعة دي» — الجرد المستمر هو اللي يجاوبه فورًا.",
      documentHintAr:
        "بطاقة الصنف + إذن صرف مخزني (ISS) + محضر جرد المخزن آخر الفترة.",
      mistakeToAvoidAr:
        "تسجيل قيد الإيراد فقط عند البيع في نظام الجرد المستمر ونسيان قيد التكلفة والمخزون.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "الجرد المستمر زي عدّاد إلكتروني في السوبرماركت بينقص أول ما الباركود يضرب. الجرد الدوري زي إنك تعدّ الرفوف آخر الشهر عشان تعرف بعت كام.",
        calm_lecturer:
          "الفرق الجوهري هو توقيت تحديث رصيد المخزون وتحديد التكلفة: فوري مع كل حركة في المستمر، ومؤجل لنهاية الفترة في الدوري.",
        direct_pro:
          "Perpetual = real-time inventory ticker. Periodic = end-of-month physical count formula.",
      },
      simplerExample: {
        colleague:
          "لو عندك 10 وحدات بـ 10.00 و10 بـ 12.00، المتوسط = 11.00 للوحدة. بعت 5 وحدات ← تكلفتهم 55.00 واللي فاضل 165.00.",
        calm_lecturer:
          "تتساوى التكلفة الإجمالية المتاحة (COGS + مخزون آخر المدة) تحت جميع طرق التسعير، وإنما يختلف التوزيع بينهما.",
        direct_pro:
          "COGS + Ending Inventory always equals Goods Available for Sale.",
      },
      stepByStep: {
        colleague: [
          "اجمع إجمالي تكلفة البضاعة المتاحة وعدد الوحدات.",
          "في FIFO: اخصم المبيعات من أقدم دفعة الأول.",
          "في المتوسط: اقسم إجمالي التكلفة على إجمالي الوحدات ثم اضرب في المباع.",
          "في الجرد المستمر: اكتب قيد الإيراد + قيد التكلفة مع كل بيعة.",
        ],
        calm_lecturer: [
          "حدد نظام الجرد المتبع (مستمر أم دوري).",
          "احسب تكلفة البضاعة المتاحة للبيع.",
          "طبّق سياسة التسعير المعتمدة (FIFO أو المتوسط المرجح).",
          "تحقق من أن: تكلفة المبيعات + مخزون آخر المدة = البضاعة المتاحة.",
        ],
        direct_pro: [
          "1. Compute Goods Available (units & cost).",
          "2. Allocate sold units via FIFO or Weighted Average.",
          "3. Verify COGS + Ending === Available.",
          "4. Perpetual sale: post Revenue JE + COGS JE.",
        ],
      },
      impactTable: [
        {
          label: "نسيان قيد التكلفة (مستمر)",
          effect: "up",
          note: "يضخّم المخزون (1040) وصافي الربح بقيمة التكلفة غير المسجلة.",
        },
        {
          label: "ارتفاع مخزون آخر المدة",
          effect: "down",
          note: "يخفض [[cogs|تكلفة البضاعة المباعة]] ويرفع مجمل الربح.",
        },
        {
          label: "FIFO وقت ارتفاع الأسعار",
          effect: "up",
          note: "تبقى الطبقات الأحدث الأغلى في المخزون فتقل التكلفة المنسوبة للمباع نسبيًا.",
        },
      ],
    },
    workedExample: {
      titleAr: "معادلة تكلفة البضاعة المباعة في الجرد الدوري",
      scenarioLines: [
        "مخزون أول المدة = 40,000.00.",
        "صافي المشتريات خلال الفترة = 120,000.00.",
        "مخزون آخر المدة بعد الجرد الفعلي = 35,000.00.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "حساب البضاعة المتاحة للبيع",
          detailAr: "40,000.00 + 120,000.00 = 160,000.00.",
          visualTag: "متاحة",
        },
        {
          stepNumber: 2,
          titleAr: "طرح مخزون آخر المدة",
          detailAr: "160,000.00 − 35,000.00 = 125,000.00 (تكلفة البضاعة المباعة).",
          visualTag: "COGS",
        },
      ],
      verificationAr:
        "COGS (125,000.00) + مخزون آخر المدة (35,000.00) = 160,000.00 البضاعة المتاحة ✓.",
    },
    fadedExample: {
      promptAr:
        "لدينا دفعتا مخزون: 10 وحدات × 100.00 (1,000.00) + 10 وحدات × 120.00 (1,200.00) = 20 وحدة بإجمالي 2,200.00. تم بيع 5 وحدات بطريقة المتوسط المرجح. كم متوسط الوحدة وتكلفة المبيعات؟",
      givenSummaryLines: [
        "إجمالي التكلفة المتاحة = 2,200.00.",
        "إجمالي الوحدات المتاحة = 20 وحدة.",
        "الوحدات المباعة = 5 وحدات.",
      ],
      missingLabelAr: "متوسط الوحدة وتكلفة المبيعات",
      options: [
        {
          id: "A",
          labelAr: "متوسط الوحدة 110.00 | تكلفة المبيعات 550.00 (والباقي 1,650.00)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "متوسط الوحدة 100.00 | تكلفة المبيعات 500.00",
          isCorrect: false,
          customNoteAr:
            "أخذت سعر الدفعة الأولى فقط (وده يشبه FIFO)، مش المتوسط المرجح 2,200.00 ÷ 20 = 110.00.",
        },
        {
          id: "C",
          labelAr: "متوسط الوحدة 120.00 | تكلفة المبيعات 600.00",
          isCorrect: false,
          customNoteAr:
            "أخذت سعر الدفعة الثانية فقط؛ المتوسط المرجح يخلط الدفعتين معًا ليصبح 110.00 للوحدة.",
        },
        {
          id: "D",
          labelAr: "متوسط الوحدة 110.00 | تكلفة المبيعات 1,650.00",
          isCorrect: false,
          customNoteAr:
            "عكست الرقمين! 1,650.00 هو مخزون آخر المدة (15 × 110.00)، وتكلفة الـ 5 وحدات المباعة 550.00.",
        },
      ],
      solutionExplain: {
        colleague:
          "2,200.00 ÷ 20 = 110.00 للوحدة. نبيع 5 × 110.00 = 550.00 تكلفة، ويفضل 15 × 110.00 = 1,650.00 في المخزن.",
        calm_lecturer:
          "متوسط تكلفة الوحدة يساوي 110.00، ومن ثم تبلغ تكلفة المبيعات 550.00 ومخزون آخر المدة 1,650.00.",
        direct_pro:
          "Avg = 2,200 / 20 = 110.00. COGS = 5 × 110 = 550.00. Ending = 15 × 110 = 1,650.00.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l2_inv_fifo_cogs",
        titleAr: "حساب COGS ومخزون آخر المدة بطريقة FIFO",
        scenarioAr:
          "طبقة 1: 4 لابتوبات × 10,000.00 (40,000.00). طبقة 2: 6 لابتوبات × 11,000.00 (66,000.00). تم بيع 5 لابتوبات بطريقة FIFO. كم تكلفة المبيعات (COGS) ومخزون آخر المدة؟",
        hintAr:
          "في FIFO بنبيع الأقدم أولًا: 4 لابتوبات من الطبقة 1 + لابتوب واحد من الطبقة 2.",
        options: [
          {
            id: "A",
            labelAr: "COGS 51,000.00 | مخزون آخر المدة 55,000.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "COGS 55,000.00 | مخزون آخر المدة 51,000.00",
            isCorrect: false,
            customNoteAr:
              "كده بعت من الأحدث الأول (LIFO) مش الأقدم! في FIFO الأقدم يخرج أولًا: 4×10,000 + 1×11,000 = 51,000.00.",
          },
          {
            id: "C",
            labelAr: "COGS 53,000.00 | مخزون آخر المدة 53,000.00",
            isCorrect: false,
            customNoteAr:
              "ده المتوسط المرجح (5 × 10,600.00 = 53,000.00). المطلوب هنا FIFO وليس المتوسط المرجح.",
          },
          {
            id: "D",
            labelAr: "COGS 50,000.00 | مخزون آخر المدة 56,000.00",
            isCorrect: false,
            customNoteAr:
              "الطبقة الأولى فيها 4 أجهزة فقط بـ 10,000.00، فلازم الجهاز الخامس يتاخد من الطبقة الثانية بـ 11,000.00.",
          },
        ],
        verificationLines: [
          "المباع (5): 4 × 10,000.00 + 1 × 11,000.00 = 51,000.00 COGS.",
          "المتبقي (5): 5 × 11,000.00 = 55,000.00 مخزون آخر المدة.",
          "تحقق: 51,000.00 + 55,000.00 = 106,000.00 البضاعة المتاحة ✓.",
        ],
        praise: {
          colleague:
            "ممتاز! خرجت الـ 4 القدام الأول وزوّدت واحد من الدفعة التانية فطلعت COGS 51,000.00 والباقي 55,000.00.",
          calm_lecturer:
            "تطبيق دقيق لطريقة FIFO مع التحقق من تساوي مجموع التكلفة والمخزون مع المتاح للبيع.",
          direct_pro:
            "Correct. FIFO COGS = 51,000.00 (4×10k + 1×11k); Ending = 55,000.00 (5×11k).",
        },
      },
      {
        contextId: "ctx_l2_inv_perpetual_sale",
        titleAr: "قيدا البيع في الجرد المستمر (Tax OFF)",
        scenarioAr:
          "بعنا شاشتين بالآجل بسعر بيع 9,000.00 (Tax OFF)، وكانت تكلفتهم المسجلة في المخزن 6,200.00. ما القيدان المطلوبان في نظام الجرد المستمر؟",
        hintAr:
          "افتكر: قيد للإيراد/العميل بـ 9,000.00 + قيد للتكلفة/المخزون بـ 6,200.00.",
        options: [
          {
            id: "A",
            labelAr:
              "Dr 1030 (9,000.00) | Cr 4010 (9,000.00) + Dr 5010 (6,200.00) | Cr 1040 (6,200.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "Dr 1030 (9,000.00) | Cr 4010 (9,000.00) فقط",
            isCorrect: false,
            misconceptionId: "forgot_cogs_perpetual",
            customNoteAr:
              "نسيت قيد التكلفة والمخزون! في الجرد المستمر لازم نسجل Dr 5010 / Cr 1040 بـ 6,200.00 فورًا.",
          },
          {
            id: "C",
            labelAr:
              "Dr 1030 (9,000.00) | Cr 4010 (9,000.00) + Dr 5010 (9,000.00) | Cr 1040 (9,000.00)",
            isCorrect: false,
            customNoteAr:
              "قيد التكلفة يُسجل بسعر التكلفة (6,200.00) مش بسعر البيع (9,000.00)، وإلا هيبقى مجمل الربح صفر!",
          },
          {
            id: "D",
            labelAr:
              "Dr 1030 (9,000.00) | Cr 4010 (9,000.00) + Dr 1040 (6,200.00) | Cr 5010 (6,200.00)",
            isCorrect: false,
            misconceptionId: "credit_is_bad_debit_is_good",
            customNoteAr:
              "عكست قيد التكلفة! ده قيد مرتجع مش بيع؛ عند البيع المخزون 1040 ينقص دائن والتكلفة 5010 تزيد مدين.",
          },
        ],
        verificationLines: [
          "قيد الإيراد: Dr 1030 (9,000.00) | Cr 4010 (9,000.00).",
          "قيد التكلفة: Dr 5010 (6,200.00) | Cr 1040 (6,200.00).",
          "مجمل الربح الفوري = 9,000.00 − 6,200.00 = 2,800.00 ✓.",
        ],
        praise: {
          colleague:
            "عظيم! القيدين كاملين: الإيراد بسعر البيع والتكلفة بسعر المخزن.",
          calm_lecturer:
            "تطبيق صحيح لمتطلبات الجرد المستمر بتحديث الإيراد والتكلفة والمخزون لحظيًا.",
          direct_pro:
            "Correct. Dr 1030 / Cr 4010 (9,000.00) + Dr 5010 / Cr 1040 (6,200.00). Gross profit = 2,800.00.",
        },
      },
    ],
    summary: {
      colleague:
        "الجرد المستمر بيحدّث المخزون والتكلفة مع كل بيعة. وفي التسعير: FIFO يبدأ بالأقدم، والمتوسط المرجح يقسم التكلفة على الوحدات.",
      calm_lecturer:
        "ضبط نظام الجرد وسياسة تسعير المخزون يحقق قياسًا عادلًا لتكلفة البضاعة المباعة وقيمة المخزون الختامي.",
      direct_pro:
        "Perpetual = 2 JEs/sale. Periodic = Beg + Purch − End. FIFO ≠ Weighted Avg.",
    },
    relatedCoaCodes: ["1030", "1040", "4010", "5010"],
    relatedGlossaryIds: ["perpetual_vs_periodic", "cogs", "assets", "revenue_expenses"],
    autoSearchQuery:
      "الفرق بين الجرد المستمر والدوري وحساب تكلفة البضاعة المباعة FIFO المتوسط المرجح",
  },

  /* ------------------------------------------------------------------------
     Lesson 14 (Level 2 · order 14) — Adjusting Entries: Accruals & Deferrals
     ------------------------------------------------------------------------ */
  {
    id: "lesson_2_adjustments",
    level: 2,
    order: 14,
    skillId: "skill_l2_adjustments",
    skillTitleAr: "التسويات الجردية (المستحق والمقدم)",
    skillTitleEn: "Adjusting Entries: Accruals & Deferrals",
    titleAr: "التسويات الجردية (المستحق والمقدم)",
    titleEn: "Adjusting Entries: Accruals & Deferrals",
    estimatedMinutes: 11,
    prerequisites: ["lesson_1_principles", "lesson_2_ledgers_tb"],
    objectivesAr: [
      "تطبّق [[accrual_basis|مبدأ الاستحقاق]] في إثبات المصروف المستحق (2020) وسداده دون ازدواج.",
      "تميز بين المصروف المقدم (أصل متداول في دليل حسابات موسّع) والإيراد المقدم (التزام في دليل حسابات موسّع).",
      "تحسب نصيب الشهر الواحد عند التسوية الجردية للعقود السنوية أو الربع سنوية.",
    ],
    objectivesEn: [
      "Apply accrual basis to accrue unpaid expenses (2020) and settle them without double-counting.",
      "Distinguish Prepaid Expense (asset in extended CoA) from Unearned Revenue (liability in extended CoA).",
      "Recognize monthly expense/revenue portions from annual or quarterly prepayments.",
    ],
    intro: {
      colleague:
        "آخر كل شهر بنعمل «تظبيطة» عشان كل شهر يشيل حقه بس: مصروف استفدنا منه وما اتدفعش (2020)، أو إيجار/عقد اتدفع مقدمًا لـ 12 شهر (حسابات في دليل حسابات موسّع). ده قلب التسويات الجردية!",
      calm_lecturer:
        "تضمن التسويات الجردية تحميل كل فترة مالية بنصيبها العادل من الإيرادات والمصروفات عبر فصل الاستحقاق عن التدفق النقدي. نستخدم 2020 للمصروفات المستحقة، بينما نوضح المصروف المقدم والإيراد المقدم كحسابات في دليل حسابات موسّع.",
      direct_pro:
        "Accruals use 2020. Deferrals use extended CoA accounts (Prepaid Expense = cat-1 asset, Unearned Revenue = cat-2 liability). Adjust monthly; never double-count expense on payment.",
    },
    corePointsAr: [
      "المصروف المستحق (2020 في دليل EMG Trading): استفدنا منه هذا الشهر ولم يُدفع بعد ← Dr مصروف / Cr 2020.",
      "عند سداد المصروف المستحق الشهر التالي: Dr 2020 / Cr 1020 (ممنوع تسجيل المصروف مرة ثانية!).",
      "المصروف المقدم (في دليل حسابات موسّع — فئة 1 أصول): مدفوع مقدمًا لعدة شهور؛ كل شهر نحوّل نصيبه من الأصل إلى مصروف.",
      "الإيراد المقدم (في دليل حسابات موسّع — فئة 2 التزامات): محصّل من عميل قبل تقديم الخدمة؛ كل شهر نحوّل الجزء المُنجز إلى إيراد 4010.",
    ],
    corePointsEn: [
      "Accrued expense (EMG 2020): incurred now, unpaid → Dr Expense / Cr 2020.",
      "Later payment: Dr 2020 / Cr 1020 — NEVER debit the expense account twice!",
      "Prepaid expense (extended CoA, cat-1 asset): allocate monthly from asset to expense.",
      "Unearned revenue (extended CoA, cat-2 liability): recognize monthly as earned into 4010.",
    ],
    deskBridge: {
      studiedAr: "المصروف المستحق (2020) والمصروف/الإيراد المقدم (دليل موسّع).",
      inOfficeAr:
        "في جدول الإقفال الشهري، المحاسب بيفتح شيت «الإيجارات والعقود السنوية» ويسجّل قسط الشهر، ويتأكد إن فواتير الكهرباء والرواتب المستحقة داخلة في 2020.",
      documentHintAr:
        "جدول إطفاء المصروفات المقدمة + جدول العقود/الاشتراكات + فواتير نهاية الشهر غير المسددة.",
      mistakeToAvoidAr:
        "تحميل إيجار سنة كاملة كمصروف في شهر يناير وحده، أو تكرار مصروف الرواتب عند السداد في فبراير.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "المقدم زي كارت اشتراك جيم سنة كاملة: إنت لسه ما لعبتش غير شهر، يبقى الشهر ده بس مصروف والـ 11 شهر الباقيين رصيد ليك (أصل). ولو انت الجيم، فده التزام عليك تقدّم خدمة 11 شهر!",
        calm_lecturer:
          "التسويات الجردية تقسم العقود الممتدة زمنيًا إلى شرائح شهرية عادلة تعكس الاستهلاك الفعلي أو الأداء الفعلي.",
        direct_pro:
          "Deferrals sit on the Balance Sheet first and bleed into the Income Statement month by month.",
      },
      simplerExample: {
        colleague:
          "دفعت 1,200.00 إيجار سنة مقدم ← كل شهر بتسحب 100.00 مصروف إيجار من أصل الإيجار المقدم.",
        calm_lecturer:
          "مع نهاية كل شهر ينخفض الأصل المقدم بمقدار القسط الشهري ويرتفع المصروف المقابل.",
        direct_pro:
          "1,200 / 12 = 100/mo. Dr Rent Expense 100 / Cr Prepaid Rent 100.",
      },
      stepByStep: {
        colleague: [
          "حدد نوع البند: مستحق ما اتدفعش، ولا مقدم اتدفع بدري؟",
          "اقسم المبلغ الإجمالي على عدد شهور العقد عشان تجيب نصيب الشهر.",
          "اكتب قيد تسوية آخر الشهر يربط الميزانية بقائمة الدخل.",
          "لما تدفع مصروف مستحق الشهر الجاي، اقفل 2020 — ما تلمسش المصروف تاني!",
        ],
        calm_lecturer: [
          "راجع أرصدة العقود والفواتير المستحقة بنهاية الفترة.",
          "احسب نصيب الفترة الحالية بدقة زمنية.",
          "سجّل قيد التسوية اللازم بين الحساب الدائم وحساب النتيجة.",
          "تحقق من أن السداد اللاحق للمستحق يغلق الالتزام 2020 فقط.",
        ],
        direct_pro: [
          "1. Accrue unpaid service: Dr Exp / Cr 2020.",
          "2. Pay accrued later: Dr 2020 / Cr 1020.",
          "3. Prepaid amortize: Dr Exp / Cr Prepaid.",
          "4. Unearned earn: Dr Unearned / Cr 4010.",
        ],
      },
      impactTable: [
        {
          label: "تسجيل مصروف مستحق (2020)",
          effect: "down",
          note: "يزيد الالتزامات والمصروفات ويخفض صافي الربح.",
        },
        {
          label: "إطفاء إيجار مقدم",
          effect: "down",
          note: "يخفض الأصل المقدم ويثبت مصروف إيجار الشهر (5030).",
        },
        {
          label: "تحقق جزء من إيراد مقدم",
          effect: "up",
          note: "يخفض الالتزام ويرفع إيراد المبيعات/الخدمات (4010).",
        },
      ],
    },
    workedExample: {
      titleAr: "استحقاق كهرباء يناير (1,500.00) وسدادها في فبراير",
      scenarioLines: [
        "استهلك المكتب كهرباء في يناير بقيمة 1,500.00 ولم تُسدد الفاتورة إلا في فبراير.",
        "نطبّق مبدأ الاستحقاق باستخدام حساب 2020 مصروفات مستحقة.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "31 يناير — قيد الاستحقاق",
          detailAr: "Dr 5040 الكهرباء والمرافق (1,500.00) | Cr 2020 مصروفات مستحقة (1,500.00).",
          visualTag: "استحقاق",
        },
        {
          stepNumber: 2,
          titleAr: "فبراير — قيد السداد",
          detailAr: "Dr 2020 مصروفات مستحقة (1,500.00) | Cr 1020 البنك (1,500.00).",
          visualTag: "سداد",
        },
      ],
      verificationAr:
        "حساب 2020 تصفّر (1,500.00 − 1,500.00 = 0.00)، ومصروف الكهرباء 5040 تحمّله شهر يناير وحده ✓.",
    },
    fadedExample: {
      promptAr:
        "دفعت الشركة إيجار 12 شهرًا مقدمًا في 1 يناير بمبلغ 24,000.00 (مسجّل في حساب «إيجار مقدم» — أصل متداول في دليل حسابات موسّع). ما قيد التسوية في 31 يناير؟",
      givenSummaryLines: [
        "الإيجار السنوي المدفوع مقدمًا = 24,000.00.",
        "نصيب الشهر الواحد = 24,000.00 ÷ 12 = 2,000.00.",
      ],
      missingLabelAr: "قيد تسوية إيجار يناير",
      options: [
        {
          id: "A",
          labelAr: "Dr 5030 مصروف الإيجار (2,000.00) | Cr إيجار مقدم — أصل متداول (2,000.00)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "Dr 5030 مصروف الإيجار (24,000.00) | Cr 1020 البنك (24,000.00)",
          isCorrect: false,
          misconceptionId: "prepaid_vs_accrued",
          customNoteAr:
            "تحمّل سنة كاملة على شهر يناير وحده يشوّه ربح يناير! نصيب الشهر 2,000.00 فقط.",
        },
        {
          id: "C",
          labelAr: "Dr إيجار مقدم (2,000.00) | Cr 5030 مصروف الإيجار (2,000.00)",
          isCorrect: false,
          customNoteAr:
            "عكست القيد! الإيجار المقدم (الأصل) ينقص دائن، ومصروف الإيجار 5030 يزيد مدين.",
        },
        {
          id: "D",
          labelAr: "Dr 5030 مصروف الإيجار (2,000.00) | Cr 2020 مصروفات مستحقة (2,000.00)",
          isCorrect: false,
          misconceptionId: "prepaid_vs_accrued",
          customNoteAr:
            "الإيجار مدفوع مقدمًا بالفعل! فمش التزام مستحق (2020) بل يُخصم من أصل «إيجار مقدم».",
        },
      ],
      solutionExplain: {
        colleague:
          "سحبنا شهر واحد بس (2,000.00) من أصل الإيجار المقدم وحطيناه على 5030 مصروف الإيجار، وفضل 22,000.00 لباقي السنة.",
        calm_lecturer:
          "يُعترف بقسط يناير (2,000.00) كمصروف في قائمة الدخل مقابل تخفيض أصل الإيجار المقدم.",
        direct_pro:
          "Dr 5030 2,000.00 / Cr Prepaid Rent (extended CoA) 2,000.00. Remaining asset = 22,000.00.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l2_adj_unearned_rev",
        titleAr: "إثبات شهر مكتسب من عقد صيانة مقدم",
        scenarioAr:
          "دفع عميل 12,000.00 مقدمًا في 1 يناير مقابل عقد صيانة لمدة 3 شهور (سُجّل في حساب «إيراد مقدم» — التزام في دليل حسابات موسّع). في 31 يناير أتمّت الشركة شهرًا واحدًا من الخدمة. ما القيد الصحيح؟",
        hintAr:
          "نصيب الشهر = 12,000.00 ÷ 3. بنقلل الالتزام مدين ونثبت الإيراد 4010 دائن.",
        options: [
          {
            id: "A",
            labelAr: "Dr إيراد مقدم — التزام (4,000.00) | Cr 4010 (4,000.00) والمتبقي التزام 8,000.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "Dr 1020 البنك (12,000.00) | Cr 4010 (12,000.00)",
            isCorrect: false,
            misconceptionId: "cash_equals_revenue",
            customNoteAr:
              "استلمنا الفلوس لكن لسه ما قدمناش غير شهر واحد! إثبات الـ 12,000.00 كلها إيراد في يناير مخالف للاستحقاق.",
          },
          {
            id: "C",
            labelAr: "Dr 4010 (4,000.00) | Cr إيراد مقدم (4,000.00)",
            isCorrect: false,
            customNoteAr:
              "عكست القيد! الإيراد المكتسب يرفع 4010 دائن ويخفض التزام الإيراد المقدم مدين.",
          },
          {
            id: "D",
            labelAr: "عدم عمل أي قيد حتى انتهاء الـ 3 شهور",
            isCorrect: false,
            misconceptionId: "prepaid_vs_accrued",
            customNoteAr:
              "الخدمة اتقدمت فعلًا في يناير، فلازم يناير ياخد حقه من الإيراد (4,000.00).",
          },
        ],
        verificationLines: [
          "المدين: إيراد مقدم (التزام في دليل موسّع) = 4,000.00.",
          "الدائن: 4010 إيرادات المبيعات/الخدمات = 4,000.00.",
          "الرصيد المتبقي كالتزام لشهرَي فبراير ومارس = 12,000.00 − 4,000.00 = 8,000.00 ✓.",
        ],
        praise: {
          colleague:
            "ممتاز! اعترفت بـ 4,000.00 إيراد يناير بس، وخليت الـ 8,000.00 الباقية التزام لحد ما الخدمة تتقدم.",
          calm_lecturer:
            "معالجة سليمة للإيراد المقدم وفق مبدأ الاعتراف بالإيراد والاستحقاق.",
          direct_pro:
            "Correct. Dr Unearned Revenue 4,000.00 / Cr 4010 4,000.00. Remaining liability = 8,000.00.",
        },
      },
      {
        contextId: "ctx_l2_adj_pay_accrued",
        titleAr: "سداد رواتب مستحقة من الشهر الماضي",
        scenarioAr:
          "في 31 يناير استُحقت رواتب غير مدفوعة بمبلغ 3,000.00 وتم إثباتها (Dr 5020 / Cr 2020). في 5 فبراير دفعناها عبر البنك (1020). ما القيد الصحيح في 5 فبراير؟",
        hintAr:
          "المصروف 5020 تحمّله شهر يناير بالفعل! فبراير يسدد الالتزام 2020 فقط.",
        options: [
          {
            id: "A",
            labelAr: "Dr 2020 (3,000.00) | Cr 1020 (3,000.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "Dr 5020 (3,000.00) | Cr 1020 (3,000.00)",
            isCorrect: false,
            misconceptionId: "prepaid_vs_accrued",
            customNoteAr:
              "فخ مزدوج! كده حسبت مصروف الرواتب مرتين (في يناير وفبراير = 6,000.00) وتركت 2020 مفتوحًا!",
          },
          {
            id: "C",
            labelAr: "Dr 1020 (3,000.00) | Cr 2020 (3,000.00)",
            isCorrect: false,
            misconceptionId: "bank_statement_perspective_swap",
            customNoteAr:
              "عكست القيد: السداد يخفض البنك دائن ويخفض الالتزام 2020 مدين.",
          },
          {
            id: "D",
            labelAr: "Dr 5020 (3,000.00) | Cr 2020 (3,000.00)",
            isCorrect: false,
            customNoteAr:
              "ده قيد استحقاق تاني مش سداد! السداد لازم يظهر فيه خروج البنك 1020.",
          },
        ],
        verificationLines: [
          "حساب 2020: 3,000.00 دائن (يناير) − 3,000.00 مدين (فبراير) = 0.00 ✓.",
          "حساب 5020 (رواتب فبراير): لم يتضخم بـ 3,000.00 تخص يناير ✓.",
        ],
        praise: {
          colleague:
            "شاطر جدًا! ما كررتش المصروف في فبراير — قفلت الالتزام 2020 قدام البنك 1020 وبس.",
          calm_lecturer:
            "إجابة دقيقة تمنع ازدواج المصروف وتغلق الالتزام المستحق في توقيت سداده.",
          direct_pro:
            "Correct. Dr 2020 3,000.00 / Cr 1020 3,000.00. No double-counted expense.",
        },
      },
    ],
    summary: {
      colleague:
        "المستحق يثبت المصروف الآن على 2020 ولما تدفعه تقفل 2020 بس. والمقدم (دليل موسّع) بيتوزع على الشهور عشان كل شهر ياخد حقه بالظبط.",
      calm_lecturer:
        "التسويات الجردية ضرورة حتمية لعدالة قائمة الدخل والمركز المالي في ظل مبدأ الاستحقاق.",
      direct_pro:
        "Accruals = 2020 (settle without re-expensing). Deferrals = extended CoA monthly allocation.",
    },
    relatedCoaCodes: ["1020", "2020", "4010", "5020", "5030", "5040"],
    relatedGlossaryIds: ["accrual_basis", "liabilities", "assets", "profit_vs_cash"],
    autoSearchQuery:
      "شرح التسويات الجردية المصروف المستحق والمقدم والإيراد المستحق والمقدم قيود",
  },

  /* ------------------------------------------------------------------------
     Lesson 15 (Level 2 · order 15) — Depreciation, Provisions & Disposal
     ------------------------------------------------------------------------ */
  {
    id: "lesson_2_depreciation",
    level: 2,
    order: 15,
    skillId: "skill_l2_depreciation",
    skillTitleAr: "الإهلاك الشهري والمخصصات واستبعاد الأصول",
    skillTitleEn: "Depreciation, Provisions & Asset Disposal",
    titleAr: "الإهلاك الشهري والمخصصات واستبعاد الأصول",
    titleEn: "Depreciation, Provisions & Asset Disposal",
    estimatedMinutes: 11,
    prerequisites: ["lesson_2_adjustments"],
    objectivesAr: [
      "تحسب قسط [[depreciation|الإهلاك]] بالقسط الثابت مع مراعاة القيمة التخريدية (Salvage).",
      "تستخدم الحساب العكسي 1060 لإيجاد صافي القيمة الدفترية (NBV = 1050 − 1060).",
      "تسجّل بيع/استبعاد الأصل الثابت مع ربح أو خسارة الاستبعاد وتفهم فكرة المخصصات بمبدأ الحيطة والحذر.",
    ],
    objectivesEn: [
      "Compute straight-line depreciation correctly after subtracting salvage value.",
      "Use contra-asset 1060 to compute Net Book Value (NBV = 1050 − 1060).",
      "Record fixed asset disposals at a gain or loss, and grasp provisions/allowances conceptually.",
    ],
    intro: {
      colleague:
        "الأصول الثابتة (1050) مش بتتكتب مصروف مرة واحدة — بتتوزع على عمرها بـ «الإهلاك» في 5050 و1060. ولما نبيع أصل قديم بنقارن سعر البيع بالقيمة الدفترية مش بالتكلفة الأصلية!",
      calm_lecturer:
        "يعرض هذا الدرس حساب الإهلاك بالقسط الثابت مع القيمة التخريدية، ووظيفة مجمع الإهلاك (1060)، وقيود استبعاد الأصول الثابتة، إلى جانب المفهوم الأساسي للمخصصات مثل مخصص الديون المشكوك فيها (في دليل حسابات موسّع).",
      direct_pro:
        "Straight-line = (Cost − Salvage) ÷ Life. NBV = 1050 − 1060. Disposal Gain/Loss = Proceeds − NBV. Never credit 4010 for asset disposal.",
    },
    corePointsAr: [
      "قسط الإهلاك السنوي (القسط الثابت) = (التكلفة التاريخية − القيمة التخريدية) ÷ العمر الإنتاجي بالسنوات.",
      "[[contra_account|1060 مجمع الإهلاك]]: حساب أصل عكسي رصيده الطبيعي دائن، يظهر مطروحًا من 1050 لإظهار صافي القيمة الدفترية (NBV).",
      "عند بيع أصل ثابت: نقفل التكلفة (1050 دائن) ونقفل مجمع الإهلاك (1060 مدين) ونثبت ربح أو خسارة الاستبعاد (الفرق عن NBV).",
      "توضيح الدليل: في EMG Trading نستخدم 5060 لخسائر الاستبعاد الصغيرة، بينما يخصص دليل حسابات موسّع حسابات منفصلة لأرباح وخسائر الاستبعاد ومخصص الديون المشكوك فيها.",
      "المخصصات (مثل مخصص الديون المشكوك في تحصيلها — في دليل حسابات موسّع) تطبق مبدأ الحيطة والحذر والمقابلة للخسائر المحتملة.",
    ],
    corePointsEn: [
      "Straight-line annual depreciation = (Cost − Salvage Value) ÷ Useful Life (years).",
      "1060 Accumulated Depreciation is a credit-normal contra-asset subtracted from 1050 for NBV.",
      "On disposal: derecognize 1050 (Cr) and 1060 (Dr); recognize Gain/Loss = Proceeds − NBV.",
      "CoA note: extended CoA provides dedicated disposal gain/loss and allowance for doubtful accounts.",
      "Provisions/allowances apply Prudence and Matching for probable future losses.",
    ],
    deskBridge: {
      studiedAr: "الإهلاك (5050/1060)، استبعاد الأصول الثابتة، وفكرة المخصصات.",
      inOfficeAr:
        "سجل الأصول الثابتة (Fixed Asset Register) في Excel أو ERP بيحسب قسط كل شهر أوتوماتيك، ولما تبيع لابتوب قديم لازم تشيله هو ومجمّع إهلاكه من السجل فورًا.",
      documentHintAr:
        "سجل الأصول الثابتة + قرار استبعاد/محضر بيع أصل + إيداع بنكي.",
      mistakeToAvoidAr:
        "إهمال القيمة التخريدية عند حساب الإهلاك، أو تسجيل ثمن بيع أصل مستعمل داخل إيرادات المبيعات 4010!",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "تخيل عربية اشتريتها بـ 100 وقررت تبيعها خردة بعد 5 سنين بـ 20: يبقى اللي فعليًا استهلكته هو 80 بس على 5 سنين (16 كل سنة) — الـ 20 دي القيمة التخريدية.",
        calm_lecturer:
          "الإهلاك يوزّع التكلفة القابلة للإهلاك (التكلفة مطروحًا منها الخردة) على سنوات الانتفاع دون المساس بالتكلفة التاريخية داخل 1050.",
        direct_pro:
          "Depreciable base = Cost − Salvage. 1050 never changes until disposal; 1060 accumulates consumption.",
      },
      simplerExample: {
        colleague:
          "جهاز تكلفته 10,000.00 ومجمّع إهلاكه 4,000.00 يبقى قيمته الدفترية 6,000.00. لو بعته بـ 5,500.00 خسرت 500.00، لو بعته بـ 7,000.00 كسبت 1,000.00.",
        calm_lecturer:
          "الربح أو الخسارة عند الاستبعاد هو الفرق بين المتحصل النقدي وصافي القيمة الدفترية لحظة البيع.",
        direct_pro:
          "NBV = 10,000 − 4,000 = 6,000. Sell 5,500 → (500) loss. Sell 7,000 → +1,000 gain.",
      },
      stepByStep: {
        colleague: [
          "اطرح القيمة التخريدية من التكلفة عشان تجيب المبلغ القابل للإهلاك.",
          "اقسم على عدد السنين أو الشهور (Dr 5050 / Cr 1060).",
          "عند البيع: احسب NBV = التكلفة − مجمع الإهلاك.",
          "اقفل 1050 دائن و1060 مدين، وحط الفرق ربح أو خسارة استبعاد (مش 4010).",
        ],
        calm_lecturer: [
          "تحقق من التكلفة، القيمة التخريدية، والعمر الإنتاجي للأصل.",
          "أثبت قسط الإهلاك الدوري في 5050 ومجمع الإهلاك العكسي في 1060.",
          "عند الاستبعاد: صفّر رصيد الأصل ومجمّع إهلاكه في الدفاتر.",
          "قارن سعر البيع بصافي القيمة الدفترية لتحديد الربح أو الخسارة الرأسمالية.",
        ],
        direct_pro: [
          "1. Dep = (Cost − Salvage) ÷ Life.",
          "2. Entry: Dr 5050 / Cr 1060.",
          "3. Disposal: Dr Cash + Dr 1060 | Cr 1050 (+ Dr Loss or Cr Gain).",
        ],
      },
      impactTable: [
        {
          label: "قسط الإهلاك الشهري",
          effect: "down",
          note: "مصروف غير نقدي: يخفض الربح وصافي قيمة الأصول دون حركة كاش.",
        },
        {
          label: "1060 مجمع الإهلاك",
          effect: "down",
          note: "حساب عكسي دائن يُطرح من 1050 داخل الأصول.",
        },
        {
          label: "بيع أصل بسعر > NBV",
          effect: "up",
          note: "ينتج ربح استبعاد (في دليل موسّع)، وليس إيراد مبيعات نشاط (4010).",
        },
      ],
    },
    workedExample: {
      titleAr: "إهلاك شهري لمعدات مكتبية (60,000.00)",
      scenarioLines: [
        "تكلفة المعدات (1050) = 60,000.00.",
        "القيمة التخريدية = 0.00 | العمر الإنتاجي = 60 شهرًا (5 سنوات).",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "حساب القسط الشهري",
          detailAr: "(60,000.00 − 0.00) ÷ 60 شهرًا = 1,000.00 شهريًا.",
          visualTag: "1,000.00",
        },
        {
          stepNumber: 2,
          titleAr: "القيد الشهري",
          detailAr: "Dr 5050 مصروف الإهلاك (1,000.00) | Cr 1060 مجمع الإهلاك (1,000.00).",
          visualTag: "قيد شهري",
        },
      ],
      verificationAr:
        "بعد الشهر الأول: NBV = 60,000.00 (1050) − 1,000.00 (1060) = 59,000.00 ✓.",
    },
    fadedExample: {
      promptAr:
        "طابعة تكلفتها 12,000.00 (1050)، ومجمع إهلاكها 200.00 (1060)، أي NBV = 11,800.00. بِعناها عبر البنك (1020) بمبلغ 10,800.00. ما القيد الصحيح؟",
      givenSummaryLines: [
        "التكلفة 1050 = 12,000.00.",
        "مجمع الإهلاك 1060 = 200.00 ← NBV = 11,800.00.",
        "المحصّل بالبنك 1020 = 10,800.00.",
      ],
      missingLabelAr: "قيد بيع الطابعة وخسارة الاستبعاد",
      options: [
        {
          id: "A",
          labelAr:
            "خسارة استبعاد (1,000.00) — Dr 1020 (10,800.00) + Dr 1060 (200.00) + Dr 5060 (1,000.00) | Cr 1050 (12,000.00)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "خسارة (1,200.00) — Dr 1020 (10,800.00) + Dr 5060 (1,200.00) | Cr 1050 (12,000.00)",
          isCorrect: false,
          customNoteAr:
            "نسيت تقفل مجمع الإهلاك 1060 (200.00 مدين)! الخسارة الحقيقية = 10,800.00 − 11,800.00 = (1,000.00).",
        },
        {
          id: "C",
          labelAr: "Dr 1020 (10,800.00) | Cr 4010 إيرادات المبيعات (10,800.00)",
          isCorrect: false,
          customNoteAr:
            "الطابعة أصل استخدام داخلي مش بضاعة مخزون! ما ينفعش تسجل ثمن بيعها في 4010 ولا تسيبها جوه 1050.",
        },
        {
          id: "D",
          labelAr:
            "ربح 1,000.00 — Dr 1020 (10,800.00) + Dr 1060 (200.00) | Cr 1050 (10,000.00) + Cr 4010 (1,000.00)",
          isCorrect: false,
          customNoteAr:
            "قارن السعر بـ NBV: بعنا بـ 10,800.00 أقل من 11,800.00 يبقى خسارة (1,000.00) مش ربح!",
        },
      ],
      solutionExplain: {
        colleague:
          "بعنا بأقل من القيمة الدفترية بـ 1,000.00 ففي خسارة استبعاد، وقفلنا 1060 مدين و1050 دائن بالكامل.",
        calm_lecturer:
          "يتوازن القيد عند 12,000.00 بإغلاق التكلفة ومجمع الإهلاك وإثبات الفرق (1,000.00) كخسارة استبعاد.",
        direct_pro:
          "NBV 11,800 − Proceeds 10,800 = Loss (1,000). Dr 1020 10,800 + Dr 1060 200 + Dr 5060 1,000 | Cr 1050 12,000.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l2_dep_salvage_nbv",
        titleAr: "حساب الإهلاك بالقيمة التخريدية وNBV بعد سنة",
        scenarioAr:
          "أصل ثابت تكلفته 54,000.00، قيمته التخريدية (Salvage) 6,000.00، وعمره الإنتاجي 4 سنوات (48 شهرًا). احسب الإهلاك السنوي، والشهري، وصافي القيمة الدفترية (NBV) بعد سنة واحدة.",
        hintAr:
          "اطرح القيمة التخريدية أولًا: 54,000.00 − 6,000.00 = 48,000.00، ثم اقسم على 4 سنوات.",
        options: [
          {
            id: "A",
            labelAr: "سنوي 12,000.00 | شهري 1,000.00 | القيمة الدفترية بعد سنة 42,000.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "سنوي 13,500.00 | شهري 1,125.00 | القيمة الدفترية بعد سنة 40,500.00",
            isCorrect: false,
            customNoteAr:
              "تجاهلت القيمة التخريدية (6,000.00)! الأساس القابل للإهلاك هو 54,000 − 6,000 = 48,000.00 وليس 54,000.00.",
          },
          {
            id: "C",
            labelAr: "سنوي 12,000.00 | شهري 1,000.00 | القيمة الدفترية بعد سنة 36,000.00",
            isCorrect: false,
            customNoteAr:
              "NBV = التكلفة التاريخية 54,000.00 − مجمع الإهلاك 12,000.00 = 42,000.00 (القيمة التخريدية لا تُطرح مرتين).",
          },
          {
            id: "D",
            labelAr: "سنوي 15,000.00 | شهري 1,250.00 | القيمة الدفترية بعد سنة 39,000.00",
            isCorrect: false,
            customNoteAr:
              "لا تُجمع القيمة التخريدية على التكلفة بل تُطرح منها قبل القسمة على 4 سنوات.",
          },
        ],
        verificationLines: [
          "الأساس القابل للإهلاك = 54,000.00 − 6,000.00 = 48,000.00.",
          "الإهلاك السنوي = 48,000.00 ÷ 4 = 12,000.00 | الشهري = 1,000.00.",
          "NBV بعد سنة = 54,000.00 − 12,000.00 = 42,000.00 ✓.",
        ],
        praise: {
          colleague:
            "ممتاز! طرحت القيمة التخريدية صح وما وقعتش في فخ 13,500.00.",
          calm_lecturer:
            "حساب دقيق للإهلاك السنوي والشهري وصافي القيمة الدفترية.",
          direct_pro:
            "Correct. Annual = 12,000.00, Monthly = 1,000.00, NBV Y1 = 42,000.00.",
        },
      },
      {
        contextId: "ctx_l2_dep_disposal_gain",
        titleAr: "بيع أصل ثابت بربح استبعاد",
        scenarioAr:
          "معدات تكلفتها 20,000.00 (1050)، ومجمع إهلاكها 8,000.00 (1060)، أي NBV = 12,000.00. بِعناها عبر البنك (1020) بمبلغ 13,500.00. ما القيد الصحيح؟",
        hintAr:
          "الربح الرأسمالي = 13,500.00 − 12,000.00 = 1,500.00 (حساب أرباح استبعاد أصول في دليل موسّع، وليس 4010).",
        options: [
          {
            id: "A",
            labelAr:
              "ربح استبعاد 1,500.00 — Dr 1020 (13,500.00) + Dr 1060 (8,000.00) | Cr 1050 (20,000.00) + Cr أرباح استبعاد أصول (1,500.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr:
              "Dr 1020 (13,500.00) + Dr 1060 (8,000.00) | Cr 1050 (20,000.00) + Cr 4010 إيرادات المبيعات (1,500.00)",
            isCorrect: false,
            customNoteAr:
              "فخ شائع! بيع أصل ثابت مستعمل ليس نشاطًا تجاريًا فلا يُسجل ضمن إيرادات المبيعات 4010، بل في حساب أرباح استبعاد أصول (في دليل موسّع).",
          },
          {
            id: "C",
            labelAr: "خسارة (6,500.00) — Dr 1020 (13,500.00) + Dr 5060 (6,500.00) | Cr 1050 (20,000.00)",
            isCorrect: false,
            customNoteAr:
              "نسيت إقفال مجمع الإهلاك 1060 (8,000.00 مدين)! البيع بـ 13,500.00 أعلى من NBV 12,000.00.",
          },
          {
            id: "D",
            labelAr: "Dr 1020 (13,500.00) | Cr 1050 (13,500.00)",
            isCorrect: false,
            customNoteAr:
              "كده تركت رصيد 6,500.00 عالقًا في 1050 ومجمع إهلاك 8,000.00 عالقًا في 1060!",
          },
        ],
        verificationLines: [
          "المدين: 1020 (13,500.00) + 1060 (8,000.00) = 21,500.00.",
          "الدائن: 1050 (20,000.00) + أرباح استبعاد أصول (1,500.00) = 21,500.00 ✓.",
        ],
        praise: {
          colleague:
            "برافو! عرفت تقفل الأصل ومجمعه وتثبت ربح الاستبعاد 1,500.00 برّه إيرادات المبيعات 4010.",
          calm_lecturer:
            "قيد استبعاد متوازن وسليم يفرّق بين الأرباح الرأسمالية وإيرادات النشاط الرئيسي.",
          direct_pro:
            "Correct. Dr 1020 13,500 + Dr 1060 8,000 | Cr 1050 20,000 + Cr Gain on Disposal 1,500.",
        },
      },
    ],
    summary: {
      colleague:
        "اطرح الخردة قبل حساب الإهلاك، واستخدم 1060 لحساب NBV، وعند البيع اقفل الأصل ومجمعه وسجل ربح/خسارة الاستبعاد برّه 4010.",
      calm_lecturer:
        "يعكس الإهلاك استهلاك الأصول عبر عمرها الإنتاجي، كما تضمن قيود الاستبعاد السليمة نظافة سجل الأصول وعدالة النتائج.",
      direct_pro:
        "SL = (Cost − Salvage) ÷ Life. NBV = 1050 − 1060. Disposal Gain/Loss ≠ 4010.",
    },
    relatedCoaCodes: ["1020", "1050", "1060", "5050", "5060"],
    relatedGlossaryIds: ["depreciation", "contra_account", "assets", "accrual_basis"],
    autoSearchQuery:
      "حساب الإهلاك بالقسط الثابت وقيود استبعاد وبيع الأصول الثابتة ربح أو خسارة",
  },

  /* ------------------------------------------------------------------------
     Lesson 16 (Level 3 · order 16) — Closing Entries & Period Lock
     ------------------------------------------------------------------------ */
  {
    id: "lesson_3_closing",
    level: 3,
    order: 16,
    skillId: "skill_l3_closing",
    skillTitleAr: "قيود الإقفال وقفل الفترة المالية",
    skillTitleEn: "Closing Entries & Period Lock",
    titleAr: "قيود الإقفال وقفل الفترة المالية",
    titleEn: "Closing Entries & Period Lock",
    estimatedMinutes: 10,
    prerequisites: ["lesson_2_adjustments", "lesson_2_depreciation"],
    objectivesAr: [
      "تفرّق بين الحسابات الدائمة (1xxx، 2xxx، 3xxx) والحسابات المؤقتة (4xxx، 5xxx).",
      "تثبت قيود إقفال صافي الربح أو الخسارة في حساب 3020 الأرباح المحتجزة.",
      "تفهم لماذا تظل قائمة الدخل للفترة المقفلة قابلة للقراءة والتحليل الإداري بعد الإقفال.",
    ],
    objectivesEn: [
      "Separate Permanent accounts (1xxx, 2xxx, 3xxx) from Temporary accounts (4xxx, 5xxx).",
      "Close net profit or net loss into Retained Earnings (3020).",
      "Understand why closed-period Income Statements remain readable for management analysis.",
    ],
    intro: {
      colleague:
        "آخر الشهر بعد التسويات بنعمل «تصفير لعدّاد الإيرادات والمصروفات» عشان الشهر الجديد يبدأ على نظيف! ده الإقفال: النتيجة بتدخل في 3020 الأرباح المحتجزة، والميزانية بتكمل معانا.",
      calm_lecturer:
        "تهدف قيود الإقفال إلى تصفير الحسابات المؤقتة (4xxx و5xxx) وترحيل صافي النتيجة إلى الأرباح المحتجزة (3020)، مع تجميد الفترة لمنع أي تعديل لاحق.",
      direct_pro:
        "Permanent (1/2/3xxx) carry forward. Temporary (4/5xxx) reset to 0.00 into 3020. Profit → Cr 3020; Loss → Dr 3020.",
    },
    corePointsAr: [
      "الحسابات الدائمة (الميزانية — 1xxx و2xxx و3xxx): لا تُصفّر أبدًا، بل تُرحّل أرصدتها كأرصدة افتتاحية للفترة القادمة.",
      "الحسابات المؤقتة (قائمة الدخل — 4xxx و5xxx): تُقفل وتُصفّر إلى 0.00 بنهاية الفترة لتبدأ الفترة الجديدة بصفحة نظيفة.",
      "صافي الربح يُقفل في 3020 دائنًا (يزوّد [[equity|حقوق الملكية]])؛ وصافي الخسارة يُقفل في 3020 مدينًا (يخفض حقوق الملكية).",
      "إقفال الفترة لا يمحو قائمة الدخل! تقارير الفترة المقفلة تظل قابلة للقراءة والتحليل باستبعاد قيد الإقفال من تقرير الأداء.",
    ],
    corePointsEn: [
      "Permanent accounts (1xxx–3xxx) carry forward as next period opening balances.",
      "Temporary accounts (4xxx–5xxx) reset to 0.00 at period close.",
      "Net Profit credits 3020 (increases Equity); Net Loss debits 3020 (decreases Equity).",
      "Closed-period Income Statements remain readable because reporting excludes the closing entry itself.",
    ],
    deskBridge: {
      studiedAr: "الحسابات الدائمة والمؤقتة وإقفال النتيجة في 3020.",
      inOfficeAr:
        "بعد ما المدير يعتمد ميزان المراجعة بعد التسويات، بنعمل قفل للفترة (Period Lock) عشان محدش يرحّل فاتورة بالغلط على شهر اتسلّم وتقريره خرج.",
      documentHintAr:
        "ميزان المراجعة بعد التسويات + قيد الإقفال الآلي (CLS) + محضر اعتماد إقفال الفترة.",
      mistakeToAvoidAr:
        "الاعتقاد بأن الأصول والخصوم تُصفّر آخر الفترة، أو عكس جانب 3020 عند إقفال الربح والخسارة.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "زي عدّاد رحلات في عربية: عدّاد الرحلة (4xxx و5xxx) بتصفّره أول كل شهر عشان تعرف مشيت الشهر ده كام، لكن العدّاد الكلي للعربية (1xxx و2xxx و3xxx) بيفضل يكمل!",
        calm_lecturer:
          "الحسابات المؤقتة تقيس الأداء خلال فترة محددة ثم تُجمّع نتيجتها في الأرباح المحتجزة الدائمة.",
        direct_pro:
          "4/5xxx = trip odometer (reset). 1/2/3xxx = lifetime odometer (carry forward).",
      },
      simplerExample: {
        colleague:
          "كسبت 100.00 الشهر ده ← 3020 يزيد دائن 100.00. خسرت 20.00 ← 3020 ينقص مدين 20.00.",
        calm_lecturer:
          "طبيعة حقوق الملكية دائنة؛ لذا يزيدها الربح دائنًا وتخفضها الخسارة مدينًا.",
        direct_pro:
          "Profit 100 → Cr 3020 100. Loss (20) → Dr 3020 20.",
      },
      stepByStep: {
        colleague: [
          "راجع إن كل التسويات (مستحق، مقدم، إهلاك) اترحلت.",
          "اقفل حسابات الإيرادات (4xxx) مدين، والمردودات والمصروفات (4020/5xxx) دائن.",
          "رحّل الفرق إلى 3020 (دائن لو ربح / مدين لو خسارة).",
          "اقفل الفترة (Lock) عشان تمنع أي قيد متأخر عليها.",
        ],
        calm_lecturer: [
          "تأكد من توازن ميزان المراجعة بعد التسويات.",
          "أثبت قيد إقفال الحسابات المؤقتة بالكامل إلى حساب 3020.",
          "تحقق من تصفير 4xxx و5xxx وبقاء 1xxx–3xxx قائمة.",
          "فعل قفل الفترة المحاسبية لحماية التقارير المعتمدة.",
        ],
        direct_pro: [
          "1. Finalize adjustments & TB.",
          "2. Zero 4xxx & 5xxx into 3020.",
          "3. Verify only 1/2/3xxx carry balances.",
          "4. Lock period.",
        ],
      },
      impactTable: [
        {
          label: "إقفال صافي الربح",
          effect: "up",
          note: "3020 دائن → تزداد حقوق الملكية.",
        },
        {
          label: "إقفال صافي الخسارة",
          effect: "down",
          note: "3020 مدين → تنخفض حقوق الملكية.",
        },
        {
          label: "تصفير 4xxx و5xxx",
          effect: "none",
          note: "يهيئ الفترة التالية بينما تظل تقارير الفترة المقفلة مقروءة.",
        },
      ],
    },
    workedExample: {
      titleAr: "إقفال يناير 2026 الفعلي في EMG Trading (Tax OFF)",
      scenarioLines: [
        "صافي المبيعات (4010 ناقص 4020/4030) = 75,000.00.",
        "تكلفة البضاعة المباعة (5010/5015 صافي) = 52,400.00.",
        "المصروفات التشغيلية والإدارية (5020–5060) = 42,350.00.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "حساب صافي النتيجة",
          detailAr: "75,000.00 − (52,400.00 + 42,350.00 = 94,750.00) = صافي خسارة (19,750.00).",
          visualTag: "خسارة",
        },
        {
          stepNumber: 2,
          titleAr: "أثر الإقفال على 3020",
          detailAr: "بما أن النتيجة خسارة، يُجعل حساب 3020 الأرباح المحتجزة مدينًا بمبلغ 19,750.00.",
          visualTag: "Dr 3020",
        },
      ],
      verificationAr:
        "بعد الإقفال: كل حسابات 4xxx و5xxx = 0.00، ورصيد 3020 = (19,750.00) مدين، وتظل قائمة دخل يناير مقروءة للإدارة ✓.",
    },
    fadedExample: {
      promptAr:
        "حققت شركة إيرادات 100,000.00 ومصروفات إجمالية 68,000.00، فكان صافي الربح 32,000.00. عند إقفاله في حساب 3020 الأرباح المحتجزة، في أي جانب يُسجّل؟",
      givenSummaryLines: [
        "الإيرادات = 100,000.00.",
        "المصروفات = 68,000.00.",
        "صافي الربح = 32,000.00.",
      ],
      missingLabelAr: "جانب إقفال الربح في 3020",
      options: [
        {
          id: "A",
          labelAr: "3020 دائن بمبلغ 32,000.00 (لأن الربح يزوّد حقوق الملكية)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "3020 مدين بمبلغ 32,000.00",
          isCorrect: false,
          misconceptionId: "credit_is_bad_debit_is_good",
          customNoteAr:
            "حقوق الملكية طبيعتها دائنة! جعل 3020 مدينًا يعني تخفيضها وكأن هناك خسارة مش ربح.",
        },
        {
          id: "C",
          labelAr: "1010 الصندوق مدين بمبلغ 32,000.00",
          isCorrect: false,
          misconceptionId: "cash_equals_profit",
          customNoteAr:
            "الإقفال لا يضيف كاش للصندوق؛ الربح يُقفل في 3020 الأرباح المحتجزة فقط.",
        },
        {
          id: "D",
          labelAr: "3010 رأس المال دائن بمبلغ 32,000.00",
          isCorrect: false,
          customNoteAr:
            "رأس المال 3010 لمساهمات المالك فقط؛ أرباح النشاط تُقفل في 3020 الأرباح المحتجزة.",
        },
      ],
      solutionExplain: {
        colleague:
          "الربح بيزوّد حقوق الملكية وحساب 3020 طبيعته دائن، فبيتقفل دائن بـ 32,000.00.",
        calm_lecturer:
          "يُضاف صافي الربح إلى جانب الدائن من حساب الأرباح المحتجزة (3020) لزيادة حقوق الملكية.",
        direct_pro:
          "Net Profit 32,000.00 → Cr 3020 32,000.00.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l3_cl_which_accounts",
        titleAr: "أي حسابات تُصفّر وأيها تُرحّل لشهر فبراير؟",
        scenarioAr:
          "بعد إقفال فترة 2026-01 بنجاح، أي مجموعة من الحسابات تُصفّر إلى 0.00 لبداية 2026-02 وأي مجموعة تُرحّل أرصدتها؟",
        hintAr:
          "قارن حسابات قائمة الدخل (المؤقتة) بحسابات المركز المالي (الدائمة).",
        options: [
          {
            id: "A",
            labelAr:
              "تُصفَّر الإيرادات والمصروفات (4xxx و5xxx) وتُرحَّل الأصول والخصوم والحقوق (1xxx و2xxx و3xxx)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "تُصفَّر الأصول والخصوم (1xxx و2xxx) وتُرحَّل الإيرادات والمصروفات",
            isCorrect: false,
            customNoteAr:
              "ده عكس الواقع تمامًا! فلوس البنك والعملاء والموردين ما بتختفيش أول الشهر، دي حسابات دائمة.",
          },
          {
            id: "C",
            labelAr: "تُصفَّر جميع الحسابات (1xxx حتى 5xxx) في بداية كل شهر",
            isCorrect: false,
            customNoteAr:
              "تصفير حسابات الميزانية معناه مسح تاريخ الشركة بالكامل!",
          },
          {
            id: "D",
            labelAr: "لا يُصفَّر أي حساب، بل تتراكم المصروفات للأبد",
            isCorrect: false,
            customNoteAr:
              "لو ما اتصفّرتش 4xxx و5xxx مش هتعرف تقيس ربح كل فترة مستقلة.",
          },
        ],
        verificationLines: [
          "مؤقتة (تُصفّر إلى 0.00): 4xxx الإيرادات و5xxx التكاليف والمصروفات.",
          "دائمة (تُرحّل): 1xxx الأصول، 2xxx الخصوم، 3xxx حقوق الملكية ✓.",
        ],
        praise: {
          colleague:
            "مظبوط! الميزانية بتكمل معانا وقائمة الدخل بتبدأ على نظيف كل فترة.",
          calm_lecturer:
            "تمييز دقيق بين الحسابات المؤقتة التي تُقفل والحسابات الدائمة التي تُرحّل.",
          direct_pro:
            "Correct. 4/5xxx reset to 0.00; 1/2/3xxx carry forward.",
        },
      },
      {
        contextId: "ctx_l3_cl_net_loss_equity",
        titleAr: "أثر إقفال صافي خسارة على 3020 وإجمالي الحقوق",
        scenarioAr:
          "في شركة: رصيد رأس المال 3010 = 500,000.00 دائن، ورصيد أول المدة في 3020 الأرباح المحتجزة = 40,000.00 دائن. خلال الفترة: إيرادات 110,000.00، وتكاليف ومصروفات 125,000.00. احسب رصيد 3020 الجديد وإجمالي حقوق الملكية.",
        hintAr:
          "احسب صافي النتيجة أولًا: 110,000.00 − 125,000.00 = (15,000.00) خسارة.",
        options: [
          {
            id: "A",
            labelAr: "3020 = 25,000.00 دائن | إجمالي الحقوق 525,000.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "3020 = 55,000.00 دائن | إجمالي الحقوق 555,000.00",
            isCorrect: false,
            customNoteAr:
              "أضفت الخسارة بدل ما تطرحها! الخسارة (15,000.00) تخفض 3020 من 40,000.00 إلى 25,000.00.",
          },
          {
            id: "C",
            labelAr: "3020 = 40,000.00 دائن | إجمالي الحقوق 540,000.00",
            isCorrect: false,
            customNoteAr:
              "نسيت إقفال صافي خسارة الفترة (15,000.00) في 3020.",
          },
          {
            id: "D",
            labelAr: "3020 = (15,000.00) مدين | إجمالي الحقوق 485,000.00",
            isCorrect: false,
            customNoteAr:
              "كان فيه رصيد أرباح محتجزة سابقة 40,000.00 دائن؛ بنطرح منه 15,000.00 فيفضل 25,000.00 دائن.",
          },
        ],
        verificationLines: [
          "صافي النتيجة: 110,000.00 − 125,000.00 = (15,000.00) خسارة.",
          "3020 الجديد: 40,000.00 − 15,000.00 = 25,000.00 دائن.",
          "إجمالي الحقوق: 500,000.00 + 25,000.00 = 525,000.00 ✓.",
        ],
        praise: {
          colleague:
            "برافو! حسبت الخسارة صح وخصمتها من الأرباح المحتجزة السابقة فبقى الإجمالي 525,000.00.",
          calm_lecturer:
            "حساب سليم لرصيد الأرباح المحتجزة وإجمالي حقوق الملكية بعد إقفال صافي الخسارة.",
          direct_pro:
            "Correct. 3020 = 25,000.00 Cr; Total Equity = 525,000.00.",
        },
      },
    ],
    summary: {
      colleague:
        "بنصفّر 4xxx و5xxx جوه 3020 (دائن ربح / مدين خسارة)، والميزانية 1/2/3xxx بتكمل، وتقرير الشهر المقفول بيفضل مقروء دايمًا.",
      calm_lecturer:
        "يضمن إقفال الفترة فصل نتائج كل فترة زمنية بدقة مع حماية سلامة البيانات التاريخية.",
      direct_pro:
        "Reset 4/5xxx → 3020. Carry 1/2/3xxx. Lock period; historical IS stays readable.",
    },
    relatedCoaCodes: ["3010", "3020", "4010", "4020", "5010", "5060"],
    relatedGlossaryIds: ["equity", "trial_balance", "revenue_expenses"],
    autoSearchQuery:
      "شرح قيود الإقفال الحسابات الدائمة والمؤقتة وإقفال السنة المالية محاسبة",
  },

  /* ------------------------------------------------------------------------
     Lesson 17 (Level 3 · order 17) — Preparing & Reading Financial Statements
     ------------------------------------------------------------------------ */
  {
    id: "lesson_3_statements",
    level: 3,
    order: 17,
    skillId: "skill_l3_statements",
    skillTitleAr: "إعداد وقراءة القوائم المالية الأساسية",
    skillTitleEn: "Preparing & Reading Financial Statements",
    titleAr: "إعداد وقراءة القوائم المالية الأساسية",
    titleEn: "Preparing & Reading Financial Statements",
    estimatedMinutes: 12,
    prerequisites: ["lesson_3_closing"],
    objectivesAr: [
      "تربط بالترتيب الصحيح بين قائمة الدخل ← قائمة حقوق الملكية ← قائمة المركز المالي.",
      "تميز بين صافي المبيعات، ومجمل الربح، وصافي الربح/الخسارة في قائمة الدخل.",
      "تتأكد من توازن [[accounting_equation|المعادلة المحاسبية]] داخل الميزانية مع الحسابات العكسية.",
    ],
    objectivesEn: [
      "Trace the exact sequence: Income Statement → Equity Statement → Balance Sheet.",
      "Distinguish Net Sales, Gross Profit, and Net Profit/Loss.",
      "Verify Balance Sheet equilibrium including contra-assets like 1060.",
    ],
    intro: {
      colleague:
        "هنا بنحصد كل تعب الدورة المحاسبية! قائمة الدخل بتطلّع صافي الربح أو الخسارة، الرقم ده بيروح لحقوق الملكية، وبعدين يظبط الميزانية على الصفر بالقرش.",
      calm_lecturer:
        "يتناول الدرس البناء المتسلسل للقوائم المالية الأساسية وارتباطها العضوي باستخدام أرقام يناير 2026 المحققة في EMG Trading (بوضع Tax OFF).",
      direct_pro:
        "IS → Equity → BS. Net Income flows into 3020; Assets must equal Liabilities + Equity with 0.00 diff.",
    },
    corePointsAr: [
      "الترتيب الإلزامي لإعداد القوائم: (1) قائمة الدخل ← (2) التغير في حقوق الملكية ← (3) المركز المالي (الميزانية).",
      "صافي المبيعات = إجمالي المبيعات (4010) − المردودات والخصم المسموح (4020/4030).",
      "مجمل الربح = صافي المبيعات − تكلفة البضاعة المباعة الصافية (5010/5015).",
      "صافي الربح/الخسارة = مجمل الربح − المصروفات التشغيلية والإدارية (5020–5060).",
      "الحساب العكسي 1060 مجمع الإهلاك يُطرح من 1050 داخل الأصول لإظهار صافي القيمة الدفترية وليس ضمن الخصوم.",
    ],
    corePointsEn: [
      "Mandatory sequence: (1) Income Statement → (2) Statement of Equity → (3) Balance Sheet.",
      "Net Sales = Gross Sales (4010) − Returns & Discounts (4020/4030).",
      "Gross Profit = Net Sales − Net COGS (5010/5015).",
      "Net Income = Gross Profit − Operating Expenses (5020–5060).",
      "Contra-asset 1060 is deducted from 1050 within Assets, never listed as a Liability.",
    ],
    deskBridge: {
      studiedAr: "الربط بين قائمة الدخل وحقوق الملكية والمركز المالي.",
      inOfficeAr:
        "لما تبعت القوائم للإدارة أو البنك، أول حاجتين بيتبص عليهم: مجمل الربح بيتحسن ولا لأ؟ والميزانية متوازنة بفرق 0.00؟",
      documentHintAr:
        "ميزان المراجعة المعدّل ← قائمة الدخل ← قائمة حقوق الملكية ← المركز المالي.",
      mistakeToAvoidAr:
        "وضع مجمع الإهلاك (1060) ضمن الخصوم، أو تجاهل مردودات المبيعات (4020) عند حساب مجمل الربح.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "قائمة الدخل زي «فيديو» بيحكي عملنا إيه طول الشهر. الميزانية زي «صورة فوتوغرافية» بتوضح بنملك كام وعلينا كام في لحظة نهاية الشهر.",
        calm_lecturer:
          "قائمة الدخل تقيس الأداء خلال فترة، بينما تعرض قائمة المركز المالي الموقف المالي في تاريخ محدد.",
        direct_pro:
          "IS = video of the period. BS = snapshot at period end. Equity statement = the bridge between them.",
      },
      simplerExample: {
        colleague:
          "لو الميزانية: أصول 100.00 وخصوم 30.00 ورأس مال 50.00 ← يبقى أكيد الأرباح المحتجزة (3020) = 20.00.",
        calm_lecturer:
          "بموجب معادلة الميزانية: حقوق الملكية = الأصول − الخصوم، ومن ثم يُستنتج أي عنصر ناقص بدقة.",
        direct_pro:
          "A 100 − L 30 = E 70. Less Capital 50 = Retained Earnings 20.",
      },
      stepByStep: {
        colleague: [
          "ابدأ بقائمة الدخل وطلّع صافي الربح أو الخسارة.",
          "خذ الرقم ده وضيفه (أو اطرحه لو خسارة) على حقوق الملكية.",
          "ارسم المركز المالي: أصول (بالصافي بعد 1060) = خصوم + حقوق ملكية.",
          "اتأكد إن الفرق 0.00 بالقرش.",
        ],
        calm_lecturer: [
          "احسب صافي المبيعات ومجمل الربح وصافي النتيجة.",
          "حدّث رصيد حقوق الملكية بإضافة الربح أو خصم الخسارة.",
          "رتب الأصول المتداولة وغير المتداولة (مطروحًا منها 1060).",
          "طابق إجمالي الأصول مع مجموع الخصوم وحقوق الملكية.",
        ],
        direct_pro: [
          "1. IS: Net Sales − COGS = GP; GP − OpEx = NI.",
          "2. Equity: Beg + NI = End.",
          "3. BS: Assets (net of 1060) === L + E (0.00 diff).",
        ],
      },
      impactTable: [
        {
          label: "صافي ربح / (خسارة) الفترة",
          effect: "up",
          note: "الجسر الذي يربط قائمة الدخل بحقوق الملكية في الميزانية.",
        },
        {
          label: "1060 مجمع الإهلاك",
          effect: "down",
          note: "يُعرض مطروحًا من 1050 داخل الأصول لإظهار صافي القيمة الدفترية.",
        },
        {
          label: "4020 مردودات المبيعات",
          effect: "down",
          note: "يُطرح من 4010 للوصول إلى صافي المبيعات.",
        },
      ],
    },
    workedExample: {
      titleAr: "جسر قوائم يناير 2026 الفعلي — EMG Trading (Tax OFF)",
      scenarioLines: [
        "صافي المبيعات 75,000.00 | تكلفة البضاعة المباعة 52,400.00 | مصروفات تشغيلية 42,350.00.",
        "رأس المال 1,000,000.00 | إجمالي الخصوم 34,500.00 | إجمالي الأصول 1,014,750.00.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "قائمة الدخل",
          detailAr: "مجمل الربح = 75,000.00 − 52,400.00 = 22,600.00 | صافي الخسارة = 22,600.00 − 42,350.00 = (19,750.00).",
          visualTag: "دخل",
        },
        {
          stepNumber: 2,
          titleAr: "حقوق الملكية",
          detailAr: "1,000,000.00 + (19,750.00) = 980,250.00.",
          visualTag: "ملكية",
        },
        {
          stepNumber: 3,
          titleAr: "توازن المركز المالي",
          detailAr: "الأصول 1,014,750.00 === الخصوم 34,500.00 + حقوق الملكية 980,250.00.",
          visualTag: "فرق 0.00",
        },
      ],
      verificationAr:
        "34,500.00 + 980,250.00 = 1,014,750.00 === إجمالي الأصول 1,014,750.00 (الفرق 0.00 ✓).",
    },
    fadedExample: {
      promptAr:
        "في قائمة المركز المالي، لماذا يظهر مجمع الإهلاك 1060 بمبلغ (800.00) مطروحًا من الأصول الثابتة 1050 (48,000.00) داخل قسم الأصول، بدلًا من وضعه ضمن الخصوم؟",
      givenSummaryLines: [
        "1050 الأصول الثابتة = 48,000.00.",
        "1060 مجمع الإهلاك = (800.00).",
        "صافي القيمة الدفترية = 47,200.00.",
      ],
      missingLabelAr: "سبب عرض 1060 داخل الأصول",
      options: [
        {
          id: "A",
          labelAr:
            "لأنه حساب عكسي للأصل (contra-asset) يُظهر صافي القيمة الدفترية 47,200.00 وليس التزامًا للغير",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "لأنه دين مستحق للدولة على الشركة",
          isCorrect: false,
          misconceptionId: "contra_account_wrong_side",
          customNoteAr:
            "مجمع الإهلاك ليس دينًا لأي جهة خارجية! هو تجميع لما استُهلك من الأصل فقط.",
        },
        {
          id: "C",
          labelAr: "لأنه مصروف يظهر في الميزانية فقط",
          isCorrect: false,
          customNoteAr:
            "مصروف الإهلاك مكانه 5050 في قائمة الدخل، أما 1060 فهو حساب عكسي دائم في الميزانية.",
        },
        {
          id: "D",
          labelAr: "يمكن وضعه في الخصوم أو الأصول دون فرق في قيمة إجمالي الأصول",
          isCorrect: false,
          customNoteAr:
            "وضعه في الخصوم يضخّم إجمالي الأصول بقيمة وهمية (48,000.00 بدل 47,200.00) ويشوّه نسب السيولة والمديونية!",
        },
      ],
      solutionExplain: {
        colleague:
          "1060 حساب عكسي لـ 1050، فبيتطرح منه عشان نشوف القيمة الصافية للأجهزة (47,200.00) من غير ما نكذّب في إجمالي الأصول.",
        calm_lecturer:
          "عرض الحساب العكسي مطروحًا من أصله المرتبط يعبر بصدق عن صافي القيمة الدفترية ويمنع تضخيم الأصول والخصوم.",
        direct_pro:
          "1060 is a contra-asset showing NBV (47,200.00), not a liability.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l3_fs_gross_vs_net",
        titleAr: "استخراج صافي المبيعات ومجمل وصافي الربح",
        scenarioAr:
          "في شركة: إجمالي المبيعات (4010) = 215,000.00 | مردودات المبيعات (4020) = 15,000.00 | تكلفة البضاعة المباعة (5010) = 130,000.00 | المصروفات التشغيلية = 45,000.00. احسب صافي المبيعات ومجمل الربح وصافي الربح.",
        hintAr:
          "اطرح 4020 أولًا من 4010، ثم اطرح 5010 للوصول لمجمل الربح، ثم المصروفات للوصول لصافي الربح.",
        options: [
          {
            id: "A",
            labelAr: "صافي المبيعات 200,000.00 | مجمل الربح 70,000.00 | صافي الربح 25,000.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "صافي المبيعات 215,000.00 | مجمل الربح 85,000.00 | صافي الربح 40,000.00",
            isCorrect: false,
            misconceptionId: "contra_account_wrong_side",
            customNoteAr:
              "تجاهلت مردودات المبيعات 4020 (15,000.00) فتضخم الربح بنفس القيمة!",
          },
          {
            id: "C",
            labelAr: "صافي المبيعات 200,000.00 | مجمل الربح 25,000.00 | صافي الربح 70,000.00",
            isCorrect: false,
            customNoteAr:
              "عكست مجمل الربح مع صافي الربح! مجمل الربح قبل المصروفات التشغيلية (70,000.00) وصافي الربح بعدها (25,000.00).",
          },
          {
            id: "D",
            labelAr: "صافي المبيعات 200,000.00 | مجمل الربح 70,000.00 | صافي الربح 70,000.00",
            isCorrect: false,
            customNoteAr:
              "نسيت تطرح المصروفات التشغيلية (45,000.00) للوصول إلى صافي الربح.",
          },
        ],
        verificationLines: [
          "صافي المبيعات: 215,000.00 − 15,000.00 = 200,000.00.",
          "مجمل الربح: 200,000.00 − 130,000.00 = 70,000.00.",
          "صافي الربح: 70,000.00 − 45,000.00 = 25,000.00 ✓.",
        ],
        praise: {
          colleague:
            "ممتاز! طرحت المرتجعات والتكلفة والمصروفات بالترتيب وطلعت الـ 3 أرقام صح.",
          calm_lecturer:
            "قراءة متسلسلة ودقيقة لهيكل قائمة الدخل.",
          direct_pro:
            "Correct. Net Sales 200k | Gross Profit 70k | Net Profit 25k.",
        },
      },
      {
        contextId: "ctx_l3_fs_bs_link",
        titleAr: "استنتاج الأرباح المحتجزة (3020) من الميزانية",
        scenarioAr:
          "من قائمة المركز المالي: الصندوق/البنك = 100,000.00 | أصول أخرى = 250,000.00 | الخصوم = 120,000.00 | رأس المال (3010) = 200,000.00. كم رصيد الأرباح المحتجزة (3020)؟",
        hintAr:
          "احسب إجمالي الأصول أولًا (100,000 + 250,000)، ثم اطرح الخصوم ورأس المال.",
        options: [
          {
            id: "A",
            labelAr: "30,000.00 دائن (350,000.00 أصول − 120,000.00 خصوم − 200,000.00 رأس مال)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "50,000.00 دائن",
            isCorrect: false,
            customNoteAr:
              "احسب بدقة: إجمالي الأصول 350,000.00 − (120,000.00 + 200,000.00 = 320,000.00) = 30,000.00.",
          },
          {
            id: "C",
            labelAr: "100,000.00 دائن (نفس رصيد الكاش)",
            isCorrect: false,
            misconceptionId: "cash_equals_profit",
            customNoteAr:
              "الأرباح المحتجزة مش هي الكاش! هي الفرق المتبقي في حقوق الملكية بعد الخصوم ورأس المال.",
          },
          {
            id: "D",
            labelAr: "(30,000.00) مدين (خسارة متراكمة)",
            isCorrect: false,
            misconceptionId: "unbalanced_entry",
            customNoteAr:
              "الأصول (350,000.00) أكبر من الخصوم ورأس المال (320,000.00)، إذن الفرق موجب دائن 30,000.00.",
          },
        ],
        verificationLines: [
          "الأصول = 100,000.00 + 250,000.00 = 350,000.00.",
          "الخصوم + رأس المال = 120,000.00 + 200,000.00 = 320,000.00.",
          "3020 = 350,000.00 − 320,000.00 = 30,000.00 دائن ✓.",
        ],
        praise: {
          colleague:
            "عظيم! طبقت معادلة الميزانية وطلّعت 3020 بـ 30,000.00 دائن من غير أي لخبطة.",
          calm_lecturer:
            "تطبيق صحيح لمعادلة المركز المالي لاستنتاج الأرباح المحتجزة.",
          direct_pro:
            "Correct. 3020 = 30,000.00 Cr. Balance Sheet balances at 350,000.00.",
        },
      },
    ],
    summary: {
      colleague:
        "قائمة الدخل ← حقوق الملكية ← المركز المالي. صافي الربح أو الخسارة هو الجسر، و1060 بيتطرح من 1050 عشان تفضل الميزانية صادقة ومتوازنة.",
      calm_lecturer:
        "تتكامل القوائم المالية الأساسية في عرض الأداء والموقف المالي بدقة وتوازن كامل.",
      direct_pro:
        "IS → Equity → BS. Deduct 4020 for Net Sales and 1060 for NBV. Diff === 0.00.",
    },
    relatedCoaCodes: ["1050", "1060", "3010", "3020", "4010", "4020", "5010"],
    relatedGlossaryIds: ["accounting_equation", "contra_account", "equity", "assets", "liabilities"],
    autoSearchQuery:
      "شرح إعداد قائمة الدخل والمركز المالي والربط بين القوائم المالية أمثلة",
  },

  /* ------------------------------------------------------------------------
     Lesson 18 (Level 3 · order 18) — Cash Flow Statement & Financial Ratios
     ------------------------------------------------------------------------ */
  {
    id: "lesson_3_cashflow_ratios",
    level: 3,
    order: 18,
    skillId: "skill_l3_cashflow_ratios",
    skillTitleAr: "قائمة التدفقات النقدية والنسب المالية",
    skillTitleEn: "Cash Flow Statement & Financial Ratios",
    titleAr: "قائمة التدفقات النقدية والنسب المالية",
    titleEn: "Cash Flow Statement & Financial Ratios",
    estimatedMinutes: 12,
    prerequisites: ["lesson_3_statements"],
    objectivesAr: [
      "تصنّف حركات النقدية إلى أنشطة تشغيلية، واستثمارية، وتمويلية.",
      "تحسب التدفق النقدي التشغيلي بالطريقة غير المباشرة انطلاقًا من صافي الربح/الخسارة.",
      "تفسّر النسب المالية الأربع الأساسية: السيولة الجارية، هامش مجمل الربح، هامش الصافي، والمديونية.",
    ],
    objectivesEn: [
      "Classify cash movements into Operating, Investing, and Financing activities.",
      "Compute indirect Operating Cash Flow starting from Net Income/Loss.",
      "Interpret 4 core ratios: Current Ratio, Gross Margin, Net Margin, Debt-to-Equity.",
    ],
    intro: {
      colleague:
        "آخر محطة في المنهج الـ 18 درسًا! هنا بنجاوب على أول سؤال سألناه في الدرس 1 بس باحتراف: إزاي نحوّل الربح إلى كاش (قائمة التدفقات النقدية)، وإزاي نحكم على صحة الشركة بـ 4 نسب سريعة.",
      calm_lecturer:
        "يربط هذا الدرس الختامي بين الربح المحاسبي والنقدية عبر قائمة التدفقات النقدية بالطريقة غير المباشرة، ويستعرض النسب المالية الأساسية لقراءة السيولة والربحية والهيكل التمويلي.",
      direct_pro:
        "OCF (Indirect) = NI + Non-cash Dep − ΔAssets + ΔLiabilities. Ratios: Current, Gross Margin, Net Margin, D/E.",
    },
    corePointsAr: [
      "أنشطة التدفقات النقدية الثلاثة: تشغيلية (إيجار/مبيعات/موردون)، استثمارية (أصول ثابتة 1050)، تمويلية (رأس مال 3010 وقروض).",
      "الطريقة غير المباشرة للتدفق التشغيلي: نبدأ بصافي الربح/(الخسارة) + الإهلاك (غير نقدي) − الزيادة في الأصول المتداولة + النقص فيها + الزيادة في الخصوم المتداولة.",
      "نسبة السيولة الجارية = الأصول المتداولة ÷ الخصوم المتداولة (مثل 2.00x).",
      "هامش مجمل الربح = (مجمل الربح ÷ صافي المبيعات) × 100 | هامش صافي الربح = (صافي الربح ÷ صافي المبيعات) × 100 | نسبة المديونية = إجمالي الخصوم ÷ حقوق الملكية.",
    ],
    corePointsEn: [
      "Three cash flow sections: Operating (core ops), Investing (1050 capex), Financing (3010 capital & debt).",
      "Indirect OCF = Net Income + Depreciation − ΔCurrent Assets + ΔCurrent Liabilities.",
      "Current Ratio = Current Assets ÷ Current Liabilities.",
      "Gross Margin = GP ÷ Net Sales | Net Margin = NI ÷ Net Sales | Debt-to-Equity = Total Liabilities ÷ Equity.",
    ],
    deskBridge: {
      studiedAr: "التدفقات النقدية (الطريقة غير المباشرة) والنسب المالية الأربع.",
      inOfficeAr:
        "في اجتماع الإدارة الشهرية، دي الأرقام اللي المدير التنفيذي والمستثمر بيبصّوا عليها عشان يقرروا: هل عندنا كاش ندفع المرتبات والموردين؟ وهل هامش الربح بيغطي المصروفات؟",
      documentHintAr:
        "قائمة الدخل + المركز المالي لفترتين متتاليتين (لاستخراج الفروق Δ) + كشف النقدية.",
      mistakeToAvoidAr:
        "طرح الإهلاك بدل إضافته في التدفقات التشغيلية، أو خلط زيادة العملاء (+AR) كأنها دخول كاش!",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "لما العميل يشتري بالآجل، ربحك بيزيد بس الفلوس «اتحبست» بره فالكاش بينقص (−). ولما المورد يسيبلك بضاعة بالآجل، إنت «وفّرت» خروج كاش مؤقتًا فالكاش عندك بيبقى أحسن (+).",
        calm_lecturer:
          "تتحرك النقدية عكس اتجاه الأصول المتداولة غير النقدية، وفي نفس اتجاه الخصوم المتداولة.",
        direct_pro:
          "↑Current Asset = cash outflow (−). ↓Current Asset = cash inflow (+). ↑Current Liability = cash inflow (+).",
      },
      simplerExample: {
        colleague:
          "إهلاك 5,000.00 نقص الربح لكن ما طلعش ولا جنيه من الخزنة — عشان كده بنرجّعه (+) لما نحسب الكاش!",
        calm_lecturer:
          "يُضاف الإهلاك إلى صافي الربح لأنه مصروف دفتري غير نقدي.",
        direct_pro:
          "Depreciation is non-cash: add it back (+) to Net Income.",
      },
      stepByStep: {
        colleague: [
          "ابدأ بصافي الربح أو (الخسارة).",
          "ارجّع المصروفات غير النقدية زي الإهلاك (+).",
          "الأصل المتداول (عملاء/مخزون): لو زاد اطرح (−)، لو نقص اجمع (+).",
          "الخصم المتداول (موردون/مستحقات): لو زاد اجمع (+)، لو نقص اطرح (−).",
        ],
        calm_lecturer: [
          "حدد تصنيف كل حركة نقدية (تشغيلي / استثماري / تمويلي).",
          "استخرج التغير في بنود رأس المال العامل.",
          "عدّل صافي الربح بالإهلاك وتغيرات رأس المال العامل للوصول لـ OCF.",
          "احسب النسب المالية الأربع وقارنها بالفترات السابقة.",
        ],
        direct_pro: [
          "OCF = NI + Dep − ΔAR − ΔInv + ΔAP.",
          "Current = CA ÷ CL.",
          "Margins = GP/Sales, NI/Sales.",
          "D/E = Liabilities ÷ Equity.",
        ],
      },
      impactTable: [
        {
          label: "إضافة الإهلاك",
          effect: "up",
          note: "مصروف غير نقدي يُعاد إضافته عند التحويل من ربح إلى كاش تشغيلي.",
        },
        {
          label: "زيادة العملاء أو المخزون",
          effect: "down",
          note: "تمثل نقدية محجوزة لم تُحصّل بعد فتُطرح في التدفق التشغيلي.",
        },
        {
          label: "زيادة الموردين (AP)",
          effect: "up",
          note: "تؤجل خروج النقدية فتُضاف في التدفق التشغيلي.",
        },
      ],
    },
    workedExample: {
      titleAr: "حساب التدفق النقدي التشغيلي بالطريقة غير المباشرة",
      scenarioLines: [
        "صافي الربح = 20,000.00 | الإهلاك (5050) = 5,000.00.",
        "زيادة العملاء (1030) = (8,000.00) | زيادة الموردين (2010) = 6,000.00.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "إضافة الإهلاك غير النقدي",
          detailAr: "20,000.00 + 5,000.00 = 25,000.00.",
          visualTag: "+إهلاك",
        },
        {
          stepNumber: 2,
          titleAr: "تعديل تغيرات رأس المال العامل",
          detailAr: "25,000.00 − 8,000.00 (زيادة عملاء) + 6,000.00 (زيادة موردين) = 23,000.00.",
          visualTag: "OCF",
        },
      ],
      verificationAr:
        "صافي التدفق النقدي التشغيلي = 23,000.00 (أعلى من الربح بـ 3,000.00) ✓.",
    },
    fadedExample: {
      promptAr:
        "صنّف 3 حركات نقدية إلى أنشطة (تشغيلي / استثماري / تمويلي): شراء معدات مكتبية (1050)، دفع إيجار شهري (5030)، وزيادة رأس المال كاش من المالك (3010).",
      givenSummaryLines: [
        "شراء أصل ثابت (1050).",
        "دفع مصروف إيجار (5030).",
        "إيداع زيادة رأس مال من المالك (3010).",
      ],
      missingLabelAr: "التصنيف الصحيح للأنشطة الثلاثة",
      options: [
        {
          id: "A",
          labelAr: "أصول ثابتة = استثماري | إيجار = تشغيلي | زيادة رأس مال = تمويلي",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "أصول ثابتة = تشغيلي | إيجار = تمويلي | زيادة رأس مال = استثماري",
          isCorrect: false,
          customNoteAr:
            "خلطت الأقسام! النشاط اليومي (الإيجار) تشغيلي، والأصول طويلة الأجل (1050) استثماري، وحقوق المالك (3010) تمويلي.",
        },
        {
          id: "C",
          labelAr: "الكل أنشطة تشغيلية لأنها دُفعت من البنك 1020",
          isCorrect: false,
          customNoteAr:
            "وسيلة الدفع (1020) لا تحدد التصنيف؛ طبيعة المعاملة نفسها هي التي تحدد تشغيلي أم استثماري أم تمويلي.",
        },
        {
          id: "D",
          labelAr: "أصول ثابتة = تمويلي | إيجار = تشغيلي | زيادة رأس مال = استثماري",
          isCorrect: false,
          customNoteAr:
            "شراء الأصول طويلة الأجل استثماري، وإيداع رأس المال من المالك تمويلي.",
        },
      ],
      solutionExplain: {
        colleague:
          "1050 أصول ثابتة ← استثماري. 5030 إيجار يومي ← تشغيلي. 3010 رأس مال ← تمويلي. بسيطة وواضحة!",
        calm_lecturer:
          "يرتبط الاستثمار بالأصول طويلة الأجل، والتشغيل بالنشاط الرئيسي، والتمويل بمصادر الملكية والاقتراض.",
        direct_pro:
          "1050 = Investing, 5030 = Operating, 3010 = Financing.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l3_cf_indirect",
        titleAr: "حساب التدفق التشغيلي عند وجود صافي خسارة",
        scenarioAr:
          "صافي خسارة = (10,000.00) | إهلاك غير نقدي = 4,000.00 | المخزون (1040) نقص بمقدار 5,000.00 | العملاء (1030) زاد بمقدار 3,000.00. احسب صافي التدفق النقدي التشغيلي.",
        hintAr:
          "−10,000 + 4,000 (إهلاك) + 5,000 (نقص مخزون يحرر كاش) − 3,000 (زيادة عملاء تحجز كاش).",
        options: [
          {
            id: "A",
            labelAr: "صافي تدفق نقدي تشغيلي سالب (4,000.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "صافي تدفق نقدي تشغيلي موجب 2,000.00",
            isCorrect: false,
            customNoteAr:
              "زيادة العملاء (−3,000.00) تحجز كاش مش بتدخله! أعد الجمع: −10,000 + 4,000 + 5,000 − 3,000 = (4,000.00).",
          },
          {
            id: "C",
            labelAr: "صافي تدفق نقدي تشغيلي سالب (12,000.00)",
            isCorrect: false,
            customNoteAr:
              "طرحت الإهلاك بدل ما تضيفه! الإهلاك غير نقدي فيُضاف (+4,000.00).",
          },
          {
            id: "D",
            labelAr: "صافي تدفق نقدي تشغيلي سالب (14,000.00)",
            isCorrect: false,
            customNoteAr:
              "نقص المخزون معناه إننا بعنا من الموجود بدون شراء جديد، يعني أثره (+) 5,000.00 وليس (−).",
          },
        ],
        verificationLines: [
          "(10,000.00) صافي خسارة + 4,000.00 إهلاك = (6,000.00).",
          "(6,000.00) + 5,000.00 نقص مخزون − 3,000.00 زيادة عملاء = (4,000.00) ✓.",
        ],
        praise: {
          colleague:
            "عظيم! طبقت إشارة كل بند صح ووصلت لصافي تدفق تشغيلي سالب (4,000.00).",
          calm_lecturer:
            "حساب دقيق للتدفق النقدي التشغيلي بالطريقة غير المباشرة في حالة الخسارة.",
          direct_pro:
            "Correct. OCF = −10,000 + 4,000 + 5,000 − 3,000 = (4,000.00).",
        },
      },
      {
        contextId: "ctx_l3_ratios_liq_margin",
        titleAr: "حساب نسبة السيولة الجارية وهامش مجمل الربح",
        scenarioAr:
          "الأصول المتداولة = 180,000.00 | الخصوم المتداولة = 90,000.00 | صافي المبيعات = 100,000.00 | مجمل الربح = 35,000.00. احسب نسبة السيولة الجارية وهامش مجمل الربح.",
        hintAr:
          "السيولة الجارية = المتداولة ÷ الخصوم المتداولة. هامش مجمل الربح = مجمل الربح ÷ صافي المبيعات.",
        options: [
          {
            id: "A",
            labelAr: "نسبة السيولة الجارية 2.00x | هامش مجمل الربح 35.00%",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "نسبة السيولة الجارية 0.50x | هامش مجمل الربح 35.00%",
            isCorrect: false,
            customNoteAr:
              "قلبت بسط ومقام السيولة الجارية! الأصول المتداولة (180,000) في البسط ÷ الخصوم المتداولة (90,000) = 2.00x.",
          },
          {
            id: "C",
            labelAr: "نسبة السيولة الجارية 2.00x | هامش مجمل الربح 65.00%",
            isCorrect: false,
            customNoteAr:
              "65.00% هي نسبة تكلفة المبيعات (COGS ÷ Sales). هامش مجمل الربح = 35,000 ÷ 100,000 = 35.00%.",
          },
          {
            id: "D",
            labelAr: "نسبة السيولة الجارية 2.70x | هامش مجمل الربح 35.00%",
            isCorrect: false,
            customNoteAr:
              "أعد القسمة: 180,000.00 ÷ 90,000.00 = 2.00x بالضبط.",
          },
        ],
        verificationLines: [
          "السيولة الجارية: 180,000.00 ÷ 90,000.00 = 2.00x (كل 1.00 التزام يقابله 2.00 أصل متداول).",
          "هامش مجمل الربح: (35,000.00 ÷ 100,000.00) × 100 = 35.00% ✓.",
        ],
        praise: {
          colleague:
            "ألف مبروك! خلّصت آخر درس في المنهج الـ 18 بنجاح — 2.00x سيولة و35.00% هامش مجمل ربح.",
          calm_lecturer:
            "حساب وتفسير دقيق لنسبة السيولة الجارية وهامش مجمل الربح.",
          direct_pro:
            "Correct. Current Ratio = 2.00x; Gross Margin = 35.00%. Curriculum complete!",
        },
      },
    ],
    summary: {
      colleague:
        "مبروك يا بطل! كده خلصت الـ 18 درسًا: من أول فرق الربح والكاش لحد القوائم المالية والتدفقات النقدية والنسب المالية. الوقت ده وقت التطبيق في المحاكي والمعمل!",
      calm_lecturer:
        "اكتمل المنهج الموحّد المكوّن من 18 درسًا عبر المستويات الأربعة، مما يؤهلك لقراءة القوائم المالية وتحليل السيولة والربحية بثقة.",
      direct_pro:
        "18/18 lessons live: Foundations → Cycle → Closing → Statements, Cash Flow & Ratios.",
    },
    relatedCoaCodes: ["1010", "1020", "1030", "1040", "1050", "2010", "3010", "5050"],
    relatedGlossaryIds: ["profit_vs_cash", "depreciation", "accrual_basis", "financial_accounting"],
    autoSearchQuery:
      "شرح قائمة التدفقات النقدية بالطريقة غير المباشرة والنسب المالية الأساسية",
  },
];
