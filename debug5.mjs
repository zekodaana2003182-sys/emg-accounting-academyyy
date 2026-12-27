import { chromium } from '@playwright/test';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto('http://localhost:5173/#journey', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
const working = page.locator('button', { hasText: 'بشتغل أو داخل شغل قريب' }).first();
console.log('working btn:', await working.count());
if (await working.count() > 0) {
  await working.click();
  await page.waitForTimeout(1000);
  // dump visible buttons
  const btns = await page.locator('button').evaluateAll((els) => els.map((e) => (e.textContent || '').trim()).filter(Boolean).slice(0, 20));
  console.log('buttons after select:', JSON.stringify(btns));
  // check localStorage state
  const st = await page.evaluate(() => {
    try { const s = JSON.parse(localStorage.getItem('emg_academy_v1') || '{}'); return { startingTrack: s.startingTrack, recommendedStartLevel: s.recommendedStartLevel, beginnerMode: s.beginnerMode }; } catch { return null; }
  });
  console.log('state:', JSON.stringify(st));
}
await browser.close();
