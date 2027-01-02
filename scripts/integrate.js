// Integration tests (a release's integrate, model-release/steps.md), local,
// in a release's layer (docs/execution/layers.md, "`task/release-<label>`"):
// a package released pre-released in full, every test and every page judged,
// from the layer's workspace into
// workspace/build/, and the packages whose minimal install includes it, but
// itself, deployed from there and their runtime tests (deployed) run; all
// passing, or but for judged failures alone, the release sign-off,
// signoff.integration, written into the package's repository with the full
// report, in one commit, and pushed. A release's packages each so, a run
// each, in its list's order, its publish.js (release) just after, before
// the next: workspace/build/ rebuilt by each run, the package's own
// build. Run from the layer's root, on haicc's Bare
// (sources/haicc/bare/bin/bare). --dry-run first: the packages it will deploy,
// each with whether it has a deployed set, how many will run; nothing run or
// written. An empty set is not by accident: the run says so and signs off.
// sources/ as it is, never brought up to date here (the sources update the
// planning list's: docs/planning/cycle.md).
//   its main         its signoff.package, the signed-off commit, and that
//                    commit's files, read from the
//                    package's repository itself: local's own copy
//                    (lib/repos.js's copyOf, synced with GitHub), the one
//                    push.js pushed from; not sources/code/
//   workspace/build/ seeded from sources/release/ with the bundles, entries
//                    and addons of every package in the lists of those it
//                    deploys and of the changed one; then the pre-release
//                    (lib/prerelease.js, the workspace its root, by the same
//                    builder as at package-test: a build only from the
//                    layer's repositories); one not passed stops it, said,
//                    but for judged failures alone (its judgedOf), given in
//                    the answer's judged: [{ page, why, verdict }]
//   the workspace package, pre-released, compared with the signed-off
//   commit, an info commit after it left for the next release
//   (lib/modules.js's differing: node_modules, .git, a top-level record or
//   log left out, a link's text and an exec bit compared; test-reports/ and
//   package.json's signoff left out here): a difference stops it, the files
//   named; package-test pushed what the pre-release writes, so none is expected
//   movedOn: each carried module whose copy differs from its repository's
//   main in code/ (lib/modules.js's same): said, not built in
//   each deployed set's last line kept in the result
// Done already: its signoff.integration at the signed-off commit, its
// repository then holding all a release needs. Without its build in
// workspace/build/, one publish.js takes (lib/prerelease.js's builtOf: another
// package integrated since, or another release's layer), built again from
// there, built said in the answer: its full report the main's, its content
// the one that report names, else stopped (lib/prerelease.js's
// buildAgain); nothing tested, deployed, committed or pushed.
// A package with no bundle (no modules/: base-linux-haicc, an installer):
// no pre-release, no report; its workspace compared as is; done already by
// its sign-off alone.
// haiccing's packages only.
//   bare <cpi>/scripts/integrate.js <org>/<package> [--dry-run] [--step=<label>]
import process from 'bare-process'
import { existsSync } from 'bare-fs'
import { run, read, inLayer, fail, refuse, because, temp } from './lib/run.js'
import { logRun } from './lib/log.js'
import { sources, readJson } from './lib/sources.js'
import { pushSignoff } from './lib/signoff.js'
import { copyOf, writeTree } from './lib/repos.js'
import { seedBuild, preRelease, buildAgain, builtOf } from './lib/prerelease.js'
import { carried } from './lib/layer.js'
import { listOf, packagesHere } from './lib/packages.js'
import { differing, same } from './lib/modules.js'

const { args, started } = logRun('cpi/task/integrate')
const name = args.find(a => !a.startsWith('--'))
const dry = args.includes('--dry-run')
if (!name || !/^haiccing\/[a-z0-9-]+$/.test(name)) refuse('bare <cpi>/scripts/integrate.js <org>/<package> [--dry-run] [--step=<label>]')
inLayer()
started()
const org = name.split('/')[0]
const code = `${sources}/code`
const work = `${process.cwd()}/workspace`
const build = `${work}/build`

if (!existsSync(`${work}/${name}/package.json`)) fail(`${name}: not in the workspace (setup.js)`)

// The package's main: local's own copy, synced with GitHub. The signed-off
// commit there; done already for it? Its build then there to release, or
// built again.
const main = copyOf(name)
const pj = readJson(`${main}/package.json`)
const commit = pj.signoff?.package?.commit
if (!commit) fail(`${name}: no signoff.package on its main`)
const bundled = existsSync(`${work}/${name}/modules`)
if (pj.signoff?.integration?.commit === commit) {
  const missing = bundled && !(await builtOf(work, name)).judged
  const why = missing && !dry ? buildAgain(work, name, main) : null
  if (why) fail(`${name}: integrated at ${commit}, its build not made again: ${why}`)
  console.log(JSON.stringify({ package: name, commit, already: true, ...(missing ? dry ? { dry, toBuild: true } : { built: true } : {}) }))
  process.exit(0)
}

// The packages whose minimal install includes it, but itself: the active
// packages whose list names it.
const active = packagesHere(code, o => o === org).filter(p => p !== name)
const affected = active.filter(p => listOf(code, p).includes(name)).sort()
  .map(p => ({ package: p, deployed: existsSync(`${code}/${p}/test/deployed`) }))
const willRun = affected.filter(a => a.deployed).length
if (dry) { console.log(JSON.stringify({ package: name, commit, dry: true, affected, willRun })); process.exit(0) }

// workspace/build/ seeded from the release, then the pre-release into it
let pre = null
if (bundled) {
  seedBuild(build, org, [...affected.flatMap(a => listOf(code, a.package)), ...listOf(code, name)].filter(p => p !== name))
  const { ok, content, judged, why } = preRelease(work, name)
  if (!ok && !judged) fail(`${name}: the pre-release ${why}`)
  pre = { ok, content, judged: judged ?? [] }
}

// The workspace package, as pre-released, against the signed-off commit
const ws = `${work}/${name}`
const tmp = temp()
const signed = `${tmp}/signed`
writeTree(main, commit, signed)
const diffs = differing(signed, ws)
  .filter(f => f !== 'package.json' && !f.split('/').includes('test-reports'))
const plain = f => { const j = readJson(f); delete j.signoff; return JSON.stringify(j) }
if (plain(`${signed}/package.json`) !== plain(`${ws}/package.json`)) diffs.push('package.json (beyond signoff)')
if (diffs.length) fail(`${name}: the workspace differs from its signed-off commit ${commit}: ${diffs.join('; ')}`)

// The carried modules moved on since: said, not built in
const movedOn = carried(name).filter(m => existsSync(`${code}/${m}/.git`) && !same(`${ws}/modules/${m}`, `${code}/${m}`))
  .map(m => ({ module: m, main: run('git', ['-C', `${code}/${m}`, 'rev-parse', 'HEAD']) }))

// Each deployed set, from workspace/build/
const results = []
for (const a of affected) {
  if (!a.deployed) { results.push({ ...a, ran: false }); continue }
  const e = readJson(`${build}/${org}/manifest.json`).packages[a.package]
  const r = read(process.execPath, [`${build}/${e.file}`, '/test/deployed'], { stderr: 'inherit', env: { ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])), SOURCES: build } })
  results.push({ ...a, ran: true, ok: r.status === 0, last: String(r.stdout).trim().split('\n').at(-1) })
}
const failed = results.filter(r => r.ran && !r.ok)
const none = results.filter(r => !r.ran).map(r => r.package)
if (failed.length) {
  because(`${name}: deployed tests failed: ${failed.map(r => `${r.package}: ${r.last}`).join('; ')}`)
  console.log(JSON.stringify({ package: name, commit, results, ok: false }))
  process.exit(1)
}

// The release sign-off, the full report with it
const label = run('git', ['symbolic-ref', '--short', 'HEAD']).slice('task/'.length)
const date = new Date().toISOString().slice(0, 10)
const signoff = pushSignoff({ repo: name, key: 'integration', value: { date, commit }, message: `${label}: signoff.integration, ${commit}${affected.length ? '' : ' (no package\'s minimal install includes it)'}`, report: bundled ? ws : null })
console.log(JSON.stringify({ package: name, commit, pre: pre && { ok: pre.ok, content: pre.content }, judged: pre?.judged ?? [], results, none, movedOn, empty: affected.length === 0, ok: true, signoff }))
