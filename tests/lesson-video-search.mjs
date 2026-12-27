import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import ts from "typescript";
import { createServer } from "vite";
import { chromium, expect } from "@playwright/test";
import { examPortfolioFixtures } from "./exam-portfolio-fixtures.mjs";

const base = process.env.ZEROSUM_PREVIEW_URL ?? "http://127.0.0.1:5173";
const preservation = JSON.parse(fs.readFileSync("tests/lesson-video-search-preservation.json", "utf8"));
const sha = value => createHash("sha256").update(value).digest("hex");
for (const [file, expected] of Object.entries(preservation.protectedFiles)) {
  assert.ok(fs.existsSync(file), `Original file deleted: ${file}`);
  assert.equal(sha(fs.readFileSync(file)), expected, `Out-of-scope original changed: ${file}`);
}

const file = preservation.allowedSourceChange;
const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const fragments = {};
for (const node of source.statements) {
  if (ts.isFunctionDeclaration(node) && node.name && node.name.text !== "LessonStudyGuidePanel") fragments[node.name.text] = sha(node.getText(source));
  else if (ts.isVariableStatement(node)) {
    for (const declaration of node.declarationList.declarations) if (ts.isIdentifier(declaration.name)) fragments[declaration.name.text] = sha(node.getText(source));
  }
  else if ((ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) && node.name) fragments[node.name.text] = sha(node.getText(source));
}
for (const [name, expected] of Object.entries(preservation.protectedFragments)) assert.equal(fragments[name], expected, `Unrelated lesson helper or accordion changed: ${name}`);
const panel = source.statements.find(node => ts.isFunctionDeclaration(node) && node.name?.text === "LessonStudyGuidePanel");
const statements = panel.body.statements.filter(node => !ts.isReturnStatement(node)).map(node => sha(node.getText(source)));
let statementCursor = 0;
for (const expected of preservation.panelProtectedStatements) {
  const index = statements.indexOf(expected, statementCursor);
  assert.ok(index >= statementCursor, "An unrelated lesson state, copy action or accordion handler changed");
  statementCursor = index + 1;
}
const sections = {};
const webAnchors = [];
let workedButton;
function inspect(node) {
  if (ts.isJsxElement(node)) {
    const tag = node.openingElement.tagName.getText(source);
    if (tag === "button" && node.getText(source).includes("انتقل للمثال المحلول ←")) workedButton = sha(node.getText(source));
    if (tag === "GuideSection") {
      const id = node.openingElement.attributes.properties.find(attribute => ts.isJsxAttribute(attribute) && attribute.name.getText(source) === "id")?.getText(source).match(/sectionDomId\("([^\"]+)"\)/)?.[1];
      if (id && id !== "resources") sections[id] = sha(node.getText(source));
    }
    if (tag === "a") {
      const href = node.openingElement.attributes.properties.find(attribute => ts.isJsxAttribute(attribute) && attribute.name.getText(source) === "href")?.getText(source);
      if (href?.includes('buildSearchUrl("web"')) webAnchors.push(sha(node.getText(source)));
    }
  }
  ts.forEachChild(node, inspect);
}
inspect(source);
assert.deepEqual(sections, preservation.untargetedGuideSections);
assert.deepEqual(webAnchors, preservation.webSearchAnchors);
assert.equal(workedButton, preservation.workedButtonSha256);

const server = await createServer({ logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: { port: 24687 } }, appType: "custom" });
let fixture;
let lessons;
let state;
try {
  fixture = await examPortfolioFixtures(server);
  lessons = fixture.lessons;
  const { getLessonStudyGuide } = await server.ssrLoadModule("/src/data/studyGuidesIndex.ts");
  const { recordSkillAttempt } = await server.ssrLoadModule("/src/engine/masteryEngine.ts");
  const { validateInterviewBank } = await server.ssrLoadModule("/src/data/interview/validateInterviewBank.ts");
  const { SUPPLEMENTAL_INTERVIEW_QUESTIONS } = await server.ssrLoadModule("/src/data/interview/supplementalBank.ts");
  const { EXAM_BANK } = await server.ssrLoadModule("/src/data/exam-bank.ts");
  const { INTERVIEW_QUESTIONS } = await server.ssrLoadModule("/src/data/postGradTracks.ts");
  assert.deepEqual(validateInterviewBank(), []);
  assert.equal(SUPPLEMENTAL_INTERVIEW_QUESTIONS.length, 46);
  assert.equal(EXAM_BANK.length, 357);
  assert.equal(INTERVIEW_QUESTIONS.length, 18);
  assert.equal(lessons.length, 52);
  const originalLinks = lessons.flatMap(lesson => getLessonStudyGuide(lesson.id).tailoredResources.verifiedDirectLinks);
  assert.equal(originalLinks.length, preservation.originalLessonDirectLinkCount);
  assert.equal(new Set(originalLinks.map(link => link.url)).size, preservation.originalUniqueYoutubeLinks);
  state = structuredClone(fixture.initial);
  state.completedLessonIds = lessons.map(lesson => lesson.id);
  for (const lesson of lessons) {
    let progress;
    for (const task of lesson.soloTasks.slice(0, 2)) progress = recordSkillAttempt(progress, { skillId: lesson.skillId, titleAr: lesson.skillTitleAr, titleEn: lesson.skillTitleEn }, { contextId: task.contextId, type: task.type, correct: true, usedHint: false, usedGuidedSolution: false, revealedAnswer: false, feedback: "اختبار عرض محلي", nowISO: new Date().toISOString() }).updated;
    state.skillProgress[lesson.skillId] = progress;
  }
} finally { await server.close(); }

const samples = [1, 2, 4, 52];
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
const report = [];
try {
  for (const width of [390, 1280]) for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width, height: 960 }, colorScheme: theme });
    try {
      await context.route("https://**/*", route => route.abort());
      await context.route("https://www.youtube.com/**", route => route.fulfill({ contentType: "text/html; charset=utf-8", body: '<!doctype html><html lang="ar"><title>YouTube search destination test</title><body>Local link destination verification</body></html>' }));
      await context.addInitScript(({ state, auxiliary, theme, origin }) => {
        if (location.origin !== origin) return;
        if (!sessionStorage.getItem("lesson-video-suite-seeded")) {
          sessionStorage.setItem("lesson-video-suite-seeded", "1");
          localStorage.setItem("emg_academy_v1", JSON.stringify(state));
          for (const [key, value] of Object.entries(auxiliary)) localStorage.setItem(key, JSON.stringify(value));
        }
        localStorage.setItem("zerosum_theme_v1", theme);
      }, { state, auxiliary: fixture.auxiliary, theme, origin: new URL(base).origin });
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      const currentLessons = width === 390 && theme === "light" ? lessons : lessons.filter(lesson => samples.includes(lesson.order));
      let newTabsChecked = 0;
      for (const lesson of currentLessons) {
        await page.goto(`${base}/#lesson/${lesson.id}`, { waitUntil: "domcontentloaded" });
        const navigation = page.getByRole("navigation", { name: "خطوات الدرس", exact: true });
        await navigation.getByRole("button", { name: /^1 / }).click();
        const resources = page.locator(`[data-guide-section="guide-sec-${lesson.id}-resources"]`);
        const toggle = resources.getByRole("button", { name: "مصادر الدرس", exact: true });
        if (await toggle.getAttribute("aria-expanded") !== "true") await toggle.click();
        const card = page.getByTestId("lesson-youtube-search");
        const link = page.getByTestId("lesson-youtube-search-link");
        await expect(card).toBeVisible();
        await expect(card.getByRole("heading", { name: "فيديوهات إضافية مقترحة (بحث YouTube)", exact: true })).toBeVisible();
        await expect(link).toHaveText("ابحث عن شرح هذا الدرس على YouTube");
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener noreferrer");
        await expect(page.getByTestId("lesson-youtube-search-title")).toHaveText(`بحث بعنوان: ${lesson.titleAr}`);
        await expect(card).toContainText("يفتح نتائج بحث YouTube في تبويب جديد — ليست فيديوهات موثّقة أو معتمدة من الأكاديمية.");
        assert.ok(!/موثّ?ق/.test(await link.innerText()), "Search link falsely claims video verification");
        const expectedQuery = `شرح ${lesson.titleAr}${lesson.titleAr.includes("محاسب") ? "" : " محاسبة"}`;
        const destination = new URL(await link.getAttribute("href"));
        assert.equal(destination.hostname, "www.youtube.com");
        assert.equal(destination.pathname, "/results");
        assert.equal(destination.searchParams.get("search_query"), expectedQuery);
        await expect(page.locator('a[href*="youtube.com/results?"]')).toHaveCount(1);
        await expect(page.locator('a[href*="youtube.com/watch"], a[href*="youtube.com/playlist"], a[href*="youtu.be/"]')).toHaveCount(0);
        const text = await page.locator("body").innerText();
        assert.ok(!/%D8/i.test(text));
        assert.ok(!text.includes("أحمد أبو زيد") && !text.includes("moneytalks_info"));
        assert.ok(!text.includes("روابط مباشرة موثّقة"));
        assert.equal(await page.locator("video,audio,iframe").count(), 0);
        const dimensions = await page.evaluate(() => ({ width: innerWidth, documentWidth: document.documentElement.scrollWidth, dir: document.documentElement.dir, theme: document.documentElement.dataset.theme }));
        assert.equal(dimensions.width, width); assert.equal(dimensions.documentWidth, width); assert.equal(dimensions.dir, "rtl"); assert.equal(dimensions.theme, theme);
        assert.equal(await card.evaluate(node => node.nextElementSibling?.textContent.trim()), "انتقل للمثال المحلول ←");
        if (samples.includes(lesson.order)) {
          const waiting = context.waitForEvent("page");
          await link.click();
          const tab = await waiting;
          await tab.waitForURL(/^https:\/\/www\.youtube\.com\/results\?/);
          assert.equal(new URL(tab.url()).searchParams.get("search_query"), expectedQuery);
          assert.equal(await tab.evaluate(() => window.opener === null), true);
          await tab.close();
          await page.bringToFront();
          newTabsChecked++;
          await resources.getByRole("button", { name: "انتقل للمثال المحلول ←", exact: true }).click();
          await expect(page.getByText(lesson.workedExample.titleAr, { exact: true }).last()).toBeVisible();
          await navigation.getByRole("button", { name: /^5 / }).click();
          const google = page.getByRole("link", { name: "افتح البحث", exact: true });
          await expect(google).toHaveAttribute("href", `https://www.google.com/search?q=${encodeURIComponent(lesson.autoSearchQuery)}`);
          assert.ok(!/%D8/i.test(await page.locator("body").innerText()));
        }
      }
      await page.goto(`${base}/#references/cycle`, { waitUntil: "domcontentloaded" });
      const videos = page.getByRole("button", { name: "روابط فيديو موثّقة", exact: true });
      if (await videos.getAttribute("aria-expanded") !== "true") await videos.click();
      const referenceLinks = page.locator('a[href*="youtube.com/watch"],a[href*="youtube.com/playlist"]');
      await expect(referenceLinks).toHaveCount(9);
      assert.deepEqual(await referenceLinks.evaluateAll(nodes => nodes.map(node => node.getAttribute("href"))), preservation.referenceVideoUrls);
      await expect(page.getByText("أحمد أبو زيد — المحاضرة الأولى (فهم المحاسبة قبل القيود)", { exact: true })).toBeVisible();
      assert.deepEqual(errors, []);
      report.push({ width, theme, rtl: true, lessonsChecked: currentLessons.length, newTabsChecked, directLessonLinksRemaining: 0, referenceVideoLinksPreserved: 9, encodedTextVisible: false, workedButtonUnchanged: true, summaryGoogleUnchanged: true, pageErrors: errors.length });
      console.log(`PASS ${width}px ${theme}: ${currentLessons.length} lessons, one title-based search each, ${newTabsChecked} real new-tab checks, 9 reference links preserved.`);
    } finally { await context.close(); }
  }
  for (const [file, expected] of Object.entries(preservation.protectedFiles)) assert.equal(sha(fs.readFileSync(file)), expected, `Original changed during verification: ${file}`);
  const result = { protectedOriginalFiles: Object.keys(preservation.protectedFiles).length, removedDirectLessonLinkDisplays: preservation.originalLessonDirectLinkCount, uniqueOriginalLessonYoutubeUrls: preservation.originalUniqueYoutubeLinks, allLessonDataFilesUnchanged: true, configurations: report };
  fs.writeFileSync("/tmp/zerosum-lesson-video-search-report.json", JSON.stringify(result, null, 2));
  console.table(report);
  console.log("PASS: title-only YouTube search across all 52 lessons, required responsive/theme/RTL checks, original content, worked navigation, Google summary and all 9 reference links intact.");
} finally { await browser.close(); }