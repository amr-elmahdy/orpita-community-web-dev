// Reduced-motion guard. With prefers-reduced-motion forced on, nothing on any page may still be
// animating: that is the coverage the universal reset used to buy with a flag. A miss names itself,
// and each page prints how many elements were actually checked so an empty filter cannot look like a pass.
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { serve } from './static-server.mjs';

const PORT = 4311;
const server = await serve('out', PORT);
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox'],
});
let failed = 0;
let checkedTotal = 0;
const check = (n, ok, x = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}  ${x}`);
  if (!ok) failed++;
};

// Every built English page, from the export itself rather than a hand-kept list.
const pages = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name === 'index.html') {
      const rel = path.relative('out', dir).split(path.sep).join('/');
      if (rel === 'en' || rel.startsWith('en/') || rel === '404') pages.push(`/${rel}/`);
    }
  }
};
walk('out');
pages.sort();

// One pass per element: keep the ones that animate, and only then look at the rest of their style.
const probe = () => {
  const secs = (v) => (v.trim().endsWith('ms') ? parseFloat(v) / 1000 : parseFloat(v));
  const animating = [];
  for (const el of document.querySelectorAll('*')) {
    const name = getComputedStyle(el).animationName;
    if (name && name !== 'none') animating.push(el);
  }
  const offenders = [];
  for (const el of animating) {
    const c = getComputedStyle(el);
    const dur = Math.max(...c.animationDuration.split(',').map(secs));
    if (dur > 0.001) offenders.push({ tag: el.tagName, cls: String(el.className).slice(0, 60), value: c.animationDuration });
  }
  // The reset claims transitions only on the 404, so the guard checks exactly that.
  const claimed = [...document.querySelectorAll('.nf, .nf *')];
  for (const el of claimed) {
    const c = getComputedStyle(el);
    const dur = Math.max(...c.transitionDuration.split(',').map(secs));
    if (dur > 0) offenders.push({ tag: el.tagName, cls: String(el.className).slice(0, 60), value: c.transitionDuration, why: 'transition' });
  }
  return { checked: animating.length, claimed: claimed.length, offenders: offenders.slice(0, 4) };
};

const widths = process.env.WIDTH ? [Number(process.env.WIDTH)] : [390, 1360];
for (const width of widths) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 800 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  for (const url of pages) {
    await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'load' });
    await new Promise((r) => setTimeout(r, 250));
    // The 404 adds .glitch on a timer, so the burst animations only exist once it is forced on.
    if (url === '/404/') {
      await page.evaluate(() => document.querySelector('.nf')?.classList.add('glitch'));
      await new Promise((r) => setTimeout(r, 150));
    }
    const { checked, claimed, offenders } = await page.evaluate(probe);
    checkedTotal += checked;
    check(
      `nothing animating ${url} @${width}`,
      offenders.length === 0,
      `${checked} animating elements checked, ${claimed} 404 elements${offenders.length ? ' | ' + offenders.map((o) => `${o.why || 'animation'} ${o.tag}.${o.cls} ${o.value}`).join(' | ') : ''}`,
    );
  }
  await page.close();
}

console.log(`INFO  animating elements still found under reduce: ${checkedTotal} across every page and width`);

// Control: the same probe with motion allowed must find plenty, or the filter is what passed, not the reset.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1360, height: 800 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await page.goto(`http://localhost:${PORT}/en/`, { waitUntil: 'load' });
  await new Promise((r) => setTimeout(r, 400));
  const moving = await page.evaluate(() => [...document.querySelectorAll('*')].filter((el) => { const n = getComputedStyle(el).animationName; return n && n !== 'none'; }).length);
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await new Promise((r) => setTimeout(r, 400));
  const still = await page.evaluate(() => [...document.querySelectorAll('*')].filter((el) => { const n = getComputedStyle(el).animationName; return n && n !== 'none'; }).length);
  check('the probe sees animations when motion is allowed', moving > 3, `${moving} animating on /en/ without reduce`);
  check('the reset removes them', still < moving, `${moving} without reduce, ${still} with reduce`);
  await page.close();
}

// The 404's glitch burst is a second state: force it on and prove the probe sees it too.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1360, height: 800 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await page.goto(`http://localhost:${PORT}/404/`, { waitUntil: 'load' });
  await page.evaluate(() => document.querySelector('.nf')?.classList.add('glitch'));
  await new Promise((r) => setTimeout(r, 300));
  const glitching = await page.evaluate(() => [...document.querySelectorAll('.nf *')].filter((el) => { const n = getComputedStyle(el).animationName; return n && n !== 'none'; }).length);
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await new Promise((r) => setTimeout(r, 300));
  const quiet = await page.evaluate(() => [...document.querySelectorAll('.nf *')].filter((el) => { const n = getComputedStyle(el).animationName; return n && n !== 'none'; }).length);
  check('the probe sees the 404 glitch burst', glitching > 3, `${glitching} animating inside .nf with glitch forced on`);
  check('the reset stops the glitch burst', quiet === 0, `${glitching} with glitch on, ${quiet} under reduce`);
  await page.close();
}
await browser.close();
server.close?.();
console.log(failed === 0 ? 'ALL PASSED' : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
