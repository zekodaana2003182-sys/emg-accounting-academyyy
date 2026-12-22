import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const base = "http://127.0.0.1:5191";
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "5191", "--strictPort"], { stdio: "ignore" });
let browser;
try {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(base)).ok) break; } catch { /* Wait for Vite. */ }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: 360, height: 780 } });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("https://**/*", (route) => route.abort());
  await page.addInitScript(() => {
    const raw = sessionStorage.getItem("emg_skip_test_seed");
    if (!raw) return;
    localStorage.clear();
    localStorage.setItem("emg_academy_v1", raw);
    sessionStorage.removeItem("emg_skip_test_seed");
  });
  await page.goto(base, { waitUntil: "domcontentloaded" });
  const feedbackChecks = await page.evaluate(async () => {
    const feedback = await import("/src/data/egyptianFeedback.ts");
    const lengths = Object.values(feedback.EGYPTIAN_FEEDBACK).map((values) => values.length);
    const original = Math.random;
    Math.random = () => 0;
    let nonRepeating = true;
    for (const key of Object.keys(feedback.EGYPTIAN_FEEDBACK)) {
      let previous = "";
      for (let i = 0; i < 20; i++) {
        const next = feedback.pickEgyptianFeedback(key);
        if (next === previous) nonRepeating = false;
        previous = next;
      }
    }
    Math.random = original;
    return { lengths, nonRepeating, calm: feedback.getFeedback("wrong", "calm_lecturer"), direct: feedback.getFeedback("correct", "direct_pro") };
  });
  assert.ok(feedbackChecks.lengths.every((length) => length >= 5 && length <= 8));
  assert.ok(feedbackChecks.nonRepeating);
  assert.match(feedbackChecks.calm, /الإجابة غير صحيحة/);
  assert.match(feedbackChecks.direct, /إجابة صحيحة/);

  const seed = async (track = "absolute_beginner", language = "ar_egy_ar_terms", tone = "colleague") => {
    await page.evaluate(async ({ track, language, tone }) => {
      const { createInitialState } = await import("/src/services/dataRepository.ts");
      const state = createInitialState();
      state.onboardingCompleted = true; state.startingTrack = track; state.languageMode = language; state.explanationTone = tone;
      sessionStorage.setItem("emg_skip_test_seed", JSON.stringify(state));
    }, { track, language, tone });
  };
  await seed();
  await page.goto(`${base}/?case=beginner#journey`, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "أهلاً بيك في رحلتك" }).waitFor();
  assert.equal(await page.locator('nav[aria-label="التنقل السفلي"] button').count(), 4);
  const quick = page.locator('section[aria-labelledby="quick-start-heading"]');
  const targetRow = quick.locator("li").filter({ has: page.getByRole("button", { name: "مقفل: رياضيات المحاسبة اليومية" }) });
  const curriculumRow = page.locator('#curriculum-map li').filter({ has: page.getByRole("button", { name: "مقفل: رياضيات المحاسبة اليومية" }) });
  assert.equal(await curriculumRow.getByRole("button", { name: "تخطّي باختبار" }).count(), 1);
  await targetRow.getByRole("button", { name: /مقفل/ }).click();
  assert.equal(await page.getByRole("navigation", { name: "خطوات الدرس" }).count(), 0);
  assert.equal(await targetRow.locator(".emg-lock-shake").count(), 1);

  const modal = page.getByTestId("skip-challenge");
  const openChallenge = async () => {
    await targetRow.getByRole("button", { name: "تخطّي باختبار" }).click();
    await modal.getByRole("dialog").waitFor();
    await modal.getByTestId("skip-question").waitFor();
    assert.equal(await modal.getByRole("button", { name: /تلميح/ }).count(), 0);
  };
  const currentQuestions = async (previousId) => page.evaluate(async (id) => {
    const { ALL_AVAILABLE_LESSON_BY_ID } = await import("/src/data/curriculumIndex.ts");
    const { getQuestionVariants } = await import("/src/utils/questionPicker.ts");
    const lesson = ALL_AVAILABLE_LESSON_BY_ID.get(id);
    const history = JSON.parse(localStorage.getItem("emg_question_variants_v1") || "{}");
    return lesson.soloTasks.map((task, slot) => getQuestionVariants(lesson, slot).find((question) => question.id === history[`${id}:${task.contextId}`].lastId));
  }, previousId);
  const choose = async (question, correct) => {
    const option = question.options.find((item) => item.isCorrect === correct);
    assert.ok(option);
    await modal.getByTestId("skip-question").getByText(option.labelAr, { exact: true }).click();
  };
  const failureTitle = "إحنا نكمّل طريقنا المرسوم وبلاش نبوّظ الخطة يا بشمحاسب!";
  await openChallenge();
  assert.ok((await modal.innerText()).includes("مشروعك الصغير"));
  const first = await currentQuestions("lesson_0_profit_cash");
  await choose(first[0], false);
  await modal.getByRole("heading", { name: failureTitle }).waitFor();
  await modal.getByText("الإجابة الصحيحة:", { exact: false }).waitFor();
  await modal.getByText("القاعدة:", { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem("emg_skipped_unlocks_v1")), null);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  assert.equal(await modal.evaluate((element) => Number(getComputedStyle(element).zIndex)), 90);
  await page.screenshot({ path: "/tmp/emg-skip-failure.png" });
  await modal.getByRole("button", { name: "رجّعني لدرسي الحالي" }).click();
  await page.waitForURL(/#lesson\/lesson_0_profit_cash$/);
  await page.getByRole("button", { name: "العودة إلى رحلتي" }).first().click();
  await page.waitForURL(/#journey$/);

  await openChallenge();
  const second = await currentQuestions("lesson_0_profit_cash");
  assert.notEqual(second[0].id, first[0].id);
  assert.notEqual(second[1].id, first[1].id);
  await choose(second[0], true);
  await modal.getByText(/2\/2/).first().waitFor();
  await choose(second[1], false);
  await modal.getByRole("heading", { name: failureTitle }).waitFor();
  assert.equal(await page.evaluate(() => localStorage.getItem("emg_skipped_unlocks_v1")), null);
  await modal.getByRole("button", { name: "إغلاق", exact: true }).last().click();

  await openChallenge();
  const third = await currentQuestions("lesson_0_profit_cash");
  assert.notEqual(third[0].id, second[0].id);
  assert.notEqual(third[1].id, second[1].id);
  await choose(third[0], true);
  await choose(third[1], true);
  await modal.getByRole("button", { name: "افتح الدرس الآن ←" }).waitFor();
  const saved = await page.evaluate(async () => {
    const { loadState } = await import("/src/services/dataRepository.ts");
    const { getLessonUnlock, wasLessonSkipped } = await import("/src/utils/lessonUnlock.ts");
    const state = loadState();
    return { skips: JSON.parse(localStorage.getItem("emg_skipped_unlocks_v1")), progress: state.skillProgress.skill_l0_profit_cash, completed: state.completedLessonIds, targetOpen: getLessonUnlock("lesson_0_daily_math", state).unlocked, nextOpen: getLessonUnlock("lesson_1_equation", state).unlocked, skipped: wasLessonSkipped("lesson_0_profit_cash") };
  });
  assert.equal(saved.skips.lesson_0_daily_math.previousLessonId, "lesson_0_profit_cash");
  assert.equal(saved.targetOpen, true);
  assert.equal(saved.nextOpen, false);
  assert.equal(saved.skipped, true);
  assert.equal(saved.progress, undefined);
  assert.ok(!saved.completed.includes("lesson_0_profit_cash"));
  await modal.getByRole("button", { name: "افتح الدرس الآن ←" }).click();
  await page.waitForURL(/#lesson\/lesson_0_daily_math$/);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("navigation", { name: "خطوات الدرس" }).waitFor();
  await page.getByRole("button", { name: "العودة إلى رحلتي" }).first().click();
  await page.waitForURL(/#journey$/);
  await page.getByText("تم التخطي بالاختبار · لم يُسجّل إتقان").first().waitFor();

  const backup = await page.evaluate(async () => {
    const service = await import("/src/services/backupService.ts");
    const skips = await import("/src/utils/skipUnlockStorage.ts");
    const payload = service.buildBackupPayload();
    const parsed = service.parseAndValidateBackup(JSON.stringify(payload));
    const { skippedUnlocks, ...old } = payload;
    const oldParsed = service.parseAndValidateBackup(JSON.stringify(old));
    const invalid = service.parseAndValidateBackup(JSON.stringify({ ...payload, skippedUnlocks: { lesson_0_daily_math: { previousLessonId: "lesson_2_bank_rec", unlockedAtISO: new Date().toISOString() } } }));
    skips.clearSkipUnlocks();
    if (parsed.ok) service.restoreBackupPayload(parsed.payload);
    const restored = !!skips.readSkipUnlocks().lesson_0_daily_math;
    if (oldParsed.ok) service.restoreBackupPayload(oldParsed.payload);
    const oldPreserved = !!skips.readSkipUnlocks().lesson_0_daily_math;
    service.clearAllEmgLocalData();
    return { exported: !!skippedUnlocks?.lesson_0_daily_math, parsed: parsed.ok, old: oldParsed.ok, invalid: !invalid.ok, restored, oldPreserved, cleared: localStorage.getItem("emg_skipped_unlocks_v1") === null };
  });
  assert.ok(Object.values(backup).every(Boolean), JSON.stringify(backup));

  await seed("absolute_beginner");
  await page.goto(`${base}/?case=far-skip#journey`, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "أهلاً بيك في رحلتك" }).waitFor();
  const farInfo = await page.evaluate(async () => {
    const { ALL_AVAILABLE_LESSON_BY_ID } = await import("/src/data/curriculumIndex.ts");
    return { target: ALL_AVAILABLE_LESSON_BY_ID.get("lesson_1_coa_documents").titleAr, previous: ALL_AVAILABLE_LESSON_BY_ID.get("lesson_1_debit_credit").titleAr };
  });
  const farRow = page.locator("#curriculum-map li").filter({ has: page.getByRole("button", { name: `مقفل: ${farInfo.target}` }) });
  await farRow.getByRole("button", { name: "تخطّي باختبار" }).click();
  await modal.getByTestId("skip-question").waitFor();
  assert.ok((await modal.innerText()).includes(farInfo.previous), "challenge uses the immediately preceding lesson even when it is locked");
  const farQuestions = await currentQuestions("lesson_1_debit_credit");
  await choose(farQuestions[0], true);
  await choose(farQuestions[1], true);
  await modal.getByRole("button", { name: "افتح الدرس الآن ←" }).waitFor();
  const farStatus = await page.evaluate(async () => {
    const { loadState } = await import("/src/services/dataRepository.ts");
    const { getLessonUnlock, wasLessonSkipped } = await import("/src/utils/lessonUnlock.ts");
    const state = loadState();
    return { previousOpen: getLessonUnlock("lesson_1_debit_credit", state).unlocked, previousSkipped: wasLessonSkipped("lesson_1_debit_credit"), targetOpen: getLessonUnlock("lesson_1_coa_documents", state).unlocked, followingOpen: getLessonUnlock("lesson_1_principles", state).unlocked, fakeMastery: !!state.skillProgress.skill_l1_dr_cr };
  });
  assert.deepEqual(farStatus, { previousOpen: false, previousSkipped: true, targetOpen: true, followingOpen: false, fakeMastery: false });
  await modal.getByRole("button", { name: "افتح الدرس الآن ←" }).click();
  await page.waitForURL(/#lesson\/lesson_1_coa_documents$/);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("navigation", { name: "خطوات الدرس" }).waitFor();

  await seed("rusty_grad", "ar_egy_ar_terms", "calm_lecturer");
  await page.goto(`${base}/?case=refresher#journey`, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "أهلاً بيك في رحلتك" }).waitFor();
  const refreshQuick = page.locator('section[aria-labelledby="quick-start-heading"]');
  const refreshRow = refreshQuick.locator("li").filter({ has: page.getByRole("button", { name: /مقفل: الحسابات الخمسة/ }) });
  await refreshRow.getByRole("button", { name: "تخطّي باختبار" }).click();
  await modal.getByTestId("skip-question").waitFor();
  assert.ok((await modal.innerText()).includes("المعادلة المحاسبية"));
  const refreshQuestions = await currentQuestions("lesson_1_equation");
  await choose(refreshQuestions[0], true);
  await choose(refreshQuestions[1], true);
  await modal.getByRole("button", { name: "افتح الدرس الآن ←" }).waitFor();
  assert.ok((await modal.innerText()).includes("نجحت في التحدي"));
  await modal.getByRole("button", { name: "افتح الدرس الآن ←" }).click();
  await page.waitForURL(/#lesson\/lesson_1_debit_credit$/);

  await seed("rusty_grad", "en_core", "direct_pro");
  await page.goto(`${base}/?case=english#journey`, { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "Welcome to your journey" }).waitFor();
  assert.equal(await page.locator("html").getAttribute("dir"), "ltr");
  const englishQuick = page.locator('section[aria-labelledby="quick-start-heading"]');
  const englishRow = englishQuick.locator("li").filter({ has: page.getByRole("button", { name: /Locked: The Five Categories/ }) });
  await englishRow.getByRole("button", { name: "Unlock challenge" }).click();
  await modal.getByTestId("skip-question").waitFor();
  const englishQuestions = await currentQuestions("lesson_1_equation");
  await choose(englishQuestions[0], false);
  await modal.getByRole("heading", { name: failureTitle }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);
  await modal.getByRole("button", { name: "إغلاق", exact: true }).last().click();

  await seed("absolute_beginner");
  await page.goto(`${base}/?case=career#journey`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "المراجع", exact: true }).last().click();
  await page.getByRole("button", { name: /محاسب مبتدئ \/ عام/ }).first().click();
  const drawer = page.locator(".drawer-panel");
  await drawer.getByRole("tab", { name: /خطة مذاكرة المسار/ }).click();
  const careerSkip = drawer.getByRole("button", { name: "تخطّي باختبار" }).first();
  const lockedLabel = await careerSkip.locator("..").getByRole("button", { name: /^مقفل:/ }).getAttribute("aria-label");
  const careerAccess = await page.evaluate(async (label) => {
    const { ALL_AVAILABLE_LESSONS } = await import("/src/data/curriculumIndex.ts");
    const { getLessonUnlock } = await import("/src/utils/lessonUnlock.ts");
    const { loadState } = await import("/src/services/dataRepository.ts");
    const target = ALL_AVAILABLE_LESSONS.find((lesson) => label.endsWith(lesson.titleAr));
    return { target: target.id, previous: getLessonUnlock(target.id, loadState()).previousLesson.id };
  }, lockedLabel);
  await careerSkip.click();
  await modal.getByTestId("skip-question").waitFor();
  await page.keyboard.press("Escape");
  await modal.waitFor({ state: "detached" });
  assert.equal(await drawer.count(), 1, "Escape closes the challenge, not the career drawer");
  assert.equal(await page.evaluate(() => document.body.style.overflow), "hidden");
  await careerSkip.click();
  await modal.getByTestId("skip-question").waitFor();
  const careerQuestions = await currentQuestions(careerAccess.previous);
  await choose(careerQuestions[0], true);
  await choose(careerQuestions[1], true);
  await modal.getByRole("button", { name: "افتح الدرس الآن ←" }).click();
  await page.waitForURL(new RegExp(`#lesson/${careerAccess.target}$`));
  await page.getByRole("navigation", { name: "خطوات الدرس" }).waitFor();
  assert.notEqual(await page.evaluate(() => document.body.style.overflow), "hidden", "lesson remains scrollable after nested modal");

  await seed("absolute_beginner");
  await page.goto(`${base}/?case=guide#lesson/lesson_0_profit_cash`, { waitUntil: "domcontentloaded" });
  const guideTabs = page.getByRole("tablist", { name: "أقسام مذكرة الدرس" });
  await guideTabs.waitFor();
  assert.equal(await guideTabs.locator(".emg-notice-dot").count(), 2);
  await page.getByText("خلّصت الشرح؟ متقفش هنا — كمّل التبويبات المهمة دي:").waitFor();
  await page.getByRole("button", { name: "الجدول والخطوات", exact: true }).click();
  assert.equal(await guideTabs.getByRole("tab", { name: /الجدول والخطوات/ }).getAttribute("aria-selected"), "true");
  await page.getByRole("button", { name: "التالي: الأخطاء والملخص" }).click();
  assert.equal(await guideTabs.locator(".emg-notice-dot").count(), 1);
  await page.getByRole("button", { name: "التالي: مصادر الدرس" }).click();
  assert.equal(await guideTabs.locator(".emg-notice-dot").count(), 0);
  await page.getByRole("button", { name: "انتقل للمثال المحلول ←" }).click();
  assert.equal(await page.getByRole("navigation", { name: "خطوات الدرس" }).getByRole("button", { name: /2 محلول/ }).getAttribute("aria-current"), "step");
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 360);

  await page.getByRole("button", { name: "العودة إلى رحلتي" }).first().click();
  await page.waitForURL(/#journey$/);
  await page.getByRole("button", { name: "كمّل درسك الأول" }).click();
  await page.waitForURL(/#lesson\/lesson_0_profit_cash$/);
  await page.getByRole("tablist", { name: "أقسام مذكرة الدرس" }).waitFor();
  assert.equal(await page.getByRole("tablist", { name: "أقسام مذكرة الدرس" }).locator(".emg-notice-dot").count(), 0, "visited tabs persist during the session");
  await page.getByRole("navigation", { name: "خطوات الدرس" }).getByRole("button", { name: /4 مستقل/ }).click();
  await page.getByRole("button", { name: /استخدم تلميح/ }).click();
  const hintText = await page.locator(".emg-banner-info").allTextContents();
  const feedbackHints = await page.evaluate(async () => (await import("/src/data/egyptianFeedback.ts")).EGYPTIAN_FEEDBACK.hint);
  assert.ok(feedbackHints.some((phrase) => hintText.some((text) => text.includes(phrase))));
  await page.getByRole("button", { name: "المحاضر الهادي", exact: true }).click();
  await page.getByText("التلميح للتدريب فقط؛ أجب عن سؤال جديد دون مساعدة لإثبات الإتقان.").waitFor();

  await page.emulateMedia({ reducedMotion: "reduce" });
  const motionDuration = await page.evaluate(() => { const node = document.createElement("span"); node.className = "emg-pop"; document.body.append(node); const duration = getComputedStyle(node).animationDuration; node.remove(); return duration; });
  assert.ok(parseFloat(motionDuration) <= 0.001, `reduced motion: ${motionDuration}`);
  assert.equal(errors.length, 0, errors.join("\n"));
  console.log("PASS: skip failure/success, 2/2 integrity, rotating questions, backup, refresher, guide navigation and reduced motion");
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}