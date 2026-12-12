// A commit line (docs/execution/steps.md, "Commit points"): the layer's
// only commits but open.js's, each a line of its list, `- [A <side>]
// Commit: <line>'s point, the layer committed and pushed (`commit.js`)`
// (cpi/list/commits, cpi/list/route: base-engineering-cpi). The list and
// the log walked (base-engineering-cpi's module, lib/sources.js): the next
// line a commit line, its done appended by the task leader, its signedOff
// the walk's (whether the line it closes ended on its signed-off), its
// note the one given, else the closed line's ending entry's; then one
// commit, the lines since the last with it, `Step <line>: <note>`, <line>
// the line it closes (4, 9.2), and pushed. Run again, its done the log's
// last entry (a rerun after a failed push): nothing appended, what is new
// committed and pushed. Each additional repository checked info only, its
// copy against its base (lib/info.js; CPI's code allowed). The log
// committed (HEAD's steps.jsonl) must be a prefix of the working one, byte
// for byte: a line before rewritten stops it. A refused push is a second
// writer (one writer at a time): stopped, nothing merged, never forced. A
// check failing: nothing appended, no commit, the why said. Run from the
// layer's root.
//   bare <cpi>/scripts/commit.js ["<note>"]
import process from 'bare-process'
import { spawnSync } from 'bare-subprocess'
import { readFileSync, existsSync } from 'bare-fs'
import { git, inLayer } from './lib/run.js'
import { additional, bases, LIST, LOG } from './lib/layer.js'
import { additionalCode } from './lib/info.js'
import { engineering } from './lib/sources.js'

const { readList, readLog, append, walk, closing, closedBy, failedOf, isCommit, named } = await import(`${engineering}/index.js`)

const USAGE = 'bare <cpi>/scripts/commit.js ["<note>"]'
const args = process.argv.slice(2)
const given = args[0] === undefined ? null : args[0].trim()
if (args.length > 1 || given === '' || args.some(a => a.startsWith('--'))) { console.error(USAGE); process.exit(2) }
inLayer()
const fail = why => { console.error(why); process.exit(1) }

// The committed log a prefix of the working one, byte for byte.
const shown = spawnSync('git', ['show', `HEAD:${LOG}`], { stdio: ['ignore', 'pipe', 'ignore'] })
const committedLog = shown.status === 0 ? shown.stdout : Buffer.alloc(0)
const workingLog = existsSync(LOG) ? readFileSync(LOG) : Buffer.alloc(0)
if (committedLog.length > workingLog.length || !workingLog.subarray(0, committedLog.length).equals(committedLog)) fail(`${LOG}: its committed lines rewritten (the log appended to only); stopped`)

let list, w
try {
  list = readList(LIST)
  w = walk(list, readLog(LOG))
} catch (err) { fail(err.message) }

// The commit line: the next one, its done to append; or the position, its
// done the log's last entry, run again.
let entry = null
let closed, note
if (w.position && isCommit(w.position) && w.last?.event === 'done') {
  if (given !== null) fail(`${named(w.position)}: its done logged already ("${w.last.note}"); a log line never rewritten (run it without a note)`)
  closed = closedBy(list, w.index)
  note = w.last.note
} else {
  const c = closing(list, w)
  if (!c && (w.failed || w.halted)) fail(`not a commit line next: ${named(failedOf(list, w.index))} ${w.failed ? 'failed' : 'halted'}: its evaluation next`)
  const next = w.open ? null : list[w.index + 1]
  if (!c && next && isCommit(next)) fail(`${named(next)}: a commit line naming no line above it (\`<line>'s point\`), nothing to close`)
  if (!c) fail(`not a commit line next: ${w.next ? `${named(w.next)}, ${w.next.title}${w.open ? ', its sign-off awaited' : ''}` : 'the list\'s end'}`)
  closed = c.closed
  note = given ?? c.ending.note
  entry = { event: 'done', line: c.line.position, by: 'task-leader', signedOff: c.signedOff, note }
}

let code
try { code = additionalCode(additional(), bases()) } catch (err) { fail(err.message) }
if (code.length) fail(`code in an additional repository (info only): ${JSON.stringify(code)}`)

if (entry) append(LOG, entry)
git('add', '-A')
const committed = Boolean(git('status', '--porcelain'))
if (committed) git('commit', '-q', '-m', `Step ${named(closed)}: ${note}`)
// Pushed whenever the layer is ahead of its remote (a rerun after a failed
// push included); a refused push a second writer: stopped, nothing merged.
const branch = git('symbolic-ref', '--short', 'HEAD')
const pushed = spawnSync('git', ['push', '-q', 'origin', `HEAD:${branch}`], { stdio: ['ignore', 'ignore', 'pipe'] })
if (pushed.status !== 0) fail(`the push of ${branch} refused: diverged: one writer at a time; stopped, nothing merged (${String(pushed.stderr).trim()})`)
console.log(JSON.stringify({ line: entry ? entry.line : w.position.position, closes: named(closed), signedOff: entry ? entry.signedOff : w.last.signedOff, committed, head: git('rev-parse', 'HEAD') }))
