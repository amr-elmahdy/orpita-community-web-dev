import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const p = await b.newPage();
await p.setViewport({width:1280,height:900});
await p.goto('http://localhost:8099/en/components/',{waitUntil:'networkidle0'});
await new Promise(r=>setTimeout(r,2000));
await p.evaluate(()=>window.scrollTo(0,0));
await new Promise(r=>setTimeout(r,400));
await p.screenshot({path:'/downloads/cg2-top.png'});
const names = await p.$$eval('.cg-spec', els => els.map(e => ({name: e.querySelector('.cg-name')?.textContent||'', y: Math.round(e.getBoundingClientRect().top + window.scrollY), h: Math.round(e.getBoundingClientRect().height)})));
console.log(names.map(n=>`${n.name} :: y=${n.y} h=${n.h}`).join('\n'));
for (const [i,n] of names.entries()) {
  if (/Select|Pager|Slider|PauseChip|ModalDialog|TeamCard|Nav bar|Footer and Discord|Page sections|Season panel/.test(n.name)) {
    const el = (await p.$$('.cg-spec'))[i];
    await el.screenshot({path:`/downloads/cg2-spec-${i}.png`}).catch(e=>console.log('shot fail',i,e.message));
    console.log('shot', i, n.name);
  }
}
await b.close();
