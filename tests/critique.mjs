import puppeteer from 'puppeteer-core';
const B = 'https://orpita-studio--nextjs-preview-x8k2wooj.web.app';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const pages = [['/en/','home'],['/en/games/','games'],['/en/about/','about']];
for (const [w,h,tag] of [[390,844,'390'],[1280,900,'1280']]) {
  for (const [path,name] of pages) {
    const p = await b.newPage();
    await p.setViewport({ width:w, height:h, deviceScaleFactor:1 });
    await p.goto(B+path, { waitUntil:'networkidle0', timeout: 60000 });
    await p.evaluate(() => document.fonts.ready);
    await new Promise(r=>setTimeout(r,1200));
    await p.screenshot({ path:`/tmp/shots/cmp-${name}-${tag}.png`, fullPage:true });
    const m = await p.evaluate(() => {
      const out = [];
      document.querySelectorAll('main > section, main > header').forEach(el => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        out.push({cls: String(el.className).slice(0,40), h: Math.round(r.height), pt: cs.paddingTop, pb: cs.paddingBottom});
      });
      return { sections: out };
    });
    console.log(name, tag, JSON.stringify(m));
    await p.close();
  }
}
await b.close();
