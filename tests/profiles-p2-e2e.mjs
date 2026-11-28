// End-to-end Phase 2 profiles test against the Firebase Emulator Suite.
// Expects: emulators on 9099 (auth) + 8085 (firestore), seed applied, static site on 4100.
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
};

// ---------- 1. Directory ----------
const pub = await newPage();
await pub.goto('http://localhost:4100/en/members/', { waitUntil: 'domcontentloaded' });
await pub.waitForFunction(() => document.body.textContent.includes('Members of'), { timeout: 15000 });
await sleep(1500); // client-side refetch
const names = await pub.$$eval('.md-name', (els) => els.map((e) => e.textContent));
check('directory lists active profiles', names.some((n) => n.includes('Alice Fares')) && names.some((n) => n.includes('Bob Hakim')), names.join('|'));
check('suspended profile hidden from directory', !names.some((n) => n.includes('Carol')));
check('no verified badge before approval', !(await pub.$('.md-verified')));
await pub.screenshot({ path: `${shots}/p2-directory-390.png` });

// Search
await pub.type('.md-search input', 'animator');
await sleep(300);
const afterSearch = await pub.$$eval('.md-name', (els) => els.map((e) => e.textContent));
check('search narrows by headline', afterSearch.length === 1 && afterSearch[0].includes('Bob'), afterSearch.join('|'));
await pub.$eval('.md-search input', (el) => { el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true })); });
await sleep(300);

// Filter chip
await clickButton(pub, 'Game Art');
await sleep(300);
const afterChip = await pub.$$eval('.md-name', (els) => els.map((e) => e.textContent));
check('specialization chip filters', afterChip.length === 1 && afterChip[0].includes('Bob'), afterChip.join('|'));
await clickButton(pub, 'Game Art');
await sleep(300);

// ---------- 2. Profile page ----------
await pub.goto('http://localhost:4100/en/members/alice-fares/', { waitUntil: 'domcontentloaded' });
await pub.waitForFunction(() => document.body.textContent.includes('Alice Fares'), { timeout: 15000 });
const profileText = await pub.evaluate(() => document.body.textContent);
check('profile shows headline and bio', profileText.includes('Gameplay programmer') && profileText.includes('movement systems'));
check('profile shows spec chips', profileText.includes('Game Development') && profileText.includes('Game Design'));
const linkLabels = await pub.$$eval('.mp-link', (els) => els.map((e) => e.textContent.trim()));
check('profile link buttons incl LinkedIn', ['GitHub', 'LinkedIn', 'itch.io'].every((l) => linkLabels.includes(l)), linkLabels.join('|'));
check('no orpita block before approval', !(await pub.$('.mp-orpita')));
await pub.screenshot({ path: `${shots}/p2-profile-390.png`, fullPage: true });

// ---------- 3. Report flow (signed-in reporter) ----------
const rep = await newPage();
await signInEmail(rep, 'reporter@orpita.dev');
await rep.goto('http://localhost:4100/en/members/alice-fares/', { waitUntil: 'domcontentloaded' });
await rep.waitForFunction(() => document.body.textContent.includes('Report this profile'), { timeout: 15000 });
await clickButton(rep, 'Report this profile');
await sleep(300);
await rep.type('.mp-report-form textarea', 'Test report: please check the links on this profile.');
await clickButton(rep, 'Send report');
await rep.waitForFunction(() => document.body.textContent.includes('Report sent'), { timeout: 15000 });
check('report submitted from profile page', true);

// ---------- 4. Admin: approve claim, resolve report, hide profile ----------
const admin = await newPage();
await signInEmail(admin, 'admin@orpita.dev');
await admin.goto('http://localhost:4100/en/admin/', { waitUntil: 'domcontentloaded' });
await admin.waitForFunction(() => document.body.textContent.includes('Pending claims (1)'), { timeout: 20000 });
check('admin sees pending claim', true);
check('admin sees open report', await admin.evaluate(() => document.body.textContent.includes('Open reports (1)')));
await admin.screenshot({ path: `${shots}/p2-admin-390.png`, fullPage: true });

await admin.type('.ad-claim textarea', 'Verified with the season 2 roster.');
await clickButton(admin, 'Approve');
await admin.waitForFunction(() => document.body.textContent.includes('Pending claims (0)'), { timeout: 15000 });
check('claim approved', true);

await clickButton(admin, 'Resolve');
await admin.waitForFunction(() => document.body.textContent.includes('Open reports (0)'), { timeout: 15000 });
check('report resolved', true);

// Hide bob
await admin.evaluate(() => {
  const rows = [...document.querySelectorAll('.ad-profile')];
  const row = rows.find((r) => r.textContent.includes('Bob Hakim'));
  row.querySelector('button').click();
});
await admin.waitForFunction(() => document.body.textContent.includes('Profile hidden.'), { timeout: 15000 });
check('profile hidden by admin', true);

// ---------- 5. Public effects ----------
await pub.goto('http://localhost:4100/en/members/alice-fares/', { waitUntil: 'domcontentloaded' });
await sleep(2000); // refetch
const badge = await pub.evaluate(() => document.body.textContent);
check('verified badge + orpita block after approval', badge.includes('Orpita Game Design Lead') && badge.includes('Game Design') && badge.includes('Season 2'));
await pub.screenshot({ path: `${shots}/p2-profile-verified-390.png`, fullPage: true });

await pub.goto('http://localhost:4100/en/members/', { waitUntil: 'domcontentloaded' });
await sleep(2000);
const names2 = await pub.$$eval('.md-name', (els) => els.map((e) => e.textContent));
check('hidden profile gone from directory', !names2.some((n) => n.includes('Bob')) && names2.some((n) => n.includes('Alice')), names2.join('|'));
check('directory card shows verified badge', Boolean(await pub.$('.md-verified')));
await pub.screenshot({ path: `${shots}/p2-directory-verified-390.png` });

check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close();
console.log(failed ? `${failed} FAILED` : 'ALL PASS');
process.exit(failed ? 1 : 0);
