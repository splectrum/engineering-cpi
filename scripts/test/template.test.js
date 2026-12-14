// The template's step list (model-task/steps.md), read by
// base-engineering-cpi's module (test/cpi.js; the format:
// docs/execution/steps.md, "The template and the task's copy"): every step
// line in the format; the steps 2, 4-16 in order, numbered (the rest the
// planning list's, docs/planning/cycle.md); its commit lines
// lines of it, the template's, after 4, 5, 9, 11, the last line on a side
// before a side change (15) and 16, each closing the line before it, its
// side that line's; a last line, Close, close.js, local; the directives
// and sides the defaults (`N/A` the task's copy's only); 5 and 11
// carrying their routes; 4's action the researcher first, its profile in
// agents/ (researcher.md).
// Exit 0 passed, 1 not, each failure a line.
//   bare test/template.test.js   (from scripts/; CPI_MODULE: test/cpi.js)
import { readFileSync } from 'bare-fs'
import { moduleOf } from './cpi.js'

const { readList, routeOf, isCommit, commitLine, closedBy } = await moduleOf()
const file = new URL('../../model-task/steps.md', import.meta.url).pathname
const C = [4, 5, 9, 11, 16]
const LOCAL = [12, 13, 14, 15]
// the list's lines, in order: a step by its number, a commit line closing
// the step named, Close
const LINES = ['2', '4', 'commit 4', '5', 'commit 5', '6', '7', '8', '9', 'commit 9', '10', '11', 'commit 11', '12', '13', '14', '15', 'commit 15', '16', 'commit 16', 'Close']

const failures = []
const fail = why => failures.push(why)

let steps = []
try { steps = readList(file) } catch (err) { fail(err.message) }

const shape = steps.map((s, k) => s.id ?? (isCommit(s) ? `commit ${closedBy(steps, k)?.id ?? '?'}` : s.title))
if (shape.join() !== LINES.join()) fail(`lines ${shape.join(', ')}, not ${LINES.join(', ')}`)

for (const [k, s] of steps.entries()) {
  if (!s.title || !s.what || !s.action) fail(`${s.id ?? `line ${s.position}`}: title, what or action missing`)
  if (s.id) {
    const n = Number(s.id)
    const directive = C.includes(n) ? 'C' : 'A'
    if (s.directive !== directive) fail(`${s.id}: directive ${s.directive}, the default ${directive}`)
    const side = LOCAL.includes(n) ? 'local' : 'cloud'
    if (s.side !== side) fail(`${s.id}: side ${s.side}, the default ${side}`)
  } else if (isCommit(s)) {
    const before = steps[k - 1]
    if (before && s.text !== commitLine(before)) fail(`line ${s.position}: not the commit line closing ${before.id ?? `line ${before.position}`}: ${s.text}`)
  }
}

const close = steps.at(-1)
if (close && (close.id || close.title !== 'Close' || close.directive !== 'A' || close.side !== 'local' || close.action !== '`close.js`')) fail(`the last line not Close, [A local], \`close.js\`: ${close.text}`)

const step = id => steps.find(s => s.id === id)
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
console.log(failures.length ? `template: ${failures.length} failed` : `template: ${steps.length} lines, ok`)
if (failures.length) Bare.exit(1)
