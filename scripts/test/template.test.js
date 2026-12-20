// The template's step list (model-task/steps.md), read by
// base-engineering-cpi's module (test/cpi.js; the format:
// docs/execution/steps.md, "The template and the task's copy"): every line
// in the format, by its label, in order, numbered for order (2, 4-16,
// push-request 14.1 after release), the rest the planning list's
// (docs/planning/cycle.md), main-update and main-update-merge unnumbered;
// its commit lines, the template's, after plan, plan-review, items,
// closing-review, the last line on a side before a side change (ripple)
// and digest, each on the side of the line before
// it, each of the same text but its side; a last line, close, close.js,
// local, unnumbered; the directives and sides the defaults (`N/A` the
// task's copy's only); the sign-off lines those whose action names the
// reviewer (plan-review, items, closing-review), each carrying its route;
// plan's action the task leader with the collaborator; the items line
// naming the researcher, its profile in agents/ (researcher.md).
// Exit 0 passed, 1 not, each failure a line.
//   bare test/template.test.js   (from scripts/; CPI_MODULE: test/cpi.js)
import { readFileSync } from 'bare-fs'
import { moduleOf } from './cpi.js'

const { readList, routeOf, isCommit, named, signs } = await moduleOf()
const file = new URL('../../model-task/steps.md', import.meta.url).pathname
// the list's lines, in order, by label, each its number (none: '')
const LINES = [['open', '2'], ['plan', '4'], ['commit', ''], ['plan-review', '5'], ['commit', ''], ['setup', '6'], ['main-update', ''], ['update', '7'], ['baseline', '8'], ['items', '9'], ['commit', ''], ['package-test', '10'], ['closing-review', '11'], ['commit', ''], ['push', '12'], ['integrate', '13'], ['release', '14'], ['push-request', '14.1'], ['ripple', '15'], ['commit', ''], ['digest', '16'], ['commit', ''], ['main-update-merge', ''], ['close', '']]
const C = ['plan', 'plan-review', 'items', 'closing-review', 'digest']
const LOCAL = ['push', 'integrate', 'release', 'push-request', 'ripple', 'main-update-merge', 'close']
const SIGNS = ['plan-review', 'items', 'closing-review']

const failures = []
const fail = why => failures.push(why)

let steps = []
try { steps = readList(file) } catch (err) { fail(err.message) }

const shape = steps.map(s => `${named(s)} ${s.number ?? ''}`.trim())
const want = LINES.map(([l, n]) => `${l} ${n}`.trim())
if (shape.join() !== want.join()) fail(`lines ${shape.join(', ')}, not ${want.join(', ')}`)

const commits = steps.filter(isCommit)
for (const [k, s] of steps.entries()) {
  if (!s.what || !s.action) fail(`line ${s.position}, ${named(s)}: what or action missing`)
  if (isCommit(s)) {
    const before = steps[k - 1]
    if (before && s.side !== before.side) fail(`line ${s.position}, commit: side ${s.side}, not the line before it's, ${before.side}`)
    if (s.directive !== 'A' || s.action !== '`commit.js`') fail(`line ${s.position}, commit: not [A <side>] ... (\`commit.js\`): ${s.text}`)
    if (s.text.replace(`[A ${s.side}]`, '') !== commits[0].text.replace(`[A ${commits[0].side}]`, '')) fail(`line ${s.position}, commit: its text not the other commit lines': ${s.text}`)
    continue
  }
  const directive = C.includes(s.label) ? 'C' : 'A'
  if (s.directive !== directive) fail(`${named(s)}: directive ${s.directive}, the default ${directive}`)
  const side = LOCAL.includes(s.label) ? 'local' : 'cloud'
  if (s.side !== side) fail(`${named(s)}: side ${s.side}, the default ${side}`)
}

const signing = steps.filter(signs).map(named)
if (signing.join() !== SIGNS.join()) fail(`the sign-off lines ${signing.join(', ')}, not ${SIGNS.join(', ')}`)

const close = steps.at(-1)
if (close && (close.number || close.label !== 'close' || close.directive !== 'A' || close.side !== 'local' || close.action !== '`close.js`')) fail(`the last line not close, unnumbered, [A local], \`close.js\`: ${close.text}`)

const step = label => steps.find(s => s.label === label)
const routes = { 'plan-review': 'plan,commit,plan-review', items: 'item n', 'closing-review': 'commit,item n,package-test,closing-review' }
for (const [label, route] of Object.entries(routes)) {
  let r = null
  try { r = step(label) && routeOf(step(label)) } catch (err) { fail(`${label}: ${err.message}`) }
  if (r?.join() !== route) fail(`${label}: route ${r?.join() ?? 'none'}, not ${route}`)
}

const plan = step('plan')
if (plan && plan.action !== 'the task leader with the collaborator') fail(`plan: action "${plan.action}", not the task leader with the collaborator`)
const items = step('items')
if (items && !/\(the researcher, then /.test(items.what)) fail('items: its research line not the researcher first')
const profile = new URL('../../agents/researcher.md', import.meta.url).pathname
let text = ''
try { text = readFileSync(profile, 'utf8') } catch (err) { fail(`agents/researcher.md: ${err.message}`) }
if (text && !/^---\nname: researcher\n/.test(text)) fail('agents/researcher.md: no profile named researcher')

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `template: ${failures.length} failed` : `template: ${steps.length} lines, ok`)
if (failures.length) Bare.exit(1)
