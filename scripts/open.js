// Open: a task's layer, task/<label>, made from main's model-task/ and pushed.
//   bare <cpi>/scripts/open.js <label>
import process from 'bare-process'
import { git } from './lib/run.js'

const label = process.argv[2]
if (!label || !/^[a-z0-9][a-z0-9-]*$/.test(label)) { console.error('bare <cpi>/scripts/open.js <label>'); process.exit(2) }
const branch = `task/${label}`

git('fetch', '-q', 'origin', 'main')
if (git('ls-remote', '--heads', 'origin', branch)) { console.error(`${branch}: exists`); process.exit(1) }
const tree = git('rev-parse', 'origin/main:model-task')
const commit = git('commit-tree', tree, '-m', `${branch}: opened from main's model-task`)
git('push', '-q', 'origin', `${commit}:refs/heads/${branch}`)
console.log(JSON.stringify({ branch, commit }))
