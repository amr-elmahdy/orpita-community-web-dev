import puppeteer from 'puppeteer-core';
import { serve } from './tests/static-server.mjs';
const COLLECT = () => {
  const el = document.querySelector('#hero9-word');
  window.__rows = [];
  const t0 = performance.now();
  const tick = () => {
    const cs = getComputedStyle(el);
    const m = cs.transform.match(/matrix\(([^)]+)\)/);
    window.__rows.push({
      t: Math.round(performance.now() - t0),
      ty: m ? Math.round(parseFloat(m[1].split(',')[5]) * 10) / 10 : cs.transform,
      op: Math.round(parseFloat(cs.opacity) * 100) / 100,
      anims: el.getAnimations().map((a) => `${a.animationName}:${a.playState}`).join(' '),
      txt: el.textContent,
    });
    if (performance.now() - t0 < 15500) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const url = process.argv[2];
const server = url ? null : await serve('out', 4498);
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: false, args: ['--no-sandbox','--window-size=1360,900','--disable-background-timer-throttling','--disable-renderer-backgrounding'] });
const page = await browser.newPage();
await page.setViewport({ width: 1360, height: 900 });
await page.goto(url || 'http://localhost:4498/en/', { waitUntil: 'domcontentloaded' });
await page.bringToFront();
await page.waitForFunction(() => !!document.querySelector('#hero9-word'), { timeout: 25000 });
await page.evaluate(COLLECT);
await new Promise((r) => setTimeout(r, 15800));
const rows = await page.evaluate(() => window.__rows || []);
await browser.close(); if (server) await server.close();
const first = rows[0];
console.log(`first sampled frame: ${first.t}ms ty=${first.ty} op=${first.op} "${first.txt}"`);
const blink = rows.filter(r => r.t < 400 && r.ty === 'none' && r.op === 1);
console.log(`frames under 400ms showing the word at rest (blink): ${blink.length}`);
const rise = rows.filter(r => typeof r.ty === 'number' && r.ty > 0.5);
console.log(`frames with the word below its resting place (rise): ${rise.length}, last at ${rise.length ? rise[rise.length-1].t : '-'}ms`);
const changes = [];
let prev = null;
for (const r of rows) { if (r.txt !== prev) { changes.push(`${r.t}ms ${r.txt}`); prev = r.txt; } }
console.log(`word sequence: ${changes.join(' -> ')}`);
const moving = rows.filter(r => typeof r.ty === 'number' && Math.abs(r.ty) > 0.5);
const lastMove = moving[moving.length-1];
console.log(`frames=${rows.length} moving=${moving.length} last movement at ${lastMove ? lastMove.t : '-'}ms`);
console.log(`animations seen: ${[...new Set(rows.map(r=>r.anims))].join(' | ')}`);
