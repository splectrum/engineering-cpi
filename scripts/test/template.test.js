// The template's step list (model-task/steps.md), read by lib/steps.js's
// parser (the format: docs/execution/steps.md, "The template and the
// task's copy"): every step line in the format; the steps 0-18 in order;
// the directives and sides the defaults (`N/A` the task's copy's only);
// 4's action the researcher first, its profile in agents/ (researcher.md).
// Exit 0 passed, 1 not, each failure a line.
//   bare test/template.test.js   (from scripts/)
import { readFileSync } from 'bare-fs'
import { readList } from '../lib/steps.js'

const file = new URL('../../model-task/steps.md', import.meta.url).pathname
const C = [0, 4, 5, 6, 9, 11, 16, 18]
const LOCAL = [12, 13, 14, 15, 17]

const failures = []
const fail = why => failures.push(why)

let steps = []
try { steps = readList(file) } catch (err) { fail(err.message) }

const ids = steps.map(s => s.id)
const expected = Array.from({ length: 19 }, (_, i) => String(i))
if (ids.join() !== expected.join()) fail(`steps ${ids.join(', ')}, not 0-18 in order`)

for (const s of steps) {
  const n = Number(s.id)
  if (!s.title || !s.what || !s.action) fail(`${s.id}: title, what or action missing`)
  const directive = C.includes(n) ? 'C' : 'A'
  if (s.directive !== directive) fail(`${s.id}: directive ${s.directive}, the default ${directive}`)
  const where = LOCAL.includes(n) ? 'local' : 'cloud'
  if (s.where !== where) fail(`${s.id}: side ${s.where}, the default ${where}`)
}

const plan = steps.find(s => s.id === '4')
if (plan && !/^the researcher, then /.test(plan.action)) fail(`4: action "${plan.action}", not the researcher first`)
const profile = new URL('../../agents/researcher.md', import.meta.url).pathname
let text = ''
try { text = readFileSync(profile, 'utf8') } catch (err) { fail(`agents/researcher.md: ${err.message}`) }
if (text && !/^---\nname: researcher\n/.test(text)) fail('agents/researcher.md: no profile named researcher')

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `template: ${failures.length} failed` : `template: ${steps.length} steps, ok`)
if (failures.length) Bare.exit(1)
