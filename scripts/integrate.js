// Integration tests (a release's integrate, model-release/steps.md), local,
// in a release's layer (docs/execution/layers.md, "`task/release-<label>`"):
// a package released pre-released in full, every test and every page judged,
// from the layer's workspace into
// workspace/build/, and the packages whose minimal install includes it, but
// itself, deployed from there and their runtime tests (deployed) run.
// Tested and reported, nothing written in the package's repository: its
// sign-off is release-signoff.js's. Not ok, exit 1, on any failure, why in
// its answered entry: judged failures alone, each page named, the deployed
// sets still run; or a functional one, which stops it there. A release's
// packages each so, a run each, in its list's order, its release-signoff.js
// and its publish.js just after, before the next: workspace/build/ rebuilt
// by each run, the package's own build. Run from the layer's root, on
// haicc's Bare (sources/haicc/bare/bin/bare). --dry-run first: the packages it
// will deploy, each with whether it has a deployed set, how many will run;
// nothing run or written. An empty set is not by accident: the run says so.
// sources/ as it is, never brought up to date here (the sources update the
// planning list's: docs/planning/cycle.md).
//   the signed-off commit
//                    the layer's base (lib/signoff.js's releaseOf), never
//                    the package's main as it is then, a later
//                    signoff.package or signoff.integration there a
//                    finding; that commit's files
//                    read from the package's repository itself: local's own
//                    copy (lib/repos.js's copyOf, synced with GitHub), the
//                    one push.js pushed from; not sources/code/
//   workspace/build/ seeded from sources/release/ with the bundles, entries
//                    and addons of every package in the lists of those it
//                    deploys and of the changed one; then the pre-release
//                    (lib/prerelease.js, the workspace its root, by the same
//                    builder as at package-test: a build only from the
//                    layer's repositories); judged failures alone (its
//                    judgedOf) given in the answer's judged: [{ page, why,
//                    verdict }]
//   the workspace package, pre-released, passed or not, compared with the
//   signed-off commit, an info commit after it left for the next release
//   (lib/modules.js's differing: node_modules, .git, a top-level record or
//   log left out, a link's text and an exec bit compared; test-reports/ and
//   package.json's signoff left out here): a difference stops it, the files
//   named; package-test pushed what the pre-release writes, so none is
//   expected; the same, its build, where the pre-release made one, is at
//   that commit (lib/prerelease.js's buildAt), the only one publish.js takes
//   movedOn: each carried module whose copy differs from its repository's
//   main in code/ (lib/modules.js's same): said, not built in
//   each deployed set's last line kept in the result
// Done already: its signoff.integration at the signed-off commit, its
// repository then holding all a release needs. Without its build in
// workspace/build/, passed or with judged failures alone (lib/prerelease.js's
// builtOf: another package integrated since, or another release's layer),
// built again from there, built said in the answer: its full report the
// main's, its content the one that report names, else stopped
// (lib/prerelease.js's buildAgain), its workspace compared so too; nothing tested, deployed, committed or
// pushed.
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
import { releaseOf } from './lib/signoff.js'
import { writeTree } from './lib/repos.js'
import { seedBuild, preRelease, buildAgain, buildAt, builtOf } from './lib/prerelease.js'
import { carried } from './lib/layer.js'
import { listOf, packagesHere } from './lib/packages.js'
import { differing, same } from './lib/modules.js'

const { args, started, finding, findings } = logRun('cpi/task/integrate')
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

// Its signed-off commit, in local's own copy.
const { at: main, commit, integrated, passed } = releaseOf(name, finding)
if (passed) finding(`${name}: signoff.integration on its main at ${passed}, not before the layer's base ${commit}: release-signoff.js and publish.js will stop on it`)
const ws = `${work}/${name}`
const bundled = existsSync(`${ws}/modules`)

// The workspace package, as built, against the signed-off commit: a
// difference stops it, what else is said with it.
function atCommit (also = null) {
  const signed = `${temp()}/signed`
  writeTree(main, commit, signed)
  const diffs = differing(signed, ws)
    .filter(f => f !== 'package.json' && !f.split('/').includes('test-reports'))
  const plain = f => { const j = readJson(f); delete j.signoff; return JSON.stringify(j) }
  if (plain(`${signed}/package.json`) !== plain(`${ws}/package.json`)) diffs.push('package.json (beyond signoff)')
  if (diffs.length) fail(`${name}: the workspace differs from its signed-off commit ${commit}: ${[diffs.join('; '), also].filter(Boolean).join('; ')}`)
}

// Done already for it? Its build then there to release, or built again.
if (integrated) {
  const missing = bundled && !(await builtOf(work, name, commit)).judged
  if (missing && !dry) {
    const why = buildAgain(work, name, main)
    if (why) fail(`${name}: integrated at ${commit}, its build not made again: ${why}`)
    atCommit()
    buildAt(work, name, commit)
  }
  console.log(JSON.stringify({ package: name, commit, already: true, ...(missing ? dry ? { dry, toBuild: true } : { built: true } : {}), findings }))
  process.exit(0)
}

// The packages whose minimal install includes it, but itself: the active
// packages whose list names it.
const active = packagesHere(code, o => o === org).filter(p => p !== name)
const affected = active.filter(p => listOf(code, p).includes(name)).sort()
  .map(p => ({ package: p, deployed: existsSync(`${code}/${p}/test/deployed`) }))
const willRun = affected.filter(a => a.deployed).length
if (dry) { console.log(JSON.stringify({ package: name, commit, dry: true, affected, willRun, findings })); process.exit(0) }

// workspace/build/ seeded from the release, then the pre-release into it
let pre = null
if (bundled) {
  seedBuild(build, org, [...affected.flatMap(a => listOf(code, a.package)), ...listOf(code, name)].filter(p => p !== name))
  pre = preRelease(work, name)
}
const judged = pre?.judged ?? []
const functional = pre && !pre.ok && !pre.judged ? `a functional failure: the pre-release ${pre.why}` : null

// What was built is that commit's, to release with its report, passed or not
atCommit(functional)
if (pre?.built) buildAt(work, name, commit)
if (functional) fail(`${name}: ${functional}`)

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
const ok = !failed.length && !judged.length
const pages = judged.map(j => `${j.page}: ${j.why}`).join('; ')
if (failed.length) because(`${name}: a functional failure: deployed tests failed: ${failed.map(r => `${r.package}: ${r.last}`).join('; ')}${judged.length ? `; judged failures too: ${pages}` : ''}`)
else if (!ok) because(`${name}: judged failures alone: ${pages}`)
console.log(JSON.stringify({ package: name, commit, pre: pre && { ok: pre.ok, content: pre.content }, judged, results, none, movedOn, empty: affected.length === 0, findings, ok }))
process.exit(ok ? 0 : 1)
