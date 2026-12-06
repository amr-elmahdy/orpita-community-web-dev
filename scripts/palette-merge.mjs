// Palette merge: which colour tokens are indistinguishable, and the guard that refuses a bad set.
//
// Rule that this script exists to enforce, learned the hard way on 2026-12-06: the distance
// between two colours includes alpha for every pair. Comparing only the colour channels merges a
// 5% wash into an opaque tint of the same hue, which is a visible change dressed as a duplicate.
// Every pair is composited over the page background first, then compared in OKLab.
//
//   node scripts/palette-merge.mjs            report the merge set for styles/base/_colors.scss
//   node scripts/palette-merge.mjs --write F   write the old -> new map to F
//
// It refuses to write a map when any pair composites beyond MAX_DE, and it prints the largest dE,
// the mean dE and the number of references the map would rewrite, because a set that rewrites far
// more references than it has merges is the smell that hid the bad pairs.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const COLORS = join(ROOT, 'styles/base/_colors.scss');
const MAX_DE = 1.0;
const BG = [11 / 255, 7 / 255, 37 / 255];

const parse = (hex) => {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('') + 'ff';
  else if (h.length === 6) h += 'ff';
  return [0, 2, 4, 6].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
};
const over = (c) => [0, 1, 2].map((i) => c[i] * c[3] + BG[i] * (1 - c[3]));
const oklab = (rgb) => {
  const f = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [r, g, b] = rgb.map(f);
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;
  const [l1, m1, s1] = [l, m, s].map((x) => Math.sign(x) * Math.abs(x) ** (1 / 3));
  return [
    (0.2104542553 * l1 + 0.793617785 * m1 - 0.0040720468 * s1) * 100,
    (1.9779984951 * l1 - 2.428592205 * m1 + 0.4505937099 * s1) * 100,
    (0.0259040371 * l1 + 0.7827717662 * m1 - 0.808675766 * s1) * 100,
  ];
};
const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

const tokens = new Map();
for (const m of readFileSync(COLORS, 'utf8').matchAll(/^\$c-([a-z0-9-]+):\s*(#[0-9a-fA-F]+);/gm)) {
  tokens.set(m[1], m[2]);
}
const refs = new Map();
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(scss|tsx|ts)$/.test(name)) {
      for (const m of readFileSync(p, 'utf8').matchAll(/\$c-([a-z0-9-]+)/g)) {
        refs.set(m[1], (refs.get(m[1]) || 0) + 1);
      }
    }
  }
};
walk(join(ROOT, 'styles'));
walk(join(ROOT, 'components'));
for (const name of tokens.keys()) refs.set(name, (refs.get(name) || 0) - 1);

const names = [...tokens.keys()];
const lab = new Map(names.map((n) => [n, oklab(over(parse(tokens.get(n))))]));
const alpha = new Map(names.map((n) => [n, parse(tokens.get(n))[3]]));
const pair = new Map();
for (let i = 0; i < names.length; i += 1) {
  for (let j = i + 1; j < names.length; j += 1) {
    const [a, b] = [names[i], names[j]];
    if (tokens.get(a) === tokens.get(b)) continue;
    if (Math.abs(alpha.get(a) - alpha.get(b)) > 0.05) continue;
    pair.set(a + '|' + b, dist(lab.get(a), lab.get(b)));
  }
}

// Complete linkage: merge the closest pair whose whole merged group stays inside MAX_DE, so a
// chain of near-misses cannot drag two different colours into one name.
let clusters = names.map((n) => [n]);
for (;;) {
  let best = null;
  for (let i = 0; i < clusters.length; i += 1) {
    for (let j = i + 1; j < clusters.length; j += 1) {
      let worst = 0;
      let ok = true;
      for (const a of clusters[i]) {
        for (const b of clusters[j]) {
          const d = pair.get(a + '|' + b) ?? pair.get(b + '|' + a);
          if (d === undefined) { ok = false; break; }
          if (d > worst) worst = d;
        }
        if (!ok) break;
      }
      if (ok && worst <= MAX_DE && (!best || worst < best[0])) best = [worst, i, j];
    }
  }
  if (!best) break;
  const [, i, j] = best;
  clusters[i] = clusters[i].concat(clusters[j]);
  clusters.splice(j, 1);
}

const map = new Map();
for (const cluster of clusters) {
  const keep = cluster.reduce((best, n) => ((refs.get(n) || 0) > (refs.get(best) || 0) ? n : best));
  for (const n of cluster) if (n !== keep) map.set(n, keep);
}
const rows = [...map].map(([old, now]) => [dist(lab.get(old), lab.get(now)), old, now]);
rows.sort((a, b) => b[0] - a[0]);
const rewritten = rows.reduce((sum, [, old]) => sum + Math.max(0, refs.get(old) || 0), 0);
const mean = rows.reduce((sum, [d]) => sum + d, 0) / (rows.length || 1);

console.log(`${tokens.size} tokens, ${map.size} merges, ${tokens.size - map.size} left`);
console.log(`largest dE ${rows[0] ? rows[0][0].toFixed(3) : '0'} | mean dE ${mean.toFixed(3)} | references rewritten ${rewritten}`);
for (const [d, old, now] of rows) console.log(`  dE ${d.toFixed(2)}  ${old} -> ${now}  refs ${refs.get(old) || 0}`);

if (rows[0] && rows[0][0] > MAX_DE) {
  console.error(`REFUSED: ${rows[0][1]} -> ${rows[0][2]} composites at dE ${rows[0][0].toFixed(2)}, above ${MAX_DE}`);
  process.exit(1);
}
if (map.size >= 5 && rewritten > map.size * 2) {
  console.error(`REFUSED: ${map.size} merges would rewrite ${rewritten} references, more than twice the merge count`);
  process.exit(1);
}
const out = process.argv.indexOf('--write');
if (out > -1) {
  writeFileSync(process.argv[out + 1], JSON.stringify(Object.fromEntries(map), null, 1) + '\n');
  console.log(`map written to ${relative(process.cwd(), process.argv[out + 1])}`);
}
