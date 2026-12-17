// close: a task's layer, task/<label>, deleted, a branch carrying a step
// log (steps.jsonl); nothing else checked, the sequence the task leader's
// (the task's last line, close, after digest's commit line: model-task/steps.md;
// cpi/plan/close on main on its removal: docs/planning/cycle.md). Local (a
// cloud session's git proxy refuses the deletion).
// The label's form the module's LABEL (base-engineering-cpi, from its clone
// in sources/code/: lib/sources.js, engineering), as commit.js reads it.
//   bare <cpi>/scripts/close.js <label>
import process from 'bare-process'
import { git, fail } from './lib/run.js'
import { engineering } from './lib/sources.js'

const { LABEL } = await import(`${engineering}/index.js`)

const label = process.argv[2]
if (!label || !LABEL.test(label)) { console.error('bare <cpi>/scripts/close.js <label>'); process.exit(2) }
const branch = `task/${label}`
const head = git('ls-remote', '--heads', 'origin', branch).split(/\s/)[0]
if (!head) { console.log(JSON.stringify({ branch, deleted: false, why: 'not there' })); process.exit(0) }
git('fetch', '-q', 'origin', `+refs/heads/${branch}:refs/remotes/origin/${branch}`)
const files = git('ls-tree', '--name-only', `origin/${branch}`).split('\n')
if (!files.includes('steps.jsonl')) fail(`${branch}: no steps.jsonl`)
git('push', '-q', 'origin', '--delete', branch)
console.log(JSON.stringify({ branch, deleted: true, head }))
