// Writes the numbers in docs/quality.md from styles/css-budget.json, so the page cannot drift
// from the budget the CSS audit enforces.
//
//   node scripts/docs-quality.mjs           rewrite the generated block in docs/quality.md
//   node scripts/docs-quality.mjs --check   exit 1 when the block no longer matches the budget
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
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

if (process.argv.includes('--check')) {
  if (next !== doc) {
    console.error('docs/quality.md is out of date: run node scripts/docs-quality.mjs');
    process.exit(1);
  }
  console.log('docs/quality.md matches styles/css-budget.json');
} else {
  writeFileSync(DOC, next);
  console.log('rewrote the numbers in docs/quality.md');
}
