// Fails when the page list in lib/routes.ts and the folders in app/[locale]/ disagree.
//
//   node scripts/check-routes.mjs
//
// Adding a page is one entry in lib/routes.ts plus its folder; this check is what
// stops the two drifting apart, which is how privacy/ and game-research/ once
// shipped without being in the built-pages list.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROUTE_DIR = 'app/[locale]'
const source = readFileSync('lib/routes.ts', 'utf8')
const listed = [...source.matchAll(/\{\s*path:\s*'([^']+)',\s*sitemap:\s*(true|false),\s*component:\s*'([^']+)'\s*\}/g)].map(
  (m) => ({ path: m[1], sitemap: m[2] === 'true', component: m[3] }),
)

const errors = []

const folders = readdirSync(ROUTE_DIR, { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith('[') && existsSync(join(ROUTE_DIR, e.name, 'page.tsx')))
  .map((e) => `${e.name}/`)

const listedPaths = new Set(listed.map((r) => r.path))
for (const folder of folders) {
  if (!listedPaths.has(folder)) errors.push(`${ROUTE_DIR}/${folder} has a page but is missing from lib/routes.ts`)
}
const folderSet = new Set(folders)
for (const route of listed) {
  if (!folderSet.has(route.path)) errors.push(`lib/routes.ts lists ${route.path} but ${ROUTE_DIR}/${route.path} has no page.tsx`)
  if (!existsSync(route.component)) errors.push(`lib/routes.ts points ${route.path} at ${route.component}, which does not exist`)
}

if (errors.length) {
  console.error(`check-routes: ${errors.length} problem(s)`)
  for (const e of errors) console.error(`  ${e}`)
  process.exit(1)
}
console.log(`check-routes: ${listed.length} pages, list and app folders agree`)
