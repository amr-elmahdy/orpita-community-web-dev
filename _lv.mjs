import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome', args:['--no-sandbox']});
async function go(w,h,name){
  const p = await b.newPage(); await p.setCacheEnabled(false); await p.setViewport({width:w,height:h});
  const errs=[]; p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('https://orpita-community-preview.web.app/en/components/',{waitUntil:'networkidle0',timeout:90000});
  await p.evaluate(async()=>{ for(let y=0;y<document.body.scrollHeight;y+=800){ window.scrollTo(0,y); await new Promise(r=>setTimeout(r,70)); } window.scrollTo(0,0); });
  await new Promise(r=>setTimeout(r,2000));
  const n = await p.$$eval('.cg-spec', e=>e.length);
  const names = await p.$$eval('.cg-name', e=>e.map(x=>x.textContent));
  await p.screenshot({path:`/downloads/${name}`,fullPage:true});
  console.log(name,'specs',n,'errs',errs.slice(0,2).join('|')||'none');
  return names;
}
const names = await go(1280,900,'live-final-1280.png');
await go(390,844,'live-final-390.png');
console.log(JSON.stringify(names));
await b.close();
