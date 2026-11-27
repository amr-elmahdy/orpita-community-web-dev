import puppeteer from 'puppeteer-core';
import { serve } from './static-server.mjs';
const server = await serve('out', 4310);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
for (const [w,h,tag] of [[390,844,'390'],[1280,900,'1280']]) {
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => m.type()==='error' && errs.push(m.text()));
  p.on('response', r => r.status()>=400 && errs.push(`${r.status()} ${r.url()}`));
  await p.setViewport({ width:w, height:h, deviceScaleFactor:1 });
  await p.goto('http://localhost:4310/en/about/', { waitUntil:'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  await new Promise(r=>setTimeout(r,900));
  await p.screenshot({ path:`/tmp/shots/about-${tag}-full.png`, fullPage:true });
  await p.screenshot({ path:`/tmp/shots/about-${tag}-top.png` });
  console.log(tag, 'errors:', errs.length ? errs.slice(0,5) : 'none');
  await p.close();
}
await b.close(); await server.close();
