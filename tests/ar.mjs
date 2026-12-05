// Checks for the Arabic page and the language wiring. Run `npm run build` first.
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

for (const [loc, dir] of [['en', 'ltr'], ['ar', 'rtl']]) {
  const html = await get(`/${loc}/`);
  check(`${loc}: html lang and dir`, html.includes(`<html lang="${loc}" dir="${dir}"`));
  check(`${loc}: canonical points at its own language`, html.includes(`rel="canonical" href="https://orpita-community.web.app/${loc}/"`));
  check(`${loc}: hreflang alternates for en, ar and x-default`, ['en', 'ar', 'x-default'].every((l) => html.includes(`hrefLang="${l}"`) || html.includes(`hreflang="${l}"`)));
  check(`${loc}: noindex on the preview build`, /name="robots" content="noindex/.test(html));
  check(`${loc}: JSON-LD says inLanguage ${loc}`, html.includes(`"inLanguage":"${loc}"`));
  check(`${loc}: one h1`, (html.match(/<h1[ >]/g) || []).length === 1);
  check(`${loc}: all five game cards are in the HTML`, ['Final Notice', 'Catastrophe', 'The Last Lantern', 'Rewind', 'One More Day'].every((t) => html.includes(t)));
}
const ar = await get('/ar/');
check('ar: h1 has an Arabic accessible name', /<h1[^>]*aria-label="[^"]*[\u0600-\u06FF]/.test(ar));
check('ar: no English UI left in the hero text', !/Join the community|See our projects/.test(ar));
const root = await get('/');
check('root sends visitors to a language page', root.includes('/en/') && root.includes('/ar/'));
const sitemap = await get('/sitemap.xml');
check('sitemap lists both languages', sitemap.includes('/en/') && sitemap.includes('/ar/'));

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
