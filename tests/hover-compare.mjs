// Compares hover states, element by element, between two builds of the site.
//
//   node tests/hover-compare.mjs --save /tmp/hover-before.json
//   node tests/hover-compare.mjs --compare /tmp/hover-before.json
//
// Start the build first: node tests/static-server.mjs out 4100
//
// Why this exists: scripts/css-computed-snapshot.mjs runs with reduced motion and
// never puts the pointer on anything, so it cannot see a `:hover` rule. This
// script takes the `:hover` selectors out of the page's own stylesheets, hovers
// the element each one names, and reads the computed style of the element the
// rule styles, before and after the pointer lands.
//
// What it reaches, and what it does not:
//   - It reaches hover rules that are plain CSS and match an element on load. The
//     selector set comes from the stylesheet, so a rule the browser dropped or a
//     selector that matches nothing is simply not listed.
//   - It reads the element the rule targets (`.gp-cats li:hover .gp-bar i` reads
//     the `i`), not just the hovered element.
//   - It does not reach hover rules whose media query excludes the width under
//     test. Those are recorded with `mediaMatched: false` and no delta, so the
//     report shows which ones the width never applied.
//   - It does not reach `:focus-visible`, `:active`, `:focus-within`, `:has()`
//     conditions driven by user state, or hover applied by JavaScript.
//   - It hovers the first element of each selector only, so a selector that
//     behaves differently on its second or later match is not covered.
//   - Transitions are waited out, but a hover rule that starts an infinite
//     animation is read at whatever frame the wait lands on.
import puppeteer from 'puppeteer-core'
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : fallback
}
const SAVE = arg('save')
const COMPARE = arg('compare')
const BASE = arg('base', 'http://localhost:4100')
const CHROME = process.env.CHROME || '/usr/bin/google-chrome'
if (!SAVE && !COMPARE) {
  console.error('usage: node tests/hover-compare.mjs --save FILE | --compare FILE [--base URL]')
  process.exit(2)
}

const PAGES = (arg('pages') || [
  '/en/', '/en/games/', '/en/games/final-notice/', '/en/games/the-last-lantern/', '/en/news/',
  '/en/seasons/', '/en/join/', '/en/about/', '/en/contact/', '/en/privacy/',
  '/en/game-research/', '/en/under-construction/',
].join(',')).split(',').map((p) => p.trim()).filter(Boolean)
const WIDTHS = (arg('widths') || '390,1280').split(',').map(Number)

// Only properties a hover rule plausibly drives. Reading every computed
// property would bury a real change in sub-pixel noise from layout.
const PROPS = [
  'color', 'background-color', 'background-image', 'background-clip', 'opacity', 'visibility',
  'transform', 'filter', 'backdrop-filter', 'box-shadow', 'text-decoration-color',
  'text-decoration-line', 'border-top-color', 'border-right-color', 'border-bottom-color',
  'border-left-color', 'border-top-width', 'border-bottom-width', 'outline-color',
  'stroke', 'stroke-width', 'stroke-opacity', 'fill', 'fill-opacity',
  'width', 'height', 'max-width', 'min-width', 'padding-top', 'padding-bottom',
  'margin-top', 'margin-left', 'font-size', 'font-weight', 'letter-spacing', 'line-height',
  'cursor', 'z-index', 'transition-property', 'transition-duration',
]

// Pulls every selector that contains `:hover` out of the page's stylesheets,
// with the media condition it sits under. Runs inside the page.
function collectHoverRules() {
  const rules = []
  // A style rule carries an (often empty) `cssRules` list in browsers with CSS
  // nesting, so the selector has to be read before recursing or every rule is
  // mistaken for a container and no hover selector is ever collected.
  const walk = (list, media) => {
    for (const rule of list) {
      if (rule.selectorText && rule.selectorText.includes(':hover')) {
        rules.push({ selector: rule.selectorText, media: media || null })
      }
      if (rule.cssRules && rule.cssRules.length) {
        const inner = rule.conditionText ? (media ? `${media} and ${rule.conditionText}` : rule.conditionText) : media
        walk(rule.cssRules, inner)
      }
    }
  }
  for (const sheet of document.styleSheets) {
    let list
    try {
      list = sheet.cssRules
    } catch {
      continue
    }
    walk(list, null)
  }
  return rules
}

// Splits a selector list on the commas that separate selectors, not the ones
// inside `:is(...)`, `:not(...)` or `:has(...)`.
function splitList(selector) {
  const parts = []
  let depth = 0
  let start = 0
  for (let i = 0; i < selector.length; i++) {
    const c = selector[i]
    if (c === '(') depth++
    else if (c === ')') depth--
    else if (c === ',' && depth === 0) {
      parts.push(selector.slice(start, i).trim())
      start = i + 1
    }
  }
  parts.push(selector.slice(start).trim())
  return parts.filter(Boolean)
}

// Splits `a b:hover c` into the element to hover (`a b`) and the element the
// rule styles (`c`, read inside the hovered element).
function splitSelector(part) {
  // Find the first `:hover` that is not inside `:is(...)`, `:not(...)` or `:has(...)`:
  // a hover inside a functional pseudo cannot be driven by moving the pointer.
  let depth = 0
  let at = -1
  for (let i = 0; i < part.length; i++) {
    const c = part[i]
    if (c === '(') depth++
    else if (c === ')') depth--
    else if (depth === 0 && part.startsWith(':hover', i)) {
      at = i
      break
    }
  }
  if (at === -1) return null
  const head = part.slice(0, at)
  const tail = part.slice(at + ':hover'.length)
  // The compound that carries :hover ends at the last top-level combinator.
  let cut = -1
  depth = 0
  for (let i = 0; i < head.length; i++) {
    const c = head[i]
    if (c === '(') depth++
    else if (c === ')') depth--
    else if (depth === 0 && (c === ' ' || c === '>' || c === '+' || c === '~')) cut = i
  }
  const hover = (cut === -1 ? head : head.slice(0, cut)).trim() || '*'
  const rest = (cut === -1 ? '' : head.slice(cut).trim() + ' ') + tail.replace(/^[>+~]\s*/, '')
  return { hover, read: rest.trim() }
}

async function readStyles(page, { hover, read }, index) {
  return page.evaluate(
    ({ hover, read, index, props }) => {
      let hosts
      try {
        hosts = document.querySelectorAll(hover)
      } catch {
        return { invalid: true }
      }
      const host = hosts[index]
      if (!host) return { found: false }
      const el = read ? host.querySelector(read) : host
      if (!el) return { found: true, readFound: false }
      const cs = getComputedStyle(el)
      const values = {}
      for (const p of props) values[p] = cs.getPropertyValue(p)
      const rect = el.getBoundingClientRect()
      return {
        found: true,
        readFound: true,
        tag: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : ''),
        box: [Math.round(rect.width), Math.round(rect.height)],
        values,
      }
    },
    { hover, read, index, props: PROPS },
  )
}

async function settle(page, cap = 900) {
  await page.evaluate((cap) => new Promise((resolve) => {
    const t = setTimeout(resolve, cap)
    const anims = document.getAnimations ? document.getAnimations() : []
    Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => { clearTimeout(t); resolve() })
  }), cap)
  await page.evaluate(() => new Promise((r) => setTimeout(r, 60)))
}

async function snapshot() {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
  })
  const page = await browser.newPage()
  await page.setRequestInterception(true)
  page.on('request', (req) => {
    const type = req.resourceType()
    if (type === 'image' || type === 'media' || type === 'font' || type === 'script') req.abort()
    else req.continue()
  })
  const out = {}
  const stats = []
  for (const width of WIDTHS) {
    await page.setViewport({ width, height: 900 })
    for (const path of PAGES) {
      await page.goto(BASE + path, { waitUntil: 'load', timeout: 30000 })
      await settle(page)
      const rules = await page.evaluate(collectHoverRules)
      const rows = []
      for (const rule of rules) {
        const parts = splitList(rule.selector).filter((p) => p.includes(':hover'))
        for (const part of parts) {
          const sel = splitSelector(part)
          if (!sel) {
            rows.push({ selector: part, media: rule.media, mediaMatched: false, state: 'hover-inside-functional-pseudo' })
            continue
          }
          const mediaMatched = rule.media
            ? await page.evaluate((m) => matchMedia(m).matches, rule.media)
            : true
          if (!mediaMatched) {
            // The rule's own media query excludes this width, so the browser will
            // not apply it here however the pointer moves. Recorded, not hovered.
            rows.push({ selector: part, media: rule.media, mediaMatched, state: 'media-not-matched' })
            continue
          }
          const index = 0
          await page.mouse.move(0, 0)
          await settle(page, 90)
          const before = await readStyles(page, sel, index)
          if (before.invalid) {
            rows.push({ selector: part, media: rule.media, mediaMatched, state: 'invalid-selector' })
            continue
          }
          if (!before.found || before.readFound === false) {
            rows.push({ selector: part, media: rule.media, mediaMatched, state: before.found ? 'target-not-found' : 'no-match' })
            continue
          }
          const handle = await page.$(sel.hover)
          try {
            await handle.hover()
          } catch {
            rows.push({ selector: part, media: rule.media, mediaMatched, state: 'hover-failed' })
            continue
          }
          await settle(page, 550)
          const after = await readStyles(page, sel, index)
          const changed = {}
          for (const p of PROPS) {
            if (before.values[p] !== after.values[p]) changed[p] = [before.values[p], after.values[p]]
          }
          rows.push({
            selector: part,
            media: rule.media,
            mediaMatched,
            state: 'hovered',
            tag: before.tag,
            box: before.box,
            changed,
          })
        }
      }
      out[`${path}@${width}`] = rows
      const hovered = rows.filter((r) => r.state === 'hovered').length
      const moved = rows.filter((r) => r.state === 'hovered' && Object.keys(r.changed).length).length
      stats.push(`${path}@${width}: ${rows.length} hover selectors, ${hovered} hovered, ${moved} changed a value`)
    }
  }
  await browser.close()
  return { out, stats }
}

function load(file) {
  const raw = readFileSync(file)
  return JSON.parse(file.endsWith('.gz') ? gunzipSync(raw).toString() : raw.toString())
}

const { out, stats } = await snapshot()
for (const line of stats) console.log('  ' + line)

if (SAVE) {
  const body = JSON.stringify(out)
  writeFileSync(SAVE, SAVE.endsWith('.gz') ? gzipSync(body) : body)
  const total = Object.values(out).reduce((n, rows) => n + rows.length, 0)
  console.log(`saved ${Object.keys(out).length} page/width hover snapshots, ${total} hover selectors, to ${SAVE}`)
} else {
  const base = load(COMPARE)
  const diffs = []
  for (const key of Object.keys(out)) {
    const b = base[key] || []
    const a = out[key]
    const bySel = (rows) => new Map(rows.map((r) => [r.selector, r]))
    const bm = bySel(b)
    const am = bySel(a)
    for (const [sel, row] of am) {
      const old = bm.get(sel)
      if (!old) {
        diffs.push(`${key} ${sel}: only in this build (state ${row.state})`)
        continue
      }
      if (old.state !== row.state) {
        diffs.push(`${key} ${sel}: state ${old.state} -> ${row.state}`)
        continue
      }
      const props = new Set([...Object.keys(old.changed || {}), ...Object.keys(row.changed || {})])
      for (const p of props) {
        const o = (old.changed || {})[p]
        const n = (row.changed || {})[p]
        if (JSON.stringify(o) !== JSON.stringify(n)) {
          diffs.push(`${key} ${sel}: ${p} ${o ? o.join(' -> ') : '(no change)'} => ${n ? n.join(' -> ') : '(no change)'}`)
        }
      }
    }
    for (const sel of bm.keys()) if (!am.has(sel)) diffs.push(`${key} ${sel}: missing from this build`)
  }
  for (const key of Object.keys(base)) if (!out[key]) diffs.push(`${key}: page/width missing from this build`)
  if (!diffs.length) console.log('identical: every hover selector reaches the same values in both builds')
  else {
    for (const d of diffs.slice(0, 200)) console.log('  ' + d)
    console.log(`DIFFERENT: ${diffs.length} hover difference(s)`)
    process.exitCode = 1
  }
}
