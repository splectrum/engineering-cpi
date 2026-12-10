// A commit point (docs/execution/steps.md, "Commit points"): the layer's
// only commits but open.js's, at the points the step log makes, nothing
// marked in the template. The position from the log (steps.jsonl, walked
// with the list, steps.md: lib/steps.js, point()): a point is the log's
// last line, 4 done, 5 or a 9.n signed off, a failure, or a side change
// (the next step to run on the other side than the last one run; the
// step it closes that last one, not skipped: an N/A never a point); the
// step given must be the point's. Its line: there already (appended by
// whoever did the step), or, a note given, appended here by the task
// leader, done (failed with --failed), the walk checking it first; there
// already with that note and event (a rerun), not appended again; there
// with another, refused (a log line never rewritten). Each additional
// repository checked info only, its copy against its base (lib/info.js;
// CPI's code allowed). Then one
// commit, the lines since the last point with it, `Step <n>: <note>`, the
// note its line's; pushed whenever the layer is ahead of its remote (a
// rerun after a failed push pushes). The log committed (HEAD's
// steps.jsonl) must be a prefix of the working one, byte for byte: a line
// before rewritten stops it. A refused push is a second writer (one writer
// at a time): stopped, nothing merged, never forced. A check failing:
// nothing appended, no commit, the why said. Run from
// the layer's root; next.js runs it at a side change.
//   bare <cpi>/scripts/commit.js <step> ["<note>"] [--failed]
import process from 'bare-process'
import { spawnSync } from 'bare-subprocess'
import { git, inLayer } from './lib/run.js'
import { additional, bases, LIST, LOG } from './lib/layer.js'
import { additionalCode } from './lib/info.js'
import { readFileSync, existsSync } from 'bare-fs'
import { readList, readLog, append, point } from './lib/steps.js'

const USAGE = 'bare <cpi>/scripts/commit.js <step> ["<note>"] [--failed]'
const args = process.argv.slice(2)
const failed = args.includes('--failed')
const [n, given, ...more] = args.filter(a => !a.startsWith('--'))
const note = given === undefined ? null : given.trim()
if (!n || !/^(?:\d+|9\.\d+)$/.test(n) || note === '' || more.length || (failed && note === null) || args.some(a => a.startsWith('--') && a !== '--failed')) { console.error(USAGE); process.exit(2) }
inLayer()
const fail = why => { console.error(why); process.exit(1) }

// The committed log a prefix of the working one, byte for byte.
const shown = spawnSync('git', ['show', `HEAD:${LOG}`], { stdio: ['ignore', 'pipe', 'ignore'] })
const committedLog = shown.status === 0 ? shown.stdout : Buffer.alloc(0)
const workingLog = existsSync(LOG) ? readFileSync(LOG) : Buffer.alloc(0)
if (committedLog.length > workingLog.length || !workingLog.subarray(0, committedLog.length).equals(committedLog)) fail(`${LOG}: its committed lines rewritten (the log appended to only); stopped`)

let list, events, there
try {
  list = readList(LIST)
  events = readLog(LOG)
  there = point(list, events)
} catch (err) { fail(err.message) }

// The point's line: there, or appended (checked first, written last).
let line = null
if (note !== null) {
  const event = failed ? 'failed' : 'done'
  if (there?.step === n) {
    if (there.event.note !== note || there.event.event !== event) fail(`step ${n}: its line there, ${there.event.event} "${there.event.note}"; a log line never rewritten (run it without a note)`)
  } else line = { time: new Date().toISOString(), event, step: n, by: 'task-leader', note }
}
let p = there
if (line) {
  try { p = point(list, [...events, line]) } catch (err) { fail(`step ${n}: ${err.message}`) }
}
const lastOf = e => e ? `${e.event} ${e.step}` : 'none'
if (!p || p.step !== n) fail(`step ${n}: not a commit point (the log's last line ${lastOf(line ?? events.at(-1))}; ${p ? `its point ${p.step}, ${p.why.join(', ')}` : 'no point there'})`)

let code
try { code = additionalCode(additional(), bases()) } catch (err) { fail(err.message) }
if (code.length) fail(`code in an additional repository (info only): ${JSON.stringify(code)}`)

if (line) append(LOG, line)
git('add', '-A')
const committed = Boolean(git('status', '--porcelain'))
if (committed) git('commit', '-q', '-m', `Step ${n}: ${p.event.note}`)
// Pushed whenever the layer is ahead of its remote (a rerun after a failed
// push included); a refused push a second writer: stopped, nothing merged.
const branch = git('symbolic-ref', '--short', 'HEAD')
const pushed = spawnSync('git', ['push', '-q', 'origin', `HEAD:${branch}`], { stdio: ['ignore', 'ignore', 'pipe'] })
if (pushed.status !== 0) fail(`the push of ${branch} refused: diverged: one writer at a time; stopped, nothing merged (${String(pushed.stderr).trim()})`)
console.log(JSON.stringify({ step: n, why: p.why, committed, head: git('rev-parse', 'HEAD') }))
