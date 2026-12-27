import { chromium } from '@playwright/test';
const BASE = 'http://localhost:5173';
const errors = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
page.on('pageerror', (err) => errors.push('PAGEERROR: ' + err.message));
const results = [];
const check = (name, ok, extra = '') => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  [' + extra + ']' : ''}`); };

function luminance(r, g, b) { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }
function parseRGB(s) { const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 } : null; }
function contrast(fg, bg) { const L1 = luminance(fg.r, fg.g, fg.b), L2 = luminance(bg.r, bg.g, bg.b); const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1]; return (hi + 0.05) / (lo + 0.05); }
async function hoveredContrast(locator) {
  const box = await locator.boundingBox();
  if (!box) return null;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(250);
  return locator.evaluate((el) => {
    const parse = (s) => { const m = s.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/); return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 } : null; };
    const layers = []; let node = el;
    while (node && node !== document.documentElement) { const c = parse(getComputedStyle(node).backgroundColor); if (c && c.a > 0) layers.push(c); node = node.parentElement; }
    let acc = { r: 255, g: 255, b: 255 };
    for (let i = layers.length - 1; i >= 0; i--) { const c = layers[i]; acc = { r: Math.round(c.a * c.r + (1 - c.a) * acc.r), g: Math.round(c.a * c.g + (1 - c.a) * acc.g), b: Math.round(c.a * c.b + (1 - c.a) * acc.b) }; }
    let color = getComputedStyle(el).color;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t;
    while ((t = walker.nextNode())) { if (t.textContent.trim()) { const p = t.parentElement; if (p && p.offsetParent !== null) { color = getComputedStyle(p).color; break; } } }
    return { bg: `rgb(${acc.r}, ${acc.g}, ${acc.b})`, color };
  });
}
async function dismissOnboarding() { await page.waitForTimeout(800); const skip = page.locator('button', { hasText: 'تخطي والدخول' }).first(); if (await skip.count() > 0) { await skip.click(); await page.waitForTimeout(800); } }
async function setTheme(dark) { await page.evaluate((d) => document.documentElement.setAttribute('data-theme', d ? 'dark' : 'light'), dark); await page.waitForTimeout(350); }
async function openFirstLesson() {
  await page.goto(BASE + '/#journey', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  const cta = page.locator('button', { hasText: 'كمّل درسك التالي' }).first();
  if (await cta.count() > 0) { await cta.click(); await page.waitForTimeout(1500); }
}

// Open lesson 1 via journey
await page.goto(BASE + '/#journey', { waitUntil: 'networkidle' });
await dismissOnboarding();
await openFirstLesson();

// 1) Settings bar NOT visible
const settingsBar = await page.locator('text=الوضع السريع · زميلك في الشركة').count();
const modeGroup = await page.locator('[aria-label="وضع عرض الدرس"]').count();
check('Settings bar NOT visible in lesson', settingsBar === 0 && modeGroup === 0);

// 2) Study guide FIRST under tab 1
const guideHeader = page.locator('button[aria-expanded]', { hasText: 'مذكرة الشرح الكاملة' }).first();
check('Study guide header visible', await guideHeader.isVisible());
const guideTop = await guideHeader.evaluate((el) => el.getBoundingClientRect().top);
check('Study guide near top (no long scroll)', guideTop < 700, `top=${Math.round(guideTop)}px`);

// 3) Objectives accordion below guide, collapsed
const objBtn = page.locator('button[aria-label="طي أو فتح أهداف الدرس"]');
check('Objectives accordion exists', await objBtn.count() > 0);
check('Objectives collapsed by default', (await objBtn.getAttribute('aria-expanded')) === 'false');
const objTop = await objBtn.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
const guideAbsTop = await guideHeader.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
check('Objectives BELOW study guide', objTop > guideAbsTop, `obj@${Math.round(objTop)} > guide@${Math.round(guideAbsTop)}`);
check('Objectives toggle shows عرض', (await objBtn.textContent()).includes('عرض'));
await objBtn.click();
await page.waitForTimeout(500);
check('Objectives expands', (await objBtn.getAttribute('aria-expanded')) === 'true');
check('Objectives toggle shows إخفاء when open', (await objBtn.textContent()).includes('إخفاء'));
const objItems = await objBtn.locator('..').locator('li').count();
check(`Objectives shows all items (got ${objItems})`, objItems >= 3);
await objBtn.click();
await page.waitForTimeout(400);
check('Objectives collapses', (await objBtn.getAttribute('aria-expanded')) === 'false');

// 4) Work angle / analogy at END, collapsed
const workBtn = page.locator('button[aria-label="طي أو فتح زاوية الشغل والفخ وتحدي سريع للتنشيط"]');
const analogyBtn = page.locator('button[aria-label="طي أو فتح التشبيه البسيط"]');
const hasWork = await workBtn.count() > 0;
const hasAnalogy = await analogyBtn.count() > 0;
check('Work-angle OR analogy card present', hasWork || hasAnalogy, `work=${hasWork} analogy=${hasAnalogy}`);
if (hasWork) {
  check('Work-angle collapsed by default', (await workBtn.getAttribute('aria-expanded')) === 'false');
  const workTop = await workBtn.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  check('Work-angle BELOW objectives (at end)', workTop > objTop, `work@${Math.round(workTop)} > obj@${Math.round(objTop)}`);
  check('Work-angle toggle shows عرض', (await workBtn.textContent()).includes('عرض'));
  await workBtn.click();
  await page.waitForTimeout(500);
  check('Work-angle expands', (await workBtn.getAttribute('aria-expanded')) === 'true');
  const challengeBtn = page.locator('button[aria-expanded]', { hasText: 'تحدّي تنشيط سريع' }).first();
  check('Inner challenge box present', await challengeBtn.count() > 0);
  await challengeBtn.click();
  await page.waitForTimeout(400);
  check('Challenge hint shows on open', await page.locator('text=مفتاح الحل المختصر').isVisible());
  await workBtn.click();
  await page.waitForTimeout(400);
  check('Work-angle collapses', (await workBtn.getAttribute('aria-expanded')) === 'false');
}
if (hasAnalogy) {
  check('Analogy collapsed by default', (await analogyBtn.getAttribute('aria-expanded')) === 'false');
  await analogyBtn.click();
  await page.waitForTimeout(400);
  check('Analogy expands', (await analogyBtn.getAttribute('aria-expanded')) === 'true');
}

// 5) Dark mode hover contrast
await setTheme(true);
let hc = await hoveredContrast(guideHeader);
let bg = parseRGB(hc.bg), fg = parseRGB(hc.color), ratio = contrast(fg, bg);
check('DARK: guide header hover contrast >= 4.5', ratio >= 4.5, `ratio=${ratio.toFixed(2)}`);
hc = await hoveredContrast(objBtn);
bg = parseRGB(hc.bg); fg = parseRGB(hc.color); ratio = contrast(fg, bg);
check('DARK: objectives header hover contrast >= 4.5', ratio >= 4.5, `ratio=${ratio.toFixed(2)}`);
if (hasWork) { hc = await hoveredContrast(workBtn); bg = parseRGB(hc.bg); fg = parseRGB(hc.color); ratio = contrast(fg, bg); check('DARK: work-angle header hover contrast >= 4.5', ratio >= 4.5, `ratio=${ratio.toFixed(2)}`); }
if (hasAnalogy) { hc = await hoveredContrast(analogyBtn); bg = parseRGB(hc.bg); fg = parseRGB(hc.color); ratio = contrast(fg, bg); check('DARK: analogy header hover contrast >= 4.5', ratio >= 4.5, `ratio=${ratio.toFixed(2)}`); }

// 6) Light mode hover contrast
await setTheme(false);
hc = await hoveredContrast(guideHeader);
bg = parseRGB(hc.bg); fg = parseRGB(hc.color); ratio = contrast(fg, bg);
check('LIGHT: guide header hover contrast >= 4.5', ratio >= 4.5, `ratio=${ratio.toFixed(2)}`);
hc = await hoveredContrast(objBtn);
bg = parseRGB(hc.bg); fg = parseRGB(hc.color); ratio = contrast(fg, bg);
check('LIGHT: objectives header hover contrast >= 4.5', ratio >= 4.5, `ratio=${ratio.toFixed(2)}`);

// 7) Tabs still work
const tab2 = page.locator('nav[aria-label="خطوات الدرس"] button').nth(1);
await tab2.click();
await page.waitForTimeout(800);
check('Tab 2 (محلول) clickable', true);
const tab3 = page.locator('nav[aria-label="خطوات الدرس"] button').nth(2);
await tab3.click();
await page.waitForTimeout(800);
check('Tab 3 (شبه) clickable', true);
const tab4 = page.locator('nav[aria-label="خطوات الدرس"] button').nth(3);
await tab4.click();
await page.waitForTimeout(800);
check('Tab 4 (مستقل) clickable', true);

// 8) No horizontal scroll
const hScroll = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
check('No horizontal scroll at 390px', !hScroll);

// 9) Desktop 1280px
await page.setViewportSize({ width: 1280, height: 800 });
await openFirstLesson();
const settingsBar1280 = await page.locator('text=الوضع السريع · زميلك في الشركة').count();
check('Settings bar NOT visible at 1280px', settingsBar1280 === 0);
const guideTop1280 = await page.locator('button[aria-expanded]', { hasText: 'مذكرة الشرح الكاملة' }).first().evaluate((el) => el.getBoundingClientRect().top);
check('Study guide first at 1280px', guideTop1280 < 600, `top=${Math.round(guideTop1280)}px`);
const hScroll1280 = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
check('No horizontal scroll at 1280px', !hScroll1280);

console.log(results.join('\n'));
console.log('\nConsole errors:', errors.length ? errors.join(' | ') : '(none)');
await browser.close();
