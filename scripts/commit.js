// A commit of the layer (docs/execution/steps.md, "Commits"): its every
// change committed with the message given, and pushed; nothing of the list
// or the step log judged, written or reported.
// Its started entry, the message in it, goes with what it commits; an
// answered one only when it stops, so the layer is clean after it
// (docs/execution/layers.md, "The logs"). Nothing to commit (no entry
// written, a rerun after a refused push): what is there pushed.
// A refused push is a second writer (one writer at a time): stopped,
// nothing merged, never forced, what was committed going with the next.
// Run from the layer's root; refused elsewhere, never committing what is on
// main. Its answer a JSON line on stdout, { head }, the commit made.
//   bare <cpi>/scripts/commit.js "<message>" [--step=<label>]
import { read, git, inLayer, fail, refuse } from './lib/run.js'
import { logRun } from './lib/log.js'

const { args, started } = logRun('cpi/task/commit', { okSaid: false })
const [message] = args
if (args.length !== 1 || !message.trim() || message.startsWith('--')) refuse('bare <cpi>/scripts/commit.js "<message>" [--step=<label>]')
inLayer()
started()
git('add', '-A')
if (git('status', '--porcelain')) git('commit', '-q', '-m', message)
const branch = git('symbolic-ref', '--short', 'HEAD')
const pushed = read('git', ['push', '-q', 'origin', `HEAD:${branch}`])
if (pushed.status !== 0) fail(`the push of ${branch} refused: diverged: one writer at a time; stopped, nothing merged (${String(pushed.stderr).trim()})`)
console.log(JSON.stringify({ head: git('rev-parse', 'HEAD') }))
