// Package testing (the model task's package-test), cloud: a package of the
// task, its pre-release (lib/prerelease.js: workspace/build/ seeded from
// sources/release/ with its list's packages, then the builder's
// package/test over the workspace as its root, the task's module changes
// kept, by the task's builder or the released one, the
// third-party code planning's root's as its sources update left it, the
// task's own copies laid over it), what changed since its last release in
// sources/release/ run from the bundle (docs/execution/layers.md, "What
// runs"); in full where it has no release, or by a builder that does not
// know a changed run (run: 'changed' or 'full'); the
// list the package's;
// what the builder writes into the package (its module copies,
// modules/README.md, third-party.json, and its report where the package has
// no release, a changed run's in workspace/build/)
// is pushed with it, so local's integrate.js finds the workspace as its
// main. Its totals, from the report, the builder's answer with them
// (said: what was left out named in it), why when it did not pass, a
// judged failure too; no report written: the builder's answer said,
// exit 1. A task's
// packages each so, a run each, in the plan's order (workspace/build/ and
// the root written again by each run). Run from the layer's root, on
// haicc's Bare (sources/haicc/bare/bin/bare), after sources.sh.
// Before it, each additional repository info only, its copy against its
// base (lib/info.js, as push.js checks it; the own third-party
// repositories' and the builder package's code allowed);
// code there stops it. And each module the package carries that another of the
// task's packages carries too: their copies equal (lib/modules.js's same), so the
// root's copy, the package's, is every package's; a difference stops it,
// the modules named. Also run at baseline.
//   bare <cpi>/scripts/test.js <org>/<package> [--step=<label>]
import process from 'bare-process'
import { inLayer, fail, refuse, because } from './lib/run.js'
import { logRun } from './lib/log.js'
import { additionalCode } from './lib/info.js'
import { additional, bases, packages, carried } from './lib/layer.js'
import { listOf } from './lib/packages.js'
import { seedBuild, preRelease } from './lib/prerelease.js'
import { same } from './lib/modules.js'

const { args: [name], started } = logRun('cpi/task/test')
if (!name || !/^haiccing\/[a-z0-9-]+$/.test(name)) refuse('bare <cpi>/scripts/test.js <org>/<package> [--step=<label>]')
inLayer()
started()
let code
try { code = additionalCode(additional(), bases()) } catch (err) { fail(err.message) }
if (code.length) fail(`code in an additional repository (info only): ${JSON.stringify(code)}`)
const work = `${process.cwd()}/workspace`
// Each module carried by another of the task's packages too, its copies equal.
const unequal = packages().filter(p => p !== name).flatMap(p => carried(p).filter(m => carried(name).includes(m))
  .filter(m => !same(`${work}/${name}/modules/${m}`, `${work}/${p}/modules/${m}`)).map(m => `${m} (${p})`))
if (unequal.length) fail(`${name}: module copies not equal across the task's packages: ${unequal.join(', ')}`)
seedBuild(`${work}/build`, name.split('/')[0], listOf(work, name).filter(p => p !== name))
const pre = preRelease(work, name, { changed: true })
const res = pre.report
if (!res) fail(`${name}: the pre-release ${pre.why}`)
const sum = k => res.units.reduce((n, u) => n + (u[k]?.passed ?? 0), 0) + '/' + res.units.reduce((n, u) => n + (u[k]?.total ?? 0), 0)
console.log(JSON.stringify({ package: name, ok: pre.ok, run: pre.run, content: pre.content, units: res.units.length, tests: sum('tests'), asserts: sum('asserts'), failed: res.units.filter(u => !u.ok).map(u => u.unit), said: pre.said, ...(pre.ok ? {} : { why: pre.why }) }))
if (!pre.ok) because(pre.why)
process.exit(pre.ok ? 0 : 1)
