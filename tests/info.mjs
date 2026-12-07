// Game info dialog: opens, shows description and facts, closes with Escape and the close button, returns focus.
import puppeteer from 'puppeteer-core';
import { serve } from './static-server.mjs';

const PORT = 4303;
const server = await serve('out', PORT);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
let failed = 0;
const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}  ${x}`); if (!ok) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const w of [390, 1360]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: 800, deviceScaleFactor: 2 });
  await page.goto(`http://localhost:${PORT}/en/games/the-last-lantern/`, { waitUntil: 'networkidle2' });
  const isOpen = () => page.evaluate(() => document.querySelector('dialog').open);
  const sum = await page.evaluate(() => { const p = document.querySelector('.gp-summary p'); return { lines: Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight)) }; });
  check(`@${w} summary is at most two lines`, sum.lines <= 2, `${sum.lines}`);
  check(`@${w} dialog closed at start`, !(await isOpen()));
  await page.click('.gp-summary .btn'); await sleep(600);
  check(`@${w} Game info opens dialog`, await isOpen());
  const body = await page.evaluate(() => document.querySelector('.gp-dialog-body').innerText);
  check(`@${w} has story, features, controls, published`, /story/i.test(body) && /features/i.test(body) && /controls/i.test(body) && /published/i.test(body));
  const order = await page.evaluate(() => { const t = document.querySelector('.gp-dialog-body').innerText.toLowerCase(); return [t.indexOf('the story'), t.indexOf('controls'), t.indexOf('published')]; });
  check(`@${w} description and controls come before the facts`, order[0] >= 0 && order[0] < order[1] && order[1] < order[2], order.join(','));
  const box = await page.evaluate(() => { const r = document.querySelector('dialog').getBoundingClientRect(); return { bottom: r.bottom, w: r.width, h: r.height, vh: innerHeight, vw: innerWidth }; });
  check(`@${w} sheet fits the viewport`, box.h <= box.vh && box.w <= box.vw, JSON.stringify(box));
  if (w < 500) check(`@${w} pinned to the bottom on phones`, Math.abs(box.bottom - box.vh) < 2);
  await page.screenshot({ path: `/tmp/shots/info-${w}.png` });
  await page.keyboard.press('Escape'); await sleep(300);
  check(`@${w} Escape closes`, !(await isOpen()));
  check(`@${w} focus returns to the button`, await page.evaluate(() => document.activeElement.classList.contains('btn')));
  // The scroll lock lifts in the dialog's close event, which the browser can queue behind the paint of
  // the shot above; a single 300ms sample caught it still locked about one run in four at 1360. Wait for
  // the event to land, then assert as before: a lock that never lifts still fails.
  await page.waitForFunction(() => !document.documentElement.classList.contains('gp-locked'), { timeout: 2000 }).catch(() => {});
  check(`@${w} page scroll unlocked`, await page.evaluate(() => !document.documentElement.classList.contains('gp-locked')));
  await page.click('.gp-summary .btn'); await sleep(300);
  await page.click('.gp-close'); await sleep(300);
  check(`@${w} close button closes`, !(await isOpen()));
  await page.close();
}
await browser.close(); server.close?.();
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
process.exit(failed ? 1 : 0);
