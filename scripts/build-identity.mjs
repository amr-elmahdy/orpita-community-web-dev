/**
 * Joins the readable sources in identity-src/ into the scripts served from public/identity/.
 * Each identity-src/<name>/manifest.json lists the files for <name>.js in order, relative to
 * identity-src/. Files are joined with a newline between them. Shared parts live in identity-src/shared/.
 * Run: node scripts/build-identity.mjs         (write the served files)
 *      node scripts/build-identity.mjs --check (fail if a served file is out of date)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const src = join(root, 'identity-src');
const check = process.argv.includes('--check');
let stale = false;
for (const name of ['home', 'site', 'uc']) {
  const parts = JSON.parse(readFileSync(join(src, name, 'manifest.json'), 'utf8'));
  const out = parts.map((f) => readFileSync(join(src, f), 'utf8')).join('\n');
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
