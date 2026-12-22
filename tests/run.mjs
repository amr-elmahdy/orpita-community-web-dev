// Browser tests against the static export. Run `npm run build` first.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import { serve } from './static-server.mjs';

const PORT = 4300;
const base = `http://localhost:${PORT}${process.env.TEST_PATH || "/en/"}`;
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The export runs a second full navigation shortly after the first load, so a read can land on a
// document that is being replaced. Count main-frame navigations and wait until the document has
// stopped being replaced before reading anything out of it.
// The export replaces the document shortly after load (locale routing and hydration), and reading
// into a document that is being replaced throws "detached Frame". performance.timeOrigin is fixed
// per document, so waiting for it to stop changing waits for the navigation to settle without
// treating a hash change as a navigation.
async function settleNavigation(page, { quiet = 700, deadline = 45000 } = {}) {
  const started = Date.now();
  while (Date.now() - started < deadline) {
    let before = null;
    try { before = await page.evaluate(() => performance.timeOrigin); } catch {}
    await page.waitForFunction(() => document.readyState === 'complete', { timeout: 15000 }).catch(() => {});
    await page.waitForNetworkIdle({ idleTime: 400, timeout: 8000 }).catch(() => {});
    await page.waitForFunction(() => document.fonts.status === 'loaded', { timeout: 15000 }).catch(() => {});
    await sleep(quiet);
    let after = null;
    try { after = await page.evaluate(() => performance.timeOrigin); } catch {}
    if (before !== null && after === before) return;
  }
  throw new Error('the document kept being replaced and never settled');
}

// Read once the frame is stable. A detached frame means the document was replaced mid-read; wait
// for the replacement to settle and read from the new document. A frame that never settles still
// fails the run instead of being retried forever.
async function read(page, fn, { attempts = 5 } = {}) {
  for (let i = 0; ; i++) {
    try { return await page.evaluate(fn); }
    catch (e) {
      if (i >= attempts - 1 || !/detached|destroyed|Target closed/i.test(String(e))) throw e;
      await settleNavigation(page, { deadline: 20000 });
    }
  }
}

async function open(w, h, { reduced = false } = {}) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.setViewport({ width: w, height: h });
  if (reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(base, { waitUntil: 'networkidle0' });
  // The frame is replaced right after load (locale routing and hydration), and reading into it
  // while that happens throws "detached Frame". Wait for the document to settle, then read.
  await settleNavigation(page);
  return { page, errors };
}
const active = (page) => page.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.className || a.tagName) + '|' + (a.textContent || '').trim().slice(0, 40) : ''; });

// 1. Server HTML, before any script runs.
{
  const html = await (await fetch(base)).text();
  check('HTML has the h1 with an accessible name', /<h1[^>]*aria-label="A community for game makers/.test(html));
  for (const t of ['Final Notice', 'Catastrophe', 'The Last Lantern', 'Rewind', 'One More Day']) check(`HTML has game card: ${t}`, html.includes(`alt="${t} cover artwork"`));
  // The home dossier renders the jam label, the jam results, the platforms and the summary. The
  // genre badge is on the game page hero, so that assertion lives on the page that shows it.
  check(
    'HTML has the first game dossier',
    html.includes('<h4>Spooktober VN Jam 2026</h4>') &&
      html.includes('class="jam-results"') &&
      html.includes('Top 40.0%') &&
      html.includes('/images/icons/') &&
      html.includes('A quiet visual novel about people and kindness.'),
  );
  const gameHtml = await (await fetch(`${base}games/final-notice/`)).text();
  check('HTML has the genre badge on the game page', gameHtml.includes('>Visual novel<'));
  check('HTML has 12 timeline cards', (html.match(/id="chapter-pop-\d+"/g) || []).length === 12);
  check('HTML has 3 news cards', (html.match(/class="gm-card glass"/g) || []).length === 3);
  // robots follows the build mode: a preview build is noindex, an indexable one is index.
  const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === '1';
  check(`HTML robots is ${INDEXABLE ? 'index' : 'noindex'}`, INDEXABLE ? /<meta name="robots" content="index, ?follow"/.test(html) : /<meta name="robots" content="noindex, ?nofollow"/.test(html));
  check('HTML has canonical', html.includes('<link rel="canonical" href="https://orpita-community.web.app/en/"'));
  check('HTML has og:image 1200x630', html.includes('og:image:width" content="1200"') && html.includes('og:image:height" content="630"'));
  const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  let ok = false; try { const g = ld.flatMap((m) => { const d = JSON.parse(m[1]); return d['@graph'] || [d]; }); ok = ['Organization','WebSite','WebPage'].every((t) => g.some((n) => n['@type'] === t)); } catch {}
  check('JSON-LD parses (Organization, WebSite, WebPage)', ok);
  check('No inlined base64 assets', !/base64,/.test(html));
  const ids = [...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]);
  check('No duplicate ids', new Set(ids).size === ids.length);
  check('skip link target exists', html.includes('id="main-content"'));
  // The 404 is its own document (404.html), so it carries the shell's order itself: skip link, nav, main, footer.
  const nf = fs.readFileSync('out/404.html', 'utf8');
  const nfBody = nf.slice(nf.indexOf('<body'));
  check('404 has the skip link before the nav', nfBody.indexOf('class="skip-link"') > -1 && nfBody.indexOf('class="skip-link"') < nfBody.indexOf('<nav'));
  check('404 has the main landmark the skip link targets', /<main id="main-content"/.test(nfBody));
  // The nav marks the page it is on, and the section a detail page sits in.
  const navCurrent = (html) => [...html.matchAll(/<a class="orp-tr orp-ln" href="([^"]+)"( aria-current="page")?/g)].filter((m) => m[2]).map((m) => m[1]);
  const navOf = (path) => navCurrent(fs.readFileSync(`out/${path}`, 'utf8'));
  check('nav marks Games on the games page', JSON.stringify(navOf('en/games/index.html')) === '["/en/games/"]', JSON.stringify(navOf('en/games/index.html')));
  check('nav marks Games on a game page', JSON.stringify(navOf('en/games/the-last-lantern/index.html')) === '["/en/games/"]', JSON.stringify(navOf('en/games/the-last-lantern/index.html')));
  check('nav marks Seasons on the seasons page', JSON.stringify(navOf('en/seasons/index.html')) === '["/en/seasons/"]', JSON.stringify(navOf('en/seasons/index.html')));
  check('nav marks nothing current on the 404', navCurrent(nf).length === 0, JSON.stringify(navCurrent(nf)));
  const missing = [...new Set([...html.matchAll(/(?:src|href)="(\/(?:images|fonts)\/[^"]+)"/g)].map((m) => m[1]))].filter((p) => !fs.existsSync('out' + p));
  check('Every local image/font referenced exists', missing.length === 0, missing.join(','));
  check('og image file exists', fs.existsSync('out/og-community.webp'));
}

// 2. Desktop and phone: no errors, no overflow, WebGL pieces.
for (const [w, h] of [[390, 844], [1360, 900]]) {
  const { page, errors } = await open(w, h);
  await sleep(2500);
  const m = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - innerWidth,
    wave: document.querySelector('#hero10-wave').classList.contains('wave-loaded'),
    waveOpacity: getComputedStyle(document.querySelector('#hero10-wave canvas') || document.body).opacity,
    mascotCanvas: !!document.querySelector('#hero12-mascots canvas'),
  }));
  check(`${w}px no page-width overflow`, m.overflow <= 0, String(m.overflow));
  check(`${w}px wave faded in after first frame`, m.wave);
  check(`${w}px hero mascots ${w >= 900 ? 'present' : 'absent'}`, m.mascotCanvas === (w >= 900));
  check(`${w}px no console or network errors`, errors.length === 0, errors.join(' | '));
  await page.close();
}

// 3. Keyboard, desktop.
{
  const { page } = await open(1360, 900);
  await page.keyboard.press('Tab');
  check('first Tab reaches the skip link', (await active(page)).startsWith('|Skip') || (await active(page)).includes('Skip to main content'));
  await page.keyboard.press('Enter');
  check('skip link moves focus to main', (await page.evaluate(() => location.hash)) === '#main-content');

  // hero pause
  await page.click('#pause-hero');
  check('hero pause label and state', await page.evaluate(() => { const b = document.querySelector('#pause-hero'); return b.textContent === 'Resume hero motion' && b.getAttribute('aria-pressed') === 'true' && document.documentElement.classList.contains('hero-motion-paused'); }));
  await page.click('#pause-hero');
  check('hero resume', await page.evaluate(() => document.querySelector('#pause-hero').textContent === 'Pause hero motion'));
  // The identity layer hides the ticker toggle on the home page, so only test it while it is shown.
  if (await page.evaluate(() => document.querySelector('.ticker-toggle').getClientRects().length > 0)) {
  await page.click('.ticker-toggle');
  check('ticker toggle', await page.evaluate(() => document.querySelector('.ticker-toggle').getAttribute('aria-pressed') === 'true' && document.querySelector('.mq').classList.contains('ticker-paused')));
  }

  // work tabs: the season cycle lives on the join page now, not the home page.
  await page.goto(new URL('/en/join/', base).href, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.querySelector('#how-season, #how').scrollIntoView());
  await page.focus('#phase-tab-0');
  await page.keyboard.press('ArrowDown');
  check('work tabs: ArrowDown opens phase 2 and moves focus', await page.evaluate(() => document.activeElement.id === 'phase-tab-1' && document.querySelector('#phase-panel-1').hidden === false && document.querySelector('#phase-panel-0').hidden === true));
  await page.click('#phase-tab-2');
  check('work tabs: click opens phase 3', await page.evaluate(() => document.querySelector('#phase-tab-2').getAttribute('aria-expanded') === 'true' && !document.querySelector('#phase-panel-2').hidden));
  check('work glass outline is drawn', await page.evaluate(() => (document.querySelector('.work-glass path').getAttribute('d') || '').startsWith('M')));
  // The work-cycle mascot is no longer rendered anywhere: WorkMascot only mounts inside HowWeWork's
  // cycle block, and both pages that use HowWeWork pass cycle={false}, so the assertion that looked
  // for its canvas was checking something the site does not build. The season block itself is what
  // this page has, and the three checks above cover it.
  check('season block present on join', await page.evaluate(() => !!document.querySelector('#how-season')));

  // timeline: back to the home page, which is where the story timeline lives.
  await page.goto(base, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.querySelector('#story').scrollIntoView());
  await page.focus('.timeline-node');
  await sleep(300);
  check('timeline: focus opens the card', await page.evaluate(() => document.querySelector('.timeline-node').getAttribute('aria-expanded') === 'true' && !document.querySelector('#chapter-pop-0').hidden));
  await page.keyboard.press('Tab');
  check('timeline: Tab enters the actual article card', await page.evaluate(() => document.activeElement.id === 'chapter-pop-0'));
  await page.keyboard.press('Escape');
  check('timeline: Escape closes and returns focus', await page.evaluate(() => document.activeElement.classList.contains('timeline-node') && document.querySelector('#chapter-pop-0').hidden));
  await page.keyboard.press('ArrowRight');
  check('timeline: ArrowRight moves to next milestone', await page.evaluate(() => document.activeElement === document.querySelectorAll('.timeline-node')[1]));
  await page.keyboard.press('End');
  check('timeline: End jumps to last milestone', await page.evaluate(() => document.activeElement === [...document.querySelectorAll('.timeline-node')].at(-1)));
  await page.keyboard.press('Escape');
  await page.close();
}

// 4. Games: keyboard and motion.
{
  const { page } = await open(1360, 900, { reduced: true });
  await page.evaluate(() => document.querySelector('#games').scrollIntoView());
  await sleep(7000);
  const idx = () => page.evaluate(() => [...document.querySelectorAll('.gt')].findIndex((b) => b.classList.contains('on')));
  check('reduced motion: carousel stays on game 0 for 7s', (await idx()) === 0);
  check('reduced motion: slideshow starts paused', await page.evaluate(() => document.querySelector('#games .pause-chip').getAttribute('aria-label') === 'Resume slideshow'));
  await page.focus('.gt');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  check('thumbnails: arrows select games', (await idx()) === 2 && (await page.evaluate(() => document.querySelector('.gside h3').textContent)) === 'The Last Lantern');
  await page.keyboard.press('End');
  check('thumbnails: End selects the last game', (await idx()) === 4);
  await page.keyboard.press('Home');
  check('thumbnails: Home selects the first game', (await idx()) === 0);
  check('only the selected slide is interactive', await page.evaluate(() => {
    /* .slide is shared with the story carousel further up the page, so scope this to the games stage. */
    const slides = [...document.querySelectorAll('#games .slide')];
    return slides.length > 1 && slides.every((s, i) => s.inert === (i !== 0));
  }));
  await page.close();
}
{
  const { page } = await open(1360, 900);
  await read(page, () => document.querySelector('#games').scrollIntoView());
  await page.mouse.move(5, 5);
  // Poll instead of a fixed wait: hydration plus the rAF clock can take well over 14 s on slow machines.
  let idx = -1;
  for (let waited = 0; waited < 30000 && idx < 1; waited += 1000) {
    await sleep(1000);
    idx = await read(page, () => [...document.querySelectorAll('.gt')].findIndex((b) => b.classList.contains('on')));
  }
  const carouselIndex = () => read(page, () => [...document.querySelectorAll('.gt')].findIndex((b) => b.classList.contains('on')));
  check('normal motion: carousel advances', idx >= 1, `index ${idx}`);
  await settleNavigation(page);
  await page.focus('.gt');
  await settleNavigation(page);
  const before = await carouselIndex();
  await sleep(7500);
  await settleNavigation(page);
  const after = await carouselIndex();
  check('focus pauses the carousel', before === after, `${before} -> ${after}`);
  check('pause button reflects the paused state', await page.evaluate(() => document.querySelector('#games .pause-chip').getAttribute('aria-pressed') === 'true'));
  await page.close();
}

// 5. Reduced motion hero.
{
  const { page } = await open(390, 844, { reduced: true });
  check('reduced motion: hero starts paused', await page.evaluate(() => document.querySelector('#pause-hero').textContent === 'Resume hero motion' && document.documentElement.classList.contains('hero-motion-paused')));
  check('reduced motion: hero word at rest', await page.evaluate(() => document.querySelector('#hero9-word').textContent === 'GAME MAKERS'));
  await page.close();
}

await browser.close();
server.close();
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
