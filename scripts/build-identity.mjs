/**
 * Joins the readable sources in identity-src/ into the scripts served from public/identity/.
 * Each identity-src/<name>/manifest.json lists the files for <name>.js in order, relative to
 * identity-src/. TypeScript parts are transpiled one by one (types stripped, the code kept
 * exactly as written) and the results are joined with a newline between them; the vendored
 * WebGL library stays plain JavaScript. Shared parts live in identity-src/shared/.
 * Run: node scripts/build-identity.mjs         (write the served files)
 *      node scripts/build-identity.mjs --check (fail if a served file is out of date)
 * Types are checked separately: tsc -p identity-src
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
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

let stale = false;
for (const name of ['home', 'site', 'uc']) {
  const parts = JSON.parse(readFileSync(join(src, name, 'manifest.json'), 'utf8'));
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
