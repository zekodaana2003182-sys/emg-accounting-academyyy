import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const port = 5189;
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", String(port), "--strictPort"], { stdio: "ignore" });
let browser;

async function waitForServer() {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(base)).ok) return; } catch { /* Server is starting. */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Vite server did not start");
}

try {
  await waitForServer();
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 360, height: 780 } });
  await page.addInitScript(() => {
    const seed = sessionStorage.getItem("emg_test_seed");
    if (!seed) return;
    const parsed = JSON.parse(seed);
    localStorage.setItem("emg_academy_v1", JSON.stringify(parsed.state));
    if (parsed.variants) localStorage.setItem("emg_question_variants_v1", JSON.stringify(parsed.variants));
    sessionStorage.removeItem("emg_test_seed");
  });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.route("https://**/*", (route) => route.abort());
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.evaluate(async () => {
    const { createInitialState } = await import("/src/services/dataRepository.ts");
    const state = createInitialState();
    state.onboardingCompleted = true;
    state.startingTrack = "absolute_beginner";
    state.reducedMotion = true;
    localStorage.clear();
    sessionStorage.setItem("emg_test_seed", JSON.stringify({ state }));
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "أهلاً بيك في رحلتك" }).waitFor();
  assert.equal(await page.locator('nav[aria-label="التنقل السفلي"] button').count(), 4);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  assert.ok(await page.getByText(/أكمل .*\(2\/2\) لفتح هذا الدرس/).count() > 0);

  const curriculumIds = await page.evaluate(async () => (await import("/src/data/curriculumIndex.ts")).ALL_AVAILABLE_LESSONS.map((lesson) => lesson.id));
  for (const id of curriculumIds.slice(1)) {
    await page.evaluate((lessonId) => { location.hash = `lesson/${lessonId}`; }, id);
    await page.waitForURL(/#journey$/);
    assert.equal(await page.getByRole("navigation", { name: "خطوات الدرس" }).count(), 0, `beginner blocked ${id}`);
  }
  await page.goto(`${base}/?deep=beginner#lesson/lesson_3_cashflow_ratios`, { waitUntil: "domcontentloaded" });
  await page.waitForURL(/#journey$/);
  await page.getByRole("heading", { name: "أهلاً بيك في رحلتك" }).waitFor();

  await page.getByRole("button", { name: "كمّل درسك الأول" }).click();
  await page.waitForURL(/#lesson\/lesson_0_profit_cash$/);
  const steps = page.getByRole("navigation", { name: "خطوات الدرس" });
  await steps.waitFor();
  assert.equal(await steps.getByRole("button").count(), 5);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  assert.equal(await page.getByRole("tablist", { name: "أقسام مذكرة الدرس" }).getByRole("tab").count(), 4);
  assert.equal(await page.getByRole("button", { name: "نسخ مذكرة الدرس" }).count(), 1);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await page.getByRole("button", { name: "نسخ مذكرة الدرس" }).click();
  const copiedNote = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(copiedNote.includes("المفاهيم الأساسية") && copiedNote.includes("أخطاء شائعة"));
  await page.getByRole("button", { name: "وضع السريع" }).click();
  await page.getByRole("button", { name: "وضع المبتدئ" }).click();
  await steps.getByRole("button", { name: /5 ملخص/ }).click();
  await page.getByText("حل سؤالي الاختبار (2/2 بدون تلميح) أولاً لفتح الملخص والدرس التالي.").first().waitFor();
  await steps.getByRole("button", { name: /4 مستقل/ }).click();

  const getCurrent = async (slot) => page.evaluate(async (index) => {
    const { ALL_AVAILABLE_LESSONS } = await import("/src/data/curriculumIndex.ts");
    const { getQuestionVariants } = await import("/src/utils/questionPicker.ts");
    const lesson = ALL_AVAILABLE_LESSONS[0];
    const task = lesson.soloTasks[index];
    const history = JSON.parse(localStorage.getItem("emg_question_variants_v1") || "{}");
    const record = history[`${lesson.id}:${task.contextId}`];
    return { record, question: getQuestionVariants(lesson, index).find((item) => item.id === record.lastId), skillId: lesson.skillId };
  }, slot);
  const choose = async (question, correct) => {
    const option = question.options.find((item) => item.isCorrect === correct);
    assert.ok(option, "question has a matching option");
    await page.getByTestId("solo-question").getByText(option.labelAr, { exact: true }).click();
  };
  const first = await getCurrent(0);
  assert.equal(first.question.id, "0");
  await choose(first.question, false);
  await page.getByText("القاعدة وطريقة التحقق").waitFor();
  await page.getByRole("button", { name: "جرّب سؤال تاني بنفس الفكرة" }).click();
  const second = await getCurrent(0);
  assert.notEqual(second.question.id, first.question.id);
  await page.getByRole("button", { name: "العودة إلى رحلتي" }).first().click();
  await page.waitForURL(/#journey$/);
  await page.getByRole("button", { name: "كمّل درسك الأول" }).click();
  await page.waitForURL(/#lesson\/lesson_0_profit_cash$/);
  await steps.getByRole("button", { name: /4 مستقل/ }).click();
  const reopened = await getCurrent(0);
  assert.notEqual(reopened.question.id, second.question.id, "reopening an unmastered lesson rotates the question");
  await page.getByRole("button", { name: /استخدم تلميح/ }).click();
  await choose(reopened.question, true);
  await page.getByRole("button", { name: "حل سؤال جديد بدون تلميح لإثبات الإتقان" }).waitFor();
  await page.waitForTimeout(300);
  let progress = await page.evaluate((id) => JSON.parse(localStorage.getItem("emg_academy_v1")).skillProgress[id], first.skillId);
  assert.equal(progress.demonstratedContextIds.length, 0, "wrong and assisted answers cannot grant mastery");
  assert.equal(progress.attempts.length, 2);

  await page.getByRole("button", { name: "حل سؤال جديد بدون تلميح لإثبات الإتقان" }).click();
  const third = await getCurrent(0);
  assert.notEqual(third.question.id, reopened.question.id);
  await choose(third.question, true);
  await page.getByRole("button", { name: "العودة إلى رحلتي" }).first().click();
  await page.waitForURL(/#journey$/);
  await page.getByRole("button", { name: "كمّل درسك الأول" }).click();
  await page.waitForURL(/#lesson\/lesson_0_profit_cash$/);
  await steps.getByRole("button", { name: /4 مستقل/ }).click();
  const fourth = await getCurrent(1);
  assert.equal(fourth.question.id, "0");
  await choose(fourth.question, true);
  await page.waitForTimeout(400);
  progress = await page.evaluate((id) => JSON.parse(localStorage.getItem("emg_academy_v1")).skillProgress[id], first.skillId);
  assert.equal(progress.status, "demonstrated_competence");
  assert.equal(progress.demonstratedContextIds.length, 2);
  await steps.getByRole("button", { name: /5 ملخص/ }).click();
  await page.getByText("ملخص الدرس", { exact: true }).waitFor();
  await page.getByRole("button", { name: "الدرس التالي" }).click();
  await page.waitForURL(/#lesson\/lesson_0_daily_math$/);
  await page.goBack();
  await page.waitForURL(/#lesson\/lesson_0_profit_cash$/);
  await page.goBack();
  await page.waitForURL(/#journey$/);

  const unitResults = await page.evaluate(async () => {
    const { createInitialState } = await import("/src/services/dataRepository.ts");
    const { ALL_AVAILABLE_LESSONS } = await import("/src/data/curriculumIndex.ts");
    const { getLessonUnlock } = await import("/src/utils/lessonUnlock.ts");
    const { getLessonStudyGuide } = await import("/src/data/studyGuidesIndex.ts");
    const { ROLE_CAREER_DOSSIERS, TRACK_CAREER_DOSSIERS } = await import("/src/data/careerDossiers.ts");
    const picker = await import("/src/utils/questionPicker.ts");
    const backup = await import("/src/services/backupService.ts");
    const state = createInitialState();
    state.onboardingCompleted = true;
    state.startingTrack = "absolute_beginner";
    state.completedLessonIds = [ALL_AVAILABLE_LESSONS[0].id];
    const fakeCompletionLocked = !getLessonUnlock(ALL_AVAILABLE_LESSONS[1].id, state).unlocked;
    const beginFirstOpen = getLessonUnlock(ALL_AVAILABLE_LESSONS[0].id, state).unlocked;
    const sequences = ["absolute_beginner", "rusty_grad"].every((track) => {
      const fresh = createInitialState();
      fresh.startingTrack = track;
      const lessons = track === "rusty_grad" ? ALL_AVAILABLE_LESSONS.filter((item) => item.level > 0) : ALL_AVAILABLE_LESSONS;
      for (let i = 0; i < lessons.length; i++) {
        const current = lessons[i];
        if (!getLessonUnlock(current.id, fresh).unlocked) return false;
        if (i + 1 < lessons.length && getLessonUnlock(lessons[i + 1].id, fresh).unlocked) return false;
        fresh.skillProgress[current.skillId] = { skillId: current.skillId, titleAr: current.skillTitleAr, titleEn: current.skillTitleEn, status: "demonstrated_competence", demonstratedContextIds: current.soloTasks.map((task) => task.contextId), attempts: [] };
      }
      return true;
    });
    const allBanksValid = ALL_AVAILABLE_LESSONS.every((item) => item.soloTasks.length === 2 && item.soloTasks.every((_, slot) => {
      const variants = picker.getQuestionVariants(item, slot);
      return variants.length > 1 && variants[0].id === "0" && variants.every((variant) => variant.type !== "mcq" || variant.options.filter((option) => option.isCorrect).length === 1);
    }));
    state.startingTrack = "rusty_grad";
    const refresher = [0, 1, 2, 3, 6].map((index) => getLessonUnlock(ALL_AVAILABLE_LESSONS[index].id, state).unlocked);
    const lesson = ALL_AVAILABLE_LESSONS[2];
    state.skillProgress[lesson.skillId] = { skillId: lesson.skillId, titleAr: lesson.skillTitleAr, titleEn: lesson.skillTitleEn, status: "needs_revision", demonstratedContextIds: lesson.soloTasks.map((task) => task.contextId), attempts: [] };
    const staysOpenAfterReview = getLessonUnlock(lesson.id, state).unlocked && getLessonUnlock(ALL_AVAILABLE_LESSONS[3].id, state).unlocked;
    const picks = Array.from({ length: 18 }, () => picker.pickQuestion(lesson, 0).question.id);
    const noConsecutiveDuplicates = picks.every((id, index) => index === 0 || id !== picks[index - 1]);
    const baseQuestion = { id: "test", titleAr: "", scenarioAr: "", hintAr: "", verificationLines: [], praise: { colleague: "", calm_lecturer: "", direct_pro: "" } };
    const numeric = picker.checkNumericAnswer({ ...baseQuestion, type: "numeric", correctValue: 1234.5 }, "1,234.5");
    const journal = picker.checkJournalAnswer({ ...baseQuestion, type: "journal", correctLines: [{ account: "1010", side: "debit", amount: 100 }, { account: "3010", side: "credit", amount: 100 }] }, [{ account: "3010", side: "credit", amount: 100 }, { account: "1010", side: "debit", amount: 100 }]);
    const payload = backup.buildBackupPayload(state);
    const parsed = backup.parseAndValidateBackup(JSON.stringify(payload));
    const { questionVariants, ...oldPayload } = payload;
    const oldParsed = backup.parseAndValidateBackup(JSON.stringify(oldPayload));
    const corruptParsed = backup.parseAndValidateBackup(JSON.stringify({ ...payload, questionVariants: { bad: { seen: "bad", lastId: "x", attempts: 1 } } }));
    const before = localStorage.getItem("emg_question_variants_v1");
    if (parsed.ok) { picker.clearQuestionHistory(); backup.restoreBackupPayload(parsed.payload); }
    const restored = localStorage.getItem("emg_question_variants_v1") === before;
    if (oldParsed.ok) backup.restoreBackupPayload(oldParsed.payload);
    const oldPreserved = localStorage.getItem("emg_question_variants_v1") === before;
    backup.clearAllEmgLocalData();
    const cleared = localStorage.getItem("emg_question_variants_v1") === null;
    return { count: ALL_AVAILABLE_LESSONS.length, guides: ALL_AVAILABLE_LESSONS.every((lesson) => !!getLessonStudyGuide(lesson.id)), roles: Object.keys(ROLE_CAREER_DOSSIERS).length, tracks: Object.keys(TRACK_CAREER_DOSSIERS).length, fakeCompletionLocked, beginFirstOpen, sequences, allBanksValid, refresher, staysOpenAfterReview, noConsecutiveDuplicates, numeric, journal, parsed: parsed.ok, oldParsed: oldParsed.ok, corruptRejected: !corruptParsed.ok, restored, oldPreserved, cleared, hasVariants: !!questionVariants };
  });
  assert.equal(unitResults.count, 18);
  assert.equal(unitResults.roles, 24);
  assert.equal(unitResults.tracks, 5);
  assert.ok(unitResults.fakeCompletionLocked && unitResults.beginFirstOpen);
  assert.deepEqual(unitResults.refresher, [true, true, true, false, false]);
  for (const key of ["guides", "sequences", "allBanksValid", "staysOpenAfterReview", "noConsecutiveDuplicates", "numeric", "journal", "parsed", "oldParsed", "corruptRejected", "restored", "oldPreserved", "cleared", "hasVariants"]) assert.ok(unitResults[key], key);

  await page.evaluate(async () => {
    const { createInitialState } = await import("/src/services/dataRepository.ts");
    const state = createInitialState();
    state.onboardingCompleted = true;
    state.startingTrack = "rusty_grad";
    state.languageMode = "en_core";
    state.reducedMotion = true;
    sessionStorage.setItem("emg_test_seed", JSON.stringify({ state }));
    location.hash = "journey";
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "Welcome to your journey" }).waitFor();
  assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  for (const id of curriculumIds.slice(3)) {
    await page.evaluate((lessonId) => { location.hash = `lesson/${lessonId}`; }, id);
    await page.waitForURL(/#journey$/);
    assert.equal(await page.getByRole("navigation", { name: "Lesson steps" }).count(), 0, `refresher blocked ${id}`);
  }
  await page.goto(`${base}/?deep=refresher#lesson/lesson_2_bank_rec`, { waitUntil: "domcontentloaded" });
  await page.waitForURL(/#journey$/);
  await page.getByRole("heading", { name: "Welcome to your journey" }).waitFor();
  for (const id of curriculumIds.slice(0, 3)) {
    await page.evaluate((lessonId) => { location.hash = `lesson/${lessonId}`; }, id);
    await page.waitForURL(new RegExp(`#lesson/${id}$`));
    await page.getByRole("navigation", { name: "Lesson steps" }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
    await page.getByRole("button", { name: "Back to My Journey" }).first().click();
    await page.waitForURL(/#journey$/);
    await page.getByRole("heading", { name: "Welcome to your journey" }).waitFor();
  }
  await page.getByRole("button", { name: "My Profile", exact: true }).last().click();
  await page.getByText("اختبار المراجعة الشامل (10 أسئلة)").waitFor();
  await page.getByRole("button", { name: "References", exact: true }).last().click();
  await page.getByRole("heading", { name: "Accounting reference library" }).waitFor();
  await page.getByRole("button", { name: "Workshop", exact: true }).last().click();
  assert.equal(await page.locator('nav[aria-label="Bottom navigation"] button').count(), 4);

  for (const lessonId of ["lesson_2_depreciation", "lesson_3_cashflow_ratios"]) {
    await page.evaluate(async (targetId) => {
      const { createInitialState } = await import("/src/services/dataRepository.ts");
      const { ALL_AVAILABLE_LESSONS } = await import("/src/data/curriculumIndex.ts");
      const state = createInitialState();
      state.onboardingCompleted = true;
      state.startingTrack = "absolute_beginner";
      state.reducedMotion = true;
      const targetIndex = ALL_AVAILABLE_LESSONS.findIndex((lesson) => lesson.id === targetId);
      for (const lesson of ALL_AVAILABLE_LESSONS.slice(0, targetIndex)) {
        state.skillProgress[lesson.skillId] = { skillId: lesson.skillId, titleAr: lesson.skillTitleAr, titleEn: lesson.skillTitleEn, status: "demonstrated_competence", demonstratedContextIds: lesson.soloTasks.map((task) => task.contextId), attempts: [] };
      }
      const target = ALL_AVAILABLE_LESSONS[targetIndex];
      const key = `${target.id}:${target.soloTasks[0].contextId}`;
      sessionStorage.setItem("emg_test_seed", JSON.stringify({ state, variants: { [key]: { seen: ["0"], lastId: "0", attempts: 1 } } }));
    }, lessonId);
    await page.goto(`${base}/?case=${lessonId}#lesson/${lessonId}`, { waitUntil: "domcontentloaded" });
    const lessonSteps = page.getByRole("navigation", { name: "خطوات الدرس" });
    await lessonSteps.waitFor();
    await lessonSteps.getByRole("button", { name: /4 مستقل/ }).click();
    const current = async () => page.evaluate(async (targetId) => {
      const { ALL_AVAILABLE_LESSON_BY_ID } = await import("/src/data/curriculumIndex.ts");
      const { getQuestionVariants } = await import("/src/utils/questionPicker.ts");
      const lesson = ALL_AVAILABLE_LESSON_BY_ID.get(targetId);
      const history = JSON.parse(localStorage.getItem("emg_question_variants_v1"));
      return getQuestionVariants(lesson, 0).find((item) => item.id === history[`${lesson.id}:${lesson.soloTasks[0].contextId}`].lastId);
    }, lessonId);
    const beforeRetry = await current();
    assert.notEqual(beforeRetry.id, "0");
    await choose(beforeRetry, false);
    await page.getByText("القاعدة وطريقة التحقق").waitFor();
    for (const line of beforeRetry.verificationLines) assert.equal(await page.getByText(line, { exact: true }).count(), 1);
    await page.getByRole("button", { name: "جرّب سؤال تاني بنفس الفكرة" }).click();
    const afterRetry = await current();
    assert.notEqual(afterRetry.id, beforeRetry.id);
    assert.notEqual(afterRetry.scenarioAr, beforeRetry.scenarioAr);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  }
  assert.equal(pageErrors.length, 0, pageErrors.join("\n"));
  console.log("PASS: lesson routing, 2/2 mastery, question rotation, backups, RTL/LTR and 360px layout");
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}