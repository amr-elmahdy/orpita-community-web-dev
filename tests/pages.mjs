// Tests for every page the site builds, English only. Each page is loaded once at phone width and
// then re-measured at desktop width, so one load covers both. Screenshots of the two richest pages
// (one game, one article) go to SHOTS_DIR (default /tmp/shots).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { serve } from './static-server.mjs';

const PORT = 4301;
// The site is English only; robots follows the build mode.
const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';
const shots = process.env.SHOTS_DIR || '/tmp/shots';
fs.mkdirSync(shots, { recursive: true });
const server = await serve('out', PORT);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
let failed = 0;
const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}  ${x}`); if (!ok) failed++; };

// Every route comes from the tree rather than from a copy of it: the static pages from
// lib/routes.ts, the game slugs from content/games/<slug>/entry.ts, the article slugs from
// content/news/<slug>.json. A page that stops being built, and a route this list does not know
// about, both fail the set check below instead of quietly dropping out of coverage.
const staticRoutes = [...fs.readFileSync('lib/routes.ts', 'utf8').matchAll(/path: '([^']+)'/g)].map((m) => m[1]);
const gameRoutes = fs.readdirSync('content/games', { withFileTypes: true })
  .filter((e) => e.isDirectory() && fs.existsSync(path.join('content/games', e.name, 'entry.ts')))
  .map((e) => `games/${e.name}/`);
const articleRoutes = fs.readdirSync('content/news')
  .filter((f) => f.endsWith('.json'))
  .map((f) => `news/${f.slice(0, -'.json'.length)}/`);
// The home page is the one route with no folder of its own under out/en.
const routes = ['', ...staticRoutes, ...gameRoutes, ...articleRoutes];

// The built output has to be exactly these routes: a page missing from out/ fails here, and so
// does a folder nobody declared.
const built = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (e.name === 'index.html') {
      const rel = path.relative('out/en', dir);
      built.push(rel ? `${rel}/` : '');
    }
  }
};
walk('out/en');
const missing = routes.filter((r) => !built.includes(r));
const extra = built.filter((r) => !routes.includes(r));
check(`${routes.length} routes, every one built`, missing.length === 0 && extra.length === 0,
  `built ${built.length}: missing [${missing.join(', ')}] undeclared [${extra.join(', ')}]`);

// The under-construction page is the placeholder a route shows before it exists: it stays noindex
// in every build mode and declares no canonical of its own, so it inherits the root layout's, which
// points at the home page. Both facts are the shipped behaviour and are asserted as such.
const placeholder = 'under-construction/';
// The two pages that carry the most per page: they keep the longer settle and the screenshots.
const shotFor = { 'games/the-last-lantern/': 'game', 'news/fcai-gd-club-jam-3/': 'article' };

const measure = (page) => page.evaluate(() => ({
  h1: document.querySelectorAll('h1').length,
  lang: document.documentElement.lang, dir: document.documentElement.dir,
  canon: document.querySelector('link[rel=canonical]')?.href,
  robots: document.querySelector('meta[name=robots]')?.content,
  sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
  broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
}));

const run = async (locale, route) => {
  const name = route === '' ? 'home' : route.replace(/\/$/, '');
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.setViewport({ width: 390, height: 800, deviceScaleFactor: 2 });
  // The load event already means the images have arrived, which is what the broken-image check
  // needs. The two screenshot pages also wait for network idle, because they keep fetching after
  // load and the shot should show them settled.
  const res = await page.goto(`http://localhost:${PORT}/${locale}/${route}`, { waitUntil: shotFor[route] ? 'networkidle2' : 'load' });
  await new Promise((r) => setTimeout(r, shotFor[route] ? 1300 : 200));
  const narrow = await measure(page);
  const t = `${locale} ${name}`;
  const canon = placeholder === route ? `/${locale}/` : `/${locale}/${route}`;
  const indexable = INDEXABLE && placeholder !== route;
  check(`${t} status 200`, res.status() === 200);
  check(`${t} one h1, lang/dir`, narrow.h1 === 1 && narrow.lang === locale && narrow.dir === 'ltr');
  check(`${t} canonical is ${canon}`, narrow.canon?.endsWith(canon), narrow.canon);
  check(`${t} robots is ${indexable ? 'index' : 'noindex'}`, indexable ? /index/.test(narrow.robots || '') : /noindex/.test(narrow.robots || ''));
  check(`${t} @390 no horizontal overflow`, narrow.sw <= narrow.cw, `${narrow.sw}/${narrow.cw}`);
  check(`${t} @390 no broken images`, narrow.broken === 0);
  // A report-only CSP notice is the embedded frame (the reCAPTCHA anchor on the article page) describing
  // its own policy: the browser logs it and takes no action, and it arrives or not depending on how fast
  // the frame loads. Only that notice is filtered; any other console error, page error or failed response
  // still fails the check.
  const real = errors.filter((e) => !/\[Report Only\]|report-only Content Security Policy/i.test(e));
  check(`${t} no console errors`, real.length === 0, real.join(' | '));
  if (shotFor[route]) {
    await page.screenshot({ path: `${shots}/${locale}-${shotFor[route]}-390.png`, fullPage: true });
    await page.screenshot({ path: `${shots}/${locale}-${shotFor[route]}-390-top.png` });
  }
  // One document, so the head checks are done: the desktop width only has to lay out and still fit.
  await page.setViewport({ width: 1360, height: 800, deviceScaleFactor: 1 });
  await new Promise((r) => setTimeout(r, 300));
  const wide = await measure(page);
  check(`${t} @1360 no horizontal overflow`, wide.sw <= wide.cw, `${wide.sw}/${wide.cw}`);
  check(`${t} @1360 no broken images`, wide.broken === 0);
  if (shotFor[route]) {
    await page.screenshot({ path: `${shots}/${locale}-${shotFor[route]}-1360.png`, fullPage: true });
    await page.screenshot({ path: `${shots}/${locale}-${shotFor[route]}-1360-top.png` });
  }
  await page.close();
};

// One page at a time. Loading three in parallel is three times slower here, not three times faster:
// the headless browsers contend for the same CPU, and the whole site serially takes about 40s.
for (const locale of ['en']) for (const route of routes) await run(locale, route);
await browser.close();
server.close?.();
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
process.exit(failed ? 1 : 0);
