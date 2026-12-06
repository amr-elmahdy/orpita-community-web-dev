#!/usr/bin/env node
// Measures the shape of styles/ so every refactor phase can be compared to the baseline.
// Usage: node scripts/css-audit.mjs [--json] [--check]
//   --json   print the raw metrics object
//   --check  exit 1 when a metric is worse than styles/css-budget.json
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const STYLES = join(ROOT, 'styles');

function walk(dir) {
    const out = [];
    for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) out.push(...walk(path));
        else if (entry.endsWith('.scss')) out.push(path);
    }
    return out;
}

const layerOf = (path) => {
    const rel = relative(STYLES, path);
    if (rel === 'globals.scss') return 'entry';
    return rel.split('/')[0];
};

// Keyframe steps (from, to, 50%) are not selectors, so drop those blocks before counting.
function withoutKeyframes(text) {
    const lines = [];
    let depth = 0;
    let inside = false;
    for (const line of text.split('\n')) {
        if (line.includes('@keyframes')) { inside = true; depth = 0; continue; }
        if (inside) {
            depth += (line.match(/{/g) || []).length - (line.match(/}/g) || []).length;
            if (depth <= 0 && line.includes('}')) inside = false;
            continue;
        }
        lines.push(line);
    }
    return lines.join('\n');
}

// Token values, so a measurement counts the value a declaration resolves to, not the
// variable name: replacing 14px with $fs-base is not a new font size.
const tokenValues = new Map();
for (const match of readFileSync(join(STYLES, 'base', '_tokens.scss'), 'utf8').matchAll(/^\$([a-z0-9-]+):\s*([^;]+);/gim)) {
    const value = match[2].trim();
    if (/^-?\d+(\.\d+)?(px)?$/.test(value)) tokenValues.set(match[1], value);
}
const resolveTokens = (text) => text.replace(/\$([a-z0-9-]+)\b/g, (whole, name) => tokenValues.get(name) ?? whole);
// A value's !important flag is not a different size, radius or layer.
const valueOf = (raw) => raw.replace(/\s*!important\s*$/, '').replace(/\s+/g, '');

const files = walk(STYLES).sort();
const metrics = {
    files: files.length,
    lines: 0,
    important: 0,
    rules: 0,
    hex: 0,
    hexDistinct: 0,
    rgba: 0,
    vars: 0,
    fontSizeDistinct: 0,
    fontSizePx: 0,
    radiusDistinct: 0,
    zIndexDistinct: 0,
    breakpointsDistinct: 0,
    rawMedia: 0,
    mixinMedia: 0,
    idHacks: 0,
    hasSelectors: 0,
    duplicateSelectors: 0,
    globalClasses: 0,
};
const layers = {};
const hexes = new Set();
const fontSizes = new Set();
const radii = new Set();
const zIndexes = new Set();
const breakpoints = new Set();
const selectorFiles = new Map();
const classNames = new Set();

for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const resolved = resolveTokens(text);
    const layer = layerOf(file);
    layers[layer] ??= { files: 0, lines: 0, important: 0, rules: 0 };
    const lines = text.split('\n').length;
    const important = (text.match(/!important/g) || []).length;
    /* An interpolation is #{$token}: it carries braces but it is a value, not a rule. */
    const rules = (text.replace(/#\{[^}]*\}/g, '').match(/{/g) || []).length;

    metrics.lines += lines;
    metrics.important += important;
    metrics.rules += rules;
    layers[layer].files += 1;
    layers[layer].lines += lines;
    layers[layer].important += important;
    layers[layer].rules += rules;

    for (const match of text.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) { metrics.hex += 1; hexes.add(match[1].toLowerCase()); }
    metrics.rgba += (text.match(/rgba?\(/g) || []).length;
    metrics.vars += (text.match(/var\(--/g) || []).length;
    for (const match of resolved.matchAll(/font-size:\s*([^;]+);/g)) {
        const value = valueOf(match[1]);
        fontSizes.add(value);
        if (/^\d+(\.\d+)?px/.test(value)) metrics.fontSizePx += 1;
    }
    for (const match of resolved.matchAll(/border-radius:\s*([^;]+);/g)) radii.add(valueOf(match[1]));
    for (const match of resolved.matchAll(/z-index:\s*([^;]+);/g)) zIndexes.add(valueOf(match[1]));
    for (const match of text.matchAll(/@media[^{]*?(\d+)px/g)) breakpoints.add(match[1]);
    metrics.rawMedia += (text.match(/@media/g) || []).length;
    // Count media-mixin includes in both forms: namespaced (`@include tokens.desktop-up`)
    // and wildcard-imported (`@include desktop-up`), which is what most partials use.
    metrics.mixinMedia += (
      text.match(
        /@include\s+(?:tokens\.)?(?:below-desktop|desktop-up|below-tablet|tablet-up|small-screen|reduced-motion|motion-ok|hover-motion|hover-pointer|hover)\b/g
      ) || []
    ).length;
    metrics.idHacks += (text.match(/:is\(#zz/g) || []).length;
    metrics.hasSelectors += (text.match(/body:has\(/g) || []).length;

    for (const match of text.matchAll(/\.([a-zA-Z_][\w-]*)/g)) classNames.add(match[1]);

    for (const match of withoutKeyframes(text).matchAll(/^([^\n{}@/][^\n{}]*?)\{/gm)) {
        for (const part of match[1].split(',')) {
            const selector = part.replace(/\s+/g, ' ').trim();
            if (!selector || selector.length > 80 || selector.startsWith('$') || selector.startsWith('%')) continue;
            if (!selectorFiles.has(selector)) selectorFiles.set(selector, new Set());
            selectorFiles.get(selector).add(file);
        }
    }
}

metrics.hexDistinct = hexes.size;
metrics.fontSizeDistinct = fontSizes.size;
metrics.radiusDistinct = radii.size;
metrics.zIndexDistinct = zIndexes.size;
metrics.breakpointsDistinct = breakpoints.size;
metrics.globalClasses = classNames.size;
const duplicated = [...selectorFiles.entries()].filter(([, set]) => set.size > 1).sort((a, b) => b[1].size - a[1].size);
metrics.duplicateSelectors = duplicated.length;

const args = new Set(process.argv.slice(2));
if (args.has('--json')) {
    console.log(JSON.stringify({ metrics, layers, duplicated: duplicated.slice(0, 10).map(([selector, set]) => ({ selector, files: [...set].map((f) => relative(ROOT, f)) })) }, null, 2));
    process.exit(0);
}

const label = (key) => key.replace(/([A-Z])/g, ' $1').toLowerCase();
console.log('CSS shape of styles/\n');
for (const key of Object.keys(metrics)) console.log(`${label(key).padEnd(24)} ${metrics[key]}`);
console.log('\nby layer');
for (const [layer, data] of Object.entries(layers)) console.log(`${layer.padEnd(12)} ${String(data.files).padStart(3)} files ${String(data.lines).padStart(6)} lines ${String(data.important).padStart(4)} !important`);
if (duplicated.length) {
    console.log('\nselectors defined in more than one file');
    for (const [selector, set] of duplicated.slice(0, 10)) console.log(`${String(set.size).padStart(2)}  ${selector}`);
}

if (args.has('--check')) {
    const budget = JSON.parse(readFileSync(join(STYLES, 'css-budget.json'), 'utf8'));
    const worse = Object.entries(budget).filter(([key, limit]) => metrics[key] > limit);
    if (worse.length) {
        console.error('\nover budget:');
        for (const [key, limit] of worse) console.error(`  ${key}: ${metrics[key]} (budget ${limit})`);
        process.exit(1);
    }
    console.log('\nwithin budget');
}
