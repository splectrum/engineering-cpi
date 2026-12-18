// A commit line (docs/execution/steps.md, "Commit points"): the layer's
// only commits but open.js's, each a line of its list labelled commit,
// `- [A <side>] commit: the layer committed and pushed (`commit.js`)` (the
// template's, added or removed by the task leader; a route's, printed by
// cpi/task/route: base-engineering-cpi). It commits what came before it:
// each line back to the commit line above. The list and the log walked
// (base-engineering-cpi's module, lib/sources.js), placed, nothing judged
// (the list's validity, and its sequence, the task leader's): the next line
// a commit line, its done appended by the commit itself, `step: 'commit'`,
// its signedOff the walk's (at least one line closed signing off, and each
// that does ended on its signed-off), its note the one given, else the last
// closed line's ending entry's (nothing before it to close, no note to
// take: a note needed, refused without); then one commit, the lines since
// the last with it, `Step <labels>: <note>`, <labels> the lines closed,
// by commas, each once, and pushed. Run again without a note, its done
// the position's ending entry (a rerun after a failed push; a checkpoint
// after it placing nothing):
// nothing appended, what is new committed and pushed. With a note there,
// or no commit line next (another line, a sign-off awaited, a failure or a
// halt the position's, the list's end): nothing appended, what is new
// committed with the note given, its message, and pushed; without a note,
// refused. Each additional repository checked info only, its copy against
// its base (lib/info.js; CPI's, the own third-party repositories' and the
// builder package's generic layer's code allowed).
// A refused push is a second writer (one writer at a time): stopped,
// nothing merged, never forced. A failure: nothing appended, no commit,
// the why said. Run from the layer's root. Its answer a JSON line, {
// closes, signedOff, committed, head }, closes the labels closed (or null).
//   bare <cpi>/scripts/commit.js ["<note>"]
import process from 'bare-process'
import { spawnSync } from 'bare-subprocess'
import { git, inLayer, fail } from './lib/run.js'
import { additional, bases, LIST, LOG } from './lib/layer.js'
import { additionalCode } from './lib/info.js'
import { engineering } from './lib/sources.js'

const { readList, readLog, append, walk, closing, closedBy, isCommit, named } = await import(`${engineering}/index.js`)

const USAGE = 'bare <cpi>/scripts/commit.js ["<note>"]'
const args = process.argv.slice(2)
const given = args[0] === undefined ? null : args[0].trim()
if (args.length > 1 || given === '' || args.some(a => a.startsWith('--'))) { console.error(USAGE); process.exit(2) }
inLayer()

let list, w
try {
  list = readList(LIST)
  w = walk(list, readLog(LOG))
} catch (err) { fail(err.message) }

// The commit line: the next one, its done to append; or the position, its
// done the position's ending entry, run again.
const ending = w.index >= 0 ? w.ended.get(w.index) : null
let entry = null
let closed, note
if (given === null && w.position && isCommit(w.position) && ending?.event === 'done') {
  closed = closedBy(list, w.index)
  note = ending.note
} else {
  const c = closing(list, w)
  if (c) {
    closed = c.closed
    note = given ?? c.ending?.note
    if (!note) fail('commit: nothing before it to close, no note to take; a note needed, none given')
    entry = { event: 'done', step: 'commit', by: 'task-leader', signedOff: c.signedOff, note }
  } else {
    // No commit line next: what is new committed with the note given.
    if (given === null) fail(`not a commit line next: ${w.next ? `${named(w.next)}${w.open ? ', its sign-off awaited' : ''}` : 'the list\'s end'}; what is new committed with a note given, none given`)
    note = given
  }
}

let code
try { code = additionalCode(additional(), bases()) } catch (err) { fail(err.message) }
if (code.length) fail(`code in an additional repository (info only): ${JSON.stringify(code)}`)

if (entry) append(LOG, entry)
git('add', '-A')
const committed = Boolean(git('status', '--porcelain'))
// the labels closed, in order, each once
const labels = closed ? [...new Set(closed.map(named))] : null
if (committed) git('commit', '-q', '-m', labels?.length ? `Step ${labels.join(', ')}: ${note}` : note)
// Pushed whenever the layer is ahead of its remote (a rerun after a failed
// push included); a refused push a second writer: stopped, nothing merged.
const branch = git('symbolic-ref', '--short', 'HEAD')
const pushed = spawnSync('git', ['push', '-q', 'origin', `HEAD:${branch}`], { stdio: ['ignore', 'ignore', 'pipe'] })
if (pushed.status !== 0) fail(`the push of ${branch} refused: diverged: one writer at a time; stopped, nothing merged (${String(pushed.stderr).trim()})`)
console.log(JSON.stringify({ closes: labels, signedOff: entry ? entry.signedOff : closed ? ending.signedOff : null, committed, head: git('rev-parse', 'HEAD') }))
