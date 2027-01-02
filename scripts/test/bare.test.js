// Bare in place: this CPI's sources/bin/bare, linked by sources.sh to
// haicc's Bare (sources/haicc/bare/bin/bare), running; from a worktree too,
// its sources a link to CPI's, followed. This CPI's own sources/ read, never
// changed.
// Exit 0 passed, 1 not, each failure a line.
//   <cpi>/sources/bin/bare test/bare.test.js   (from scripts/)
import { readlinkSync, realpathSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { SCRIPTS } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

try {
  const src = realpathSync(`${SCRIPTS}/../sources`)
  eq('sources/bin/bare linked to haicc\'s Bare', readlinkSync(`${src}/bin/bare`), `${src}/haicc/bare/bin/bare`)
  const r = spawnSync(`${src}/bin/bare`, ['-e', 'console.log(1)'], { stdio: ['ignore', 'pipe', 'pipe'] })
  eq('sources/bin/bare running', [r.status, String(r.stdout).trim()], [0, '1'])
} catch (e) {
  fail(e.message)
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(`bare: ${failures.length ? `${failures.length} failed` : 'ok'}`)
if (failures.length) Bare.exit(1)
