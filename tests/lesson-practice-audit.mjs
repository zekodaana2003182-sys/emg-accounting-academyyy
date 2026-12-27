import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createServer } from "vite";

const hash = value => createHash("sha256").update(value).digest("hex");
const preservation = JSON.parse(fs.readFileSync(new URL("./lesson-practice-preservation.json", import.meta.url), "utf8"));
for (const [file, expected] of Object.entries(preservation.protectedFiles)) {
  assert.ok(fs.existsSync(file), `Original file missing: ${file}`);
  assert.equal(hash(fs.readFileSync(file)), expected, `Protected original changed: ${file}`);
}

const storage = new Map();
globalThis.window = { localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key) } };
const server = await createServer({ logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: { port: 24679 } }, appType: "custom" });

try {
  const { ALL_AVAILABLE_LESSONS: lessons, CURRICULUM_BLUEPRINT: blueprint } = await server.ssrLoadModule("/src/data/curriculumIndex.ts");
  const picker = await server.ssrLoadModule("/src/utils/questionPicker.ts");
  const { gradePracticeEntry, practiceQuestionType } = await server.ssrLoadModule("/src/utils/practiceGrading.ts");
  const { getPracticeAccounts } = await server.ssrLoadModule("/src/data/practiceAccounts.ts");
  const { recordSkillAttempt, REQUIRED_DISTINCT_CONTEXTS } = await server.ssrLoadModule("/src/engine/masteryEngine.ts");
  const { createInitialState, normalizeAppState, isAppStateV1 } = await server.ssrLoadModule("/src/services/dataRepository.ts");
  const { getLessonUnlock } = await server.ssrLoadModule("/src/utils/lessonUnlock.ts");
  assert.equal(lessons.length, 52);
  assert.equal(blueprint.length, 52);
  assert.equal(REQUIRED_DISTINCT_CONTEXTS, 2);
  const accounts = new Set(getPracticeAccounts().map(account => account.code));
  const rows = {};
  let journalChecks = 0;
  let numericChecks = 0;
  let unchangedOldQuestions = 0;
  const round = value => Math.round(value * 100) / 100;
  const expectedNumeric = [
    20000 - 12000 - 2000, 6 * 2000 * 0.95 * 1.14, 150000 - 45000, 20000 + 8000 - 5000,
    (10 - 8) * 3000, 12000 / 12, 240000 * 0.12 / 12, 25000 - 22000, 52000 - 30000 - 17000,
    9600 - 6900, 4000 - 1100 - 650, 50000 * 0.03, 616200 + 5000 - 400, 30000 - 20000 + 15000,
    40000 + 120000 - 35000, 12000 / 3, (54000 - 6000) / 4, 200000 * 0.05 - 4000,
    75000 - 52400 - 42350, 60000 + 340000 - 15000 - 5000 + 10000 - 80000,
    215000 - 15000 - 130000 - 45000, 20000 + 5000 - 8000 + 6000, 120000 * 30000 / 150000,
    149214 * 0.10, 10000 * (50 - 48), 300000 - 60000, (300000 - 200000) * 0.225,
    220000 + 40000 - 90000 + 20000 + 30000, 90000 / 300,
    180000 + 90000 + 12000 + 30000 + 9000, 35 + 20000 / 1000, (500 + 1400) / (50 + 100),
    48 * 50, 120000 / 20000, 120000 - 75000 - 25000, 90000 / (2 * 30 + 60), 500 * (45 - 38),
    80 / (1 - 0.25), Math.sqrt(2 * 7200 * 200 / 8), 28000 - 16800, 480000 + 45000,
    22800 / 1.14, 42000 - 10000 * 0.20 - 30000, (400000 + 40000) * 0.14,
    (800000 + 60000 - 20000) * 0.225 - 25000, 200000 + 300000, 200000 - 170000,
    300000 * 0.10, 400000 - 10000 - 8000 - (50000 + 230000 - 70000) - 60000 - 5000 - 4000,
    80000 - 15000 - 5000, (3 / 5 - 3 / 5 * 3 / 4) * 100, 210000 - 5000 - 50000 - 20000,
  ];

  for (const lesson of lessons) {
    const old = preservation.legacyLessons[lesson.id];
    assert.ok(old, `Unknown lesson ${lesson.id}`);
    assert.equal(hash(JSON.stringify(lesson.fadedExample)), old.fadedSha256, `Original guided changed: ${lesson.id}`);
    assert.equal(hash(JSON.stringify(lesson.workedExample)), old.workedSha256, `Worked example changed: ${lesson.id}`);
    assert.equal(hash(JSON.stringify(lesson.corePointsAr)), old.coreSha256, `Explanation changed: ${lesson.id}`);
    for (const [index, original] of old.tasks.entries()) {
      const current = { ...lesson.soloTasks[index] };
      delete current.type;
      assert.equal(current.contextId, original.contextId, `Original order changed: ${lesson.id}`);
      assert.equal(hash(JSON.stringify(current)), original.sha256, `Original question or options changed: ${original.contextId}`);
      unchangedOldQuestions++;
    }
    assert.equal(lesson.soloTasks.length, 6, lesson.id);
    assert.equal(new Set(lesson.soloTasks.map(task => task.contextId)).size, 6, `Repeated context in ${lesson.id}`);
    assert.equal(lesson.guidedTasks.length, 2, lesson.id);
    assert.ok(lesson.guidedTasks.every(task => task.type === "guided"));
    assert.equal(new Set(lesson.guidedTasks.map(task => task.contextId)).size, 2);
    assert.deepEqual(lesson.soloTasks.map(task => task.type), ["theory", "theory", "entry", "entry", "numeric", "scenario"]);
    const summary = rows[lesson.level] ??= { level: `L${lesson.level}`, lessons: 0, guided: 0, theory: 0, entry: 0, numeric: 0, scenario: 0, independent: 0 };
    summary.lessons++;
    summary.guided += lesson.guidedTasks.length;
    for (const [slot, task] of lesson.soloTasks.entries()) {
      summary[task.type]++;
      summary.independent++;
      assert.equal(task.options.length, 4);
      assert.equal(task.options.filter(option => option.isCorrect).length, 1);
      const variants = picker.getQuestionVariants(lesson, slot);
      assert.ok(variants.length >= 1);
      assert.equal(new Set(variants.map(variant => variant.id)).size, variants.length);
      const question = variants[0];
      assert.equal(practiceQuestionType(question), task.type);
      if (task.type === "entry") {
        assert.equal(question.type, "journal");
        assert.ok(question.correctLines.length >= 2);
        assert.ok(question.correctLines.every(line => accounts.has(line.account) && Number.isFinite(line.amount) && line.amount > 0));
        const total = side => question.correctLines.filter(line => line.side === side).reduce((sum, line) => sum + Math.round(line.amount * 100), 0);
        assert.equal(total("debit"), total("credit"), `Unbalanced ${task.contextId}`);
        const drafts = question.correctLines.map(line => ({ account: line.account, debit: line.side === "debit" ? String(line.amount) : "", credit: line.side === "credit" ? String(line.amount) : "" }));
        assert.equal(gradePracticeEntry(question, drafts).correct, true);
        assert.equal(gradePracticeEntry(question, [...drafts].reverse()).correct, true);
        assert.match(gradePracticeEntry(question, drafts.map((row, index) => index ? row : { ...row, account: "missing" })).reason, /حساب غلط/);
        assert.match(gradePracticeEntry(question, drafts.map(row => ({ ...row, debit: row.credit, credit: row.debit }))).reason, /جانب مقلوب/);
        const wrongAmount = drafts.map((row, index) => index ? row : { ...row, [row.debit ? "debit" : "credit"]: String(Number(row.debit || row.credit) - 0.01) });
        assert.match(gradePracticeEntry(question, wrongAmount).reason, /مبلغ ناقص/);
        assert.equal(gradePracticeEntry(question, []).correct, false);
        journalChecks++;
      }
      if (task.type === "numeric") {
        assert.equal(task.tolerance, 0.01);
        assert.equal(task.correctValue, round(expectedNumeric[lesson.order - 1]));
        for (const delta of [0, 0.01, -0.01]) assert.equal(picker.checkNumericAnswer(question, (task.correctValue + delta).toFixed(2)), true, `${lesson.id}: tolerance ${delta}`);
        for (const delta of [0.02, -0.02]) assert.equal(picker.checkNumericAnswer(question, (task.correctValue + delta).toFixed(2)), false);
        const arabic = String(task.correctValue).replace(/\d/g, digit => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]).replace(".", "٫");
        assert.equal(picker.checkNumericAnswer(question, arabic), true);
        assert.ok(task.verificationLines.some(line => line.includes("=")));
        numericChecks++;
      }
    }
    assert.equal(picker.countSkipChallengeQuestions(lesson), 5);
    const challenge = picker.pickSkipChallengeQuestions(lesson);
    assert.equal(challenge.questions.length, 5);
    assert.equal(challenge.passScore, 4);
  }

  const first = lessons[0];
  const skill = { skillId: first.skillId, titleAr: first.skillTitleAr, titleEn: first.skillTitleEn };
  const attempt = (contextId, extra = {}) => ({ contextId, type: "theory", correct: true, usedHint: false, usedGuidedSolution: false, revealedAnswer: false, feedback: "test", nowISO: "2026-12-27T12:00:00.000Z", ...extra });
  for (const assistance of ["usedHint", "usedGuidedSolution", "revealedAnswer"]) {
    let progress;
    for (const context of ["a", "b"]) progress = recordSkillAttempt(progress, skill, attempt(context, { [assistance]: true })).updated;
    assert.notEqual(progress.status, "demonstrated_competence");
    assert.equal(progress.demonstratedContextIds.length, 0);
  }
  let repeated;
  for (let index = 0; index < 3; index++) repeated = recordSkillAttempt(repeated, skill, attempt("same-context")).updated;
  assert.equal(repeated.demonstratedContextIds.length, 1);
  assert.notEqual(repeated.status, "demonstrated_competence");
  let progress;
  first.soloTasks.forEach((task, index) => {
    const result = recordSkillAttempt(progress, skill, attempt(task.contextId, { type: task.type }));
    progress = result.updated;
    assert.equal(result.justMastered, index === 1);
    assert.equal(progress.status === "demonstrated_competence", index >= 1);
    assert.equal(progress.attempts.length, index + 1);
    assert.equal(progress.attempts[index].type, task.type);
  });
  const state = createInitialState();
  state.startingTrack = "absolute_beginner";
  state.skillProgress[skill.skillId] = progress;
  assert.equal(isAppStateV1(state), true);
  assert.deepEqual(normalizeAppState(state).skillProgress[skill.skillId].attempts, progress.attempts);
  const legacy = structuredClone(state);
  legacy.skillProgress[skill.skillId].attempts.forEach(item => delete item.type);
  assert.equal(normalizeAppState(legacy).skillProgress[skill.skillId].attempts.length, 6);
  for (let index = 1; index < lessons.length; index++) {
    const access = getLessonUnlock(lessons[index].id, createInitialState());
    assert.equal(access.previousLesson.id, lessons[index - 1].id, "N-1 unlock relationship changed");
  }

  const storageKeys = ["emg_academy_v1", "emg_interview_checked_v1", "emg_workplace_checklists_v1", "emg_career_checklist_v1", "emg_question_variants_v1", "emg_skipped_unlocks_v1", "emg_mistakes_log_v1", "emg_daily_v1"];
  const main = fs.readFileSync("src/main.tsx", "utf8");
  storageKeys.forEach(key => assert.ok(main.includes(key), `Storage key missing: ${key}`));
  assert.ok(fs.readFileSync("src/engine/openingEntry.ts", "utf8").includes("opening-capital-EMG"));
  const report = { protectedOriginalFiles: Object.keys(preservation.protectedFiles).length, unchangedOldQuestions, journalChecks, numericChecks, levels: Object.values(rows), masteryAfter: 2, skipQuestions: 5, storageKeys };
  fs.writeFileSync("/tmp/zerosum-practice-audit-report.json", JSON.stringify(report, null, 2));
  console.table(Object.values(rows));
  console.log(JSON.stringify({ ...report, levels: undefined }));
  console.log("PASS: additive content, all account/side/amount checks, numeric tolerance, 2-context mastery, legacy storage compatibility, N-1 skips, and original-file integrity.");
} finally {
  await server.close();
}