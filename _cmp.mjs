import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
const geo = async (url, w) => {
  await p.setViewport({ width: w, height: w === 390 ? 844 : 900 });
  await p.goto(url, { waitUntil: 'networkidle0' });
  await sleep(1200);
  return p.evaluate(() => {
    const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), Math.round(r.x)]; };
    return { wrap: q('#how .wrap'), tab: q('.work-tab[aria-expanded=true]'), panel: q('.work-panel:not([hidden])'), glass: !!document.querySelector('.work-glass path')?.getAttribute('d') };
  });
};
const out = {};
out.home1280 = await geo('http://localhost:8099/en/', 1280);
out.join1280 = await geo('http://localhost:8099/en/join/', 1280);
out.home390 = await geo('http://localhost:8099/en/', 390);
out.join390 = await geo('http://localhost:8099/en/join/', 390);
console.log(JSON.stringify(out, null, 1));
await b.close();
