import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://localhost:5173/#lesson/lesson_1_equation', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
const skip = page.locator('button', { hasText: 'تخطي والدخول' }).first();
if (await skip.count() > 0) { await skip.click(); await page.waitForTimeout(800); }
await page.goto('http://localhost:5173/#lesson/lesson_1_equation', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 800));
console.log('--- BODY ---');
console.log(bodyText);
console.log('--- END ---');
const hash = await page.evaluate(() => window.location.hash);
console.log('hash:', hash);
await browser.close();
