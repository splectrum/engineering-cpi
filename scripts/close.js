// Closure: a task's layer, task/<label>, deleted, once its wip/ line is gone
// from main (a line of wip/ labelled <label>, a task's or one beneath it;
// its block removed as one unit by cpi/wip/close) and its step log on the
// remote, origin/task/<label>'s steps.jsonl, has the digest's (16) done
// line (read by base-engineering-cpi's module, lib/sources.js). Local (a
// cloud session's git proxy refuses the deletion).
//   bare <cpi>/scripts/close.js <label>
import process from 'bare-process'
import { git } from './lib/run.js'
import { engineering } from './lib/sources.js'

const { parseLog } = await import(`${engineering}/index.js`)

const label = process.argv[2]
if (!label || !/^[a-z0-9][a-z0-9-]*$/.test(label)) { console.error('bare <cpi>/scripts/close.js <label>'); process.exit(2) }
const branch = `task/${label}`
const fail = why => { console.error(why); process.exit(1) }
git('fetch', '-q', 'origin', 'main')
// wip/'s lines' labels, a task's or one beneath it
const labelsIn = lines => lines.map(l => /^\s*- `([^`]+)`:/.exec(l)?.[1]).filter(Boolean)
const wip = labelsIn(git('show', 'origin/main:wip/README.md').split('\n'))
if (wip.includes(label)) fail(`${label}: still in wip/`)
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
