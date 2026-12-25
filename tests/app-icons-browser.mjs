import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const base = process.env.APP_URL || 'http://127.0.0.1:5176/nihongo-study/';
const evidence = process.env.ICON_EVIDENCE || '/root/nihongo-tools/icon-evidence';
await mkdir(evidence, { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base, { waitUntil: 'networkidle' });
  assert.equal(await page.title(), '日和・日語自習室');
  assert.equal(await page.locator('meta[name=apple-mobile-web-app-title]').getAttribute('content'), '日和');
  const metadata = await page.evaluate(() => Object.fromEntries(['apple-touch-icon', 'icon', 'manifest'].map(rel => [rel, document.querySelector(`link[rel="${rel}"]`)?.href])));
  const origin = new URL(base).origin;
  assert.equal(metadata['apple-touch-icon'], `${origin}/nihongo-study/icons/riceball-v1-180.png`);
  assert.equal(metadata.icon, `${origin}/nihongo-study/icons/riceball-v1-32.png`);
  assert.equal(metadata.manifest, `${origin}/nihongo-study/manifest-v1.webmanifest`);
  const response = await page.request.get(metadata.manifest);
  assert.equal(response.status(), 200);
  const manifest = await response.json();
  assert.equal(manifest.name, '日和');
  assert.equal(manifest.short_name, '日和');
  assert.equal(manifest.display, 'browser');
  const images = [];
  for (const size of [32, 180, 192, 512]) {
    const url = `${origin}/nihongo-study/icons/riceball-v1-${size}.png`;
    const asset = await page.request.get(url);
    assert.equal(asset.status(), 200);
    assert.match(asset.headers()['content-type'], /image\/png/);
    const pixels = await page.evaluate(async ({ url }) => {
      const image = new Image(); image.src = url; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d'); context.drawImage(image, 0, 0);
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let opaque = true, foreground = 0;
      let minX = canvas.width, minY = canvas.height, maxX = -1, maxY = -1;
      for (let p = 0; p < data.length; p += 4) {
        opaque &&= data[p + 3] === 255;
        if (data[p] !== 22 || data[p + 1] !== 31 || data[p + 2] !== 41) {
          const x = (p / 4) % canvas.width, y = Math.floor(p / 4 / canvas.width);
          minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); foreground++;
        }
      }
      return { width: canvas.width, height: canvas.height, opaque, foreground, bounds: [minX, minY, maxX, maxY] };
    }, { url });
    assert.equal(pixels.width, size); assert.equal(pixels.height, size); assert.equal(pixels.opaque, true);
    assert.ok(pixels.foreground > size * size * .25, 'mascot is visible');
    assert.ok(pixels.bounds[0] >= size * .10 && pixels.bounds[1] >= size * .10 && pixels.bounds[2] < size * .90 && pixels.bounds[3] < size * .90, 'mascot has safe padding');
    images.push({ url, ...pixels });
  }
  const skip = page.locator('[data-action=onboarding-skip]');
  if (await skip.count()) await skip.first().click();
  await page.screenshot({ path: `${evidence}/mobile-site.png`, animations: 'disabled', fullPage: true });
  const iconPage = await browser.newPage({ viewport: { width: 512, height: 512 } });
  await iconPage.goto(`${origin}/nihongo-study/icons/riceball-v1-512.png`);
  await iconPage.locator('img').screenshot({ path: `${evidence}/riceball-icon.png` });
  assert.deepEqual(errors, []);
  await writeFile(`${evidence}/browser-icon-results.json`, JSON.stringify({ base, metadata, manifest, images, errors }, null, 2));
  console.log('PASS browser icon metadata, manifest, all PNGs opaque/decoded/padded, unchanged title and mobile smoke');
} finally {
  await browser.close();
}
