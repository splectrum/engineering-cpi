// A commit line (docs/execution/steps.md, "Commit points"): the layer's
// only commits but open.js's, each a line of its list labelled commit,
// `- [A <side>] commit: the layer committed and pushed (`commit.js`)` (the
// template's, added or removed by the task leader; a route's, printed by
// cpi/task/route: base-engineering-cpi). It commits what came before it:
// each line back to the commit line above. The list and the log walked
// (base-engineering-cpi's module, lib/sources.js), every entry placed,
// nothing judged, nothing refused (the list's validity, and its sequence,
// the task leader's): the next line a commit line, its done appended by
// the commit itself, `step: 'commit'`, no signedOff (an old entry's read
// and ignored), the lines it closes whatever they hold, its note the one
// given, else the last closed line's ending entry's, empty without one
// (the message never stored as a note); then one commit, the lines since
// the last with it, `Step <labels>: <note>`, <labels> the lines closed, by
// commas, each once, or `Step <labels>` without a note (closing nothing,
// the note given, else `In <label>: what is new`, the position's label, no
// position yet the task's), and pushed. Run
// again without a note, its done the position's ending entry (a rerun
// after a failed push; a checkpoint after it): nothing appended, what is
// new committed and pushed. With a note there, or no commit line next
// (another line, a failure or a halt the position's,
// the list's end): nothing appended, what is new committed with the note
// given, its message, or without one `In <label>: what is new`, the
// position's label (no position yet, the task's), and pushed.
// The report for the lines it closes (the module's report, with the tool
// log's headlines: docs/execution/list.md, "Maintenance"), printed on
// stderr, never written into the log; a headline.jsonl that cannot be read
// said there, its bad line named, the report made without it, the commit
// going on.
// No info-only check: test.js's and push.js's, push the boundary.
// A refused push is a second writer (one writer at a time): stopped,
// nothing merged, never forced. Only a refused push, a list or log
// (steps.md, steps.jsonl) not of its format and its usage stop it: the why
// said, exit 1 (its usage 2).
// Run from the layer's root. Its answer a JSON line on stdout, { closes,
// committed, head }, closes the labels closed (or null).
// Its started entry goes with what it commits; an answered one only when it
// stops, so the layer is clean after it (docs/execution/layers.md, "The logs").
//   bare <cpi>/scripts/commit.js ["<note>"] [--step=<label>]
import { existsSync, readFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { git, inLayer, fail, refuse } from './lib/run.js'
import { logRun } from './lib/log.js'
import { LIST, LOG } from './lib/layer.js'
import { engineering } from './lib/sources.js'

const { readList, readLog, append, walk, closing, closedBy, isCommit, named, report, parseToolLog, TOOL_LOG } = await import(`${engineering}/index.js`)

const USAGE = 'bare <cpi>/scripts/commit.js ["<note>"] [--step=<label>]'
const { args, started } = logRun('cpi/task/commit', { okSaid: false })
const given = args[0] === undefined ? null : args[0].trim()
if (args.length > 1 || given === '' || args.some(a => a.startsWith('--'))) refuse(USAGE)
inLayer()
started()

let list, events, w
try {
  list = readList(LIST)
  events = readLog(LOG)
  w = walk(list, events)
} catch (err) { fail(err.message) }

// The tool log's headlines, the report's only: a file that cannot be read
// said, the report made without it.
let tool = []
try {
  if (existsSync(TOOL_LOG)) tool = parseToolLog(readFileSync(TOOL_LOG, 'utf8'), TOOL_LOG)
} catch (err) { console.error(`${err.message}; the report made without the tool log`) }

// The commit line: the position, a commit line done, run again; else the
// next one, its done to append; else none, nothing appended.
const ending = w.index >= 0 ? w.ended.get(w.index) : null
let closed = null
let note = given
let logged = false
if (given === null && w.position && isCommit(w.position) && ending?.event === 'done') {
  closed = closedBy(list, w.index)
  note = ending.note || null
} else {
  const c = closing(list, w)
  if (c) {
    closed = c.closed
    note = given ?? (c.ending?.note || null)
    logged = true
  }
}

// Its message: the labels closed, in order, each once, with its note;
// none closed, the note, else what is new in the position's label (no
// position yet, the task's).
const labels = closed ? [...new Set(closed.map(named))] : null
const label = w.position ? named(w.position) : git('symbolic-ref', '--short', 'HEAD').replace(/^task\//, '')
const message = labels?.length
  ? (note ? `Step ${labels.join(', ')}: ${note}` : `Step ${labels.join(', ')}`)
  : note ?? `In ${label}: what is new`

// The report for the lines it closes: printed, never logged.
const cases = report(list, events, { tool, lines: closed ?? [] })
console.error(cases.length ? [`Report: ${cases.length} ${cases.length === 1 ? 'case' : 'cases'}:`, ...cases.map(c => c.said)].join('\n') : 'Report: no case.')

if (logged) append(LOG, { event: 'done', step: 'commit', by: 'task-leader', note: note ?? '' })
git('add', '-A')
const committed = Boolean(git('status', '--porcelain'))
if (committed) git('commit', '-q', '-m', message)
// Pushed whenever the layer is ahead of its remote (a rerun after a failed
// push included); a refused push a second writer: stopped, nothing merged.
const branch = git('symbolic-ref', '--short', 'HEAD')
const pushed = spawnSync('git', ['push', '-q', 'origin', `HEAD:${branch}`], { stdio: ['ignore', 'ignore', 'pipe'] })
if (pushed.status !== 0) fail(`the push of ${branch} refused: diverged: one writer at a time; stopped, nothing merged (${String(pushed.stderr).trim()})`)
console.log(JSON.stringify({ closes: labels, committed, head: git('rev-parse', 'HEAD') }))
