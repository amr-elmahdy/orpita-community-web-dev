import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage();
await p.setViewport({ width: 1280, height: 900 });
const probe = async (url) => {
  await p.goto(url, { waitUntil: 'networkidle0' });
  await sleep(1200);
  await p.evaluate(() => document.querySelector('#how')?.scrollIntoView({ block: 'center' }));
  await sleep(1200);
  return p.evaluate(() => {
    const h3 = document.querySelector('.work-panel:not([hidden]) h3');
    const r = h3.getBoundingClientRect();
    const stack = document.elementsFromPoint(r.x + 20, r.y + 10).slice(0, 6).map((e) => e.tagName + '.' + (e.className.baseVal ?? e.className));
    const cs = getComputedStyle(h3);
    const panel = h3.closest('.work-panel');
    const ps = getComputedStyle(panel);
    const wf = h3.closest('.workflow');
    return {
      h3: { y: Math.round(r.y), color: cs.color, opacity: cs.opacity, vis: cs.visibility, z: cs.zIndex, pos: cs.position, clip: cs.clipPath, filter: cs.filter },
      panel: { pos: ps.position, z: ps.zIndex, op: ps.opacity, ov: ps.overflow, clip: ps.clipPath, bg: ps.backgroundColor, mix: ps.mixBlendMode },
      wf: { iso: getComputedStyle(wf).isolation, z: getComputedStyle(wf).zIndex, pos: getComputedStyle(wf).position },
      stack,
    };
  });
};
const home = await probe('http://localhost:8099/en/');
const join = await probe('http://localhost:8099/en/join/');
console.log(JSON.stringify({ home, join }, null, 1));
await b.close();
