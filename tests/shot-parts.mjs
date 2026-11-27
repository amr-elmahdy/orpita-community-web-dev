import puppeteer from 'puppeteer-core';
import { serve } from './static-server.mjs';
const server = await serve('out', 4311);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('http://localhost:4311/en/about/', { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await new Promise(r=>setTimeout(r,700));
for (const [sel,name] of [['.ab-who .ab-stats','stats'],['.ab-team','team']]) {
  const el = await p.$(sel);
  await el.screenshot({ path: `/tmp/shots/${name}-390.png` });
}
const ar = await b.newPage();
await ar.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await ar.goto('http://localhost:4311/ar/about/', { waitUntil: 'networkidle0' });
await new Promise(r=>setTimeout(r,500));
await ar.screenshot({ path: '/tmp/shots/ar-390-top.png' });
console.log('ok');
await b.close(); await server.close();
