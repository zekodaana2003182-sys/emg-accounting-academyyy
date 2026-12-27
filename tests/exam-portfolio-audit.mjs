import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createServer } from "vite";
import { examPortfolioFixtures } from "./exam-portfolio-fixtures.mjs";

const storage = new Map();
globalThis.window = { localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key) } };
const server = await createServer({ logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: { port: 24682 } }, appType: "custom" });
try {
  const fixture = await examPortfolioFixtures(server);
  const bankModule = await server.ssrLoadModule("/src/data/exam-bank.ts");
  const { EXAM_BANK: bank } = bankModule;
  const engine = await server.ssrLoadModule("/src/engine/finalExamEngine.ts");
  const results = await server.ssrLoadModule("/src/utils/examResults.ts");
  const portfolio = await server.ssrLoadModule("/src/services/portfolioService.ts");
  const repo = await server.ssrLoadModule("/src/services/dataRepository.ts");
  const backup = await server.ssrLoadModule("/src/services/backupService.ts");
  const accounting = await server.ssrLoadModule("/src/engine/accountingEngine.ts");
  const financial = await server.ssrLoadModule("/src/engine/financialStatements.ts");
  const csv = await server.ssrLoadModule("/src/utils/csvExport.ts");
  assert.ok(bank.length >= 90);
  assert.equal(new Set(bank.map(question => question.id)).size, bank.length);
  assert.equal(new Set(bank.map(question => question.question.normalize("NFKC").replace(/[\s؟?،,.]+/g, " ").trim())).size, bank.length);
  assert.ok(bank.some(question => question.source === "challenge"));
  assert.ok(bank.some(question => question.source === "lesson"));
  const skillIds = new Set(fixture.lessons.map(lesson => lesson.skillId));
  const levels = {};
  for (const question of bank) {
    assert.ok(skillIds.has(question.skillId));
    assert.equal(question.options.length, 4);
    assert.equal(new Set(question.options).size, 4);
    assert.ok(question.correctIndex >= 0 && question.correctIndex < 4);
    assert.ok(question.question.trim() && question.explanation.trim());
    const row = levels[question.level] ??= { level: question.level, theory: 0, entry: 0, numeric: 0, scenario: 0, total: 0 };
    row[question.type]++; row.total++;
  }
  assert.deepEqual(engine.examLevelQuotas(), { L0: 2, L1: 4, L2: 6, L3: 6, L4: 7, L5: 5, L6: 4, L7: 5, L8: 6 });
  const bankBefore = JSON.stringify(bank);
  let prior = [];
  let firstPaper;
  let minFresh = 45;
  for (let attempt = 0; attempt < 500; attempt++) {
    const paper = engine.drawFinalExam(prior);
    firstPaper ??= paper;
    assert.equal(paper.length, 45);
    assert.equal(new Set(paper.map(question => question.id)).size, 45);
    const types = { theory: 0, entry: 0, numeric: 0, scenario: 0 };
    const counts = Object.fromEntries(Object.keys(engine.examLevelQuotas()).map(level => [level, 0]));
    for (const question of paper) { types[question.type]++; counts[question.level]++; assert.equal(question.options[question.correctIndex], bank.find(source => source.id === question.id).options[bank.find(source => source.id === question.id).correctIndex]); }
    assert.deepEqual(types, engine.EXAM_TYPE_QUOTAS);
    assert.deepEqual(counts, engine.examLevelQuotas());
    if (prior.length) {
      const fresh = paper.filter(question => !prior.includes(question.id)).length;
      assert.ok(fresh > 0, "Identical repeated paper");
      minFresh = Math.min(minFresh, fresh);
    }
    prior = paper.map(question => question.id);
  }
  assert.equal(JSON.stringify(bank), bankBefore, "Question bank was mutated");
  const now = Date.parse("2026-12-27T12:00:00.000Z");
  const answers = Object.fromEntries(firstPaper.slice(0, 38).map(question => [question.id, question.correctIndex]));
  const result = engine.gradeFinalExam(firstPaper, answers, now - 123000, now);
  assert.equal(result.score, 38); assert.equal(result.total, 45); assert.equal(result.percent, 38 / 45 * 100); assert.equal(result.passed, true); assert.equal(result.durationSec, 123);
  assert.equal(Object.values(result.byLevel).reduce((sum, row) => sum + row.correct, 0), 38);
  assert.equal(Object.values(result.byLevel).reduce((sum, row) => sum + row.total, 0), 45);
  assert.match(results.examResultText(result), /^ZeroSum — امتحان شامل: 38\/45 \(84%\) — ناجح — 27\/12\/2026$/);
  assert.equal(engine.remainingExamSeconds(now + 3600000, now), 3600);
  assert.equal(engine.remainingExamSeconds(now + 3600000, now + 17000), 3583);
  assert.equal(engine.remainingExamSeconds(now, now + 1), 0);
  assert.equal(results.examCooldownRemaining([result], now + 86400000 - 1), 1);
  assert.equal(results.examCooldownRemaining([result], now + 86400000), 0);
  assert.equal(engine.gradeFinalExam(firstPaper, Object.fromEntries(firstPaper.slice(0, 31).map(question => [question.id, question.correctIndex])), now, now).passed, false);
  assert.equal(engine.gradeFinalExam(firstPaper, Object.fromEntries(firstPaper.slice(0, 32).map(question => [question.id, question.correctIndex])), now, now).passed, true);
  assert.equal(results.weakestExamLevels(result).length, 3);
  assert.deepEqual(results.normalizeExamResults([result]), [result]);

  fixture.trained.examResults = [result];
  fixture.trained.examLastQuestionIds = firstPaper.map(question => question.id);
  for (const [key, value] of Object.entries(fixture.auxiliary)) storage.set(key, JSON.stringify(value));
  repo.persistState(fixture.trained);
  assert.equal(repo.isAppStateV1(fixture.trained), true);
  const payload = backup.buildBackupPayload(fixture.trained);
  const parsed = backup.parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(parsed.ok, true, JSON.stringify(parsed));
  const keyFields = { emg_academy_v1: "appState", emg_interview_checked_v1: "interviewCheckedIds", emg_workplace_checklists_v1: "workplaceChecklists", emg_career_checklist_v1: "careerChecklists", emg_question_variants_v1: "questionVariants", emg_skipped_unlocks_v1: "skippedUnlocks", emg_mistakes_log_v1: "mistakesLog", emg_daily_v1: "dailyProgress" };
  for (const field of Object.values(keyFields)) assert.ok(payload[field] !== undefined, `Missing backup field ${field}`);
  storage.clear();
  assert.equal(backup.restoreBackupPayload(parsed.payload).ok, true);
  for (const [key, field] of Object.entries(keyFields)) assert.deepEqual(JSON.parse(storage.get(key)), JSON.parse(JSON.stringify(parsed.payload[field])), `Backup lost ${key}`);
  assert.deepEqual(repo.loadState().examResults, [result]);
  assert.deepEqual(repo.loadState().examLastQuestionIds, firstPaper.map(question => question.id));
  const legacy = structuredClone(payload); delete legacy.appState.examResults; delete legacy.appState.examLastQuestionIds;
  assert.equal(backup.parseAndValidateBackup(JSON.stringify(legacy)).ok, true, "Legacy backup rejected");

  assert.equal(fixture.tasks.length, 18);
  assert.deepEqual(fixture.tasks.map(task => task.order), Array.from({ length: 18 }, (_, index) => index + 1));
  assert.ok(fixture.lessons.every(lesson => lesson.soloTasks.length === 6));
  const stateBefore = JSON.stringify(fixture.trained);
  const data = portfolio.buildPortfolioData(fixture.trained, fixture.daily, "2026-12-27T12:00:00.000Z");
  assert.equal(data.completedTasks, 3); assert.equal(data.totalTasks, 18); assert.equal(data.masteredLessons, 4); assert.equal(data.completedLessons, 4); assert.equal(data.trainingMinutes, 185); assert.equal(data.trainingHours, 185 / 60);
  assert.equal(data.taskRows.filter(task => task.completed).length, 3);
  for (const task of data.taskRows.slice(0, 3)) assert.equal(task.postedCount, fixture.tasks.find(source => source.id === task.id).steps.length);
  const expectedTb = accounting.computeTrialBalance4Col(fixture.accounts, fixture.trained.simulatorState.entries, undefined, { includeZero: false });
  assert.deepEqual(data.trialBalance, expectedTb);
  assert.deepEqual(data.balanceSheet, financial.computeBalanceSheet("2026-01-31", fixture.accounts, fixture.trained.simulatorState.entries));
  assert.deepEqual(data.incomeStatement, financial.computeIncomeStatement("ALL", fixture.accounts, fixture.trained.simulatorState.entries));
  assert.equal(data.entries.length, fixture.trained.simulatorState.entries.length, "Main ledger was mixed into the simulator");
  const html = portfolio.buildPortfolioHtml(data);
  assert.ok(html.includes('<bdi dir="ltr">3 / 18</bdi>'), "Progress fraction must not reverse in RTL");
  assert.equal((html.match(/data-section=/g) ?? []).length, 6);
  assert.equal((html.match(/data-task-id=/g) ?? []).length, 18);
  assert.ok(html.includes('dir="rtl"') && html.includes("IBM Plex Sans Arabic") && html.includes("data:font/ttf;base64,"));
  assert.ok(!html.includes("fonts.googleapis.com") && !html.includes("fonts.gstatic.com"));
  assert.ok(html.includes("window.print()") && html.includes("@media print"));
  assert.ok(Buffer.byteLength(html) < 5 * 1024 * 1024);
  assert.ok(html.includes("zerosum-portfolio-2026-12-27"));
  const empty = portfolio.buildPortfolioHtml(portfolio.buildPortfolioData(fixture.initial, fixture.daily));
  assert.equal((empty.match(/data-section=/g) ?? []).length, 1); assert.ok(empty.includes("لسه مفيش مهام مكتملة"));
  const withBadge = structuredClone(fixture.trained); withBadge.simulatorState.badgeEarned = true;
  assert.ok(portfolio.buildPortfolioHtml(portfolio.buildPortfolioData(withBadge, fixture.daily)).includes("وسام إتمام محاكي الشركة"));
  const hostile = structuredClone(fixture.trained); hostile.learnerName = '<img src=x onerror="alert(1)">';
  assert.ok(!portfolio.buildPortfolioHtml(portfolio.buildPortfolioData(hostile, fixture.daily)).includes('<img src=x'));
  const many = structuredClone(fixture.trained);
  many.simulatorState.entries = Array.from({ length: 33 }, (_, index) => ({ ...structuredClone(fixture.trained.simulatorState.entries[0]), id: `many-${index}`, entryNumber: `SIM-${index + 1}` }));
  const manyHtml = portfolio.buildPortfolioHtml(portfolio.buildPortfolioData(many, fixture.daily));
  assert.ok(manyHtml.includes('وفيه <bdi dir="ltr">3</bdi> قيد كمان في الدفتر'));
  assert.equal(JSON.stringify(fixture.trained), stateBefore, "Portfolio export mutated state");
  const csvText = csv.toCsv({ headers: ["البيان", "مدين", "دائن"], rows: [['=قيد, "اختبار"', "50,000.00", "50,000.00"]], numericColumns: [1, 2] });
  assert.ok(csvText.startsWith("\uFEFF")); assert.ok(csvText.includes("'=قيد")); assert.ok(csvText.includes('"50,000.00"'));
  backup.clearAllEmgLocalData();
  Object.keys(keyFields).forEach(key => assert.equal(storage.has(key), false, `Reset left ${key}`));

  const preservationPath = "tests/exam-portfolio-preservation.json";
  if (fs.existsSync(preservationPath)) {
    const manifest = JSON.parse(fs.readFileSync(preservationPath, "utf8"));
    for (const [file, expected] of Object.entries(manifest.protectedFiles)) assert.equal(createHash("sha256").update(fs.readFileSync(file)).digest("hex"), expected, `Out-of-scope file changed: ${file}`);
  }
  console.table(Object.values(levels));
  const report = { bankCount: bank.length, sourceCounts: bank.reduce((counts, question) => (counts[question.source] = (counts[question.source] ?? 0) + 1, counts), {}), levels: Object.values(levels), paperLevelQuotas: engine.examLevelQuotas(), paperTypeQuotas: engine.EXAM_TYPE_QUOTAS, drawsChecked: 500, minimumFreshQuestions: minFresh, backupKeys: Object.keys(keyFields), portfolioTasks: data.taskRows.length, completedTasks: data.completedTasks, portfolioHtmlBytes: Buffer.byteLength(html), originalSimulatorReportsMatch: true };
  fs.writeFileSync("/tmp/zerosum-exam-portfolio-audit.json", JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ...report, levels: undefined }));
  console.log("PASS: weighted exams, grading, cooldown, all 8 backup keys, portfolio financial parity, 18 tasks, Arabic font embedding, CSV, and reset.");
} finally { await server.close(); }