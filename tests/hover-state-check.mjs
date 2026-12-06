// Reads the hero button's cascade at three moments (right after load, after the
// page settles, and after a reload) and logs the page theme attributes, the
// element's own class list, the winning rule with specificity, and the computed
// background and border. Built to answer whether a hover difference is page
// state or measurement noise.
//
//   node tests/hover-state-check.mjs http://localhost:4100
import puppeteer from 'puppeteer-core'
const base = process.argv[2]
const PROPS = ['background', 'background-color', 'border-top-color']
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'] })
const p = await b.newPage()
const client = await p.createCDPSession()
await client.send('DOM.enable'); await client.send('CSS.enable')
await p.setViewport({ width: 1280, height: 900 })

async function readHero(label) {
  const box = await p.evaluate(() => {
    const el = document.querySelector('.hero9 .h9-acts .btn'); if (!el) return null
    el.scrollIntoView({ block: 'center', behavior: 'instant' })
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  })
  if (!box) { console.log(`${label}: no hero button`); return }
  await p.mouse.move(box.x, box.y); await new Promise(r => setTimeout(r, 1600))
  const state = await p.evaluate(() => {
    const el = document.querySelector('.hero9 .h9-acts .btn')
    const cs = getComputedStyle(el)
    const attrs = {}
    for (const a of document.body.attributes) attrs['body:' + a.name] = a.value
    for (const a of document.documentElement.attributes) attrs['html:' + a.name] = a.value
    return {
      cls: typeof el.className === 'string' ? el.className : '(svg)',
      hovered: el.matches(':hover'),
      bg: cs.backgroundColor, border: cs.borderTopColor,
      attrs,
    }
  })
  const { root } = await client.send('DOM.getDocument', { depth: 0 })
  const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector: '.hero9 .h9-acts .btn' })
  const ms = await client.send('CSS.getMatchedStylesForNode', { nodeId })
  const rules = []
  for (const m of ms.matchedCSSRules || []) {
    const props = (m.rule.style?.cssProperties || []).filter(pr => PROPS.includes(pr.name))
    if (!props.length) continue
    const sel = (m.rule.selectorList?.selectors || []).map(s => s.text).join(', ')
    const spec = m.rule.selectorList?.selectors?.[0]?.specificity
    rules.push(`${sel} spec(${spec ? `${spec.a},${spec.b},${spec.c}` : '?'}) :: ${props.map(pr => `${pr.name}: ${pr.value}${pr.important ? ' !important' : ''}`).join(' ; ')}`)
  }
  console.log(`\n== ${label}`)
  console.log('class:', state.cls, '| hovered:', state.hovered)
  console.log('attrs:', JSON.stringify(state.attrs))
  console.log('computed bg:', state.bg, '| border:', state.border)
  rules.forEach((r, i) => console.log(`  [${i}] ${r}`))
}

await p.goto(base + '/en/', { waitUntil: 'domcontentloaded' })
await readHero('1. immediately after domcontentloaded')
await p.waitForNetworkIdle({ idleTime: 500, timeout: 10000 }).catch(() => {})
await new Promise(r => setTimeout(r, 2000))
await readHero('2. after network idle + 2s')
await p.reload({ waitUntil: 'load' })
await p.waitForNetworkIdle({ idleTime: 500, timeout: 10000 }).catch(() => {})
await new Promise(r => setTimeout(r, 2000))
await readHero('3. after reload, settled')

// .ab-card:hover box-shadow cascade
await p.goto(base + '/en/about/', { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 1200))
const cardBox = await p.evaluate(() => {
  const el = document.querySelector('.ab-card'); if (!el) return null
  el.scrollIntoView({ block: 'center', behavior: 'instant' })
  const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
})
if (cardBox) {
  await p.mouse.move(cardBox.x, cardBox.y); await new Promise(r => setTimeout(r, 1600))
  const cardState = await p.evaluate(() => {
    const el = document.querySelector('.ab-card')
    const cs = getComputedStyle(el)
    return { hovered: el.matches(':hover'), shadow: cs.boxShadow }
  })
  const { root } = await client.send('DOM.getDocument', { depth: 0 })
  const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector: '.ab-card' })
  const ms = await client.send('CSS.getMatchedStylesForNode', { nodeId })
  console.log(`\n== .ab-card@1280 hovered=${cardState.hovered} box-shadow=${cardState.shadow}`)
  for (const m of ms.matchedCSSRules || []) {
    const props = (m.rule.style?.cssProperties || []).filter(pr => pr.name === 'box-shadow')
    if (!props.length) continue
    const sel = (m.rule.selectorList?.selectors || []).map(s => s.text).join(', ')
    const spec = m.rule.selectorList?.selectors?.[0]?.specificity
    console.log(`  ${sel} spec(${spec ? `${spec.a},${spec.b},${spec.c}` : '?'}) :: ${props.map(pr => pr.value).join(' ; ')}`)
  }
}

// .role and .timeline-node by explicit index
for (const sel of ['.role', '.timeline-node']) {
  await p.goto(base + '/en/', { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 1000))
  for (const i of [0, 1, 2]) {
    const info = await p.evaluate(({ sel, i }) => {
      const hosts = document.querySelectorAll(sel); const host = hosts[i]
      if (!host) return { state: 'no-host' }
      host.scrollIntoView({ block: 'center', behavior: 'instant' })
      const r = host.getBoundingClientRect()
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2
      const top = document.elementFromPoint(cx, cy)
      return { cx, cy, top: top ? top.tagName.toLowerCase() + '.' + (typeof top.className === 'string' ? top.className.trim().split(/\s+/).join('.') : '') : null, inside: top ? (host.contains(top) || top === host) : false }
    }, { sel, i })
    if (info.state === 'no-host') { console.log(`${sel}[${i}] no-host`); continue }
    await p.mouse.move(info.cx, info.cy); await new Promise(r => setTimeout(r, 1600))
    const after = await p.evaluate(({ sel, i }) => {
      const host = document.querySelectorAll(sel)[i]
      return { hovered: host.matches(':hover') }
    }, { sel, i })
    console.log(`\n== ${sel}[${i}] topAtPoint=${info.top} pointInside=${info.inside} hostHovered=${after.hovered}`)
  }
}
await b.close()
