// Tests for the game and article pages, English only. Saves screenshots to SHOTS_DIR (default /tmp/shots).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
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
const pages = [['games/the-last-lantern', 'game'], ['news/fcai-gd-club-jam-3', 'article']];
for (const locale of ['en']) for (const [path, name] of pages) for (const w of [390, 1360]) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.setViewport({ width: w, height: 800, deviceScaleFactor: w < 500 ? 2 : 1 });
  const res = await page.goto(`http://localhost:${PORT}/${locale}/${path}/`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1300));
  const info = await page.evaluate(() => ({
    h1: document.querySelectorAll('h1').length,
    lang: document.documentElement.lang, dir: document.documentElement.dir,
    canon: document.querySelector('link[rel=canonical]')?.href,
    robots: document.querySelector('meta[name=robots]')?.content,
    sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
    broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
  }));
  const t = `${locale} ${name} @${w}`;
  check(`${t} status 200`, res.status() === 200);
  check(`${t} one h1, lang/dir`, info.h1 === 1 && info.lang === locale && info.dir === 'ltr');
  check(`${t} canonical is the English URL`, info.canon?.endsWith(`/en/${path}/`), info.canon);
  check(`${t} robots is ${INDEXABLE ? 'index' : 'noindex'}`, INDEXABLE ? /index/.test(info.robots || '') : /noindex/.test(info.robots || ''));
  check(`${t} no horizontal overflow`, info.sw <= info.cw, `${info.sw}/${info.cw}`);
  check(`${t} no broken images`, info.broken === 0);
  // A report-only CSP notice is the embedded frame (the reCAPTCHA anchor on the article page) describing
  // its own policy: the browser logs it and takes no action, and it arrives or not depending on how fast
  // the frame loads. Only that notice is filtered; any other console error, page error or failed response
  // still fails the check.
  const real = errors.filter((e) => !/\[Report Only\]|report-only Content Security Policy/i.test(e));
  check(`${t} no console errors`, real.length === 0, real.join(' | '));
  await page.screenshot({ path: `${shots}/${locale}-${name}-${w}.png`, fullPage: true });
  await page.screenshot({ path: `${shots}/${locale}-${name}-${w}-top.png` });
  await page.close();
}
await browser.close(); server.close?.();
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
process.exit(failed ? 1 : 0);
