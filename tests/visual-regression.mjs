// Pixel regression guard for the styles refactor.
//
// Screenshots the key pages at three widths against a deployed build and compares them with
// the PNGs committed in tests/visual-baseline/. Any change in layout, colour or type shows up
// as a percentage of differing pixels, per shot and per 400px band.
//
// Measured noise floor: the same build captured twice differs by at most 0.06% of pixels, so the
// default threshold is 0.2%. A real styling change moves whole regions: injecting a different
// background, container width and button colour into /en/join/ scores 5.0%.
//
// Usage:
//   node tests/visual-regression.mjs --base <url>            compare against the baseline
//   node tests/visual-regression.mjs --base <url> --update    rewrite the baseline
//   CHROME=/path/to/chrome  browser binary (default /usr/bin/google-chrome)
//
// Options: --base <url> (required), --update, --threshold <percent> (default 0.2),
//          --height <px> capture height (default 2000), --only <substring> for one page,
//          --inject <file.css> extra CSS to apply before each shot (used to prove the guard
//          catches a change, and to preview a candidate change without building it).
import puppeteer from 'puppeteer-core';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import fs from 'node:fs';
import path from 'node:path';

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 ? process.argv[i + 1] : fallback;
};
const has = (name) => process.argv.includes(`--${name}`);

const BASE = arg('base');
if (!BASE) {
  console.error('visual-regression: --base <url> is required');
  process.exit(2);
}
const THRESHOLD = Number(arg('threshold', '0.2'));
const CAPTURE_H = Number(arg('height', '2000'));
const ONLY = arg('only', '');
const INJECT = arg('inject', '');
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const BASELINE = 'tests/visual-baseline';
const OUTPUT = 'tests/output/visual';

const PAGES = ['/en/', '/en/components/', '/en/join/'];
const VIEWPORTS = [{ width: 320, height: 800 }, { width: 390, height: 844 }, { width: 1280, height: 900 }];

const nameOf = (page, width) =>
  `${page === '/en/' ? 'home' : page.replace(/^\/en\//, '').replace(/\/$/, '').replace(/\//g, '-')}-${width}`;

// Everything that would otherwise differ between two runs of the same build: animation
// position, scroll-reveal state, font loading, and the animated layers (the fixed grain
// texture, #net and the WebGL canvases). They are masked, not compared.
const SETTLE = `
  *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }
  html { scroll-behavior: auto !important; }
  .grain, #net, canvas { visibility: hidden !important; }
` + (INJECT ? fs.readFileSync(INJECT, 'utf8') : '');

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1', '--hide-scrollbars',
    '--disable-lcd-text', '--font-render-hinting=none', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});

async function shoot(page, viewport, file) {
  const tab = await browser.newPage();
  await tab.setViewport({ ...viewport, deviceScaleFactor: 1 });
  await tab.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  // The join page counts down to a live deadline, so its digits differ on every run and would fail
  // the guard by themselves. Pin the clock to one instant so two runs compare like with like.
  await tab.evaluateOnNewDocument(() => {
    const FIXED = Date.UTC(2026, 11, 5, 0, 0, 0);
    const RealDate = Date;
    class FixedDate extends RealDate {
      constructor(...args) {
        if (args.length === 0) super(FIXED);
        else super(...args);
      }
      static now() {
        return FIXED;
      }
    }
    globalThis.Date = FixedDate;
  });
  await tab.goto(BASE + page, { waitUntil: 'networkidle0', timeout: 60000 });
  await tab.addStyleTag({ content: SETTLE });
  await tab.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
  // Walk the page so scroll-triggered reveals have run, then return to the top.
  await tab.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
    // Images still decoding are the one thing left that can differ between runs. Bounded, so a
    // long page of artwork cannot stall the run.
    await Promise.race([
      Promise.all([...document.images].map((img) => img.decode().catch(() => {}))),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
    await new Promise((r) => setTimeout(r, 300));
  });
  // Clip rather than stretch the viewport, so vh-sized elements keep their real size.
  const height = await tab.evaluate(() => document.body.scrollHeight);
  await tab.screenshot({ path: file, clip: { x: 0, y: 0, width: viewport.width, height: Math.min(height, CAPTURE_H) }, captureBeyondViewport: true });
  await tab.close();
  return Math.min(height, CAPTURE_H);
}

// Differing pixels per 400px band, so a report points at the part of the page that moved.
function bands(a, b, diff, width, height) {
  const out = [];
  for (let y = 0; y < height; y += 400) {
    const h = Math.min(400, height - y);
    let count = 0;
    for (let yy = y; yy < y + h; yy++) {
      for (let x = 0; x < width; x++) {
        const i = (yy * width + x) * 4;
        if (diff.data[i] === 255 && diff.data[i + 1] === 0) count++;
      }
    }
    out.push(+(100 * count / (h * width)).toFixed(2));
  }
  return out;
}

fs.mkdirSync(OUTPUT, { recursive: true });
fs.mkdirSync(BASELINE, { recursive: true });

const rows = [];
let worst = 0;
for (const page of PAGES) {
  if (ONLY && !page.includes(ONLY)) continue;
  for (const viewport of VIEWPORTS) {
    const name = nameOf(page, viewport.width);
    const current = path.join(OUTPUT, `${name}.png`);
    await shoot(page, viewport, current);
    const baselineFile = path.join(BASELINE, `${name}.png`);
    if (has('update') || !fs.existsSync(baselineFile)) {
      fs.copyFileSync(current, baselineFile);
      rows.push({ name, status: has('update') ? 'baseline written' : 'baseline created' });
      continue;
    }
    const a = PNG.sync.read(fs.readFileSync(baselineFile));
    const b = PNG.sync.read(fs.readFileSync(current));
    const width = Math.min(a.width, b.width);
    const height = Math.min(a.height, b.height);
    const crop = (img) => {
      const out = new PNG({ width, height });
      PNG.bitblt(img, out, 0, 0, width, height, 0, 0);
      return out;
    };
    const diff = new PNG({ width, height });
    const count = pixelmatch(crop(a).data, crop(b).data, diff.data, width, height, { threshold: 0.1, includeAA: false });
    fs.writeFileSync(path.join(OUTPUT, `diff-${name}.png`), PNG.sync.write(diff));
    const pct = 100 * count / (width * height);
    worst = Math.max(worst, pct);
    const resized = a.height !== b.height || a.width !== b.width;
    rows.push({ name, status: resized ? `size ${a.width}x${a.height} -> ${b.width}x${b.height}` : 'compared', pct: +pct.toFixed(3), px: count, bands: bands(a, b, diff, width, height) });
  }
}
await browser.close();

console.log(`visual regression against ${BASE}`);
for (const r of rows) {
  if (r.pct === undefined) console.log(`  ${r.name.padEnd(20)} ${r.status}`);
  else console.log(`  ${r.name.padEnd(20)} ${r.pct.toFixed(3)}%  ${r.px}px  bands ${r.bands.join(' ')}${r.status !== 'compared' ? `  (${r.status})` : ''}`);
}
if (has('update')) {
  console.log(`\nbaseline written to ${BASELINE}`);
  process.exit(0);
}
const failed = rows.filter((r) => r.pct === undefined || r.pct > THRESHOLD);
console.log(`\nworst ${worst.toFixed(3)}% (threshold ${THRESHOLD}%)`);
if (failed.length) {
  console.error(`\nvisual regression in ${failed.length} shot(s): ${failed.map((r) => r.name).join(', ')}`);
  console.error(`diff images: ${OUTPUT}`);
  process.exit(1);
}
console.log('no visual change');
