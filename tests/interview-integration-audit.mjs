import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import ts from "typescript";
import { createServer } from "vite";

const sha = value => createHash("sha256").update(value).digest("hex");
const preservation = JSON.parse(fs.readFileSync("tests/interview-integration-preservation.json", "utf8"));
for (const [file, expected] of Object.entries(preservation.protectedFiles)) {
  assert.ok(fs.existsSync(file), `Original file deleted: ${file}`);
  assert.equal(sha(fs.readFileSync(file)), expected, `Out-of-scope original changed: ${file}`);
}
const generatorText = fs.readFileSync("src/data/interview/sessionGenerator.ts", "utf8");
const generatorAst = ts.createSourceFile("sessionGenerator.ts", generatorText, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
const fragments = {};
for (const node of generatorAst.statements) {
  if ((ts.isFunctionDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) && node.name) fragments[node.name.text] = sha(node.getText(generatorAst));
  if (ts.isVariableStatement(node)) for (const declaration of node.declarationList.declarations) if (ts.isIdentifier(declaration.name)) fragments[declaration.name.text] = sha(node.getText(generatorAst));
}
for (const [name, expected] of Object.entries(preservation.generatorFragments)) assert.equal(fragments[name], expected, `Protected intro, name, mapping or original selection changed: ${name}`);
const validatorText = fs.readFileSync("src/data/interview/validateInterviewBank.ts", "utf8");
let cursor = 0;
for (const line of preservation.validatorOriginalLines) {
  const next = validatorText.indexOf(line, cursor);
  assert.ok(next >= cursor, `Original validator check removed: ${line}`);
  cursor = next + line.length;
}

const canonicalKeys = ["emg_academy_v1", "emg_interview_checked_v1", "emg_workplace_checklists_v1", "emg_career_checklist_v1", "emg_question_variants_v1", "emg_skipped_unlocks_v1", "emg_mistakes_log_v1", "emg_daily_v1"];
const storage = new Map(canonicalKeys.map(key => [key, `unchanged:${key}`]));
const beforeStorage = [...storage.entries()];
globalThis.window = { localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key) } };
const server = await createServer({ logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: { port: 24685 } }, appType: "custom" });

function randomGenerator(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const reportEscape = text => String(text ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

try {
  const integration = await server.ssrLoadModule("/src/data/interview/supplementalBank.ts");
  const { INTERVIEW_INTEGRATION: audit, SUPPLEMENTAL_INTERVIEW_QUESTIONS: imported } = integration;
  const generator = await server.ssrLoadModule("/src/data/interview/sessionGenerator.ts");
  const { validateInterviewBank } = await server.ssrLoadModule("/src/data/interview/validateInterviewBank.ts");
  const { INTERVIEW_BANK } = await server.ssrLoadModule("/src/data/interviewBank.ts");
  const { INTERVIEW_SECTORS, SECTOR_QUESTIONS } = await server.ssrLoadModule("/src/data/interview/sectors.ts");
  const { INTERVIEW_ROLES } = await server.ssrLoadModule("/src/data/interview/roles.ts");
  const { ROLE_QUESTIONS } = await server.ssrLoadModule("/src/data/interview/roleQuestions.ts");
  const { SECTOR_QUESTIONS: SOURCE_SECTORS } = await server.ssrLoadModule("/src/data/interview/sectorQuestions.ts");
  const { BEHAVIORAL_QUESTIONS, CANDIDATE_QUESTIONS } = await server.ssrLoadModule("/src/data/interview/behavioralQuestions.ts");
  const { evaluateAnswerSmart } = await server.ssrLoadModule("/src/data/interview/evaluators.ts");
  const { EVAL_CONFIG } = await server.ssrLoadModule("/src/data/interview/evalConfig.ts");
  const { normalizeArabic } = await server.ssrLoadModule("/src/data/interview/textNormalizer.ts");
  const { ALL_AVAILABLE_LESSONS } = await server.ssrLoadModule("/src/data/curriculumIndex.ts");
  const { EXAM_BANK } = await server.ssrLoadModule("/src/data/exam-bank.ts");
  const { INTERVIEW_QUESTIONS } = await server.ssrLoadModule("/src/data/postGradTracks.ts");
  assert.equal(INTERVIEW_BANK.length, 40);
  assert.equal(SECTOR_QUESTIONS.length, 29);
  assert.equal(INTERVIEW_ROLES.length, 30);
  assert.equal(INTERVIEW_SECTORS.length, 14);
  assert.equal(ALL_AVAILABLE_LESSONS.length, 52);
  assert.ok(ALL_AVAILABLE_LESSONS.every(lesson => lesson.soloTasks.length === 6));
  assert.equal(EXAM_BANK.length, 357);
  assert.equal(INTERVIEW_QUESTIONS.length, 18);
  assert.deepEqual(validateInterviewBank(), []);
  const input = { "sectorQuestions.ts": SOURCE_SECTORS, "roleQuestions.ts": ROLE_QUESTIONS, "behavioralQuestions.ts": [...BEHAVIORAL_QUESTIONS, ...CANDIDATE_QUESTIONS] };
  const inputSnapshot = JSON.stringify(input);
  const originalSnapshot = JSON.stringify({ INTERVIEW_BANK, SECTOR_QUESTIONS });
  const combined = [...INTERVIEW_BANK, ...SECTOR_QUESTIONS, ...imported.map(item => item.question)];
  const combinedIds = new Set(combined.map(question => question.id));
  assert.equal(combined.length, 115);
  assert.equal(combinedIds.size, combined.length, "Duplicate ID in effective bank");
  assert.equal(imported.length, 46);
  const importedById = new Map(imported.map(item => [item.question.id, item]));
  const summaries = [];
  for (const [sourceFile, questions] of Object.entries(input)) {
    const linked = imported.filter(item => item.sourceFile === sourceFile);
    const excluded = audit.excluded.filter(item => item.sourceFile === sourceFile);
    const reasons = { duplicate: 0, missing_fields: 0, unknown_scope: 0, evaluation_mismatch: 0, accounting_review: 0 };
    excluded.forEach(item => reasons[item.reason]++);
    assert.equal(linked.length + excluded.length, questions.length);
    assert.equal(new Set([...linked.map(item => item.sourceId), ...excluded.map(item => item.id)]).size, questions.length);
    summaries.push({ file: sourceFile, total: questions.length, linked: linked.length, ...reasons });
    for (const item of linked) {
      const original = questions.find(question => question.id === item.sourceId);
      assert.ok(original);
      assert.equal(item.question.id, original.id);
      assert.equal(item.question.questionAr, original.questionAr);
      assert.equal(item.question.modelAr, original.modelAnswer);
      assert.equal(item.question.mistakeAr, original.commonMistake);
      assert.equal(item.question.tipAr, original.tip);
      assert.ok(item.question.concepts.length > 0);
      const model = evaluateAnswerSmart({ ...item.question, answer: item.question.modelAr });
      assert.equal(model.score, item.modelScore);
      assert.ok(model.score >= EVAL_CONFIG.bands.developing);
      const gibberish = evaluateAnswerSmart({ ...item.question, answer: "س س س" });
      assert.ok(gibberish.score <= EVAL_CONFIG.gibberishCap);
      assert.ok(model.score > gibberish.score);
    }
    for (const item of excluded) {
      assert.ok(!importedById.has(item.id), `Rejected question linked: ${item.id}`);
      assert.ok(item.detail.trim());
      if (item.reason === "duplicate") assert.ok(combinedIds.has(item.duplicateOf), `Duplicate has no retained canonical question: ${item.id}`);
    }
  }
  assert.deepEqual(summaries.map(row => row.linked), [19, 23, 4]);
  assert.equal(audit.excluded.filter(item => item.reason === "missing_fields").length, 6);
  assert.equal(integration.canonicalInterviewRoleId("petty_cash_2"), "petty_cash");
  assert.equal(integration.canonicalInterviewRoleId("site_accountant_3"), "site_project_acc");
  assert.equal(integration.canonicalInterviewRoleId("ecommerce_accountant_3"), "ecommerce_acc");
  assert.equal(integration.canonicalInterviewRoleId("senior_r2r_1"), undefined);
  assert.equal(integration.canonicalInterviewSectorId("fnb"), "restaurant");
  const aging = importedById.get("ar_accountant_1");
  assert.equal(aging.question.concepts.length, 2, "Arabic/English aliases were counted twice");
  assert.equal(importedById.get("manufacturing_1").question.concepts.length, 3);
  assert.equal(generator.extractFirstName("  عبد   الرحمن محمود  "), "عبد الرحمن");
  assert.equal(generator.extractFirstName("إسلام محمود"), "إسلام");

  const witnessed = new Map();
  const random = randomGenerator(20261227);
  let profilesChecked = 0;
  const baseProfile = { name: "عبد الرحمن محمود", firstName: "عبد الرحمن", age: "25", city: "القاهرة", experience: "fresh", roleId: "junior_general", sectorId: "general", roundType: "full", jobAd: "" };
  for (const role of INTERVIEW_ROLES) for (const sector of INTERVIEW_SECTORS) for (const experience of ["student", "fresh", "mid", "senior"]) for (const roundType of ["full", "technical", "hr"]) {
    const profile = { ...baseProfile, roleId: role.id, sectorId: sector.id, experience, roundType, jobAd: profilesChecked % 3 === 0 ? "مطابقة مستندات تحصيل أعمار ديون إقفال" : "" };
    const before = JSON.stringify(profile);
    const original = generator.buildOriginalSession(profile);
    const session = generator.buildSession(profile, random);
    assert.deepEqual(session.slice(0, original.length), original, "An original selection was displaced");
    assert.equal(session[0].id, "intro-self");
    assert.equal(session[0].strategy, "intro_rubric");
    assert.ok(session[0].questionAr.includes("عبد الرحمن") && session[0].questionAr.includes("القاهرة"));
    assert.equal(new Set(session.map(question => question.id)).size, session.length);
    for (const question of session.slice(original.length)) {
      const origin = importedById.get(question.id);
      assert.ok(origin, "Unexpected appended question");
      if (origin.roleId) assert.equal(origin.roleId, role.id, "Question leaked into another role");
      if (origin.sectorId) assert.equal(origin.sectorId, sector.id, "Question leaked into another sector");
      if (roundType === "technical") assert.notEqual(origin.sourceFile, "behavioralQuestions.ts");
      if (roundType === "hr") assert.equal(origin.sectorId, undefined);
      if (!witnessed.has(question.id)) witnessed.set(question.id, { roleId: role.id, sectorId: sector.id, experience, roundType });
    }
    assert.equal(generator.buildSmartQuestions(profile).length, 3);
    assert.equal(JSON.stringify(profile), before);
    profilesChecked++;
  }
  assert.equal(profilesChecked, 5040);
  assert.equal(witnessed.size, imported.length, `An exported question is not actually generated: ${imported.filter(item => !witnessed.has(item.question.id)).map(item => item.question.id)}`);
  const junior = generator.buildSession({ ...baseProfile, sectorId: "restaurant" }, randomGenerator(11));
  const ar = generator.buildSession({ ...baseProfile, roleId: "ar_accountant", sectorId: "restaurant" }, randomGenerator(11));
  assert.notDeepEqual(junior.map(question => question.id), ar.map(question => question.id));
  const manufacturing = generator.buildSession({ ...baseProfile, sectorId: "manufacturing" }, randomGenerator(11));
  assert.notDeepEqual(junior.filter(question => question.category === "sector").map(question => question.id), manufacturing.filter(question => question.category === "sector").map(question => question.id));
  const alternateRounds = new Set(Array.from({ length: 30 }, (_, seed) => generator.buildSession({ ...baseProfile, roleId: "financial_analyst", sectorId: "manufacturing" }, randomGenerator(seed + 1)).map(question => question.id).join("|")));
  assert.ok(alternateRounds.size > 1);
  assert.equal(JSON.stringify(input), inputSnapshot, "An original source question was mutated");
  assert.equal(JSON.stringify({ INTERVIEW_BANK, SECTOR_QUESTIONS }), originalSnapshot, "An active original bank was mutated");
  assert.deepEqual([...storage.entries()], beforeStorage, "Generator touched localStorage");

  const reasonLabels = { duplicate: "تكرار", missing_fields: "حقول تقييم ناقصة", unknown_scope: "معرّف وظيفة/قطاع غير متاح", evaluation_mismatch: "حقول لا تتوافق كفاية مع التقييم القائم", accounting_review: "يتطلب مراجعة/تحديد افتراض محاسبي" };
  const report = [
    "# تقرير الدمج الإضافي لأسئلة محاكي الإنترفيو", "",
    "## النتيجة", "",
    `- البنك الأساسي قبل الدمج: ${INTERVIEW_BANK.length} سؤالًا عامًا/وظيفيًا + ${SECTOR_QUESTIONS.length} سؤال قطاع = 69.`,
    `- الإضافات المرتبطة فعليًا: ${imported.length}. الإجمالي الفعّال بعد الدمج: ${combined.length} سؤالًا.`,
    "- سؤال التعارف الديناميكي intro-self غير داخل هذا العد، وبقي أول سؤال كما هو مع الاسم والمدينة.",
    `- validateInterviewBank: صفر أخطاء، وصفر معرّفات مكررة في البنك الموحّد.`,
    `- فُحص ${profilesChecked} إعدادًا للوظيفة والقطاع والخبرة والجولة. ظهرت الإضافات ${witnessed.size}/${imported.length} بالفعل في جلسات مولّدة، وليست صادرات غير مستخدمة.`,
    `- ${Object.keys(preservation.protectedFiles).length} ملفًا أصليًا محميًا مطابقًا، و15 مقطعًا من التعارف والمناداة والاختيار والتوجيه القديم دون تغيير.`, "",
    "## مقارنة المخططات", "",
    "| المصدر | المخطط | التحويل |", "|---|---|---|",
    "| interviewBank.ts النشط | groups, type, level, keywords, structureAr, modelAr, mistakeAr | مساره القديم ومخططه كما هما؛ لم يعدّل أو يستبدل أي عنصر. |",
    "| sectors.ts النشط | sectorId, strategy, concepts/steps/expectedValue, modelAr, mistakeAr, tipAr | مساره القديم ومعاييره كما هي؛ لا إزاحة لأي سؤال مختار. |",
    "| الملفات الثلاثة المرشحة | requiredConcepts, bonusKeywords, commonMistake, modelAnswer, tip | إلى concepts، وكلمات ترتيب الإعلان، وmistakeAr، وmodelAr، وtipAr. النص والمعرّف الأصليان لا يتغيران. |", "",
    "المحول يستخدم concept_checklist للأسئلة الشارحة/الموقفية ذات المعايير المتاحة. لا يخترع expectedValue أو خطوات مرتبة أو حسابات قيد أو محاور STAR مفقودة. لا يعدّل evalConfig.ts أو evaluators.ts أو textNormalizer.ts أو synonymDictionary.ts.", "",
    "تجميع الترجمة العربية والإنجليزية للمفهوم الواحد في قائمة المصدر لا يجعلها شرطين مستقلين؛ مثل aging/أعمار الديون وDM/مواد مباشرة. هذا تكييف لحقول السؤال فقط، وليس إضافة مرادفات إلى المحرك العام. يحافظ المحول على المعاني المطلوبة ولا يحذف معيارًا بسبب عدم وروده بالنموذج.", "",
    `فحص توافق إضافي محافظ: لا يُربط نموذج يصنفه المحرك الحالي دون حد التطوير القائم ${EVAL_CONFIG.bands.developing}/100. لم تتغير الأوزان أو الحدود أو طريقة احتساب الدرجات. نقص التطابق اللفظي لا يُوصف هنا بأنه خطأ محاسبي.`, "",
    "## ربط المعرفات", "",
    "- حذف لاحقة رقم السؤال من roleId فقط عندما ينتج معرّف وظيفة موجود بالفعل؛ يبقى id السؤال نفسه دون تغيير.",
    "- site_accountant → site_project_acc؛ branch_pos → branch_pos_acc؛ ecommerce_accountant → ecommerce_acc؛ logistics_freight → logistics_acc.",
    "- fnb → restaurant. بقية معرفات القطاعات الموجودة تستخدم كما هي.",
    "- لم يُخمن معادل لوظيفة غير متاحة، ولم تتغير قائمة الوظائف الثلاثين أو القطاعات الأربعة عشر.", "",
    "## الدمج الإضافي", "",
    "الجلسة القديمة بكامل عناصرها وبنفس ترتيبها هي مقدمة الجلسة الجديدة. يضاف إليها حتى سؤالين مرتبطين بالوظيفة وسؤال قطاع وسؤال سلوكي، مع احترام نوع الجولة. الفني لا يأخذ أسئلة الملف السلوكي، وHR لا يضيف أسئلة قطاع جديدة. الإضافات تتنوع عشوائيًا عند تساوي ملاءمة إعلان الوظيفة، دون تبديل الاختيار القديم.", "",
    "## الأعداد", "",
    "| الملف | الإجمالي | مرتبط | تكرار | نقص حقول | معرّف غير متاح | عدم توافق التقييم | مراجعة محاسبية |", "|---|---:|---:|---:|---:|---:|---:|---:|",
    ...summaries.map(row => `| ${row.file} | ${row.total} | ${row.linked} | ${row.duplicate} | ${row.missing_fields} | ${row.unknown_scope} | ${row.evaluation_mismatch} | ${row.accounting_review} |`), "",
    "behavioralQuestions.ts يحتوي 8 أسئلة مُرشحة للتقييم و6 أسئلة يطرحها المرشح على الجهة. الستة الأخيرة ليست لها نموذج ومعايير تقييم، فبقيت غير مضافة ولم تمس أسئلة المتعلم الثلاثة القائمة التي يولدها buildSmartQuestions.", "",
    "التكرار يراجع السؤال وهدفه ونموذجه، لا مجرد اشتراكه في كلمات أو موضوع. التكرارات الموجودة أصلًا في البنك النشط لم تُحذف؛ منع الدمج يخص المرشحين الجدد فقط. أسباب المراجعة المحاسبية أدناه تعني أن النص يحتاج توضيحًا أو تصحيحًا في مهمة مستقلة؛ لم يُصحح هنا سرًا.", "",
    "## الأسئلة المرتبطة وشاهد ظهورها", "",
    "| الملف | id الأصلي | الوظيفة/القطاع | درجة النموذج بالمحرك القائم | إعداد ظهرت فيه الإضافة |", "|---|---|---|---:|---|",
    ...imported.map(item => { const witness = witnessed.get(item.sourceId); return `| ${item.sourceFile} | ${item.sourceId} | ${item.roleId ?? item.sectorId ?? "كل الوظائف / HR"} | ${item.modelScore} | ${witness.roleId} / ${witness.sectorId} / ${witness.roundType} |`; }), "",
    "## الأسئلة المستبعدة وأسبابها", "",
  ];
  for (const sourceFile of Object.keys(input)) {
    report.push(`### ${sourceFile}`, "", "| id | السؤال الأصلي | سبب عدم الربط | المرجع المحفوظ عند التكرار |", "|---|---|---|---|");
    for (const item of audit.excluded.filter(item => item.sourceFile === sourceFile)) report.push(`| ${item.id} | ${reportEscape(item.questionAr)} | ${reasonLabels[item.reason]}: ${reportEscape(item.detail)} | ${item.duplicateOf ?? ""} |`);
    report.push("");
  }
  report.push("## حماية بقية المشروع", "", "بقيت الملفات الأصلية الثلاثة وsectors.ts وinterviewBank.ts كاملة كما هي. لم تُمس واجهة الإنترفيو أو التعارف أو المحرك أو بنك المراجع ذي 18 سؤالًا أو الدروس أو القوائم أو المحاكي أو الامتحان النهائي أو البورتفوليو أو التصميم أو مفاتيح التخزين الثمانية. لا مكتبة جديدة ولا Backend ولا API خارجي ولا صوت.", "");
  if (fs.existsSync("/tmp/zerosum-interview-ui-report.json")) {
    const ui = JSON.parse(fs.readFileSync("/tmp/zerosum-interview-ui-report.json", "utf8"));
    report.push("## تحقق الواجهة", "", "| العرض | الوضع | الجولات | الأسئلة المعروضة والمقيّمة | ظهور الإضافات | أخطاء JavaScript |", "|---:|---|---:|---:|---:|---:|", ...ui.map(row => `| ${row.width}px | ${row.theme} / RTL | ${row.rounds} | ${row.checkedQuestions} | ${row.importedRendered} | ${row.pageErrors} |`), "", "فُحص اختلاف وظيفتين من نفس المجموعة وقطاعين لنفس الوظيفة، وبقاء الاسم والمدينة والتعارف والأسئلة الذكية الثلاثة وربط النموذج والتقييم بمعرف السؤال وحفظ الجولة. ظلت المفاتيح الثمانية مطابقة قبل الاختبارات وبعدها داخل متصفحات اختبار معزولة.", "");
  }
  report.push("## أوامر التحقق", "", "```sh", "node tests/interview-integration-audit.mjs", "node tests/interview-integration-ui.mjs", "npx tsc --noEmit", "npm run build", "```", "");
  fs.mkdirSync("docs", { recursive: true });
  fs.writeFileSync("docs/interview-integration-report.md", report.join("\n"));
  const machineReport = { originalRoleCount: INTERVIEW_BANK.length, originalSectorCount: SECTOR_QUESTIONS.length, before: 69, linked: imported.length, after: combined.length, profilesChecked, reachableAdditions: witnessed.size, validatorErrors: validateInterviewBank(), duplicateIds: combined.length - combinedIds.size, protectedFiles: Object.keys(preservation.protectedFiles).length, sources: summaries, exclusions: audit.excluded, witnesses: Object.fromEntries(witnessed) };
  fs.writeFileSync("/tmp/zerosum-interview-audit-report.json", JSON.stringify(machineReport, null, 2));
  console.table(summaries);
  console.log(JSON.stringify({ before: 69, linked: imported.length, after: combined.length, profilesChecked, reachableAdditions: witnessed.size, validatorErrors: validateInterviewBank(), duplicateIds: 0, protectedFiles: Object.keys(preservation.protectedFiles).length, report: "docs/interview-integration-report.md" }));
  console.log("PASS: additive generation, source preservation, unchanged intro/name/evaluators, valid schemas, profile-specific reachability, no storage writes, and zero critical errors or duplicate IDs.");
} finally { await server.close(); }