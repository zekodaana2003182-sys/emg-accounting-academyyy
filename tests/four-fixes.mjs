import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { chromium, expect } from "@playwright/test";
import { examPortfolioFixtures } from "./exam-portfolio-fixtures.mjs";

const base = process.env.ZEROSUM_PREVIEW_URL ?? "http://127.0.0.1:5173";
const preservation = JSON.parse(fs.readFileSync("tests/four-fixes-preservation.json", "utf8"));
const sha = value => createHash("sha256").update(value).digest("hex");
function verifyPreservation() {
  for (const [file, expected] of Object.entries(preservation.protectedFiles)) {
    assert.ok(fs.existsSync(file), `Original file deleted: ${file}`);
    assert.equal(sha(fs.readFileSync(file)), expected, `Out-of-scope original changed: ${file}`);
  }
  for (const [file, expected] of Object.entries(preservation.protectedFunctions)) {
    const text = fs.readFileSync(file, "utf8");
    const ast = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith("tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const nodes = {};
    for (const node of ast.statements) {
      if (ts.isFunctionDeclaration(node) && node.name) nodes[node.name.text] = node;
      if (ts.isVariableStatement(node)) for (const declaration of node.declarationList.declarations) if (ts.isIdentifier(declaration.name)) nodes[`const:${declaration.name.text}`] = node;
    }
    for (const [name, rule] of Object.entries(expected)) {
      const node = nodes[name];
      assert.ok(node, `Unrelated function/constant removed: ${file} ${name}`);
      if (rule.sha256) assert.equal(sha(node.getText(ast)), rule.sha256, `Unrelated behavior changed: ${file} ${name}`);
      if (rule.preReturn) {
        const statements = node.body.statements.filter(statement => !ts.isReturnStatement(statement) && !(name === "CompanySimulator" && ts.isIfStatement(statement) && statement.expression.getText(ast) === "!started")).map(statement => sha(statement.getText(ast)));
        let cursor = 0;
        for (const hash of rule.preReturn) { const index = statements.indexOf(hash, cursor); assert.ok(index >= cursor, `Historical accounting, switch logic or unrelated behavior changed: ${file} ${name}`); cursor = index + 1; }
      }
    }
    const colors = [...new Set(text.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [])].sort();
    assert.deepEqual(colors, preservation.originalHexLiterals[file], `Original palette changed: ${file}`);
  }
}
verifyPreservation();

globalThis.window = { localStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} } };
const server = await createServer({ logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: { port: 24688 } }, appType: "custom" });
let fixture;
let lessonRows;
let seed;
let permissions;
let labels;
let skipPools;
try {
  fixture = await examPortfolioFixtures(server);
  const { ALL_AVAILABLE_LESSONS: lessons, CURRICULUM_BLUEPRINT_BY_ID } = await server.ssrLoadModule("/src/data/curriculumIndex.ts");
  const { getLessonPrerequisite, getLessonUnlock } = await server.ssrLoadModule("/src/utils/lessonUnlock.ts");
  const { createInitialState } = await server.ssrLoadModule("/src/services/dataRepository.ts");
  const { getQuestionVariants, pickSkipChallengeQuestions } = await server.ssrLoadModule("/src/utils/questionPicker.ts");
  const { ROLE_PERMISSIONS_MATRIX, PERMISSION_LABELS } = await server.ssrLoadModule("/src/config/emgConfig.ts");
  const TrainingTaxStatus = (await server.ssrLoadModule("/src/components/common/TrainingTaxStatus.tsx")).default;
  permissions = ROLE_PERMISSIONS_MATRIX;
  labels = PERMISSION_LABELS;
  assert.equal(permissions.STUDENT.canEditTax, false, "Do not grant student rate/treatment editing");
  const tax = { ...createInitialState().taxConfig, enabled: false, defaultRatePercent: 14 };
  const text = () => renderToStaticMarkup(React.createElement(TrainingTaxStatus, { taxConfig: tax, isEn: false })).replace(/<[^>]+>/g, "");
  assert.equal(text(), "مطفأة");
  tax.enabled = true;
  assert.equal(text(), "مفعّلة (14%)");
  tax.defaultRatePercent = 14.5;
  assert.equal(text(), "مفعّلة (14.5%)");
  tax.enabled = false;
  assert.equal(text(), "مطفأة");
  const initial = createInitialState();
  initial.startingTrack = "absolute_beginner";
  assert.equal(lessons.length, 52);
  assert.equal(getLessonPrerequisite(lessons[0], lessons), null);
  skipPools = {};
  lessonRows = lessons.slice(1).map((lesson, index) => {
    const previous = lessons[index];
    const actual = getLessonPrerequisite(lesson, lessons);
    const access = getLessonUnlock(lesson.id, initial);
    assert.equal(actual.id, previous.id);
    assert.equal(getLessonPrerequisite(lesson, [...lessons].reverse()).id, previous.id);
    assert.equal(access.previousLesson.id, previous.id);
    assert.ok(access.reasonAr.includes(`درس ${previous.order}`) && access.reasonAr.includes(previous.titleAr));
    assert.equal(pickSkipChallengeQuestions(actual).questions.length, 5);
    const old = preservation.prerequisitesBefore.find(row => row.id === lesson.id);
    assert.deepEqual(lesson.prerequisites, old.prerequisites);
    assert.deepEqual(CURRICULUM_BLUEPRINT_BY_ID.get(lesson.id).prerequisiteIds, old.blueprintPrerequisiteIds);
    skipPools[previous.id] = previous.soloTasks.flatMap((_, slot) => getQuestionVariants(previous, slot).map(question => question.scenarioAr));
    return { id: lesson.id, order: lesson.order, titleAr: lesson.titleAr, previousId: previous.id, previousOrder: previous.order, previousTitleAr: previous.titleAr, originalPrerequisiteIds: old.blueprintPrerequisiteIds };
  });
  assert.equal(lessonRows.length, 51);
  assert.equal(lessonRows[1].previousId, "lesson_0_daily_math");
  assert.deepEqual(lessonRows[1].originalPrerequisiteIds, ["lesson_0_profit_cash"]);
  for (const startingTrack of ["rusty_grad", "working_accountant"]) {
    const state = { ...initial, startingTrack };
    assert.equal(getLessonUnlock(lessons[2].id, state).unlocked, true, "Do not alter the accepted starting-track behavior");
  }
  seed = structuredClone(fixture.trained);
  Object.assign(seed, { demoRole: "STUDENT", startingTrack: "absolute_beginner", skillProgress: {}, completedLessonIds: [] });
  seed.taxConfig.enabled = false;
  seed.taxConfig.defaultRatePercent = 14;
  seed.simulatorState.taxSnapshot.enabled = false;
  assert.equal(seed.simulatorState.started, true);
} finally { await server.close(); }

const auxiliary = { ...fixture.auxiliary, emg_skipped_unlocks_v1: {} };
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const reports = [];
const normalize = value => value.replace(/\s+/g, " ").trim();

async function makePage(width, theme, initialState = seed) {
  const context = await browser.newContext({ viewport: { width, height: 960 }, colorScheme: theme });
  await context.route("https://**/*", route => route.abort());
  await context.addInitScript(({ state, auxiliary, theme }) => {
    if (!sessionStorage.getItem("four-fixes-seeded")) {
      sessionStorage.setItem("four-fixes-seeded", "1");
      localStorage.setItem("emg_academy_v1", JSON.stringify(state));
      for (const [key, value] of Object.entries(auxiliary)) localStorage.setItem(key, JSON.stringify(value));
    }
    localStorage.setItem("zerosum_theme_v1", theme);
  }, { state: initialState, auxiliary, theme });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(`${base}/#profile/backup`, { waitUntil: "domcontentloaded" });
  await page.getByRole("switch", { name: "تفعيل الضريبة التدريبية", exact: true }).waitFor();
  await page.waitForTimeout(1000);
  const token = await page.evaluate(() => { window.__fourFixesDocumentToken = `same-document-${Math.random()}`; return window.__fourFixesDocumentToken; });
  return { page, context, errors, token };
}

async function navigate(page, hash, token) {
  await page.evaluate(hash => { location.hash = hash; }, hash);
  assert.equal(await page.evaluate(() => window.__fourFixesDocumentToken), token, "Unexpected page refresh");
}
const stateOf = page => page.evaluate(() => JSON.parse(localStorage.getItem("emg_academy_v1")));

async function checkStatus(locator, enabled, rate = 14) {
  await expect(locator).toHaveAttribute("data-enabled", String(enabled));
  await expect(locator).toHaveAttribute("data-rate", String(rate));
  await expect(locator).toContainText(enabled ? `مفعّلة (${rate}%)` : "مطفأة");
  if (enabled) assert.ok(!(await locator.innerText()).includes("مطفأة"));
}

async function checkSimulator(page, enabled, rate, token, width, theme) {
  await navigate(page, "#lab/simulator", token);
  await checkStatus(page.getByTestId("impact-tax-status"), enabled, rate);
  await checkStatus(page.getByTestId("simulator-tax-status"), enabled, rate);
  assert.equal(await page.evaluate(() => window.__fourFixesDocumentToken), token);
  const dimensions = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth, dir: document.documentElement.dir, theme: document.documentElement.dataset.theme }));
  assert.equal(dimensions.width, width); assert.equal(dimensions.scroll, width); assert.equal(dimensions.dir, "rtl"); assert.equal(dimensions.theme, theme);
}

try {
  for (const width of [390, 1280]) for (const theme of ["light", "dark"]) {
    const { page, context, errors, token } = await makePage(width, theme);
    try {
      const accountingBefore = await stateOf(page);
      let toggleChecks = 0;
      for (const role of ["STUDENT", "REVIEWER", "INSTRUCTOR", "ADMIN", "OWNER"]) {
        await navigate(page, "#profile/backup", token);
        const roleSection = page.locator("section").filter({ has: page.getByRole("heading", { name: "معاينة صلاحيات الأدوار", exact: true }) });
        await roleSection.getByRole("button", { name: new RegExp(`^${role}\\b`) }).click();
        const row = page.getByTestId("tax-permission-row");
        await expect(row).toContainText(permissions[role].canEditTax ? "مسموح" : "مسموح للتدريب");
        assert.ok(!(await row.locator("td").last().innerText()).includes("ممنوع"));
        for (const [key, value] of Object.entries(permissions[role])) if (key !== "canEditTax") {
          const permissionRow = roleSection.getByRole("row").filter({ has: page.getByText(labels[key].ar, { exact: true }) });
          await expect(permissionRow.locator("td").last()).toHaveText(value ? "مسموح" : "ممنوع");
        }
        if (permissions[role].canEditTax) await expect(page.locator("#tax-rate")).toBeEnabled();
        else await expect(page.locator("#tax-rate")).toBeDisabled();
        for (const enabled of [true, false]) {
          const taxSwitch = page.getByRole("switch", { name: "تفعيل الضريبة التدريبية", exact: true });
          await expect(taxSwitch).toBeEnabled();
          await taxSwitch.click();
          await expect(taxSwitch).toHaveAttribute("aria-checked", String(enabled));
          await checkStatus(page.getByTestId("tax-settings-status"), enabled);
          await checkSimulator(page, enabled, 14, token, width, theme);
          await navigate(page, "#profile/backup", token);
          await page.waitForFunction(enabled => JSON.parse(localStorage.getItem("emg_academy_v1"))?.taxConfig?.enabled === enabled, enabled);
          toggleChecks++;
        }
      }
      await page.getByRole("switch", { name: "تفعيل الضريبة التدريبية", exact: true }).click();
      await page.locator("#tax-rate").fill("14.50");
      await page.getByRole("button", { name: "حفظ النسبة", exact: true }).click();
      await checkStatus(page.getByTestId("tax-settings-status"), true, 14.5);
      await checkSimulator(page, true, 14.5, token, width, theme);
      await page.getByRole("button", { name: /محوّل الأثر اللحظي/ }).click();
      await checkStatus(page.getByTestId("impact-drawer-tax-status"), true, 14.5);
      await page.getByRole("dialog", { name: "محوّل الأثر اللحظي", exact: true }).getByRole("button", { name: "إغلاق", exact: true }).first().click();
      await navigate(page, "#profile/backup", token);
      await page.locator("#tax-rate").fill("14.00");
      await page.getByRole("button", { name: "حفظ النسبة", exact: true }).click();
      await page.getByRole("switch", { name: "تفعيل الضريبة التدريبية", exact: true }).click();
      const roleSection = page.locator("section").filter({ has: page.getByRole("heading", { name: "معاينة صلاحيات الأدوار", exact: true }) });
      await roleSection.getByRole("button", { name: /^STUDENT\b/ }).click();
      await page.waitForTimeout(300);
      const accountingAfter = await stateOf(page);
      assert.deepEqual(accountingAfter.simulatorState, accountingBefore.simulatorState, "Status synchronization rewrote simulator accounting history");
      assert.deepEqual(accountingAfter.journalEntries, accountingBefore.journalEntries);
      assert.deepEqual(accountingAfter.skillProgress, accountingBefore.skillProgress);

      await navigate(page, "#journey", token);
      const lesson3 = lessonRows.find(row => row.order === 3);
      const homePrerequisite = page.locator(`[data-track-lesson-id="${lesson3.id}"]`).getByTestId("track-lesson-prerequisite");
      await expect(homePrerequisite).toHaveAttribute("data-prerequisite-id", lesson3.previousId);
      await expect(homePrerequisite).toContainText(`درس ${lesson3.previousOrder}`);
      await expect(homePrerequisite).toContainText(lesson3.previousTitleAr);
      await page.getByRole("button", { name: /عرض الـ.*52.*درس/ }).click();
      const level = page.getByRole("button", { name: /المستوى 1 / }).first();
      if (await level.getAttribute("aria-expanded") !== "true") await level.click();
      for (const row of lessonRows) {
        const reason = page.locator(`#lesson-${row.id}`).getByTestId("lock-reason");
        await expect(reason).toHaveAttribute("data-prerequisite-id", row.previousId);
        await expect(reason).toContainText(`درس ${row.previousOrder}`);
        await expect(reason).toContainText(row.previousTitleAr);
      }
      await page.locator(`#lesson-${lesson3.id}`).getByRole("button", { name: lesson3.titleAr, exact: true }).click();
      const rowsToCheck = width === 390 && theme === "light" ? [lesson3, ...lessonRows.filter(row => row.order !== 3)] : [lesson3];
      let previewChecks = 0;
      for (const [index, row] of rowsToCheck.entries()) {
        if (index) await navigate(page, `#lesson/${row.id}`, token);
        await expect(page.getByTestId("lesson-preview")).toBeVisible();
        const prerequisite = page.getByTestId("preview-prereq");
        await expect(prerequisite).toHaveAttribute("data-prerequisite-id", row.previousId);
        await expect(prerequisite).toContainText(`درس ${row.previousOrder}`);
        await expect(prerequisite).toContainText(row.previousTitleAr);
        await page.getByTestId("preview-skip-btn").click();
        const challenge = page.getByTestId("skip-challenge");
        await expect(challenge).toHaveAttribute("data-source-lesson-id", row.previousId);
        await expect(challenge).toHaveAttribute("data-source-lesson-order", String(row.previousOrder));
        await expect(page.getByTestId("skip-intro")).toContainText(`درس ${row.previousOrder}`);
        await expect(page.getByTestId("skip-intro")).toContainText(row.previousTitleAr);
        const questionText = normalize(await page.getByTestId("skip-question").innerText());
        assert.ok(skipPools[row.previousId].some(scenario => questionText.includes(normalize(scenario))), `Skip test drew from another lesson: ${row.id}`);
        await challenge.getByRole("button", { name: "إغلاق", exact: true }).click();
        await navigate(page, "#journey", token);
        previewChecks++;
      }

      await navigate(page, "#references/calculators", token);
      const calculators = page.getByTestId("quick-calculators");
      await expect(calculators).toBeVisible();
      await expect(page.getByRole("heading", { name: "الحاسبات السريعة", exact: true })).toHaveCount(1);
      const header = page.getByTestId("quick-calculators-header");
      await expect(header.locator("p")).toContainText("5 حاسبات فورية");
      await calculators.getByRole("tab", { name: "الهامش والإضافة", exact: true }).click();
      const margin = calculators.getByRole("heading", { name: "حاسبة هامش الربح مقابل الإضافة على التكلفة", exact: true }).locator("..");
      const titleBox = await header.locator("h2").boundingBox();
      const descriptionBox = await header.locator("p").boundingBox();
      const cardBox = await margin.boundingBox();
      assert.ok(titleBox.y < descriptionBox.y && descriptionBox.y + descriptionBox.height <= cardBox.y, "Calculator title/description are below the card");
      await margin.getByRole("textbox", { name: /التكلفة/ }).fill("7,000");
      const price = margin.getByRole("textbox", { name: /سعر البيع/ });
      for (const invalid of ["0", "-1", "", "abc", "NaN"]) {
        await price.fill(invalid);
        await expect(margin.getByRole("alert")).toHaveText("سعر البيع لازم يكون أكبر من صفر");
        await expect(margin.getByTestId("margin-markup-results")).toHaveCount(0);
        const text = await margin.innerText();
        assert.ok(!text.includes("-7,000") && !text.includes("-100%") && !text.includes("-100.00%") && !text.includes("Infinity"));
      }
      await price.fill("10,000");
      await expect(margin.getByRole("alert")).toHaveCount(0);
      await expect(margin.getByTestId("margin-markup-results")).toContainText("3,000.00");
      await expect(margin.getByTestId("margin-markup-results")).toContainText("30.00%");
      await expect(margin.getByTestId("margin-markup-results")).toContainText("42.86%");
      for (const cost of ["0", "-1"]) {
        await margin.getByRole("textbox", { name: /التكلفة/ }).fill(cost);
        await expect(margin.getByTestId("margin-markup-results")).toContainText("غير متاحة");
        assert.ok(!/Infinity|NaN/.test(await margin.getByTestId("margin-markup-results").innerText()));
      }
      const dimensions = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth, dir: document.documentElement.dir, theme: document.documentElement.dataset.theme }));
      assert.equal(dimensions.width, width); assert.equal(dimensions.scroll, width); assert.equal(dimensions.dir, "rtl"); assert.equal(dimensions.theme, theme);
      assert.equal(await page.evaluate(() => window.__fourFixesDocumentToken), token);
      assert.deepEqual(errors, []);
      reports.push({ width, theme, rtl: true, noRefresh: true, rolesChecked: 5, toggleChecks, dynamicRateVerified: 14.5, otherPermissionsUnchanged: true, calculatorInvalidPrices: 5, validProfit: "3,000.00", margin: "30.00%", markup: "42.86%", headerAboveCard: true, mapPrerequisitesChecked: 51, previewAndSkipChecks: previewChecks, pageErrors: errors.length });
      console.log(`PASS ${width}px ${theme}: live tax and all-role switches, only tax permission row changed, ${previewChecks} preview/skip sources, invalid calculator results hidden, header above card.`);
    } finally { await context.close(); }
  }
  const notStarted = structuredClone(seed);
  notStarted.taxConfig.enabled = true;
  Object.assign(notStarted.simulatorState, { started: false, entries: [], taskProgress: {}, nextEntrySeq: 1 });
  const launch = await makePage(390, "light", notStarted);
  try {
    await checkStatus(launch.page.getByTestId("tax-settings-status"), true);
    await checkSimulator(launch.page, true, 14, launch.token, 390, "light");
    await launch.page.getByRole("button", { name: "ابدأ محاكاة يناير 2026", exact: true }).click();
    await checkStatus(launch.page.getByTestId("simulator-tax-status"), true);
    await navigate(launch.page, "#profile/backup", launch.token);
    await launch.page.getByRole("switch", { name: "تفعيل الضريبة التدريبية", exact: true }).click();
    await checkSimulator(launch.page, false, 14, launch.token, 390, "light");
    await launch.page.waitForTimeout(300);
    assert.equal((await stateOf(launch.page)).simulatorState.taxSnapshot.enabled, true, "Existing simulator snapshot must not be rewritten by a status badge");
    assert.deepEqual(launch.errors, []);
  } finally { await launch.context.close(); }
  verifyPreservation();
  const result = { protectedOriginalFiles: Object.keys(preservation.protectedFiles).length, lesson3Before: preservation.prerequisitesBefore[2], lesson3After: lessonRows.find(row => row.order === 3), sequentialPrerequisitesChecked: lessonRows.length, originalMetadataDifferencesRetained: lessonRows.filter(row => row.originalPrerequisiteIds.length !== 1 || row.originalPrerequisiteIds[0] !== row.previousId).length, simulatorBeforeAndAfterStartVerified: true, runtimePrerequisites: lessonRows, browserConfigurations: reports };
  fs.writeFileSync("/tmp/zerosum-four-fixes-report.json", JSON.stringify(result, null, 2));
  console.table(reports);
  console.log("PASS: all four requested fixes, 51/51 shared prerequisites, immutable history/data/onboarding and unchanged palettes.");
} finally { await browser.close(); }