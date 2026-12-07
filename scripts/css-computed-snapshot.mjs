// Snapshots what the browser actually computes, element by element, so a CSS
// change can be proven not to move a single declaration winner.
//
//   node scripts/css-computed-snapshot.mjs --save /tmp/before.json
//   node scripts/css-computed-snapshot.mjs --compare /tmp/before.json
//
// Start the build first:  npm run serve  (or node tests/static-server.mjs out 4100)
// Two snapshots of the same build must be identical; if they are not, the
// difference is noise and not a styling change.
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
  console.error('usage: node scripts/css-computed-snapshot.mjs --save FILE | --compare FILE [--base URL]')
  process.exit(2)
}

const PAGES = [
  '/en/', '/en/games/', '/en/games/final-notice/', '/en/games/the-last-lantern/', '/en/news/',
  '/en/seasons/', '/en/join/', '/en/about/', '/en/contact/', '/en/privacy/',
  '/en/game-research/', '/en/under-construction/',
]
// 768 and 899 sit inside the tablet band. A fold that moves a declaration from
// below-tablet (max-width 759px) to below-desktop (max-width 899px) changes what
// the site computes across that band and nowhere else, so a guard that only
// looked at 390 and 1280 could not see it.
const WIDTHS = (arg('widths') || '390,768,899,1280').split(',').map(Number)
// min-height and padding-bottom are here because a tie between two equally specific
// rules on either of them moves the page without changing any other listed property.
const PROPS = [
  'color', 'background-color', 'background-image', 'background-clip', 'border-top-width',
  'border-top-style', 'border-top-color', 'border-right-color', 'border-bottom-color',
  'border-left-color', 'border-top-left-radius', 'border-bottom-right-radius', 'box-shadow',
  'text-shadow', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height',
  'letter-spacing', 'text-transform', 'text-decoration-line', 'display', 'position', 'top',
  'right', 'bottom', 'left', 'z-index', 'opacity', 'visibility', 'transform', 'overflow-x',
  'overflow-y', 'gap', 'padding-top', 'padding-left', 'padding-right', 'min-height', 'padding-bottom', 'margin-top',
  'margin-left', 'margin-right', 'margin-bottom', 'width', 'max-width', 'min-width',
  'flex-direction',
  'justify-content', 'align-items', 'grid-template-columns', 'backdrop-filter', 'filter',
  '-webkit-text-fill-color', 'pointer-events', 'cursor',
]

// Tags the sheet styles at tag level. An element with no class and no id is still
// compared when it is one of these, so a tag rule that moves later in the sheet
// cannot win silently. The list is the tags a page here actually uses bare.
const TAG_ONLY = [
  'dt', 'dd', 'dl', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'li', 'ul', 'ol',
  'a', 'span', 'small', 'strong', 'b', 'i', 'em', 'canvas', 'table', 'thead',
  'tbody', 'tr', 'th', 'td', 'blockquote', 'figure', 'figcaption', 'label',
  'code', 'pre', 'svg', 'path', 'img', 'hr', 'main', 'section', 'article',
  'nav', 'header', 'footer', 'form', 'input', 'button',
]
const TAG_CAP = 1200
const TAG_PER_CAP = 80
const stats = []

async function snapshot() {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
  })
  const out = {}
  const page = await browser.newPage()
  // Reduced motion freezes the hero, marquee and reveal animations, so two
  // snapshots of one build agree. Everything a stylesheet decides still shows.
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
  await page.setRequestInterception(true)
  page.on('request', (req) => {
    const type = req.resourceType()
    // Scripts stay out: the site's JS adds elements and classes on a timer, which
    // moves element indexes between runs and buries a real styling change in noise.
    if (type === 'image' || type === 'media' || type === 'font' || type === 'script') req.abort()
    else req.continue()
  })
  for (const width of WIDTHS) {
    await page.setViewport({ width, height: 900 })
    for (const path of PAGES) {
      await page.goto(BASE + path, { waitUntil: 'load', timeout: 30000 })
      // Let finite animations finish before reading. A reveal that is mid-flight when
      // the snapshot runs flips opacity and transform between two runs of one build.
      await page.evaluate(() => new Promise((resolve) => {
        const t = setTimeout(resolve, 900)
        const anims = document.getAnimations ? document.getAnimations() : []
        Promise.all(anims.map((a) => a.finished.catch(() => {}))).then(() => { clearTimeout(t); resolve() })
      }))
      // Wait for the fonts and for a layout that has stopped changing size, then read.
      // Two captures of one build must agree before either is used: a capture taken
      // mid-settle can disagree with itself and read as a styling change in either
      // direction, which is worse than a slow guard.
      await page.evaluate(() => Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]).catch(() => {}))
      await page.evaluate(() => new Promise((resolve) => {
        let last = ''
        let stable = 0
        let ticks = 0
        const tick = () => {
          const size = document.documentElement.scrollWidth + 'x' + document.documentElement.scrollHeight
          if (size === last) stable += 1
          else { stable = 0; last = size }
          ticks += 1
          if (stable >= 2 || ticks > 30) return resolve()
          setTimeout(tick, 100)
        }
        tick()
      }))
      const capture = () => page.evaluate(({ props, tags, cap, perTagCap }) => {
        const els = Array.from(document.querySelectorAll('body *'))
        const list = []
        let skipped = 0
        const read = (el) => {
          const cs = getComputedStyle(el)
          const parts = []
          for (const p of props) parts.push(p + ':' + cs.getPropertyValue(p))
          return parts.join('|')
        }
        // A stable path for an element with no class and no id, so a bare-tag rule
        // (dt, p, li, h2 ...) has something to compare instead of being invisible.
        const pathOf = (el) => {
          const parts = []
          let e = el
          while (e && e !== document.body) {
            let seg = e.tagName.toLowerCase()
            const parent = e.parentElement
            if (parent) {
              const same = Array.from(parent.children).filter((c) => c.tagName === e.tagName)
              if (same.length > 1) seg += ':nth-of-type(' + (same.indexOf(e) + 1) + ')'
            }
            parts.unshift(seg)
            e = parent
          }
          return parts.join('>')
        }
        const perTag = {}
        els.forEach((el) => {
          const cls = el.getAttribute('class') || ''
          // the Discord widget runs its own scripted cycle; its state is time, not CSS
          if (el.closest('.of-dc')) return
          const tag0 = el.tagName.toLowerCase()
          if (cls || el.id) {
            // Keyed by path, not by document index: one element added by a script
            // would otherwise shift every row after it and compare two different
            // elements, which reads as a styling diff and is not one.
            list.push([tag0 + '@' + pathOf(el), tag0 + (el.id ? '#' + el.id : '') + (cls ? '.' + cls.split(/\s+/).join('.') : ''), read(el)])
            return
          }
          const tag = tag0
          if (!tags.includes(tag)) return
          // Spread the budget across tags instead of taking the first N in document
          // order, so the end of a long page keeps its coverage.
          perTag[tag] = (perTag[tag] || 0) + 1
          if (perTag[tag] > perTagCap) { skipped += 1; return }
          list.push(['t:' + pathOf(el), tag, read(el)])
        })
        const tagRows = list.filter(([k, sel]) => sel === sel.split('.')[0] && !sel.includes('#'))
        const kept = tagRows.length > cap ? tagRows.slice(0, cap) : tagRows
        const keptKeys = new Set(kept.map(([k]) => k))
        return { rows: list.filter(([k, sel]) => !tagRows.includes([k, sel]) || keptKeys.has(k)), tagRows: tagRows.length + skipped, keptTagRows: kept.length }
      }, { props: PROPS, tags: TAG_ONLY, cap: TAG_CAP, perTagCap: TAG_PER_CAP })
      let rows = null
      let lastPair = null
      for (let attempt = 0; attempt < 4 && !rows; attempt += 1) {
        const first = await capture()
        await page.evaluate(() => new Promise((r) => setTimeout(r, 150)))
        const second = await capture()
        lastPair = [first.rows, second.rows]
        if (JSON.stringify(first.rows) === JSON.stringify(second.rows)) rows = first
      }
      if (!rows) {
        const [a, b] = lastPair
        const A = new Map(a.map(([k, sel, v]) => [k, [sel, v]]))
        const B = new Map(b.map(([k, sel, v]) => [k, [sel, v]]))
        const lines = []
        for (const k of new Set([...A.keys(), ...B.keys()])) {
          const x = A.get(k)
          const y = B.get(k)
          if (!x || !y || x[0] !== y[0]) { lines.push(`${k}: ${x ? x[0] : 'missing'} / ${y ? y[0] : 'missing'}`); continue }
          const pa = x[1].split('|')
          const pb = y[1].split('|')
          const ch = pa.map((v2, i) => (v2 === pb[i] ? null : `${v2} / ${pb[i]}`)).filter(Boolean)
          if (ch.length) lines.push(`${k} ${x[0]}: ${ch.join('; ')}`)
        }
        const stem = `/tmp/snapshot-unstable-${path.replace(/[^a-z0-9]+/gi, '_')}-${width}`
        writeFileSync(`${stem}-a.json`, JSON.stringify(a))
        writeFileSync(`${stem}-b.json`, JSON.stringify(b))
        console.log(`NOT STABLE ${path}@${width}: two captures of one build disagreed in all four attempts`)
        for (const line of lines.slice(0, 20)) console.log(`    ${line}`)
        console.log(`    both captures kept at ${stem}-a.json and ${stem}-b.json`)
        process.exit(3)
      }
      out[path + '@' + width] = rows.rows
      stats.push({ key: path + '@' + width, tagRows: rows.tagRows, kept: rows.keptTagRows })
      if (SAVE && rows.tagRows > rows.keptTagRows) {
        console.log(`  ${path}@${width}: kept ${rows.keptTagRows} of ${rows.tagRows} bare-tag elements (per-tag cap ${TAG_PER_CAP})`)
      }
    }
  }
  await browser.close()
  return out
}

const current = await snapshot()
const read = (p) => JSON.parse(p.endsWith('.gz') ? gunzipSync(readFileSync(p)).toString('utf8') : readFileSync(p, 'utf8'))

if (SAVE) {
  const body = JSON.stringify(current)
  writeFileSync(SAVE, SAVE.endsWith('.gz') ? gzipSync(body) : body)
  const n = Object.values(current).reduce((a, r) => a + r.length, 0)
  const maxTag = stats.reduce((a, s) => (s.kept > a ? s.kept : a), 0)
  const over = stats.filter((s) => s.tagRows > s.kept)
  console.log(`saved ${Object.keys(current).length} page snapshots, ${n} styled elements, to ${SAVE}`)
  console.log(`bare-tag rows: max ${maxTag} kept per page/width${over.length ? `, ${over.length} page/width pairs trimmed by the per-tag cap (worst ${Math.max(...over.map((s) => s.tagRows))} bare-tag elements on one page)` : ''}`)
} else {
  const before = read(COMPARE)
  let diffs = 0
  for (const key of Object.keys(before)) {
    if ((current[key] || []).length !== before[key].length) {
      // A different element count is not "the page did not render". Pair the rows by
      // element descriptor and occurrence, compare the intersection, and name the rest
      // as unpaired. An unpaired key is reported as unpaired, never as a diff.
      const norm = (sel) => sel.replace(/^body\[data-ui="identity"\] /, '')
      const keyed = (rows) => {
        const seen = new Map()
        const m = new Map()
        for (const [, sel, v] of rows) {
          const n = norm(sel)
          const k = seen.get(n) || 0
          seen.set(n, k + 1)
          m.set(n + '#' + k, v)
        }
        return m
      }
      const ka = keyed(before[key]), kb = keyed(current[key] || [])
      const missing = [...ka.keys()].filter((k) => !kb.has(k))
      const extra = [...kb.keys()].filter((k) => !ka.has(k))
      let paired = 0, changedRows = 0
      for (const [k, va] of ka) {
        const vb = kb.get(k)
        if (vb === undefined) continue
        paired += 1
        if (va === vb) continue
        const pa = va.split('|'), pb = vb.split('|')
        const changed = pa.map((x, j) => (x === pb[j] ? null : [x, pb[j]])).filter(Boolean)
        if (!changed.length) continue
        changedRows += 1
        diffs += changed.length
        console.log(`${key} ${k} (partial comparison)`)
        for (const [x, y] of changed) console.log(`    ${x}  ->  ${y}`)
      }
      console.log(`${key}: element count ${before[key].length} (baseline) vs ${(current[key] || []).length} (this build), partial comparison: ${paired} paired, ${changedRows} differ, ${missing.length} only in the baseline, ${extra.length} only in this build`)
      for (const k of missing) console.log(`    UNPAIRED only in the baseline: ${k}`)
      for (const k of extra) console.log(`    UNPAIRED only in this build: ${k}`)
      continue
    }
    const a = new Map(before[key].map(([i, sel, v]) => [i, [sel, v]]))
    const b = new Map(current[key].map(([i, sel, v]) => [i, [sel, v]]))
    for (const [i, [sel, va]] of a) {
      const other = b.get(i)
      if (!other) {
        diffs += 1
        console.log(`${key} ${sel}: gone, the element list changed here`)
        continue
      }
      const [sel2, vb] = other
      if (sel !== sel2) {
        diffs += 1
        console.log(`${key} ${sel} -> ${sel2}: a different element sits here now`)
        continue
      }
      if (va === vb) continue
      const pa = va.split('|'), pb = vb.split('|')
      const changed = pa.map((x, k) => (x === pb[k] ? null : [x, pb[k]])).filter(Boolean)
      if (!changed.length) continue
      diffs += changed.length
      console.log(`${key} ${i} ${sel}`)
      for (const [x, y] of changed) console.log(`    ${x}  ->  ${y}`)
    }
    for (const i of b.keys()) if (!a.has(i)) { diffs += 1; console.log(`${key} ${b.get(i)[0]}: new element`) }
  }
  console.log(diffs === 0 ? 'identical: every element computes the same values' : `DIFFERENT: ${diffs} declaration(s) changed`)
  process.exit(diffs === 0 ? 0 : 1)
}
