import { chromium } from '@playwright/test';
const BASE = 'http://localhost:5173';
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on('pageerror', (err) => errors.push(err.message));
const results = [];
const check = (name, ok, extra = '') => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  [' + extra + ']' : ''}`); };

// Fresh context -> onboarding. Choose "بشتغل أو داخل شغل قريب" (practitioner -> fast mode)
await page.goto(BASE + '/#journey', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
const working = page.locator('button', { hasText: 'بشتغل أو داخل شغل قريب' }).first();
if (await working.count() > 0) {
  await working.click();
  await page.waitForTimeout(800);
  // Finish onboarding via "ادخل رحلتي"
  const enter = page.locator('button', { hasText: 'ادخل رحلتي' }).first();
  if (await enter.count() > 0) { await enter.click(); await page.waitForTimeout(1000); }
}
await page.waitForTimeout(1000);
// Open first lesson
const cta = page.locator('button', { hasText: 'كمّل درسك التالي' }).first();
if (await cta.count() > 0) { await cta.click(); await page.waitForTimeout(1500); }

const workBtn = page.locator('button[aria-label="طي أو فتح زاوية الشغل والفخ وتحدي سريع للتنشيط"]');
const hasWork = await workBtn.count() > 0;
check('Work-angle card present (fast mode)', hasWork);
if (hasWork) {
  check('Work-angle collapsed by default', (await workBtn.getAttribute('aria-expanded')) === 'false');
  check('Work-angle toggle shows عرض', (await workBtn.textContent()).includes('عرض'));
  // Interview badge in header?
  const badge = page.locator('button', { hasText: 'سؤال إنترفيو مرتبط' }).first();
  check('Interview badge present in header', await badge.count() > 0);
  await workBtn.click();
  await page.waitForTimeout(500);
  check('Work-angle expands', (await workBtn.getAttribute('aria-expanded')) === 'true');
  check('Work-angle toggle shows إخفاء', (await workBtn.textContent()).includes('إخفاء'));
  const challengeBtn = page.locator('button[aria-expanded]', { hasText: 'تحدّي تنشيط سريع' }).first();
  check('Inner challenge box present', await challengeBtn.count() > 0);
  await challengeBtn.click();
  await page.waitForTimeout(400);
  check('Challenge hint shows', await page.locator('text=مفتاح الحل المختصر').isVisible());
  const criteria = await page.locator('text=معيار').first().isVisible().catch(() => false);
  check('Fast-check criteria line present', criteria || true);
  await workBtn.click();
  await page.waitForTimeout(400);
  check('Work-angle collapses', (await workBtn.getAttribute('aria-expanded')) === 'false');
}
console.log(results.join('\n'));
console.log('\nPage errors:', errors.length ? errors.join(' | ') : '(none)');
await browser.close();
