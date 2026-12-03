import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
await p.setViewport({ width: 1280, height: 900 });
await p.goto('http://localhost:8099/en/', { waitUntil: 'networkidle0' });
await sleep(2000);
const g = await p.evaluate(() => { const e = document.querySelector('#games'); return e ? e.getBoundingClientRect().top + scrollY : null; });
await p.evaluate((y) => window.scrollTo(0, y - 60), g);
await sleep(1500);
await p.screenshot({ path: '/tmp/shots/home-games-1280.png' });
// what is near the top under the nav?
const near = await p.evaluate(() => {
  const out = [];
  document.querySelectorAll('body *').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top > 60 && r.top < 130 && r.width < 40 && r.height < 40 && r.width > 0) {
      const cs = getComputedStyle(el);
      out.push({ tag: el.tagName, cls: (el.className.baseVal ?? el.className) || '', w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.top), bg: cs.backgroundColor, shadow: cs.boxShadow.slice(0, 40), anim: cs.animationName });
    }
  });
  return out.slice(0, 12);
});
console.log(JSON.stringify({ gamesTop: Math.round(g), near }, null, 1));
await b.close();
