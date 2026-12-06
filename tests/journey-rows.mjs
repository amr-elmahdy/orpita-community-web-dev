// node tests/journey-rows.mjs <base-url> <route> <width> [count]
//
// Prints the timeline-node hover rows as a report reads them: it hovers the HOST
// (.timeline-node) with a real pointer, confirms host :hover before reading, waits
// the settle with transitions off (mode A), reads the descendant .journey-title,
// and records the attributes each read happened under.
// Mode A, as defined for every settled value: transitions and animations are
// disabled by an injected stylesheet before any state is forced or any pointer
// moves, and the read is taken in that state. The stylesheet is injected once,
// right after load and before the pointer moves.
import puppeteer from 'puppeteer-core'

const BASE = process.argv[2] || 'http://localhost:4100'
const ROUTE = process.argv[3] || '/en/'
const WIDTH = Number(process.argv[4] || 390)
const COUNT = Number(process.argv[5] || 3)
const CHROME = process.env.CHROME || '/usr/bin/google-chrome'
const HOST = '.timeline-node'
const TARGET = '.journey-title'
const MODE_A_CSS = '*, *::before, *::after { transition: none !important; animation: none !important; }'
const SETTLE_FLOOR_MS = 1500

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
})
const page = await browser.newPage()
await page.setViewport({ width: WIDTH, height: 900 })
await page.goto(BASE + ROUTE, { waitUntil: 'networkidle2', timeout: 60000 })
await new Promise((r) => setTimeout(r, 800))
await page.addStyleTag({ content: MODE_A_CSS })
const chunk = await page.evaluate(() =>
  Array.from(document.querySelectorAll('link[rel=stylesheet]'))
    .map((l) => l.getAttribute('href').split('/').pop())
    .join(','),
)

const read = (index) =>
  page.evaluate(
    ({ HOST, TARGET, index }) => {
      const host = document.querySelectorAll(HOST)[index]
      if (!host) return { error: 'no host at index ' + index }
      const target = host.querySelector(TARGET)
      if (!target) return { error: 'host ' + index + ' has no ' + TARGET }
      const rules = []
      for (const sheet of document.styleSheets) {
        let list
        try {
          list = sheet.cssRules
        } catch {
          continue
        }
        const walk = (rules_) => {
          for (const rule of rules_) {
            if (rule.cssRules && !rule.selectorText) {
              walk(rule.cssRules)
              continue
            }
            if (!rule.selectorText) continue
            let matches = false
            try {
              matches = target.matches(rule.selectorText)
            } catch {
              continue
            }
            if (!matches) continue
            const value = rule.style.getPropertyValue('color')
            if (value) {
              const forced = rule.style.getPropertyPriority('color') === 'important' ? ' !important' : ''
              rules.push(`${rule.selectorText} :: color:${value}${forced}`)
            }
          }
        }
        walk(list)
      }
      return {
        color: getComputedStyle(target).color,
        ariaExpanded: host.getAttribute('aria-expanded'),
        hostHover: host.matches(':hover'),
        hostFocusVisible: host.matches(':focus-visible'),
        targetHover: target.matches(':hover'),
        targetFocusVisible: target.matches(':focus-visible'),
        rules,
      }
    },
    { HOST, TARGET, index },
  )

const centreOf = (index) =>
  page.evaluate(
    ({ HOST, index }) => {
      const host = document.querySelectorAll(HOST)[index]
      host.scrollIntoView({ block: 'center', behavior: 'instant' })
      const rect = host.getBoundingClientRect()
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
    },
    { HOST, index },
  )

for (let index = 0; index < COUNT; index++) {
  await page.mouse.move(0, 0)
  await new Promise((r) => setTimeout(r, 150))
  const rest = await read(index)
  if (rest.error) {
    console.log(`--- ${HOST}[${index}] (chunk ${chunk}) ---`)
    console.log(`  ${rest.error}`)
    continue
  }
  const centre = await centreOf(index)
  await new Promise((r) => setTimeout(r, 300))
  // A real pointer, in steps, on the host: not an injected class and not a CDP
  // forced pseudo-state, both of which report a state the element never had.
  await page.mouse.move(centre.x, centre.y, { steps: 5 })
  const started = Date.now()
  let previous = null
  let stable = 0
  let samples = 0
  while (Date.now() - started < 6000) {
    const value = await page.evaluate(
      ({ HOST, TARGET, index }) => {
        const host = document.querySelectorAll(HOST)[index]
        const target = host && host.querySelector(TARGET)
        return target ? getComputedStyle(target).color : ''
      },
      { HOST, TARGET, index },
    )
    samples += 1
    if (value === previous) stable += 1
    else {
      stable = 0
      previous = value
    }
    if (Date.now() - started >= SETTLE_FLOOR_MS && stable >= 6) break
    await new Promise((r) => setTimeout(r, 60))
  }
  const settle = Date.now() - started
  const hover = await read(index)
  console.log(`--- ${HOST}[${index}] ${TARGET} (chunk ${chunk}) ---`)
  console.log(
    `  rest  color: ${rest.color}   (aria-expanded=${JSON.stringify(rest.ariaExpanded)}, host :hover=${rest.hostHover}, host :focus-visible=${rest.hostFocusVisible}, target :hover=${rest.targetHover}, target :focus-visible=${rest.targetFocusVisible})`,
  )
  console.log(
    `  hover color: ${hover.color}   settle_ms=${settle} samples=${samples} readMode=real-pointer modeA=on   (aria-expanded=${JSON.stringify(hover.ariaExpanded)}, host :hover=${hover.hostHover}, host :focus-visible=${hover.hostFocusVisible}, target :hover=${hover.targetHover}, target :focus-visible=${hover.targetFocusVisible})`,
  )
  console.log(`  rules matching ${TARGET} on color: ${hover.rules.join(' || ')}`)
}
await browser.close()
