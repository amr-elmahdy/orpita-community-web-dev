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
const WIDTHS = [390, 1280]
const PROPS = [
  'color', 'background-color', 'background-image', 'background-clip', 'border-top-width',
  'border-top-style', 'border-top-color', 'border-right-color', 'border-bottom-color',
  'border-left-color', 'border-top-left-radius', 'border-bottom-right-radius', 'box-shadow',
  'text-shadow', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height',
  'letter-spacing', 'text-transform', 'text-decoration-line', 'display', 'position', 'top',
  'right', 'bottom', 'left', 'z-index', 'opacity', 'visibility', 'transform', 'overflow-x',
  'overflow-y', 'gap', 'padding-top', 'padding-left', 'margin-top', 'flex-direction',
  'justify-content', 'align-items', 'grid-template-columns', 'backdrop-filter', 'filter',
  '-webkit-text-fill-color', 'pointer-events', 'cursor',
]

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
      await page.evaluate(() => new Promise((r) => setTimeout(r, 120)))
      const rows = await page.evaluate((props) => {
        const els = Array.from(document.querySelectorAll('body *'))
        const list = []
        els.forEach((el, i) => {
          const cls = el.getAttribute('class') || ''
          if (!cls && !el.id) return
          // the Discord widget runs its own scripted cycle; its state is time, not CSS
          if (el.closest('.of-dc')) return
          const cs = getComputedStyle(el)
          const parts = []
          for (const p of props) parts.push(p + ':' + cs.getPropertyValue(p))
          list.push([i, el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls ? '.' + cls.split(/\s+/).join('.') : ''), parts.join('|')])
        })
        return list
      }, PROPS)
      out[path + '@' + width] = rows
    }
  }
  await browser.close()
  return out
}

const current = await snapshot()
if (SAVE) {
  writeFileSync(SAVE, JSON.stringify(current))
  const n = Object.values(current).reduce((a, r) => a + r.length, 0)
  console.log(`saved ${Object.keys(current).length} page snapshots, ${n} styled elements, to ${SAVE}`)
} else {
  const before = JSON.parse(readFileSync(COMPARE, 'utf8'))
  let diffs = 0
  for (const key of Object.keys(before)) {
    if ((current[key] || []).length !== before[key].length) {
      console.log(`${key}: element count ${before[key].length} -> ${(current[key] || []).length}, the page did not render`)
      diffs += 1
      continue
    }
    const a = new Map(before[key].map(([i, sel, v]) => [i, [sel, v]]))
    const b = new Map(current[key].map(([i, sel, v]) => [i, [sel, v]]))
    for (const [i, [sel, va]] of a) {
      const other = b.get(i)
      if (!other) continue
      const [sel2, vb] = other
      if (va === vb) continue
      const pa = va.split('|'), pb = vb.split('|')
      const changed = pa.map((x, k) => (x === pb[k] ? null : [x, pb[k]])).filter(Boolean)
      if (!changed.length) continue
      diffs += changed.length
      console.log(`${key} #${i} ${sel}`)
      for (const [x, y] of changed) console.log(`    ${x}  ->  ${y}`)
    }
  }
  console.log(diffs === 0 ? 'identical: every element computes the same values' : `DIFFERENT: ${diffs} declaration(s) changed`)
  process.exit(diffs === 0 ? 0 : 1)
}
