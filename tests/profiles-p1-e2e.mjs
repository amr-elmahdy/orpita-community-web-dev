// End-to-end Phase 1 profiles test against the Firebase Emulator Suite.
// Expects: emulators on 9099 (auth) + 8085 (firestore), static site on 4100.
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

const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

const clickButton = async (text) => {
  const ok = await page.evaluate((t) => {
    const b = [...document.querySelectorAll('button')].find((x) => x.textContent.includes(t));
    if (b) { b.click(); return true; }
    return false;
  }, text);
  if (!ok) throw new Error('button not found: ' + text);
};

// 1. Sign-in page renders the form (emulator configured).
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await page.goto('http://localhost:4100/en/signin/', { waitUntil: 'networkidle0' });
await page.waitForFunction(() => document.body.textContent.includes('Continue with Google'), { timeout: 15000 });
check('signin form renders (phone)', true);
await page.screenshot({ path: `${shots}/p1-signin-390.png` });

// 2. Email link flow (secondary path behind the toggle).
await clickButton('Sign in with an email link');
await sleep(200);
await page.type('input[type="email"]', 'test@orpita.dev');
await clickButton('Email me a sign-in link');
await page.waitForFunction(() => document.body.textContent.includes('Check your inbox'), { timeout: 15000 });
check('email link sent state', true);
await page.screenshot({ path: `${shots}/p1-signin-sent-390.png` });

const oob = await (await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-orpita/oobCodes')).json();
const link = oob.oobCodes?.[0]?.oobLink ?? '';
const code = new URL(link).searchParams.get('oobCode');
check('oob code issued', Boolean(code));

// 3. Land on the link: completes sign-in and moves to the profile editor.
await page.goto(`http://localhost:4100/en/signin/?mode=signIn&lang=en&oobCode=${code}&apiKey=demo-key`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => location.pathname.includes('/profile/edit'), { timeout: 20000 });
await page.waitForFunction(() => document.body.textContent.includes('The basics'), { timeout: 20000 });
check('email link signs in and lands on editor', true);
await sleep(600);
await page.screenshot({ path: `${shots}/p1-edit-empty-390.png`, fullPage: true });

// 4. Fill the form.
await page.type('.ac-field input', 'Test Member');
await sleep(900); // slug suggestion + availability check
const slugState = await page.evaluate(() => document.querySelector('.ac-slugstate')?.textContent ?? '');
check('slug suggested and available', slugState.includes('Available'), slugState.trim());

const clickChip = async (label) => {
  const ok = await page.evaluate((t) => {
    const b = [...document.querySelectorAll('.ac-chip')].find((x) => x.textContent.trim() === t);
    if (b) { b.click(); return true; }
    return false;
  }, label);
  if (!ok) throw new Error('chip not found: ' + label);
};
await clickChip('Game Development');
await clickChip('Game Art');
await page.evaluate(() => {
  const inputs = [...document.querySelectorAll('.ac-field input')];
  inputs.find((i) => i.placeholder.includes('One line')).value = '';
});
await page.type('input[placeholder*="One line"]', 'Gameplay programmer and pixel artist');
await page.type('textarea[placeholder*="few lines"]', 'I build tiny horror games and I am looking for jam teams.');
await page.type('input[placeholder*="github.com"]', 'https://github.com/testmember');
await page.screenshot({ path: `${shots}/p1-edit-filled-390.png`, fullPage: true });

// 5. Claim flow: open, fill, send, pending card appears.
await clickButton('Claim an Orpita role');
await sleep(300);
await clickChip('Member');
await clickChip('Game Dev');
await clickChip('Season 2');
await clickButton('Send for review');
await page.waitForFunction(() => document.body.textContent.includes('Claim pending review'), { timeout: 15000 });
check('claim goes pending', true);
await page.screenshot({ path: `${shots}/p1-claim-pending-390.png` });

// 6. Create the profile.
await clickButton('Create my profile');
try {
  await page.waitForFunction(() => document.body.textContent.includes('Your profile is created'), { timeout: 15000 });
  check('profile created', true);
} catch (e) {
  const ui = await page.evaluate(() => ({
    error: document.querySelector('.ac-error')?.textContent ?? '',
    saved: document.querySelector('.ac-saved')?.textContent ?? '',
  }));
  console.log('DIAG ui-error:', ui.error || '(none)', '| saved:', ui.saved || '(none)');
  console.log('DIAG page-errors:', errors.slice(0, 5).join(' | ') || '(none)');
  throw e;
}
await page.screenshot({ path: `${shots}/p1-created-390.png`, fullPage: true });

// 7. Firestore state via the emulator REST API (best effort; UI reload below is the real check).
try {
  const enc = (c) => `http://127.0.0.1:8085/emulator/v1/projects/demo-orpita/databases/(default)/documents/${c}`;
  const prof = await (await fetch(enc('profiles'))).json();
  const slugs = await (await fetch(enc('slugs'))).json();
  const claims = await (await fetch(enc('claims'))).json();
  check('profile doc stored', JSON.stringify(prof).includes('test-member') || JSON.stringify(prof).includes('Test Member'));
  check('slug reserved', JSON.stringify(slugs).includes('test-member'));
  check('claim stored pending', JSON.stringify(claims).includes('pending'));
} catch (e) {
  console.log('REST listing unavailable, relying on UI reload checks:', String(e).slice(0, 80));
}

// 8. Reload: edit mode shows the fixed slug and saved values.
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => document.body.textContent.includes('permanent'), { timeout: 20000 });
check('edit mode: slug fixed after reload', true);
await page.screenshot({ path: `${shots}/p1-edit-saved-390.png`, fullPage: true });

// 9. Desktop pass.
await page.setViewport({ width: 1280, height: 900 });
await page.goto('http://localhost:4100/en/profile/edit/', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => document.body.textContent.includes('The basics'), { timeout: 20000 });
await sleep(600);
await page.screenshot({ path: `${shots}/p1-edit-1280.png`, fullPage: true });
await page.goto('http://localhost:4100/en/signin/', { waitUntil: 'domcontentloaded' });
await sleep(2000);
await page.screenshot({ path: `${shots}/p1-signin-1280.png` });

check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await browser.close();
console.log(failed ? `FAILED (${failed})` : 'ALL PASS');
process.exit(failed ? 1 : 0);
