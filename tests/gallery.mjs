// Gallery behaviour on the game page: buttons, thumbnails, auto-advance, pause, and the YouTube facade when a video exists.
import puppeteer from 'puppeteer-core';
import { serve } from './static-server.mjs';

const PORT = 4302;
const server = await serve('out', PORT);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
let failed = 0;
const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}  ${x}`); if (!ok) failed++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const w of [390, 1360]) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.setViewport({ width: w, height: 900, deviceScaleFactor: 2 });
  await page.goto(`http://localhost:${PORT}/en/games/the-last-lantern/`, { waitUntil: 'networkidle2' });
  const cur = () => page.evaluate(() => [...document.querySelectorAll('.gp-gallery .slide')].findIndex((s) => s.classList.contains('on')));
  const total = await page.evaluate(() => document.querySelectorAll('.gp-gallery .slide').length);
  const hasVideo = await page.evaluate(() => !!document.querySelector('.gp-gallery .gp-play'));
  check(`@${w} slides and thumbs match`, total >= 2 && total === (await page.evaluate(() => document.querySelectorAll('.gp-gallery .gt').length)), `${total}`);
  check(`@${w} no text over slides`, await page.evaluate(() => !document.querySelector('.gp-gallery .slide .info, .gp-gallery .slide h3')));
  await page.evaluate(() => document.querySelector('.gp-gallery').scrollIntoView({ block: 'center' }));
  await sleep(400);
  check(`@${w} starts on first item`, (await cur()) === 0);
  await page.mouse.move(2, 2);
  await sleep(7800);
  check(`@${w} auto-advances`, (await cur()) === 1, `now ${await cur()}`);
  await page.click('.gp-next'); await sleep(300);
  check(`@${w} next button`, (await cur()) === 2);
  await page.click('.gp-prev'); await sleep(300);
  check(`@${w} prev button`, (await cur()) === 1);
  await page.click(`.gp-gallery .gt:nth-child(${total})`); await sleep(300);
  check(`@${w} thumbnail jumps`, (await cur()) === total - 1);
  await page.click('.gp-gallery .pause-chip'); const pb = await cur(); await sleep(7600);
  check(`@${w} pause stops advance`, (await cur()) === pb);
  if (hasVideo) {
    await page.click('.gp-gallery .gt:nth-child(1)'); await sleep(300);
    // Scoped to the gallery on purpose. The comments form on this page mounts reCAPTCHA, which
    // injects its own iframe (parent class grecaptcha-logo) a moment after load. A document-wide
    // iframe check then passes or fails on that widget's timing and stops testing the gallery.
    // Keep the scope: widening it back to document-wide re-breaks this on the comments form.
    check(`@${w} no video embed before play`, await page.evaluate(() => !document.querySelector('.gp-gallery iframe')));
    await page.screenshot({ path: `/tmp/shots/gallery-video-${w}.png` });
    await page.click('.gp-play'); await sleep(500);
    const src = await page.evaluate(() => document.querySelector('.gp-gallery iframe')?.src || '');
    check(`@${w} iframe loads youtube-nocookie after play`, src.startsWith('https://www.youtube-nocookie.com/embed/'), src);
  }
  await page.screenshot({ path: `/tmp/shots/gallery-${w}.png`, clip: await page.evaluate(() => { const r = document.querySelector('.gp-gallery').getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top + scrollY - 10), width: innerWidth, height: r.height + 20 }; }) });
  // Report-only CSP notices are the embedded frame describing its own policy; the
  // browser logs them and takes no action, and they arrive or not depending on how
  // fast the embed loads, so they are not a failure of this page.
  check(`@${w} no console errors`, errors.filter((e) => !/youtube|ERR_|Failed to load resource|report-only Content Security Policy/.test(e)).length === 0, errors.join(' | ').slice(0, 200));
  await page.close();
}
await browser.close(); server.close?.();
console.log(failed ? `${failed} FAILED` : 'ALL PASSED');
process.exit(failed ? 1 : 0);
