// Compares hover states, element by element, between two builds of the site.
//
//   node tests/hover-compare.mjs --save /tmp/hover-before.json
//   node tests/hover-compare.mjs --compare /tmp/hover-before.json
//   node tests/hover-compare.mjs --save out.json --pin-css ':root{--accent:#7c5cff}'
//   node tests/hover-compare.mjs --states --hydrated --save out.json
//     --states puts .work-tab / .timeline-node / .gt into their open states before
//     reading and labels every row stateSource: real | forced.
//
// Start the build first: node tests/static-server.mjs out 4100
//
// Mode A, mandatory for every settled value: transitions and animations are
// disabled by an injected stylesheet before any state is forced or any pointer
// moves, and the read is taken in that state. It is injected once per page, right
// after load and before the first row is touched. The one exception is reading a
// transition or animation property itself, which needs transitions live and no
// state forcing; this script reports no transition values, so it stays in mode A
// throughout, and the settle floor it derives from transitionDuration reads 0
// here for that reason.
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
//   - Fonts: every snapshot waits for document.fonts.ready (capped at 1500ms)
//     before the first read and records the gate as env.fontsGate with
//     env.fontsStatus. A late webfont swap reflows the page, so a read taken
//     before it lands describes a different layout.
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

// Selectors excluded by name, agreed with the leader. Each one styles a value that
// a continuous animation rewrites on every frame, so two captures can never agree
// on it: proven by a same-build double capture, where these rows differed between
// two runs of one build and no other row did. They are recorded in the output with
// `state: 'excluded-continuous-animation'` so the count stays visible.
const MAX_PER_SELECTOR = Number(arg('per-selector', '3'))
// Optional CSS injected into every page before the read, so a known token
// difference can be pinned out of the comparison. The pinned pass is reported
// separately from the full pass; the two are never subtracted from each other.
const PIN_CSS = arg('pin-css', '')

// Mode A, the default for every state read: transitions and animations are
// switched off before the pointer moves, so a read is the end state and not a
// frame time. A read taken with transitions live is not a measurement:
// `.journey-title` carries `transition: color 0.2s`, and a read taken inside that
// window returns the at-rest colour for both builds. `--no-mode-a` exists to
// diagnose a read, never to report one.
const MODE_A = !process.argv.includes('--no-mode-a')
// Two harness modes, labelled on every row. Static aborts scripts: valid for pure
// CSS rows and for state held in the HTML. Hydrated lets the app run and waits for
// it to settle: required for any row whose state is set by JavaScript, because a
// script-aborted page never sets it and the row then reports a state the element
// never has in a browser.
const HYDRATED = process.argv.includes('--hydrated')
// State dimension. Several subjects live in aria-expanded states a hover pass
// never enters: `.work-tab` takes its aria-expanded from React state (a click,
// not a hover), `.timeline-node` flips its own on hover from JavaScript, and
// `.gt.on` is a class the app adds. A rule written for the open tab or the open
// timeline node is therefore never read at all by a hover-only pass, and its
// absence looks exactly like a deleted rule. `--states` puts the page into those
// states before reading and labels every row with where the state came from:
// `real` when the app set it, `forced` when this harness did. A forced row is
// evidence of what the rule computes in that state, not of what a visitor sees on
// that route at rest.
const STATES = process.argv.includes('--states')
const FORCED_ATTR = 'data-harness-state'

// Runs in the page, after hydration and before any read. Only sets state that the
// app itself owns through an attribute or class, so the forced row is the state
// the app would have put the element in, not an invented one.
async function applyStates(page) {
  return page.evaluate((attr) => {
    const done = []
    const tabs = document.querySelectorAll('.work-tab')
    tabs.forEach((el, i) => {
      const open = i === 0
      el.setAttribute('aria-expanded', open ? 'true' : 'false')
      el.setAttribute(attr, 'work-tab:' + (open ? 'expanded' : 'collapsed'))
      done.push('work-tab[' + i + ']=' + (open ? 'expanded' : 'collapsed'))
    })
    document.querySelectorAll('.timeline-node').forEach((el, i) => {
      el.setAttribute('aria-expanded', 'true')
      el.setAttribute(attr, 'timeline-node:expanded')
      done.push('timeline-node[' + i + ']=expanded')
    })
    document.querySelectorAll('.gt').forEach((el, i) => {
      el.classList.add('on')
      el.setAttribute(attr, 'gt:on')
      done.push('gt[' + i + ']=on')
    })
    return done
  }, FORCED_ATTR)
}
const MODE_A_CSS = '#mode-a *, #mode-a *::before, #mode-a *::after { transition: none !important; animation: none !important; }'
// The injected rule has to outrank the sheet, not just the element. `*` is
// specificity (0,0,0) with !important, and an !important declaration on a
// specific selector still wins over it: `.btn .link-arrow{transition:transform
// .25s!important}` kept its transition through mode A, so the arrow was read at
// the first frame of a 4px move and reported as 0px against 4px. An id on the
// root puts the injected rule at (1,0,0), which no class chain can beat.

const EXCLUDED = new Map([
  ['.mq:hover .mqt', 'marquee: the track translate is driven by a running animation, so the value is a frame time'],
  ['.gp-records li:hover .gp-spark', 'spark: rotate and opacity are driven by a running animation, so the value is a frame time'],
])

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
  // `rest` keeps its leading combinator/space, which is what says whether the
  // subject is a descendant of the host (`.btn:hover .arrow`) or the host itself
  // (`.btn:hover:not(.s)`, `body[data-ui] .role:hover`). Trimming it away first is
  // how a host subject came to be read as a missing descendant.
  return { hover, read: rest.trim(), descendant: /^(\s|[>+~])/.test(rest) }
}

async function readStyles(page, { hover, read, descendant }, index) {
  return page.evaluate(
    ({ hover, read, descendant, index, props }) => {
      let hosts
      try {
        hosts = document.querySelectorAll(hover)
      } catch {
        return { invalid: true }
      }
      const host = hosts[index]
      if (!host) return { found: false }
      let el = host
      if (read) {
        // A rule can style a child of the hovered element as `> svg:last-child`,
        // and a leading combinator is not a valid querySelector argument: :scope
        // anchors it to the host. Without this the whole run dies on the first
        // such rule once hover emulation makes it reachable.
        //
        // A `read` with no leading combinator is not a descendant at all: it is
        // either the tail of the hover compound itself (`.btn:hover:not(.s)`
        // leaves `:not(.s)`, which describes the host) or an ancestor guard that
        // the host sits inside (`body[data-ui="identity"] .role:hover` leaves
        // `body[data-ui="identity"]`). Both style the host, so reading a
        // descendant there invented a target and reported it as
        // target-not-found. Read the host instead.
        const trimmed = read.trim()
        if (!descendant) {
          el = host
        } else {
          const scoped = /^[>+~]/.test(trimmed) ? ':scope ' + trimmed : trimmed
          try {
            el = host.querySelector(scoped)
          } catch {
            return { found: true, readFound: false }
          }
        }
      }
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
    { hover, read, descendant, index, props: PROPS },
  )
}

// What the elements actually were at the moment of the read. Recorded on every
// row that reaches an element, so no row needs a separate DOM read later to say
// which state it measured.
async function readHostState(page, { hover, read }, index) {
  return page.evaluate(
    ({ hover, read, index, attr }) => {
      let hosts
      try {
        hosts = document.querySelectorAll(hover)
      } catch {
        return { invalid: true }
      }
      const host = hosts[index]
      if (!host) return { found: false }
      // Same :scope anchor as readStyles: a rule may style a child combinator of
      // the host, and a leading combinator is not a valid querySelector argument.
      let target = host
      if (read) {
        const scoped = /^[>+~]/.test(read.trim()) ? ':scope ' + read.trim() : read
        try {
          target = host.querySelector(scoped)
        } catch {
          target = null
        }
      }
      return {
        found: true,
        // Where the state came from, so no reader has to guess whether an
        // aria-expanded value was the app's or this harness's.
        stateForced: host.hasAttribute(attr) || !!host.closest('[' + attr + ']'),
        ariaExpanded: host.getAttribute('aria-expanded'),
        hostHover: host.matches(':hover'),
        hostFocusVisible: host.matches(':focus-visible'),
        targetHover: target ? target.matches(':hover') : null,
        targetFocusVisible: target ? target.matches(':focus-visible') : null,
      }
    },
    { hover, read, index, attr: FORCED_ATTR },
  )
}

// Waits out the transition the hovered element declares, with a hard cap so a
// stuck or infinite transition cannot hang the run. Reading the end state is the
// difference between a real change and a mid-transition number.
async function settleTransition(page, { hover, read }, cap = 2500) {
  // Under mode A no element declares a transition, so there is nothing to wait
  // out: the wait exists to read an end state, and mode A makes every read one.
  if (MODE_A) return 0
  const ms = await page.evaluate(
    ({ hover, read, cap }) => {
      const host = document.querySelector(hover)
      const el = host && (read ? host.querySelector(read) : host)
      if (!el) return 0
      const cs = getComputedStyle(el)
      const durations = cs.transitionDuration.split(',').map((d) => parseFloat(d) * 1000 || 0)
      const delays = cs.transitionDelay.split(',').map((d) => parseFloat(d) * 1000 || 0)
      const longest = Math.max(...durations.map((d, i) => d + (delays[i] || 0)))
      // Floor of 1.5s whenever the element declares any transition: a read taken
      // 450ms into a 300ms background transition returns the at-rest colour,
      // which is neither state and reads as a difference between two builds.
      const floor = longest > 0 ? 1500 : 120
      return Math.min(Math.max(longest + 100, floor), cap)
    },
    { hover, read, cap },
  )
  if (ms > 0) await new Promise((r) => setTimeout(r, ms))
  return ms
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
    // A hover-capable pointer has to be emulated or every hover rule behind a
    // capability query is inert: this headless Chrome reports hover:none and
    // pointer:coarse by default, so `@media (hover: hover)` never matched and no
    // row measured a hover-capability rule. The blink settings below set the
    // primary and available hover/pointer types without touching viewport media
    // queries, which CDP Emulation.setEmulatedMedia did break (a (min-width:760px)
    // rule then reported as applying at innerWidth 390).
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--hide-scrollbars',
      '--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4',
    ],
  })
  const page = await browser.newPage()
  await page.setRequestInterception(true)
  page.on('request', (req) => {
    const type = req.resourceType()
    // The Discord widget is an async fetch that changes page height by up to
    // 76.8px at 390 and about 5px at 1280, and it lands whenever it lands: two
    // passes over the same build then disagree on every box below it and each
    // difference is read as a styling change. It is blocked by name rather than
    // by resource type because it arrives as an ordinary script/XHR, and every
    // row records whether the block was on so no reader has to guess which
    // instrument produced a height or a footer-geometry number.
    const discord = /discord(app)?\.(com|gg|net)/i.test(req.url())
    const blocked = discord || type === 'image' || type === 'media' || type === 'font' || (!HYDRATED && type === 'script')
    if (blocked) req.abort()
    else req.continue()
  })
  const out = {}
  const stats = []
  for (const width of WIDTHS) {
    await page.setViewport({ width, height: 900 })
    for (const path of PAGES) {
      await page.goto(BASE + path, { waitUntil: 'load', timeout: 30000 })
      if (PIN_CSS) await page.addStyleTag({ content: PIN_CSS })
      if (MODE_A) {
        await page.evaluate(() => { document.documentElement.id = 'mode-a' })
        await page.addStyleTag({ content: MODE_A_CSS })
      }
      // Fonts gate. A webfont that swaps in after load reflows the page and moves
      // every box under the pointer, so a read taken before it lands is a read of a
      // different layout: two harnesses can report the same build tens of pixels
      // apart and both be honest. The gate is document.fonts.ready, capped so a
      // font that never resolves cannot hang the pass, recorded on every row as
      // env.fontsGate. A page-height difference is a smoke alarm for that, never
      // evidence of a styling change on its own.
      const fontsGate = await page.evaluate(() => Promise.race([
        document.fonts ? document.fonts.ready.then(() => 'document.fonts.ready') : Promise.resolve('no-fonts-api'),
        new Promise((r) => setTimeout(() => r('capped-1500ms'), 1500)),
      ]).catch(() => 'error'))
      await settle(page)
      if (HYDRATED) await settle(page, 4000)
      const env = await page.evaluate(() => ({
        discordBlocked: true,
        innerWidth: window.innerWidth,
        tabletUp: matchMedia('(min-width: 760px)').matches,
        hoverMedia: matchMedia('(hover: hover)').matches,
        pointerFine: matchMedia('(pointer: fine)').matches,
        fontsStatus: document.fonts ? document.fonts.status : 'no-fonts-api',
      }))
      env.fontsGate = fontsGate
      const statesApplied = STATES ? await applyStates(page) : null
      if (STATES) env.statesApplied = statesApplied
      const rules = await page.evaluate(collectHoverRules)
      const rows = []
      for (const rule of rules) {
        const parts = splitList(rule.selector).filter((p) => p.includes(':hover'))
        for (const part of parts) {
          const sel = splitSelector(part)
          if (!sel) {
            rows.push({ selector: part, index: 0, media: rule.media, mediaMatched: false, state: 'hover-inside-functional-pseudo', modeA: MODE_A, readMode: 'none' })
            continue
          }
          const mediaMatched = rule.media
            ? await page.evaluate((m) => matchMedia(m).matches, rule.media)
            : true
          if (EXCLUDED.has(part)) {
            rows.push({ selector: part, index: 0, media: rule.media, mediaMatched, state: 'excluded-continuous-animation', reason: EXCLUDED.get(part), modeA: MODE_A, readMode: 'none' })
            continue
          }
          if (!mediaMatched) {
            // The rule's own media query excludes this width, so the browser will
            // not apply it here however the pointer moves. Recorded, not hovered.
            rows.push({ selector: part, index: 0, media: rule.media, mediaMatched, state: 'media-not-matched', modeA: MODE_A, readMode: 'none' })
            continue
          }
          // Up to three elements per selector: a rule can behave differently on
          // its second or later match, and stopping at the first hid that.
          const count = await page.evaluate((h) => document.querySelectorAll(h).length, sel.hover)
          for (let index = 0; index < Math.min(MAX_PER_SELECTOR, count); index++) {
          // Un-hover first and wait the same transition out, or the "before" read
          // catches the previous element's transition mid-flight and two builds
          // disagree on a number that is only a frame time.
          await page.mouse.move(0, 0)
          const settleBefore = await settleTransition(page, sel)
          const before = await readStyles(page, sel, index)
          if (before.invalid) {
            rows.push({ selector: part, index: 0, media: rule.media, mediaMatched, state: 'invalid-selector', modeA: MODE_A, readMode: 'none' })
            continue
          }
          if (!before.found || before.readFound === false) {
            rows.push({
              selector: part,
              index: 0,
              media: rule.media,
              mediaMatched,
              state: before.found ? 'target-not-found' : 'no-match',
              modeA: MODE_A,
              readMode: 'none',
              hostState: await readHostState(page, sel, 0),
            })
            continue
          }
          // Hover the element at THIS index, not the first match: hovering index 0
          // and reading index 1 reports a hover state the element never had.
          const handles = await page.$$(sel.hover)
          const handle = handles[index]
          try {
            if (!handle) throw new Error('no handle')
            await handle.hover()
          } catch (error) {
            rows.push({
              selector: part,
              index,
              media: rule.media,
              mediaMatched,
              state: 'hover-failed',
              error: String((error && error.message) || error).slice(0, 200),
              modeA: MODE_A,
              readMode: 'real-pointer',
              hostState: await readHostState(page, sel, index),
            })
            continue
          }
          const landed = await page.evaluate(({ hover, index }) => {
            const host = document.querySelectorAll(hover)[index]
            return host ? host.matches(':hover') : false
          }, { hover: sel.hover, index })
          if (!landed) {
            rows.push({
              selector: part,
              index,
              media: rule.media,
              mediaMatched,
              state: 'hover-not-landed',
              modeA: MODE_A,
              readMode: 'real-pointer',
              hostState: await readHostState(page, sel, index),
            })
            continue
          }
          const settleAfter = await settleTransition(page, sel)
          const after = await readStyles(page, sel, index)
          const changed = {}
          for (const p of PROPS) {
            if (before.values[p] !== after.values[p]) changed[p] = [before.values[p], after.values[p]]
          }
          rows.push({
            selector: part,
            index,
            media: rule.media,
            mediaMatched,
            state: 'hovered',
            tag: before.tag,
            box: before.box,
            settleMs: { before: settleBefore, after: settleAfter },
            // real-pointer: the state came from the pointer, not from an injected
            // class or a CDP override. modeA: transitions were off for both reads.
            readMode: 'real-pointer',
            modeA: MODE_A,
            hostState: await readHostState(page, sel, index),
            changed,
          })
          }
        }
      }
      out[`${path}@${width}`] = rows.map((r) => ({
        ...r,
        harness: HYDRATED ? 'hydrated' : 'static',
        // real = the app set this element's state; forced = --states did.
        stateSource: r.hostState && r.hostState.stateForced ? 'forced' : 'real',
        env,
      }))
      const hovered = rows.filter((r) => r.state === 'hovered').length
      const moved = rows.filter((r) => r.state === 'hovered' && Object.keys(r.changed).length).length
      stats.push(`${path}@${width}: ${rows.length} hover selectors, ${hovered} hovered, ${moved} changed a value`)
      // Progressive save. A pass over every page at both widths runs longer than
      // one shell call is allowed, and a pass killed at the timeout used to lose
      // every snapshot it had already taken. Writing after each page/width keeps
      // finished snapshots on disk, so the remainder can be taken in a second run
      // and merged, instead of restarting the whole pass.
      if (SAVE) writeFileSync(SAVE, JSON.stringify(out))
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

const tally = {}
for (const rows of Object.values(out)) for (const r of rows) tally[r.state] = (tally[r.state] || 0) + 1
const unique = new Set()
for (const rows of Object.values(out)) for (const r of rows) unique.add(r.selector)
console.log(`coverage: ${unique.size} unique :hover selectors in the stylesheets, ${Object.values(out).reduce((n, r) => n + r.length, 0)} rows over ${Object.keys(out).length} page/width snapshots`)
for (const [state, n] of Object.entries(tally).sort((a, b) => b[1] - a[1])) console.log(`  ${state}: ${n}`)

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
    const bySel = (rows) => new Map(rows.map((r) => [`${r.selector}#${r.index || 0}`, r]))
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
    console.log('Before calling any row a finding, name the winning rule for it with the cascade read:')
    console.log('  node tests/hover-winner.mjs <base-url>   (edit its TARGETS to the differing rows)')
    console.log('A finding without a named winning rule, its file, its line and its specificity is not a finding.')
    process.exitCode = 1
  }
}
