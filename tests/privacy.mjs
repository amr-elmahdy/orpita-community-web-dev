import puppeteer from 'puppeteer-core';
import {serve} from './static-server.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const server=await serve('out',4310),browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
fs.mkdirSync('/tmp/o/privacy-shots',{recursive:true});
try{
 for(const w of [390,1360]){
  const p=await browser.newPage();await p.setViewport({width:w,height:900,deviceScaleFactor:1});
  await p.setRequestInterception(true);p.on('request',r=>{const u=r.url();if(/firestore.googleapis.com|identitytoolkit.googleapis.com/.test(u))r.abort();else r.continue();});
  await p.goto('http://localhost:4310/en/privacy/',{waitUntil:'networkidle2'});await new Promise(r=>setTimeout(r,700));
  assert.ok(await p.$('h1'));assert.ok((await p.$eval('main',e=>e.textContent)).includes('not active in this preview'));
  assert.ok(await p.$('footer a[href="/en/privacy/"], .orp-foot a[href="/en/privacy/"]'));
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.screenshot({path:`/tmp/o/privacy-shots/privacy-${w}.png`,fullPage:true});
  await p.goto('http://localhost:4310/en/news/fcai-gd-club-jam-3/',{waitUntil:'networkidle2'});
  await p.evaluate(()=>localStorage.setItem('orpita:comment-name','Test Visitor'));
  await p.reload({waitUntil:'networkidle2'});await p.click('.ar-comments .gp-ratecta button');
  assert.equal(await p.$eval('.gp-comment-form input',e=>e.value),'Test Visitor');
  await p.$eval('.gp-comment-form input',e=>{e.value='Edited';e.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await p.$eval('.gp-comment-form input',e=>e.value),'Edited');
  assert.equal(await p.$('.gp-interaction-privacy'),null);
  await p.screenshot({path:`/tmp/o/privacy-shots/name-${w}.png`});
  console.log('PASS privacy, footer, layout, prefilled editable name, no form note',w);await p.close();
 }
}finally{await browser.close();server.close();}
