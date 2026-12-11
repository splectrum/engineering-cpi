// The dispatcher (docs/execution/steps.md, "The dispatcher"): a task's
// next step, from its list (steps.md) and its log (steps.jsonl) walked
// together (lib/steps.js), dispatched by its directive. Run from the
// layer's root on the side in hand, --side=cloud or --side=local. First
// the layer fetched and brought to its remote, a fast-forward (one writer
// at a time: diverged, stopped). Then, the log's last line and the list's
// next:
//   0-2 not logged  said: run by the task leader before the layer
//           existed, logged first, in order (0, the clear, done only when
//           substantial planning came before, else done already)
//   a failure  stopped: a rerun or a plan reset, the collaborator's
//           decision (the failure a commit point, commit.js); with
//           --decided, once the rerun's or the reset's lines are in the
//           list (the next line the failed step again, or a 9.n), on to
//           that line; a handover then names --decided for the other
//           side, until that line is logged; --decided with no failure
//           refused, and refused while the layer has uncommitted changes
//           but the list and the log (named; committed first, commit.js:
//           a reset's item and lines, a rerun's base update,
//           update-base.js, in the failure's point)
//   the other side's hand  the last line run the other side's (none:
//           the list's first line's side), the next line not handed to
//           this one (its own, not N/A): handed over, nothing written
//   18 on 17's side, or N/A  never logged, whatever its directive:
//           close.js's full command to run now, no commit here (no side
//           change); then the context cleared (the collaborator's,
//           stopped), but for an N/A 18
//   N/A     logged skipped, by the task leader, wherever its side; and on
//           (but 18, above)
//   the other side's  the next step to run on the other side than this:
//           where this side ran the last step, the layer committed and
//           pushed (commit.js, that step's point); stopped, the other side
//           named; it starts by running this, fetching the layer; but
//           18, the clear: said by this handover alone, close.js's full
//           command to run now, deleting the layer, then the other side
//           to clear its context, no fetch to come, no dispatcher run at
//           18
//   a sign-off awaited  a sign-off step done (5, 11, a 9.n): stopped, the
//           reviewer's sign-off awaited
//   C       stopped, what the collaborator is needed for said
//   A       its action said (a script, an agent, the task leader); a
//           script's full command (command, an array, a dry run first
//           where the step's line has one), its arguments from the layer:
//           the package the one workspace/<org>/<name> with a
//           package.json (but also/ and the build's folders; none and
//           additional repositories, push.js --also-only), the label
//           the branch's, push.js's signed-off commit the layer's last
//           point's (its last `Step <n>: ` commit); what cannot be worked
//           out a placeholder (<org>/<package>, <signed-off commit>,
//           <org>/<name>). The task leader runs it, checks it, logs its
//           done or failed; this runs no step's script (commit.js only,
//           at a side change)
//   the end  the list's end said
// Its output a line of JSON, { step, directive, side, do, ... }, do one
// of log first, decide, hand over, sign-off, collaborator, run, end; then a plain
// sentence. Exit 0 dispatched; 1 a failure (the fetch, the log, commit.js),
// said; 2 its usage, or not a layer's root.
//   bare <cpi>/scripts/next.js --side=cloud|local [--decided]
import process from 'bare-process'
import { spawnSync } from 'bare-subprocess'
import { existsSync, readdirSync, statSync } from 'bare-fs'
import { run, git, inLayer } from './lib/run.js'
import { LIST, LOG } from './lib/layer.js'
import { readList, readLog, append, walk, inHand, SIDES } from './lib/steps.js'

const USAGE = 'bare <cpi>/scripts/next.js --side=cloud|local [--decided]'
const args = process.argv.slice(2)
const decided = args.includes('--decided')
const sides = args.filter(a => a.startsWith('--side='))
const side = sides.length === 1 ? sides[0].slice('--side='.length) : null
if (!SIDES.includes(side) || args.some(a => a !== '--decided' && !a.startsWith('--side='))) { console.error(USAGE); process.exit(2) }
inLayer()
const fail = why => { console.error(why); process.exit(1) }

// The layer fetched, brought to its remote: a fast-forward only.
const branch = git('symbolic-ref', '--short', 'HEAD')
run('git', ['fetch', '-q', 'origin', branch])
const theirs = git('rev-parse', 'FETCH_HEAD')
const ours = git('rev-parse', 'HEAD')
const within = (a, b) => spawnSync('git', ['merge-base', '--is-ancestor', a, b]).status === 0
if (theirs !== ours && !within(theirs, ours)) {
  if (!within(ours, theirs)) fail(`${branch}: diverged from its remote (one writer at a time); stopped`)
  run('git', ['merge', '-q', '--ff-only', theirs])
}

const said = (out, sentence) => {
  console.log(JSON.stringify(out))
  console.log(sentence)
  process.exit(0)
}
const named = s => `${s.id}, ${s.title}`

// A script's full command, its arguments from the layer, a placeholder
// where they cannot be worked out; a dry run first where the step's line
// has one. [] for an action not a script.
const OUT = ['also', 'pear-full-square', 'build', 'tombstones', 'node_modules']
const packages = () => existsSync('workspace') ? readdirSync('workspace').filter(o => !OUT.includes(o) && !o.includes('.') && statSync(`workspace/${o}`).isDirectory())
  .flatMap(o => readdirSync(`workspace/${o}`).map(n => `${o}/${n}`)).filter(p => existsSync(`workspace/${p}/package.json`)) : []
const packageOf = () => { const p = packages(); return p.length === 1 ? p[0] : '<org>/<package>' }
const alsoOnly = () => !packages().length && existsSync('workspace/also') && readdirSync('workspace/also').length > 0
function commandOf (s) {
  const m = /^`([\w.-]+\.(?:js|sh))`$/.exec(s.action)
  if (!m) return []
  const script = m[1]
  const path = new URL(`./${script}`, import.meta.url).pathname
  const label = branch.slice('task/'.length)
  // The last point's commit: the last whose subject is `Step <n>: ...`.
  const signed = () => git('log', '--format=%H %s').split('\n').find(l => l.slice(41).startsWith('Step '))?.slice(0, 40) || '<signed-off commit>'
  const args = {
    'open.js': () => [label],
    'close.js': () => [label],
    'setup.js': () => ['<org>/<name>'],
    'update.js': () => [packageOf()],
    'test.js': () => [packageOf()],
    'integrate.js': () => [packageOf()],
    'publish.js': () => [packageOf()],
    'push.js': () => [alsoOnly() ? '--also-only' : packageOf(), signed()]
  }[script]?.() ?? []
  const base = [script.endsWith('.sh') ? 'sh' : process.execPath, path, ...args].join(' ')
  return s.what.includes('--dry-run') ? [`${base} --dry-run`, base] : [base]
}

// 18's close.js, its full command: the layer deleted after 17.
const closeCommand = () => commandOf({ action: '`close.js`', what: '' })[0]

const skipped = []
let first = true
for (;;) {
  let list, events, w
  try {
    list = readList(LIST)
    events = readLog(LOG)
    w = walk(list, events)
  } catch (err) { fail(err.message) }
  const s = w.next
  const out = s ? { step: s.id, directive: s.directive, side: s.where } : { step: null, directive: null, side: null }
  if (skipped.length) out.skipped = skipped
  if (first && decided && !w.failed) fail('--decided: no failure is the log\'s last line')
  // --decided: nothing uncommitted but the list and the log (a reset's
  // item, a rerun's base update committed first, commit.js).
  if (first && decided) {
    const st = spawnSync('git', ['status', '--porcelain', '--', '.', `:(exclude)${LIST}`, `:(exclude)${LOG}`], { stdio: ['ignore', 'pipe', 'pipe'] })
    if (st.status !== 0) fail(`git status: ${String(st.stderr).trim()}`)
    const dirty = String(st.stdout).split('\n').filter(Boolean).map(l => l.slice(3))
    if (dirty.length) fail(`--decided: uncommitted changes in the layer (${dirty.join(', ')}); committed first: commit.js ${w.last.step}`)
  }
  first = false

  // 0-2 run before the layer existed: logged first, in order.
  const early = list.filter(l => ['0', '1', '2'].includes(l.id))
  if (early.length && !events.some(e => ['0', '1', '2'].includes(e.step))) {
    said({ ...out, do: 'log first', steps: early.map(l => l.id) },
      `The log has none of ${early.map(l => l.id).join(', ')}: run by the task leader before the layer existed, logged first, in order, committed with the next point${early.some(l => l.id === '0') ? ' (0, the clear: done now only if substantial planning came before the task; else done already, the last task\'s 18, its note saying so)' : ''}; then next.js again.`)
  }

  // --decided: the rerun's or the reset's line next, on to it.
  const redone = w.failed && decided && s && (s.id === w.last.step || /^9\.\d+$/.test(s.id))
  if (w.failed && !redone) {
    const f = w.last
    if (decided) fail(`${f.step} failed: --decided, but neither its rerun's line nor a reset's 9.n next in the list (${s ? s.id : 'the end'})`)
    said({ ...out, step: f.step, directive: w.position.directive, side: w.position.where, do: 'decide', note: f.note },
      `Stopped: ${named(w.position)} failed (${f.note}); a rerun or a plan reset is the collaborator's decision (the failure a commit point: commit.js ${f.step}).`)
  }
  if (!s) said({ ...out, do: 'end' }, `The list's end: ${w.position ? `${named(w.position)} the last step logged` : 'no step in it'}.`)
  const resume = `next.js --side=${s.where}${redone ? ' --decided' : ''}`

  // The layer this side's: its last line run this side's (none: the
  // list's first line's), or handed to it, the next line its own and not
  // N/A (the skips before it the other side's). Else handed over, nothing
  // written, before any skip.
  const holder = (inHand(list, w) ?? list[0]).where
  if (holder !== side && !(s.directive !== 'N/A' && s.where === side)) {
    said({ ...out, do: 'hand over' }, `The layer is ${holder}'s: nothing written here; ${holder} goes on with next.js --side=${holder}${redone ? ' --decided' : ''}.`)
  }

  // 18, never logged, whatever its directive: on 17's side, or N/A,
  // close.js said now, no commit here (no side change); its clear the
  // collaborator's unless N/A.
  if (s.id === '18' && (s.directive === 'N/A' || s.where === side)) {
    const close = closeCommand()
    if (s.directive === 'N/A') {
      said({ ...out, do: 'run', action: '`close.js`', command: [close] },
        `Next: ${named(s)} is N/A, not logged: ${close} now, no commit here.`)
    }
    said({ ...out, do: 'collaborator', for: `${close} now, then clear the context`, command: [close] },
      `Stopped at ${named(s)}: ${close} now, then clear the context; no commit here (18 on 17's side, no side change).`)
  }

  // N/A: skipped, wherever it is, and on.
  if (s.directive === 'N/A' && !w.open) {
    try { append(LOG, { event: 'skipped', step: s.id, by: 'task-leader', note: `N/A: ${s.title}` }) } catch (err) { fail(err.message) }
    skipped.push(s.id)
    continue
  }

  // The other side's: this side's last step committed and pushed, stopped.
  if (s.where !== side) {
    const hand = inHand(list, w)
    if (hand && hand.where === side) {
      const r = spawnSync(process.execPath, [new URL('./commit.js', import.meta.url).pathname, hand.id], { stdio: ['ignore', 'pipe', 'pipe'] })
      if (r.status !== 0) fail(`commit.js ${hand.id}: ${String(r.stderr).trim()}`)
      out.commit = JSON.parse(String(r.stdout).trim().split('\n').at(-1))
    }
    // 18, the clear, said here alone: close.js deletes the layer after
    // this handover, so the other side has nothing to fetch and runs no
    // dispatcher.
    if (s.id === '18') {
      said({ ...out, do: 'hand over', for: 'clear the context now', command: [closeCommand()] },
        `The next step, ${named(s)}, is ${s.where}'s: ${out.commit ? `the layer committed and pushed (Step ${hand.id}), ` : ''}stopped here; now the layer deleted, ${closeCommand()}; then ${s.where} clears its context, no fetch to come, no next.js there.`)
    }
    said({ ...out, do: 'hand over' },
      `The next step, ${named(s)}, is ${s.where}'s: ${out.commit ? `the layer committed and pushed (Step ${hand.id}), ` : ''}stopped here; ${s.where} starts with ${resume}, fetching the layer.`)
  }

  if (w.open) said({ ...out, do: 'sign-off' }, `Stopped: ${named(s)} done, its sign-off awaited (the reviewer).`)

  if (s.directive === 'C') {
    const why = `the collaborator is needed for: ${s.what} (${s.action})`
    said({ ...out, do: 'collaborator', for: why }, `Stopped at ${named(s)}: ${why}.`)
  }

  const command = commandOf(s)
  said({ ...out, do: 'run', action: s.action, command },
    `Next: ${named(s)}: ${s.what}; its action ${s.action}${command.length ? `, run by the task leader: ${command.join('; then ')}` : ''}; done or failed logged by the task leader.`)
}
