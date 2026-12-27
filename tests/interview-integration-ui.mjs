import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";
import { examPortfolioFixtures } from "./exam-portfolio-fixtures.mjs";

const base = process.env.ZEROSUM_PREVIEW_URL ?? "http://127.0.0.1:5173";
const server = await createServer({ logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] }, server: { middlewareMode: true, hmr: { port: 24686 } }, appType: "custom" });
let fixture;
let generator;
let evaluate;
let strategyMeta;
let imported;
let sectors;
try {
  fixture = await examPortfolioFixtures(server);
  generator = await server.ssrLoadModule("/src/data/interview/sessionGenerator.ts");
  evaluate = (await server.ssrLoadModule("/src/data/interview/evaluators.ts")).evaluateAnswerSmart;
  strategyMeta = (await server.ssrLoadModule("/src/data/interview/evalConfig.ts")).STRATEGY_META;
  imported = (await server.ssrLoadModule("/src/data/interview/supplementalBank.ts")).SUPPLEMENTAL_INTERVIEW_QUESTIONS;
  sectors = (await server.ssrLoadModule("/src/data/interview/sectors.ts")).INTERVIEW_SECTORS;
} finally { await server.close(); }

const variants = [
  { key: "junior-restaurant", roleId: "junior_general", sectorId: "restaurant", roundType: "full", name: "عبد الرحمن محمود", jobAd: "" },
  { key: "ar-restaurant", roleId: "ar_accountant", sectorId: "restaurant", roundType: "full", name: "عبد الرحمن محمود", jobAd: "التحصيل وأعمار الديون والمخصص ومطابقة البنك" },
  { key: "junior-trading", roleId: "junior_general", sectorId: "trading", roundType: "full", name: "عبد الرحمن محمود", jobAd: "" },
  { key: "payroll-manufacturing", roleId: "payroll_accountant", sectorId: "manufacturing", roundType: "technical", name: "إسلام محمود", jobAd: "" },
  { key: "junior-hr", roleId: "junior_general", sectorId: "general", roundType: "hr", name: "عبد الرحمن محمود", jobAd: "" },
  { key: "tax-bank", roleId: "tax_accountant", sectorId: "bank", roundType: "technical", name: "إسلام محمود", jobAd: "" },
];
const canonicalKeys = ["emg_academy_v1", "emg_interview_checked_v1", "emg_workplace_checklists_v1", "emg_career_checklist_v1", "emg_question_variants_v1", "emg_skipped_unlocks_v1", "emg_mistakes_log_v1", "emg_daily_v1"];
const roundLabels = { full: "مقابلة كاملة", technical: "فنية + قطاع العمل", hr: "HR ومواقف" };
const importedById = new Map(imported.map(item => [item.question.id, item]));
const normalize = text => text.replace(/\s+/g, " ").trim();
const report = [];
const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });

async function layout(page, width, theme) {
  const dimensions = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, direction: document.documentElement.dir, theme: document.documentElement.dataset.theme }));
  assert.equal(dimensions.viewport, width);
  assert.equal(dimensions.document, width, `Unexpected horizontal overflow: ${JSON.stringify(dimensions)}`);
  assert.equal(dimensions.direction, "rtl");
  assert.equal(dimensions.theme, theme);
  assert.equal(await page.locator("audio").count(), 0);
}

try {
  for (const width of [390, 1280]) for (const theme of ["light", "dark"]) {
    const context = await browser.newContext({ viewport: { width, height: 960 }, colorScheme: theme });
    try {
      await context.route("https://**/*", route => route.abort());
      await context.addInitScript(({ state, auxiliary, theme }) => {
        if (!sessionStorage.getItem("interview-merge-ui-seeded")) {
          sessionStorage.setItem("interview-merge-ui-seeded", "1");
          localStorage.setItem("emg_academy_v1", JSON.stringify(state));
          for (const [key, value] of Object.entries(auxiliary)) localStorage.setItem(key, JSON.stringify(value));
        }
        localStorage.setItem("zerosum_theme_v1", theme);
      }, { state: fixture.trained, auxiliary: fixture.auxiliary, theme });
      const page = await context.newPage();
      page.setDefaultTimeout(15000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(`${base}/#references/jobs`, { waitUntil: "domcontentloaded" });
      await page.getByRole("tab", { name: "جاهز للشغل", exact: true }).click();
      await page.getByRole("tab", { name: /CV.*الإنترفيو/ }).click();
      const heading = page.getByRole("heading", { name: "محاكي الإنترفيو (محرك ذكي محلي)", exact: true });
      await heading.waitFor();
      const simulator = page.locator("section").filter({ has: heading });
      await expect(simulator).toHaveCount(1);
      await page.waitForTimeout(400);
      const storageBefore = await page.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), canonicalKeys);
      const seenSources = new Set();
      const signatures = {};
      let checkedQuestions = 0;
      let importedRendered = 0;

      for (const [variantIndex, variant] of variants.entries()) {
        await simulator.getByRole("textbox", { name: "اسمك", exact: true }).fill(variant.name);
        await simulator.getByRole("textbox", { name: "السن", exact: true }).fill("25");
        await simulator.getByRole("textbox", { name: "المدينة", exact: true }).fill("القاهرة");
        await simulator.getByRole("button", { name: "حديث تخرج", exact: true }).click();
        await simulator.getByRole("listbox", { name: "اختار الوظيفة", exact: true }).selectOption(variant.roleId);
        const sector = sectors.find(item => item.id === variant.sectorId);
        await simulator.getByRole("button", { name: sector.shortAr, exact: true }).click();
        await simulator.getByRole("button", { name: roundLabels[variant.roundType], exact: true }).click();
        await simulator.getByRole("textbox", { name: "اختياري: الصق إعلان وظيفة لتركيز الأسئلة", exact: true }).fill(variant.jobAd);
        await layout(page, width, theme);
        const profile = { ...variant, firstName: generator.extractFirstName(variant.name), age: "25", city: "القاهرة", experience: "fresh" };
        const original = generator.buildOriginalSession(profile);
        const questionByText = new Map([...original, ...imported.map(item => item.question)].map(question => [normalize(question.questionAr), question]));
        await simulator.getByRole("button", { name: variantIndex ? "ابدأ جولة جديدة" : "ابدأ المقابلة", exact: true }).click();
        const progress = simulator.locator('span.emg-badge[dir="ltr"]').first();
        const numbers = (await progress.innerText()).match(/\d+/g).map(Number);
        const total = numbers[1];
        assert.ok(total > original.length, `No supplemental questions consumed for ${variant.key}`);
        const observed = [];
        for (let index = 0; index < total; index++) {
          await expect(progress).toHaveText(`${index + 1} / ${total}`);
          const text = normalize(await simulator.locator(".rounded-tr-sm > p").last().innerText());
          const question = questionByText.get(text);
          assert.ok(question, `Displayed question is not bound to its source: ${text}`);
          observed.push(question.id);
          if (index < original.length) assert.equal(question.id, original[index].id, "Legacy session prefix changed in the UI");
          else {
            const importedQuestion = importedById.get(question.id);
            assert.ok(importedQuestion);
            if (importedQuestion.roleId) assert.equal(importedQuestion.roleId, variant.roleId);
            if (importedQuestion.sectorId) assert.equal(importedQuestion.sectorId, variant.sectorId);
            if (variant.roundType === "technical") assert.notEqual(importedQuestion.sourceFile, "behavioralQuestions.ts");
            seenSources.add(importedQuestion.sourceFile);
            importedRendered++;
          }
          if (index === 0) {
            assert.equal(question.id, "intro-self");
            assert.equal(question.strategy, "intro_rubric");
            assert.ok(text.includes(profile.firstName) && text.includes("القاهرة"));
          } else await expect(simulator.getByText(new RegExp(profile.firstName)).first()).toBeVisible();
          const expected = evaluate({ ...question, answer: question.modelAr });
          await simulator.getByRole("textbox", { name: "إجابتك (اكتبها زي ما هتقولها)", exact: true }).fill(question.modelAr);
          await simulator.getByRole("button", { name: "إرسال الإجابة", exact: true }).click();
          const strategyHeading = simulator.getByText(strategyMeta[question.strategy].titleAr, { exact: true });
          await expect(strategyHeading).toBeVisible();
          const score = await strategyHeading.locator("..").locator('p[dir="ltr"]').innerText();
          assert.equal(Number(score.split("/")[0].trim()), expected.score, "Question ID/model/rubric binding changed");
          await expect(simulator.getByText(`الإجابة النموذجية يا ${profile.firstName}`, { exact: true })).toBeVisible();
          await expect(simulator.getByText(`الإجابة النموذجية يا ${profile.firstName}`, { exact: true }).locator("..").locator("p").nth(1)).toHaveText(question.modelAr);
          await expect(simulator.getByText("خطأ شائع تتجنبه", { exact: true }).locator("..").locator("p").last()).toHaveText(question.mistakeAr);
          if (index === 0 || index >= original.length) await layout(page, width, theme);
          await simulator.getByRole("button", { name: index === total - 1 ? "انهي الجولة" : "السؤال اللي بعده ←", exact: true }).click();
          checkedQuestions++;
        }
        assert.equal(new Set(observed).size, observed.length);
        await expect(simulator.getByText(`خلصت الجولة يا ${profile.firstName}!`, { exact: true })).toBeVisible();
        const smartQuestions = simulator.getByText("أسئلة ذكية تطرحها أنت على المحاوِر", { exact: true }).locator("..").locator("li");
        await expect(smartQuestions).toHaveCount(3);
        assert.deepEqual((await smartQuestions.allInnerTexts()).map(text => text.replace(/^•\s*/, "").trim()), generator.buildSmartQuestions(profile));
        await simulator.getByRole("button", { name: "احفظ الجولة محليًا", exact: true }).click();
        const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("zerosum_interview_sessions_v1"))[0]);
        assert.equal(saved.name, profile.name);
        assert.equal(saved.roleId, profile.roleId);
        assert.equal(saved.sectorId, profile.sectorId);
        assert.deepEqual(saved.scores.map(item => item.questionId), observed);
        signatures[variant.key] = {
          role: observed.filter(id => importedById.get(id)?.roleId),
          sector: observed.filter(id => importedById.get(id)?.sectorId),
        };
        const unchanged = await page.evaluate(keys => Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), canonicalKeys);
        assert.deepEqual(unchanged, storageBefore, "Interview integration changed a protected localStorage key");
      }
      assert.notDeepEqual(signatures["junior-restaurant"].role, signatures["ar-restaurant"].role, "Same-group roles did not receive different additions");
      assert.notDeepEqual(signatures["junior-restaurant"].sector, signatures["junior-trading"].sector, "Same-role sectors did not receive different additions");
      assert.deepEqual([...seenSources].sort(), ["behavioralQuestions.ts", "roleQuestions.ts", "sectorQuestions.ts"]);
      assert.deepEqual(errors, []);
      report.push({ width, theme, rtl: true, rounds: variants.length, checkedQuestions, importedRendered, sourcesUsed: [...seenSources].sort(), originalPrefixPreserved: true, nameAndCityPreserved: true, smartQuestionsPreserved: true, protectedStorageKeysUnchanged: 8, pageErrors: errors.length });
      console.log(`PASS ${width}px ${theme}: ${variants.length} rounds / ${checkedQuestions} questions / ${importedRendered} additions, role+sector changes, preserved name/evaluation/legacy prefix and all 8 keys.`);
    } finally { await context.close(); }
  }
  fs.writeFileSync("/tmp/zerosum-interview-ui-report.json", JSON.stringify(report, null, 2));
  console.table(report.map(({ sourcesUsed, ...row }) => row));
  console.log("PASS: unchanged interview UI works with the integrated sources at both widths, light/dark and RTL.");
} finally { await browser.close(); }