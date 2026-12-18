// The protocol cpi/task's handlers, through each with a stand-in exec, on
// stand-in layers, lines of a task's copy of the template
// (base-engineering-cpi's test/stand-in.js): cpi/task/next (the next line by
// its label, a failure's evaluation, a halt, an evaluation next, the commands
// it names cpi/task's), cpi/task/route (an evaluation, a route printed),
// cpi/task/check (well formed, a malformed line), cpi/task/measure (a layer
// measured; on the entries placed, one out of order left out), cpi/task/log
// (an entry appended, its flags typed, refused at its boundary or by
// append's shape check); cpi/task/next over entries out of order, the next
// line said, the unplaced beside it; each but log reading only, nothing
// written; not a layer, thrown alike; log --dry-run, the entry checked,
// nothing appended. Removed after.
import test, { hook } from 'brittle'
import { readFileSync, rmSync } from 'bare-fs'
import { join } from 'bare-path'
import { next, route, check, measure, log } from '../../index.js'
import { layer, put, ev, point, commit, scratch, standInExec, COPY } from 'base-engineering-cpi/test/stand-in.js'

const line = label => COPY.find(l => l.includes(`] ${label}: `))
const LINES = [line('plan'), COPY[2], line('module'), COPY[9], line('push')]
const EVAL = label => `- [C cloud] evaluate ${label}: ${label}'s failure; resume, route or halt (the task leader with the collaborator)`
const failedLog = () => [ev('done', 'plan'), point(false), ev('done', 'module', 'implementer'), ev('failed', 'module', 'task-leader', 'its tests failed')]
const outcome = (o, note = `evaluated: ${o}`) => ({ ...ev('done', 'evaluate module', 'task-leader', note), outcome: o })

const dirs = []
const stand = (lines, events = [], more = {}) => { const d = layer(lines, events, more); dirs.push(d); return d }
const files = dir => ['steps.md', 'steps.jsonl'].map(f => readFileSync(join(dir, f), 'utf8')).join('')
// A handler run on a layer: its answer, its exec, and whether the layer was
// written.
const run = async (fn, dir, action, args = [], flags = {}) => {
  const exec = standInExec()
  const before = files(dir)
  const a = await fn(exec, { protocol: 'cpi/task', action, uri: ['.'], args, flags: { at: dir, ...flags } })
  return { a, exec, unchanged: files(dir) === before }
}

test('cpi/task/next: the next line not yet logged, by its label, its action said, nothing written', async (t) => {
  const { a, exec, unchanged } = await run(next, stand(LINES, [ev('done', 'plan')]), 'next')
  t.is(a.message, 'Next: commit [A cloud]: the layer committed and pushed; its action `commit.js`.')
  t.alike([a.attachments[0].name, a.attachments[0].type, a.attachments[0].value.step], ['next', 'line', 'commit'])
  t.ok(unchanged, 'its list and its log as they were')
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['info', 'said']], 'its read a step, what it said at info')
  t.is((await run(next, stand(LINES, [ev('done', 'plan'), point(false), ev('done', 'module', 'implementer')]), 'next')).a.message, 'Awaiting: module, done, its sign-off awaited (the reviewer).', 'a sign-off awaited')
})

test('cpi/task/next: a failure, its evaluation to add; a halt; the command cpi/task/route --evaluate', async (t) => {
  let r = await run(next, stand(LINES, failedLog()), 'next')
  t.is(r.a.message, 'Evaluate the failure of module (its tests failed): its evaluation to add, cpi/task/route --evaluate; then resume, route or halt, the task leader with the collaborator.')
  t.alike(r.a.attachments[0].value, { evaluate: 'module', command: 'cpi/task/route --evaluate', last: { event: 'failed', step: 'module', note: 'its tests failed' } })
  r = await run(next, stand([...LINES.slice(0, 3), EVAL('module'), ...LINES.slice(3)], [...failedLog(), outcome('halt', 'halted')]), 'next')
  t.is(r.a.message, 'Halted at module: nothing to run; the halt lifted by a new evaluation added after it, cpi/task/route --evaluate, its outcome then resume, route or halt.')
  t.is(r.a.attachments[0].value.command, 'cpi/task/route --evaluate')
})

test('cpi/task/next: an evaluation next, its outcome to log, the route\'s command cpi/task/route', async (t) => {
  const { a } = await run(next, stand([...LINES.slice(0, 3), EVAL('module'), ...LINES.slice(3)], failedLog()), 'next')
  t.is(a.message, 'Next: evaluate module [C cloud]: module\'s failure; resume, route or halt; its action the task leader with the collaborator. Its entry done with its outcome, resume, route, halt; on route, the route\'s lines added after it first (cpi/task/route), then its done logged.')
  t.alike(a.message.match(/cpi\/[a-z/-]+/g), ['cpi/task/route'], 'the route\'s command cpi/task/route, no other')
})

test('cpi/task/next: not a task\'s layer, CPI\'s main or neither, thrown', async (t) => {
  const main = scratch('cpi-main-')
  dirs.push(main)
  put(main, 'wip/README.md', '# wip/\n')
  await t.exception(next(standInExec(), { flags: { at: main } }), /not a task's layer, no steps\.md/, 'CPI\'s main: cpi/plan/next\'s')
  await t.exception(next(standInExec(), { flags: { at: join(main, 'nowhere') } }), /not a task's layer, no steps\.md/)
})

test('cpi/task/route: a failure\'s evaluation printed; the route the failed line carries, after it; nothing written', async (t) => {
  const failed = [ev('done', 'plan'), ev('done', 'plan-review'), ev('failed', 'plan-review', 'task-leader', 'back to plan')]
  const lines = [line('plan'), line('plan-review'), commit()]
  let r = await run(route, stand(lines, failed), 'route', [], { evaluate: true })
  t.is(r.a, `Evaluation: 1 line to add directly after plan-review; nothing written.\n${EVAL('plan-review')}`)
  t.ok(r.unchanged, 'the list as it was')
  r = await run(route, stand([...lines.slice(0, 2), EVAL('plan-review'), lines[2]], failed), 'route')
  t.is(r.a, `Routed: 3 lines to add directly after evaluate plan-review; nothing written.\n${line('plan')}\n${commit()}\n${line('plan-review')}`)
  t.alike(r.exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['info', 'printed']])
  await t.exception(route(standInExec(), { flags: { at: stand(lines), evaluate: true } }), /No position: no line placed yet, none to evaluate/)
})

test('cpi/task/check: well formed, its lines and its log\'s entries; a malformed line named', async (t) => {
  const r = await run(check, stand(COPY, [ev('done', 'open'), ev('done', 'plan')]), 'check')
  t.is(r.a, 'Well formed: steps.md, 23 lines; steps.jsonl, 2 entries.')
  t.alike(r.exec.entries.map(e => [e.level, e.event]), [['verbose', 'format'], ['verbose', 'log'], ['info', 'checked']])
  await t.exception(check(standInExec(), { flags: { at: stand([COPY[0], '- 4. plan: no brackets (the task leader)']) } }), /Not well formed: steps\.md, 1 problem\.\nline 2: not a step line/)
})

test('cpi/task/measure: a layer measured, per step, nothing written; not a layer thrown', async (t) => {
  const T = m => new Date(Date.parse('2026-12-10T10:00:00.000Z') + m * 60000).toISOString()
  const events = [
    { time: T(0), event: 'done', step: 'plan', by: 'task-leader', note: 'plan done' },
    { time: T(5), event: 'done', step: 'commit', by: 'task-leader', note: 'committed', signedOff: false }
  ]
  const answered = { time: T(1), task_step: null, level: 'info', event: 'cpi.task.next.answered', line: 'cpi/task/next: ok, exit 0; Next: commit.', ms: 40 }
  const dir = stand(LINES, events, { 'log.jsonl': JSON.stringify(answered) + '\n' })
  const r = await run(measure, dir, 'measure')
  t.is(r.a.message, `Measured: 2 steps, 5 min logged (${T(0)} to ${T(5)}); 1 tool runs, 40 ms, 0 not ok; 0 failed entries. With no step (task_step null): 1 runs, 40 ms, 0 not ok.`)
  t.alike(r.a.attachments[0].value.steps.map(s => s.step), ['plan', 'commit'])
  t.ok(r.unchanged, 'its logs as they were')
  await t.exception(measure(standInExec(), { flags: { at: join(dir, 'nowhere') } }), /not a task's layer, no steps\.md/)
})

test('cpi/task/log: an entry appended, its event, label, by and note the arguments; the optional fields flags, typed; nothing before it rewritten', async (t) => {
  const dir = stand(LINES, [ev('done', 'plan')])
  const file = join(dir, 'steps.jsonl')
  const before = readFileSync(file, 'utf8')
  const exec = standInExec()
  const a = await log(exec, { protocol: 'cpi/task', action: 'log', uri: ['.'], args: ['done', 'commit', 'task-leader', 'the plan committed'], flags: { at: dir, 'signed-off': 'false' } })
  t.is(a.message, 'Logged: done commit, by task-leader.')
  const after = readFileSync(file, 'utf8')
  t.ok(after.startsWith(before), 'nothing before it rewritten')
  const entry = JSON.parse(after.slice(before.length))
  t.alike(Object.keys(entry), ['time', 'event', 'step', 'by', 'signedOff', 'note'], 'its fields in the log\'s order, its time set')
  t.alike([entry.event, entry.step, entry.by, entry.signedOff, entry.note], ['done', 'commit', 'task-leader', false, 'the plan committed'], '--signed-off=false a boolean')
  t.alike([a.attachments[0].name, a.attachments[0].type, a.attachments[0].value], ['entry', 'entry', entry], 'the entry attached')
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'append'], ['info', 'logged']])
  // the line appended, as read back
  const more = async (args, flags) => { await log(standInExec(), { args, flags: { at: dir, ...flags } }); return JSON.parse(readFileSync(file, 'utf8').trim().split('\n').at(-1)) }
  t.is((await more(['signed-off', 'module', 'task-leader', 'settled'], { with: 'collaborator' })).with, 'collaborator', '--with a string')
  t.is((await more(['done', 'evaluate module', 'task-leader', 'resumed'], { outcome: 'resume' })).outcome, 'resume', '--outcome a string; a step with its pointer, one argument')
  t.is((await more(['done', 'commit', 'task-leader', 'committed'], { 'signed-off': 'true' })).signedOff, true, '--signed-off=true')
})

test('cpi/task/log: refused at its boundary, or by append\'s shape check, nothing written; not a task\'s layer', async (t) => {
  const dir = stand(LINES, [ev('done', 'plan')])
  const file = join(dir, 'steps.jsonl')
  const before = readFileSync(file, 'utf8')
  const refused = (args, flags, part) => t.exception(log(standInExec(), { args, flags: { at: dir, ...flags } }), part, String(part))
  const four = ['done', 'commit', 'task-leader', 'committed']
  await refused(four.slice(0, 3), {}, /Not an entry: 3 arguments, four wanted; cpi\/task\/log <event> <label> <by> <note>/)
  await refused(four, { 'signed-off': 'yes' }, /--signed-off=yes: not --signed-off=true or --signed-off=false/)
  await refused(four, { 'signed-off': true }, /--signed-off: not --signed-off=true or --signed-off=false/)
  await refused(four, { with: true }, /--with: no value/)
  await refused(four, { signedOff: 'true' }, /--signedOff: not a flag of cpi\/task\/log/)
  await refused(four, { 'signed-off': 'true', step: 'commit', x: true }, /--step, --x: not a flag of cpi\/task\/log/)
  await refused(['done', 'commit', 'session', 'committed'], {}, /not a step log entry \(by not task-leader/)
  await refused(['done', '9.2', 'implementer', 'done'], {}, /step not a label/)
  await refused(['failed', 'module', 'implementer', ' '], {}, /a failure without its note/)
  await refused(['done', 'module', 'implementer', 'done'], { with: 'collaborator' }, /with on a signed-off only/)
  t.is(readFileSync(file, 'utf8'), before, 'nothing written')
  const main = scratch('cpi-main-')
  dirs.push(main)
  put(main, 'wip/README.md', '# wip/\n')
  await t.exception(log(standInExec(), { args: four, flags: { at: main } }), /not a task's layer, no steps\.md/)
})

test('cpi/task/next: an entry out of order never stopping it: the next line from the placed entries, the unplaced reported beside it, warned; nothing written', async (t) => {
  const late = ev('done', 'plan', 'task-leader', 'plan again, out of order')
  const { a, exec, unchanged } = await run(next, stand(LINES, [ev('done', 'plan'), point(false), late, ev('done', 'module', 'implementer')]), 'next')
  t.is(a.message, 'Awaiting: module, done, its sign-off awaited (the reviewer).', 'the next line, as without it')
  t.is(a.attachments[0].value.step, 'module')
  t.alike(a.attachments[1], { name: 'unplaced', type: 'entries', value: [{ entry: 3, event: 'done', step: 'plan', note: 'plan again, out of order' }] })
  t.ok(unchanged, 'its list and its log as they were')
  t.alike(exec.entries.map(e => [e.level, e.event, e.level === 'warn' ? e.line : null]), [['verbose', 'read', null], ['warn', 'unplaced', 'Out of order, not placed: entry 3 (done plan); the digest\'s.'], ['info', 'said', null]])
  t.is((await run(next, stand(LINES, [ev('done', 'plan')]), 'next')).a.attachments.length, 1, 'none out of order, no unplaced attachment')
})

test('cpi/task/next: an entry out of order after a failure, or after an evaluation\'s route, the answer from the placed entries: the failure\'s own note, the route hint kept', async (t) => {
  const late = ev('done', 'plan', 'task-leader', 'late, out of order')
  const lines = [line('plan'), line('plan-review'), commit()]
  let r = await run(next, stand(lines, [ev('done', 'plan'), ev('failed', 'plan-review', 'task-leader', 'back to plan'), late]), 'next')
  t.is(r.a.message, 'Evaluate the failure of plan-review (back to plan): its evaluation to add, cpi/task/route --evaluate; then resume, route or halt, the task leader with the collaborator.')
  t.is(r.a.attachments[0].value.last.note, 'back to plan', 'last the last placed')
  t.is(r.a.attachments[1].value[0].note, 'late, out of order', 'the unplaced beside it')
  const routed = [...lines.slice(0, 2), EVAL('plan-review'), commit(), line('plan-review')]
  r = await run(next, stand(routed, [ev('done', 'plan'), ev('failed', 'plan-review', 'task-leader', 'back to plan'), { ...ev('done', 'evaluate plan-review', 'task-leader', 'routed'), outcome: 'route' }, late]), 'next')
  t.ok(r.a.message.endsWith('Its evaluation\'s outcome route: the route\'s lines, added before it, next.'), 'the route hint kept')
  t.is(r.a.attachments[0].value.last.outcome, 'route')
  t.is(r.a.attachments[1].value[0].entry, 4, 'the late entry unplaced')
})

test('cpi/task/route and cpi/task/measure: on the entries placed, one out of order passed over; measure saying it left out', async (t) => {
  const failed = [ev('done', 'plan'), ev('done', 'plan-review'), ev('done', 'plan', 'task-leader', 'out of order'), ev('failed', 'plan-review', 'task-leader', 'back to plan')]
  const lines = [line('plan'), line('plan-review'), commit()]
  const r = await run(route, stand(lines, failed), 'route', [], { evaluate: true })
  t.is(r.a, `Evaluation: 1 line to add directly after plan-review; nothing written.\n${EVAL('plan-review')}`)
  const m = await run(measure, stand(lines, failed), 'measure')
  t.ok(m.a.message.endsWith('Out of order, not placed, left out: entry 3 (done plan).'), 'the entry left out, said')
  t.ok(m.a.message.startsWith('Measured: 2 steps, '), 'the entries placed measured')
  t.is(m.a.attachments[0].value.steps.find(s => s.step === 'plan-review').failed, 1)
})

test('cpi/task/check: each entry\'s shape checked itself, a bad one named by its line; an entry out of order not judged', async (t) => {
  const odd = { ...ev('done', 'plan'), by: 'session' }
  await t.exception(check(standInExec(), { flags: { at: stand(LINES, [ev('done', 'plan'), odd]) } }), /steps\.jsonl:2: not a step log entry \(by not task-leader/)
  await t.exception(check(standInExec(), { flags: { at: stand(LINES, [ev('done', 'plan'), { ...ev('done', 'module'), extra: 1 }]) } }), /steps\.jsonl:2: not a step log entry \(extra not of the shape\)/)
  const r = await run(check, stand(LINES, [ev('done', 'module', 'implementer'), ev('done', 'plan')]), 'check')
  t.is(r.a, 'Well formed: steps.md, 5 lines; steps.jsonl, 2 entries.', 'out of order, well formed: not walked')
})

test('cpi/task/route, check and measure: not a task\'s layer, CPI\'s main or neither, thrown as cpi/task/next', async (t) => {
  const main = scratch('cpi-main-')
  dirs.push(main)
  put(main, 'wip/README.md', '# wip/\n')
  for (const [fn, name] of [[route, 'route'], [check, 'check'], [measure, 'measure']]) {
    await t.exception(fn(standInExec(), { flags: { at: main } }), /not a task's layer, no steps\.md/, `${name}: CPI's main`)
    await t.exception(fn(standInExec(), { flags: { at: join(main, 'nowhere') } }), /^Error: .*nowhere: not a task's layer, no steps\.md$/, `${name}: neither`)
  }
})

test('cpi/task/log --dry-run: the entry checked, nothing appended to the step log', async (t) => {
  const dir = stand(LINES, [ev('done', 'plan')])
  const r = await run(log, dir, 'log', ['done', 'commit', 'task-leader', 'the plan committed'], { 'signed-off': 'false', 'dry-run': true })
  t.is(r.a.message, 'Dry run: done commit, by task-leader, would be appended to steps.jsonl; nothing appended.')
  const { time, ...v } = r.a.attachments[0].value
  t.alike([v, Number.isNaN(Date.parse(time))], [{ event: 'done', step: 'commit', by: 'task-leader', note: 'the plan committed', signedOff: false }, false], 'the entry checked, its time set, as append would')
  t.alike(r.exec.entries.map(e => [e.level, e.event]), [['info', 'dryRun']])
  t.ok(r.unchanged, 'nothing appended')
  await t.exception(log(standInExec(), { args: ['done', 'commit', 'session', 'committed'], flags: { at: dir, 'dry-run': true } }), /not a step log entry \(by not task-leader/, 'a bad entry refused by the same check')
  t.is(readFileSync(join(dir, 'steps.jsonl'), 'utf8').split('\n').filter(Boolean).length, 1, 'the log its one entry')
})

hook('removed after', () => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
