// Release (a release's release, model-release/steps.md), local, after integrate.js, on haicc's
// Bare, with gh. Each package released on its own, in its own repository
// (base-docs-hdlc, "Released on its own"): its latest release, r-<commit,
// 7>, carries <package>.bundle, <package>.json (its manifest entry as the
// builder writes it, its commit the signed-off one, bare with it) and its
// own addons.tar (every addon the entry names). No set is released: a
// context composes its own from the packages' latest releases (CPI's
// planning, sources.sh --refresh; an install; both through haicc sources
// download). sources/ is never brought up to date here (the
// planning list's), no earlier release read.
//   bare <cpi>/scripts/publish.js <org>/<package> [--dry-run]
//     from a release's layer's root: a package released, its build tested in
//     workspace/build/ (its integrate.js run just before: the
//     build its own); a release's packages each so, in its list's order. Its main
//     read from the package's repository itself, local's own copy
//     (lib/repos.js's copyOf, synced with GitHub). Refused without
//     signoff.integration for the signed-off commit, or with a report not
//     current and passed (base-package-builder's lib/report.js), but for
//     judged failures alone (lib/prerelease.js's judgedOf: the build
//     holding that report): released, each named in its notes, its page and
//     why, a rule's failed example and a page with no verdict each apart. Its
//     bundle and addons as the build wrote them (not checked again).
//     A package with no bundle (no modules/), an installer
//     (base-linux-haicc): its release r-<commit, 7>, its asset
//     haicc-install.sh at the signed-off commit, latest (the install
//     fetches it from there).
//   bare <cpi>/scripts/publish.js <org> --split [--dry-run]
//     from anywhere, once (the move from the organisation's release): each
//     package of sources/release/<org>/manifest.json (as downloaded from
//     that release, its bundles and addons there) that sources.json lists
//     (its packages, lib/packages.js's listedPackages, as sources.js
//     gives haicc's download; one it does not list left out, said: left)
//     put into its own
//     release, r-<its entry's commit, 7>, on its own repository, target
//     that commit, latest; its bundle and addons as downloaded (not checked
//     again).
//     One whose tag has a release already (a per-package release before
//     the organisation's): the assets it lacks of the three added to it
//     (add); with all three, there, nothing done.
// The release made with --target <commit> --latest; run again, a release
// there is not made again. --dry-run first: what it would create, nothing
// created. An upload failing partway leaves a release a re-run takes as
// done (scripts/README.md, notes).
import process from 'bare-process'
import { writeFileSync, existsSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, read, inLayer, fail } from './lib/run.js'
import { cpi, sources, readJson, entriesOf, builder } from './lib/sources.js'
import { listedPackages } from './lib/packages.js'
import { copyOf } from './lib/repos.js'
import { judgedOf } from './lib/prerelease.js'

const USAGE = 'bare <cpi>/scripts/publish.js <org>/<package> [--dry-run] | <org> --split [--dry-run]'
const args = process.argv.slice(2)
const given = args.filter(a => !a.startsWith('--'))
const dry = args.includes('--dry-run')
const split = args.includes('--split')
const arg = given[0]
if (given.length !== 1 || args.some(a => a.startsWith('--') && !['--dry-run', '--split'].includes(a)) ||
  !(split ? /^[a-z0-9-]+$/.test(arg) : /^haiccing\/[a-z0-9-]+$/.test(arg))) { console.error(USAGE); process.exit(2) }
const [org] = arg.split('/')
const gh = (...a) => run('gh', a)
const has = (...a) => spawnSync('gh', a, { stdio: ['ignore', 'ignore', 'ignore'] }).status === 0

// A release's asset names, or null where there is none (gh release view).
function assetsOf (name, tag) {
  const r = read('gh', ['release', 'view', tag, '-R', name, '--json', 'assets', '--jq', '.assets[].name'], { stderr: 'ignore' })
  return r.status === 0 ? String(r.stdout).split('\n').filter(Boolean) : null
}

// A package's own release: its bundle, its entry and its addons from the
// folder given (<from>/<entry.file>, <from>/addons/<sha256>), as they are
// there (the build and the download the boundaries, not checked again);
// created on its repository, latest; or, given the
// assets to add, those uploaded to its release there already.
function ownRelease (name, entry, from, notes, add = null) {
  const pkg = name.split('/')[1]
  const tag = `r-${entry.commit.slice(0, 7)}`
  const tmp = run('mktemp', ['-d'])
  try {
    run('mkdir', ['-p', `${tmp}/x/addons`])
    run('cp', [`${from}/${entry.file}`, `${tmp}/${pkg}.bundle`])
    for (const a of entry.addons) run('cp', [`${from}/addons/${a}`, `${tmp}/x/addons/${a}`])
    run('tar', ['-cf', `${tmp}/addons.tar`, '-C', `${tmp}/x`, 'addons'])
    writeFileSync(`${tmp}/${pkg}.json`, JSON.stringify(entry, null, 2) + '\n')
    if (add) { gh('release', 'upload', tag, '-R', name, ...add.map(a => `${tmp}/${a}`)); return }
    gh('release', 'create', tag, '-R', name, '--target', entry.commit, '--latest', '--title', tag, '--notes', notes, `${tmp}/${pkg}.bundle`, `${tmp}/${pkg}.json`, `${tmp}/addons.tar`)
  } finally { run('rm', ['-rf', tmp]) }
}

// --split: each package of the organisation's release as downloaded, into
// its own release.
if (split) {
  const release = `${sources}/release`
  const entries = entriesOf(release, org)
  if (!Object.keys(entries).length) fail(`${org}: no manifest in ${release}/${org}/ (nothing to split)`)
  // the list: sources.json's packages, as sources.js gives haicc's download
  // (lib/packages.js's listedPackages), from the clones as they are
  const listed = listedPackages(`${sources}/code`, readJson(`${cpi}/scripts/sources.json`).code)
  const left = Object.keys(entries).filter(n => !listed.includes(n))
  for (const n of left) console.error(`${n}: not listed, left out`)
  const packages = []
  for (const [name, entry] of Object.entries(entries).filter(([n]) => listed.includes(n))) {
    const pkg = name.split('/')[1]
    const tag = `r-${entry.commit.slice(0, 7)}`
    // a release there already (a per-package release before the
    // organisation's): its missing assets added; with all three, there
    const assets = assetsOf(name, tag)
    const add = assets && [`${pkg}.bundle`, `${pkg}.json`, 'addons.tar'].filter(a => !assets.includes(a))
    const there = Boolean(assets) && !add.length
    if (!dry && !there) ownRelease(name, entry, release, `${name} at ${entry.commit}, from ${org}'s organisation release`, assets ? add : null)
    packages.push({ package: name, tag, there, ...(assets && !there ? { add } : {}) })
  }
  console.log(JSON.stringify({ org, split: true, dry, packages, left, done: !dry }))
  process.exit(0)
}

inLayer()
const name = arg
const ws = `${process.cwd()}/workspace/${name}`
const build = `${process.cwd()}/workspace/build`
// Its main, the commit push pushed: local's own copy, synced with GitHub.
const main = copyOf(name)
const pj = readJson(`${main}/package.json`)
const commit = pj.signoff?.package?.commit
if (!commit) fail(`${arg}: no signoff.package on its main`)
if (pj.signoff?.integration?.commit !== commit) fail(`${arg}: no signoff.integration for ${commit} (integrate.js)`)
const tag = `r-${commit.slice(0, 7)}`
const there = has('release', 'view', tag, '-R', name)

// An installer: its own release alone, latest, from the signed-off commit.
if (!existsSync(`${ws}/modules`)) {
  if (!existsSync(`${ws}/haicc-install.sh`)) fail(`${arg}: no modules/ and no haicc-install.sh: neither a package with a bundle nor an installer`)
  const plan = { package: name, commit, dry, installer: true, own: { repo: name, tag, assets: ['haicc-install.sh'], there } }
  if (!dry && !there) {
    const tmp = run('mktemp', ['-d'])
    run('sh', ['-c', `git -C "${main}" show ${commit}:haicc-install.sh > "${tmp}/haicc-install.sh"`])
    gh('release', 'create', tag, '-R', name, '--target', commit, '--latest', '--title', tag, '--notes', `${name} at ${commit}`, `${tmp}/haicc-install.sh`)
    run('rm', ['-rf', tmp])
  }
  console.log(JSON.stringify({ ...plan, done: !dry || there }))
  process.exit(0)
}

const entry = entriesOf(build, org)[name]
if (!entry) fail(`${arg}: not in workspace/build/ (integrate.js)`)
const { statusOf, reportOf } = await import(`${builder}/lib/report.js`)
const report = statusOf(ws, entry.content)
const judged = report === 'current' ? [] : report === 'failed' ? judgedOf(`${process.cwd()}/workspace`, name, reportOf(ws)) : null
if (!judged) fail(`${arg}: its report is ${report}, not current and passed${report === 'failed' ? ', a functional failure in it, or not the one its build holds' : ''}`)
// The notes: what is released, then the judged failures.
const listed = (heading, of) => of.length ? ['', heading, '', ...of.map(j => `- ${j.page}: ${j.why}`)] : []
const isExample = j => j.page.startsWith('example ')
const pages = judged.filter(j => !isExample(j))
const notes = [`${name} released at ${commit}`,
  ...listed('Known issues, pages an agent judged to fail a rule:', pages.filter(j => j.verdict)),
  ...listed('Examples of a rule an agent did not judge as their names say:', judged.filter(isExample)),
  ...listed('Pages an agent gave no verdict on:', pages.filter(j => !j.verdict))].join('\n')
const pkg = name.split('/')[1]
const plan = { package: name, commit, dry, repo: name, tag, assets: [`${pkg}.bundle`, `${pkg}.json`, 'addons.tar'], judged, there }
if (!dry && !there) ownRelease(name, { ...entry, commit }, build, notes)
console.log(JSON.stringify({ ...plan, done: !dry || there }))
