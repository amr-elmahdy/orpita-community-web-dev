import puppeteer from 'puppeteer-core';
import { serve } from './tests/static-server.mjs';
import fs from 'node:fs';

const tag = process.argv[2] || 'x';
const mode = process.argv[3] || 'remote';
fs.mkdirSync('/tmp/cap', { recursive: true });

let server = null;
let base;
if (mode === 'local') {
  server = await serve('out', 4491);
  base = 'http://localhost:4491/en/';
} else {
  base = 'https://orpita-community-preview.web.app/en/';
}

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

const state = () => {
  const read = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const s = getComputedStyle(el);
    return {
      bg: s.backgroundColor,
      bgImage: s.backgroundImage === 'none' ? 'none' : 'gradient',
      border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`,
      shadow: s.boxShadow.slice(0, 90),
      outline: `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}`,
      offset: s.outlineOffset,
      translate: s.translate,
      transition: s.transitionProperty + ' / ' + s.transitionDuration,
    };
  };
  return {
    primary: read('.h9-acts .btn'),
    secondary: read('.h9-acts .btn.s'),
    tertiary: read('.btn.t'),
    seeAll: read('.journey-all .btn'),
    badge: read('.role .role-icon'),
  };
};

for (const [w, h] of [[1360, 900], [390, 844]]) {
  const page = await browser.newPage();
  await page.setViewport({ width: w, height: h });
  await page.goto(base, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 2400));

  await page.evaluate(() => {
    document.querySelector('.h9-acts .btn').id = 'cap-primary';
    const s = document.querySelector('.h9-acts .btn.s');
    if (s) s.id = 'cap-secondary';
    const t = document.querySelector('.btn.t');
    if (t) t.id = 'cap-tertiary';
    const role = document.querySelector('.role');
    if (role) {
      role.id = 'cap-role';
      role.querySelector('.role-icon').id = 'cap-badge';
    }
  });

  const dump = await page.evaluate(state);
  fs.writeFileSync(`/tmp/cap/${tag}-${w}.json`, JSON.stringify(dump, null, 1));

  // hero
  const heroBox = await page.evaluate(() => {
    const el = document.querySelector('.hero9');
    const r = el.getBoundingClientRect();
    return { x: 0, y: 0, width: 1360, height: Math.min(760, r.height) };
  });
  await page.screenshot({ path: `/tmp/cap/${tag}-${w}-hero.png`, clip: { x: 0, y: 0, width: w, height: Math.min(w === 1360 ? 780 : 700, heroBox.height + 20) } });

  // acts row, primary hover
  const client = await page.createCDPSession();
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  const { root } = await client.send('DOM.getDocument', { depth: -1 });
  const actsBox = await page.evaluate(() => {
    const r = document.querySelector('.h9-acts').getBoundingClientRect();
    return { x: Math.max(0, r.x - 24), y: Math.max(0, r.y - 20), width: Math.min(window.innerWidth, r.width + 48), height: r.height + 40 };
  });
  for (const [sel, name] of [['#cap-primary', 'primary'], ['#cap-secondary', 'secondary']]) {
    const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector: sel });
    if (!nodeId) continue;
    await client.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['hover'] });
    await new Promise((r) => setTimeout(r, 450));
    await page.screenshot({ path: `/tmp/cap/${tag}-${w}-acts-${name}.png`, clip: actsBox });
    await client.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
  }

  // role badge hover
  await page.evaluate(() => document.querySelector('#cap-role')?.scrollIntoView({ block: 'center' }));
  await new Promise((r) => setTimeout(r, 500));
  const roleNode = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#cap-role' });
  if (roleNode.nodeId) {
    await client.send('CSS.forcePseudoState', { nodeId: roleNode.nodeId, forcedPseudoClasses: ['hover'] });
    await new Promise((r) => setTimeout(r, 500));
    const badgeBox = await page.evaluate(() => {
      const r = document.querySelector('#cap-badge').getBoundingClientRect();
      return { x: Math.max(0, r.x - 28), y: Math.max(0, r.y - 24), width: r.width + 56, height: r.height + 48 };
    });
    await page.screenshot({ path: `/tmp/cap/${tag}-${w}-badge.png`, clip: badgeBox });
    await client.send('CSS.forcePseudoState', { nodeId: roleNode.nodeId, forcedPseudoClasses: [] });
  }
  await client.detach();
  await page.close();
}

await browser.close();
if (server) await server.close();
console.log('captured', tag);
