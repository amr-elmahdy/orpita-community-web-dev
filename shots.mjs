import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const BASE = process.argv[2], OUT = process.argv[3];
const ROUTES = ['/en/','/en/about/','/en/join/','/en/games/','/en/games/the-last-lantern/','/en/news/','/en/news/gmtk-game-jam-2026/','/en/seasons/','/en/contact/','/en/privacy/','/en/components/','/en/under-construction/'];
const WIDTHS = [{width:1280,height:900},{width:390,height:844}];
const SETTLE = `*, *::before, *::after { animation: none !important; transition: none !important; }
  html { scroll-behavior: auto !important; } .grain, #net, canvas { visibility: hidden !important; }`;
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',
  args:['--no-sandbox','--disable-dev-shm-usage','--force-device-scale-factor=1','--hide-scrollbars','--disable-lcd-text','--font-render-hinting=none','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for (const r of ROUTES) {
  for (const v of WIDTHS) {
    const tab = await b.newPage();
    await tab.setViewport({...v, deviceScaleFactor:1});
    await tab.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    try { await tab.goto(BASE + r, {waitUntil:'networkidle0', timeout:60000}); } catch(e) { console.error('nav fail', r, e.message); await tab.close(); continue; }
    await tab.addStyleTag({content: SETTLE});
    await tab.evaluate(async () => { if (document.fonts?.ready) await document.fonts.ready; });
    await tab.evaluate(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) { window.scrollTo(0, y); await new Promise(r=>setTimeout(r,60)); }
      window.scrollTo(0,0);
      await Promise.race([Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))), new Promise(r=>setTimeout(r,1500))]);
      await new Promise(r=>setTimeout(r,300));
    });
    const h = await tab.evaluate(() => document.body.scrollHeight);
    const name = (r === '/en/' ? 'home' : r.replace(/^\/en\//,'').replace(/\/$/,'').replace(/\//g,'-')) + '-' + v.width;
    await tab.screenshot({path: `${OUT}/${name}.png`, clip:{x:0,y:0,width:v.width,height:Math.min(h,2600)}, captureBeyondViewport:true});
    await tab.close();
    console.log('shot', name, Math.min(h,2600));
  }
}
await b.close();
