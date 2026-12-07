// Generates the page table in docs/site-map.md from lib/routes.ts, the one route list.
//
//   node scripts/gen-site-map.mjs          rewrite the table in docs/site-map.md
//   node scripts/gen-site-map.mjs --check  fail when the table is stale (npm test runs this)
//
// The registry is TypeScript, so it is transpiled and run in a sandbox the way
// tests/app-check.mjs reads lib/app-check.ts: no build step, and no copy of the page list in
// this script. Adding a page to lib/routes.ts and running `npm run site-map` is the whole edit.
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const ROUTES = 'lib/routes.ts';
const MAP = 'docs/site-map.md';
const BEGIN = '<!-- generated:pages:begin -->';
const END = '<!-- generated:pages:end -->';

const registry = (() => {
  const source = ts.transpileModule(fs.readFileSync(ROUTES, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  vm.runInNewContext(source, { module, exports: module.exports });
  return module.exports;
})();

/* A table cell: the pipe would end the column, and the backticks are added by the row. */
const cell = (text) => String(text).replace(/\|/g, '\\|');

const table = [
  '| Path | Label | Component | In sitemap.xml |',
  '| --- | --- | --- | --- |',
  ...registry.PAGES.map(
    (page) =>
      `| \`${cell(page.path)}\` | ${cell(page.label ?? 'none')} | \`${cell(page.component)}\` | ${page.sitemap ? 'yes' : 'no'} |`,
  ),
].join('\n');

const block = `${BEGIN}\n${table}\n${END}`;

const file = fs.readFileSync(MAP, 'utf8');
const start = file.indexOf(BEGIN);
const end = file.indexOf(END);
const current = start === -1 || end === -1 ? null : file.slice(start, end + END.length);

if (process.argv.includes('--check')) {
  if (current === block) {
    console.log(`site-map: the page table matches lib/routes.ts (${registry.PAGES.length} pages)`);
    process.exit(0);
  }
  console.error(
    current === null
      ? `site-map: ${MAP} has no generated page table (${BEGIN} / ${END})`
      : `site-map: the page table in ${MAP} is stale. Run: npm run site-map`,
  );
  process.exit(1);
}

if (current === null) {
  console.error(`site-map: ${MAP} has no generated page table (${BEGIN} / ${END})`);
  process.exit(1);
}

fs.writeFileSync(MAP, file.slice(0, start) + block + file.slice(end + END.length));
console.log(`site-map: wrote ${registry.PAGES.length} pages into ${MAP}`);
