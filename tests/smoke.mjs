// Smoke every page the site builds: each static route and every game and article slug, at phone and
// desktop widths. The list is derived, not written down: static routes come from the folders under
// app/[locale] that hold a page.tsx (the set scripts/check-routes.mjs keeps in step with
// lib/routes.ts), and slugs come from content/games/ and content/news/. A page that is added but not
// built, a content folder with no page, or a new bracket-folder family nobody covers, fails here
// without anyone editing this file.
//
//   node tests/smoke.mjs                     both widths
//   SMOKE_WIDTHS=390 node tests/smoke.mjs    one width
//   SMOKE_ONLY=about/ node tests/smoke.mjs   one route, for planting defects
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { serve } from './static-server.mjs';

const PORT = 4302;
const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';
// The canonical origin is the literal in lib/site.ts:13, not an env read, so it is the same in
// every build. NEXT_PUBLIC_ASSET_ORIGIN moves the og:image and nothing else (lib/site.ts:160).
const SITE_ORIGIN = 'https://orpita-community.web.app';
const LOCALE = 'en';
const ROUTE_DIR = 'app/[locale]';

// Routes that render a hero, named from the source rather than guessed. Home first.
//   ''                 app/[locale]/page.tsx:34 <Hero> (components/home/Hero.tsx:8) -> header.hero
//   about/             components/page/about/AboutPage.tsx:23 <PageHero> -> header.gm-hero
//   privacy/           components/page/privacy/PrivacyPage.tsx:11 <PageHero>
//   terms/             components/page/legal/TermsPage.tsx:11 <PageHero>
//   code-of-conduct/   components/page/legal/CodeOfConductPage.tsx:11 <PageHero>
//   game-research/     components/page/research/ResearchPage.tsx:16 <PageHero>
//   games/             components/page/games/GamesPage.tsx:25 <OverviewHero>, which renders PageHero
//   news/              components/page/news/NewsPage.tsx:20 <OverviewHero>
//   seasons/           components/page/seasons/SeasonsPage.tsx:73 <OverviewHero>
//   games/<slug>/      components/page/GamePage.tsx:25 <GameHero> -> header.gp-hero
// contact/, join/, under-construction/ and news/<slug>/ render no hero, so they are not listed and
// no hero is asserted on them.
const HERO = new Map([
  ['', 'header.hero'],
  ['about/', 'header.gm-hero'],
  ['privacy/', 'header.gm-hero'],
  ['terms/', 'header.gm-hero'],
  ['code-of-conduct/', 'header.gm-hero'],
  ['game-research/', 'header.gm-hero'],
  ['games/', 'header.gm-hero'],
  ['news/', 'header.gm-hero'],
  ['seasons/', 'header.gm-hero'],
]);

// Bracket-folder families the derivation covers. A new one is not covered by this loop, so it has to
// be named here and given its own source of slugs; silence would mean shipping pages nobody smokes.
const BRACKET_FAMILIES = ['app/[locale]/games/[slug]/page.tsx', 'app/[locale]/news/[slug]/page.tsx'];
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name);
  return e.isDirectory() ? walk(p) : p.endsWith('/page.tsx') ? [p] : [];
});
const uncovered = walk(ROUTE_DIR).filter((p) => p.split('/').some((seg) => seg.startsWith('[') && seg !== '[locale]') && !BRACKET_FAMILIES.includes(p));
if (uncovered.length) {
  console.error(`smoke: ${uncovered.length} page(s) live under a bracket folder this harness does not derive slugs for:`);
  for (const p of uncovered) console.error(`  ${p}`);
  console.error('Add the family to BRACKET_FAMILIES and to the slug derivation, or the pages it builds are never smoked.');
  process.exit(1);
}

// Static routes: home is the folder's own page.tsx, every other route is a named folder.
const staticRoutes = [
  '',
  ...fs.readdirSync(ROUTE_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('[') && fs.existsSync(`${ROUTE_DIR}/${e.name}/page.tsx`))
    .map((e) => `${e.name}/`),
];

// Slug pages: one game per folder, one article per .json file, both skipping the files that are
// data rather than a page.
const slugs = (dir, ext) => fs.readdirSync(dir, { withFileTypes: true })
  .map((e) => (e.isDirectory() ? (ext === null ? e.name : null) : e.name.endsWith(ext) ? e.name.slice(0, -ext.length) : null))
  .filter((name) => name && !name.startsWith('_') && name !== 'index' && name !== 'featured');
const games = slugs('content/games', null);
const articles = slugs('content/news', '.json');
const allRoutes = [
  ...staticRoutes,
  ...games.map((s) => `games/${s}/`),
  ...articles.map((s) => `news/${s}/`),
];
const routes = process.env.SMOKE_ONLY ? allRoutes.filter((r) => r.includes(process.env.SMOKE_ONLY)) : allRoutes;

// A derived list that comes out short means the derivation broke, and a smoke test that quietly
// checks nothing is worse than no smoke test.
if (staticRoutes.length < 12 || games.length === 0 || articles.length === 0 || routes.length === 0) {
  console.error(`smoke: derived ${staticRoutes.length} static routes, ${games.length} games, ${articles.length} articles, ${routes.length} selected; too few to be real`);
  process.exit(1);
}
const missing = routes.filter((p) => !fs.existsSync(`out/${LOCALE}/${p}index.html`));
if (missing.length) {
  console.error(`smoke: ${missing.length} route(s) are listed but were not built: ${missing.join(', ')}`);
  console.error('Run npm run build first; every route here has to exist in out/.');
  process.exit(1);
}

const server = await serve('out', PORT);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
let failed = 0;
const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}  ${x}`); if (!ok) failed++; };
const widths = (process.env.SMOKE_WIDTHS || '390,1360').split(',').map(Number);

for (const p of routes) for (const width of widths) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.setViewport({ width, height: 800, deviceScaleFactor: width < 500 ? 2 : 1 });
  const res = await page.goto(`http://localhost:${PORT}/${LOCALE}/${p}`, { waitUntil: 'networkidle2' });
  const info = await page.evaluate(() => ({
    h1: document.querySelectorAll('h1').length,
    lang: document.documentElement.lang, dir: document.documentElement.dir,
    canon: document.querySelector('link[rel=canonical]')?.href,
    robots: document.querySelector('meta[name=robots]')?.content,
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
    // An image is stretched only when it is painted into a box of a different ratio with
    // object-fit: fill, which is the default and what an unset style gives you. object-fit: cover
    // and contain crop or letterbox the picture without distorting it, so they are not stretches
    // and must not fail here.
    stretched: [...document.images]
      .filter((i) => i.naturalWidth > 0 && i.naturalHeight > 0 && i.width > 0 && i.height > 0
        && (getComputedStyle(i).objectFit || 'fill') === 'fill')
      .map((i) => ({ src: i.currentSrc || i.src, rendered: i.width / i.height, natural: i.naturalWidth / i.naturalHeight }))
      .filter((r) => Math.abs(r.rendered - r.natural) / r.natural > 0.02)
      .map((r) => `${r.src.split('/').pop()} rendered ${r.rendered.toFixed(3)} vs natural ${r.natural.toFixed(3)}`),
  }));
  const heroSel = HERO.get(p) || (p.startsWith('games/') ? 'header.gp-hero' : null);
  const heroes = heroSel ? await page.$$eval(heroSel, (els) => els.length) : 0;
  const t = `/${LOCALE}/${p} @${width}`;
  check(`${t} status 200`, res.status() === 200);
  check(`${t} one h1, lang/dir`, info.h1 === 1 && info.lang === LOCALE && info.dir === 'ltr', `h1=${info.h1} lang=${info.lang} dir=${info.dir}`);
  // under-construction is the fallback page and canonicalises to home on purpose; everything else
  // points at itself.
  const canonicalOk = p === 'under-construction/' ? info.canon === `${SITE_ORIGIN}/${LOCALE}/` : info.canon?.endsWith(`/${LOCALE}/${p}`);
  check(`${t} canonical is ${p === 'under-construction/' ? 'home' : 'this page'}`, canonicalOk, info.canon);
  // The fallback page sets noindex itself in both build modes; every other page follows the flag.
  const wantIndex = INDEXABLE && p !== 'under-construction/';
  check(`${t} robots is ${wantIndex ? 'index' : 'noindex'}`, wantIndex ? /^index/.test(info.robots || '') : /noindex/.test(info.robots || ''), info.robots);
  check(`${t} no horizontal overflow`, info.sw <= info.cw, `${info.sw}/${info.cw}`);
  check(`${t} no broken images`, info.broken === 0);
  check(`${t} no stretched images`, info.stretched.length === 0, info.stretched.join(' | '));
  if (heroSel) check(`${t} hero present (${heroSel})`, heroes === 1, `found ${heroes}`);
  // Same filter as tests/pages.mjs: the article page's reCAPTCHA frame describes its own report-only
  // policy, which the browser logs and does not act on. Any other error still fails.
  const real = errors.filter((e) => !/\[Report Only\]|report-only Content Security Policy/i.test(e));
  check(`${t} no console errors`, real.length === 0, real.join(' | '));
  await page.close();
}

await browser.close(); server.close?.();
console.log(`smoke: ${routes.length} routes, ${routes.length * widths.length} loads`);
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
process.exit(failed ? 1 : 0);
