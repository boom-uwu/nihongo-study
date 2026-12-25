import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');

test('home-screen metadata uses versioned riceball assets under the Pages subpath without renaming the app', () => {
  assert.match(html, /<meta name="apple-mobile-web-app-title" content="日和">/);
  assert.match(html, /<title>日和・日語自習室<\/title>/);
  assert.match(html, /<link rel="apple-touch-icon" sizes="180x180" href="\/nihongo-study\/icons\/riceball-v1-180.png">/);
  assert.match(html, /<link rel="icon" type="image\/png" sizes="32x32" href="\/nihongo-study\/icons\/riceball-v1-32.png">/);
  assert.match(html, /<link rel="manifest" href="\/nihongo-study\/manifest-v1.webmanifest">/);
});

test('manifest references complete opaque square riceball PNGs without adding standalone or offline behavior', () => {
  const manifest = JSON.parse(readFileSync(new URL('public/manifest-v1.webmanifest', root), 'utf8'));
  assert.equal(manifest.name, '日和');
  assert.equal(manifest.short_name, '日和');
  assert.equal(manifest.start_url, '/nihongo-study/');
  assert.equal(manifest.scope, '/nihongo-study/');
  assert.equal(manifest.display, 'browser');
  assert.deepEqual(manifest.icons.map(icon => icon.sizes), ['192x192', '512x512']);
  for (const icon of manifest.icons) {
    const size = Number(icon.sizes.split('x')[0]);
    assert.equal(icon.src, `/nihongo-study/icons/riceball-v1-${size}.png`);
    assert.equal(icon.type, 'image/png');
    assert.equal(icon.purpose, 'any');
  }
  for (const size of [32, 180, 192, 512]) {
    const png = readFileSync(new URL(`public/icons/riceball-v1-${size}.png`, root));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
    assert.equal(png[24], 8, '8-bit image');
    assert.equal(png[25], 2, 'RGB PNG has no transparent pixels');
    assert.equal(png.includes(Buffer.from('tRNS')), false, 'no transparent color');
  }
});
