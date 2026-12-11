// Package testing (the model task's step 10), cloud: a package of the
// task, its pre-release (lib/prerelease.js: workspace/build/ seeded from
// sources/release/ with its list's packages, then base-package-builder's
// package-test.js over the workspace as its root: lib/prerelease.js's
// workspaceRoot, the task's module changes kept), its full set run from the
// bundle; the list the package's; what the builder writes into the package
// (its module copies, modules/README.md, third-party.json, test-reports/)
// is pushed with it, so local's integrate.js finds the workspace as its
// main. Its totals, from the report (test-reports/full.json). A task's
// packages each so, a run each, in the plan's order (workspace/build/ and
// the root written again by each run). Run from the layer's root, on
// haicc's Bare (sources/haicc/bare/bin/bare), after sources.sh (step 3).
// Before it, each additional repository info only, its copy against its
// base (lib/info.js, as commit.js checks it; CPI's code allowed); code
// there stops it. And each module the package carries that another of the
// task's packages carries too: their copies equal, as is (diff -r), so the
// root's copy, the package's, is every package's; a difference stops it,
// the modules named. Also run at step 8, the baseline.
//   bare <cpi>/scripts/test.js <org>/<package>
import process from 'bare-process'
import { existsSync, readdirSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { inLayer } from './lib/run.js'
import { additionalCode } from './lib/info.js'
import { additional, bases, packages } from './lib/layer.js'
import { sources, readJson } from './lib/sources.js'
import { seedBuild, workspaceRoot, preRelease } from './lib/prerelease.js'

const name = process.argv[2]
if (!name || !/^haiccing\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/test.js <org>/<package>'); process.exit(2) }
inLayer()
let code
try { code = additionalCode(additional(), bases()) } catch (err) { console.error(err.message); process.exit(1) }
if (code.length) { console.error(`code in an additional repository (info only): ${JSON.stringify(code)}`); process.exit(1) }
const work = `${process.cwd()}/workspace`
// Each module carried by another of the task's packages too, its copies equal.
const carried = p => existsSync(`${work}/${p}/modules/pear-full-square`) ? readdirSync(`${work}/${p}/modules/pear-full-square`).map(m => `pear-full-square/${m}`) : []
const unequal = packages().filter(p => p !== name).flatMap(p => carried(p).filter(m => carried(name).includes(m))
  .filter(m => spawnSync('diff', ['-rq', `${work}/${name}/modules/${m}`, `${work}/${p}/modules/${m}`], { stdio: 'ignore' }).status !== 0).map(m => `${m} (${p})`))
if (unequal.length) { console.error(`${name}: module copies not equal across the task's packages: ${unequal.join(', ')}`); process.exit(1) }
const { listOf } = await import(`${sources}/code/pear-full-square/base-engineering-platform/index.js`)
seedBuild(`${work}/build`, name.split('/')[0], listOf(work, name).filter(p => p !== name))
const pre = preRelease(work, name, workspaceRoot(work, name))
const res = readJson(`${work}/${name}/test-reports/full.json`)
const sum = k => res.units.reduce((n, u) => n + u[k].passed, 0) + '/' + res.units.reduce((n, u) => n + u[k].total, 0)
console.log(JSON.stringify({ package: name, ok: pre.ok && res.ok, content: pre.content, units: res.units.length, tests: sum('tests'), asserts: sum('asserts'), failed: res.units.filter(u => !u.ok).map(u => u.unit) }))
process.exit(pre.ok && res.ok ? 0 : 1)
