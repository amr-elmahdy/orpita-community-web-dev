// Tests for the About page, EN and AR. Saves screenshots to SHOTS_DIR (default /tmp/shots).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { serve } from './static-server.mjs';

// Arabic is closed: every page canonicalizes to its English URL, and robots follows the build mode.
const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';
const PORT = 4309;
const shots = process.env.SHOTS_DIR || '/tmp/shots';
fs.mkdirSync(shots, { recursive: true });
const server = await serve('out', PORT);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
let failed = 0;
const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}  ${x}`); if (!ok) failed++; };

for (const locale of ['en', 'ar']) for (const w of [390, 1360]) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.setViewport({ width: w, height: 800, deviceScaleFactor: w < 500 ? 2 : 1 });
  const res = await page.goto(`http://localhost:${PORT}/${locale}/about/`, { waitUntil: 'networkidle2' });
  // Ask for every board portrait up front so the lazy ones are measured too.
  await page.evaluate(async () => {
    document.querySelectorAll('.ab-team img').forEach((i) => { i.loading = 'eager'; });
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await new Promise((r) => setTimeout(r, 600));
  // Lazy portraits: wait until every board image has decoded, then measure.
  await page
    .waitForFunction(
      () => [...document.querySelectorAll('.ab-team img.ab-portrait')].every((i) => i.complete && i.naturalWidth > 0),
      { timeout: 8000 },
    )
    .catch(() => {});

  const info = await page.evaluate(() => {
    const board = document.querySelector('.ab-team');
    const cards = [...(board?.querySelectorAll('.ab-card') ?? [])];
    const names = cards.map((c) => c.querySelector('.ab-name')?.textContent?.trim() ?? '');
    return {
      h1: document.querySelectorAll('h1').length,
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      canon: document.querySelector('link[rel=canonical]')?.href,
      robots: document.querySelector('meta[name=robots]')?.content,
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
      broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
      whoText: document.querySelector('.ab-who .ab-copy')?.textContent?.trim().length ?? 0,
      whoSlides: document.querySelectorAll('.ab-media .gstage .slide').length,
      whoPhotos: [...document.querySelectorAll('.ab-media img')].map((i) => i.getAttribute('src')),
      boardTitle: document.querySelector('#ab-team-title')?.textContent?.trim() ?? '',
      cards: cards.length,
      names,
      roles: cards.map((c) => c.querySelector('.ab-role')?.textContent?.trim() ?? ''),
      portraits: cards.filter((c) => c.querySelector('img.ab-portrait')).length,
      frames: cards.filter((c) => c.querySelector('.sn-frame')).length,
      linkedin: cards.filter((c) => c.querySelector('a.ab-li')).length,
      cardWidths: cards.map((c) => Math.round(c.getBoundingClientRect().width)),
      imageRatios: [...document.querySelectorAll('.ab-team img.ab-portrait')].map((i) => (i.naturalWidth ? +(i.naturalWidth / i.naturalHeight).toFixed(3) : 0)),
      objectFits: [...document.querySelectorAll('.ab-team img.ab-portrait')].map((i) => getComputedStyle(i).objectFit),
      facebook: [...document.querySelectorAll('.ab-team a[href*="facebook"]')].length,
      joinCta: !!document.querySelector('.ab a[href$="/join/"]'),
    };
  });

  const t = `${locale} about @${w}`;
  check(`${t} status 200`, res.status() === 200);
  check(`${t} one h1, lang/dir`, info.h1 === 1 && info.lang === locale && info.dir === (locale === 'ar' ? 'rtl' : 'ltr'));
  check(`${t} canonical is the English URL`, info.canon?.endsWith(`/en/about/`), info.canon);
  check(`${t} robots is ${INDEXABLE ? 'index' : 'noindex'}`, INDEXABLE ? /index/.test(info.robots || '') : /noindex/.test(info.robots || ''));
  check(`${t} Who we are has two paragraphs of text`, info.whoText > 400, String(info.whoText));
  check(`${t} Who we are rotates three photos`, info.whoSlides === 3 && info.whoPhotos.length === 3, `${info.whoSlides}/${info.whoPhotos.length}`);
  check(`${t} Who we are photos are event photos, not game art`, info.whoPhotos.every((s) => /fcai-gd-club-jam-3|story\/a-community-partnership/.test(s || '')), info.whoPhotos.join(','));
  check(`${t} team section is "The team board"`, /team board/i.test(info.boardTitle), info.boardTitle);
  check(`${t} board of eight, all with portraits`, info.cards === 8 && info.portraits === 8 && info.frames === 0, `${info.cards}/${info.portraits}/${info.frames}`);
  check(`${t} board has the Season 2 heads`, ['Mark Asaad', 'Omar Mahamad'].every((n) => info.names.includes(n)), info.names.join(', '));
  check(`${t} every card has a role`, info.roles.every((r) => r.length > 2));
  check(`${t} only Amr carries a LinkedIn button`, info.linkedin === 1);
  check(`${t} no Facebook links on the board`, info.facebook === 0);
  check(`${t} cards share one width per row`, new Set(info.cardWidths).size <= 2, info.cardWidths.join(','));
  check(`${t} portraits all loaded`, info.imageRatios.length === 8 && info.imageRatios.every((r) => r > 0.5), info.imageRatios.join(','));
  check(`${t} portraits are cropped, never stretched`, info.objectFits.every((f) => f === 'cover'), info.objectFits.join(','));
  check(`${t} page links to the Join page`, info.joinCta);
  check(`${t} no horizontal overflow`, info.sw <= info.cw, `${info.sw}/${info.cw}`);
  check(`${t} no broken images`, info.broken === 0);
  check(`${t} no console errors`, errors.length === 0, errors.join(' | '));

  await page.screenshot({ path: `${shots}/${locale}-about-${w}.png`, fullPage: true });
  await page.screenshot({ path: `${shots}/${locale}-about-${w}-top.png` });
  await page.close();
}
await browser.close(); server.close?.();
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
process.exit(failed ? 1 : 0);
