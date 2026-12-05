// Checks for the Arabic page and the language wiring. Run `npm run build` first.
import { readFile } from 'node:fs/promises';
import puppeteer from 'puppeteer-core';
import { serve } from './static-server.mjs';

const PORT = 4310;
const server = await serve('out', PORT);
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
let failed = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  ' + extra : ''}`);
  if (!ok) failed++;
};
const get = async (p) => (await fetch(`http://localhost:${PORT}${p}`)).text();

// Arabic is closed: the site is English-only, /ar/... redirects to /en/... at the hosting layer,
// and the sitemap lists English URLs only. These checks follow that behaviour instead of the old
// bilingual wiring.
const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';
const firebase = JSON.parse(await readFile(new URL('../firebase.json', import.meta.url), 'utf8'));
const redirects = (Array.isArray(firebase.hosting) ? firebase.hosting[0] : firebase.hosting).redirects;
const redirectFor = (src) => redirects.find((r) => r.source === src);

for (const [loc, dir] of [['en', 'ltr'], ['ar', 'rtl']]) {
  const html = await get(`/${loc}/`);
  check(`${loc}: html lang and dir`, html.includes(`<html lang="${loc}" dir="${dir}"`));
  check(`${loc}: canonical points at the English URL`, html.includes('rel="canonical" href="https://orpita-community.web.app/en/"'));
  check(`${loc}: hreflang alternates are en and x-default`, ['en', 'x-default'].every((l) => new RegExp(`hreflang="${l}"`, 'i').test(html)));
  check(`${loc}: no ar hreflang`, !/hreflang="ar"/i.test(html));
  check(`${loc}: robots is ${INDEXABLE ? 'index' : 'noindex'}`, INDEXABLE ? /name="robots" content="index/.test(html) : /name="robots" content="noindex/.test(html));
  check(`${loc}: JSON-LD says inLanguage ${loc}`, html.includes(`"inLanguage":"${loc}"`));
  check(`${loc}: one h1`, (html.match(/<h1[ >]/g) || []).length === 1);
  check(`${loc}: all five game cards are in the HTML`, ['Final Notice', 'Catastrophe', 'The Last Lantern', 'Rewind', 'One More Day'].every((t) => html.includes(t)));
}
const ar = await get('/ar/');
check('ar: h1 has an Arabic accessible name', /<h1[^>]*aria-label="[^"]*[\u0600-\u06FF]/.test(ar));
check('ar: no English UI left in the hero text', !/Join the community|See our projects/.test(ar));
const root = await get('/');
check('root serves the English page', root.includes('<html lang="en"') && /rel="canonical" href="(\/en\/|https:\/\/orpita-community\.web\.app\/en\/)"/.test(root));
check('/ar/ redirects to /en/ with 301', redirectFor('/ar/')?.destination === '/en/' && redirectFor('/ar/')?.type === 301);
check('/ar redirects to /en/ with 301', redirectFor('/ar')?.destination === '/en/' && redirectFor('/ar/')?.type === 301);
const arRoutes = redirects.filter((r) => r.source.startsWith('/ar/'));
check('every Arabic route has an /en/ redirect', arRoutes.length >= 15 && arRoutes.every((r) => r.destination.startsWith('/en/') && r.type === 301), String(arRoutes.length));
const sitemap = await get('/sitemap.xml');
check('sitemap lists English URLs', sitemap.includes('/en/'));
check('sitemap lists no Arabic URLs', !sitemap.includes('/ar/'));

for (const w of [390, 1360]) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.setViewport({ width: w, height: 900 });
  await page.goto(`http://localhost:${PORT}/ar/`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  const m = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    font: getComputedStyle(document.querySelector('.h9-desc')).fontFamily,
    spacing: getComputedStyle(document.querySelector('.h9-desc')).letterSpacing,
    plexLoaded: [...document.fonts].some((f) => f.family.includes('IBM Plex Sans Arabic') && f.status === 'loaded'),
  }));
  check(`ar ${w}px: no horizontal overflow`, m.overflow <= 0, String(m.overflow));
  check(`ar ${w}px: Arabic typeface loaded`, m.plexLoaded);
  check(`ar ${w}px: no letter spacing on Arabic text`, m.spacing === 'normal' || m.spacing === '0px', m.spacing);
  check(`ar ${w}px: no console or network errors`, errors.length === 0, errors.join(' | ').slice(0, 200));
  if (w === 1360) {
    await page.click('.lang a[hreflang="en"]');
    await page.waitForFunction(() => location.pathname === '/en/', { timeout: 8000 }).catch(() => {});
    check('language switch goes to /en/', await page.evaluate(() => location.pathname === '/en/'));
    check('language switch updates html lang and dir', await page.evaluate(() => document.documentElement.lang === 'en' && document.documentElement.dir === 'ltr'));
  }
  await page.close();
}
await browser.close();
server.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
