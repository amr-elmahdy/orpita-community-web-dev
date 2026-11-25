// Pixel comparison between the v43 static page and the Next.js build.
// Usage: node tests/visual-compare.mjs <v43-url> <next-url>
import puppeteer from 'puppeteer-core';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import fs from 'node:fs';

const [, , oldUrl = 'http://localhost:4200/', newUrl = 'http://localhost:4100/'] = process.argv;
const chrome = process.env.CHROME || '/usr/bin/google-chrome';
fs.mkdirSync('tests/output', { recursive: true });

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: 'new',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

async function shoot(url, w, h, name) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 3500));
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const file = `tests/output/${name}.png`;
  await page.screenshot({ path: file, fullPage: true });
  await page.close();
  return { file, height };
}

const results = [];
for (const [w, h] of [[390, 844], [1360, 900]]) {
  const a = await shoot(oldUrl, w, h, `v43-${w}`);
  const b = await shoot(newUrl, w, h, `next-${w}`);
  const A = PNG.sync.read(fs.readFileSync(a.file));
  const B = PNG.sync.read(fs.readFileSync(b.file));
  const W = A.width, H = Math.min(A.height, B.height);
  const crop = (img) => { const o = new PNG({ width: W, height: H }); PNG.bitblt(img, o, 0, 0, W, H, 0, 0); return o; };
  const diff = new PNG({ width: W, height: H });
  const n = pixelmatch(crop(A).data, crop(B).data, diff.data, W, H, { threshold: 0.12 });
  fs.writeFileSync(`tests/output/diff-${w}.png`, PNG.sync.write(diff));
  // per 400px band
  const bands = [];
  for (let y = 0; y < H; y += 400) {
    const bh = Math.min(400, H - y);
    let c = 0;
    for (let yy = y; yy < y + bh; yy++) for (let x = 0; x < W; x++) { const i = (yy * W + x) * 4; if (diff.data[i] === 255 && diff.data[i + 1] === 0) c++; }
    bands.push(+(100 * c / (bh * W)).toFixed(1));
  }
  results.push({ width: w, v43Height: a.height, nextHeight: b.height, diffPct: +(100 * n / (W * H)).toFixed(2), bandsPct: bands });
}
console.log(JSON.stringify(results, null, 1));
await browser.close();
