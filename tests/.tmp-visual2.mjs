import puppeteer from 'puppeteer-core';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import fs from 'node:fs';

const M = 'https://orpita-community-preview.web.app';
const I = 'https://orpita-community-preview--identity-tafp0oz1.web.app';
const routes = ['/en/', '/en/about/', '/en/contact/', '/en/game-research/', '/en/games/', '/en/join/', '/en/news/', '/en/privacy/', '/en/seasons/', '/en/under-construction/', '/en/games/the-last-lantern/', '/en/games/one-more-day/', '/en/games/catastrophe/', '/en/games/rewind/', '/en/games/final-notice/', '/en/news/fcai-gd-club-jam-3/', '/en/news/gmtk-game-jam-2026/', '/en/news/brackeys-game-jam-2026-2/', '/en/news/orpita-mini-game-jam-2026/', '/en/news/gmtk-game-jam-2025/', '/en/nope-404/'];
const slice = Number(process.env.SLICE || 0);
const per = Number(process.env.PER || 4);
const mine = routes.slice(slice * per, slice * per + per);
const widths = (process.env.WIDTHS || '390,1360').split(',').map(Number);
fs.mkdirSync('tests/output/visual2', { recursive: true });
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function shoot(url, w, name) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 900, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.evaluate(() => document.fonts.ready).catch(() => {});
  await new Promise((r) => setTimeout(r, 2600));
  const file = `tests/output/visual2/${name}.png`;
  await page.screenshot({ path: file, fullPage: true });
  await page.close();
  return file;
}

for (const route of mine) {
  for (const w of widths) {
    const slug = (route.replace(/\//g, '_') || 'root') + '_' + w;
    let line = `${route} @${w}`;
    try {
      const a = await shoot(M + route, w, `base${slug}`);
      const b = await shoot(I + route, w, `new${slug}`);
      const A = PNG.sync.read(fs.readFileSync(a));
      const B = PNG.sync.read(fs.readFileSync(b));
      const width = Math.min(A.width, B.width), height = Math.min(A.height, B.height);
      const crop = (img) => { const out = new PNG({ width, height }); PNG.bitblt(img, out, 0, 0, width, height, 0, 0); return out; };
      const Ca = crop(A), Cb = crop(B);
      const diff = new PNG({ width, height });
      const n = pixelmatch(Ca.data, Cb.data, diff.data, width, height, { threshold: 0.1 });
      const pct = (100 * n) / (width * height);
      fs.writeFileSync(`tests/output/visual2/diff${slug}.png`, PNG.sync.write(diff));
      line += ` diff=${pct.toFixed(3)}% size=${A.width}x${A.height}->${B.width}x${B.height}`;
      console.log(line);
    } catch (e) {
      console.log(line + ' ERROR ' + String(e).slice(0, 120));
    }
  }
}
await browser.close();
