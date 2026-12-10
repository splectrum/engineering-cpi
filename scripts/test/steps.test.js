// lib/steps.js: a fixture step list (9.1 and 9.2, N/A steps, a side
// change cloud to local) parsed, fixture logs walked with it (the
// position and the next line at several points: a 9.n ending on its
// sign-off, 5 and 11 signed off, a failure, a plan reset's lines put in,
// a rerun's line put in, an open sign-off step failing), 18 logged
// refused, a failure followed by another step refused,
// a log out of the list's order refused; every event kind checked against
// the log's shape, a bad one refused; the log appended to only, an
// existing line never rewritten. Exit 0 passed, 1 not, each failure a line.
//   bare test/steps.test.js   (from scripts/)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'bare-fs'
import { parseList, readList, check, readLog, append, walk, EVENTS } from '../lib/steps.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }
const throws = (what, f, part) => {
  try { f() } catch (err) { if (part && !err.message.includes(part)) fail(`${what}: refused, but "${err.message}", not "${part}"`); return }
  fail(`${what}: not refused`)
}

const LIST = `# Steps

A fixture task's list.

- 0. [C cloud] Clear: the context (the collaborator)
- 4. [C cloud] Plan: the plan (the task leader with the collaborator)
- 5. [C cloud] Plan review: in cycles (the reviewer)
- 7. [N/A cloud] Module update: none (\`update.js\`)
- 9.1. [C cloud] The log: lib/steps.js (the implementer, then the reviewer)
- 9.2. [A cloud] The dispatcher: next.js (the implementer, then the reviewer)
- 10. [N/A cloud] Package testing: the pre-release (\`test.js\`)
- 11. [C cloud] Closing review: the change whole (the reviewer)
- 12. [A local] Push: \`--dry-run\` first (\`push.js\`)
- 13. [A local] Integration tests: \`--dry-run\` first (\`integrate.js\`)
- 17. [A local] Closure: the layer deleted (\`close.js\`)
- 18. [C cloud] Clear: the context (the collaborator)

## Notes

- Not a step line: a note.
`

// The plan reset at 13 (a failure there): its 9.n, then 10 to 13 again,
// directly after 13, each its side as at 4: back to cloud.
const RESET = [
  '- 9.3. [C cloud] The fix: what 13 found (the implementer, then the reviewer)',
  '- 10. [N/A cloud] Package testing: the pre-release (`test.js`)',
  '- 11. [C cloud] Closing review: the change whole (the reviewer)',
  '- 12. [A local] Push: `--dry-run` first (`push.js`)',
  '- 13. [A local] Integration tests: `--dry-run` first (`integrate.js`)'
].join('\n')
const RESET_LIST = LIST.replace(/(- 13\. .*\n)/, `$1${RESET}\n`)

// The list parsed.
const list = parseList(LIST)
eq('the ids', list.map(s => s.id), ['0', '4', '5', '7', '9.1', '9.2', '10', '11', '12', '13', '17', '18'])
eq('a line\'s fields', list[4], { id: '9.1', directive: 'C', where: 'cloud', title: 'The log', what: 'lib/steps.js', action: 'the implementer, then the reviewer' })
eq('an N/A line', [list[3].directive, list[6].directive], ['N/A', 'N/A'])
eq('the side change', [list[7].where, list[8].where], ['cloud', 'local'])
throws('a malformed line', () => parseList('- 3. Sources: no brackets (`sources.sh`)'), 'not a step line')
throws('a bare tick', () => parseList('- [x] 3. [A cloud] Sources: up to date (`sources.sh`)'), 'not a step line')
throws('a directive', () => parseList('- 3. [B cloud] Sources: up to date (`sources.sh`)'), 'directive B')
throws('a side', () => parseList('- 3. [A moon] Sources: up to date (`sources.sh`)'), 'side moon')
throws('an id', () => parseList('- 8.1. [A cloud] Sources: up to date (`sources.sh`)'), 'not a step line')

// Events, each of the log's shape.
let clock = Date.parse('2026-12-10T10:00:00.000Z')
const ev = (event, step, by = 'task-leader', note = `${step} ${event}`) => ({ time: new Date(clock += 60000).toISOString(), event, step, by, note })
const at = (what, events, l, position, next, more = {}) => {
  let w
  try { w = walk(l, events) } catch (err) { fail(`${what}: ${err.message}`); return }
  eq(`${what}, the position`, w.position && w.position.id, position)
  eq(`${what}, the next`, w.next && w.next.id, next)
  for (const [k, v] of Object.entries(more)) eq(`${what}, ${k}`, w[k], v)
  return w
}

const log = []
at('the log empty', log, list, null, '0', { index: -1, open: false, failed: false, last: null })
log.push(ev('done', '0', 'task-leader', 'done already, the last task\'s 18'), ev('done', '4'))
at('4 done', log, list, '4', '5')
log.push(ev('done', '5'))
at('5 done, not yet signed off', log, list, '5', '5', { open: true })
log.push(ev('signed-off', '5', 'reviewer'))
at('5 signed off', log, list, '5', '7', { open: false })
log.push(ev('skipped', '7', 'task-leader', 'N/A: no package\'s code'))
at('7 skipped', log, list, '7', '9.1')
log.push(ev('done', '9.1', 'implementer'))
at('9.1 done', log, list, '9.1', '9.1', { open: true })
log.push(ev('done', '9.1', 'implementer', 'a review\'s points applied'))
at('9.1 done again', log, list, '9.1', '9.1', { open: true })
log.push(ev('signed-off', '9.1', 'reviewer'))
at('9.1 signed off', log, list, '9.1', '9.2', { open: false })
log.push(ev('done', '9.2', 'implementer'), ev('signed-off', '9.2', 'reviewer'), ev('skipped', '10'))
at('10 skipped', log, list, '10', '11')
log.push(ev('signed-off', '11', 'reviewer'))
const side = at('11 signed off', log, list, '11', '12')
if (side) eq('the side change, from the walk', [side.position.where, side.next.where], ['cloud', 'local'])
log.push(ev('done', '12'), ev('failed', '13', 'task-leader', 'integration: a deployed set failed'))
const failed = at('13 failed', log, list, '13', '17', { failed: true })
if (failed) eq('the last event', failed.last.event, 'failed')

// The plan reset's lines put in after 13: the walk goes on down them.
const reset = parseList(RESET_LIST)
eq('the reset list', reset.map(s => s.id), ['0', '4', '5', '7', '9.1', '9.2', '10', '11', '12', '13', '9.3', '10', '11', '12', '13', '17', '18'])
at('13 failed, the reset put in', log, reset, '13', '9.3', { failed: true, index: 9 })
log.push(ev('done', '9.3', 'implementer'), ev('signed-off', '9.3', 'reviewer'))
at('9.3 signed off', log, reset, '9.3', '10', { failed: false })
log.push(ev('skipped', '10'), ev('done', '11'))
at('11 again done', log, reset, '11', '11', { open: true })
log.push(ev('signed-off', '11', 'reviewer'), ev('done', '12'), ev('done', '13'))
at('13 again done', log, reset, '13', '17', { index: 14 })
log.push(ev('done', '17'))
at('17 done, the log\'s end', log, reset, '17', '18')

// A rerun alone after the failure (a transient one, no item): 13's line
// put again directly after it, then on to 17.
const rerun = parseList(LIST.replace(/(- 13\. .*\n)/, '$1$1'))
const again = log.slice(0, log.findIndex(e => e.event === 'failed') + 1)
at('13 failed, put again', again, rerun, '13', '13', { failed: true, index: 9 })
again.push(ev('done', '13'))
at('13 rerun done', again, rerun, '13', '17', { index: 10, failed: false })
again.push(ev('done', '17'))
at('17 done after the rerun', again, rerun, '17', '18')

// A closing review failing, done then failed, and the plan reset at 11
// walked: 9.4, 10, 11 put after it.
const at11 = parseList(LIST.replace(/(- 11\. .*\n)/, `$1- 9.4. [C cloud] The fix: what 11 found (the implementer, then the reviewer)\n- 10. [N/A cloud] Package testing: the pre-release (\`test.js\`)\n$1`))
const upTo10 = log.slice(0, log.findIndex(e => e.step === '10') + 1)
const review = [...upTo10, ev('done', '11'), ev('failed', '11', 'task-leader', 'the closing review: a change in the package')]
at('11 done, failed', review, at11, '11', '9.4', { open: false, failed: true })
review.push(ev('done', '9.4', 'implementer'), ev('signed-off', '9.4', 'reviewer'), ev('skipped', '10'), ev('signed-off', '11', 'reviewer'), ev('done', '12'))
at('the reset at 11 walked', review, at11, '12', '13', { open: false, failed: false })

// A log out of the list's order refused.
const refused = (what, events, part) => throws(what, () => walk(list, events), part)
const upTo13 = log.slice(0, log.findIndex(e => e.event === 'failed') + 1)
refused('failed 13, then done 17', [...upTo13, ev('done', '17')], 'after 13 failed')
refused('11 done, failed, then 12', [...review.slice(0, upTo10.length + 2), ev('done', '12')], 'after 11 failed')
const ten = parseList(LIST.replace('- 10. [N/A cloud]', '- 10. [A cloud]'))
const failed10 = [...upTo10.slice(0, -1), ev('failed', '10', 'task-leader', 'the pre-release failed'), ev('signed-off', '11', 'reviewer')]
throws('failed 10, then signed-off 11', () => walk(ten, failed10), 'after 10 failed')
refused('a step left out', [ev('done', '0'), ev('done', '5')], 'the list\'s next step is 4')
refused('an N/A step done', [ev('done', '0'), ev('done', '4'), ev('signed-off', '5', 'reviewer'), ev('done', '7')], 'an N/A step is skipped')
refused('a step skipped not N/A', [ev('skipped', '0')], 'an N/A step is skipped')
refused('a 9.n signed off before it is done', [ev('done', '0'), ev('done', '4'), ev('signed-off', '5', 'reviewer'), ev('skipped', '7'), ev('signed-off', '9.1', 'reviewer')], 'before it is done')
refused('a step not signed off', [ev('signed-off', '0', 'reviewer')], 'not a step signed off')
refused('the next step before a sign-off', [ev('done', '0'), ev('done', '4'), ev('done', '5'), ev('skipped', '7')], '5 awaits its sign-off')
const whole = list.slice(0, -1).flatMap(s => s.directive === 'N/A' ? [ev('skipped', s.id)]
  : /^9\./.test(s.id) ? [ev('done', s.id, 'implementer'), ev('signed-off', s.id, 'reviewer')]
    : s.id === '5' || s.id === '11' ? [ev('signed-off', s.id, 'reviewer')] : [ev('done', s.id)])
at('the whole list, 18 not logged', whole, list, '17', '18')
refused('18 logged', [...whole, ev('done', '18')], '18, the clear, is not logged')
throws('past the list\'s end', () => walk(list.slice(0, -2), whole), 'past the list\'s end')

// Every event kind of the shape; a bad one refused.
for (const event of EVENTS) {
  const e = ev(event, '9.2', event === 'signed-off' ? 'reviewer' : 'implementer')
  try { eq(`${event}, checked`, check(e), e) } catch (err) { fail(`${event}: ${err.message}`) }
}
for (const by of ['task-leader', 'implementer', 'reviewer', 'digester']) {
  try { check(ev('done', '16', by)) } catch (err) { fail(`by ${by}: ${err.message}`) }
}
const good = ev('done', '3')
const bad = (what, e, part) => throws(what, () => check(e), part)
bad('not an object', null, 'not an object')
bad('a field missing', { time: good.time, event: 'done', step: '3', by: 'task-leader' }, 'no note')
bad('a field more', { ...good, line: 'x' }, 'line not of the shape')
bad('a step a number', { ...good, step: 3 }, 'step not a string')
bad('a step not the list\'s', { ...good, step: '8.1' }, 'step not <n> or 9.<n>')
bad('an event', { ...good, event: 'started' }, 'event not')
bad('an actor', { ...good, by: 'session' }, 'by not')
bad('a time', { ...good, time: '10 December' }, 'time not an ISO time')
bad('a sign-off not the reviewer\'s', { ...good, event: 'signed-off', by: 'implementer' }, 'by the reviewer only')
bad('a failure without its note', { ...good, event: 'failed', note: ' ' }, 'without its note')

// The log appended to only.
const dir = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/steps-test-`)
try {
  const file = `${dir}/steps.jsonl`
  eq('no log yet', readLog(file), [])
  writeFileSync(file, '')
  eq('a log opened empty', readLog(file), [])
  const first = append(file, { event: 'done', step: '0', by: 'task-leader', note: 'done already' })
  const before = readFileSync(file, 'utf8')
  eq('the first line', before, first + '\n')
  if (!JSON.parse(first).time) fail('append: no time given, none set')
  const second = append(file, ev('done', '4'))
  const after = readFileSync(file, 'utf8')
  if (!after.startsWith(before)) fail('append: an existing line rewritten')
  eq('the second line', after.slice(before.length), second + '\n')
  eq('the fields in order', Object.keys(JSON.parse(second)), ['time', 'event', 'step', 'by', 'note'])
  throws('a bad event appended', () => append(file, { event: 'done', step: 4, by: 'task-leader', note: '' }), 'step not a string')
  eq('nothing written for it', readFileSync(file, 'utf8'), after)
  eq('read back', readLog(file).map(e => [e.event, e.step]), [['done', '0'], ['done', '4']])
  at('the log walked from its file', readLog(file), readList(writeList(dir)), '4', '5')
  writeFileSync(file, after + JSON.stringify({ ...ev('done', '5'), by: 'session' }) + '\n')
  throws('a bad line read', () => readLog(file), 'steps.jsonl:3')
  writeFileSync(file, after.slice(0, -1))
  throws('an unended last line read', () => readLog(file), 'unended')
  throws('appended to an unended line', () => append(file, ev('done', '5')), 'unended')
  eq('nothing written for it either', readFileSync(file, 'utf8'), after.slice(0, -1))
} finally {
  rmSync(dir, { recursive: true, force: true })
}

function writeList (d) {
  writeFileSync(`${d}/steps.md`, LIST)
  return `${d}/steps.md`
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `steps: ${failures.length} failed` : 'steps: ok')
if (failures.length) Bare.exit(1)
