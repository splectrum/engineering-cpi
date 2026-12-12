// Integration tests (the model task's step 13), local, after the push: a
// changed package of the task pre-released from the task's workspace into
// workspace/build/, and the packages whose minimal install includes it, but
// itself, deployed from there and their runtime tests (deployed) run; all
// passing, the release sign-off, signoff.integration, written into the
// package's repository and pushed. A task's packages each so, a run each,
// in 12's order; workspace/build/ rebuilt by each run, the package's own
// build: run again just before its publish.js (step 14). Run from the layer's root, on haicc's Bare
// (sources/haicc/bare/bin/bare). --dry-run first: the packages it will deploy,
// each with whether it has a deployed set, how many will run; nothing run or
// written (sources/ brought up to date first). An empty set is not by accident: the run says so and signs off.
//   code/            fetched first (sources.sh)
//   workspace/build/ seeded from sources/release/ with the bundles, entries
//                    and addons of every package in the lists of those it
//                    deploys and of the changed one; then the pre-release
//                    (lib/prerelease.js, the workspace its root, as step 10
//                    ran it: a build only from the layer's repositories)
//   the workspace package, pre-released, compared with its main in code/
//   (.git/, modules/node_modules/, test-reports/, package.json's signoff left
//   out): a difference stops it, the files named; step 10 pushed what the
//   pre-release writes, so none is expected
//   movedOn: each carried module whose repository's main in code/ differs
//   from the package's copy, as is (moved on since the push: said, not
//   built in; a module this task pushed is its copy)
//   each deployed set's last line kept in the result
// A package with no bundle (no modules/: base-linux-haicc, an installer):
// no pre-release; its workspace compared with its main as is.
// haiccing's packages only: the release is haiccing's (base-docs-haicc).
//   bare <cpi>/scripts/integrate.js <org>/<package> [--dry-run]
import process from 'bare-process'
import { existsSync, readFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, read, inLayer } from './lib/run.js'
import { cpi, sources, readJson } from './lib/sources.js'
import { pushSignoff } from './lib/signoff.js'
import { seedBuild, workspaceRoot, preRelease } from './lib/prerelease.js'
import { bases } from './lib/layer.js'

const name = process.argv.slice(2).find(a => !a.startsWith('--'))
const dry = process.argv.includes('--dry-run')
if (!name || !/^haiccing\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/integrate.js <org>/<package> [--dry-run]'); process.exit(2) }
inLayer()
const fail = why => { console.error(`${name}: ${why}`); process.exit(1) }
const org = name.split('/')[0]
const code = `${sources}/code`
const work = `${process.cwd()}/workspace`
const build = `${work}/build`

// code/ brought up to date, the release with it
// (its status only: stdout not read, sources.js's line not ours to print)
const s = spawnSync('sh', [`${cpi}/scripts/sources.sh`], { stdio: ['ignore', 'ignore', 'inherit'] })
if (s.status !== 0) fail('sources.sh failed')
// base-engineering-platform's, from its clone (code/node_modules/ resolving)
const { listOf, packagesHere } = await import(`${code}/pear-full-square/base-engineering-platform/index.js`)
if (!existsSync(`${work}/${name}/package.json`)) fail(`not in the workspace (setup.js)`)

// The signed-off commit, the package's main in code/; done already for it?
const pj = readJson(`${code}/${name}/package.json`)
const commit = pj.signoff?.package?.commit
if (!commit) fail('no signoff.package on its main')
if (pj.signoff?.integration?.commit === commit) { console.log(JSON.stringify({ package: name, commit, already: true })); process.exit(0) }

// The packages whose minimal install includes it, but itself: the active
// packages whose list names it.
const active = packagesHere(code, o => o === org).filter(p => p !== name)
const affected = active.filter(p => listOf(code, p).includes(name)).sort()
  .map(p => ({ package: p, deployed: existsSync(`${code}/${p}/test/deployed`) }))
const willRun = affected.filter(a => a.deployed).length
if (dry) { console.log(JSON.stringify({ package: name, commit, dry: true, affected, willRun })); process.exit(0) }

// workspace/build/ seeded from the release, then the pre-release into it
const bundled = existsSync(`${work}/${name}/modules`)
let pre = null
if (bundled) {
  seedBuild(build, org, [...affected.flatMap(a => listOf(code, a.package)), ...listOf(code, name)].filter(p => p !== name))
  pre = preRelease(work, name, workspaceRoot(work, name))
  if (!pre.ok) fail(`the pre-release failed: ${JSON.stringify(pre)}`)
}

// The workspace package, as pre-released, against its main
const ws = `${work}/${name}`
const diffs = run('sh', ['-c', `diff -rq -x .git -x test-reports "${code}/${name}" "${ws}" || true`])
  .split('\n').filter(Boolean)
  .map(l => { const m = /^Only in (.+): (.+)$/.exec(l); const f = m ? `${m[1]}/${m[2]}` : /^Files (.+) and .+ differ$/.exec(l)?.[1] ?? l; return f.replace(`${code}/${name}/`, '').replace(`${ws}/`, '') })
  .filter(f => f !== 'package.json' && f !== 'modules/node_modules' && !f.startsWith('modules/node_modules/'))
const plain = f => { const j = readJson(f); delete j.signoff; return JSON.stringify(j) }
if (plain(`${code}/${name}/package.json`) !== plain(`${ws}/package.json`)) diffs.push('package.json (beyond signoff)')
if (diffs.length) fail(`the workspace differs from its main: ${diffs.join('; ')}`)

// The carried modules moved on since: said, not built in
const { walk, skipOurs } = await import(`${code}/pear-full-square/base-engineering-platform/index.js`)
const same = (a, b) => {
  const x = walk(a, { skip: skipOurs })
  const y = walk(b, { skip: skipOurs })
  return x.length === y.length && x.every((f, i) => f.path === y[i].path && f.link === y[i].link && f.exec === y[i].exec &&
    (f.link !== undefined || readFileSync(`${a}/${f.path}`).equals(readFileSync(`${b}/${f.path}`))))
}
const movedOn = Object.keys(bases()).filter(m => existsSync(`${ws}/modules/${m}`) && existsSync(`${code}/${m}/.git`))
  .filter(m => !same(`${ws}/modules/${m}`, `${code}/${m}`))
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
if (failed.length) { console.log(JSON.stringify({ package: name, commit, results, ok: false })); process.exit(1) }

// The release sign-off
const label = run('git', ['symbolic-ref', '--short', 'HEAD']).slice('task/'.length)
const date = new Date().toISOString().slice(0, 10)
const signoff = pushSignoff({ repo: name, key: 'integration', value: { date, commit }, message: `${label}: signoff.integration, ${commit}${affected.length ? '' : ' (no package\'s minimal install includes it)'}` })
console.log(JSON.stringify({ package: name, commit, pre, results, none, movedOn, empty: affected.length === 0, ok: true, signoff }))
