// Reports, for a hovered element, which rule actually wins a property, with the
// specificity the browser itself reports, plus the computed value and (for a
// background) what is painted behind the element.
//
//   node tests/hover-winner.mjs http://localhost:4100
//   node tests/hover-winner.mjs http://localhost:4100 '/en/|.role,/en/about/|.ab-li'
//
// Start the build first: node tests/static-server.mjs out 4100
//
// Why CDP: the cascade answer has to come from the browser's own matched-rule
// list (CSS.getMatchedStylesForNode), not from reasoning over selectors. The
// build's CSS is minified, so the rule's range.startLine is always 1; the source
// file is found by matching the selector text in the tree at that commit.
// Targets are the rows hover-compare flagged; edit the TARGETS list for others.
import puppeteer from 'puppeteer-core'
const base = process.argv[2]
const PROPS = ['background', 'background-color', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color']
const argTargets = process.argv[3]
const targets = argTargets
  ? argTargets.split(',').map((t) => {
      const [page, hover] = t.split('|')
      return { page, hover, read: null, label: hover }
    })
  : [
      { page: '/en/', hover: '.hero9 .h9-acts .btn', read: null, label: 'hero-btn' },
      { page: '/en/about/', hover: '.ab-li', read: null, label: 'ab-li' },
    ]
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'] })
const p = await b.newPage()
const client = await p.createCDPSession()
await client.send('DOM.enable'); await client.send('CSS.enable')
await p.setRequestInterception(true)
p.on('request', (r) => { const t = r.resourceType(); if (['image','media','font','script'].includes(t)) r.abort(); else r.continue() })
for (const width of [390, 1280]) {
  await p.setViewport({ width, height: 900 })
  for (const t of targets) {
    await p.goto(base + t.page, { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 700))
    const box = await p.evaluate((sel) => {
      const el = document.querySelector(sel); if (!el) return null
      el.scrollIntoView({ block: 'center', behavior: 'instant' })
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2
      const top = document.elementFromPoint(cx, cy)
      return { x: cx, y: cy, top: top ? top.tagName.toLowerCase() + '.' + (typeof top.className === 'string' ? top.className.trim().split(/\s+/).join('.') : '') : null, inEl: top ? (el.contains(top) || top === el) : false }
    }, t.hover)
    if (!box) { console.log(`${base} ${t.label}@${width}: element not found`); continue }
    await new Promise(r => setTimeout(r, 250))
    await p.mouse.move(box.x, box.y); await new Promise(r => setTimeout(r, 500))
    let hovered = await p.evaluate((sel) => document.querySelector(sel).matches(':hover'), t.hover)
    if (!hovered) {
      const h = await p.$(t.hover)
      try { await h.hover() } catch {}
      await new Promise(r => setTimeout(r, 500))
      hovered = await p.evaluate((sel) => document.querySelector(sel).matches(':hover'), t.hover)
    }
    if (!hovered) console.log(`${base} ${t.label}@${width}: HOVER-NOT-LANDED point=(${Math.round(box.x)},${Math.round(box.y)}) topAtPoint=${box.top} pointInsideElement=${box.inEl}`)
    const state = await p.evaluate((sel) => {
      const el = document.querySelector(sel)
      const cs = getComputedStyle(el)
      let behind = null, n = el.parentElement
      while (n) {
        const c = getComputedStyle(n).backgroundColor
        if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') { behind = { tag: n.tagName.toLowerCase() + '.' + (typeof n.className === 'string' ? n.className.trim().split(/\s+/).join('.') : ''), bg: c }; break }
        n = n.parentElement
      }
      return { hovered: el.matches(':hover'), computed: Object.fromEntries(['background-color','border-top-color'].map(k => [k, cs.getPropertyValue(k)])), ownBg: cs.backgroundColor, behind }
    }, t.hover)
    const { root } = await client.send('DOM.getDocument', { depth: 0 })
    const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector: t.hover })
    const ms = await client.send('CSS.getMatchedStylesForNode', { nodeId })
    const rows = []
    for (const m of ms.matchedCSSRules || []) {
      const sel = (m.rule.selectorList?.selectors || []).map(s => s.text).join(', ')
      const spec = m.rule.selectorList?.selectors?.[0]?.specificity
      const props = (m.rule.style?.cssProperties || []).filter(pr => PROPS.includes(pr.name))
      if (!props.length) continue
      rows.push({
        selector: sel,
        origin: m.rule.origin,
        specificity: spec ? `${spec.a},${spec.b},${spec.c}` : null,
        line: m.rule.style?.range?.startLine + 1,
        props: props.map(pr => `${pr.name}: ${pr.value}${pr.important ? ' !important' : ''}`),
      })
    }
    console.log(`\n### ${base} ${t.label}@${width} hovered=${state.hovered}`)
    console.log('computed:', JSON.stringify(state.computed))
    if (t.label === 'ab-li') console.log('ownBg:', state.ownBg, '| painted behind:', JSON.stringify(state.behind))
    rows.forEach((r, i) => console.log(`  [${i}] ${r.selector}  spec(${r.specificity}) line ${r.line} ${r.origin} :: ${r.props.join(' ; ')}`))
  }
}
await b.close()
