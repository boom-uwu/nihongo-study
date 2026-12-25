// Render the actual website mascot, not a redrawn or substitute illustration.
// Run from the repository: node scripts/generate-app-icons.mjs
import { readFile, mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const root = new URL('../', import.meta.url);
const main = await readFile(new URL('src/main.js', root), 'utf8');
const css = await readFile(new URL('src/style.css', root), 'utf8');
const mascot = main.match(/const mascot=`([^`]+)`;/)?.[1];
if (!mascot) throw Error('Website mascot markup not found');
// Only the canonical mascot rules, excluding responsive/contextual overrides.
const selectors = ['.riceball', '.riceball:before,.riceball:after', '.riceball:after', '.rice-face', '.rice-face i', '.rice-face i+i', '.rice-face b', '.seaweed'];
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
const mascotCss = selectors.map(selector => {
  const rule = rules.find(([, name]) => name.trim() === selector);
  if (!rule) throw Error(`Missing canonical mascot CSS: ${selector}`);
  return `${selector}{${rule[2]}}`;
}).join('\n');
const output = new URL('public/icons/', root);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  for (const size of [32, 180, 192, 512]) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    // 70% mascot width, leaving safe padding for iOS rounded corner masking.
    const scale = size * 0.70 / 148;
    await page.setContent(`<!doctype html><style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;background:#161f29}body{display:flex;align-items:center;justify-content:center}${mascotCss}.icon-art{width:148px;height:144px;flex:none;transform:scale(${scale})}</style><div class="icon-art">${mascot}</div>`);
    await page.screenshot({ path: new URL(`riceball-v1-${size}.png`, output).pathname, omitBackground: false, animations: 'disabled' });
    await page.close();
    console.log(`Rendered ${size}×${size} from src/main.js + src/style.css`);
  }
} finally {
  await browser.close();
}
