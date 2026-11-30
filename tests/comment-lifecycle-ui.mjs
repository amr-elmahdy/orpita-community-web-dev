import {createRequire} from 'node:module';
const require=createRequire('/tmp/o/ocd/package.json');
const puppeteer=require('puppeteer-core');
import assert from 'node:assert/strict';
import fs from 'node:fs';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')console.log('BROWSER_ERROR',m.text())});
await p.setViewport({width:1360,height:900});fs.mkdirSync('/tmp/o/lifecycle-shots',{recursive:true});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
 for(let i=0;i<30;i++){try{await p.goto('http://localhost:4320/en/news/fcai-gd-club-jam-3/',{waitUntil:'networkidle2'});break}catch{await wait(1000)}}
 await p.click('.ar-comments .gp-ratecta button');
 await p.type('.gp-comment-form input','Local Visitor');await p.type('.gp-comment-form textarea','Original local comment');await p.click('.gp-comment-form button[type=submit]');
 await p.waitForFunction(()=>document.querySelector('.gp-comment-text')?.textContent==='Original local comment',{timeout:30000});
 await p.click('.gp-dialog .gp-close');
 await p.waitForFunction(()=>document.querySelector('.gp-comments-track li:first-child')?.textContent.includes('Your comment'),{timeout:15000});
 await p.screenshot({path:'/tmp/o/lifecycle-shots/own-first.png'});
 await p.click('.gp-comment-votes button[aria-label=Like]');await p.waitForFunction(()=>document.querySelector('.gp-comment-votes button[aria-label=Like]')?.getAttribute('aria-pressed')==='true');
 await p.click('.gp-comment-votes button[aria-label=Dislike]');await p.waitForFunction(()=>document.querySelector('.gp-comment-votes button[aria-label=Dislike]')?.getAttribute('aria-pressed')==='true');
 await p.click('.gp-comment-votes button[aria-label=Dislike]');await p.waitForFunction(()=>document.querySelector('.gp-comment-votes button[aria-label=Dislike]')?.getAttribute('aria-pressed')==='false');
 await wait(1200);await p.click('.gp-comment-manage button');await p.waitForSelector('.gp-comment-form textarea');await p.$eval('.gp-comment-form',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/o/lifecycle-shots/edit-form.png'});await p.$eval('.gp-comment-form textarea',e=>e.focus());await p.keyboard.down('Control');await p.keyboard.press('KeyA');await p.keyboard.up('Control');await p.keyboard.type('Edited local comment');await p.click('.gp-comment-form button[type=submit]');
 await p.waitForFunction(()=>document.querySelector('.gp-comment-text')?.textContent==='Edited local comment');
 await p.setViewport({width:390,height:900});await p.$eval('.gp-comments',e=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY-110));await wait(300);await p.screenshot({path:'/tmp/o/lifecycle-shots/edited-mobile.png'});
 await p.click('.gp-comment-votes button[aria-label=Like]');await p.waitForFunction(()=>document.querySelector('.gp-comment-votes button[aria-label=Like]')?.getAttribute('aria-pressed')==='true');await wait(800);
 await p.click('.gp-comment-manage button:nth-child(2)');await p.screenshot({path:'/tmp/o/lifecycle-shots/delete-confirm.png'});await p.click('.gp-comment-manage button');
 await p.waitForFunction(()=>!document.querySelector('.gp-comment-text'));
 await p.reload({waitUntil:'networkidle2'});await p.click('.ar-comments .gp-ratecta button');
 assert.ok(!(await p.$eval('.gp-dialog-body',e=>e.textContent)).includes('already submitted'),'form must be available after delete');
 await p.type('.gp-comment-form textarea','Second local comment');await p.click('.gp-comment-form button[type=submit]');
 await p.waitForFunction(()=>document.querySelector('.gp-comment-text')?.textContent==='Second local comment',{timeout:30000});
 await p.click('.gp-dialog .gp-close');
 await p.reload({waitUntil:'networkidle2'});await p.waitForFunction(()=>document.querySelector('.gp-comments-track li:first-child')?.textContent.includes('Second local comment'),{timeout:15000});
 assert.equal(await p.$$eval('.gp-comment-text',e=>e.length),1,'exactly one visible comment');
 assert.equal(await p.$eval('.gp-comment-votes button[aria-label=Like] span',e=>e.textContent.trim()),'0','new comment starts at 0 likes');assert.equal(await p.$eval('.gp-comment-votes button[aria-label=Like]',e=>e.getAttribute('aria-pressed')),'false');
 await p.click('.ar-comments .gp-ratecta button').catch(()=>{});
 assert.equal(errors.length,0,errors.join('\n'));
 console.log('PASS actual client article post, own first, like/switch/undo, edit, soft-delete, delete, then post a new comment on the same page (one visible), no page errors');
}finally{await b.close()}
