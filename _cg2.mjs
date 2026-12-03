import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
const out = '/downloads';
async function shot(w,h,name,fn){
  const p = await b.newPage();
  await p.setViewport({width:w,height:h,deviceScaleFactor:1});
  const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('http://localhost:8099/en/components/',{waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,1800));
  if(fn) await fn(p);
  await new Promise(r=>setTimeout(r,900));
  await p.screenshot({path:`${out}/${name}`,fullPage:!fn});
  console.log(name,'errors:',errs.length?errs.slice(0,3):'none');
  await p.close();
}
await shot(1280,900,'cg2-1280.png');
await shot(390,844,'cg2-390.png');
await shot(1280,900,'cg2-nav-open.png', async p=>{
  const links = await p.$$('nav a, nav button');
  for (const l of links){ const t = await p.evaluate(e=>e.textContent.trim(), l); if(/^games/i.test(t)){ await l.click(); break; } }
});
await shot(390,844,'cg2-sheet.png', async p=>{
  const btns = await p.$$('nav button');
  for (const bt of btns){ const t = await p.evaluate(e=>(e.getAttribute('aria-label')||e.textContent||'').trim(), bt); if(/menu/i.test(t)){ await bt.click(); break; } }
});
await b.close();
