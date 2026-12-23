/* ==========================================================================
   EMG Accounting Academy — Managerial Accounting Track, Units 04-05
   Pricing decisions and inventory planning & control (EOQ, reorder
   point, safety stock) linked to EMG Trading.
   ========================================================================== */

import type { LessonDefinition, ToneCopy } from "../types/lesson";

function tones(colleague: string, calm_lecturer: string, direct_pro: string): ToneCopy {
  return { colleague, calm_lecturer, direct_pro };
}

export const LESSONS_MANAGERIAL_PLANNING: LessonDefinition[] = [
  /* --------------------------- 04 · Pricing --------------------------- */
  {
    id: "lesson_man_04_pricing",
    level: 2,
    order: 38,
    skillId: "skill_man_04_pricing",
    skillTitleAr: "قرارات التسعير: إضافة وهامش وتكلفة مستهدفة",
    skillTitleEn: "Pricing Decisions: Markup, Margin & Target Costing",
    titleAr: "قرارات التسعير: من التكلفة إلى سعر السوق رايح جاي",
    titleEn: "Pricing Decisions: Cost-Plus, Target Margin & Target Costing",
    estimatedMinutes: 12,
    prerequisites: ["lesson_man_03_decisions"],
    objectivesAr: [
      "تفرّق حسابيًا بين نسبة الإضافة على التكلفة وهامش الربح على السعر ولا تخلطهما في عرض أو تفاوض.",
      "تسعّر بالتكلفة الكاملة زائد إضافة، وبالمتغيرة زائد مساهمة مستهدفة، مع وعي حدود كل أساس.",
      "تشتق التكلفة المستهدفة من سعر سوق مستهدف ناقص ربح مطلوب، وتحكم على فجوة التكلفة وخطوات سدّها.",
    ],
    objectivesEn: [
      "Separate markup on cost from margin on price arithmetically in quotes and negotiations.",
      "Price by full cost-plus and by variable cost-plus target contribution, knowing each base's limits.",
      "Derive target cost from a market target price minus required profit and judge the cost gap.",
    ],
    intro: tones(
      "أخطر خلط في التسعير: تقول عايز «هامش 25%» فتحسبها إضافة 25% على التكلفة فتطلع بهامش فعلي 20% بس. النهارده هنفك الالتباس ده، وهنمشي في الاتجاهين: من التكلفة للسعر ومن سعر السوق للتكلفة المسموحة.",
      "يتناول هذا الدرس أسس التسعير بالتكلفة مع الإضافة على التكلفة وهامش الربح المستهدف والفرق الحسابي الحاسم بينهما، ومنطق التكلفة المستهدفة المشتقة من سعر السوق في بيئة تنافسية.",
      "Pricing trap #1: Markup 25% on cost is a 20% margin on price. Target costing walks backward from the market.",
    ),
    corePointsAr: [
      "الإضافة (Markup) مقامها التكلفة: (سعر − تكلفة) ÷ تكلفة؛ والهامش (Margin) مقامه السعر: (سعر − تكلفة) ÷ سعر. تحويلهما: هامش = إضافة ÷ (1 + إضافة)، وإضافة = هامش ÷ (1 − هامش).",
      "التسعير بالتكلفة الكاملة بيغطي ثابت ومتغير وبيصلح لعقود طويلة مستقرة، وبالتكلفة المتغيرة زائد مساهمة بيصلح لقرارات قصيرة وطاقة عاطلة — وبشرط ألا يتحول لسعر دائم يأكل الثابتة.",
      "التكلفة المستهدفة = سعر بيع مستهدف يفرضه السوق − ربح مستهدف مطلوب؛ ولو تكلفتك الحالية أعلى فالفجوة تُسد بهندسة قيمة وإعادة تصميم ومفاوضة توريد لا برفع سعر وهمي السوق هيرفضه.",
      "أي سعر لازم يعدي اختبارين: رياضي (بيحقق الهامش/الإضافة المقصودة فعلًا) وسوقي (عميل ومقارن ومنافس)، وغياب أي اختبار بيخلي الرقم أمنية.",
    ],
    corePointsEn: [
      "Markup divides by cost; margin divides by price. Convert: Margin = Markup ÷ (1 + Markup); Markup = Margin ÷ (1 − Margin).",
      "Full cost-plus suits stable long-term pricing; variable cost-plus serves short-term idle-capacity decisions but must not become a permanent fixed-cost leak.",
      "Target cost = market target price − required profit; close any gap by value engineering and sourcing, not by wishful price hikes.",
      "Every price must pass a math test (does it really hit the intended margin?) and a market test (customer and competitors).",
    ],
    deskBridge: {
      studiedAr: "الإضافة والهامش والتسعير بالتكلفة والتكلفة المستهدفة من سعر السوق.",
      inOfficeAr: "أي عرض سعر بيتبعت لعميل لازم يتراجع بسؤالين: النسبة دي إضافة ولا هامش؟ والسوق هيقبل الرقم ده ولا لأ؟",
      documentHintAr: "بطاقة تكلفة محدثة للمنتج + أسعار منافسين موثقة + هدف هامش معتمد من الإدارة.",
      mistakeToAvoidAr: "وعد العميل أو الإدارة بهامش 25% بعد حساب إضافة 25% على التكلفة فتسلّم 20% فعليًا.",
    },
    explainAnotherWay: {
      analogy: tones(
        "الإضافة بتبص من تحت لفوق (من التكلفة طالع للسعر)، والهامش بيبص من فوق لتحت (من السعر نازل للتكلفة) — نفس السلم بس اتجاه النظر بيغيّر النسبة.",
        "يختلف المقام المرجعي بين النسبتين فيتغير الرقم رغم ثبات الربح النقدي نفسه بين السعر والتكلفة.",
        "Same ladder, different viewing direction: markup looks up from cost, margin looks down from price.",
      ),
      simplerExample: tones(
        "تكلفة 80 + إضافة 25% = سعر 100، والربح 20 على سعر 100 يعني هامش 20% بس. عايز هامش 25% فعلًا؟ سعرك 80 ÷ 0.75 = 106.67.",
        "تُشتق الأسعار المستهدفة هامشيًا بقسمة التكلفة على (1 − نسبة الهامش المطلوبة).",
        "Cost 80 +25% = 100 price but only 20% margin. For 25% margin: 80 ÷ 0.75 = 106.67.",
      ),
      stepByStep: {
        colleague: ["حدد أساس التكلفة المناسب لقرارك ومداه.", "قرر النسبة: إضافة على تكلفة ولا هامش على سعر.", "احسب السعر واختبره عكسيًا بالنسبة التانية.", "قارن بسعر السوق واشتغل على فجوة التكلفة المستهدفة."],
        calm_lecturer: ["اختر قاعدة التكلفة الملائمة لأفق التسعير.", "عرّف النسبة المستهدفة ومقامها صراحة في العرض.", "تحقق حسابيًا من تحقق النسبة المقصودة بالسعر الناتج.", "وازن السعر المحسوب مع سعر السوق والتكلفة المستهدفة."],
        direct_pro: ["1. Pick cost base by horizon.", "2. Name the percent AND its denominator.", "3. Reverse-check the quote.", "4. Market-test vs target cost gap."],
      },
      impactTable: [
        { label: "عرض «هامش 25%» بإضافة 25%", effect: "down", note: "هامش فعلي 20% وخسارة 5 نقاط صامتة" },
        { label: "تسعير متغيرة دائم بلا تغطية ثابت", effect: "down", note: "مساهمات موجبة وشركة خسرانة آخر السنة" },
        { label: "فجوة تكلفة مستهدفة اتقفلت بتصميم", effect: "up", note: "سعر سوق محفوظ وربح محقق" },
      ],
    },
    workedExample: {
      titleAr: "تسعير منتج EMG بالاتجاهين",
      scenarioLines: [
        "تكلفة كاملة لمنتج: 80.00 جنيه (متغيرة 60.00 وثابتة محملة 20.00).",
        "الإدارة عايزة هامش ربح مستهدف 25% على سعر البيع، والمنافس بيبيع منتج مكافئ بـ 110.00.",
        "المطلوب: سعر الإضافة 25%، وسعر الهامش 25%، وحكم السوق والتكلفة المستهدفة.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "سعر الإضافة 25% وحقيقته", detailAr: "السعر = 80.00 × 1.25 = 100.00؛ الربح 20.00 على سعر 100.00 = هامش فعلي 20% فقط — مش الـ 25% المطلوبة.", visualTag: "Markup 25% → Margin 20%" },
        { stepNumber: 2, titleAr: "سعر الهامش المستهدف 25%", detailAr: "السعر = 80.00 ÷ (1 − 0.25) = 106.67؛ ربحه 26.67 على 106.67 = 25% هامش محقق فعلًا، وأقل من سعر المنافس 110.00 فيبقى تنافسيًا.", visualTag: "Price 106.67" },
        { stepNumber: 3, titleAr: "التكلفة المستهدفة من السوق", detailAr: "لو السوق فرض 100.00 كحد تنافسي والربح المطلوب 25.00 للوحدة: التكلفة المستهدفة = 75.00، وتكلفتنا 80.00: فجوة 5.00 تُسد بإعادة تفاوض خامات/تبسيط خطوة لا برفع السعر فوق السوق.", visualTag: "Gap 5.00" },
      ],
      verificationAr: "تحقق: كل سعر اتراجع عكسيًا لنسبته الحقيقية، والسعر النهائي 106.67 بيحقق الهامش ولسه تحت المنافس، والفجوة البديلة اتقاست برقم واضح 5.00.",
    },
    fadedExample: {
      promptAr: "بائع عرض على عميل «هامش 30%» وحسب سعر تكلفة 70.00 بإضافة 30% فطلع 91.00. ما الهامش الفعلي والسعر الصحيح لو التزم بوعده؟",
      givenSummaryLines: ["التكلفة: 70.00 والربح بالسعر المعروض: 21.00.", "الوعد كان هامشًا على السعر لا إضافة على التكلفة."],
      missingLabelAr: "اختر التصحيح الصحيح:",
      options: [
        { id: "A", labelAr: "الهامش الفعلي 23.08% والسعر الصحيح للوعد 100.00", isCorrect: true },
        { id: "B", labelAr: "الهامش الفعلي 30% والعرض سليم", isCorrect: false, customNoteAr: "21 ÷ 91 = 23.08% مش 30؛ الخلط بين المقامين هو الغلطة نفسها." },
        { id: "C", labelAr: "السعر الصحيح 91.00 لكن نسميه إضافة ونعدّل الوعد شفهيًا", isCorrect: false, customNoteAr: "تغيير اسم النسبة بعد العرض بيخفي فرق 7 نقاط عن العميل والإدارة معًا." },
      ],
      solutionExplain: tones(
        "الوعد هامش على السعر: 70 ÷ (1 − 0.30) = 100 بالظبط، وأي أقل من كده بيكسر الوعد رقميًا.",
        "يُشتق سعر هامش مستهدف بقسمة التكلفة على (1 − نسبة الهامش) لا بضربها في (1 + النسبة).",
        "True 30% margin price = 70 ÷ 0.70 = 100.00.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_man04_convert_rates",
        titleAr: "تحويل إضافة لهامش",
        scenarioAr: "منتج اتسعّر بإضافة 50% على تكلفته. ما هامش ربحه الفعلي على سعر بيعه؟",
        hintAr: "الهامش = الإضافة ÷ (1 + الإضافة) لما تتحرك من مقام التكلفة لمقام السعر.",
        options: [
          { id: "A", labelAr: "33.33%", isCorrect: true },
          { id: "B", labelAr: "50% لأنها نفس النسبة باسم تاني", isCorrect: false, customNoteAr: "النسبة الواحدة بمقامين مختلفين بتدي رقمين مختلفين: 50% إضافة = 33.33% هامش." },
          { id: "C", labelAr: "25% لأنها النص", isCorrect: false, customNoteAr: "مفيش قاعدة تنصيف؛ التحويل بمعادلة المقام لا بالتخمين." },
          { id: "D", labelAr: "66.67%", isCorrect: false, customNoteAr: "دي كانت هتبقى إضافة مكافئة لهامش 40%، مش هامش إضافة 50%." },
        ],
        verificationLines: ["هامش = 0.50 ÷ 1.50 = 33.33%."],
        praise: tones("حوّلت المقام صح من غير ما تقع في فخ الاسم.", "تحويل دقيق بين الإضافة والهامش.", "Correct: 50% markup = 33.33% margin."),
      },
      {
        contextId: "ctx_man04_target_cost",
        titleAr: "فجوة التكلفة المستهدفة",
        scenarioAr: "سعر سوق مستهدف 250.00 وربح مطلوب 50.00 للوحدة، وتكلفتك الحالية 215.00. قرارك السليم؟",
        hintAr: "التكلفة المستهدفة = سعر السوق − الربح المطلوب، وبعدين قارنها بالحالية.",
        options: [
          { id: "A", labelAr: "التكلفة المستهدفة 200.00 وعندنا فجوة 15.00 تُسد بهندسة قيمة وتوريد قبل الإطلاق", isCorrect: true },
          { id: "B", labelAr: "نرفع السعر لـ 265.00 ونحافظ على تكلفتنا", isCorrect: false, customNoteAr: "السوق فرض 250 أصلًا؛ رفع أحادي بيخرجك من المنافسة بدل معالجة الفجوة." },
          { id: "C", labelAr: "نقبل ربح 35.00 ونسميه المستهدف", isCorrect: false, customNoteAr: "تخفيض الهدف بصمت بيخفي فشل تكلفة لازم يتعالج أو يوقف المشروع واعيًا." },
          { id: "D", labelAr: "نطلق بالتكلفة الحالية وهنعوّض بالحجم", isCorrect: false, customNoteAr: "حجم أعلى بنفس فجوة الوحدة بيكبّر خسارة الفرصة مش بيعالجها." },
        ],
        verificationLines: ["مستهدفة = 250.00 − 50.00 = 200.00؛ الفجوة = 215.00 − 200.00 = 15.00."],
        praise: tones("اشتغلت من السوق لتحت وسعّرت الفجوة برقم.", "اشتقاق سليم للتكلفة المستهدفة وفجوتها.", "Correct: Target cost 200, gap 15 to engineer out."),
      },
    ],
    summary: tones(
      "قبل ما تبعت أي سعر اسأل: النسبة دي مقامها إيه؟ والسوق هيقبل الرقم ولا التكلفة لازم تنزل له؟",
      "تُبنى قرارات التسعير على فصل حسابي صارم بين الإضافة على التكلفة والهامش على السعر، وعلى اشتقاق التكلفة المستهدفة من سعر السوق والربح المطلوب.",
      "Markup ÷ cost, margin ÷ price. Market price − target profit = allowable cost.",
    ),
    relatedCoaCodes: ["4010", "5010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "قرارات التسعير الإضافة على التكلفة هامش الربح التكلفة المستهدفة وسعر السوق",
  },

  /* --------------------------- 05 · Inventory --------------------------- */
  {
    id: "lesson_man_05_inventory",
    level: 2,
    order: 39,
    skillId: "skill_man_05_inventory",
    skillTitleAr: "تخطيط ورقابة المخزون: EOQ ونقطة إعادة الطلب",
    skillTitleEn: "Inventory Planning: EOQ, Reorder Point & Safety Stock",
    titleAr: "تخطيط ورقابة المخزون السلعي: الحجم الاقتصادي ونقطة إعادة الطلب",
    titleEn: "Inventory Planning & Control: EOQ, Reorder Point & Safety Stock",
    estimatedMinutes: 13,
    prerequisites: ["lesson_man_04_pricing"],
    objectivesAr: [
      "توازن تكاليف الطلبية والاحتفاظ والنفاد كمنظومة واحدة مرتبطة بعمليات EMG Trading.",
      "تحسب الحجم الاقتصادي للطلبية EOQ وتكلفة التوريد الكلية عند أي حجم طلب.",
      "تحدد نقطة إعادة الطلب ومخزون الأمان ورصيد الهدف التشغيلي بزمن توريد واستهلاك موثقين.",
    ],
    objectivesEn: [
      "Balance ordering, holding, and stockout costs as one system tied to EMG Trading operations.",
      "Compute EOQ and total relevant inventory cost at any order size.",
      "Set reorder point, safety stock, and target operating level from documented lead time and usage.",
    ],
    intro: tones(
      "المخزون فلوس نايمة على الرف: قلّتها توقف البيع والشغل، وزيادتها بتاكل الكاش وبتخزن. النهارده هنحسب حجم الطلبية اللي يوازن تكلفة الطلب والاحتفاظ، ونعرف نطلب إمتى قبل ما نفضى.",
      "يتناول هذا الدرس تخطيط ورقابة المخزون السلعي من زاوية القرار: مكونات تكاليف الطلب والاحتفاظ والنفاد، ونموذج الحجم الاقتصادي للطلبية وافتراضاته، ونقطة إعادة الطلب ومخزون الأمان في بيئة طلب وزمن توريد متغيرين.",
      "Inventory is cash sleeping on shelves. EOQ balances ordering vs holding; reorder point buys before empty, not after.",
    ),
    corePointsAr: [
      "ثالوث تكاليف المخزون: تكلفة إصدار ومتابعة الطلبية (ثابتة تقريبًا للطلبية الواحدة)، وتكلفة احتفاظ بالوحدة/سنة (تمويل ومساحة وتأمين وتقادم)، وتكلفة نفاد (ربح ضائع وعميل مفقود وغرامات) وهي الأصعب قياسًا والأخطر تجاهلًا.",
      "الحجم الاقتصادي EOQ = الجذر التربيعي لـ (2 × طلب سنوي × تكلفة الطلبية ÷ تكلفة احتفاظ الوحدة سنويًا)، وعنده تتساوى تكلفة الطلب السنوية وتكلفة الاحتفاظ السنوية تقريبًا في الحد الأدنى.",
      "نموذج EOQ الأساسي بيفترض طلبًا ثابتًا وزمن توريد معروفًا ولا خصومات كمية ولا نفاد مخطط؛ وأي خصم كمية أو موسمية بيحتاج مقارنة تكلفة كلية عند نقاط سعر مختلفة مش تطبيق أعمى للمعادلة.",
      "نقطة إعادة الطلب = استهلاك يومي × زمن توريد بالأيام + مخزون أمان؛ ومخزون الأمان بيتبني على تقلب الطلب وزمن التوريد ومستوى خدمة مستهدف، والهدف التشغيلي الأقصى = نقطة الطلب + كمية الطلبية تقريبًا.",
    ],
    corePointsEn: [
      "Inventory cost trio: per-order ordering cost, per-unit-per-year holding cost (capital, space, insurance, obsolescence), and stockout cost (lost margin and customers) — hardest to measure, costliest to ignore.",
      "EOQ = √(2DS/H); at EOQ annual ordering cost ≈ annual holding cost at the minimum total.",
      "Base EOQ assumes steady demand, known lead time, no quantity discounts, no planned shortages; discounts or seasonality need total-cost comparisons at price breaks.",
      "Reorder point = daily usage × lead-time days + safety stock; safety stock follows variability and target service level.",
    ],
    deskBridge: {
      studiedAr: "تكاليف المخزون الثلاث والحجم الاقتصادي ونقطة إعادة الطلب ومخزون الأمان.",
      inOfficeAr: "أمين المخزن بيطلب لما «يبدأ يقلق»، والمحاسب الإداري بيخليه يطلب عند رقم محسوب قبل القلق بزمن التوريد كامل.",
      documentHintAr: "سجل استهلاك فعلي 6-12 شهرًا + زمن توريد مورد موثق من أوامر سابقة + سياسة مستوى خدمة معتمدة.",
      mistakeToAvoidAr: "طلب كميات ضخمة لمجرد خصم وحدة شكلي من غير مقارنة تكلفة احتفاظ وتمويل وتقادم إضافية.",
    },
    explainAnotherWay: {
      analogy: tones(
        "EOQ زي حجم شحنة عربيتك للسوق: رحلات كتير صغيرة بتدفع بنزين طلبات كتير، ورحلة عملاقة واحدة بتملى المخزن وبتجمد فلوسك على الرف.",
        "يوازن نموذج EOQ بين تكلفة ثابتة لكل طلب تنخفض للوحدة بزيادة الحجم، وتكلفة احتفاظ متنامية مع متوسط المخزون.",
        "Many small trips burn ordering fuel; one giant trip freezes cash on shelves. EOQ is the balance point.",
      ),
      simplerExample: tones(
        "طلب سنوي 3,600 وحدة وطلبية بـ 150 واحتفاظ 6 للوحدة: EOQ = جذر (2×3,600×150÷6) = جذر 180,000 ≈ 424 وحدة للطلبية.",
        "يُشتق الحجم الأمثل بمساواة حساسية تكلفتي الطلب والاحتفاظ عند الحد الأدنى للتكلفة الكلية ذات الصلة.",
        "EOQ = √(2×3,600×150/6) ≈ 424 units per order.",
      ),
      stepByStep: {
        colleague: ["احسب الطلب السنوي الصافي من استهلاك موثق.", "جمّع تكلفة الطلبية الواحدة الحقيقية كاملة.", "قدّر احتفاظ الوحدة السنوي شامل التمويل والتقادم.", "طبّق EOQ وقارن تكلفة كلية عند خصومات كمية لو موجودة."],
        calm_lecturer: ["حدد الطلب السنوي ومعدل الاستهلاك اليومي.", "وثّق تكلفتي إصدار الطلبية والاحتفاظ السنوي.", "احسب EOQ وعدد الطلبيات ودورتها الزمنية.", "اشتقق نقطة إعادة الطلب ومخزون الأمان بمستوى خدمة معلن."],
        direct_pro: ["1. Annual demand D, order cost S, holding H.", "2. EOQ = √(2DS/H).", "3. Compare totals at discount breaks.", "4. ROP = daily use × lead days + safety stock."],
      },
      impactTable: [
        { label: "خصم كمية مغرٍ بلا مقارنة كلية", effect: "down", note: "احتفاظ وتمويل وتقادم بياكلوا الخصم" },
        { label: "طلب عند نقطة إعادة محسوبة", effect: "up", note: "توريد بيكمل قبل النفاد بزمن أمان" },
        { label: "مخزون أمان بلا أساس تقلب", effect: "down", note: "إما كاش محبوس أو خدمة وهمية" },
      ],
    },
    workedExample: {
      titleAr: "سياسة مخزون صنف سريع في EMG Trading",
      scenarioLines: [
        "صنف أجهزة: طلب سنوي متوقع 7,200 وحدة، وتكلفة إصدار ومتابعة الطلبية 200.00 جنيه.",
        "تكلفة احتفاظ الوحدة سنويًا 8.00 جنيه (تمويل وتخزين وتأمين وتقادم)، وسعر الوحدة 150.00.",
        "استهلاك يومي متوسط 24 وحدة (على 300 يوم تشغيل)، وزمن التوريد 5 أيام، ومخزون الأمان المعتمد 80 وحدة.",
      ],
      steps: [
        { stepNumber: 1, titleAr: "الحجم الاقتصادي وعدد الطلبيات", detailAr: "EOQ = جذر (2 × 7,200 × 200 ÷ 8) = جذر 360,000 = 600 وحدة للطلبية؛ وعدد الطلبيات سنويًا = 7,200 ÷ 600 = 12 طلبية (شهريًا تقريبًا).", visualTag: "EOQ 600" },
        { stepNumber: 2, titleAr: "التكلفة الكلية عند EOQ", detailAr: "تكلفة طلب سنوية = 12 × 200 = 2,400.00؛ واحتفاظ = متوسط مخزون 300 × 8 = 2,400.00؛ الإجمالي الأدنى ≈ 4,800.00 (تساوي الشقين علامة الأمثلية).", visualTag: "TC 4,800" },
        { stepNumber: 3, titleAr: "نقطة إعادة الطلب والهدف", detailAr: "نقطة الطلب = 24 × 5 + 80 = 200 وحدة: عندها نطلب 600 جديدة، والحد التشغيلي التقريبي بعد الوصول = 200 + 600 = 800 وحدة كسقف متابعة لا كهدف تخزين دائم.", visualTag: "ROP 200" },
      ],
      verificationAr: "تحقق: عند EOQ اتساوت تكلفة الطلب والاحتفاظ (2,400 = 2,400)، ونقطة الطلب بتغطي استهلاك زمن التوريد 120 وحدة زائد أمان 80 قبل أي نفاد مخطط.",
    },
    fadedExample: {
      promptAr: "مورد عرض خصم 3% على سعر الوحدة لو طلبت 2,000 وحدة مرة واحدة بدل EOQ المحسوب 500. القرار التحليلي الصحيح؟",
      givenSummaryLines: ["الخصم بيقلل سعر الشراء السنوي إجمالًا.", "الحجم الأكبر هيرفع متوسط المخزون وتكلفة احتفاظه وتمويله."],
      missingLabelAr: "اختر منهج القرار الصحيح:",
      options: [
        { id: "A", labelAr: "مقارنة التكلفة الكلية (شراء + طلب + احتفاظ) عند 500 وعند 2,000 واختيار الأقل كليًا", isCorrect: true },
        { id: "B", labelAr: "قبول الخصم فورًا لأن أي خصم سعر مكسب أكيد", isCorrect: false, customNoteAr: "خصم 3% ممكن يضيع في احتفاظ وتمويل وتقادم كمية أربع أضعاف الحجم الاقتصادي." },
        { id: "C", labelAr: "رفض أي انحراف عن EOQ مهما كان الخصم", isCorrect: false, customNoteAr: "EOQ الأساسي من غير خصومات؛ مع كسر سعر لازم مقارنة كلية ممكن تبرر حجمًا أكبر فعلًا." },
      ],
      solutionExplain: tones(
        "الخصم بيتوزن ضد تكلفة حمله: قارن الإجمالي الكلي عند الحجمين وقرر بالأرقام لا بالإغراء.",
        "تُقيَّم عروض خصومات الكمية بمقارنة التكلفة الكلية ذات الصلة عند كل نقطة سعر لا بمعادلة EOQ وحدها.",
        "Discounts need total-cost comparison at each price break.",
      ),
    },
    soloTasks: [
      {
        contextId: "ctx_man05_eoq_compute",
        titleAr: "حساب EOQ",
        scenarioAr: "طلب سنوي 5,000 وحدة، تكلفة الطلبية 125.00، واحتفاظ الوحدة سنويًا 10.00. ما الحجم الاقتصادي وعدد الطلبيات؟",
        hintAr: "EOQ = جذر (2 × طلب سنوي × تكلفة طلبية ÷ احتفاظ)، والطلبيات = الطلب ÷ الحجم.",
        options: [
          { id: "A", labelAr: "EOQ ≈ 354 وحدة وحوالي 14 طلبية سنويًا", isCorrect: true },
          { id: "B", labelAr: "EOQ = 1,250 وحدة و4 طلبيات", isCorrect: false, customNoteAr: "نسيت الجذر التربيعي: 2×5,000×125÷10 = 125,000 وجذرها ≈ 354 مش 125,000 نفسه." },
          { id: "C", labelAr: "EOQ = 100 وحدة و50 طلبية", isCorrect: false, customNoteAr: "ده تقسيم اعتباطي مش من المعادلة؛ راجع تجميع الثوابت تحت الجذر." },
          { id: "D", labelAr: "EOQ = 5,000 وحدة طلبية واحدة", isCorrect: false, customNoteAr: "طلبية السنة كلها بتتجاهل تكلفة الاحتفاظ والتمويل تمامًا." },
        ],
        verificationLines: ["EOQ = √(2×5,000×125÷10) = √125,000 ≈ 354.", "الطلبيات = 5,000 ÷ 354 ≈ 14.1."],
        praise: tones("طلّعت EOQ وعدد طلبياته من معادلة واحدة.", "حساب حجم اقتصادي سليم بعناصره الثلاثة.", "Correct: EOQ ≈ 354, about 14 orders a year."),
      },
      {
        contextId: "ctx_man05_reorder_safety",
        titleAr: "نقطة إعادة الطلب والأمان",
        scenarioAr: "استهلاك يومي 30 وحدة، زمن توريد 6 أيام، ومخزون أمان معتمد 90 وحدة. إمتى تطلب من جديد؟",
        hintAr: "نقطة الطلب لازم تغطي استهلاك أيام التوريد كلها وفوقها الأمان.",
        options: [
          { id: "A", labelAr: "عند رصيد 270 وحدة (180 توريد + 90 أمان)", isCorrect: true },
          { id: "B", labelAr: "عند رصيد 90 وحدة بس (الأمان وحده)", isCorrect: false, customNoteAr: "هتستهلك الأمان كله في أيام التوريد وتوصل للنفاد قبل وصول الطلبية غالبًا." },
          { id: "C", labelAr: "عند رصيد صفر لتقليل المخزون لأقصى حد", isCorrect: false, customNoteAr: "الصفر يعني توقف بيع وتشغيل طول زمن التوريد: نفاد مخطط بلا مبرر." },
          { id: "D", labelAr: "عند رصيد 180 وحدة من غير أمان لأن التوريد ثابت", isCorrect: false, customNoteAr: "ثبات مفترض مش موثّق؛ الأمان المعتمد جزء من السياسة ضد تقلب الطلب والتوريد." },
        ],
        verificationLines: ["ROP = 30 × 6 + 90 = 270 وحدة."],
        praise: tones("طلبت قبل النفاد بزمن التوريد والأمان كاملين.", "نقطة إعادة طلب مبنية على استهلاك وزمن وأمان موثقين.", "Correct: Reorder at 270 units."),
      },
    ],
    summary: tones(
      "اطلب بالحجم اللي بيوازن الطلب والاحتفاظ، واطلب تاني عند رقم بيغطي زمن التوريد وأمانه قبل الصفر بكتير.",
      "تُدار سياسة المخزون بموازنة تكاليف الطلب والاحتفاظ والنفاد عبر الحجم الاقتصادي ونقطة إعادة الطلب ومخزون أمان مبني على التقلب ومستوى الخدمة.",
      "EOQ balances the order. Reorder point protects the lead time. Safety stock prices variability.",
    ),
    relatedCoaCodes: ["1040", "2010"],
    relatedGlossaryIds: [],
    autoSearchQuery: "الحجم الاقتصادي للطلبية EOQ نقطة إعادة الطلب مخزون الأمان تكاليف المخزون",
  },
];
