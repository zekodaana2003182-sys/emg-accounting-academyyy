/* ==========================================================================
   ZeroSum — Level 2 Part A Lessons (Phase 6B)
   Orders 7–12 (Core Daily Cycle):
   - lesson_2_journal_entries (order 7)
   - lesson_2_ledgers_tb (order 8)
   - lesson_2_cash_petty (order 9)
   - lesson_2_bank_rec (order 10)
   - lesson_2_checks (order 11)
   - lesson_2_ar_ap (order 12)
   Tax OFF training examples throughout. All tones, real glossary tokens,
   and crisp customNoteAr on every wrong option. Zero TODO stubs.
   ========================================================================== */

import type { LessonDefinition } from "../types/lesson";

const TAX_OFF_NOTE_AR = "أمثلة هذا الدرس بوضع الضريبة مغلق (Tax OFF — تدريب فقط)";

export const LESSONS_LEVEL_2_PART_A: LessonDefinition[] = [
  /* ------------------------------------------------------------------------
     Lesson 7 (Level 2 · order 7) — Simple, Compound & Reversing Entries
     ------------------------------------------------------------------------ */
  {
    id: "lesson_2_journal_entries",
    level: 2,
    order: 8,
    skillId: "skill_l2_journal_entries",
    skillTitleAr: "القيود اليومية البسيطة والمركبة وعكس القيود",
    skillTitleEn: "Simple, Compound & Reversing Entries",
    titleAr: "القيود اليومية البسيطة والمركبة وعكس القيود",
    titleEn: "Simple, Compound & Reversing Entries",
    estimatedMinutes: 11,
    prerequisites: ["lesson_1_debit_credit"],
    objectivesAr: [
      "تكتب قيدًا مركبًا متوازنًا يضم أكثر من حساب مدين أو دائن طبقًا لمبدأ [[double_entry|القيد المزدوج]].",
      "تختار [[debit_credit|المدين والدائن]] الصحيح عند تقسيم السداد بين كاش وبنك وآجل.",
      "تصحح القيد المرحّل الخاطئ باستخدام [[reversing_entry|القيد العكسي]] دون حذف أو تعديل الأصل.",
    ],
    objectivesEn: [
      "Build balanced compound entries with multiple debit or credit lines under double-entry.",
      "Choose correct debit/credit sides when splitting payment between cash, bank, and credit.",
      "Correct posted errors using a reversing entry plus a clean entry, never deleting history.",
    ],
    intro: {
      colleague: `في الشغل الحقيقي نادرًا ما تلاقي كل قيد سطرين بس — مرتبات تتقسم بين بنك ومستحق، أو بيعة جزء كاش وجزء آجل. كمان لو غلطت في قيد اترحّل مش بنمسحه، بنعكسه ونعمل الصح. (${TAX_OFF_NOTE_AR}).`,
      calm_lecturer: `ينتقل هذا الدرس من القيود البسيطة إلى القيود المركبة التي تجمع عدة حسابات في معاملة واحدة، ثم إلى أسلوب التصحيح المهني عبر القيد العكسي للحفاظ على أثر المراجعة. (${TAX_OFF_NOTE_AR}).`,
      direct_pro: `Compound entry = 3+ lines, Dr total === Cr total. Posted error fix = Reversing Entry + Correct Entry. Never delete posted records. (${TAX_OFF_NOTE_AR}).`,
    },
    corePointsAr: [
      "القيد البسيط: حساب واحد مدين وحساب واحد دائن. القيد المركب: أكثر من حساب في أحد الجانبين أو كليهما.",
      "الشرط الذهبي لأي قيد: مجموع المدين = مجموع الدائن بفرق 0.00 قبل الترحيل.",
      "ممنوع حذف أو تعديل قيد مرحّل؛ التصحيح يتم بـ [[reversing_entry|قيد عكسي]] ثم قيد جديد صحيح.",
      "خطأ خطير عند التصحيح: تسجيل القيد الصحيح مباشرة دون عكس الخاطئ يضاعف خروج البنك أو الإيراد!",
      `ملاحظة تدريبية: ${TAX_OFF_NOTE_AR}.`,
    ],
    corePointsEn: [
      "Simple entry: 1 debit + 1 credit line. Compound entry: 2+ lines on either or both sides.",
      "Golden rule: Total Debits === Total Credits with 0.00 difference before posting.",
      "Never delete or overwrite a posted entry; post a reversing entry, then the correct entry.",
      "Common trap: booking the right entry without reversing the wrong one doubles Bank credit!",
      "Training note: Tax OFF throughout these examples.",
    ],
    deskBridge: {
      studiedAr: "القيود المركبة وطريقة التصحيح بالقيد العكسي.",
      inOfficeAr:
        "في أي برنامج محاسبي أو ERP، زر الحذف بيتقفل بعد الترحيل. لو سجّلت فاتورة كهرباء على حساب الأصول بالغلط، بتعكسها الأول عشان سجل المراجعة (Audit Trail) يفضل نظيف.",
      documentHintAr:
        "مذكرة تصحيح قيد معتمدة + إشارة لرقم القيد الأصلي داخل وصف القيد العكسي.",
      mistakeToAvoidAr:
        "إعادة تسجيل القيد الصحيح فوق الخاطئ بدون عكس القيد الأول فيتخصم البنك مرتين.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "القيد العكسي زي زرار Undo بس مكتوب بالحبر الجاف: بتسيب السطر القديم ظاهر للتدقيق، وبتكتب تحته سطر يلغيه تمامًا، وبعدها تكتب السطر الصح.",
        calm_lecturer:
          "تُعامل الدفاتر المحاسبية كسجل دائم لا يُمحى؛ لذا يُلغى الأثر الخاطئ بأثر مضاد مساوٍ في القيمة ثم يُثبت الأثر الصحيح.",
        direct_pro:
          "Audit-safe correction works like ledger git-revert: reverse wrong entry, commit correct entry.",
      },
      simplerExample: {
        colleague:
          "لو كتبت Dr 1050 / Cr 1020 بـ 100.00 بالغلط، تعكسها Dr 1020 / Cr 1050 بـ 100.00 (يبقى الصافي صفر)، وبعدين تسجل الصح Dr 5040 / Cr 1020 بـ 100.00.",
        calm_lecturer:
          "بإضافة القيد العكسي يصبح أثر الحساب 1050 صفرًا، وتظهر حركة البنك الصافية 100.00 فقط لصالح المصروف 5040.",
        direct_pro:
          "Wrong: Dr 1050 / Cr 1020 (100). Reverse: Dr 1020 / Cr 1050 (100). Correct: Dr 5040 / Cr 1020 (100). Net: Dr 5040 / Cr 1020 (100).",
      },
      stepByStep: {
        colleague: [
          "حدد كل حساب اتأثر بالمعاملة (ممكن 3 أو 4 حسابات).",
          "حط كل حساب في جانبه الصح (مدين أو دائن).",
          "اجمع عمود المدين وعمود الدائن وتأكد إن الفرق 0.00.",
          "لو فيه قيد مرحّل غلط: اعكسه الأول وبعدين اكتب القيد الصح.",
        ],
        calm_lecturer: [
          "حلّل المستند لاستخراج كافة الحسابات المتأثرة ومبالغها.",
          "صنّف اتجاه الأثر (مدين/دائن) لكل سطر.",
          "تحقق من التوازن الكلي للقيد المركب قبل الترحيل.",
          "عند الخطأ المرحّل: أثبت قيدًا عكسيًا مطابقًا بالمقلوب ثم قيد التصحيح.",
        ],
        direct_pro: [
          "1. Extract all affected accounts & amounts.",
          "2. Assign Dr/Cr per account nature.",
          "3. Verify ΣDr === ΣCr (0.00 diff).",
          "4. Posted error → reverse original, then post right entry.",
        ],
      },
      impactTable: [
        {
          label: "القيد المركب المتوازن",
          effect: "none",
          note: "يبقي المعادلة المحاسبية متوازنة رغم تعدد السطور في الجانبين.",
        },
        {
          label: "القيد العكسي",
          effect: "down",
          note: "يصفر أثر القيد الخاطئ دون مسح السجل التاريخي.",
        },
        {
          label: "التصحيح بدون عكس",
          effect: "up",
          note: "يضاعف الأثر على الحساب المشترك مثل البنك (1020)!",
        },
      ],
    },
    workedExample: {
      titleAr: "قيد مركب للرواتب الشهرية (Tax OFF)",
      scenarioLines: [
        "إجمالي رواتب الشهر (5020) = 25,000.00.",
        "حُوّل للموظفين عبر البنك (1020) مبلغ 22,000.00.",
        "بقي جزء مستحق لم يُصرف بعد (2020) بقيمة 3,000.00.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "الطرف المدين (المصروف الكامل)",
          detailAr: "Dr 5020 الرواتب: 25,000.00 (نصيب الشهر بالكامل طبقًا للاستحقاق).",
          visualTag: "Dr 25,000.00",
        },
        {
          stepNumber: 2,
          titleAr: "الطرف الدائن الأول (البنك)",
          detailAr: "Cr 1020 البنك: 22,000.00 (ما خرج فعليًا من الحساب).",
          visualTag: "Cr 22,000.00",
        },
        {
          stepNumber: 3,
          titleAr: "الطرف الدائن الثاني (مصروفات مستحقة)",
          detailAr: "Cr 2020 مصروفات مستحقة: 3,000.00 (التزام لم يُدفع بعد).",
          visualTag: "Cr 3,000.00",
        },
      ],
      verificationAr:
        "مجموع المدين 25,000.00 = مجموع الدائن (22,000.00 + 3,000.00 = 25,000.00). الفرق 0.00 ✓.",
    },
    fadedExample: {
      promptAr:
        "اشترت الشركة معدات مكتبية للاستخدام الداخلي بقيمة 40,000.00: دفعت 15,000.00 من البنك (1020)، والباقي بالآجل لمورد (2010). اختر القيد المركب الصحيح.",
      givenSummaryLines: [
        "قيمة الأصول الثابتة (1050) = 40,000.00.",
        "تحويل بنكي فوري (1020 البنك) = 15,000.00.",
        "الباقي بالآجل على حساب الموردين (2010) = 25,000.00.",
      ],
      missingLabelAr: "القيد المركب الصحيح",
      options: [
        {
          id: "A",
          labelAr: "Dr 1050 الأصول الثابتة (40,000.00) | Cr 1020 البنك (15,000.00) + Cr 2010 الموردون (25,000.00)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "Dr 5060 مصروفات إدارية (40,000.00) | Cr 1020 البنك (15,000.00) + Cr 2010 الموردون (25,000.00)",
          isCorrect: false,
          misconceptionId: "asset_vs_expense",
          customNoteAr:
            "المعدات طويلة الأجل للاستخدام الداخلي تُسجل أصل ثابت 1050 وليس مصروفات إدارية 5060.",
        },
        {
          id: "C",
          labelAr: "Dr 1050 الأصول الثابتة (40,000.00) | Cr 1020 البنك (15,000.00) + Cr 2010 الموردون (15,000.00)",
          isCorrect: false,
          misconceptionId: "unbalanced_entry",
          customNoteAr:
            "القيد غير متوازن: المدين 40,000.00 والدائن 30,000.00 فقط! الباقي للموردين 25,000.00.",
        },
        {
          id: "D",
          labelAr: "Dr 1020 البنك (15,000.00) + Dr 2010 الموردون (25,000.00) | Cr 1050 الأصول الثابتة (40,000.00)",
          isCorrect: false,
          misconceptionId: "credit_is_bad_debit_is_good",
          customNoteAr:
            "عكست القيد بالكامل: الأصل الثابت زاد فيكون مدينًا، والبنك نقص والموردون زادوا فيكونا دائنين.",
        },
      ],
      solutionExplain: {
        colleague:
          "الأصل 1050 زاد مدين بـ 40,000.00، واتقسم الدائن بين 1020 البنك (15,000.00) و2010 الموردون (25,000.00).",
        calm_lecturer:
          "الأصول الثابتة تزيد مدينًا بـ 40,000.00، ويقابلها نقص البنك دائنًا بـ 15,000.00 وزيادة الالتزام للموردين دائنًا بـ 25,000.00.",
        direct_pro:
          "Dr 1050 40,000.00 | Cr 1020 15,000.00 + Cr 2010 25,000.00. Balanced at 40,000.00.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l2_je_compound_sale",
        titleAr: "قيد بيع مركب (كاش + آجل، Tax OFF)",
        scenarioAr:
          "بعنا لابتوبات بقيمة 60,000.00 لمكتب الأفق للتجهيزات (بدون ضريبة — Tax OFF): تم تحصيل 24,000.00 كاش بالصندوق (1010)، والباقي بالآجل (1030). ما القيد الصحيح لإثبات الإيراد؟",
        hintAr:
          "احسب الباقي الآجل: 60,000.00 − 24,000.00. الإيراد 4010 دائن بالكامل.",
        options: [
          {
            id: "A",
            labelAr: "Dr 1010 الصندوق (24,000.00) + Dr 1030 العملاء (36,000.00) | Cr 4010 إيرادات المبيعات (60,000.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "Dr 1010 الصندوق (60,000.00) | Cr 4010 إيرادات المبيعات (60,000.00)",
            isCorrect: false,
            misconceptionId: "cash_equals_revenue",
            customNoteAr:
              "دخل الصندوق 24,000.00 فقط، أما الـ 36,000.00 الباقية فهي على العميل 1030 وليست كاش.",
          },
          {
            id: "C",
            labelAr: "Dr 1010 الصندوق (24,000.00) | Cr 4010 إيرادات المبيعات (24,000.00)",
            isCorrect: false,
            misconceptionId: "cash_equals_revenue",
            customNoteAr:
              "أهملت الجزء الآجل (36,000.00)؛ في مبدأ الاستحقاق يُثبت الإيراد بالكامل 60,000.00 عند البيع.",
          },
          {
            id: "D",
            labelAr: "Dr 1010 الصندوق (36,000.00) + Dr 1030 العملاء (24,000.00) | Cr 4010 إيرادات المبيعات (60,000.00)",
            isCorrect: false,
            customNoteAr:
              "القيد متوازن لكنه عكس المبالغ: المقبوض نقدًا 24,000.00 والباقي على العميل 36,000.00.",
          },
        ],
        verificationLines: [
          "المدين: الصندوق 1010 (24,000.00) + العملاء 1030 (36,000.00) = 60,000.00.",
          "الدائن: إيرادات المبيعات 4010 = 60,000.00 (الفرق 0.00 ✓).",
          "تذكير: في الجرد المستمر يُضاف قيد التكلفة Dr 5010 / Cr 1040 منفصلًا.",
        ],
        praise: {
          colleague:
            "ممتاز! قسمت المدين صح بين الكاش (24,000.00) والعميل (36,000.00) قدام إيراد 60,000.00.",
          calm_lecturer:
            "قيد مركب متوازن وصحيح يثبت التحصيل الفوري والذمم المدينة معًا مقابل إجمالي الإيراد.",
          direct_pro:
            "Correct. Dr 1010 24,000.00 + Dr 1030 36,000.00 | Cr 4010 60,000.00.",
        },
      },
      {
        contextId: "ctx_l2_je_reversal",
        titleAr: "تصحيح فاتورة كهرباء مرحّلة بالخطأ دون حذف",
        scenarioAr:
          "تم ترحيل فاتورة كهرباء 4,500.00 بالخطأ كالتالي: Dr 1050 الأصول الثابتة (4,500.00) | Cr 1020 البنك (4,500.00). كيف تصحّح القيد مهنيًا بدون حذفه؟",
        hintAr:
          "اعكس القيد الخاطئ بالكامل أولًا لتصفير 1050 الأصول الثابتة و1020 البنك، ثم سجّل القيد الصحيح على 5040 الكهرباء والمرافق.",
        options: [
          {
            id: "A",
            labelAr:
              "قيد عكسي: Dr 1020 البنك (4,500.00) | Cr 1050 الأصول الثابتة (4,500.00) ثم قيد صحيح: Dr 5040 الكهرباء والمرافق (4,500.00) | Cr 1020 البنك (4,500.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "تسجيل القيد الصحيح فقط: Dr 5040 الكهرباء والمرافق (4,500.00) | Cr 1020 البنك (4,500.00)",
            isCorrect: false,
            customNoteAr:
              "فخ خطير! كده خصمت البنك 1020 مرتين بإجمالي 9,000.00 ولسه 1050 متضخم بـ 4,500.00!",
          },
          {
            id: "C",
            labelAr: "حذف القيد القديم نهائيًا من الدفاتر واستبداله بقيد جديد",
            isCorrect: false,
            customNoteAr:
              "حذف القيود المرحّلة ممنوع رقابيًا ويدمّر أثر المراجعة (Audit Trail).",
          },
          {
            id: "D",
            labelAr: "قيد عكسي فقط: Dr 1020 البنك (4,500.00) | Cr 1050 الأصول الثابتة (4,500.00)",
            isCorrect: false,
            customNoteAr:
              "كده ألغيت الخطأ تمامًا بس لسه ما أثبتّش مصروف الكهرباء الفعلي (5040) ولا خروج البنك.",
          },
        ],
        verificationLines: [
          "الأثر الصافي على 1050: +4,500.00 − 4,500.00 = 0.00 ✓.",
          "الأثر الصافي على 1020: −4,500.00 + 4,500.00 − 4,500.00 = −4,500.00 ✓.",
          "الأثر الصافي على 5040: +4,500.00 ✓.",
        ],
        praise: {
          colleague:
            "شاطر! عكست الغلط الأول وبعدين كتبت الصح — أثر المراجعة نضيف ورصيد البنك مضبوط بالملّيم.",
          calm_lecturer:
            "تصحيح مثالي يحافظ على سلامة السجل المحاسبي ويحقق الأرصدة الصافية الصحيحة تمامًا.",
          direct_pro:
            "Correct. Reverse original error, then post clean Dr 5040 / Cr 1020 entry. Audit trail preserved.",
        },
      },
    ],
    summary: {
      colleague:
        "القيد المركب زي البسيط بالظبط بس بسطور أكتر: المهم المدين = الدائن. وأي غلطة بعد الترحيل تتعالج بقيد عكسي + قيد صح، عمرك ما تمسح!",
      calm_lecturer:
        "تضمن القيود المركبة المتوازنة دقة تسجيل المعاملات المتعددة الأطراف، بينما يحفظ القيد العكسي نزاهة الدفاتر وأثر المراجعة.",
      direct_pro:
        "Compound entries: ΣDr === ΣCr. Posted errors: Reverse + Re-post. Never delete.",
    },
    relatedCoaCodes: ["1010", "1020", "1030", "1050", "2010", "2020", "4010", "5020", "5040"],
    relatedGlossaryIds: ["double_entry", "debit_credit", "reversing_entry", "accrual_basis"],
    autoSearchQuery:
      "القيود اليومية البسيطة والمركبة وعكس القيود تصحيح الأخطاء محاسبة",
  },

  /* ------------------------------------------------------------------------
     Lesson 8 (Level 2 · order 8) — General Ledger, Sub-ledgers & Trial Balance
     ------------------------------------------------------------------------ */
  {
    id: "lesson_2_ledgers_tb",
    level: 2,
    order: 9,
    skillId: "skill_l2_ledgers_tb",
    skillTitleAr: "الأستاذ العام والمساعد وميزان المراجعة",
    skillTitleEn: "General Ledger, Sub-ledgers & Trial Balance",
    titleAr: "الأستاذ العام والمساعد وميزان المراجعة",
    titleEn: "General Ledger, Sub-ledgers & Trial Balance",
    estimatedMinutes: 10,
    prerequisites: ["lesson_2_journal_entries"],
    objectivesAr: [
      "تفرّق بين [[general_ledger|الأستاذ العام]] وحساب الرقابة (Control) والأستاذ المساعد لكل عميل أو مورد.",
      "تحسب فرق المطابقة بين حساب الرقابة ومجموع أرصدة الأستاذ المساعد.",
      "تكتشف حدود [[trial_balance|ميزان المراجعة]] والأخطاء التي لا يكشفها رغم توازنه.",
    ],
    objectivesEn: [
      "Distinguish the General Ledger control account from individual customer/supplier sub-ledgers.",
      "Reconcile control accounts to sub-ledger totals and diagnose differences.",
      "Identify errors a balanced Trial Balance cannot detect (omission, classification).",
    ],
    intro: {
      colleague:
        "ميزان المراجعة متوازن مش معناه إن الدفاتر 100% صح! النهارده هنشوف إزاي نطابق الأستاذ العام مع الأستاذ المساعد، وإيه الأخطاء الخبيثة اللي بتعدّي من الميزان.",
      calm_lecturer:
        "ينتظم الترحيل من اليومية إلى دفتر الأستاذ العام والأستاذ المساعد للعملاء والموردين، ثم يُختبر التوازن الحسابي عبر ميزان المراجعة مع إدراك حدوده الرقابية.",
      direct_pro:
        "Control account (1030/2010) must equal Σ Sub-ledger. Balanced TB only proves ΣDr === ΣCr, not zero errors.",
    },
    corePointsAr: [
      "[[general_ledger|الأستاذ العام]]: يجمع حركات ورصيد كل حساب إجماليًا (مثل 1030 العملاء أو 2010 الموردون).",
      "الأستاذ المساعد: يفصّل نفس الرصيد لكل عميل/مورد/موظف بالاسم، ولازم مجموعه يطابق حساب الرقابة بفرق 0.00.",
      "[[trial_balance|ميزان المراجعة]]: كشف بكل الحسابات وأرصدتها للتحقق من تساوي المدين والدائن.",
      "أخطاء لا يكشفها توازن الميزان: خطأ السهو/الحذف الكامل، خطأ التبويب (تصنيف مصروف كأصل)، وتكرار قيد كامل.",
    ],
    corePointsEn: [
      "General Ledger holds total movement and balance per control account (e.g., 1030 AR, 2010 AP).",
      "Subsidiary ledgers break that balance down by customer/supplier/employee and must tie with 0.00 diff.",
      "Trial Balance verifies ΣDr === ΣCr across all ledger accounts.",
      "Errors hidden behind a balanced TB: complete omission, wrong account classification, duplicate entries.",
    ],
    deskBridge: {
      studiedAr: "المطابقة بين الأستاذ العام والمساعد وحدود ميزان المراجعة.",
      inOfficeAr:
        "قبل تقفيل الشهر، المدير المالي أول حاجة يطلبها: كشف أعمار الديون مطابق لحساب 1030؟ وكشف الموردين مطابق لحساب 2010؟",
      documentHintAr:
        "كشف ميزان المراجعة + كشف حسابات العملاء (AR Aging) + كشف الموردين (AP Aging).",
      mistakeToAvoidAr:
        "الاطمئنان لتوازن ميزان المراجعة (فرق 0.00) وإهمال مراجعة أسماء الأطراف وتبويب المصروفات والأصول.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "الأستاذ العام زي إجمالي فلوس العمارة كلها، والأستاذ المساعد زي كشف كل شقة دفعت كام — لازم مجموع الشقق يساوي إجمالي العمارة بالقرش.",
        calm_lecturer:
          "توازن ميزان المراجعة يشبه عدّ الأوراق المالية والتأكد من تساوي الكفتين، دون فحص ما إذا كانت كل ورقة وُضعت في الظرف الصحيح.",
        direct_pro:
          "GL = summary balance. Sub-ledger = itemized breakdown. TB = checksum, not semantic validation.",
      },
      simplerExample: {
        colleague:
          "لو عميل أ عليه 100.00 وعميل ب عليه 50.00، لازم حساب 1030 في العام يساوي 150.00. لو طلع 170.00 يبقى فيه 20.00 اترحلت من غير اسم عميل!",
        calm_lecturer:
          "أي ترحيل مباشر على حساب الرقابة دون ربط بطرف محدد في الأستاذ المساعد يولّد فرق مطابقة فوريًا.",
        direct_pro:
          "Customer A (100) + Customer B (50) = 150. Control 1030 = 170 → 20 untagged or missing sub-ledger line.",
      },
      stepByStep: {
        colleague: [
          "اجمع أرصدة كل العملاء أو الموردين من الأستاذ المساعد.",
          "قارن المجموع برصيد حساب الرقابة (1030 أو 2010) في الأستاذ العام.",
          "لو فيه فرق، دوّر على قيد من غير اسم طرف أو فاتورة ما دخلتش المساعد.",
          "راجع الميزان، وبص كمان على تبويب الحسابات والفواتير المفقودة.",
        ],
        calm_lecturer: [
          "استخرج رصيد حساب الرقابة من دفتر الأستاذ العام.",
          "احسب مجموع الأرصدة التفصيلية من دفتر الأستاذ المساعد.",
          "حدد مقدار الفرق واتجاهه (مدين/دائن) وفسّر سببه.",
          "أجرِ مراجعة تحليلية للبنود الكبيرة لتلافي الأخطاء التي لا يكشفها الميزان.",
        ],
        direct_pro: [
          "1. Pull GL control balance.",
          "2. Sum sub-ledger party balances.",
          "3. Investigate any non-zero variance.",
          "4. Review TB for classification & omission beyond ΣDr === ΣCr.",
        ],
      },
      impactTable: [
        {
          label: "ترحيل بدون اسم طرف",
          effect: "up",
          note: "يسبب فرق مطابقة بين حساب الرقابة (1030/2010) والأستاذ المساعد.",
        },
        {
          label: "خطأ تبويب (تصنيف)",
          effect: "none",
          note: "الميزان يظل متوازنًا لكن قائمة الدخل والمركز المالي تصبح غير دقيقة.",
        },
        {
          label: "سهو فاتورة بالكامل",
          effect: "none",
          note: "الميزان متوازن بفرق 0.00 لكن الإيرادات والأصول/الخصوم منقوصة.",
        },
      ],
    },
    workedExample: {
      titleAr: "مطابقة الأستاذ المساعد للعملاء مع حساب الرقابة 1030",
      scenarioLines: [
        "رصيد العميل (أ) في الأستاذ المساعد = 12,000.00 مدين.",
        "رصيد العميل (ب) في الأستاذ المساعد = 8,000.00 مدين.",
        "رصيد حساب الرقابة 1030 (العملاء) في الأستاذ العام = 20,000.00 مدين.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "جمع الأستاذ المساعد",
          detailAr: "12,000.00 + 8,000.00 = 20,000.00 مدين.",
          visualTag: "مساعد",
        },
        {
          stepNumber: 2,
          titleAr: "مقارنة مع حساب الرقابة 1030",
          detailAr: "20,000.00 (مساعد) − 20,000.00 (عام) = فرق 0.00.",
          visualTag: "مطابق",
        },
      ],
      verificationAr:
        "حساب الرقابة 1030 مطابق تمامًا لمجموع الأستاذ المساعد (20,000.00 === 20,000.00 | فرق 0.00) ✓.",
    },
    fadedExample: {
      promptAr:
        "ميزان المراجعة متوازن تمامًا: 450,000.00 === 450,000.00. لكن بالصدفة اكتشفنا إن مصروف صيانة 6,000.00 متسجّل جوه 1050 الأصول الثابتة. هل ميزان المراجعة يكتشف الخطأ ده؟",
      givenSummaryLines: [
        "إجمالي الأرصدة المدينة = 450,000.00.",
        "إجمالي الأرصدة الدائنة = 450,000.00.",
        "الخطأ: 6,000.00 في 1050 (أصل مدين) بدل 5060 (مصروف مدين).",
      ],
      missingLabelAr: "هل يكتشفه ميزان المراجعة؟",
      options: [
        {
          id: "A",
          labelAr: "لا يكتشفه الميزان لأنه متوازن حسابيًا (خطأ تبويب/تصنيف)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "نعم، سيظهر فرق مدين قدره 6,000.00 في الميزان",
          isCorrect: false,
          customNoteAr:
            "كلا الحسابين (1050 و5060) ذوا طبيعة مدينة، فاستبدال أحدهما بالآخر لا يخلق أي فرق في الإجمالي.",
        },
        {
          id: "C",
          labelAr: "نعم، سيظهر فرق دائن قدره 12,000.00 في الميزان",
          isCorrect: false,
          customNoteAr:
            "مجموع المدين ما اتغيرش أصلًا — خطأ التبويب بين حسابين مدينين يبقي الميزان متوازنًا تمامًا.",
        },
        {
          id: "D",
          labelAr: "الخطأ غير مهم طالما الميزان متوازن",
          isCorrect: false,
          misconceptionId: "asset_vs_expense",
          customNoteAr:
            "الخطأ يضخّم الأصول والأرباح بمبلغ 6,000.00؛ توازن الميزان لا يعني صحة القوائم المالية!",
        },
      ],
      solutionExplain: {
        colleague:
          "لأ، الميزان بيجمع أرقام بس! طالما 1050 و5060 الاتنين مدين، الفرق هيفضل 0.00 رغم إن الربح والأصول متضخمين بـ 6,000.00.",
        calm_lecturer:
          "لا يكتشف ميزان المراجعة أخطاء التبويب بين حسابين من نفس الطبيعة؛ بل يتطلب ذلك مراجعة تحليلية لمحتوى الحسابات.",
        direct_pro:
          "No. 1050 and 5060 are both debit-normal; TB stays balanced while Assets & Profit are overstated by 6,000.00.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l2_tb_subledger_diff",
        titleAr: "كشف فرق مطابقة في حساب الموردين 2010",
        scenarioAr:
          "رصيد حساب الرقابة 2010 (الموردون) في الأستاذ العام = 52,000.00 دائن. وفي الأستاذ المساعد: المورد N = 30,000.00 دائن، والمورد S = 17,000.00 دائن. ما النتيجة الصحيحة؟",
        hintAr:
          "اجمع أرصدة الموردين (30,000.00 + 17,000.00) واطرحها من حساب الرقابة 52,000.00.",
        options: [
          {
            id: "A",
            labelAr:
              "فرق 5,000.00 دائن — قيد رُحّل على 2010 دون تحديد اسم المورد أو فاتورة ناقصة في الأستاذ المساعد",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "مطابق تمامًا بفرق 0.00",
            isCorrect: false,
            customNoteAr:
              "مجموع المساعد 47,000.00 فقط بينما العام 52,000.00 — هناك فرق واضح قدره 5,000.00.",
          },
          {
            id: "C",
            labelAr: "فرق 5,000.00 مدين يجب إقفاله في المصروفات الإدارية 5060",
            isCorrect: false,
            customNoteAr:
              "لا تُغلق فروق المطابقة كمصروف أبدًا! لازم تتبع القيود ومعرفة سبب نقص الـ 5,000.00 في المساعد.",
          },
          {
            id: "D",
            labelAr: "فرق 13,000.00 دائن لصالح المورد S",
            isCorrect: false,
            customNoteAr:
              "أعد الجمع: 30,000.00 + 17,000.00 = 47,000.00. إذن 52,000.00 − 47,000.00 = 5,000.00 دائن.",
          },
        ],
        verificationLines: [
          "الأستاذ المساعد: 30,000.00 + 17,000.00 = 47,000.00 دائن.",
          "حساب الرقابة 2010: 52,000.00 دائن.",
          "الفرق: 52,000.00 − 47,000.00 = 5,000.00 دائن (يتطلب مراجعة وسم الطرف).",
        ],
        praise: {
          colleague:
            "مظبوط! لقطت الـ 5,000.00 الدائنة على طول، وعرفت إننا ندور على قيد من غير اسم مورد.",
          calm_lecturer:
            "تحليل سليم: تم تحديد مقدار الفرق واتجاهه وسببه المرجّح في ربط الأستاذ المساعد.",
          direct_pro:
            "Correct. Variance = 5,000.00 Cr (52,000.00 − 47,000.00). Investigate untagged/missing AP sub-ledger line.",
        },
      },
      {
        contextId: "ctx_l2_tb_error_not_caught",
        titleAr: "أثر فاتورة بيع منسية تمامًا على ميزان المراجعة",
        scenarioAr:
          "فاتورة بيع آجل بقيمة 9,000.00 لم تُسجّل في اليومية أصلًا (سقطت سهوًا). ما أثر ذلك على ميزان المراجعة والقوائم المالية؟",
        hintAr:
          "طالما طرفا القيد (1030 العملاء و4010 إيرادات المبيعات) لم يدخلا الدفاتر معًا، هل يتأثر توازن المدين والدائن؟",
        options: [
          {
            id: "A",
            labelAr:
              "يبقى ميزان المراجعة متوازنًا بفرق 0.00 (خطأ سهو/حذف كامل)، لكن الإيرادات والعملاء منقوصان بـ 9,000.00",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "يظهر فرق مدين في الميزان قدره 9,000.00 فورًا",
            isCorrect: false,
            customNoteAr:
              "خطأ السهو الكامل يترك الطرفين خارج الدفاتر معًا، فلا ينشئ أي فرق حسابي في الميزان.",
          },
          {
            id: "C",
            labelAr: "تتأثر الإيرادات فقط بينما يبقى العملاء صحيحًا",
            isCorrect: false,
            misconceptionId: "unbalanced_entry",
            customNoteAr:
              "فاتورة البيع الآجل تؤثر على الطرفين معًا: العملاء (1030) والإيرادات (4010).",
          },
          {
            id: "D",
            labelAr: "ينخفض رصيد الصندوق (1010) بقيمة 9,000.00",
            isCorrect: false,
            misconceptionId: "cash_equals_revenue",
            customNoteAr:
              "المبيعات آجلة وليست نقدية؛ الصندوق لم يتأثر أصلًا.",
          },
        ],
        verificationLines: [
          "السهو الكامل: 0.00 مدين و0.00 دائن أُضيفا → توازن الميزان لا يتأثر (فرق 0.00).",
          "الأثر الفعلي: 1030 العملاء أقل بـ 9,000.00 و4010 الإيرادات أقل بـ 9,000.00.",
        ],
        praise: {
          colleague:
            "برافو! دي بالظبط فايدة مراجعة تسلسل أرقام الفواتير — الميزان مش هيقولك على الفاتورة المنسية.",
          calm_lecturer:
            "إجابة دقيقة تبيّن أحد أهم قيود ميزان المراجعة وهو عجزه عن اكتشاف أخطاء السهو الكامل.",
          direct_pro:
            "Correct. Complete omission keeps TB balanced (0.00 diff) while understating AR and Revenue by 9,000.00.",
        },
      },
    ],
    summary: {
      colleague:
        "اربط كل فاتورة عميل/مورد بالاسم عشان الأستاذ المساعد يطابق العام، وافتكر دايمًا إن توازن الميزان خطوة أولى مش ضمان نهائي.",
      calm_lecturer:
        "التطابق بين الأستاذ العام والمساعد ضرورة رقابية، كما ينبغي إدراك الأخطاء التي لا يكشفها توازن ميزان المراجعة.",
      direct_pro:
        "GL Control === Σ Sub-ledger (0.00 diff). Balanced TB ≠ error-free books.",
    },
    relatedCoaCodes: ["1030", "1050", "2010", "4010", "5060"],
    relatedGlossaryIds: ["general_ledger", "trial_balance", "double_entry", "chart_of_accounts"],
    autoSearchQuery:
      "شرح دفتر الأستاذ العام والمساعد وميزان المراجعة وأخطاء لا يكتشفها",
  },

  /* ------------------------------------------------------------------------
     Lesson 9 (Level 2 · order 9) — Cash, Petty Cash & Cash Count
     ------------------------------------------------------------------------ */
  {
    id: "lesson_2_cash_petty",
    level: 2,
    order: 11,
    skillId: "skill_l2_cash_petty",
    skillTitleAr: "الخزينة والعُهد النقدية وجرد الصندوق",
    skillTitleEn: "Cash, Petty Cash & Cash Count",
    titleAr: "الخزينة والعُهد النقدية وجرد الصندوق",
    titleEn: "Cash, Petty Cash & Cash Count",
    estimatedMinutes: 10,
    prerequisites: ["lesson_2_journal_entries"],
    objectivesAr: [
      "تميز بين صرف [[petty_cash|العُهدة النقدية]] (أصل 1011) وبين تسوية مصروفاتها الفعلية.",
      "تنفّذ قيد الاستعاضة (Replenishment) لإرجاع العُهدة المستديمة لقيمتها الثابتة.",
      "تعالج عجز الصندوق الناتج عن الجرد الفعلي بمحضر جرد رسمي.",
    ],
    objectivesEn: [
      "Separate opening a petty cash imprest (asset 1011) from settling actual expense receipts.",
      "Record imprest replenishment entries to restore the fixed float.",
      "Document and book physical cash count shortages with an official count sheet.",
    ],
    intro: {
      colleague:
        "غلطة شهيرة جدًا عند المبتدئين: أول ما الموظف ياخد 5,000.00 عُهدة يسجلها مصروف! لأ — دي لسه فلوس الشركة في إيده (أصل 1011) وما بتبقاش مصروف غير لما يجيب فواتير.",
      calm_lecturer:
        "يتناول الدرس دورة العُهدة النقدية المستديمة (الإنشاء، التسوية، الاستعاضة، والإقفال) بالإضافة إلى إجراءات الجرد الفعلي للصندوق ومعالجة الفروق.",
      direct_pro:
        "Imprest cycle: Issue (Dr 1011 / Cr Bank) → Settle receipts (Dr Exp / Cr 1011) → Replenish (Dr 1011 / Cr Bank). Count variance needs signed memo.",
    },
    corePointsAr: [
      "فتح [[petty_cash|العُهدة النقدية]] (1011) ليس مصروفًا أبدًا — هو نقل نقدية من الصندوق/البنك لذمة الموظف.",
      "المصروف يُثبت فقط عند تقديم إيصالات وفواتير معتمدة وقت التسوية.",
      "الاستعاضة تعيد رصيد 1011 إلى السقف المستديم بقيمة ما تم تسويته من مصروفات فقط.",
      "جرد الصندوق يقارن الرصيد الدفتري (1010) بالعدّ الفعلي؛ أي عجز يُثبت فورًا بمحضر جرد موقّع.",
    ],
    corePointsEn: [
      "Issuing petty cash (1011) is NEVER an expense; it transfers cash into custodian accountability.",
      "Expenses are booked only when approved receipts are submitted at settlement.",
      "Replenishment restores 1011 back to its fixed float by the exact settled amount.",
      "Physical cash count compares book balance (1010) to actual cash; shortages require a signed count memo.",
    ],
    deskBridge: {
      studiedAr: "دورة العُهدة المستديمة (1011) ومحاضر جرد الصندوق (1010).",
      inOfficeAr:
        "في نهاية كل أسبوع أو شهر، أمين الخزينة يعدّ الفلوس مع مسؤول تاني (جرد مفاجئ أو دوري) ويقفل أي عُهدة مفتوحة بإيصالات أو إيداع المتبقي.",
      documentHintAr:
        "إذن صرف عُهدة + كشف تسوية مرفق بالإيصالات + محضر جرد خزينة موقّع.",
      mistakeToAvoidAr:
        "تسجيل السلفة كمصروف إداري (5060) لحظة صرفها قبل تقديم فواتير فعلية.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "العُهدة المستديمة زي «محفظة طوارئ» للمكتب سقفها 5,000.00. لما تصرف منها 2,250.00 بفواتير، بنرجّع لها 2,250.00 تاني عشان تفضل مليانة 5,000.00.",
        calm_lecturer:
          "نظام السلفة المستديمة يضبط السقف النقدي تحت يد الموظف بمبلغ ثابت لا يتغير إلا بقرار إداري.",
        direct_pro:
          "Imprest = fixed float. Cash held + valid receipts === approved float at all times.",
      },
      simplerExample: {
        colleague:
          "لو خدت 1,000.00 عُهدة، لسه معاك 1,000.00 ما اتصرفوش. لما تدفع 300.00 ضيافة، ساعتها بس المصروف يبقى 300.00 والعُهدة تنزل لـ 700.00.",
        calm_lecturer:
          "لا يتحقق المصروف إلا بالاستهلاك الفعلي الموثّق، وليس بمجرد تسليم النقدية للأمين.",
        direct_pro:
          "Advance 1,000 → Asset 1011 = 1,000 (Exp 0). Receipt 300 → Exp 300, Asset 1011 = 700.",
      },
      stepByStep: {
        colleague: [
          "وقت الصرف: Dr 1011 العُهد (باسم الموظف) | Cr 1020 أو 1010.",
          "وقت التسوية: Dr حسابات المصروفات الفعلية | Cr 1011 بإجمالي الفواتير.",
          "وقت الاستعاضة: Dr 1011 بقيمة الفواتير | Cr 1020 البنك.",
          "في الجرد: قارن العدّ الفعلي برصيد 1010 وأثبت أي عجز بمحضر.",
        ],
        calm_lecturer: [
          "افصل قيد فتح العُهدة عن قيود التسوية والاستعاضة.",
          "تأكد من ربط اسم الموظف في الأستاذ المساعد لحساب 1011.",
          "راجع الفواتير المرفقة قبل ترحيل قيد التسوية.",
          "أثبت نتيجة الجرد الفعلي وفق سياسة الشركة الداخلية.",
        ],
        direct_pro: [
          "1. Open: Dr 1011 / Cr Bank (tag employee).",
          "2. Settle: Dr Expenses / Cr 1011.",
          "3. Replenish: Dr 1011 / Cr Bank.",
          "4. Count shortage: Dr 5060 (or custodian receivable) / Cr 1010.",
        ],
      },
      impactTable: [
        {
          label: "فتح عُهدة جديدة",
          effect: "none",
          note: "مبادلة أصل بأصل (بنك/صندوق ← 1011) بدون أي أثر على الربح.",
        },
        {
          label: "تسوية فواتير العُهدة",
          effect: "down",
          note: "المصروف يُثبت ويخفض الربح ورصيد 1011.",
        },
        {
          label: "عجز جرد الصندوق",
          effect: "down",
          note: "يخفض رصيد 1010 ليطابق العدّ الفعلي الموجود بالخزينة.",
        },
      ],
    },
    workedExample: {
      titleAr: "فتح عُهدة 5,000.00 ثم تسوية 2,250.00",
      scenarioLines: [
        "تم صرف عُهدة نقدية مستديمة بمبلغ 5,000.00 من البنك (1020).",
        "قدّم الموظف فواتير كهرباء/مرافق (5040) بـ 1,250.00 ومصروفات إدارية (5060) بـ 1,000.00.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "صرف العُهدة (ليست مصروفًا!)",
          detailAr: "Dr 1011 العُهد النقدية 5,000.00 | Cr 1020 البنك 5,000.00 (مع اسم الموظف).",
          visualTag: "أصل 1011",
        },
        {
          stepNumber: 2,
          titleAr: "تسوية المصروفات المعتمدة",
          detailAr: "Dr 5040 (1,250.00) + Dr 5060 (1,000.00) | Cr 1011 العُهد النقدية (2,250.00).",
          visualTag: "تسوية",
        },
        {
          stepNumber: 3,
          titleAr: "الرصيد المتبقي مع الأمين",
          detailAr: "5,000.00 − 2,250.00 = 2,750.00 كاش في ذمة الموظف.",
          visualTag: "2,750.00",
        },
      ],
      verificationAr:
        "المتبقي كاش (2,750.00) + الفواتير المسوّاة (2,250.00) = 5,000.00 السقف المستديم ✓.",
    },
    fadedExample: {
      promptAr:
        "بعد التسوية السابقة بقي رصيد العُهدة (1011) = 2,750.00. نريد عمل استعاضة (Replenishment) لإرجاع العُهدة إلى 5,000.00 من البنك (1020). ما القيد الصحيح؟",
      givenSummaryLines: [
        "السقف الثابت للعُهدة المستديمة = 5,000.00.",
        "الرصيد المتبقي حاليًا في 1011 العُهد النقدية = 2,750.00.",
        "المطلوب: استعاضة بقيمة 2,250.00 من البنك (1020).",
      ],
      missingLabelAr: "قيد الاستعاضة الصحيح",
      options: [
        {
          id: "A",
          labelAr: "Dr 1011 العُهد النقدية (2,250.00) | Cr 1020 البنك (2,250.00)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "Dr 5060 مصروفات إدارية (2,250.00) | Cr 1020 البنك (2,250.00)",
          isCorrect: false,
          misconceptionId: "asset_vs_expense",
          customNoteAr:
            "المصروفات اتسجّلت خلاص وقت التسوية! تسجيلها تاني وقت الاستعاضة بيضاعف المصروفات مرتين.",
        },
        {
          id: "C",
          labelAr: "Dr 1011 العُهد النقدية (5,000.00) | Cr 1020 البنك (5,000.00)",
          isCorrect: false,
          customNoteAr:
            "مع الموظف 2,750.00 أصلًا — لو صرفنا 5,000.00 تانية هيبقى معاه 7,750.00 فوق السقف!",
        },
        {
          id: "D",
          labelAr: "Dr 1020 البنك (2,250.00) | Cr 1011 العُهد النقدية (2,250.00)",
          isCorrect: false,
          misconceptionId: "bank_statement_perspective_swap",
          customNoteAr:
            "الفلوس خرجت من البنك ودخلت العُهدة، يعني 1011 مدين والبنك 1020 دائن.",
        },
      ],
      solutionExplain: {
        colleague:
          "بنعوّض اللي اتصرف بس (2,250.00): 1011 يزيد مدين و1020 البنك يقل دائن، فيرجع الرصيد 5,000.00 مظبوط.",
        calm_lecturer:
          "قيد الاستعاضة يعيد حساب العُهد إلى قيمته المعتمدة بزيادة 1011 مدينًا وتخفيض البنك دائنًا بقيمة الفواتير المسوّاة.",
        direct_pro:
          "Replenishment: Dr 1011 2,250.00 / Cr 1020 2,250.00. Restores 1011 to 5,000.00.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l2_cash_imprest_settle",
        titleAr: "إقفال عُهدة الموظف كريم بالكامل",
        scenarioAr:
          "الموظف كريم معاه عُهدة 4,000.00 (1011) وعايز يقفلها نهائيًا: قدّم فواتير إدارية (5060) بـ 1,100.00 + مرافق (5040) بـ 650.00 + ورجّع الباقي كاش للصندوق (1010). ما القيد الصحيح؟",
        hintAr:
          "المتبقي كاش = 4,000.00 − (1,100.00 + 650.00). العُهدة 1011 تُقفل دائن بالكامل 4,000.00.",
        options: [
          {
            id: "A",
            labelAr:
              "Dr 5060 مصروفات إدارية (1,100.00) + Dr 5040 الكهرباء والمرافق (650.00) + Dr 1010 الصندوق (2,250.00) | Cr 1011 العُهد النقدية (4,000.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "Dr 5060 مصروفات إدارية (1,750.00) | Cr 1011 العُهد النقدية (1,750.00)",
            isCorrect: false,
            customNoteAr:
              "ناقص إثبات الكاش المرتجع للصندوق (2,250.00) وإلا هيفضل حساب كريم مفتوحًا برصيد وهمي.",
          },
          {
            id: "C",
            labelAr: "Dr 5060 مصروفات إدارية (4,000.00) | Cr 1011 العُهد النقدية (4,000.00)",
            isCorrect: false,
            customNoteAr:
              "كريم صرف 1,750.00 فقط ورجّع 2,250.00 كاش — تحميل الـ 4,000.00 كمصروف خطأ فادح.",
          },
          {
            id: "D",
            labelAr:
              "Dr 5060 مصروفات إدارية (650.00) + Dr 5040 الكهرباء والمرافق (1,100.00) + Dr 1010 الصندوق (2,250.00) | Cr 1011 العُهد النقدية (4,000.00)",
            isCorrect: false,
            customNoteAr:
              "القيد متوازن لكنه بدّل تصنيف المصروفين: الإداري 1,100.00 والمرافق 650.00.",
          },
        ],
        verificationLines: [
          "المدين: 1,100.00 (5060) + 650.00 (5040) + 2,250.00 (1010) = 4,000.00.",
          "الدائن: 4,000.00 (1011 العُهد — رصيد كريم يصبح 0.00 ✓).",
        ],
        praise: {
          colleague:
            "عظيم! قفلت عُهدة كريم بالكامل (0.00) ورجعت الكاش للصندوق وسجلت كل مصروف في حسابه الصح.",
          calm_lecturer:
            "قيد إقفال مركب متوازن يصفّر حساب العُهدة 1011 ويثبت المصروفات والنقدية المرتجعة بدقة.",
          direct_pro:
            "Correct. Dr 5060 1,100 + Dr 5040 650 + Dr 1010 2,250 | Cr 1011 4,000. Custodian balance = 0.00.",
        },
      },
      {
        contextId: "ctx_l2_cash_count_short",
        titleAr: "معالجة عجز جرد الصندوق",
        scenarioAr:
          "في الجرد المفاجئ للخزينة: الرصيد الدفتري لحساب الصندوق (1010) = 18,400.00، بينما العدّ الفعلي داخل الخزنة = 18,150.00. ما الإجراء الصحيح؟",
        hintAr:
          "الفرق = 18,400.00 − 18,150.00. لازم تخفّض الصندوق 1010 دائن للوصول للرصيد الفعلي.",
        options: [
          {
            id: "A",
            labelAr:
              "عجز صندوق 250.00 — يُثبت بمحضر جرد: Dr 5060 مصروفات إدارية (أو عجز/ذمة أمين الخزينة حسب السياسة) (250.00) | Cr 1010 الصندوق (250.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "زيادة صندوق 250.00: Dr 1010 الصندوق (250.00) | Cr 4010 إيرادات المبيعات (250.00)",
            isCorrect: false,
            customNoteAr:
              "العدّ الفعلي أقل من الدفتر مش أكتر! ده عجز يخفض الصندوق دائن وليس زيادة.",
          },
          {
            id: "C",
            labelAr: "عدم عمل أي قيد والانتظار للشهر القادم",
            isCorrect: false,
            customNoteAr:
              "إخفاء عجز الجرد يترك رصيد الصندوق الدفتري مضخّمًا وغير مطابق للواقع.",
          },
          {
            id: "D",
            labelAr: "خصم 250.00 من حساب البنك 1020",
            isCorrect: false,
            customNoteAr:
              "العجز حصل في الصندوق (1010) وليس في البنك (1020).",
          },
        ],
        verificationLines: [
          "الدفتر 18,400.00 − الفعلي 18,150.00 = عجز 250.00.",
          "بعد القيد: رصيد 1010 = 18,400.00 − 250.00 = 18,150.00 مطابق للواقع ✓.",
        ],
        praise: {
          colleague:
            "صح جدًا! العجز اتوثق بمحضر جرد ورصيد الصندوق الدفتري بقى مطابق للفلوس الحقيقية بالقرش.",
          calm_lecturer:
            "إجراء رقابي سليم يضمن تطابق الدفاتر مع الجرد الفعلي وفق سياسة الشركة في تحميل العجز.",
          direct_pro:
            "Correct. Shortage 250.00 documented with signed count sheet; Cr 1010 250.00 aligns ledger to vault.",
        },
      },
    ],
    summary: {
      colleague:
        "العُهدة 1011 أصل لحد ما تيجي فواتير، الاستعاضة بترجّع السقف بس، والجرد بيخلّي رقم الدفتر قد اللي جوه الخزنة فعليًا.",
      calm_lecturer:
        "يضبط هذا الدرس حركة النقدية عبر فصل العُهدة عن المصروف، وإجراء الاستعاضة الدقيق، وتوثيق فروق جرد الصندوق.",
      direct_pro:
        "1011 = Asset until receipts. Replenish settled amount only. Cash count adjusts 1010 to physical cash.",
    },
    relatedCoaCodes: ["1010", "1011", "1020", "5040", "5060"],
    relatedGlossaryIds: ["petty_cash", "assets", "debit_credit", "accrual_basis"],
    autoSearchQuery:
      "محاسبة الخزينة والعهدة المستديمة استعاضة العهدة جرد الصندوق عجز وزيادة",
  },

  /* ------------------------------------------------------------------------
     Lesson 10 (Level 2 · order 10) — Bank Reconciliation
     ------------------------------------------------------------------------ */
  {
    id: "lesson_2_bank_rec",
    level: 2,
    order: 13,
    skillId: "skill_l2_bank_rec",
    skillTitleAr: "مذكرة تسوية البنك",
    skillTitleEn: "Bank Reconciliation",
    titleAr: "مذكرة تسوية البنك",
    titleEn: "Bank Reconciliation",
    estimatedMinutes: 11,
    prerequisites: ["lesson_2_cash_petty"],
    objectivesAr: [
      "تشرح بهدوء سبب ظهور رصيد الشركة الموجب «دائنًا» (Credit) في كشف حساب البنك.",
      "تبني مذكرة تسوية من جانبين (الدفاتر + كشف البنك) للوصول لنفس الرصيد المعدّل.",
      "تميز البنود التي تحتاج قيودًا في الدفاتر عن فروق التوقيت التي تُذكر في جانب البنك فقط.",
    ],
    objectivesEn: [
      "Explain why a positive bank balance appears as Credit on the bank statement.",
      "Build a two-sided bank reconciliation arriving at the exact adjusted cash balance.",
      "Separate book-adjustment items (need JE) from timing items (bank statement side only).",
    ],
    intro: {
      colleague:
        "أول ما تشوف كشف البنك كاتبلك «دائن» تتخض؟ اطمن — بالنسبة للبنك فلوسك هي التزام عليه، عشان كده الإيداع عنده دائن! والنهارده هنعمل مذكرة التسوية وتطلع مظبوطة بالقرش.",
      calm_lecturer:
        "تهدف مذكرة تسوية البنك إلى تفسير الفارق بين رصيد حساب البنك في دفاتر الشركة ورصيده في كشف البنك، وتحديد القيود اللازمة فقط لبنود الدفاتر.",
      direct_pro:
        "Bank sees your cash as a liability (positive = Cr). Reconcile Book side (needs JE) and Bank side (timing only, no JE) to equal adjusted balance.",
    },
    corePointsAr: [
      "منظور كشف البنك عكس دفاترنا: رصيدك الموجب أصل مدين في دفاترنا (1020)، لكنه التزام دائن في دفاتر البنك.",
      "جانب الدفاتر (نحتاج لها قيودًا): تُضاف الإيداعات المباشرة/الفوائد غير المسجلة، وتُطرح رسوم البنك والشيكات المرتدة.",
      "جانب كشف البنك (فروق توقيت — بدون قيود!): تُضاف الإيداعات بالطريق، وتُطرح الشيكات المعلقة التي لم تُصرف بعد.",
      "الشرط الحتمي: الرصيد المعدّل للدفاتر === الرصيد المعدّل لكشف البنك (فرق 0.00).",
    ],
    corePointsEn: [
      "Perspective rule: your positive cash is a Debit asset in your books (1020) and a Credit liability in the bank's books.",
      "Book side (requires JE): + unrecorded direct deposits, − bank fees / NSF charges.",
      "Bank side (timing only — NO JE): + deposits in transit, − outstanding checks.",
      "Must match: Adjusted Book Balance === Adjusted Bank Balance (0.00 diff).",
    ],
    deskBridge: {
      studiedAr: "مذكرة تسوية البنك من جانبين وفروق التوقيت.",
      inOfficeAr:
        "آخر كل شهر، أول ما كشف البنك PDF ينزل، بتعمل التسوية عشان تضمن إن مفيش مصاريف بنكية ساقطة أو تحويل عميل ما اتسجلش.",
      documentHintAr:
        "كشف حساب البنك الشهري + دفتر أستاذ حساب 1020 + جدول الشيكات المعلقة.",
      mistakeToAvoidAr:
        "عمل قيد محاسبي جديد للإيداعات بالطريق أو الشيكات المعلقة المسجلة بالفعل في دفاترنا!",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "تخيل اتنين صحاب بيكتبوا لنفسهم مصاريف رحلة، واحد سمع رسالة والتاني لسه: كل واحد بيضيف الحاجة اللي عند التاني عشان يوصلوا لنفس الرقم.",
        calm_lecturer:
          "مذكرة التسوية تعكس حالة التوقيت الزمني؛ فالعمليات المسجلة عندنا والتي لم تظهر لدى البنك تُعدّل في جانب الكشف فقط، والعكس صحيح.",
        direct_pro:
          "Two records out of sync by timing and hidden fees: adjust each side for what it doesn't know yet.",
      },
      simplerExample: {
        colleague:
          "إحنا عملنا شيك بـ 100.00 للمورد وسجلناه، لكن المورد لسه ماراحش البنك. يبقى نطرح 100.00 من كشف البنك بس — مش هنعمل قيد تاني عندنا.",
        calm_lecturer:
          "الشيك المعلّق خُصم من دفاترنا فعلًا، ولذلك يُطرح من رصيد كشف البنك فقط كفارق توقيت مؤقت.",
        direct_pro:
          "Outstanding check 100: already in books → subtract from Bank side only. No JE.",
      },
      stepByStep: {
        colleague: [
          "حط رصيد الدفتر على جنب ورصيد كشف البنك على جنب.",
          "عدّل الدفتر بالإيداع المباشر (+) ورسوم البنك (−).",
          "عدّل الكشف بالإيداع بالطريق (+) والشيكات المعلقة (−).",
          "تأكد إن الرقمين في الآخر قد بعض، واعمل قيود لبنود الدفتر فقط.",
        ],
        calm_lecturer: [
          "ابدأ برصيد الدفاتر (1020) ورصيد الكشف البنكي آخر الفترة.",
          "أدرج البنود غير المسجلة بالدفاتر في جانب الدفاتر فقط.",
          "أدرج فروق التوقيت في جانب الكشف فقط.",
          "تحقق من تطابق الرصيد المعدّل، ثم رحّل قيود رسوم البنك والتحصيلات المباشرة.",
        ],
        direct_pro: [
          "Book ± (unrecorded deposits − bank fees) = Adjusted.",
          "Bank ± (deposits in transit − outstanding checks) = Adjusted.",
          "Post JEs for Book-side items ONLY.",
        ],
      },
      impactTable: [
        {
          label: "رسوم البنك غير المسجلة",
          effect: "down",
          note: "تُطرح من الدفاتر ويُسجل بها قيد (Dr 5060 / Cr 1020).",
        },
        {
          label: "إيداع بالطريق / شيك معلّق",
          effect: "none",
          note: "فروق توقيت بجانب كشف البنك فقط — صفر قيود جديدة بالدفاتر.",
        },
        {
          label: "إيداع عميل مباشر بالبنك",
          effect: "up",
          note: "يُضاف للدفاتر ويُسجل بها قيد (Dr 1020 / Cr 1030).",
        },
      ],
    },
    workedExample: {
      titleAr: "مذكرة تسوية البنك الكاملة",
      scenarioLines: [
        "رصيد حساب البنك في الدفاتر (1020) = 616,200.00.",
        "رصيد كشف البنك = 628,800.00.",
        "إيداع مباشر من عميل لم يُسجل بالدفاتر = 5,000.00 | رسوم بنكية لم تُسجل = 400.00.",
        "شيكات معلقة (مسجلة بالدفاتر ولم تُصرف بالبنك بعد) = 8,000.00.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "جانب الدفاتر",
          detailAr: "616,200.00 + 5,000.00 − 400.00 = 620,800.00.",
          visualTag: "دفاتر",
        },
        {
          stepNumber: 2,
          titleAr: "جانب كشف البنك",
          detailAr: "628,800.00 − 8,000.00 = 620,800.00.",
          visualTag: "كشف",
        },
        {
          stepNumber: 3,
          titleAr: "القيود المطلوبة",
          detailAr: "قيود لجانب الدفاتر فقط: إيداع 5,000.00 ورسوم 400.00. الشيك المعلق 8,000.00 بلا قيد جديد.",
          visualTag: "قيود",
        },
      ],
      verificationAr:
        "الرصيد المعدّل للدفاتر (620,800.00) === الرصيد المعدّل لكشف البنك (620,800.00) ✓.",
    },
    fadedExample: {
      promptAr:
        "سجّلنا إيداعًا بنكيًا قدره 10,000.00 في الدفاتر يوم 31 يناير، ولم يظهر بعد في كشف البنك (إيداع بالطريق / Deposit in Transit). أين يظهر في مذكرة التسوية؟",
      givenSummaryLines: [
        "المبلغ 10,000.00 مسجّل بالفعل في دفاترنا (1020).",
        "لم يدخل كشف البنك بعد بسبب توقيت التحويل/المقاصة.",
      ],
      missingLabelAr: "المعالجة الصحيحة في المذكرة",
      options: [
        {
          id: "A",
          labelAr: "جانب كشف البنك فقط (+10,000.00)، بدون قيد محاسبي إضافي في الدفاتر",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "جانب الدفاتر (+10,000.00) مع عمل قيد Dr 1020 جديد",
          isCorrect: false,
          customNoteAr:
            "إنت سجّلته فعلًا يوم 31 يناير! لو ضفته تاني على الدفاتر هيبقى متسجل مرتين بـ 20,000.00.",
        },
        {
          id: "C",
          labelAr: "جانب كشف البنك (−10,000.00) لأنه لم يظهر بعد",
          isCorrect: false,
          misconceptionId: "bank_statement_perspective_swap",
          customNoteAr:
            "ده إيداع داخل لحسابنا في البنك، يعني لما يظهر هيزوّد الرصيد (+10,000.00) مش يقلّله.",
        },
        {
          id: "D",
          labelAr: "حذف الإيداع من الدفاتر حتى يظهر في الشهر القادم",
          isCorrect: false,
          customNoteAr:
            "فروق التوقيت العادية لا تُحذف من الدفاتر، بل تُوضّح في جانب كشف البنك داخل المذكرة.",
        },
      ],
      solutionExplain: {
        colleague:
          "طالما اتسجل عندنا، يبقى هو فارق توقيت في جانب كشف البنك فقط (+10,000.00) ومن غير أي قيد جديد.",
        calm_lecturer:
          "يُضاف الإيداع بالطريق إلى رصيد كشف البنك فقط دون إجراء قيد إضافي لأنه مُثبت بالدفاتر مسبقًا.",
        direct_pro:
          "Deposit in Transit: Bank side +10,000.00. Zero JE.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l2_br_two_sides",
        titleAr: "تسوية بنك كاملة من الجانبين",
        scenarioAr:
          "رصيد الدفاتر = 120,000.00 | رصيد كشف البنك = 124,300.00 | رسوم بنكية غير مسجلة = 300.00 | إيداع مباشر من عميل غير مسجل = 2,600.00 | شيك معلق = 5,000.00 | إيداع بالطريق = 3,000.00. ما الرصيد المعدّل المطابق وما الذي يُسجّل بالدفاتر؟",
        hintAr:
          "احسب الدفاتر: 120,000 − 300 + 2,600. واحسب الكشف: 124,300 − 5,000 + 3,000.",
        options: [
          {
            id: "A",
            labelAr:
              "الرصيد المعدّل المطابق 122,300.00 (ويُسجَّل بالدفاتر الرسوم 300.00 والإيداع المباشر 2,600.00 فقط)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "الرصيد المعدّل 124,300.00 ويُسجَّل كل شيء بالدفاتر",
            isCorrect: false,
            customNoteAr:
              "لو سجّلت الشيك المعلق والإيداع بالطريق تاني في الدفاتر هتضاعفهم! يُسجل فقط ما لم يُسجل بالدفاتر.",
          },
          {
            id: "C",
            labelAr: "الرصيد المعدّل 119,700.00 بدون أي قيود",
            isCorrect: false,
            customNoteAr:
              "الرسوم (300.00) والإيداع المباشر (2,600.00) يحتاجان قيودًا؛ والصافي = 120,000.00 + 2,300.00 = 122,300.00.",
          },
          {
            id: "D",
            labelAr: "الرصيد المعدّل 126,300.00",
            isCorrect: false,
            misconceptionId: "bank_statement_perspective_swap",
            customNoteAr:
              "تحقق من إشارة الشيك المعلق: يُطرح (−5,000.00) من كشف البنك وليس يُضاف.",
          },
        ],
        verificationLines: [
          "الدفاتر: 120,000.00 − 300.00 + 2,600.00 = 122,300.00.",
          "الكشف: 124,300.00 − 5,000.00 + 3,000.00 = 122,300.00.",
          "المطابقة: 122,300.00 === 122,300.00 (فرق 0.00 ✓).",
        ],
        praise: {
          colleague:
            "مظبوط بالقرش! الجانبين طلعوا 122,300.00 بالظبط، وحددت إن القيود لرسوم البنك والإيداع المباشر بس.",
          calm_lecturer:
            "تسوية متقنة ومطابقة تمامًا مع فصل سليم بين قيود الدفاتر وفروق التوقيت.",
          direct_pro:
            "Correct. Adjusted balance = 122,300.00 on both sides. Post JEs for 300.00 fee and 2,600.00 deposit only.",
        },
      },
      {
        contextId: "ctx_l2_br_timing_trap",
        titleAr: "شيك صادر لم يُصرف قبل نهاية الشهر",
        scenarioAr:
          "أصدرنا شيك إيجار بقيمة 7,500.00 وتم تسجيله في الدفاتر يوم 28 يناير، لكنه لم يُصرف من البنك حتى 31 يناير. هل نعمل له قيدًا جديدًا يوم 31 يناير؟",
        hintAr:
          "هل الخروج من الدفاتر اتسجّل بالفعل يوم 28 يناير؟",
        options: [
          {
            id: "A",
            labelAr:
              "لا يُعمل له قيد جديد؛ لأنه مسجل بالفعل في الدفاتر ويُطرح مؤقتًا من رصيد كشف البنك فقط",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "نعم، نعمل قيد Dr 5030 الإيجار / Cr 1020 البنك مرة أخرى يوم 31 يناير",
            isCorrect: false,
            customNoteAr:
              "كده هتسجل مصروف الإيجار مرتين وتخفض البنك مرتين بـ 15,000.00!",
          },
          {
            id: "C",
            labelAr: "نعم، نلغي الشيك بقيد عكسي حتى يُصرف في فبراير",
            isCorrect: false,
            customNoteAr:
              "إلغاء شيك صحيح لمجرد تأخر صرفه يشوّه الالتزامات والنقدية المتاحة فعليًا.",
          },
          {
            id: "D",
            labelAr: "نضيف 7,500.00 على رصيد كشف البنك",
            isCorrect: false,
            misconceptionId: "bank_statement_perspective_swap",
            customNoteAr:
              "الشيك الصادر سيُخصم من البنك عند الصرف، لذا يُطرح (−7,500.00) من رصيد الكشف.",
          },
        ],
        verificationLines: [
          "يوم 28 يناير: القيد مُرحّل بالفعل بالدفاتر.",
          "يوم 31 يناير: بند توقيت فقط في جانب كشف البنك (−7,500.00) بلا قيد جديد ✓.",
        ],
        praise: {
          colleague:
            "برافو! ما وقعتش في فخ تكرار القيد — الشيك متسجل خلاص ومكانه جانب كشف البنك بس.",
          calm_lecturer:
            "فهم دقيق لطبيعة فروق التوقيت التي لا تتطلب قيود تسوية جديدة بالدفاتر.",
          direct_pro:
            "Correct. Already recorded Jan 28 → Bank side −7,500.00 timing item only, no new JE.",
        },
      },
    ],
    summary: {
      colleague:
        "رصيدنا دائن في كشف البنك لأن الفلوس التزام على البنك. وعدّل الدفتر بقيود، وعدّل الكشف بفروق توقيت فقط لحد ما يتطابقوا!",
      calm_lecturer:
        "توحيد المنظور والفصل بين بنود الدفاتر وفروق التوقيت يضمن إعداد مذكرة تسوية بنكية صحيحة ومطابقة.",
      direct_pro:
        "Bank Cr = your Asset Dr. Book side → JEs. Bank side → timing only. Match to 0.00 diff.",
    },
    relatedCoaCodes: ["1020", "1030", "5030", "5060"],
    relatedGlossaryIds: ["general_ledger", "debit_credit", "reversing_entry"],
    autoSearchQuery:
      "شرح مذكرة تسوية البنك وأمثلة محلولة الإيداعات بالطريق والشيكات المعلقة",
  },

  /* ------------------------------------------------------------------------
     Lesson 11 (Level 2 · order 11) — Checks, Notes Rec/Pay & Bounced Checks
     ------------------------------------------------------------------------ */
  {
    id: "lesson_2_checks",
    level: 3,
    order: 14,
    skillId: "skill_l2_checks",
    skillTitleAr: "الشيكات وأوراق القبض والدفع والشيك المرتد",
    skillTitleEn: "Checks, Notes Receivable/Payable & Bounced Checks",
    titleAr: "الشيكات وأوراق القبض والدفع والشيك المرتد",
    titleEn: "Checks, Notes Receivable/Payable & Bounced Checks",
    estimatedMinutes: 11,
    prerequisites: ["lesson_2_bank_rec"],
    objectivesAr: [
      "تستخدم الحسابين المحجوزين [[notes_rec_pay|1035 أوراق القبض و2015 أوراق الدفع]] لفصل الشيكات عن البنك الفوري.",
      "تسجّل دورة الشيك الوارد من عميل: استلام ← تحصيل، أو استلام ← ارتداد مع رسوم الرفض.",
      "تسجّل دورة الشيك الصادر لمورد: إصدار ← صرف من البنك دون تكرار تخفيض 2010.",
    ],
    objectivesEn: [
      "Use reserved codes 1035 (Notes Receivable) and 2015 (Notes Payable) to separate checks from Bank.",
      "Record incoming checks: receipt → collection, or receipt → bounce with return fees.",
      "Record outgoing supplier checks: issuance → bank clearing without double-debiting AP 2010.",
    ],
    intro: {
      colleague:
        "الشيك اللي في إيدك مش كاش في البنك لسه! عشان كده في EMG Trading بنفصل الشيكات الواردة في 1035، والشيكات الصادرة في 2015. (ملحوظة قانونية صادقة: الحجية القانونية للشيكات المؤجلة تخضع للقانون التجاري المصري).",
      calm_lecturer:
        "يتناول الدرس الدورة المحاسبية للشيكات وأوراق القبض (1035) وأوراق الدفع (2015)، وكيفية معالجة الشيك المرتد ورسومه. يُراعى أن الإلزام القانوني للشيكات المؤجلة يحكمه القانون التجاري المصري.",
      direct_pro:
        "Use 1035 for incoming checks and 2015 for outgoing checks — never hit 1020 until cleared. Note: legal enforcement of post-dated checks follows Egyptian commercial law.",
    },
    corePointsAr: [
      "[[notes_rec_pay|1035 أوراق القبض]]: شيكات واردة من عملاء تحت التحصيل (أصل متداول مدين + اسم العميل).",
      "[[notes_rec_pay|2015 أوراق الدفع]]: شيكات صادرة لموردين لم تُصرف بعد (التزام متداول دائن + اسم المورد).",
      "لا نلمس حساب البنك (1020) إلا عندما يؤكّد البنك التحصيل أو الصرف فعليًا.",
      "عند ارتداد شيك وارد: نعيد المديونية على العميل (Dr 1030 / Cr 1035) ونثبت رسوم الارتداد من البنك (1020).",
      "ملاحظة صادقة: الحجية القانونية وتداول الشيكات المؤجلة تخضع لأحكام القانون التجاري المصري.",
    ],
    corePointsEn: [
      "1035 Notes Receivable: customer checks received pending collection (debit asset + customer tag).",
      "2015 Notes Payable: outgoing supplier checks not yet cleared (credit liability + supplier tag).",
      "Do not touch Bank 1020 until the bank confirms actual collection or clearing.",
      "Returned incoming check: reinstate AR (Dr 1030 / Cr 1035) and book bank return fee from 1020.",
      "Honest note: legal enforcement of post-dated checks follows Egyptian commercial law.",
    ],
    deskBridge: {
      studiedAr: "أوراق القبض (1035)، أوراق الدفع (2015)، ومعالجة الشيك المرتد.",
      inOfficeAr:
        "مسؤول الخزينة بيمسك حافظة شيكات (واردة وصادرة) ويراجع كل تاريخ استحقاق مع كشف البنك. ولو شيك ارتد بيبلغ المبيعات والتحصيل فورًا.",
      documentHintAr:
        "صورة الشيك + إيصال إيداع للتحصيل + إشعار التحصيل أو الارتداد البنكي (BRM).",
      mistakeToAvoidAr:
        "إثبات الشيك الصادر أو الوارد مباشرة في حساب البنك (1020) أو خصم المورد 2010 مرتين عند الصرف!",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "تخيل 1035 و2015 زي «غرفة انتظار» بين العميل/المورد وبين البنك: الشيك بيقعد فيها لحد ما البنك يقول تم التحصيل أو تم الصرف أو مرتد.",
        calm_lecturer:
          "تعمل حسابات أوراق القبض والدفع كوسيط رقابي يفصل الحقوق/الالتزامات التجارية الموثقة بشيك عن النقدية المتاحة فعليًا بالبنك.",
        direct_pro:
          "1035 and 2015 act as clearing staging accounts between AR/AP and actual Bank cash (1020).",
      },
      simplerExample: {
        colleague:
          "لو مكتب الأفق عطاك شيك 100.00، البنك لسه فاضي فبنحطه في 1035. لما البنك يحصّله ينقل من 1035 لـ 1020. لو رجع بدون رصيد يرجع من 1035 لـ 1030.",
        calm_lecturer:
          "تحصيل الشيك ينقله من 1035 إلى 1020، بينما ارتداده يعيد إثبات الدين على العميل في 1030.",
        direct_pro:
          "Receive: Dr 1035 / Cr 1030. Collect: Dr 1020 / Cr 1035. Bounce: Dr 1030 / Cr 1035.",
      },
      stepByStep: {
        colleague: [
          "شيك وارد من عميل: Dr 1035 / Cr 1030.",
          "لما يتحصّل: Dr 1020 / Cr 1035. لو ارتد: Dr 1030 / Cr 1035 (+ رسوم البنك).",
          "شيك صادر لمورد: Dr 2010 / Cr 2015.",
          "لما يتصرف من البنك: Dr 2015 / Cr 1020 (مش 2010 تاني!).",
        ],
        calm_lecturer: [
          "سجّل استلام الشيك الوارد على 1035 مع تحديد اسم العميل.",
          "عند إشعار التحصيل أو الارتداد، أقفل 1035 بالاتجاه المقابل.",
          "سجّل إصدار الشيك الصادر بتحويل الالتزام من 2010 إلى 2015.",
          "عند الصرف البنكي، أقفل 2015 مقابل البنك 1020.",
        ],
        direct_pro: [
          "In: Dr 1035 / Cr 1030 → Collect: Dr 1020 / Cr 1035 (or Bounce: Dr 1030 / Cr 1035 + fee).",
          "Out: Dr 2010 / Cr 2015 → Clear: Dr 2015 / Cr 1020.",
        ],
      },
      impactTable: [
        {
          label: "استلام شيك وارد",
          effect: "none",
          note: "يتحول الدين من 1030 عملاء إلى 1035 أوراق قبض دون زيادة البنك بعد.",
        },
        {
          label: "ارتداد شيك وارد + رسوم",
          effect: "down",
          note: "ترجع المديونية على 1030 وتنخفض النقدية بالبنك بقيمة رسوم الارتداد فقط.",
        },
        {
          label: "صرف شيك صادر بالبنك",
          effect: "down",
          note: "يقفل الالتزام في 2015 ويخفض رصيد البنك 1020.",
        },
      ],
    },
    workedExample: {
      titleAr: "استلام وتحصيل شيك من مكتب الأفق (15,000.00)",
      scenarioLines: [
        "استلمت EMG Trading شيكًا بمبلغ 15,000.00 من مكتب الأفق للتجهيزات.",
        "بعد يومين أكّد البنك تحصيل الشيك وإيداعه في حساب 1020.",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "قيد استلام الشيك",
          detailAr: "Dr 1035 أوراق القبض (15,000.00) | Cr 1030 العملاء (15,000.00) — مكتب الأفق.",
          visualTag: "استلام",
        },
        {
          stepNumber: 2,
          titleAr: "قيد التحصيل البنكي",
          detailAr: "Dr 1020 البنك (15,000.00) | Cr 1035 أوراق القبض (15,000.00) — مكتب الأفق.",
          visualTag: "تحصيل",
        },
      ],
      verificationAr:
        "حساب 1035 تصفّر (15,000.00 − 15,000.00 = 0.00)، ودخلت 15,000.00 فعلًا للبنك 1020 ✓.",
    },
    fadedExample: {
      promptAr:
        "أصدرنا شيكًا مؤجلًا بمبلغ 20,000.00 لصالح شركة النيل سدادًا لرصيدها في الموردين (2010). ما القيد الصحيح وقت الإصدار؟",
      givenSummaryLines: [
        "الالتزام الحالي في 2010 الموردون (شركة النيل) = 20,000.00.",
        "تم تسليم شيك مؤجل ولم يُصرف من البنك بعد.",
      ],
      missingLabelAr: "قيد إصدار الشيك الصادر",
      options: [
        {
          id: "A",
          labelAr: "Dr 2010 الموردون (20,000.00) | Cr 2015 أوراق دفع (20,000.00)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "Dr 2010 الموردون (20,000.00) | Cr 1020 البنك (20,000.00)",
          isCorrect: false,
          customNoteAr:
            "الشيك مؤجل ولم يُخصم من البنك بعد — لازم يدخل وسيط 2015 أوراق الدفع أولًا.",
        },
        {
          id: "C",
          labelAr: "Dr 2015 أوراق دفع (20,000.00) | Cr 2010 الموردون (20,000.00)",
          isCorrect: false,
          misconceptionId: "credit_is_bad_debit_is_good",
          customNoteAr:
            "عكست القيد: الالتزام المفتوح 2010 بينقص مدين، والتزام الشيك 2015 بيزيد دائن.",
        },
        {
          id: "D",
          labelAr: "Dr 1035 أوراق قبض (20,000.00) | Cr 2010 الموردون (20,000.00)",
          isCorrect: false,
          customNoteAr:
            "1035 أوراق قبض (شيكات لينا من عملاء) وليست شيكات علينا لموردين (2015).",
        },
      ],
      solutionExplain: {
        colleague:
          "بنقفل رصيد الموردين المفتوح 2010 مدين، ونفتح التزام شيكات صادرة 2015 دائن بنفس الـ 20,000.00.",
        calm_lecturer:
          "يتحول الالتزام من حساب الموردين المفتوح (2010) إلى أوراق الدفع (2015) حتى تاريخ الصرف البنكي.",
        direct_pro:
          "Issue: Dr 2010 20,000.00 / Cr 2015 20,000.00 (tag supplier).",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l2_chk_bounced",
        titleAr: "شيك عميل مرتد مع رسوم بنكية 150.00",
        scenarioAr:
          "شيك الـ 15,000.00 المسجّل في 1035 أوراق القبض من مكتب الأفق ارتدّ من البنك لعدم وجود رصيد، وخصم البنك 150.00 رسوم ارتداد من 1020 البنك (هنا تُحمّل كمصروف 5060 مصروفات إدارية، مع ملاحظة أن بعض العقود تسمح بإعادة تحميلها على العميل). ما المعالجة الصحيحة؟",
        hintAr:
          "ارجع المبلغ 15,000.00 على حساب العميل 1030 وأقفل 1035 أوراق القبض، ثم أثبت رسوم البنك 150.00.",
        options: [
          {
            id: "A",
            labelAr:
              "Dr 1030 العملاء (15,000.00) | Cr 1035 أوراق القبض (15,000.00) لإرجاع المديونية + Dr 5060 مصروفات إدارية (150.00) | Cr 1020 البنك (150.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "Dr 5060 مصروفات إدارية (15,000.00) | Cr 1035 أوراق القبض (15,000.00)",
            isCorrect: false,
            customNoteAr:
              "العميل لسه مديون لينا! الشيك المرتد لا يصبح مصروفًا أو دينًا معدومًا فورًا، لازم يرجع على 1030.",
          },
          {
            id: "C",
            labelAr: "Dr 1030 العملاء (15,000.00) | Cr 1020 البنك (15,000.00) فقط",
            isCorrect: false,
            customNoteAr:
              "الشيك لم يدخل البنك أصلًا — الإلغاء يتم من 1035 وليس 1020، وناقص قيد رسوم الـ 150.00.",
          },
          {
            id: "D",
            labelAr: "Dr 1020 البنك (15,150.00) | Cr 1035 أوراق القبض (15,150.00)",
            isCorrect: false,
            misconceptionId: "bank_statement_perspective_swap",
            customNoteAr:
              "ده عكس الواقع تمامًا: مفيش فلوس دخلت البنك، بالعكس اتخصم مننا 150.00 رسوم ارتداد.",
          },
        ],
        verificationLines: [
          "1035 أوراق القبض: 15,000.00 − 15,000.00 = 0.00 ✓.",
          "1030 العملاء (مكتب الأفق): رجعت مديونية 15,000.00 للمتابعة والتحصيل ✓.",
          "5060/1020: إثبات رسوم البنك 150.00 ✓.",
        ],
        praise: {
          colleague:
            "ممتاز! رجّعت الدين على العميل وسكرت 1035 وسجلت الـ 150.00 رسوم البنك بالملّيم.",
          calm_lecturer:
            "معالجة محاسبية دقيقة للشيك المرتد ورسومه مع إخطار فريق التحصيل بالمتابعة.",
          direct_pro:
            "Correct. Dr 1030 / Cr 1035 (15,000.00) + Dr 5060 / Cr 1020 (150.00).",
        },
      },
      {
        contextId: "ctx_l2_chk_np_clear",
        titleAr: "صرف شيك صادر مؤجل من البنك (20,000.00)",
        scenarioAr:
          "اليوم ظهر في كشف البنك صرف الشيك المؤجل المسجّل سابقًا في 2015 أوراق دفع بقيمة 20,000.00 لصالح شركة النيل. ما القيد الصحيح؟",
        hintAr:
          "احذر فخ خصم 2010 الموردون مرتين! 2010 الموردون اتقفل بالفعل يوم إصدار الشيك.",
        options: [
          {
            id: "A",
            labelAr: "Dr 2015 أوراق دفع (20,000.00) | Cr 1020 البنك (20,000.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "Dr 2010 الموردون (20,000.00) | Cr 1020 البنك (20,000.00)",
            isCorrect: false,
            customNoteAr:
              "فخ خطير! 2010 اتقفل يوم ما سلّمنا الشيك؛ لو مدينّاه تاني هنخفض الموردين مرتين بـ 40,000.00!",
          },
          {
            id: "C",
            labelAr: "Dr 1020 البنك (20,000.00) | Cr 2015 أوراق دفع (20,000.00)",
            isCorrect: false,
            misconceptionId: "bank_statement_perspective_swap",
            customNoteAr:
              "الفلوس خرجت من البنك فـ 1020 دائن، وأوراق الدفع 2015 اتسددت فبتبقى مدين.",
          },
          {
            id: "D",
            labelAr: "لا يُعمل قيد لأن الشيك مسجّل مسبقًا",
            isCorrect: false,
            customNoteAr:
              "لازم نقفل 2015 ونخفض البنك 1020 فور تأكيد الصرف الفعلي في كشف البنك.",
          },
        ],
        verificationLines: [
          "2015 أوراق دفع: 20,000.00 دائن − 20,000.00 مدين = 0.00 ✓.",
          "1020 البنك: نقص فعليًا بـ 20,000.00 مطابق لكشف البنك ✓.",
        ],
        praise: {
          colleague:
            "برافو! ما وقعتش في فخ 2010 مرتين — قفلت أوراق الدفع 2015 قدام البنك 1020.",
          calm_lecturer:
            "قيد سليم يغلق ورقة الدفع ويعكس الانخفاض الفعلي في الرصيد البنكي دون ازدواج.",
          direct_pro:
            "Correct. Dr 2015 20,000.00 / Cr 1020 20,000.00. Never double-debit AP 2010.",
        },
      },
    ],
    summary: {
      colleague:
        "1035 للشيكات الواردة، 2015 للشيكات الصادرة، و1020 للبنك بس لما البنك يأكد فعليًا. ولو الشيك ارتد رجّعه على العميل مع الرسوم.",
      calm_lecturer:
        "استخدام حسابي أوراق القبض (1035) والدفع (2015) يمنع خلط الشيكات المؤجلة بالنقدية المتاحة ويعزز الرقابة على الارتدادات.",
      direct_pro:
        "1035 = In checks, 2015 = Out checks, 1020 = cleared cash only. Bounce reinstates 1030.",
    },
    relatedCoaCodes: ["1020", "1030", "1035", "2010", "2015", "5060"],
    relatedGlossaryIds: ["notes_rec_pay", "liabilities", "assets", "debit_credit"],
    autoSearchQuery:
      "معالجة أوراق القبض وأوراق الدفع والشيك المرتد محاسبيًا قيود",
  },

  /* ------------------------------------------------------------------------
     Lesson 12 (Level 2 · order 12) — AR/AP, Returns & Discounts
     ------------------------------------------------------------------------ */
  {
    id: "lesson_2_ar_ap",
    level: 2,
    order: 12,
    skillId: "skill_l2_ar_ap",
    skillTitleAr: "العملاء والموردين والمرتجعات والخصومات",
    skillTitleEn: "AR/AP, Returns & Discounts",
    titleAr: "العملاء والموردين والمرتجعات والخصومات",
    titleEn: "AR/AP, Returns & Discounts",
    estimatedMinutes: 11,
    prerequisites: ["lesson_1_coa_documents", "lesson_2_journal_entries"],
    objectivesAr: [
      "تفرّق بين الخصم التجاري (قبل الفاتورة) والخصم النقدي لتعجيل السداد (عند التحصيل/الدفع).",
      "تستخدم الحسابات العكسية المحجوزة 4030 و5015 بجانبها الصحيح (مدين / دائن).",
      "تسجّل مرتجع المبيعات والمشتريات تحت نظام [[perpetual_vs_periodic|الجرد المستمر]] دون نسيان المخزون و[[cogs|التكلفة]].",
    ],
    objectivesEn: [
      "Distinguish Trade Discount (before invoice) from Cash/Settlement Discount (at payment).",
      "Use reserved contra accounts 4030 and 5015 on their proper sides (Dr / Cr).",
      "Book sales and purchase returns under perpetual inventory, restoring inventory and COGS.",
    ],
    intro: {
      colleague: `مش كل خصم بيتسجل في الدفاتر! الخصم التجاري بيتشال قبل ما تطلع الفاتورة، إنما خصم تعجيل السداد (زي 2/10, n/30) بيتسجل فعلًا في 4030 أو 5015. (${TAX_OFF_NOTE_AR}).`,
      calm_lecturer: `يوضح هذا الدرس معالجة المرتجعات والخصومات للعملاء والموردين في ظل الجرد المستمر، مع التمييز الدقيق بين الخصم التجاري والنقدي واستخدام الحسابات العكسية. (${TAX_OFF_NOTE_AR}).`,
      direct_pro: `Trade discount = excluded from invoice. Cash discount = 4030 (Dr, allowed) / 5015 (Cr, earned). Perpetual returns reverse COGS/Inventory. (${TAX_OFF_NOTE_AR}).`,
    },
    corePointsAr: [
      "الخصم التجاري يُطرح قبل إصدار الفاتورة ولا يُفتح له حساب مستقل. الخصم النقدي (مثل 2/10, n/30) يُسجّل وقت السداد المبكر فقط.",
      "[[contra_account|الحسابات العكسية]]: 4030 (خصم/مردودات ومسموحات مبيعات) رصيده الطبيعي مدين يخفض الإيراد؛ و5015 (خصم مكتسب) رصيده الطبيعي دائن يخفض التكلفة.",
      "توضيح لدليل EMG Trading: في الدليل الأساسي 4020 هو مردودات المبيعات و4030 محجوز للخصم المسموح به، وكلاهما حساب عكسي مدين للإيراد.",
      "عند مرتجع مبيعات سليم في الجرد المستمر: قيدان — تخفيض الإيراد/العميل، وإرجاع المخزون (Dr 1040 / Cr 5010).",
      "عند مرتجع مشتريات سليم للمورد: نُخفض المورد والمخزون مباشرة (Dr 2010 / Cr 1040).",
    ],
    corePointsEn: [
      "Trade discount reduces the invoice net price directly (no separate account). Cash discount (e.g., 2/10, n/30) is booked at early payment.",
      "Contra accounts: 4030 (debit-normal, reduces revenue); 5015 Purchase Discounts (credit-normal, reduces cost).",
      "CoA note: baseline 4020 tracks Sales Returns while reserved 4030 tracks Sales Discounts; both are debit-normal contra-revenue.",
      "Resalable sales return (perpetual): reverse revenue/AR AND restore Inventory (Dr 1040 / Cr 5010).",
      "Purchase return to supplier (perpetual): Dr 2010 AP / Cr 1040 Inventory directly.",
    ],
    deskBridge: {
      studiedAr: "الخصم التجاري مقابل النقدي، المرتجعات، وحسابي 4030 و5015.",
      inOfficeAr:
        "شرط 2/10, n/30 معناه: خصم 2% لو سدّدت خلال 10 أيام، وإلا ادفع الصافي كامل خلال 30 يومًا. ما بينفعش تثبته قبل السداد الفعلي!",
      documentHintAr:
        "إشعار دائن (Credit Note) + إذن ارتجاع مخزني (GRN-RET) + إشعار تحويل بنكي.",
      mistakeToAvoidAr:
        "تسجيل الخصم المسموح به أو المكتسب في الجانب الخطأ، أو نسيان قيد المخزون والتكلفة عند مرتجع المبيعات.",
    },
    explainAnotherWay: {
      analogy: {
        colleague:
          "الخصم التجاري زي سيل مكتوب على اليافطة قبل ما تشتري، إنما الخصم النقدي زي مكافأة «لو دفعت بدري هنسيبلك 2%».",
        calm_lecturer:
          "الخصم التجاري يحدد السعر التعاقدي الصافي، بينما الخصم النقدي حافز تمويلي مرتبط بسرعة التحصيل أو السداد.",
        direct_pro:
          "Trade = pricing adjustment at sale. Cash = early-settlement incentive at payment.",
      },
      simplerExample: {
        colleague:
          "رجّعنا جهاز بـ 100.00 لمورد (Tax OFF): المورد قلّ 100.00 (مدين 2010) والمخزون قلّ 100.00 (دائن 1040).",
        calm_lecturer:
          "في الجرد المستمر يُخفض مرتجع المشتريات حساب المخزون مباشرة مقابل تخفيض التزام المورد.",
        direct_pro:
          "Purchase return 100: Dr 2010 100.00 / Cr 1040 100.00.",
      },
      stepByStep: {
        colleague: [
          "حدد نوع الخصم: قبل الفاتورة (تجاري لا يُسجل منفصل) أم عند السداد (نقدي 4030/5015)؟",
          "لو مرتجع عميل سليم: قلّل الإيراد/العميل (4030 أو 4020 مقابل 1030) + رجّع البضاعة (1040 مقابل 5010).",
          "لو مرتجع لمورد: Dr 2010 الموردون / Cr 1040 المخزون.",
          "تأكد من ربط اسم العميل أو المورد في كل سطر 1030 أو 2010.",
        ],
        calm_lecturer: [
          "تحقق من شروط السداد وتاريخه لاستحقاق الخصم النقدي.",
          "وجّه الخصم المسموح به مدينًا (4030) والخصم المكتسب دائنًا (5015).",
          "أثبت قيدي الإيراد والتكلفة لمرتجع المبيعات تحت الجرد المستمر.",
          "راجع مطابقة كشوف العملاء والموردين بعد المرتجع أو الخصم.",
        ],
        direct_pro: [
          "Sales return (perpetual): Dr 4030 / Cr 1030 + Dr 1040 / Cr 5010.",
          "Early pay to supplier: Dr 2010 / Cr 1020 + Cr 5015.",
          "Early collect from customer: Dr 1020 + Dr 4030 / Cr 1030.",
          "Purchase return: Dr 2010 / Cr 1040.",
        ],
      },
      impactTable: [
        {
          label: "4030 خصم/مردودات مبيعات",
          effect: "down",
          note: "حساب عكسي مدين يخفض صافي الإيرادات.",
        },
        {
          label: "5015 خصم مكتسب",
          effect: "up",
          note: "حساب عكسي دائن يخفض تكلفة المشتريات ويرفع مجمل الربح.",
        },
        {
          label: "مرتجع مبيعات (جرد مستمر)",
          effect: "up",
          note: "يعيد البضاعة السليمة إلى 1040 المخزون ويخفض 5010 التكلفة.",
        },
      ],
    },
    workedExample: {
      titleAr: "مرتجع مبيعات سليم تحت الجرد المستمر (Tax OFF)",
      scenarioLines: [
        "رجّع عميل بضاعة سليمة بقيمة بيع صافية 4,000.00 (Tax OFF).",
        "كانت تكلفة هذه البضاعة المسجلة علينا 2,600.00.",
        "ملاحظة: في هذا التدريب نستخدم الكود المحجوز 4030 كمردودات ومسموحات وخصم مبيعات (وفي الدليل الأساسي لـ EMG Trading الكود 4020 لمردودات المبيعات).",
      ],
      steps: [
        {
          stepNumber: 1,
          titleAr: "القيد الأول: تخفيض الإيراد والعميل",
          detailAr: "Dr 4030 (4,000.00) | Cr 1030 العملاء (4,000.00).",
          visualTag: "إيراد عكسي",
        },
        {
          stepNumber: 2,
          titleAr: "القيد الثاني: إعادة البضاعة للمخزون",
          detailAr: "Dr 1040 المخزون (2,600.00) | Cr 5010 تكلفة البضاعة المباعة (2,600.00).",
          visualTag: "مخزون/تكلفة",
        },
      ],
      verificationAr:
        "انخفض صافي الإيراد والعملاء بـ 4,000.00، وعادت تكلفة البضاعة 2,600.00 للمخزون. الأثر الصافي على مجمل الربح = −1,400.00 ✓.",
    },
    fadedExample: {
      promptAr:
        "فاتورة مورد صافية بمبلغ 30,000.00 بشروط سداد «2/10, n/30» (خصم 2% خلال 10 أيام). سدّدناها خلال 10 أيام من البنك (1020). ما القيد الصحيح؟",
      givenSummaryLines: [
        "رصيد المورد 2010 الموردون = 30,000.00.",
        "الخصم المكتسب 2% × 30,000.00 = 600.00.",
        "المحول الفعلي من البنك 1020 = 29,400.00.",
      ],
      missingLabelAr: "قيد سداد المورد مع الخصم المكتسب",
      options: [
        {
          id: "A",
          labelAr: "Dr 2010 الموردون (30,000.00) | Cr 1020 البنك (29,400.00) + Cr 5015 خصم مكتسب (600.00)",
          isCorrect: true,
        },
        {
          id: "B",
          labelAr: "Dr 2010 الموردون (29,400.00) | Cr 1020 البنك (29,400.00)",
          isCorrect: false,
          customNoteAr:
            "كده سبت 600.00 معلقة على حساب المورد كأنك لسه مديون له رغم إن الفاتورة اتسددت بالكامل!",
        },
        {
          id: "C",
          labelAr: "Dr 2010 الموردون (30,000.00) | Cr 1020 البنك (29,400.00) + Cr 4030 خصم مسموح به (600.00)",
          isCorrect: false,
          misconceptionId: "contra_account_wrong_side",
          customNoteAr:
            "4030 ده خصم مسموح به للعملاء (مدين). خصم المورد اللي كسبناه هو 5015 خصم مكتسب (دائن).",
        },
        {
          id: "D",
          labelAr: "Dr 2010 الموردون (29,400.00) + Dr 5015 خصم مكتسب (600.00) | Cr 1020 البنك (30,000.00)",
          isCorrect: false,
          misconceptionId: "contra_account_wrong_side",
          customNoteAr:
            "الخصم المكتسب 5015 دائن (يقلل التكلفة)، واللي خرج من البنك 29,400.00 مش 30,000.00!",
        },
      ],
      solutionExplain: {
        colleague:
          "المورد اتقفل كامل بـ 30,000.00 مدين، والبنك طلع منه 29,400.00 بس، والفرق 600.00 راح 5015 خصم مكتسب دائن.",
        calm_lecturer:
          "يُقفل كامل التزام الموردين مدينًا ويُقابل بالصرف النقدي الفعلي وحساب الخصم المكتسب العكسي دائنًا.",
        direct_pro:
          "Dr 2010 30,000.00 | Cr 1020 29,400.00 + Cr 5015 600.00.",
      },
    },
    soloTasks: [
      {
        contextId: "ctx_l2_ar_cash_discount",
        titleAr: "تحصيل مبكر من عميل مع خصم نقدي 3%",
        scenarioAr:
          "عميل مديون لنا بمبلغ 50,000.00 (1030). سدّد مبكرًا عبر البنك (1020) وحصل على خصم نقدي 3% (1,500.00). ما القيد الصحيح؟",
        hintAr:
          "المحصّل في البنك = 50,000.00 − 1,500.00. الخصم المسموح به 4030 مدين.",
        options: [
          {
            id: "A",
            labelAr: "Dr 1020 البنك (48,500.00) + Dr 4030 خصم مسموح به (1,500.00) | Cr 1030 العملاء (50,000.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "Dr 1020 البنك (48,500.00) | Cr 1030 العملاء (48,500.00)",
            isCorrect: false,
            customNoteAr:
              "هيبقى العميل ظاهر مديون بـ 1,500.00 وهمية رغم إنه سوّى الفاتورة بالكامل بالخصم!",
          },
          {
            id: "C",
            labelAr: "Dr 1020 البنك (48,500.00) + Dr 5015 خصم مكتسب (1,500.00) | Cr 1030 العملاء (50,000.00)",
            isCorrect: false,
            misconceptionId: "contra_account_wrong_side",
            customNoteAr:
              "5015 خصم مكتسب من مورد (دائن). الخصم اللي اديناه للعميل هو 4030 خصم مسموح به (مدين).",
          },
          {
            id: "D",
            labelAr: "Dr 1020 البنك (50,000.00) | Cr 1030 العملاء (48,500.00) + Cr 4030 خصم مسموح به (1,500.00)",
            isCorrect: false,
            misconceptionId: "contra_account_wrong_side",
            customNoteAr:
              "البنك استلم 48,500.00 فقط، والعميل اتقفل بـ 50,000.00، و4030 حساب عكسي مدين.",
          },
        ],
        verificationLines: [
          "المدين: 1020 البنك (48,500.00) + 4030 خصم مسموح به (1,500.00) = 50,000.00.",
          "الدائن: 1030 العملاء (50,000.00 — رصيد الفاتورة يصبح 0.00 ✓).",
        ],
        praise: {
          colleague:
            "مظبوط! قفلت حساب العميل كامل وعرفت تحط 4030 في المدين بالظبط.",
          calm_lecturer:
            "قيد مركب صحيح يعكس التحصيل الفعلي والخصم المسموح به ويصفّر مديونية العميل.",
          direct_pro:
            "Correct. Dr 1020 48,500.00 + Dr 4030 1,500.00 | Cr 1030 50,000.00.",
        },
      },
      {
        contextId: "ctx_l2_ap_purchase_return",
        titleAr: "مرتجع لابتوبات تالفة للمورد (شركة النيل)",
        scenarioAr:
          "رجّعنا لابتوبات تالفة بقيمة صافية 16,000.00 إلى شركة النيل لتوزيع الأجهزة (Tax OFF — نظام الجرد المستمر). ما القيد الصحيح؟",
        hintAr:
          "تحت الجرد المستمر، مرتجع المشتريات يخفض التزام المورد (2010) ويخفض المخزون (1040) مباشرة.",
        options: [
          {
            id: "A",
            labelAr: "Dr 2010 الموردون (16,000.00) | Cr 1040 المخزون (16,000.00)",
            isCorrect: true,
          },
          {
            id: "B",
            labelAr: "Dr 1040 المخزون (16,000.00) | Cr 2010 الموردون (16,000.00)",
            isCorrect: false,
            misconceptionId: "credit_is_bad_debit_is_good",
            customNoteAr:
              "ده قيد شراء جديد مش مرتجع! المرتجع بيقلل المخزون دائن ويقلل المورد مدين.",
          },
          {
            id: "C",
            labelAr: "Dr 2010 الموردون (16,000.00) | Cr 4010 إيرادات المبيعات (16,000.00)",
            isCorrect: false,
            customNoteAr:
              "رد بضاعة تالفة للمورد مش بيعة ولا إيراد! لازم ينخفض المخزون 1040.",
          },
          {
            id: "D",
            labelAr: "Dr 5060 مصروفات إدارية (16,000.00) | Cr 1040 المخزون (16,000.00)",
            isCorrect: false,
            customNoteAr:
              "طالما البضاعة تالفة ورجعت للمورد، فالشركة لا تتحملها كمصروف؛ بل ينخفض التزام 2010.",
          },
        ],
        verificationLines: [
          "Dr 2010 الموردون (شركة النيل): 16,000.00 (انخفض الالتزام).",
          "Cr 1040 المخزون: 16,000.00 (خرجت الأجهزة المرتجعة من المخزن ✓).",
        ],
        praise: {
          colleague:
            "ممتاز! قلّلت المورد مدين وخرجت البضاعة من المخزون دائن — شغل نظيف بنظام الجرد المستمر.",
          calm_lecturer:
            "إجابة صحيحة تعبر عن معالجة مرتجع المشتريات تحت نظام الجرد المستمر.",
          direct_pro:
            "Correct. Perpetual purchase return: Dr 2010 16,000.00 / Cr 1040 16,000.00.",
        },
      },
    ],
    summary: {
      colleague:
        "الخصم التجاري قبل الفاتورة، والنقدي عند السداد (4030 مدين للعملاء / 5015 دائن للموردين). وفي الجرد المستمر ما تنساش المخزون عند المرتجع!",
      calm_lecturer:
        "إتقان التفرقة بين الخصم التجاري والنقدي واستخدام الحسابات العكسية ومعالجة المرتجعات يضبط أرصدة العملاء والموردين.",
      direct_pro:
        "Trade ≠ Cash discount. 4030 Dr (allowed), 5015 Cr (earned). Perpetual returns update 1040.",
    },
    relatedCoaCodes: ["1020", "1030", "1040", "2010", "4010", "4020", "4030", "5010", "5015"],
    relatedGlossaryIds: ["contra_account", "perpetual_vs_periodic", "cogs", "revenue_expenses"],
    autoSearchQuery:
      "الفرق بين الخصم التجاري والنقدي ومردودات المبيعات والمشتريات محاسبة",
  },
];
