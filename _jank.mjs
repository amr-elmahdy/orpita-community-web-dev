import puppeteer from 'puppeteer-core';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--enable-gpu-rasterization'] });
const p = await b.newPage();
await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
await p.goto('http://localhost:8099/en/', { waitUntil: 'networkidle0' });
await sleep(2500);
const res = await p.evaluate(async () => {
  const games = document.querySelector('#games');
  const gamesTop = games.getBoundingClientRect().top + scrollY;
  const frames = [];
  let last = performance.now();
  let stop = false;
  const tick = (t) => { frames.push([Math.round(t - last), Math.round(scrollY)]); last = t; if (!stop) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  const end = document.body.scrollHeight - innerHeight;
  for (let y = 0; y <= end; y += 120) {
    scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 60));
    if (y > gamesTop + 1600) break;
  }
  stop = true;
  await new Promise((r) => setTimeout(r, 300));
  const slow = frames.filter((f) => f[0] > 60).slice(0, 20);
  return { gamesTop: Math.round(gamesTop), total: frames.length, slow, avg: Math.round(frames.reduce((a, f) => a + f[0], 0) / frames.length) };
});
console.log(JSON.stringify(res, null, 1));
await b.close();
