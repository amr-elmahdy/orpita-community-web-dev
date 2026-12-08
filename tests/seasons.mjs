// Tests for the Seasons page, English only. Saves screenshots to SHOTS_DIR (default /tmp/shots).
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { serve } from './static-server.mjs';

// The site is English only; robots follows the build mode.
const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';
const PORT = 4307;
const shots = process.env.SHOTS_DIR || '/tmp/shots';
fs.mkdirSync(shots, { recursive: true });
const server = await serve('out', PORT);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
let failed = 0;
const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}  ${x}`); if (!ok) failed++; };

for (const locale of ['en']) for (const w of [390, 1360]) {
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
      games: document.querySelectorAll('[role=tabpanel]:not([hidden]) .gm-grid a[href*="/games/"]').length,
      emptyBlocks: document.querySelectorAll('.sn-part:empty').length,
      picks: document.querySelectorAll('.sn-pick').length,
      bestSections: document.querySelectorAll('.sn-best').length,
      bestCards: document.querySelectorAll('.sn-best-card').length,
    };
  });

  const t = `${locale} seasons @${w}`;
  check(`${t} status 200`, res.status() === 200);
  check(`${t} one h1, lang/dir`, info.h1 === 1 && info.lang === locale && info.dir === 'ltr');
  check(`${t} canonical is the English URL`, info.canon?.endsWith(`/en/seasons/`), info.canon);
  check(`${t} robots is ${INDEXABLE ? 'index' : 'noindex'}`, INDEXABLE ? /index/.test(info.robots || '') : /noindex/.test(info.robots || ''));
  check(`${t} three season selector cards, one selected`, info.tabs === 3 && info.selected === 1 && info.picks === 3, `${info.tabs}/${info.selected}`);
  check(`${t} three panels, one visible`, info.panels === 3 && info.visible === 1, `${info.panels}/${info.visible}`);
  check(`${t} hidden panels still carry text`, info.hiddenText);
  check(`${t} Season 2 best members: nine poster cards, no other season has the section`, info.bestSections === 1 && info.bestCards === 9, `${info.bestSections}/${info.bestCards}`);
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
      // The shared card links to a game twice (title and button), so count the games, not the links.
      games: new Set([...(panel?.querySelectorAll('a[href*="/games/"]') ?? [])].map((a) => a.getAttribute('href'))).size,
      jams: panel?.querySelectorAll('.sn-jam').length ?? 0,
      articles: new Set([...(panel?.querySelectorAll('a[href*="/news/"]') ?? [])].map((a) => a.getAttribute('href'))).size,
      board: panel?.querySelectorAll('.sn-board .ab-card').length ?? 0,
      portraits: panel?.querySelectorAll('.sn-board img.ab-portrait').length ?? 0,
      frames: panel?.querySelectorAll('.sn-board .sn-frame').length ?? 0,
      h2: panel?.querySelector('h2')?.textContent?.trim() ?? '',
    };
  });
  check(`${t} Season 2 panel opens`, s2.id === 'season-panel-2', s2.id);
  check(`${t} Season 2 has four games`, s2.games === 4, String(s2.games));
  check(`${t} Season 2 has four jam cards`, s2.jams === 4, String(s2.jams));
  check(`${t} Season 2 has four articles`, s2.articles === 4, String(s2.articles));
  check(`${t} Season 2 team board of eight, all with portraits`, s2.board === 8 && s2.portraits === 8 && s2.frames === 0, `${s2.board}/${s2.portraits}/${s2.frames}`);
  check(`${t} Season 2 heading`, s2.h2.length > 5, s2.h2);

  // Switch to Season 1 and check its historical board: two real portraits, two monogram frames.
  await page.evaluate(() => {
    const tab = [...document.querySelectorAll('[role=tab]')].find((b) => /Season 1/.test(b.textContent || ''));
    tab?.click();
  });
  await new Promise((r) => setTimeout(r, 350));
  const s1 = await page.evaluate(() => {
    const panel = [...document.querySelectorAll('[role=tabpanel]')].find((p) => !p.hidden);
    return {
      id: panel?.id,
      board: panel?.querySelectorAll('.sn-board .ab-card').length ?? 0,
      portraits: panel?.querySelectorAll('.sn-board img.ab-portrait').length ?? 0,
      frames: panel?.querySelectorAll('.sn-board .sn-frame').length ?? 0,
      founder: !![...document.querySelectorAll('#season-panel-1 .sn-board .ab-role')].find((r) => /Founder, Head of Game Design/.test(r.textContent || '')),
    };
  });
  check(`${t} Season 1 panel opens`, s1.id === 'season-panel-1', s1.id);
  // The frame is the fallback for a member without an approved photo, not a designed empty slot
  // (components/shared/TeamCard.tsx:11-13), so all four board members now have portraits.
  check(`${t} Season 1 board of four: four portraits, no empty frame`, s1.board === 4 && s1.portraits === 4 && s1.frames === 0, `${s1.board}/${s1.portraits}/${s1.frames}`);
  check(`${t} Season 1 lists Amr as Founder, Head of Game Design`, s1.founder);

  // Season 3's board stays hidden until its heads are public.
  const s3 = await page.evaluate(() => {
    const tab = [...document.querySelectorAll('[role=tab]')].find((b) => /Season 3/.test(b.textContent || ''));
    tab?.click();
    return new Promise((r) => setTimeout(() => {
      const panel = [...document.querySelectorAll('[role=tabpanel]')].find((p) => !p.hidden);
      r({ id: panel?.id, board: panel?.querySelectorAll('.sn-board').length ?? 0 });
    }, 350));
  });
  check(`${t} Season 3 has no board section`, s3.id === 'season-panel-3' && s3.board === 0, `${s3.id}/${s3.board}`);

  await page.screenshot({ path: `${shots}/${locale}-seasons-${w}.png`, fullPage: true });
  await page.screenshot({ path: `${shots}/${locale}-seasons-${w}-top.png` });
  await page.close();
}
// A link can name its season, and a bare visit opens the most recent finished one. A silent
// fallback to the wrong chapter is the failure this covers.
for (const [url, want] of [
  ['/en/seasons/', 'season-panel-2'],
  ['/en/seasons/?season=1', 'season-panel-1'],
  ['/en/seasons/#season-3', 'season-panel-3'],
]) {
  const deep = await browser.newPage();
  await deep.setViewport({ width: 1360, height: 900 });
  await deep.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 900));
  const got = await deep.evaluate(() => [...document.querySelectorAll('[role=tabpanel]')].find((p) => !p.hidden)?.id);
  check(`en seasons ${url} opens ${want}`, got === want, String(got));
  await deep.close();
}

await browser.close(); server.close?.();
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
process.exit(failed ? 1 : 0);
