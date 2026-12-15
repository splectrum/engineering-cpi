// Open: a task's layer, task/<label>, made from main's model-task/ with an
// empty step log, steps.jsonl (docs/execution/steps.md, "The log"), and pushed.
// The label's form the module's LABEL (base-engineering-cpi, from its clone
// in sources/code/: lib/sources.js, engineering), as commit.js reads it.
//   bare <cpi>/scripts/open.js <label>
import process from 'bare-process'
import { git, run, fail } from './lib/run.js'
import { engineering } from './lib/sources.js'

const { LABEL } = await import(`${engineering}/index.js`)

const label = process.argv[2]
if (!label || !LABEL.test(label)) { console.error('bare <cpi>/scripts/open.js <label>'); process.exit(2) }
const branch = `task/${label}`

git('fetch', '-q', 'origin', 'main')
if (git('ls-remote', '--heads', 'origin', branch)) fail(`${branch}: exists`)
// The tree: model-task/'s, an empty steps.jsonl added, through an index of
// its own (the checkout's left as it is).
const tmp = run('mktemp', ['-d'])
const env = { ...process.env, GIT_INDEX_FILE: `${tmp}/index` }
run('git', ['read-tree', 'origin/main:model-task'], { env })
const empty = git('hash-object', '-w', '/dev/null')
run('git', ['update-index', '--add', '--cacheinfo', `100644,${empty},steps.jsonl`], { env })
const tree = run('git', ['write-tree'], { env })
run('rm', ['-rf', tmp])
const commit = git('commit-tree', tree, '-m', `${branch}: opened from main's model-task`)
git('push', '-q', 'origin', `${commit}:refs/heads/${branch}`)
console.log(JSON.stringify({ branch, commit }))
