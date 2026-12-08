// Integration tests (the model task's step 13), local, after the push: the
// changed package pre-released from the task's workspace into
// workspace/build/, and the packages whose minimal install includes it, but
// itself, deployed from there and their runtime tests (deployed) run; all
// passing, the release sign-off, signoff.integration, written into the
// package's repository and pushed. Run from the layer's root, on haicc's Bare
// (sources/haicc/bare/bin/bare). --dry-run first: the packages it will deploy,
// each with whether it has a deployed set, how many will run; nothing run or
// written. An empty set is not by accident: the run says so and signs off.
//   code/            fetched first (sources.sh)
//   workspace/build/ seeded from sources/release/ with the bundles, entries
//                    and addons of every package in the lists of those it
//                    deploys and of the changed one, and base-boot-boot's
//                    (the deployed sets boot with it); then the pre-release
//                    (base-package-builder's package-test.js, --root code/)
//   the workspace package, pre-released, compared with its main in code/
//   (modules/node_modules/, test-reports/, package.json's signoff left out):
//   a difference stops it, the files named
//   bare <cpi>/scripts/integrate.js <org>/<package> [--dry-run]
import process from 'bare-process'
import { existsSync, readdirSync, writeFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, inLayer } from './lib/run.js'
import { cpi, sources, readJson, entriesOf, builder } from './lib/sources.js'
import { pushSignoff } from './lib/signoff.js'

const name = process.argv.slice(2).find(a => !a.startsWith('--'))
const dry = process.argv.includes('--dry-run')
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/integrate.js <org>/<package> [--dry-run]'); process.exit(2) }
inLayer()
const fail = why => { console.error(`${name}: ${why}`); process.exit(1) }
const org = name.split('/')[0]
const code = `${sources}/code`
const release = `${sources}/release`
const work = `${process.cwd()}/workspace`
const build = `${work}/build`
const listOf = pkg => existsSync(`${code}/${pkg}/mrepo/packages/.layer.json`) ? readJson(`${code}/${pkg}/mrepo/packages/.layer.json`).packages : []

// code/ brought up to date, the release with it
const s = spawnSync('sh', [`${cpi}/scripts/sources.sh`], { stdio: ['ignore', 'pipe', 'inherit'] })
if (s.status !== 0) fail('sources.sh failed')
if (!existsSync(`${work}/${name}/package.json`)) fail(`not in the workspace (setup.js)`)

// The signed-off commit, the package's main in code/; done already for it?
const pj = readJson(`${code}/${name}/package.json`)
const commit = pj.signoff?.package?.commit
if (!commit) fail('no signoff.package on its main')
if (pj.signoff?.integration?.commit === commit) { console.log(JSON.stringify({ package: name, commit, already: true })); process.exit(0) }

// The packages whose minimal install includes it, but itself: the active
// packages whose list names it.
const active = readdirSync(`${code}/${org}`).map(p => `${org}/${p}`)
  .filter(p => p !== name && existsSync(`${code}/${p}/package.json`) && readJson(`${code}/${p}/package.json`).status === 'active')
const affected = active.filter(p => listOf(p).includes(name)).sort()
  .map(p => ({ package: p, deployed: existsSync(`${code}/${p}/test/deployed`) }))
const willRun = affected.filter(a => a.deployed).length
if (dry) { console.log(JSON.stringify({ package: name, commit, dry: true, affected, willRun })); process.exit(0) }

// workspace/build/ seeded from the release, then the pre-release into it
const released = entriesOf(release, org)
const seed = [...new Set([...affected.flatMap(a => listOf(a.package)), ...listOf(name), `${org}/base-boot-boot`])].filter(p => p !== name)
run('rm', ['-rf', build])
run('mkdir', ['-p', `${build}/${org}`, `${build}/addons`])
const manifest = { packages: {}, depends: readJson(`${release}/${org}/manifest.json`).depends }
for (const p of seed) {
  const e = released[p]
  if (!e) fail(`${p}: not in the release, nothing to deploy it from`)
  run('cp', [`${release}/${e.file}`, `${build}/${e.file}`])
  for (const a of e.addons) run('cp', [`${release}/addons/${a}`, `${build}/addons/${a}`])
  manifest.packages[p] = e
}
writeFileSync(`${build}/${org}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n')
const pre = spawnSync(process.execPath, [`${builder}/package-test.js`, `${work}/${name}`, `--out=${build}`, `--root=${code}`, '--force'], { stdio: ['ignore', 'pipe', 'inherit'] })
const preLine = String(pre.stdout).trim().split('\n').at(-1)
if (pre.status !== 0) fail(`the pre-release failed: ${preLine}`)

// The workspace package, as pre-released, against its main
const ws = `${work}/${name}`
const diffs = run('sh', ['-c', `diff -rq -x .git -x node_modules -x test-reports -x package.json "${code}/${name}" "${ws}" || true`])
  .split('\n').filter(Boolean)
const plain = f => { const j = readJson(f); delete j.signoff; return JSON.stringify(j) }
if (plain(`${code}/${name}/package.json`) !== plain(`${ws}/package.json`)) diffs.push('package.json (beyond signoff)')
if (diffs.length) fail(`the workspace differs from its main: ${diffs.join('; ')}`)

// Each deployed set, from workspace/build/
const results = []
for (const a of affected) {
  if (!a.deployed) { results.push({ ...a, ran: false }); continue }
  const e = readJson(`${build}/${org}/manifest.json`).packages[a.package]
  const r = spawnSync(process.execPath, [`${build}/${e.file}`, '/test/deployed'], { stdio: ['ignore', 'pipe', 'inherit'], env: { ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])), SOURCES: build } })
  results.push({ ...a, ran: true, ok: r.status === 0 })
}
const failed = results.filter(r => r.ran && !r.ok)
const none = results.filter(r => !r.ran).map(r => r.package)
if (failed.length) { console.log(JSON.stringify({ package: name, commit, results, ok: false })); process.exit(1) }

// The release sign-off
const label = run('git', ['symbolic-ref', '--short', 'HEAD']).slice('task/'.length)
const date = new Date().toISOString().slice(0, 10)
const signoff = pushSignoff({ repo: name, key: 'integration', value: { date, commit }, message: `${label}: signoff.integration, ${commit}${affected.length ? '' : ' (no package\'s minimal install includes it)'}` })
console.log(JSON.stringify({ package: name, commit, pre: JSON.parse(preLine), results, none, empty: affected.length === 0, ok: true, signoff }))
