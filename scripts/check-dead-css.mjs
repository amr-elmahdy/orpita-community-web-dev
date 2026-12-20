// Fails when a selector in the built stylesheet names a class, id or attribute
// that nothing can emit: not the built HTML, not a string anywhere in the app
// source, and not the built JS. That is a rule that can never match, which is
// how dead CSS used to come back unnoticed (docs/quality.md, "A dead-rule check").
//
//   node scripts/check-dead-css.mjs          (after a build: reads out/)
//   node scripts/check-dead-css.mjs --list   (also print the allowlisted dead)
//
// Run against the exported site, like check-links, so it judges what a visitor
// actually gets. It is deliberately conservative — a missed dead rule costs a
// few bytes, a false alarm costs trust in the gate:
//
//   - A class or id counts as emittable if the word appears anywhere in app/,
//     components/, lib/, content/, i18n/ or identity-src/, or in the built JS.
//     That covers runtime states (classList.add("on"), the identity layer,
//     comment markup built in lib/) without enumerating them. Comments count
//     too: mentioning a class in prose keeps its rule alive, never the reverse.
//   - A class built from a template prefix (`jm-tier-${tier}`) counts as
//     emittable when it starts with that prefix. Prefixes shorter than four
//     characters (`jn-${key}`) are ignored, because a two-letter namespace
//     would keep every class in it alive; the values those produce are in the
//     built HTML anyway.
//   - :not(...) is stripped before checking, because a negated class is not
//     required to match. Selectors using :is(), :where(), :has() or :matches()
//     are skipped whole: their inner classes are alternatives or descendants,
//     and deciding them needs a DOM, not a word list.
//   - Tag-only and universal selectors are not checked. Every tag the site
//     renders is in the HTML, but SVG and runtime-created elements make the
//     reverse claim ("this tag can never appear") unsafe to automate.
//
// Known dead rules that predate this check live in scripts/dead-css-allow.json
// with a reason each, as a baseline to ratchet down, not a permanent exemption:
// an entry whose class is emittable again, or no longer in the stylesheet,
// fails the check until it is removed. Deleting the rules themselves belongs
// to the CSS split, where the cascade is already being touched.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const OUT = 'out'
const ALLOW = join('scripts', 'dead-css-allow.json')
const SOURCE_DIRS = ['app', 'components', 'lib', 'content', 'i18n', 'identity-src']
const SOURCE_EXTS = ['.ts', '.tsx', '.js', '.mjs', '.json']

if (!existsSync(OUT)) {
  console.error('check-dead-css: no out/ to read; run npm run build first')
  process.exit(1)
}

function walk(dir, exts) {
  const found = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) found.push(...walk(full, exts))
    else if (exts.some((ext) => entry.name.endsWith(ext))) found.push(full)
  }
  return found
}

// Everything the built pages already carry.
const htmlClasses = new Set()
const htmlIds = new Set()
const htmlAttrs = new Set()
for (const file of walk(OUT, ['.html'])) {
  const html = readFileSync(file, 'utf8')
  for (const m of html.matchAll(/class="([^"]*)"/g)) {
    for (const name of m[1].split(/\s+/)) if (name) htmlClasses.add(name)
  }
  for (const m of html.matchAll(/\sid="([^"]*)"/g)) htmlIds.add(m[1])
  for (const m of html.matchAll(/\s([a-zA-Z][\w-]*)=/g)) htmlAttrs.add(m[1].toLowerCase())
}

// Everything the source or the built JS could still emit at runtime.
const words = new Set()
const prefixes = new Set()
const emitSources = [
  ...SOURCE_DIRS.flatMap((dir) => walk(dir, SOURCE_EXTS)),
  ...walk(OUT, ['.js']),
]
for (const file of emitSources) {
  const text = readFileSync(file, 'utf8')
  for (const m of text.matchAll(/[A-Za-z_][\w-]*/g)) words.add(m[0])
  for (const m of text.matchAll(/[\s"'`]([A-Za-z][\w-]*-)\$\{/g)) {
    if (m[1].length >= 4) prefixes.add(m[1])
  }
  for (const m of text.matchAll(/["']([A-Za-z][\w-]*-)["']\s*\+/g)) {
    if (m[1].length >= 4) prefixes.add(m[1])
  }
}
const byPrefix = (name) => [...prefixes].some((prefix) => name.startsWith(prefix))
const classEmittable = (name) => htmlClasses.has(name) || words.has(name) || byPrefix(name)
const idEmittable = (name) => htmlIds.has(name) || words.has(name) || byPrefix(name)
const attrEmittable = (name) => htmlAttrs.has(name) || words.has(name)

// Selectors in the built stylesheet, one entry per selector in a list. At-rule
// preludes (@media, @font-face, keyframe steps) are not selectors.
function builtSelectors(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const found = []
  const stack = []
  let prelude = ''
  for (const ch of src) {
    if (ch === '{') {
      const head = prelude.trim()
      prelude = ''
      if (head.startsWith('@')) stack.push(/keyframes/.test(head) ? 'keyframes' : 'at')
      else {
        if (head && !stack.includes('keyframes')) found.push(head)
        stack.push('rule')
      }
    } else if (ch === '}') {
      stack.pop()
      prelude = ''
    } else if (ch === ';') {
      prelude = ''
    } else {
      prelude += ch
    }
  }
  return found
}

// Commas inside :is(), :not() and attribute values do not separate selectors.
function splitTopLevel(text) {
  const parts = []
  let depth = 0
  let current = ''
  for (const ch of text) {
    if (ch === '(' || ch === '[') depth += 1
    if (ch === ')' || ch === ']') depth -= 1
    if (ch === ',' && depth === 0) {
      parts.push(current)
      current = ''
      continue
    }
    current += ch
  }
  parts.push(current)
  return parts
}

// Remove :not(...) with balanced parens: what it names must be absent, so it
// can never be the reason a selector is dead.
function withoutNot(selector) {
  let out = selector
  for (;;) {
    const start = out.indexOf(':not(')
    if (start < 0) return out
    let depth = 0
    let end = start + 4
    for (; end < out.length; end += 1) {
      if (out[end] === '(') depth += 1
      if (out[end] === ')') {
        depth -= 1
        if (depth === 0) break
      }
    }
    out = out.slice(0, start) + out.slice(end + 1)
  }
}

const allow = JSON.parse(readFileSync(ALLOW, 'utf8'))
const allowedClasses = new Map(Object.entries(allow.classes ?? {}))
const allowedSelectors = new Map(Object.entries(allow.selectors ?? {}))

let total = 0
let checked = 0
let skippedFunctional = 0
let unchecked = 0
const dead = new Map() // selector -> missing names, e.g. ['.gone-copy']
const seenClasses = new Set()
for (const file of walk(OUT, ['.css'])) {
  for (const prelude of builtSelectors(readFileSync(file, 'utf8'))) {
    for (const part of splitTopLevel(prelude)) {
      const selector = part.trim().replace(/\s+/g, ' ')
      if (!selector) continue
      total += 1
      const stripped = withoutNot(selector)
      if (/:(?:is|where|has|matches)\(/.test(stripped)) {
        skippedFunctional += 1
        continue
      }
      const classes = [...stripped.matchAll(/\.((?:\\.|[-\w])+)/g)]
        .map((m) => m[1].replace(/\\(.)/g, '$1'))
      const ids = [...stripped.replace(/\[[^\]]*\]/g, '').matchAll(/#([A-Za-z_][\w-]*)/g)]
        .map((m) => m[1])
      const attrs = [...stripped.matchAll(/\[([a-zA-Z][\w-]*)/g)]
        .map((m) => m[1].toLowerCase())
      for (const name of classes) seenClasses.add(name)
      if (!classes.length && !ids.length && !attrs.length) {
        unchecked += 1
        continue
      }
      checked += 1
      const missing = [
        ...classes.filter((name) => !classEmittable(name)).map((name) => `.${name}`),
        ...ids.filter((name) => !idEmittable(name)).map((name) => `#${name}`),
        ...attrs.filter((name) => !attrEmittable(name)).map((name) => `[${name}]`),
      ]
      if (missing.length && !dead.has(selector)) dead.set(selector, missing)
    }
  }
}

const isAllowed = (selector, missing) =>
  allowedSelectors.has(selector) ||
  missing.every((name) => name.startsWith('.') && allowedClasses.has(name.slice(1)))
const unlisted = [...dead].filter(([selector, missing]) => !isAllowed(selector, missing))
const listed = [...dead].filter(([selector, missing]) => isAllowed(selector, missing))

// The baseline only ratchets down: an entry that no longer describes a dead
// rule is stale and has to go, or the list quietly becomes permanent.
const stale = []
for (const name of allowedClasses.keys()) {
  if (!seenClasses.has(name)) stale.push(`.${name} is allowlisted but no longer in the stylesheet`)
  else if (classEmittable(name)) stale.push(`.${name} is allowlisted but something can emit it now`)
}
for (const selector of allowedSelectors.keys()) {
  if (!dead.has(selector)) stale.push(`"${selector}" is allowlisted but is not a dead selector now`)
}

if (process.argv.includes('--list')) {
  console.log(`allowlisted dead selectors (${listed.length}):`)
  for (const [selector, missing] of listed) console.log(`  ${missing.join(' ')}  ${selector}`)
}
if (unlisted.length || stale.length) {
  if (unlisted.length) {
    console.error(`check-dead-css: ${unlisted.length} selector(s) can never match:`)
    for (const [selector, missing] of unlisted) {
      console.error(`  ${missing.join(' ')}  ${selector}`)
    }
    console.error('Remove the rule, or add it to scripts/dead-css-allow.json with the reason it stays.')
  }
  if (stale.length) {
    console.error('check-dead-css: stale allowlist entries:')
    for (const line of stale) console.error(`  ${line}`)
    console.error(`Remove them from ${relative('.', ALLOW)}.`)
  }
  process.exit(1)
}
console.log(
  `check-dead-css: ${checked} of ${total} selectors checked, ` +
  `${skippedFunctional} skipped (:is/:where/:has), ${unchecked} without class/id/attribute, ` +
  `${listed.length} allowlisted dead, 0 new dead`,
)
