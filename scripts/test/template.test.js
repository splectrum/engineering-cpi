// The template's step list (model-task/steps.md), read by
// base-engineering-cpi's module (test/cpi.js; the format:
// docs/execution/steps.md, "The template and the task's copy"): every step
// line in the format; the steps 0-18 in order, numbered, its commit lines
// not in it (put in at 4, cpi/list/commits); the directives and sides the
// defaults (`N/A` the task's copy's only); 1 and 17 the wip/ actions
// (cpi/wip/record, cpi/wip/close); 5 and 11 carrying their routes; 4's
// action the researcher first, its profile in agents/ (researcher.md).
// Exit 0 passed, 1 not, each failure a line.
//   bare test/template.test.js   (from scripts/; CPI_MODULE: test/cpi.js)
import { readFileSync } from 'bare-fs'
import { moduleOf } from './cpi.js'

const { readList, routeOf } = await moduleOf()
const file = new URL('../../model-task/steps.md', import.meta.url).pathname
const C = [0, 4, 5, 6, 9, 11, 16, 18]
const LOCAL = [12, 13, 14, 15, 17]

const failures = []
const fail = why => failures.push(why)

let steps = []
try { steps = readList(file) } catch (err) { fail(err.message) }

const ids = steps.map(s => s.id)
const expected = Array.from({ length: 19 }, (_, i) => String(i))
if (ids.join() !== expected.join()) fail(`steps ${ids.join(', ')}, not 0-18 in order, each numbered`)

for (const s of steps) {
  const n = Number(s.id)
  if (!s.title || !s.what || !s.action) fail(`${s.id}: title, what or action missing`)
  const directive = C.includes(n) ? 'C' : 'A'
  if (s.directive !== directive) fail(`${s.id}: directive ${s.directive}, the default ${directive}`)
  const side = LOCAL.includes(n) ? 'local' : 'cloud'
  if (s.side !== side) fail(`${s.id}: side ${s.side}, the default ${side}`)
}

const step = id => steps.find(s => s.id === id)
if (step('1') && !step('1').action.includes('cpi/wip/record')) fail(`1: action "${step('1').action}", not cpi/wip/record`)
if (step('17') && !step('17').what.includes('cpi/wip/close')) fail('17: the wip/ block not removed by cpi/wip/close')
const routes = { 5: '4,commit,5', 11: 'commit,9.n,10,11' }
for (const [id, route] of Object.entries(routes)) {
  let r = null
  try { r = step(id) && routeOf(step(id)) } catch (err) { fail(`${id}: ${err.message}`) }
  if (r?.join() !== route) fail(`${id}: route ${r?.join() ?? 'none'}, not ${route}`)
}

const plan = step('4')
if (plan && !/^the researcher, then /.test(plan.action)) fail(`4: action "${plan.action}", not the researcher first`)
const profile = new URL('../../agents/researcher.md', import.meta.url).pathname
let text = ''
try { text = readFileSync(profile, 'utf8') } catch (err) { fail(`agents/researcher.md: ${err.message}`) }
if (text && !/^---\nname: researcher\n/.test(text)) fail('agents/researcher.md: no profile named researcher')

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `template: ${failures.length} failed` : `template: ${steps.length} steps, ok`)
if (failures.length) Bare.exit(1)
