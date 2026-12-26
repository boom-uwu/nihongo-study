import {expandNavigation} from './navigation-helper.mjs';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
const base = process.env.APP_URL || 'http://127.0.0.1:5175/';
const evidence = process.env.UI_EVIDENCE || '/root/nihongo-tools/declutter-evidence';
await mkdir(evidence, { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
try {
 const page = await browser.newPage();
 const errors = [];
 page.on('pageerror', error => errors.push(error.message));
 await page.addInitScript(() => localStorage.setItem('nihongo-onboarding-dismissed-v1', '1'));
 await page.goto(base);
 await page.locator('.course-kana').first().waitFor();
 for (const width of [1440, 390, 320]) {
  await page.setViewportSize({ width, height: width === 1440 ? 1000 : 844 });
  const profile = page.getByRole('navigation', { name: '個人區域' }).getByRole('button', { name: '個人檔案' });
  assert.equal(await page.locator('[data-tab=profile]').count(), 1, 'one profile navigation entry');
  assert.equal(await page.locator('nav[aria-label="學習區域"] [data-tab=profile]').count(), 0, 'profile moved out of main nav');
  await expandNavigation(page);await profile.click();
  await page.getByRole('heading', { name: '我的學習小檔案' }).waitFor();
  assert.equal(await profile.getAttribute('aria-current'), 'page');
  assert.equal(await profile.evaluate(el => el.classList.contains('active')), true);
  await profile.focus();
  assert.equal(await profile.evaluate(el => el === document.activeElement), true);
  assert.match(await page.locator('main').textContent(), /訪客模式・資料只在這個瀏覽器/);
  assert.equal(await page.locator('.sidebar-bottom, .tiny-seal').count(), 0);
  assert.doesNotMatch(await page.locator('.sidebar').textContent(), /不用一次學會全部|今天，認識一個新的字|匯出學習進度/);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `${evidence}/profile-${width}.png`, animations: 'disabled', fullPage: false });
  await page.locator('[data-tab=basic]').click();
  assert.equal(await profile.getAttribute('aria-current'), null);
  for (const tab of ['basic','kana','daily','exam','shop']) {
   await page.locator(`${tab==='daily'?'.right-rail':'.sidebar'} [data-tab=${tab}]`).click();
   assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${tab} fits ${width}`);
   assert.equal(await page.locator('.intro .eyebrow').count(), 0, 'no decorative page eyebrows');
   if (tab === 'basic') await page.screenshot({ path: `${evidence}/learning-${width}.png`, animations: 'disabled', fullPage: false });
  }
 }
 await page.setViewportSize({ width: 1100, height: 600 });
 await expandNavigation(page);await page.locator('.sidebar-profile [data-tab=profile]').click();
 await expandNavigation(page);await page.locator('[data-tab=more]').click();
 await page.locator('.more-popover [data-tab=help]').click();
 await page.getByRole('heading', { name: '幫助', exact: true }).waitFor();
 assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
 await page.screenshot({ path: `${evidence}/short-desktop.png`, animations: 'disabled', fullPage: false });
 await expandNavigation(page);await page.locator('[data-tab=more]').click();
 const download = page.waitForEvent('download');
 await page.locator('.more-popover [data-action=export]').click();
 assert.match((await download).suggestedFilename(), /^nihongo-progress-.*\.json$/);
 assert.deepEqual(errors, []);
 await writeFile(`${evidence}/results.json`, JSON.stringify({ passed: true, url: base, widths: [1440,390,320], checks: ['single footer profile navigation', 'active/current and keyboard focus', 'guest privacy retained', 'no promotional footer', 'no horizontal overflow', 'More exports JSON'], pageErrors: errors }, null, 2));
 console.log('PASS: footer profile and More export; evidence:', evidence);
} finally { await browser.close(); }
