// Tests for the Seasons page, EN and AR. Saves screenshots to SHOTS_DIR (default /tmp/shots).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { serve } from './static-server.mjs';

const PORT = 4307;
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
  const res = await page.goto(`http://localhost:${PORT}/${locale}/seasons/`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 1200));

  const info = await page.evaluate(() => {
    const tabs = [...document.querySelectorAll('[role=tab]')];
    const panels = [...document.querySelectorAll('[role=tabpanel]')];
    return {
      h1: document.querySelectorAll('h1').length,
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      canon: document.querySelector('link[rel=canonical]')?.href,
      robots: document.querySelector('meta[name=robots]')?.content,
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
      broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
      tabs: tabs.length,
      selected: tabs.filter((t) => t.getAttribute('aria-selected') === 'true').length,
      panels: panels.length,
      visible: panels.filter((p) => !p.hidden).length,
      hiddenText: panels.filter((p) => p.hidden).map((p) => p.textContent.length).every((n) => n > 200),
      games: document.querySelectorAll('[role=tabpanel]:not([hidden]) .sn-block a[href*="/games/"]').length,
      emptyBlocks: document.querySelectorAll('.sn-block:empty').length,
    };
  });

  const t = `${locale} seasons @${w}`;
  check(`${t} status 200`, res.status() === 200);
  check(`${t} one h1, lang/dir`, info.h1 === 1 && info.lang === locale && info.dir === (locale === 'ar' ? 'rtl' : 'ltr'));
  check(`${t} canonical`, info.canon?.endsWith(`/${locale}/seasons/`), info.canon);
  check(`${t} noindex`, /noindex/.test(info.robots || ''));
  check(`${t} three season tabs, one selected`, info.tabs === 3 && info.selected === 1, `${info.tabs}/${info.selected}`);
  check(`${t} three panels, one visible`, info.panels === 3 && info.visible === 1, `${info.panels}/${info.visible}`);
  check(`${t} hidden panels still carry text`, info.hiddenText);
  check(`${t} no horizontal overflow`, info.sw <= info.cw, `${info.sw}/${info.cw}`);
  check(`${t} no broken images`, info.broken === 0);
  check(`${t} no console errors`, errors.length === 0, errors.join(' | '));

  // Switch to Season 2 and check its content renders.
  await page.evaluate(() => {
    const tab = [...document.querySelectorAll('[role=tab]')].find((b) => /Season 2/.test(b.textContent || ''));
    tab?.click();
  });
  await new Promise((r) => setTimeout(r, 350));
  const s2 = await page.evaluate(() => {
    const panel = [...document.querySelectorAll('[role=tabpanel]')].find((p) => !p.hidden);
    return {
      id: panel?.id,
      games: panel?.querySelectorAll('a[href*="/games/"]').length ?? 0,
      jams: panel?.querySelectorAll('.sn-list li').length ?? 0,
      h2: panel?.querySelector('h2')?.textContent?.trim() ?? '',
    };
  });
  check(`${t} Season 2 panel opens`, s2.id === 'season-panel-2', s2.id);
  check(`${t} Season 2 has four game links`, s2.games === 4, String(s2.games));
  check(`${t} Season 2 heading`, s2.h2.length > 5, s2.h2);

  await page.screenshot({ path: `${shots}/${locale}-seasons-${w}.png`, fullPage: true });
  await page.screenshot({ path: `${shots}/${locale}-seasons-${w}-top.png` });
  await page.close();
}
await browser.close(); server.close?.();
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
process.exit(failed ? 1 : 0);
