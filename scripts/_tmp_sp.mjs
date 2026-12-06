import puppeteer from 'puppeteer-core'
import {serve} from '../tests/static-server.mjs'
import fs from 'node:fs'
const [tree,port]=[process.argv[2],+process.argv[3]]
const root={main:'/tmp/orp-main-verify/out',tip:'/home/sandbox/orpita/web-dev/out'}[tree]
const routes=['/en/','/en/about/','/en/games/the-last-lantern/']
const widths=[390,768,899,1280]
const props=['background-color','background-image','border-top-color','border-top-width','border-top-style','box-shadow','color','font-size','line-height','font-weight','min-height','padding-top','padding-left','gap','width','height','display','align-self','margin-top','text-decoration-line','transform','transition-property','transition-duration','border-top-left-radius','opacity']
const server=await serve(root,port)
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']})
const p=await b.newPage(); await p.setRequestInterception(true)
p.on('request',r=>r.url().startsWith('http://localhost:')?r.continue():r.abort())
const out={}
for(const width of widths){
  await p.setViewport({width,height:900})
  for(const route of routes){
    await p.goto(`http://localhost:${port}${route}`,{waitUntil:'domcontentloaded'})
    await p.waitForFunction(()=>!!(document.body&&document.body.dataset.ui),{timeout:15000})
    const rows=await p.evaluate((props)=>{
      const seen={}
      return [...document.querySelectorAll('.btn')].map(e=>{
        const k=(e.getAttribute('href')||'')+'|'+(e.textContent||'').trim().replace(/\s+/g,' ')
        seen[k]=(seen[k]||0)+1
        const c=getComputedStyle(e)
        return [k+'#'+seen[k],[...e.classList].join('.'),Object.fromEntries(props.map(x=>[x,c.getPropertyValue(x)]))]
      })
    },props)
    ;(out[width]??={})[route]=rows
  }
}
fs.writeFileSync(`/tmp/sp-${tree}.json`,JSON.stringify(out))
console.log(tree,'done',Object.values(out).reduce((a,w)=>a+Object.values(w).reduce((x,r)=>x+r.length,0),0))
await b.close(); await new Promise(r=>server.close(r))
