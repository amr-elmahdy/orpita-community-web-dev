// Pixel diff between two builds of the site.
//
// Loads every route in two builds side by side at a phone and a desktop width, and reports how
// far apart they are as a percentage of differing pixels. A shot that moves more than the
// threshold gets a diff image next to its two screenshots.
//
// Usage:
//   node tests/visual-diff/compare.mjs --a <url|dir> --b <url|dir> [options]
//
// Options:
//   --a, --b        the two sides: a preview URL or a built directory (served on a free port)
//   --widths        390,820,1360 by default
//   --height        cap the capture at this height in pixels, 3000 by default (--full for the page)
//   --threshold     percent of differing pixels that counts as a change, 0.2 by default
//   --only          one route, or a substring of one
//   --routes        a file of routes to use instead of discovering them
//   --jobs          shots taken in parallel, 1 by default. Above 1 the shots race the page's own
//                   load state and can report differences between two identical builds
//   --out           output directory, tests/output/visual-diff by default
//   --report        also write the result as JSON to this file
//   --click         CSS selectors, comma separated, clicked on every page before the shot, for
//                   anything that only exists once a dialog, tab or accordion is open
//   --allow         extra hosts to let through, comma separated (the two sides are always allowed)
//   --fail-on-diff  exit 1 when any shot is over the threshold or could not be compared
//
// CHROME=/path/to/chrome overrides the browser binary (/usr/bin/google-chrome by default).

import puppeteer from 'puppeteer-core';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from '../static-server.mjs';
import { discoverRoutes } from './routes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > -1 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : fallback;
};
const has = (name) => process.argv.includes(`--${name}`);

const A_ARG = arg('a');
const B_ARG = arg('b');
if (!A_ARG || !B_ARG) {
  console.error('visual-diff: --a <url|dir> and --b <url|dir> are required');
  console.error('  example: node tests/visual-diff/compare.mjs --a https://main.example.app --b https://branch.example.app');
  console.error('  example: node tests/visual-diff/compare.mjs --a ../main-build/out --b out');
  process.exit(2);
}

const THRESHOLD = Number(arg('threshold', '0.2'));
const CAPTURE_H = has('full') ? Infinity : Number(arg('height', '3000'));
const WIDTHS = arg('widths', '390,820,1360').split(',').map((w) => Number(w.trim())).filter(Boolean);
const ONLY = arg('only', '');
const CLICKS = arg('click', '').split(',').map((selector) => selector.trim()).filter(Boolean);
const JOBS = Math.max(1, Number(arg('jobs', '1')));
const OUT = path.resolve(ROOT, arg('out', 'tests/output/visual-diff'));
const REPORT = arg('report');
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const ALLOW = new Set(arg('allow', '').split(',').map((h) => h.trim()).filter(Boolean));

const freePort = () =>
  new Promise((resolve) => {
    const server = net.createServer();
    server.listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

/** A side is either an http(s) URL or a directory holding a built site. */
async function openSide(input, label) {
  if (/^https?:\/\//i.test(input)) return { base: input.replace(/\/+$/, ''), close: () => {} };
  let dir = path.resolve(ROOT, input);
  if (fs.existsSync(path.join(dir, 'out', 'index.html'))) dir = path.join(dir, 'out');
  if (!fs.existsSync(path.join(dir, 'index.html'))) {
    console.error(`visual-diff: ${label} is not a URL and not a built directory (no index.html in ${dir})`);
    process.exit(2);
  }
  const port = await freePort();
  const server = await serve(dir, port);
  return { base: `http://localhost:${port}`, dir, close: () => server.close() };
}

// Everything that differs between two runs of the same build and would drown a real change:
// animation and transition position, the fixed grain texture, the canvas network and the WebGL
// scenes. They are masked, not compared.
const SETTLE = `
  *, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }
  html { scroll-behavior: auto !important; }
  .grain, #net, canvas { visibility: hidden !important; }
`;

const slugOf = (route) => (route === '/' ? 'root' : route.replace(/^\/|\/$/g, '').replace(/\//g, '-'));

const LAUNCH = {
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1', '--hide-scrollbars',
    '--disable-lcd-text', '--font-render-hinting=none', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
};

const a = await openSide(A_ARG, '--a');
const b = await openSide(B_ARG, '--b');
const HOSTS = new Set([new URL(a.base).hostname, new URL(b.base).hostname, ...ALLOW]);

let routes = [];
if (arg('routes')) {
  routes = fs
    .readFileSync(path.resolve(ROOT, arg('routes')), 'utf8')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
} else {
  routes = await discoverRoutes({ root: ROOT, baseUrl: a.base, dir: a.dir });
}
if (ONLY) routes = routes.filter((route) => route.includes(ONLY));
if (!routes.length) {
  console.error('visual-diff: no routes to compare');
  process.exit(2);
}

fs.mkdirSync(OUT, { recursive: true });

let browser = null;
let launching = null;
async function ensureBrowser() {
  if (browser?.connected) return browser;
  if (!launching) {
    launching = puppeteer.launch(LAUNCH).then((instance) => {
      browser = instance;
      launching = null;
      return instance;
    });
  }
  return launching;
}

async function openTab() {
  const instance = await ensureBrowser();
  const page = await instance.newPage();
  await page.setRequestInterception(true);
  // Only the builds under test are fetched. The live Discord widget in the footer and the comment
  // store both answer differently on every run, and either one alone is enough to make two shots
  // of the same build differ, so anything off those two hosts is dropped.
  page.on('request', (request) => {
    const url = request.url();
    if (url.startsWith('data:') || url.startsWith('blob:')) return request.continue();
    try {
      if (HOSTS.has(new URL(url).hostname)) return request.continue();
    } catch {
      return request.continue();
    }
    return request.abort();
  });
  return page;
}

async function settle(page) {
  await page.addStyleTag({ content: SETTLE });
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
  });
  // Walk the page so scroll-triggered reveals and lazy images have run, then return to the top.
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  // Slides parked off-screen never load their lazy images, which leaves some cards blank on one
  // side of a run and filled on the other. Eager-load everything, then wait for it to arrive.
  await page.waitForNetworkIdle({ idleTime: 300, timeout: 1500 }).catch(() => {});
  await page.evaluate(async () => {
    const images = [...document.images];
    for (const image of images) image.loading = 'eager';
    const loaded = (image) => image.complete && image.naturalWidth > 0;
    for (let i = 0; i < 80 && images.some((image) => !loaded(image)); i++) {
      await new Promise((r) => setTimeout(r, 100));
    }
    await Promise.race([
      Promise.all(images.map((image) => image.decode().catch(() => {}))),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  // Anything behind a closed dialog, tab or accordion is invisible to a screenshot. --click opens
  // it first, so the state inside it is compared too.
  for (const selector of CLICKS) {
    try {
      await page.click(selector);
      await new Promise((r) => setTimeout(r, 400));
      await page.waitForNetworkIdle({ idleTime: 300, timeout: 1500 }).catch(() => {});
      await page.evaluate(async () => {
        const images = [...document.images];
        for (const image of images) image.loading = 'eager';
        await Promise.race([
          Promise.all(images.map((image) => image.decode().catch(() => {}))),
          new Promise((r) => setTimeout(r, 1500)),
        ]);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      });
    } catch (error) {
      console.log(`  could not click ${selector}: ${String(error.message).split('\n')[0]}`);
    }
  }
}

async function shoot(url, width, file) {
  // A tab of its own for every shot: reusing one after a full-page capture leaves the renderer
  // in a resized state and the next navigation can hang for a minute or more.
  const page = await openTab();
  try {
    return await shootOn(page, url, width, file);
  } finally {
    try {
      await page.close();
    } catch {
      /* already gone */
    }
  }
}

async function shootOn(page, url, width, file) {
  await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  // The join page counts down to a live deadline, so its digits would differ on every run.
  // Pin the clock to one instant so both sides are captured at the same moment.
  await page.evaluateOnNewDocument(() => {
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
  const t0 = Date.now();
  const mark = (label) => { if (process.env.VISUAL_DIFF_VERBOSE) console.error(`    ${url} ${width} ${label} ${Date.now() - t0}ms`); };
  const response = await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
  mark('goto');
  const status = response ? response.status() : 0;
  if (status >= 400) return { status, height: 0 };
  // The root route sends visitors on to /en/ with a script, so the document under the tab can be
  // replaced while the page is being settled. Settle again on whatever is there once it lands.
  try {
    await settle(page);
  } catch (error) {
    if (!/context|Target closed|detached|navigat/i.test(String(error.message))) throw error;
    await new Promise((r) => setTimeout(r, 500));
    await settle(page);
  }
  mark('settle');
  // A dialog that locks the page can leave the body shorter than the window, so never measure
  // below the viewport: an open dialog still has to be in the shot.
  const height = await page.evaluate(() =>
    Math.max(document.body.scrollHeight, document.documentElement.scrollHeight, window.innerHeight),
  );
  // Clip rather than stretch the viewport, so vh-sized elements keep their real size.
  await page.screenshot({
    path: file,
    clip: { x: 0, y: 0, width, height: Math.min(height, CAPTURE_H) },
    captureBeyondViewport: true,
  });
  mark('shot');
  return { status, height };
}

function crop(image, width, height) {
  const out = new PNG({ width, height });
  PNG.bitblt(image, out, 0, 0, width, height, 0, 0);
  return out;
}

const queue = [];
for (const route of routes) for (const width of WIDTHS) queue.push({ route, width });
const TOTAL = routes.length * WIDTHS.length;
const rows = [];
let worst = 0;
let done = 0;

console.log(`A ${a.base}`);
console.log(`B ${b.base}`);
console.log(`${routes.length} routes x ${WIDTHS.length} widths, threshold ${THRESHOLD}%, ${JOBS} at a time`);
if (JOBS > 1) {
  console.log('warning: --jobs above 1 lets shots race each other and the page load state, so two identical');
  console.log('         builds can show differences that are not there. Use it for a rough look only.\n');
} else {
  console.log('');
}

async function compareOne({ route, width }) {
  const name = `${slugOf(route)}-${width}`;
  const fileA = path.join(OUT, `a-${name}.png`);
  const fileB = path.join(OUT, `b-${name}.png`);
  const row = { route, width, status: 'compared' };
  const shotA = await shoot(a.base + route, width, fileA);
  if (shotA.status >= 400) {
    row.status = `missing on A (${shotA.status})`;
    return row;
  }
  const shotB = await shoot(b.base + route, width, fileB);
  if (shotB.status >= 400) {
    row.status = `missing on B (${shotB.status})`;
    return row;
  }
  const imageA = PNG.sync.read(fs.readFileSync(fileA));
  const imageB = PNG.sync.read(fs.readFileSync(fileB));
  const shotWidth = Math.min(imageA.width, imageB.width);
  const shotHeight = Math.min(imageA.height, imageB.height);
  const diff = new PNG({ width: shotWidth, height: shotHeight });
  const count = pixelmatch(
    crop(imageA, shotWidth, shotHeight).data,
    crop(imageB, shotWidth, shotHeight).data,
    diff.data,
    shotWidth,
    shotHeight,
    { threshold: 0.1, includeAA: false },
  );
  const pct = (100 * count) / (shotWidth * shotHeight);
  worst = Math.max(worst, pct);
  row.diffPct = Number(pct.toFixed(3));
  row.pixels = count;
  row.heightA = imageA.height;
  row.heightB = imageB.height;
  row.heightDelta = imageB.height - imageA.height;
  if (pct > THRESHOLD) {
    row.diffImage = path.relative(ROOT, path.join(OUT, `diff-${name}.png`));
    fs.writeFileSync(path.join(OUT, `diff-${name}.png`), PNG.sync.write(diff));
  }
  return row;
}

async function worker() {
  while (queue.length) {
    const item = queue.shift();
    let row;
    try {
      row = await compareOne(item);
    } catch (error) {
      // The software renderer gives up on the heaviest pages now and then. One retry is usually
      // enough; a second failure is reported instead of swallowed.
      console.log(`  retry ${item.route} ${item.width}: ${String(error.message).split('\n')[0]}`);
      try {
        row = await compareOne(item);
      } catch (second) {
        row = { ...item, status: `error: ${String(second.message).split('\n')[0]}` };
      }
    }
    rows.push(row);
    done += 1;
    const label = row.diffPct === undefined ? row.status : `${row.diffPct.toFixed(3)}%`;
    console.log(`  [${String(done).padStart(2)}/${TOTAL}] ${row.route.padEnd(34)} ${String(row.width).padEnd(5)} ${label}`);
  }
}

try {
  await Promise.all(Array.from({ length: Math.min(JOBS, queue.length) }, () => worker()));
} finally {
  try {
    await browser?.close?.();
  } catch {
    /* already gone */
  }
  a.close();
  b.close();
}

rows.sort((x, y) => x.route.localeCompare(y.route) || x.width - y.width);
const changed = rows.filter((row) => row.diffPct !== undefined && row.diffPct > THRESHOLD);
const broken = rows.filter((row) => row.diffPct === undefined);

console.log(`\n${'route'.padEnd(34)} ${'width'.padEnd(5)} ${'diff %'.padStart(7)}  ${'height'.padStart(12)}  result`);
for (const row of rows) {
  const height = row.diffPct === undefined ? '' : `${row.heightA} -> ${row.heightB}`;
  const result =
    row.diffPct === undefined
      ? row.status
      : row.diffPct > THRESHOLD
        ? `changed${row.heightDelta ? `, height ${row.heightDelta > 0 ? '+' : ''}${row.heightDelta}px` : ''}`
        : 'same';
  const pct = row.diffPct === undefined ? '-' : row.diffPct.toFixed(3);
  console.log(`${row.route.padEnd(34)} ${String(row.width).padEnd(5)} ${pct.padStart(7)}  ${height.padStart(12)}  ${result}`);
}
console.log(`\n${rows.length} shots, ${changed.length} over ${THRESHOLD}%, worst ${worst.toFixed(3)}%`);
if (changed.length) {
  console.log(`diff images in ${path.relative(ROOT, OUT)}:`);
  for (const row of changed) console.log(`  ${row.diffImage}`);
}
if (broken.length) console.log(`not compared: ${broken.map((row) => `${row.route} ${row.width} (${row.status})`).join(', ')}`);

if (REPORT) {
  fs.writeFileSync(path.resolve(ROOT, REPORT), JSON.stringify({ a: a.base, b: b.base, threshold: THRESHOLD, rows }, null, 2));
  console.log(`report written to ${REPORT}`);
}

if (has('fail-on-diff') && (changed.length || broken.length)) process.exit(1);
