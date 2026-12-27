import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";
import { examPortfolioFixtures } from "./exam-portfolio-fixtures.mjs";

const base = process.env.ZEROSUM_PREVIEW_URL ?? "http://127.0.0.1:5173";
const server = await createServer({ logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: { port: 24684 } }, appType: "custom" });
let fixture;
let expectedPortfolio;
try {
  fixture = await examPortfolioFixtures(server);
  expectedPortfolio = (await server.ssrLoadModule("/src/services/portfolioService.ts")).buildPortfolioData(fixture.trained, fixture.daily);
} finally { await server.close(); }

const keyFields = { emg_academy_v1: "appState", emg_interview_checked_v1: "interviewCheckedIds", emg_workplace_checklists_v1: "workplaceChecklists", emg_career_checklist_v1: "careerChecklists", emg_question_variants_v1: "questionVariants", emg_skipped_unlocks_v1: "skippedUnlocks", emg_mistakes_log_v1: "mistakesLog", emg_daily_v1: "dailyProgress" };
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const reports = [];
const money = value => new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value / 100);

async function createSession(width, theme, state = fixture.trained) {
  const context = await browser.newContext({ viewport: { width, height: 960 }, colorScheme: theme, acceptDownloads: true });
  await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
  await context.route("https://**/*", route => route.abort());
  await context.addInitScript(({ state, auxiliary, theme }) => {
    if (!sessionStorage.getItem("zerosum-exam-suite-seeded")) {
      sessionStorage.setItem("zerosum-exam-suite-seeded", "1");
      localStorage.setItem("emg_academy_v1", JSON.stringify(state));
      for (const [key, value] of Object.entries(auxiliary)) localStorage.setItem(key, JSON.stringify(value));
    }
    localStorage.setItem("zerosum_theme_v1", theme);
    const realNow = Date.now.bind(Date);
    window.__examClockOffset = 0;
    Date.now = () => realNow() + window.__examClockOffset;
    window.print = () => { window.__printCalls = (window.__printCalls ?? 0) + 1; };
  }, { state, auxiliary: fixture.auxiliary, theme });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(`${base}/#profile/progress`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("final-exam-panel").waitFor();
  return { page, context, errors };
}

const readState = page => page.evaluate(() => JSON.parse(localStorage.getItem("emg_academy_v1")));

async function layout(page, width) {
  const value = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth, dir: document.documentElement.dir, theme: document.documentElement.dataset.theme }));
  assert.equal(value.width, width);
  assert.equal(value.scroll, width, `Horizontal overflow: ${JSON.stringify(value)}`);
  assert.equal(value.dir, "rtl");
  return value;
}

async function selectQuestion(page, index) {
  const number = page.getByTestId("exam-number").nth(index);
  await number.click();
  await expect(number).toHaveAttribute("aria-current", "step");
  return page.getByTestId("exam-current-question").getAttribute("data-question-id");
}

async function answerCurrent(page, correct = true) {
  const option = await page.evaluate(async correct => {
    const { EXAM_BANK } = await import("/src/data/exam-bank.ts");
    const id = document.querySelector('[data-testid="exam-current-question"]').dataset.questionId;
    const question = EXAM_BANK.find(item => item.id === id);
    return question.options[correct ? question.correctIndex : (question.correctIndex + 1) % question.options.length];
  }, correct);
  await page.getByTestId("exam-current-question").getByRole("radio").filter({ has: page.getByText(option, { exact: true }) }).click();
}

async function exitExam(page) {
  await page.getByTestId("exam-exit").click();
  await expect(page.getByTestId("exam-confirm")).toContainText("هتخسر تقدمك في الامتحان — تخرج؟");
  await page.getByTestId("exam-confirm-action").click();
  await page.getByTestId("final-exam-session").waitFor({ state: "detached" });
}

async function openPortfolio(page) {
  const waiting = page.waitForEvent("popup");
  await page.getByTestId("portfolio-export").click();
  const popup = await waiting;
  await popup.waitForFunction(() => window.__printCalls >= 1, null, { timeout: 15000 });
  return popup;
}

try {
  for (const width of [390, 1280]) for (const theme of ["light", "dark"]) {
    const { page, context, errors } = await createSession(width, theme);
    try {
      assert.equal((await layout(page, width)).theme, theme);
      await expect(page.getByText("اختبار المراجعة الشامل (10 أسئلة)", { exact: true })).toHaveCount(0);
      const protectedState = await readState(page);
      const oldAuxiliary = await page.evaluate(keys => Object.fromEntries(keys.map(key => [key, JSON.parse(localStorage.getItem(key))])), Object.keys(fixture.auxiliary));

      await page.getByTestId("exam-start").click();
      await expect(page.getByTestId("exam-number")).toHaveCount(45);
      await expect(page.getByTestId("exam-timer")).toContainText("60:00");
      const timerPosition = await page.getByTestId("exam-timer").boundingBox();
      assert.ok(timerPosition.x < width / 2, "Timer is not at the top-left");
      await expect(page.getByTestId("exam-timer")).not.toContainText("60:00", { timeout: 4000 });
      await answerCurrent(page);
      await expect(page.getByTestId("exam-number").first()).toHaveAttribute("data-answered", "true");
      await layout(page, width);
      await page.evaluate(() => { location.hash = "#journey"; });
      await expect(page.getByTestId("exam-confirm")).toContainText("هتخسر تقدمك في الامتحان — تخرج؟");
      await expect(page).toHaveURL(/#profile\/progress$/);
      await page.getByRole("button", { name: "كمّل الامتحان", exact: true }).click();
      await expect(page.getByTestId("exam-answered-count")).toContainText("1 / 45");
      await exitExam(page);
      assert.equal((await readState(page)).examResults.length, 0, "Abandoned exam saved a result");

      await page.getByTestId("exam-start").click();
      const paperIds = [];
      for (let index = 0; index < 45; index++) {
        paperIds.push(await selectQuestion(page, index));
        await answerCurrent(page, index < 38);
        if (index % 9 === 0) await layout(page, width);
      }
      await expect(page.locator('[data-testid="exam-number"][data-answered="true"]')).toHaveCount(45);
      await page.getByTestId("exam-submit").click();
      await expect(page.getByTestId("exam-result")).toBeVisible();
      await page.waitForFunction(() => JSON.parse(localStorage.getItem("emg_academy_v1"))?.examResults?.length === 1);
      const completed = await readState(page);
      const result = completed.examResults[0];
      assert.equal(result.score, 38); assert.equal(result.total, 45); assert.equal(result.percent, 38 / 45 * 100); assert.equal(result.passed, true);
      assert.equal(Object.values(result.byLevel).reduce((sum, row) => sum + row.correct, 0), 38);
      assert.equal(Object.values(result.byLevel).reduce((sum, row) => sum + row.total, 0), 45);
      assert.deepEqual(new Set(completed.examLastQuestionIds), new Set(paperIds));
      assert.deepEqual(completed.skillProgress, protectedState.skillProgress);
      assert.deepEqual(completed.journalEntries, protectedState.journalEntries);
      assert.deepEqual(completed.simulatorState, protectedState.simulatorState);
      await expect(page.getByTestId("exam-level-results").locator("tbody tr")).toHaveCount(9);
      await expect(page.getByTestId("exam-result").locator('a[href^="#lesson/"]')).toHaveCount(3);
      await expect(page.getByTestId("last-exam-summary")).toContainText("84%");
      await page.getByRole("button", { name: "انسخ نتيجتي", exact: true }).click();
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(copied, /^ZeroSum — امتحان شامل: 38\/45 \(84%\) — ناجح — \d{2}\/\d{2}\/\d{4}$/);
      await expect(page.getByTestId("exam-retake")).toBeDisabled();
      await expect(page.getByTestId("exam-cooldown")).toHaveText("جرب تاني بكره");
      await layout(page, width);
      await page.reload({ waitUntil: "domcontentloaded" });
      await expect(page.getByTestId("exam-start")).toBeDisabled();
      await page.getByTestId("exam-start").dispatchEvent("click");
      await expect(page.getByTestId("final-exam-session")).toHaveCount(0);
      assert.equal((await readState(page)).examResults.length, 1);
      await expect(page.getByTestId("exam-cooldown")).toHaveText("جرب تاني بكره");

      await page.evaluate(() => { window.__examClockOffset = 86400001; window.dispatchEvent(new Event("focus")); });
      await page.getByTestId("exam-start").click();
      const nextPaperIds = [];
      for (let index = 0; index < 45; index++) nextPaperIds.push(await selectQuestion(page, index));
      assert.equal(nextPaperIds.filter(id => paperIds.includes(id)).length, 0, "Retake reused the previous paper");
      await exitExam(page);
      assert.equal((await readState(page)).examResults.length, 1);

      await page.getByTestId("exam-start").click();
      await answerCurrent(page);
      await page.getByTestId("exam-submit").click();
      await expect(page.getByTestId("exam-confirm")).toContainText("فيه 44 أسئلة من غير إجابة — تسلّم؟");
      await page.getByRole("button", { name: "كمّل الامتحان", exact: true }).click();
      await page.evaluate(() => { window.__examClockOffset += 3601000; });
      await expect(page.getByTestId("final-exam-session")).toHaveCount(0, { timeout: 5000 });
      await page.waitForFunction(() => JSON.parse(localStorage.getItem("emg_academy_v1"))?.examResults?.length === 2);
      const timed = (await readState(page)).examResults.at(-1);
      assert.equal(timed.score, 1); assert.equal(timed.total, 45); assert.equal(timed.percent, 1 / 45 * 100); assert.equal(timed.passed, false); assert.equal(timed.durationSec, 3600);
      for (const [key, expected] of Object.entries(oldAuxiliary)) assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key), expected, `Exam changed unrelated ${key}`);

      const popup = await openPortfolio(page);
      await expect(popup).toHaveTitle(/^zerosum-portfolio-\d{4}-\d{2}-\d{2}$/);
      assert.equal(await popup.locator("[data-section]").count(), 6);
      await expect(popup.locator("[data-task-id]")).toHaveCount(18);
      for (let index = 0; index < 18; index++) {
        const row = popup.locator("[data-task-id]").nth(index);
        assert.equal(await row.getAttribute("data-task-id"), fixture.tasks[index].id);
        assert.equal((await row.locator("td").nth(2).textContent()).trim(), index < 3 ? "مكتملة" : "لم تكتمل");
        assert.equal(Number(await row.locator("td").nth(3).textContent()), expectedPortfolio.taskRows[index].postedCount);
      }
      await expect(popup.locator('[data-section="summary"]')).toContainText("3 / 18");
      await expect(popup.locator('[data-section="summary"] bdi').filter({ hasText: /^3 \/ 18$/ })).toHaveAttribute("dir", "ltr");
      await expect(popup.locator('[data-section="summary"]')).toContainText("4 / 52");
      await expect(popup.locator('[data-section="summary"]')).toContainText("3.08");
      await expect(popup.locator('[data-section="trial-balance"]')).toContainText(money(expectedPortfolio.trialBalance.balancesDebitMinor));
      await expect(popup.locator('[data-section="statements"]')).toContainText(money(expectedPortfolio.balanceSheet.totalAssetsMinor));
      const fonts = await popup.evaluate(async () => { await document.fonts.ready; return { dir: document.documentElement.dir, family: getComputedStyle(document.body).fontFamily, faces: [...document.fonts].map(font => ({ status: font.status, weight: font.weight })) }; });
      assert.equal(fonts.dir, "rtl"); assert.ok(fonts.family.includes("IBM Plex Sans Arabic")); assert.equal(fonts.faces.length, 2); assert.ok(fonts.faces.every(font => font.status === "loaded"));
      const pdf = await popup.pdf({ format: "A4", printBackground: true, path: `/tmp/zerosum-portfolio-${width}-${theme}.pdf` });
      assert.equal(pdf.subarray(0, 4).toString(), "%PDF"); assert.ok(pdf.length < 5 * 1024 * 1024);
      if (width === 390 && theme === "light") {
        fs.mkdirSync("tests/artifacts", { recursive: true });
        await popup.setViewportSize({ width: 1000, height: 1100 });
        await popup.locator('[data-section="summary"]').screenshot({ path: "tests/artifacts/portfolio-print-proof.png" });
      }
      await popup.close();

      const csvWaiting = page.waitForEvent("download");
      const csvOk = await page.evaluate(async () => {
        const { toCsv, downloadCsv, formatCsvMoney } = await import("/src/utils/csvExport.ts");
        const state = JSON.parse(localStorage.getItem("emg_academy_v1"));
        return downloadCsv("zerosum-simulator-verified.csv", toCsv({ headers: ["رقم", "بيان", "مدين", "دائن"], rows: state.simulatorState.entries.map(entry => [entry.entryNumber, entry.description, formatCsvMoney(entry.totalDebitMinor), formatCsvMoney(entry.totalCreditMinor)]), numericColumns: [2, 3] }));
      });
      assert.equal(csvOk, true);
      const csvDownload = await csvWaiting;
      const csvText = fs.readFileSync(await csvDownload.path(), "utf8");
      assert.equal(csvDownload.suggestedFilename(), "zerosum-simulator-verified.csv"); assert.ok(csvText.startsWith("\uFEFF")); assert.ok(csvText.includes("محاكي EMG Trading"));

      await page.evaluate(() => { location.hash = "#profile/backup"; });
      const backupWaiting = page.waitForEvent("download");
      await page.getByRole("button", { name: "تصدير نسخة احتياطية JSON", exact: true }).click();
      const backupDownload = await backupWaiting;
      const backupText = fs.readFileSync(await backupDownload.path(), "utf8");
      const payload = JSON.parse(backupText);
      assert.equal(payload.appState.examResults.length, 2);
      for (const field of Object.values(keyFields)) assert.ok(payload[field] !== undefined, `Backup field missing: ${field}`);
      await page.evaluate(({ payload, keys }) => {
        const changed = { ...payload.appState, learnerName: "بيانات مؤقتة للاختبار", examResults: [], examLastQuestionIds: [] };
        localStorage.setItem("emg_academy_v1", JSON.stringify(changed));
        for (const key of keys) if (key !== "emg_academy_v1") localStorage.setItem(key, key === "emg_interview_checked_v1" || key === "emg_mistakes_log_v1" ? "[]" : key === "emg_daily_v1" ? JSON.stringify({ days: {}, streak: 0, lastDay: "" }) : "{}");
      }, { payload, keys: Object.keys(keyFields) });
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.getByLabel("اختيار ملف نسخة احتياطية JSON").setInputFiles({ name: "verified-backup.json", mimeType: "application/json", buffer: Buffer.from(backupText) });
      await page.getByRole("button", { name: "استعادة هذه النسخة (يستبدل البيانات الحالية)", exact: true }).click();
      await page.waitForFunction(expected => JSON.parse(localStorage.getItem("emg_academy_v1"))?.learnerName === expected, payload.appState.learnerName);
      for (const [key, field] of Object.entries(keyFields)) assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key), payload[field], `UI restore lost ${key}`);
      await layout(page, width);

      await page.getByRole("button", { name: "مسح كل التقدّم والبدء من الصفر", exact: true }).click();
      await expect(page.getByText("تحذير نهائي قبل المسح", { exact: true })).toBeVisible();
      assert.equal((await readState(page)).examResults.length, 2, "First reset step cleared data");
      const reset = page.getByRole("button", { name: "تأكيد المسح النهائي", exact: true });
      await expect(reset).toBeDisabled();
      await page.locator("#emg-reset-confirm-input").fill("خطأ");
      await expect(reset).toBeDisabled();
      await page.locator("#emg-reset-confirm-input").fill("امسح");
      await expect(reset).toBeEnabled();
      await reset.click();
      await page.waitForFunction(() => {
        const state = JSON.parse(localStorage.getItem("emg_academy_v1") || "null");
        return !state || ((state.examResults?.length ?? 0) === 0 && !state.onboardingCompleted);
      });
      for (const key of Object.keys(fixture.auxiliary)) assert.equal(await page.evaluate(key => localStorage.getItem(key), key), null, `Reset left ${key}`);
      assert.deepEqual(errors, []);
      reports.push({ width, theme, rtl: true, examScore: 38, percentExact: true, cooldownEnforced: true, retakeDifferentQuestions: 45, timedAutoSubmit: true, eightKeyBackupRoundtrip: true, csvDownloaded: true, twoStepReset: true, portfolioBytes: pdf.length, connectedArabicFonts: true, pageErrors: errors.length });
      console.log(`PASS ${width}px ${theme}: 45-Q exam, score 38/45, exit guards, timer expiry, cooldown, distinct retake, 8-key UI backup, CSV, reset, and native PDF ${pdf.length} bytes.`);
    } finally { await context.close(); }

    const empty = await createSession(width, theme, fixture.initial);
    try {
      const popup = await openPortfolio(empty.page);
      await expect(popup.locator("[data-section]")).toHaveCount(1);
      await expect(popup.getByTestId("portfolio-empty")).toHaveText("لسه مفيش مهام مكتملة");
      await expect(popup.locator("[data-task-id]")).toHaveCount(0);
      const pdf = await popup.pdf({ format: "A4", printBackground: true });
      assert.ok(pdf.length < 5 * 1024 * 1024);
      await popup.close();
      assert.deepEqual(empty.errors, []);
    } finally { await empty.context.close(); }
  }
  fs.writeFileSync("/tmp/zerosum-exam-portfolio-ui.json", JSON.stringify(reports, null, 2));
  console.table(reports);
  console.log("PASS: all four responsive/theme/RTL configurations and empty-portfolio behavior.");
} finally { await browser.close(); }