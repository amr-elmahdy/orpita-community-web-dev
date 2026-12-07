// Writes the numbers in docs/quality.md from styles/css-budget.json, so the page cannot drift
// from the budget the CSS audit enforces.
//
//   node scripts/docs-quality.mjs           rewrite the generated block in docs/quality.md
//   node scripts/docs-quality.mjs --check   exit 1 when the block no longer matches the budget
//
// It also owns the numbers in docs/restructure. Those are checked in two ways:
//
//   1. docs/restructure/numbers.json lists each number that can be derived from the tree, with the
//      marker `<!--n:id-->value<!--/n:id-->` around it in the prose. The script derives the value and
//      rewrites it, and --check fails when the doc disagrees with the tree.
//   2. Every other sentence that states a count has to carry its provenance: a marker, a commit SHA,
//      or a file:line anchor. A count with none of those fails, so a hand-written number cannot land
//      without a stamp. `--list-unproven` prints the paragraphs that need one.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const LIST = process.argv.includes('--list-unproven');
let failures = 0;
const fail = (message) => {
  console.error(message);
  failures++;
};

const DOC = join(ROOT, 'docs/quality.md');
const START = '<!-- generated:quality -->';
const END = '<!-- /generated:quality -->';

const budget = JSON.parse(readFileSync(join(ROOT, 'styles/css-budget.json'), 'utf8'));

const LABELS = [
  ['files', 'Files'],
  ['lines', 'Lines'],
  ['rules', 'Rules'],
  ['important', '`!important`'],
  ['hex', 'Hex colours'],
  ['hexDistinct', 'Distinct hex'],
  ['rgba', '`rgba()`'],
  ['vars', 'Token references'],
  ['fontSizeDistinct', 'Distinct font sizes'],
  ['fontSizePx', 'Font sizes in px'],
  ['radiusDistinct', 'Distinct radii'],
  ['zIndexDistinct', 'Distinct z-index'],
  ['breakpointsDistinct', 'Distinct breakpoints'],
  ['rawMedia', 'Raw `@media`'],
  ['mixinMedia', 'Mixin media'],
  ['idHacks', 'Id hacks'],
  ['hasSelectors', '`:has()` selectors'],
  ['duplicateSelectors', 'Duplicate selectors'],
  ['globalClasses', 'Global classes'],
];

/** The audit measures the tree; the budget holds the limits. Value is the measurement, Budget the ceiling. */
const audit = JSON.parse(execFileSync(process.execPath, [join(ROOT, 'scripts/css-audit.mjs'), '--json'], { encoding: 'utf8' }));
const layers = audit.layers;

const table = [
  START,
  '',
  '| Metric | Value | Budget |',
  '| --- | --- | --- |',
  ...LABELS.map(([key, label]) => `| ${label} | ${audit.metrics[key].toLocaleString('en-US')} | ${budget[key].toLocaleString('en-US')} |`),
  '',
  'By layer:',
  '',
  '| Layer | Files | Lines | `!important` |',
  '| --- | --- | --- | --- |',
  ...Object.entries(layers).map(([name, d]) => `| \`${name}/\` | ${d.files} | ${d.lines.toLocaleString('en-US')} | ${d.important} |`),
  '',
  END,
].join('\n');

const doc = readFileSync(DOC, 'utf8');
const from = doc.indexOf(START);
const to = doc.indexOf(END);
if (from < 0 || to < 0) {
  console.error('docs/quality.md is missing the generated block markers');
  process.exit(1);
}
const next = doc.slice(0, from) + table + doc.slice(to + END.length);

if (CHECK) {
  if (next !== doc) fail('docs/quality.md is out of date: run node scripts/docs-quality.mjs');
} else {
  writeFileSync(DOC, next);
}

/* ---------------- docs/restructure numbers ---------------- */

const DIR = join(ROOT, 'docs/restructure');
const MANIFEST = join(DIR, 'numbers.json');
const BASELINE = join(ROOT, 'tests/css-computed-baseline.json.gz');
const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));

const scssFiles = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.scss')) scssFiles.push(full);
  }
};
walk(join(ROOT, 'styles'));

const baseline = () => {
  const json = JSON.parse(gunzipSync(readFileSync(BASELINE)).toString());
  const keys = Object.keys(json);
  const rows = (key) => (Array.isArray(json[key]) ? json[key].length : Object.keys(json[key]).length);
  return {
    snapshots: keys.length,
    routes: new Set(keys.map((key) => key.split('@')[0])).size,
    widths: new Set(keys.map((key) => key.split('@')[1])).size,
    elements: keys.reduce((total, key) => total + rows(key), 0),
  };
};

const newlines = (text) => (text.match(/\n/g) || []).length;
const listFiles = (dir, ext) => {
  const found = [];
  const walkDir = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) walkDir(full);
      else if (entry.name.endsWith(ext)) found.push(full);
    }
  };
  walkDir(join(ROOT, dir));
  return found;
};

const DERIVE = {
  audit: (spec) => audit.metrics[spec.metric],
  layer: (spec) => layers[spec.layer][spec.field],
  listing: () => readdirSync(join(ROOT, 'styles/components')).filter((name) => name.endsWith('.scss')).length,
  fileLines: (spec) => newlines(readFileSync(join(ROOT, spec.file), 'utf8')),
  fileGrepLines: (spec) =>
    readFileSync(join(ROOT, spec.file), 'utf8')
      .split('\n')
      .filter((line) => new RegExp(spec.pattern).test(line) && !/^\s*(\/\/|\*|\/\*)/.test(line)).length,
  dirFiles: (spec) => listFiles(spec.dir, spec.ext).length,
  dirLines: (spec) => listFiles(spec.dir, spec.ext).reduce((total, file) => total + newlines(readFileSync(file, 'utf8')), 0),
  grep: (spec) => {
    const pattern = new RegExp(spec.pattern, 'g');
    let matches = 0;
    let files = 0;
    for (const file of scssFiles) {
      const hits = (readFileSync(file, 'utf8').match(pattern) || []).length;
      if (hits) files++;
      matches += hits;
    }
    return spec.count === 'files' ? files : matches;
  },
  baseline: (spec) => baseline()[spec.field],
};

const format = (value, entry) => (entry.format === 'comma' ? Number(value).toLocaleString('en-US') : String(value));
const marker = (id) => new RegExp(`<!--n:${id}-->([\\s\\S]*?)<!--/n:${id}-->`, 'g');

const docs = readdirSync(DIR).filter((name) => name.endsWith('.md')).sort();
const byDoc = new Map();
for (const entry of manifest.checked) {
  const value = DERIVE[entry.derive.kind](entry.derive);
  if (String(entry.value) !== String(value)) {
    if (CHECK) fail(`docs/restructure/numbers.json: "${entry.id}" holds ${entry.value} and the tree measures ${value}`);
    else entry.value = value;
  }
  if (!byDoc.has(entry.doc)) byDoc.set(entry.doc, []);
  byDoc.get(entry.doc).push({ ...entry, text: format(value, entry) });
}

const docPath = (name) => (name.includes('/') ? join(ROOT, name) : join(DIR, name));

for (const [name, entries] of byDoc) {
  const path = docPath(name);
  const original = readFileSync(path, 'utf8');
  let updated = original;
  const changes = [];
  for (const entry of entries) {
    if (!original.includes(`<!--n:${entry.id}-->`)) {
      fail(`${name}: no marker for "${entry.id}"`);
      continue;
    }
    updated = updated.replace(marker(entry.id), (_all, old) => {
      if (old !== entry.text) changes.push(`${name}: ${entry.id} ${old} -> ${entry.text}`);
      return `<!--n:${entry.id}-->${entry.text}<!--/n:${entry.id}-->`;
    });
  }
  if (CHECK) changes.forEach(fail);
  else if (updated !== original) writeFileSync(path, updated);
}

/* Every other count has to carry its provenance. */
const COUNT = /\b\d[\d,]*\s+(?:[a-z-]+\s+){0,2}(files|lines|rules|selectors|declarations|snapshots|commits|components|imports|partials|entries|tokens|elements|advisories|tests|pages|routes)\b/gi;
const SHA = /\b[0-9a-f]{7,40}\b/;
const ANCHOR = /[\w./-]+\.(scss|ts|tsx|mjs|json|md|yml):\d+/;
const PROVEN = /<!--n:/;
const hash = (text) => createHash('sha1').update(text.replace(/\s+/g, ' ').trim()).digest('hex');

let checked = 0;
let exempted = 0;
for (const name of docs) {
  const lines = readFileSync(join(DIR, name), 'utf8').split('\n');
  let start = 0;
  let buffer = [];
  const flush = () => {
    if (!buffer.length) return;
    const text = buffer.join(' ');
    if (COUNT.test(text)) {
      COUNT.lastIndex = 0;
      if (PROVEN.test(text) || SHA.test(text) || ANCHOR.test(text)) checked++;
      else {
        const entry = (manifest.exempt || []).find((item) => item.doc === name && item.hash === hash(text));
        if (entry) exempted++;
        else if (LIST) console.log(`${name}:${start + 1} ${hash(text)} | ${text.replace(/\s+/g, ' ').slice(0, 110)}`);
        else fail(`${name}:${start + 1}: a count with no provenance. Add a <!--n:id--> marker, a commit SHA or a file:line anchor, or record it in numbers.json under exempt with a reason.`);
      }
    }
    COUNT.lastIndex = 0;
    buffer = [];
  };
  lines.forEach((line, index) => {
    if (line.trim() === '') flush();
    else {
      if (!buffer.length) start = index;
      buffer.push(line);
    }
  });
  flush();
}

if (!LIST) {
  if (!CHECK) writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  if (failures) {
    console.error(`${failures} problem(s) in the docs numbers`);
    process.exit(1);
  }
  if (CHECK) {
    console.log('docs/quality.md matches styles/css-budget.json');
    console.log(`docs/restructure: ${checked} counts carry their provenance, ${exempted} recorded as history, all marked numbers match the tree`);
  } else {
    console.log('rewrote the numbers in docs/quality.md and docs/restructure');
  }
}
