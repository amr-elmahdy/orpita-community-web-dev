// Fails when a link in the built site points at a page that was not built, or at
// a section id that no page carries.
//
//   node scripts/check-links.mjs        (after a build: reads out/)
//
// Run against the exported HTML, so it checks what a visitor actually gets rather
// than what the components were meant to render.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const OUT = 'out'

function walk(dir) {
  const found = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) found.push(...walk(full))
    else if (entry.name.endsWith('.html')) found.push(full)
  }
  return found
}

function targetFile(urlPath) {
  const clean = urlPath.replace(/[?#].*$/, '')
  const base = join(OUT, clean)
  if (clean.endsWith('/')) return join(base, 'index.html')
  if (exists(base) && statSync(base).isFile()) return base
  if (exists(join(base, 'index.html'))) return join(base, 'index.html')
  return exists(`${base}.html`) ? `${base}.html` : null
}

const exists = (p) => {
  try {
    return statSync(p) !== null
  } catch {
    return false
  }
}

const ids = new Map()
const idsOf = (file) => {
  if (!ids.has(file)) {
    const html = readFileSync(file, 'utf8')
    ids.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])))
  }
  return ids.get(file)
}

const errors = []
let checked = 0
for (const file of walk(OUT)) {
  const html = readFileSync(file, 'utf8')
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const href = match[1]
    if (!href.startsWith('/') || href.startsWith('//')) continue
    if (/\.[a-z0-9]{2,5}(\?|#|$)/i.test(href) && !href.includes('.html')) continue
    checked += 1
    const [path, fragment] = href.split('#')
    const target = path === '' ? file : targetFile(path)
    if (!target) {
      errors.push(`${relative(OUT, file)}: ${href} has no built page`)
      continue
    }
    if (fragment && !idsOf(target).has(fragment)) {
      errors.push(`${relative(OUT, file)}: ${href} points at #${fragment}, which ${relative(OUT, target)} does not have`)
    }
  }
}

if (errors.length) {
  console.error(`check-links: ${errors.length} broken link(s) out of ${checked}`)
  for (const e of errors) console.error(`  ${e}`)
  process.exit(1)
}
console.log(`check-links: ${checked} internal links resolve`)
