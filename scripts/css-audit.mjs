#!/usr/bin/env node
// Measures the shape of styles/ so every refactor phase can be compared to the baseline.
// Usage: node scripts/css-audit.mjs [--json] [--check]
//   --json   print the raw metrics object
//   --check  exit 1 when a metric is worse than styles/css-budget.json
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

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

// Selectors, with the media context they are written in. The old regex matched any
// line that ended in a brace, which counted @include lines, keyframe steps and the
// tail of a multi-line selector list as selectors. This walks the braces instead and
// joins nesting the way Sass does, so a duplicate means the same selector written in
// the same media context in two files, which is the case import order can decide.
const MEDIA_INCLUDE = /@include\s+(?:tokens\.)?(?:below-desktop|desktop-up|below-tablet|tablet-up|small-screen|reduced-motion|motion-ok|hover-motion|hover-pointer|hover)\b/;
// Commas inside :is(), :not() and friends do not separate selectors.
function splitTopLevel(text) {
    const parts = [];
    let depth = 0;
    let current = '';
    for (const ch of text) {
        if (ch === '(' || ch === '[') depth += 1;
        if (ch === ')' || ch === ']') depth -= 1;
        if (ch === ',' && depth === 0) { parts.push(current); current = ''; continue; }
        current += ch;
    }
    parts.push(current);
    return parts;
}
function selectorContexts(text) {
    const src = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\n)\s*\/\/[^\n]*/g, '$1');
    const out = [];
    const stack = [];
    let prelude = '';
    let i = 0;
    const parentSelectors = () => {
        for (let k = stack.length - 1; k >= 0; k -= 1) if (stack[k].type === 'rule') return stack[k].selectors;
        return null;
    };
    const context = () => stack.filter((n) => n.type === 'media').map((n) => n.prelude).join(' && ');
    const inKeyframes = () => stack.some((n) => n.type === 'keyframes');
    while (i < src.length) {
        const ch = src[i];
        if (ch === '{') {
            const preludeText = prelude.trim().replace(/\s+/g, ' ');
            prelude = '';
            if (preludeText.startsWith('@')) {
                const type = /@(?:-\w+-)?keyframes/.test(preludeText) ? 'keyframes'
                    : (/@media|@container/.test(preludeText) || MEDIA_INCLUDE.test(preludeText)) ? 'media'
                    : 'at';
                stack.push({ type, prelude: preludeText, selectors: null });
            } else if (preludeText) {
                const parent = parentSelectors();
                const selectors = [];
                for (const part of splitTopLevel(preludeText)) {
                    const own = part.trim();
                    if (!own) continue;
                    if (!parent) selectors.push(own);
                    else for (const base of parent) selectors.push(own.includes('&') ? own.replace(/&/g, base) : `${base} ${own}`);
                }
                const ctx = context();
                if (!inKeyframes()) for (const selector of selectors) out.push({ selector, ctx });
                stack.push({ type: 'rule', prelude: preludeText, selectors });
            } else {
                stack.push({ type: 'at', prelude: '', selectors: null });
            }
        } else if (ch === '}') {
            stack.pop();
            prelude = '';
        } else if (ch === ';') {
            prelude = '';
        } else {
            prelude += ch;
        }
        i += 1;
    }
    return out;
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
const importantFiles = new Map();
const hexes = new Set();
const fontSizes = new Set();
const radii = new Set();
const zIndexes = new Set();
const breakpoints = new Set();
const selectorFiles = new Map();
const selectorNames = new Map();
const classNames = new Set();

for (const file of files) {
    const text = readFileSync(file, 'utf8');
    const resolved = resolveTokens(text);
    const layer = layerOf(file);
    layers[layer] ??= { files: 0, lines: 0, important: 0, rules: 0 };
    const lines = text.split('\n').length;
    // Comments explain why a rule exists and may name !important, rgb() or var(--x) in prose.
    // Count code only, so nobody has to reword a comment to satisfy a counter.
    const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    const important = (code.match(/!important/g) || []).length;
    /* An interpolation is #{$token}: it carries braces but it is a value, not a rule. */
    const rules = (text.replace(/#\{[^}]*\}/g, '').match(/{/g) || []).length;

    metrics.lines += lines;
    metrics.important += important;
    if (important) importantFiles.set(relative(ROOT, file), important);
    metrics.rules += rules;
    layers[layer].files += 1;
    layers[layer].lines += lines;
    layers[layer].important += important;
    layers[layer].rules += rules;

    for (const match of text.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) { metrics.hex += 1; hexes.add(match[1].toLowerCase()); }
    metrics.rgba += (code.match(/rgba?\(/g) || []).length;
    metrics.vars += (code.match(/var\(--/g) || []).length;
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

    for (const { selector: raw, ctx } of selectorContexts(text)) {
        // The identity prefix is specificity, not part of the selector's identity:
        // the same rule written with and without it is one selector.
        const selector = raw.replace(/^body\[data-ui="identity"\]\s+/, '');
        if (!selector || selector.startsWith('$') || selector.startsWith('%')) continue;
        const key = ctx ? `${selector}  @  ${ctx}` : selector;
        if (!selectorFiles.has(key)) selectorFiles.set(key, new Set());
        selectorFiles.get(key).add(file);
        if (!selectorNames.has(key)) selectorNames.set(key, { selector, ctx });
    }
}

metrics.hexDistinct = hexes.size;
metrics.fontSizeDistinct = fontSizes.size;
metrics.radiusDistinct = radii.size;
metrics.zIndexDistinct = zIndexes.size;
metrics.breakpointsDistinct = breakpoints.size;
metrics.globalClasses = classNames.size;
// A duplicate is one selector written in the same media context in two or more files:
// that is the case where import order picks the winner. The same selector written in
// different media contexts is a responsive override, not a duplicate.
const duplicatedPairs = [...selectorFiles.entries()].filter(([, set]) => set.size > 1);
const bySelector = new Map();
for (const [key, set] of duplicatedPairs) {
    const { selector } = selectorNames.get(key);
    if (!bySelector.has(selector)) bySelector.set(selector, { files: new Set(), contexts: [] });
    const entry = bySelector.get(selector);
    for (const f of set) entry.files.add(f);
    entry.contexts.push(key);
}
const duplicated = [...bySelector.entries()]
    .map(([selector, entry]) => [selector, entry.files, entry.contexts])
    .sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0]));
metrics.duplicateSelectors = duplicated.length;

const args = new Set(process.argv.slice(2));
if (args.has('--json')) {
    console.log(JSON.stringify({ metrics, layers, duplicated: duplicated.map(([selector, files, contexts]) => ({ selector, files: [...files].map((f) => relative(ROOT, f)), contexts: contexts.length })) }, null, 2));
    process.exit(0);
}

const label = (key) => key.replace(/([A-Z])/g, ' $1').toLowerCase();
console.log('CSS shape of styles/\n');
for (const key of Object.keys(metrics)) console.log(`${label(key).padEnd(24)} ${metrics[key]}`);
console.log('\nby layer');
for (const [layer, data] of Object.entries(layers)) console.log(`${layer.padEnd(12)} ${String(data.files).padStart(3)} files ${String(data.lines).padStart(6)} lines ${String(data.important).padStart(4)} !important`);
if (duplicated.length) {
    console.log('\nselectors defined in more than one file');
    for (const [selector, files, contexts] of duplicated.slice(0, 10)) console.log(`${String(files.size).padStart(2)}  ${selector}${contexts.length > 1 ? `  (${contexts.length} contexts)` : ''}`);
}

if (args.has('--check')) {
    const budget = JSON.parse(readFileSync(join(STYLES, 'css-budget.json'), 'utf8'));
    const worse = Object.entries(budget).filter(([key, limit]) => !key.startsWith('_') && metrics[key] > limit);
    if (worse.length) {
        console.error('\nover budget:');
        for (const [key, limit] of worse) console.error(`  ${key}: ${metrics[key]} (budget ${limit})`);
        process.exit(1);
    }
    /* A count alone lets one !important replace another. The allow list is per file, so a new one
       anywhere fails even when the total does not move. */
    const allow = JSON.parse(readFileSync(join(ROOT, 'scripts', 'important-allow.json'), 'utf8'));
    const fresh = [...importantFiles].filter(([file, count]) => count > (allow[file] ?? 0));
    if (fresh.length) {
        console.error('\n!important where it was not allowed:');
        for (const [file, count] of fresh) console.error(`  ${file}: ${count} (allowed ${allow[file] ?? 0})`);
        process.exit(1);
    }
    console.log('\nwithin budget');
}

/* The audit is the one command a styles edit already has to run, so it also refreshes the numbers
   docs/quality.md and docs/restructure quote from styles/css-budget.json. Without this a styles
   commit leaves those docs behind the tree and `npm test` fails on numbers nobody edited by hand. */
if (!args.has('--check')) {
    execFileSync(process.execPath, [join(ROOT, 'scripts', 'docs-quality.mjs')], { stdio: 'inherit' });
}
