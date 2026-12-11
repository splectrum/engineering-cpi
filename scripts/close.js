// Closure: a task's layer, task/<label>, deleted, once its wip/ block is gone
// from main, its line and each line it pulled in, and its step log on the
// remote, origin/task/<label>'s steps.jsonl, has the digest's (16) done
// line (lib/steps.js). The lines it pulled in: those beneath its line in
// wip/ as main had it before the last commit taking its line out (git log
// -G); none of them a line of wip/ now. Local (a cloud session's git proxy
// refuses the deletion).
//   bare <cpi>/scripts/close.js <label>
import process from 'bare-process'
import { git } from './lib/run.js'
import { parseLog } from './lib/steps.js'

const label = process.argv[2]
if (!label || !/^[a-z0-9][a-z0-9-]*$/.test(label)) { console.error('bare <cpi>/scripts/close.js <label>'); process.exit(2) }
const branch = `task/${label}`
const fail = why => { console.error(why); process.exit(1) }
git('fetch', '-q', 'origin', 'main')
// wip/'s lines' labels, a task's or one beneath it
const labelsIn = lines => lines.map(l => /^\s*- `([^`]+)`:/.exec(l)?.[1]).filter(Boolean)
const wip = labelsIn(git('show', 'origin/main:wip/README.md').split('\n'))
if (wip.includes(label)) fail(`${label}: still in wip/`)
const removal = git('log', '-1', '--format=%H', '-G', `^- \`${label}\`:`, 'origin/main', '--', 'wip/README.md')
if (removal) {
  const before = git('show', `${removal}^:wip/README.md`).split('\n')
  const k = before.findIndex(l => l.startsWith(`- \`${label}\`:`))
  let end = k + 1
  while (k >= 0 && end < before.length && /^\s+\S/.test(before[end])) end++
  const left = k < 0 ? [] : labelsIn(before.slice(k + 1, end)).filter(l => wip.includes(l))
  if (left.length) fail(`${label}: pulled in, still in wip/: ${left.join(', ')}`)
}
const head = git('ls-remote', '--heads', 'origin', branch).split(/\s/)[0]
if (!head) { console.log(JSON.stringify({ branch, deleted: false, why: 'not there' })); process.exit(0) }
git('fetch', '-q', 'origin', `+refs/heads/${branch}:refs/remotes/origin/${branch}`)
const files = git('ls-tree', '--name-only', `origin/${branch}`).split('\n')
if (!files.includes('steps.jsonl')) fail(`${branch}: no steps.jsonl`)
// git()'s output trimmed: its last newline put back.
const text = git('show', `origin/${branch}:steps.jsonl`)
let log
try { log = text ? parseLog(text + '\n') : [] } catch (err) { fail(`${branch}: ${err.message}`) }
if (!log.some(e => e.event === 'done' && e.step === '16')) fail(`${branch}: the digest (16) not done in its steps.jsonl`)
git('push', '-q', 'origin', '--delete', branch)
console.log(JSON.stringify({ branch, deleted: true, head }))
