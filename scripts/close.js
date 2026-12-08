// Closure: a task's layer, task/<label>, deleted, once its wip/ line is gone
// from main. Local (a cloud session's git proxy refuses the deletion).
//   bare <cpi>/scripts/close.js <label>
import process from 'bare-process'
import { git } from './lib/run.js'

const label = process.argv[2]
if (!label || !/^[a-z0-9][a-z0-9-]*$/.test(label)) { console.error('bare <cpi>/scripts/close.js <label>'); process.exit(2) }
const branch = `task/${label}`
git('fetch', '-q', 'origin', 'main')
if (git('show', 'origin/main:wip/README.md').includes(`\`${label}\``)) { console.error(`${label}: still in wip/`); process.exit(1) }
const head = git('ls-remote', '--heads', 'origin', branch).split(/\s/)[0]
if (!head) { console.log(JSON.stringify({ branch, deleted: false, why: 'not there' })); process.exit(0) }
git('push', '-q', 'origin', '--delete', branch)
console.log(JSON.stringify({ branch, deleted: true, head }))
