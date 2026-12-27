import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://localhost:5173/#journey', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
const skip = page.locator('button', { hasText: 'تخطي والدخول' }).first();
if (await skip.count() > 0) { await skip.click(); await page.waitForTimeout(800); }
await page.goto('http://localhost:5173/#journey', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
// Click the current lesson CTA
const cta = page.locator('button', { hasText: 'كمّل درسك التالي' }).first();
console.log('CTA count:', await cta.count());
if (await cta.count() > 0) { await cta.click(); await page.waitForTimeout(1500); }
const hash = await page.evaluate(() => window.location.hash);
console.log('hash after CTA:', hash);
const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 500));
console.log('--- BODY ---');
console.log(bodyText);
console.log('--- END ---');
const guideCount = await page.locator('button[aria-expanded]', { hasText: 'مذكرة الشرح الكاملة' }).count();
console.log('study guide header count:', guideCount);
await browser.close();
