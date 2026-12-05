// Compares what the stylesheets actually resolve to, rule by rule, between two
// builds. Two builds with the same signature cannot look different: every
// (media context, selector) pair ends with the same value for the same property.
//
//   node scripts/css-cascade-diff.mjs --save before.json
//   node scripts/css-cascade-diff.mjs --compare before.json
//
// Use it before and after a CSS move (dedupe, reorder, !important removal) so
// the move is proven not to change pixels instead of argued about.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf(name)
  return i === -1 ? null : args[i + 1]
}
const saveTo = flag('--save')
const compareTo = flag('--compare')
const entry = flag('--entry') || 'styles/globals.scss'
if (!saveTo && !compareTo) {
  console.error('usage: node scripts/css-cascade-diff.mjs --save FILE | --compare FILE [--entry FILE]')
  process.exit(2)
}

function compile() {
  return execFileSync('npx', ['sass', '--no-source-map', '--style=expanded', entry], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
}

// A flat parse is enough here: every block is either an at-rule whose head
// starts with @, or a rule with a selector, and declarations are the text
// between braces.
function parse(css) {
  const rules = []
  const stack = []
  let buf = ''
  for (let i = 0; i < css.length; i++) {
    const c = css[i]
    if (c === '{') {
      const head = buf.trim()
      buf = ''
      if (head.startsWith('@')) {
        stack.push({ at: head })
      } else {
        const ctx = stack.filter((s) => s.at).map((s) => s.at).join(' ')
        rules.push({ ctx, sel: head.split(/\s+/).join(' '), decls: [] })
        stack.push({ rule: rules.length - 1 })
      }
    } else if (c === '}') {
      buf = ''
      stack.pop()
    } else if (c === ';') {
      const top = stack[stack.length - 1]
      if (top && top.rule !== undefined && buf.trim()) rules[top.rule].decls.push(buf.trim())
      buf = ''
    } else {
      buf += c
    }
  }
  return rules
}

function signature(rules) {
  const final = {}
  for (const { ctx, sel, decls } of rules) {
    const key = `${ctx} || ${sel}`
    final[key] = final[key] || {}
    for (const d of decls) {
      const cut = d.indexOf(':')
      if (cut === -1) continue
      const prop = d.slice(0, cut).trim()
      const value = d.slice(cut + 1).trim()
      final[key][prop] = value
    }
  }
  const sorted = {}
  for (const key of Object.keys(final).sort()) {
    sorted[key] = Object.fromEntries(Object.entries(final[key]).sort())
  }
  return { entry, ruleCount: rules.length, final: sorted }
}

const current = signature(parse(compile()))
if (saveTo) {
  writeFileSync(saveTo, JSON.stringify(current))
  console.log(`saved ${Object.keys(current.final).length} contexts+selectors (${current.ruleCount} rules) to ${saveTo}`)
  process.exit(0)
}

const before = JSON.parse(readFileSync(compareTo, 'utf8'))
const diffs = []
for (const key of Object.keys(before.final)) {
  const a = before.final[key]
  const b = current.final[key]
  if (!b) {
    diffs.push(`gone  ${key}`)
    continue
  }
  for (const prop of Object.keys(a)) {
    if (!(prop in b)) diffs.push(`lost  ${key} :: ${prop}: ${a[prop]}`)
    else if (b[prop] !== a[prop]) diffs.push(`value ${key} :: ${prop}: ${a[prop]} -> ${b[prop]}`)
  }
  for (const prop of Object.keys(b)) {
    if (!(prop in a)) diffs.push(`new   ${key} :: ${prop}: ${b[prop]}`)
  }
}
for (const key of Object.keys(current.final)) {
  if (!before.final[key]) diffs.push(`added ${key}`)
}

if (!diffs.length) {
  console.log(`identical: ${Object.keys(current.final).length} contexts+selectors, ${current.ruleCount} rules, same resolved values`)
  process.exit(0)
}
console.log(`${diffs.length} differences (${before.ruleCount} -> ${current.ruleCount} rules)`)
for (const line of diffs.slice(0, 200)) console.log('  ' + line)
process.exit(1)
