// Temporary before/after screenshot capture for the code audit. Deleted after use.
import puppeteer from 'puppeteer-core';
import { serve } from './static-server.mjs';
import fs from 'node:fs';
const OUT = process.argv[2] || '/tmp/shots-before';
const PORT = 4310;
fs.mkdirSync(OUT, { recursive: true });
const server = await serve('out', PORT);
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const page = await browser.newPage();
await page.setViewport({ width: 1360, height: 900 });
const full = async (name, url) => {
  await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'networkidle0' });
  await sleep(1500);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await sleep(1500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(800);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  console.log('shot', name);
};
await full('home', '/en/');
await full('games', '/en/games/');
await full('game-catastrophe', '/en/games/catastrophe/');
await full('news', '/en/news/');
await full('article-gmtk', '/en/news/gmtk-game-jam-2026/');
await full('about', '/en/about/');
await full('seasons', '/en/seasons/');
// info dialog (dialog wrapper + close X, game page)
await page.goto(`http://localhost:${PORT}/en/games/catastrophe/`, { waitUntil: 'networkidle0' });
await sleep(1200);
await page.click('.gp-summary .btn'); await sleep(900);
await page.screenshot({ path: `${OUT}/game-info-dialog.png` });
console.log('shot game-info-dialog');
await browser.close();
await server.close();
console.log('done');
