// Package testing: the workspace's package's full test set, run with the Bare
// running this script; its totals. Run from the layer's root.
//   bare <cpi>/scripts/test.js <org>/<package>
import process from 'bare-process'
import { spawnSync } from 'bare-subprocess'

const name = process.argv[2]
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/test.js <org>/<package>'); process.exit(2) }
const r = spawnSync(process.execPath, ['test/run.js', 'full'], { cwd: `workspace/${name}`, stdio: ['ignore', 'pipe', 'inherit'] })
const last = String(r.stdout).trim().split('\n').at(-1)
let res
try { res = JSON.parse(last) } catch { console.error(String(r.stdout)); process.exit(1) }
const sum = k => res.units.reduce((n, u) => n + u[k].passed, 0) + '/' + res.units.reduce((n, u) => n + u[k].total, 0)
console.log(JSON.stringify({ package: name, ok: res.ok, units: res.units.length, tests: sum('tests'), asserts: sum('asserts'), failed: res.units.filter(u => !u.ok).map(u => u.unit) }))
process.exit(res.ok ? 0 : 1)
