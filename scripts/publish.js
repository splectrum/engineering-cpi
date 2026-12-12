// Release (the model task's step 14), local, after integrate.js, on haicc's
// Bare, with gh. An organisation's packages are released together: the
// latest release of its documentation package (base-docs-<platform>;
// haiccing's base-docs-haicc), which `haicc sources download` reads, carries
// its manifest.json, every package's bundle (<package>.bundle) and the
// addons (addons.tar, every one the manifest names): manifest and bundles
// change in one release, and a download takes all of them from it.
//   bare <cpi>/scripts/publish.js <org>/<package> [--dry-run]
//     from the layer's root: a package of the task, its build tested in
//     workspace/build/ released (its integrate.js run just before: the
//     build its own); a task's packages each so, in 12's order, each
//     release on the one before (sources.sh first, the latest release). Refused without signoff.integration for the signed-off
//     commit, or with a report not current and passed (base-package-
//     builder's lib/report.js). The organisation's release
//     <org>/<package>-r-<commit, 7> on base-docs-haicc's main, latest: the
//     manifest with this package's entry replaced or added (its commit the
//     package's own), its bundle and addons the build's, the rest as
//     sources/release/ holds them (sources.sh, checked as downloaded).
//     A package with no bundle (no modules/), an installer
//     (base-linux-haicc): its own release alone, r-<commit, 7>, its asset
//     haicc-install.sh at the signed-off commit, latest (the install
//     fetches it from there); the organisation's release untouched.
//   bare <cpi>/scripts/publish.js <org> [--dry-run]
//     from anywhere, any organisation (splectral too): the organisation's
//     release made again as released, nothing changed: <org>-<the
//     manifest's sha256, 7>; to carry every package where an earlier
//     release did not. Its packages downloaded first into sources/release/
//     (haicc sources download <org>, checked as downloaded).
// A package: haiccing's only (its builds are workspace/build/'s).
// --dry-run first: what it would create, nothing created (sources/ brought
// up to date first). Run again, a release there is not made again. An upload
// failing partway leaves a release a re-run takes as done (scripts/README.md,
// notes).
import process from 'bare-process'
import { writeFileSync, existsSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, inLayer } from './lib/run.js'
import { cpi, sources, readJson, entriesOf, builder } from './lib/sources.js'

const arg = process.argv.slice(2).find(a => !a.startsWith('--'))
const dry = process.argv.includes('--dry-run')
if (!arg || !/^(haiccing\/[a-z0-9-]+|[a-z0-9-]+)$/.test(arg)) { console.error('bare <cpi>/scripts/publish.js <org> | haiccing/<package> [--dry-run]'); process.exit(2) }
const [org, pkg] = arg.split('/')
const name = pkg ? arg : null
if (name) inLayer()
const fail = why => { console.error(`${arg}: ${why}`); process.exit(1) }
const DOCS = `${org}/${org === 'haiccing' ? 'base-docs-haicc' : `base-docs-${org}`}`
const release = `${sources}/release`
const gh = (...args) => run('gh', args)
const has = (...args) => spawnSync('gh', args, { stdio: ['ignore', 'ignore', 'ignore'] }).status === 0
const sha256 = f => run('sha256sum', [f]).split(' ')[0]

// code/ and the release brought up to date
const s = spawnSync('sh', [`${cpi}/scripts/sources.sh`], { stdio: ['ignore', 'pipe', 'inherit'] })
if (s.status !== 0) fail('sources.sh failed')

// The organisation's release: a manifest, its bundles and addons from the
// folders given ({ <name>: folder }, the rest sources/release/).
function orgRelease (tag, manifest, from, notes) {
  const tmp = run('mktemp', ['-d'])
  run('mkdir', ['-p', `${tmp}/x/addons`])
  const files = [`${tmp}/manifest.json`, `${tmp}/addons.tar`]
  writeFileSync(`${tmp}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n')
  for (const [n, e] of Object.entries(manifest.packages)) {
    const dir = from[n] || release
    const to = `${tmp}/${n.split('/')[1]}.bundle`
    run('cp', [`${dir}/${e.file}`, to])
    if (sha256(to) !== e.sha256) fail(`${n}: its bundle not as the manifest says (sha256)`)
    files.push(to)
    for (const a of e.addons) {
      run('cp', [`${dir}/addons/${a}`, `${tmp}/x/addons/${a}`])
      if (sha256(`${tmp}/x/addons/${a}`) !== a) fail(`${n}: addon ${a} not as named (sha256)`)
    }
  }
  run('tar', ['-cf', `${tmp}/addons.tar`, '-C', `${tmp}/x`, 'addons'])
  gh('release', 'create', tag, '-R', DOCS, '--target', 'main', '--latest', '--title', tag, '--notes', notes, ...files)
  run('rm', ['-rf', tmp])
}
const sorted = packages => Object.fromEntries(Object.entries(packages).sort(([a], [b]) => a < b ? -1 : 1))

// The organisation's release again, nothing changed.
if (!name) {
  if (org !== 'haiccing') run(`${sources}/bin/haicc`, ['sources', 'download', org])
  const manifest = readJson(`${release}/${org}/manifest.json`)
  const tag = `${org}-${sha256(`${release}/${org}/manifest.json`).slice(0, 7)}`
  const there = has('release', 'view', tag, '-R', DOCS)
  const plan = { org, dry, repo: DOCS, tag, packages: Object.keys(manifest.packages).length, there }
  if (!dry && !there) orgRelease(tag, manifest, {}, `${org}'s packages, every one carried (its manifest as released)`)
  console.log(JSON.stringify({ ...plan, done: !dry || there }))
  process.exit(0)
}

const ws = `${process.cwd()}/workspace/${name}`
const build = `${process.cwd()}/workspace/build`
const pj = readJson(`${sources}/code/${name}/package.json`)
const commit = pj.signoff?.package?.commit
if (!commit) fail('no signoff.package on its main')
if (pj.signoff?.integration?.commit !== commit) fail(`no signoff.integration for ${commit} (integrate.js)`)
const tag = `r-${commit.slice(0, 7)}`

// An installer: its own release alone, latest, from the signed-off commit.
if (!existsSync(`${ws}/modules`)) {
  if (!existsSync(`${ws}/haicc-install.sh`)) fail('no modules/ and no haicc-install.sh: neither a package with a bundle nor an installer')
  const own = has('release', 'view', tag, '-R', name)
  const plan = { package: name, commit, dry, installer: true, own: { repo: name, tag, assets: ['haicc-install.sh'], there: own } }
  if (!dry && !own) {
    const tmp = run('mktemp', ['-d'])
    run('sh', ['-c', `git -C "${sources}/code/${name}" fetch -q --depth 1 origin ${commit} && git -C "${sources}/code/${name}" show ${commit}:haicc-install.sh > "${tmp}/haicc-install.sh"`])
    gh('release', 'create', tag, '-R', name, '--target', commit, '--latest', '--title', tag, '--notes', `${name} at ${commit}`, `${tmp}/haicc-install.sh`)
    run('rm', ['-rf', tmp])
  }
  console.log(JSON.stringify({ ...plan, done: !dry || own }))
  process.exit(0)
}

const entry = entriesOf(build, org)[name]
if (!entry) fail('not in workspace/build/ (integrate.js)')
const { statusOf } = await import(`${builder}/lib/report.js`)
const report = statusOf(ws, entry.content)
if (report !== 'current') fail(`its report is ${report}, not current and passed`)
const docsTag = `${name}-${tag}`
const there = has('release', 'view', docsTag, '-R', DOCS)
const plan = { package: name, commit, dry, repo: DOCS, tag: docsTag, there }
if (!dry && !there) {
  const manifest = readJson(`${release}/${org}/manifest.json`)
  manifest.packages[name] = { ...entry, commit }
  manifest.packages = sorted(manifest.packages)
  orgRelease(docsTag, manifest, { [name]: build }, `${name} released at ${commit}`)
}
console.log(JSON.stringify({ ...plan, done: !dry || there }))
