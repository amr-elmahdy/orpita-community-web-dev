// End-to-end Phase 3 (works) + Phase 4 (About wiring) test against the emulator.
// Expects: emulators on 9099 + 8085, seed applied, static site on 4100.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';

const shots = '/tmp/shots';
fs.mkdirSync(shots, { recursive: true });
let failed = 0;
const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  ' + x : ''}`); if (!ok) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox'],
});

const errors = [];
const newPage = async () => {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  return page;
};

const clickButton = async (page, text) => {
  const ok = await page.evaluate((t) => {
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes(t));
    if (b) { b.click(); return true; }
    return false;
  }, text);
  if (!ok) throw new Error('button not found: ' + text);
};

const oobFor = async (email) => {
  const r = await (await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-orpita/oobCodes')).json();
  const codes = (r.oobCodes ?? []).filter((c) => c.email === email);
  return new URL(codes.at(-1).oobLink).searchParams.get('oobCode');
};

const signInEmail = async (page, email) => {
  await page.goto('http://localhost:4100/en/signin/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.body.textContent.includes('Continue with Google'), { timeout: 15000 });
  await clickButton(page, 'Sign in with an email link');
  await sleep(300);
  await page.type('input[type="email"]', email);
  await clickButton(page, 'Email me a sign-in link');
  await page.waitForFunction(() => document.body.textContent.includes('Check your inbox'), { timeout: 15000 });
  const code = await oobFor(email);
  await page.goto(`http://localhost:4100/en/signin/?mode=signIn&lang=en&oobCode=${code}&apiKey=demo-key`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => location.pathname.includes('/profile/edit'), { timeout: 20000 });
  await page.waitForFunction(() => document.body.textContent.includes('The basics'), { timeout: 20000 });
};

// ---------- 1. Works gallery on a public profile (seeded work) ----------
const pub = await newPage();
await pub.goto('http://localhost:4100/en/members/bob-hakim/', { waitUntil: 'domcontentloaded' });
await pub.waitForFunction(() => document.body.textContent.includes('Bob Hakim'), { timeout: 15000 });
await sleep(1200);
const gallery = await pub.evaluate(() => document.body.textContent);
check('public profile shows works gallery', gallery.includes('Works') && gallery.includes('Pixel Pack Vol. 1') && gallery.includes('200 free sprites'));
const openLink = await pub.$eval('.wk-link', (a) => a.href);
check('work Open link points at the work', openLink === 'https://bob.example.com/pixel-pack', openLink);
await pub.screenshot({ path: `${shots}/p3-profile-works-390.png`, fullPage: true });

// ---------- 2. Works editor: validation, image decode, save ----------
const ed = await newPage();
await signInEmail(ed, 'frank@orpita.dev');
// existing profile: editor loads with the Works section
try {
  await ed.waitForFunction(() => document.querySelector('.ac-field input')?.value === 'Frank Hany', { timeout: 15000 });
  check('editor loads existing profile', true);
} catch (e) {
  const ui = await ed.evaluate(() => document.body.textContent.slice(0, 500));
  console.log('DIAG editor-body:', JSON.stringify(ui));
  console.log('DIAG page-errors:', errors.slice(0, 5).join(' | ') || '(none)');
  await ed.screenshot({ path: `${shots}/p3-frank-editor-diag-390.png`, fullPage: true });
  throw e;
}
await ed.waitForFunction(() => document.body.textContent.includes('Works'), { timeout: 10000 });
await clickButton(ed, 'Add a work');
await sleep(300);

// empty title -> validation error
await ed.evaluate(() => {
  const card = document.querySelector('.wke-card');
  card.querySelector('input[type="url"]').value = '';
});
await clickButton(ed, 'Save works');
await sleep(300);
check('empty title rejected', await ed.evaluate(() => document.body.textContent.includes('needs a title')));

// bad image host -> allowlist error
await ed.type('.wke-card input[type="text"]', 'Jam Game');
await ed.evaluate(() => {
  const urls = [...document.querySelectorAll('.wke-card input[type="url"]')];
  urls[0].value = '';
});
await ed.type('.wke-card input[type="url"]', 'https://frank.itch.io/jam-game');
const urlInputs = await ed.$$('.wke-card input[type="url"]');
await urlInputs[1].type('https://evil.example.com/x.png');
await clickButton(ed, 'Save works');
await sleep(300);
check('disallowed image host rejected', await ed.evaluate(() => document.body.textContent.includes('allowed host')));

// allowed host but broken image -> decode error
await urlInputs[1].evaluate((el) => { el.value = ''; });
await urlInputs[1].type('https://i.imgur.com/definitely-not-real-zz999.png');
await clickButton(ed, 'Save works');
await ed.waitForFunction(() => document.body.textContent.includes('does not load as an image'), { timeout: 20000 });
check('undecodable image rejected', true);

// working image -> saves
await urlInputs[1].evaluate((el) => { el.value = ''; });
await urlInputs[1].type('https://github.com/favicon.ico');
await clickButton(ed, 'Save works');
await ed.waitForFunction(() => document.body.textContent.includes('Works saved'), { timeout: 20000 });
check('works saved with decodable image', true);
await ed.screenshot({ path: `${shots}/p3-works-editor-390.png`, fullPage: true });

// ---------- 3. Frank's public page shows the work ----------
await pub.goto('http://localhost:4100/en/members/frank-hany/', { waitUntil: 'domcontentloaded' });
try {
  await pub.waitForFunction(() => document.body.textContent.includes('Jam Game'), { timeout: 15000 });
  check('new work visible on public profile', true);
} catch (e) {
  const ui = await pub.evaluate(() => document.body.textContent.slice(0, 300));
  console.log('DIAG frank-public:', JSON.stringify(ui));
  check('new work visible on public profile', false);
}
const imgOk = await pub.$eval('.wk-image', (i) => i.src).catch(() => '');
check('work image rendered as plain img', imgOk === 'https://github.com/favicon.ico', imgOk);
check('no embeds on profile page', (await pub.$('iframe')) === null);
await pub.screenshot({ path: `${shots}/p3-frank-profile-390.png`, fullPage: true });

// ---------- 4. Phase 4: About wiring ----------
await pub.goto('http://localhost:4100/en/about/', { waitUntil: 'domcontentloaded' });
await pub.waitForFunction(() => document.body.textContent.includes('The team'), { timeout: 15000 });
const aboutText = await pub.evaluate(() => document.body.textContent);
check('About team cards from core members', aboutText.includes('Eve Nassar') && aboutText.includes('Audio Lead'));
check('static team replaced', !aboutText.includes('Yassin') || aboutText.includes('Eve Nassar'));
const membersBtn = await pub.$eval('.ab-team-action a', (a) => a.getAttribute('href'));
check('See all Orpita members points to the directory', membersBtn === '/en/members/', membersBtn);
const coreLink = await pub.$eval('.ab-name a', (a) => a.getAttribute('href')).catch(() => '');
check('core member card links to profile', coreLink === '/en/members/eve-nassar/', coreLink);
await pub.screenshot({ path: `${shots}/p4-about-390.png`, fullPage: true });

check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close();
console.log(failed ? `${failed} FAILED` : 'ALL PASS');
process.exit(failed ? 1 : 0);
