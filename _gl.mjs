import puppeteer from 'puppeteer-core';
const W = Number(process.argv[2] || 1280);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const p = await b.newPage();
const errs = [];
p.on('pageerror', (e) => errs.push(String(e).slice(0, 100)));
await p.setViewport({ width: W, height: W > 800 ? 900 : 844 });
await p.goto('https://orpita-community-preview.web.app/en/components/', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1500));
for (let y = 0; y < 4000; y += 400) {
  await p.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y);
  await new Promise((r) => setTimeout(r, 100));
}
await new Promise((r) => setTimeout(r, 800));
const info = await p.evaluate(() => ({
  specs: document.querySelectorAll('.cg-spec').length,
  robots: document.querySelector('meta[name="robots"]')?.getAttribute('content'),
  docW: document.documentElement.scrollWidth,
  viewW: window.innerWidth,
  panelText: (document.querySelector('.cg .work-panel h3') || {}).textContent,
}));
console.log('LIVE ' + JSON.stringify(info) + ' ERRS ' + JSON.stringify(errs));
await p.evaluate(() => document.querySelector('.season-cycle').scrollIntoView({ block: 'center', behavior: 'instant' }));
await new Promise((r) => setTimeout(r, 900));
await p.screenshot({ path: '/tmp/shots/gal-live-' + W + '.png' });
await b.close();
