import puppeteer from 'puppeteer-core';
import {serve} from './static-server.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/*
 * Which reCAPTCHA paragraph the build carries. Next inlines NEXT_PUBLIC_APPCHECK_SITE_KEY at build
 * time, taking the environment first and .env.production second, so this reads the same two sources
 * instead of hardcoding one branch of the page: the suite tests whichever build it is pointed at.
 */
const envFile = fs.existsSync('.env.production') ? fs.readFileSync('.env.production', 'utf8') : '';
const fromFile = (envFile.match(/^NEXT_PUBLIC_APPCHECK_SITE_KEY=(.*)$/m) ?? [])[1] ?? '';
const appCheckKey = (process.env.NEXT_PUBLIC_APPCHECK_SITE_KEY ?? fromFile).trim().replace(/^["']|["']$/g, '');
const RECAPTCHA_ACTIVE = 'We use Google reCAPTCHA to help protect ratings and comments from bots.';
const RECAPTCHA_PREPARED = 'not active in this preview';

const server=await serve('out',4310),browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
fs.mkdirSync('/tmp/o/privacy-shots',{recursive:true});
try{
 for(const w of [390,1360]){
  const p=await browser.newPage();await p.setViewport({width:w,height:900,deviceScaleFactor:1});
  await p.setRequestInterception(true);p.on('request',r=>{const u=r.url();if(/firestore.googleapis.com|identitytoolkit.googleapis.com/.test(u))r.abort();else r.continue();});
  await p.goto('http://localhost:4310/en/privacy/',{waitUntil:'networkidle2'});await new Promise(r=>setTimeout(r,700));
  assert.ok(await p.$('h1'));
  const main=await p.$eval('main',e=>e.textContent);
  if(appCheckKey){
   assert.ok(main.includes(RECAPTCHA_ACTIVE),'App Check key is set, so the privacy page must say reCAPTCHA is active');
   assert.ok(!main.includes(RECAPTCHA_PREPARED),'App Check key is set, so the prepared notice must not appear');
  }else{
   assert.ok(main.includes(RECAPTCHA_PREPARED),'no App Check key, so the privacy page must say reCAPTCHA is not active in this preview');
   assert.ok(!main.includes(RECAPTCHA_ACTIVE),'no App Check key, so the privacy page must not say reCAPTCHA is active');
  }
  assert.ok(await p.$('footer a[href="/en/privacy/"], .orp-foot a[href="/en/privacy/"]'));
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.screenshot({path:`/tmp/o/privacy-shots/privacy-${w}.png`,fullPage:true});
  await p.goto('http://localhost:4310/en/news/fcai-gd-club-jam-3/',{waitUntil:'networkidle2'});
  await p.evaluate(()=>localStorage.setItem('orpita:comment-name','Test Visitor'));
  await p.reload({waitUntil:'networkidle2'});await p.click('.ar-comments .gp-ratecta button');
  assert.equal(await p.$eval('.gp-comment-form input',e=>e.value),'Test Visitor');
  /* Type through the native value setter so React sees the change, the way a keystroke does. Setting
     .value directly leaves React's tracker thinking nothing changed, so any re-render (the comments
     carousel finishing its own load is one) puts the old value back and the assertion reads the
     wrong thing. */
  await p.$eval('.gp-comment-form input',e=>{const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(e,'Edited');e.dispatchEvent(new Event('input',{bubbles:true}));});
  assert.equal(await p.$eval('.gp-comment-form input',e=>e.value),'Edited');
  assert.equal(await p.$('.gp-interaction-privacy'),null);
  await p.screenshot({path:`/tmp/o/privacy-shots/name-${w}.png`});
  console.log(`PASS privacy, footer, layout, ${appCheckKey?'reCAPTCHA active':'reCAPTCHA not active in preview'} notice, prefilled editable name, no form note`,w);await p.close();
 }
}finally{await browser.close();server.close();}
