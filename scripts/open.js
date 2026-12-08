// Open: a task's layer, task/<label>, made from main's model-task/ and pushed.
//   bare scripts/open.js <label>
import process from 'bare-process'
import { spawnSync } from 'bare-subprocess'

const label = process.argv[2]
if (!label || !/^[a-z0-9][a-z0-9-]*$/.test(label)) { console.error('bare scripts/open.js <label>'); process.exit(2) }
const branch = `task/${label}`

function git (...args) {
  const r = spawnSync('git', args, { stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) { console.error(`git ${args.join(' ')}: ${String(r.stderr).trim()}`); process.exit(1) }
  return String(r.stdout).trim()
}

git('fetch', '-q', 'origin', 'main')
if (git('ls-remote', '--heads', 'origin', branch)) { console.error(`${branch}: exists`); process.exit(1) }
const tree = git('rev-parse', 'origin/main:model-task')
const commit = git('commit-tree', tree, '-m', `${branch}: opened from main's model-task`)
git('push', '-q', 'origin', `${commit}:refs/heads/${branch}`)
console.log(`${branch}: ${commit.slice(0, 7)}`)
