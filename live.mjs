import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage','--hide-scrollbars']});
for (const [name,url] of [['live-en-home','https://orpita-community-preview.web.app/en/'],['live-en-components','https://orpita-community-preview.web.app/en/components/']]) {
  const p = await b.newPage();
  await p.setViewport({width:1280,height:900});
  await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  const resp = await p.goto(url,{waitUntil:'networkidle0',timeout:60000});
  const info = await p.evaluate(async () => {
    const links=[...document.querySelectorAll('link[rel=stylesheet]')].map(l=>l.href);
    let css='';
    for (const h of links) { try { css += await (await fetch(h)).text(); } catch(e){} }
    return {status:document.title, links, cssLen:css.length,
      idHacks:(css.match(/:is\(#zz/g)||[]).length,
      palTokens:(css.match(/--c-pal|\$c-pal/g)||[]).length,
      hexCount:(css.match(/#[0-9a-fA-F]{3,8}\b/g)||[]).length,
      v4hi:(css.match(/--v4-hi:[^;]*/)||[''])[0],
      bodyAttr:document.body.getAttribute('data-ui')};
  });
  await p.screenshot({path:`/downloads/${name}.png`, clip:{x:0,y:0,width:1280,height:1600}, captureBeyondViewport:true});
  console.log(name, resp.status(), JSON.stringify(info).slice(0,400));
  await p.close();
}
await b.close();
