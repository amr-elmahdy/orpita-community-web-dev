// Source-definition audit: duplicated names can change motion while a reduced-motion guard stays green.
// Run: node scripts/keyframes-audit.mjs
import fs from 'node:fs'
import path from 'node:path'
const names = new Map()
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, item.name)
    if (item.isDirectory()) { walk(file); continue }
    if (!file.endsWith('.scss')) continue
    const raw = fs.readFileSync(file, 'utf8')
    const text = raw.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' ')).replace(/\/\/[^\n]*/g, m => ' '.repeat(m.length))
    for (const match of text.matchAll(/@(?:-webkit-)?keyframes\s+([\w-]+)\s*\{/g)) {
      const list = names.get(match[1]) || []
      list.push(file + ':' + (text.slice(0, match.index).split('\n').length))
      names.set(match[1], list)
    }
  }
}
walk('styles')
const duplicates = [...names].filter(([, files]) => files.length > 1)
console.log(JSON.stringify({ names: names.size, definitions: [...names.values()].reduce((n, a) => n + a.length, 0), duplicates: Object.fromEntries(duplicates) }, null, 2))
