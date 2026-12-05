/**
 * Joins the readable sources in identity-src/ into the one script served from public/identity/.
 * identity-src/identity/manifest.json lists the files in order, relative to identity-src/.
 * TypeScript parts are transpiled one by one (types stripped, the code kept exactly as written)
 * and the results are joined with a newline between them. Shared parts live in
 * identity-src/shared/. The output is generated, so it is not in git: npm run build makes it
 * before next build.
 * Run: node scripts/build-identity.mjs         (write the served file)
 *      node scripts/build-identity.mjs --check (fail if the served file is out of date)
 * Types are checked separately: tsc -p identity-src
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, extname, relative } from 'node:path';
import ts from 'typescript';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'identity-src');
const check = process.argv.includes('--check');

/** Strips the types from one part and keeps the JavaScript it was written as. */
const toJs = (file, text) => {
  if (extname(file) !== '.ts') return text;
  const out = ts.transpileModule(text, {
    fileName: file,
    compilerOptions: {
      target: ts.ScriptTarget.ES2019,
      module: ts.ModuleKind.None,
      removeComments: false,
      newLine: ts.NewLineKind.LineFeed,
      importHelpers: false,
    },
  });
  const errors = (out.diagnostics ?? []).filter((d) => d.category === ts.DiagnosticCategory.Error);
  if (errors.length) {
    const message = ts.formatDiagnostics(errors, {
      getCanonicalFileName: (f) => f,
      getCurrentDirectory: () => root,
      getNewLine: () => '\n',
    });
    throw new Error(`${file} does not transpile:\n${message}`);
  }
  return out.outputText.trimEnd();
};

mkdirSync(join(root, 'public', 'identity'), { recursive: true });

/** Every TypeScript part in identity-src, so a new file cannot be left out of the bundle. */
const partsOnDisk = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.ts')) partsOnDisk.push(relative(src, full));
  }
};
walk(src);

let stale = false;
for (const name of ['identity']) {
  const parts = JSON.parse(readFileSync(join(src, name, 'manifest.json'), 'utf8'));
  const unlisted = partsOnDisk.filter((part) => !parts.includes(part));
  if (unlisted.length) {
    console.error(`not in ${name}/manifest.json: ${unlisted.join(', ')}`);
    process.exit(1);
  }
  const out = parts.map((f) => toJs(f, readFileSync(join(src, f), 'utf8'))).join('\n') + '\n';
  const target = join(root, 'public', 'identity', `${name}.js`);
  if (check) {
    if (readFileSync(target, 'utf8') !== out) {
      console.error(`${name}.js is out of date. Run node scripts/build-identity.mjs`);
      stale = true;
    }
  } else {
    writeFileSync(target, out);
    console.log(`${name}.js from ${parts.length} files`);
  }
}
if (stale) process.exit(1);
