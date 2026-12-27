import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";

const base = process.env.ZEROSUM_PREVIEW_URL ?? "http://127.0.0.1:5173";
const vite = await createServer({ logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: { port: 24680 } }, appType: "custom" });
let seed;
let lessons;
try {
  const repository = await vite.ssrLoadModule("/src/services/dataRepository.ts");
  lessons = (await vite.ssrLoadModule("/src/data/curriculumIndex.ts")).ALL_AVAILABLE_LESSONS;
  seed = repository.createInitialState();
  Object.assign(seed, { onboardingCompleted: true, learnerName: "اختبار محلي", startingTrack: "absolute_beginner", reducedMotion: true });
} finally {
  await vite.close();
}

const first = lessons[0];
const today = new Date().toISOString().slice(0, 10);
const preservedStorage = {
  emg_interview_checked_v1: JSON.stringify(["kept-interview-question"]),
  emg_workplace_checklists_v1: JSON.stringify({ keptTemplate: [0] }),
  emg_career_checklist_v1: JSON.stringify({ keptCareer: [1] }),
  emg_mistakes_log_v1: "[]",
};
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const report = [];

async function newSession(width, theme, route = `lesson/${first.id}`) {
  const context = await browser.newContext({ viewport: { width, height: 960 }, colorScheme: theme });
  await context.addInitScript(({ state, theme, preserved, today }) => {
    if (sessionStorage.getItem("zerosum-practice-suite-seeded")) return;
    sessionStorage.setItem("zerosum-practice-suite-seeded", "1");
    localStorage.setItem("emg_academy_v1", JSON.stringify(state));
    localStorage.setItem("zerosum_theme_v1", theme);
    for (const [key, value] of Object.entries(preserved)) localStorage.setItem(key, value);
    localStorage.setItem("emg_question_variants_v1", "{}");
    localStorage.setItem("emg_skipped_unlocks_v1", "{}");
    localStorage.setItem("emg_daily_v1", JSON.stringify({ days: { [today]: { minutes: 7, lessons: 0, reviews: 0, exam: 0 } }, streak: 0, lastDay: "" }));
  }, { state: seed, theme, preserved: preservedStorage, today });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  // All exercises must remain functional without any external network service.
  await page.route("https://**/*", route => route.abort());
  await page.goto(`${base}/#${route}`, { waitUntil: "domcontentloaded" });
  return { page, context, errors };
}

async function stage(page, number) {
  const nav = page.getByRole("navigation", { name: "خطوات الدرس" });
  await nav.waitFor();
  await nav.getByRole("button", { name: new RegExp(`^${number} `) }).click();
}

async function academy(page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem("emg_academy_v1")));
}

async function waitAttempts(page, count) {
  await page.waitForFunction(({ skillId, count }) => JSON.parse(localStorage.getItem("emg_academy_v1"))?.skillProgress?.[skillId]?.attempts?.length === count, { skillId: first.skillId, count });
}

async function selectedQuestion(page) {
  return page.evaluate(async () => {
    const { ALL_AVAILABLE_LESSONS } = await import("/src/data/curriculumIndex.ts");
    const { getQuestionVariants } = await import("/src/utils/questionPicker.ts");
    const node = document.querySelector('[data-testid="solo-question"]');
    const contextId = node.dataset.contextId;
    const lesson = ALL_AVAILABLE_LESSONS.find(item => item.soloTasks.some(task => task.contextId === contextId));
    const slot = lesson.soloTasks.findIndex(task => task.contextId === contextId);
    return getQuestionVariants(lesson, slot).find(question => question.id === node.dataset.questionId);
  });
}

async function fillEntry(page, lines) {
  const editor = page.getByTestId("practice-entry-editor");
  for (let index = await editor.getByTestId("practice-entry-row").count(); index < lines.length; index++) await editor.getByRole("button", { name: "إضافة سطر", exact: true }).click();
  for (const [index, line] of lines.entries()) {
    const row = editor.getByTestId("practice-entry-row").nth(index);
    await row.getByRole("button", { name: `اختر حساب السطر ${index + 1}`, exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "اختر الحساب", exact: true });
    await dialog.getByRole("textbox", { name: "بحث عن حساب", exact: true }).fill(line.account);
    await dialog.getByRole("button", { name: new RegExp(`^${line.account}\\s`) }).first().click();
    await row.getByRole("textbox", { name: `${line.side === "debit" ? "مدين" : "دائن"} السطر ${index + 1}`, exact: true }).fill(String(line.amount));
  }
  await editor.getByRole("button", { name: "تحقق من الإجابة", exact: true }).click();
}

async function answer(page, question, correct = true) {
  const box = page.getByTestId("solo-question");
  if (question.type === "mcq") {
    await box.getByRole("button").filter({ hasText: question.options.find(option => option.isCorrect === correct).labelAr }).first().click();
  } else if (question.type === "numeric") {
    await box.locator("#solo-typed-answer").fill(String(question.correctValue + (correct ? 0 : 5)));
    await box.getByRole("button", { name: "تحقق من الإجابة", exact: true }).click();
  } else if (await page.getByTestId("practice-entry-editor").count()) {
    await fillEntry(page, question.correctLines);
  } else {
    await box.locator("#solo-typed-answer").fill(question.correctLines.map(line => `${line.account} | ${line.side} | ${line.amount}`).join("\n"));
    await box.getByRole("button", { name: "تحقق من الإجابة", exact: true }).click();
  }
}

async function noOverflow(page, width) {
  const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, direction: document.documentElement.dir }));
  assert.equal(dimensions.viewport, width);
  assert.equal(dimensions.document, width, `Page overflows: ${JSON.stringify(dimensions)}`);
  assert.equal(dimensions.direction, "rtl");
}

async function feedbackVisible(page) {
  for (const label of ["إنت غلطت فين؟", "ليه ده خطأ شائع؟", "فكّر فيها إزاي صح؟", "الإجابة الصحيحة"]) await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "حاول تاني", exact: true })).toBeVisible();
}

try {
  for (const width of [390, 1280]) for (const theme of ["light", "dark"]) {
    const { page, context, errors } = await newSession(width, theme);
    try {
      await stage(page, 3);
      await expect(page.getByTestId("guided-practice")).toHaveCount(2);
      const guided = page.getByTestId("guided-practice");
      for (const [index, task] of first.guidedTasks.entries()) {
        await expect(guided.nth(index).getByText(/تدريب موجّه/).first()).toBeVisible();
        await guided.nth(index).getByText(task.options.find(option => option.isCorrect).labelAr, { exact: true }).click();
      }
      await page.waitForTimeout(300);
      assert.equal((await academy(page)).skillProgress[first.skillId]?.attempts?.length ?? 0, 0, "Guided exercise incorrectly recorded mastery");
      await stage(page, 4);
      await expect(page.getByTestId("solo-task-tab")).toHaveCount(6);
      const ledgerBefore = (await academy(page)).journalEntries;
      for (let slot = 0; slot < 6; slot++) {
        if (slot) await page.getByTestId("solo-task-tab").nth(slot).click();
        const question = await selectedQuestion(page);
        if (slot === 2) {
          await expect(page.getByTestId("practice-entry-editor")).toBeVisible();
          await expect(page.getByTestId("practice-entry-row")).toHaveCount(2);
          assert.equal(await page.getByTestId("solo-question").locator("textarea").count(), 0, "Entry exercise must not be an MCQ or plain textarea");
          await noOverflow(page, width);
          const appearance = await page.getByTestId("practice-entry-row").first().locator("input").first().evaluate(input => ({ background: getComputedStyle(input).backgroundColor, color: getComputedStyle(input).color }));
          assert.notEqual(appearance.background, appearance.color);
          if (theme === "dark") assert.notEqual(appearance.background, "rgb(255, 255, 255)");
          await page.screenshot({ path: `/tmp/zerosum-practice-${width}-${theme}.png`, fullPage: true });
        }
        await answer(page, question);
        await waitAttempts(page, slot + 1);
        const progress = (await academy(page)).skillProgress[first.skillId];
        assert.equal(progress.status === "demonstrated_competence", slot >= 1, "Mastery must occur at 2 contexts, not after all 6");
        await noOverflow(page, width);
      }
      const completed = await academy(page);
      assert.deepEqual(completed.skillProgress[first.skillId].attempts.map(item => item.type), ["theory", "theory", "entry", "entry", "numeric", "scenario"]);
      assert.equal(new Set(completed.skillProgress[first.skillId].attempts.map(item => item.contextId)).size, 6);
      assert.ok(first.soloTasks.every(task => completed.reviewQueueIds.includes(task.contextId)));
      assert.deepEqual(completed.journalEntries, ledgerBefore, "Lesson practice changed real journal entries");
      assert.deepEqual(completed.customAccounts, seed.customAccounts, "Lesson practice changed real chart of accounts");
      const stores = await page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
      for (const [key, value] of Object.entries(preservedStorage)) assert.equal(stores[key], value, `Unrelated storage changed: ${key}`);
      assert.ok(JSON.parse(stores.emg_daily_v1).days[today].minutes >= 7);
      assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), theme);
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.getByRole("navigation", { name: "خطوات الدرس" }).waitFor();
      assert.deepEqual((await academy(page)).skillProgress[first.skillId].attempts.map(item => item.type), ["theory", "theory", "entry", "entry", "numeric", "scenario"]);
      assert.deepEqual(errors, []);
      report.push({ width, theme, rtl: true, guided: 2, independentAttempts: 6, masteryAt: 2, persistedTypes: true, ledgerUntouched: true, externalServicesRequired: false, pageErrors: errors.length });
      console.log(`PASS ${width}px ${theme}: 2 guided / 6 typed attempts / mastery at 2 / storage and ledger intact.`);
    } finally {
      await context.close();
    }

    const wrong = await newSession(width, theme);
    try {
      const page = wrong.page;
      await stage(page, 4);
      await answer(page, await selectedQuestion(page), false);
      await feedbackVisible(page);
      await page.getByTestId("solo-task-tab").nth(2).click();
      const entry = await selectedQuestion(page);
      const cases = [
        { name: /حساب غلط/, lines: entry.correctLines.map((line, index) => index ? line : { ...line, account: line.account === "1040" ? "1050" : "1040" }) },
        { name: /جانب مقلوب/, lines: entry.correctLines.map(line => ({ ...line, side: line.side === "debit" ? "credit" : "debit" })) },
        { name: /مبلغ ناقص/, lines: entry.correctLines.map((line, index) => index ? line : { ...line, amount: line.amount - 1 }) },
      ];
      for (const item of cases) {
        await fillEntry(page, item.lines);
        await feedbackVisible(page);
        await expect(page.getByTestId("practice-feedback")).toContainText(item.name);
        await expect(page.getByTestId("practice-correct-answer").locator("tbody tr")).toHaveCount(entry.correctLines.length);
        await page.getByRole("button", { name: "حاول تاني", exact: true }).click();
      }
      await page.getByTestId("solo-task-tab").nth(4).click();
      await answer(page, await selectedQuestion(page), false);
      await feedbackVisible(page);
      await expect(page.getByTestId("practice-calculation-steps")).toContainText("20,000.00");
      await expect(page.getByTestId("practice-calculation-steps")).toContainText("6,000.00");
      await page.getByTestId("solo-task-tab").nth(5).click();
      await answer(page, await selectedQuestion(page), false);
      await feedbackVisible(page);
      await noOverflow(page, width);
      assert.deepEqual(wrong.errors, []);
      console.log(`PASS ${width}px ${theme}: canonical feedback for all four types and account / side / amount diagnostics.`);
    } finally {
      await wrong.context.close();
    }

    const assisted = await newSession(width, theme);
    try {
      const page = assisted.page;
      await stage(page, 4);
      await page.getByRole("button", { name: "استخدم تلميح (تُحسب كتدريب فقط)", exact: true }).click();
      await answer(page, await selectedQuestion(page));
      await waitAttempts(page, 1);
      await page.getByTestId("solo-task-tab").nth(1).click();
      await page.getByRole("button", { name: "إظهار الإجابة (تُحسب كتدريب فقط)", exact: true }).click();
      await answer(page, await selectedQuestion(page));
      await waitAttempts(page, 2);
      let progress = (await academy(page)).skillProgress[first.skillId];
      assert.equal(progress.demonstratedContextIds.length, 0);
      assert.notEqual(progress.status, "demonstrated_competence");
      assert.equal(progress.attempts[0].usedHint, true);
      assert.equal(progress.attempts[1].revealedAnswer, true);
      for (const slot of [2, 3]) {
        await page.getByTestId("solo-task-tab").nth(slot).click();
        await answer(page, await selectedQuestion(page));
        await waitAttempts(page, slot + 1);
        progress = (await academy(page)).skillProgress[first.skillId];
        assert.equal(progress.status === "demonstrated_competence", slot === 3);
      }
      assert.deepEqual(assisted.errors, []);
      console.log(`PASS ${width}px ${theme}: hint / reveal excluded; two unassisted entry contexts prove mastery.`);
    } finally {
      await assisted.context.close();
    }

    const target = lessons.at(-1);
    const previous = lessons.at(-2);
    const skip = await newSession(width, theme, `lesson/${target.id}`);
    try {
      const page = skip.page;
      await expect(page.getByTestId("lesson-preview")).toBeVisible();
      await expect(page.getByTestId("preview-skip-note")).toContainText("5 أسئلة");
      await page.getByTestId("preview-skip-btn").click();
      await expect(page.getByTestId("skip-intro")).toContainText(previous.titleAr);
      await expect(page.getByTestId("skip-intro")).toContainText("4 من 5");
      for (let index = 0; index < 5; index++) {
        await page.getByText(new RegExp(`تحدّي فتح الدرس.*${index + 1}/5`)).waitFor();
        const task = previous.soloTasks[index];
        const box = page.getByTestId("skip-question");
        if (task.type === "entry") {
          await box.locator("#skip-answer").fill(task.correctLines.map(line => `${line.account} | ${line.side} | ${line.amount}`).join("\n"));
          await box.getByRole("button", { name: "تحقق من الإجابة", exact: true }).click();
        } else if (task.type === "numeric") {
          await box.locator("#skip-answer").fill(String(task.correctValue));
          await box.getByRole("button", { name: "تحقق من الإجابة", exact: true }).click();
        } else {
          await box.getByText(task.options.find(option => option.isCorrect).labelAr, { exact: true }).click();
        }
      }
      await page.getByRole("navigation", { name: "خطوات الدرس" }).waitFor();
      await expect(page).toHaveURL(new RegExp(`#lesson/${target.id}$`));
      const unlocks = await page.evaluate(() => JSON.parse(localStorage.getItem("emg_skipped_unlocks_v1")));
      assert.equal(unlocks[target.id].testedLessonId, previous.id);
      assert.notEqual(unlocks[target.id].passed, false);
      assert.equal((await academy(page)).skillProgress[previous.skillId], undefined, "Skip test must not grant previous-lesson mastery");
      await noOverflow(page, width);
      assert.deepEqual(skip.errors, []);
      console.log(`PASS ${width}px ${theme}: any locked lesson opens through exactly 5 questions from N-1 without granting mastery.`);
    } finally {
      await skip.context.close();
    }
  }
  fs.writeFileSync("/tmp/zerosum-practice-ui-report.json", JSON.stringify(report, null, 2));
  console.table(report);
  console.log("PASS: responsive light/dark RTL flows, persistent types, strict mastery, all feedback modes, chart picker, unchanged ledger, daily storage, and 5-question skip integration.");
} finally {
  await browser.close();
}