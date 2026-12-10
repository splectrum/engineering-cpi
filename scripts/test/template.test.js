// The template's step list (model-task/steps.md): every step line in the
// format docs/execution/steps.md, "The template and the task's copy",
// gives (its own parser until item 3's lib/steps.js); the steps 0-18 in
// order; the directives and sides the defaults. Exit 0 passed, 1 not,
// each failure a line.
//   bare test/template.test.js   (from scripts/)
import { readFileSync } from 'bare-fs'

const file = new URL('../../model-task/steps.md', import.meta.url).pathname
const text = readFileSync(file, 'utf8')
const list = text.split('\n## ')[0].split('\n').filter(l => l.startsWith('- '))

const LINE = /^- (\d+)\. \[(\S+) (\S+)\] ([^:]+): (.+) \(([^()]+)\)$/
const C = [0, 4, 5, 6, 9, 11, 16, 18]
const LOCAL = [12, 13, 14, 15, 17]

const failures = []
const fail = why => failures.push(why)

const steps = list.map(l => {
  const m = LINE.exec(l)
  if (!m) { fail(`not a step line: ${l}`); return null }
  return { n: Number(m[1]), directive: m[2], where: m[3], title: m[4].trim(), what: m[5].trim(), action: m[6].trim() }
}).filter(Boolean)

const numbers = steps.map(s => s.n)
const expected = Array.from({ length: 19 }, (_, i) => i)
if (numbers.join() !== expected.join()) fail(`steps ${numbers.join(', ')}, not 0-18 in order`)

for (const s of steps) {
  if (!['C', 'A'].includes(s.directive)) fail(`${s.n}: directive ${s.directive}, not C or A`)
  if (!['cloud', 'local'].includes(s.where)) fail(`${s.n}: side ${s.where}, not cloud or local`)
  if (!s.title || !s.what || !s.action) fail(`${s.n}: title, what or action missing`)
  const directive = C.includes(s.n) ? 'C' : 'A'
  if (s.directive !== directive) fail(`${s.n}: directive ${s.directive}, the default ${directive}`)
  const where = LOCAL.includes(s.n) ? 'local' : 'cloud'
  if (s.where !== where) fail(`${s.n}: side ${s.where}, the default ${where}`)
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `template: ${failures.length} failed` : `template: ${steps.length} steps, ok`)
if (failures.length) Bare.exit(1)
