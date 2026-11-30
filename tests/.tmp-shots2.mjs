import puppeteer from 'puppeteer-core';
import { serve } from './static-server.mjs';
import fs from 'node:fs';
const OUT = process.argv[2] || '/tmp/shots-before';
const PORT = 4311;
fs.mkdirSync(OUT, { recursive: true });
const server = await serve('out', PORT);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const newPage = async () => { const p = await browser.newPage(); await p.setViewport({ width: 1360, height: 900 }); return p; };
const full = async (name, url) => {
  const page = await newPage();
  try {
    await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'networkidle0' });
    await sleep(1500);
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
    console.log('shot', name);
  } catch (e) { console.log('FAILED', name, String(e).slice(0, 80)); }
  await page.close().catch(() => {});
};
await full('seasons', '/en/seasons/');
await full('about', '/en/about/');
const page = await newPage();
await page.goto(`http://localhost:${PORT}/en/games/catastrophe/`, { waitUntil: 'networkidle0' });
await sleep(1200);
await page.click('.gp-summary .btn'); await sleep(900);
await page.screenshot({ path: `${OUT}/game-info-dialog.png` });
console.log('shot game-info-dialog');
await browser.close();
await server.close();
console.log('done');
