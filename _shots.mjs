import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const B = process.env.BASE || 'http://localhost:8099';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
const errors = [];
p.on('pageerror', (e) => errors.push(String(e)));
p.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
const out = {};
for (const [w, tag] of [[390, '390'], [1280, '1280']]) {
  await p.setViewport({ width: w, height: w === 390 ? 844 : 900, deviceScaleFactor: w === 390 ? 2 : 1 });
  await p.goto(B + '/en/join/', { waitUntil: 'networkidle0' });
  await sleep(1200);
  await p.screenshot({ path: `/tmp/shots/nj-hero-${tag}.png` });
  const el = async (sel, path) => { const h = await p.$(sel); if (!h) return 'missing ' + sel; await p.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: 'center' }), sel); await sleep(900); await h.screenshot({ path }); return 'ok'; };
  out['season_' + tag] = await el('#season', `/tmp/shots/nj-season-${tag}.png`);
  out['how_' + tag] = await el('#how', `/tmp/shots/nj-how-${tag}.png`);
  out['roles_' + tag] = await el('#roles', `/tmp/shots/nj-roles-${tag}.png`);
  out['faq_' + tag] = await el('#faq', `/tmp/shots/nj-faq-${tag}.png`);
  if (w === 1280) {
    // switch committee and capture again
    await p.evaluate(() => { const t = [...document.querySelectorAll('.cb-tab')][3]; t?.click(); });
    await sleep(800);
    out.roles2 = await el('#roles', '/tmp/shots/nj-roles-1280-b.png');
    out.panelHeights = await p.evaluate(() => [...document.querySelectorAll('.cb-panel')].map((x) => Math.round(x.getBoundingClientRect().height)));
    out.heroCTA = await p.evaluate(() => { const a = document.querySelector('.jn-hero-actions a'); return a ? { text: a.textContent.trim(), href: a.getAttribute('href'), target: a.getAttribute('target') } : null; });
  } else {
    await p.evaluate(() => { const t = [...document.querySelectorAll('.cb-tab')][2]; t?.click(); });
    await sleep(700);
    out.roles_mobile = await el('#roles', '/tmp/shots/nj-roles-390-b.png');
  }
}
out.errors = errors;
console.log(JSON.stringify(out, null, 1));
await b.close();
