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
const listed = [...source.matchAll(/\{\s*path:\s*'([^']+)',\s*sitemap:\s*(true|false),\s*component:\s*'([^']+)'(?:,\s*label:\s*'([^']+)')?\s*\}/g)].map(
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


// Slug pages: games and articles are built from content/, one folder per slug,
// so they are not in the route list. A game or an article that exists but is not
// treated as built sends every link to it to the placeholder page, which is
// exactly what happened once. When an export is present, check the links too.
const slugDirs = (dir, ext) => {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true })
    .map((e) => (e.isDirectory() ? e.name : e.name.endsWith(ext) ? e.name.slice(0, -ext.length) : null))
    .filter((name) => name && !name.startsWith('_') && name !== 'index' && name !== 'featured')
}

const slugs = [
  ...slugDirs('content/games', '.json').map((slug) => ({ slug, page: `games/${slug}/index.html`, index: 'en/games/index.html', href: `/en/games/${slug}/` })),
  ...slugDirs('content/news', '.json').map((slug) => ({ slug, page: `news/${slug}/index.html`, index: 'en/news/index.html', href: `/en/news/${slug}/` })),
]

if (existsSync('out')) {
  for (const item of slugs) {
    const page = join('out/en', item.page)
    if (!existsSync(page)) errors.push(`content has ${item.slug} but ${page} was not built`)
    const index = join('out', item.index)
    if (existsSync(index) && !readFileSync(index, 'utf8').includes(`href="${item.href}"`)) {
      errors.push(`${item.index} does not link to ${item.href}, so that page is only reachable as the placeholder`)
    }
  }
}

if (errors.length) {
  console.error(`check-routes: ${errors.length} problem(s)`)
  for (const e of errors) console.error(`  ${e}`)
  process.exit(1)
}
console.log(`check-routes: ${listed.length} pages, list and app folders agree, ${slugs.length} slug pages linked`)
