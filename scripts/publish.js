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
//   bare <cpi>/scripts/publish.js <org> --drop=<package> [--dry-run]
//     as <org> alone, the release made again without a package of <org>
//     (<package> its bare name): the manifest of sources/release/<org>/
//     without <org>/<package>'s entry, so its bundle and its addons no
//     other entry names not carried; <org>-<the new manifest's sha256, 7>.
//     Each other released bundle naming <org>/<package> in its bytes
//     listed in the answer (namedBy), the run and its dry run alike, never
//     refused on (a mention, not a dependency: the people decide). The
//     package not in the manifest (a rerun once the drop is released):
//     nothing done, said so.
// A package: haiccing's only (its builds are workspace/build/'s).
// --dry-run first: what it would create, nothing created (sources/ brought
// up to date first). Run again, a release there is not made again. An upload
// failing partway leaves a release a re-run takes as done (scripts/README.md,
// notes).
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, inLayer } from './lib/run.js'
import { cpi, sources, readJson, entriesOf, builder } from './lib/sources.js'

const args = process.argv.slice(2)
const arg = args.find(a => !a.startsWith('--'))
const dry = args.includes('--dry-run')
// --drop=<package>: with <org> alone, once, its value a bare package name
const drops = args.filter(a => a.startsWith('--drop'))
const drop = drops.length === 1 ? (drops[0].match(/^--drop=([a-z0-9-]+)$/) || [])[1] : null
if (!arg || !/^(haiccing\/[a-z0-9-]+|[a-z0-9-]+)$/.test(arg) || (drops.length && (!drop || arg.includes('/')))) { console.error('bare <cpi>/scripts/publish.js <org> [--drop=<package>] | haiccing/<package> [--dry-run]'); process.exit(2) }
const [org, pkg] = arg.split('/')
const name = pkg ? arg : null
if (name) inLayer()
const fail = why => { console.error(`${arg}: ${why}`); process.exit(1) }
const DOCS = `${org}/${org === 'haiccing' ? 'base-docs-haicc' : `base-docs-${org}`}`
const release = `${sources}/release`
const gh = (...args) => run('gh', args)
const has = (...args) => spawnSync('gh', args, { stdio: ['ignore', 'ignore', 'ignore'] }).status === 0
const sha256 = f => run('sha256sum', [f]).split(' ')[0]
// A manifest as orgRelease writes it, and its sha256 (written in a folder of
// its own, removed after).
const manifestText = manifest => JSON.stringify(manifest, null, 2) + '\n'
function sha256Of (text) {
  const dir = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/cpi-publish-`)
  try {
    writeFileSync(`${dir}/manifest.json`, text)
    return sha256(`${dir}/manifest.json`)
  } finally { rmSync(dir, { recursive: true }) }
}

// code/ and the release brought up to date
// (its status only: stdout not read, sources.js's line not ours to print)
const s = spawnSync('sh', [`${cpi}/scripts/sources.sh`], { stdio: ['ignore', 'ignore', 'inherit'] })
if (s.status !== 0) fail('sources.sh failed')

// The organisation's release: a manifest, its bundles and addons from the
// folders given ({ <name>: folder }, the rest sources/release/).
function orgRelease (tag, manifest, from, notes) {
  const tmp = run('mktemp', ['-d'])
  run('mkdir', ['-p', `${tmp}/x/addons`])
  const files = [`${tmp}/manifest.json`, `${tmp}/addons.tar`]
  writeFileSync(`${tmp}/manifest.json`, manifestText(manifest))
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

// The organisation's release again, nothing changed; or, --drop, without
// one package.
if (!name) {
  if (org !== 'haiccing') run(`${sources}/bin/haicc`, ['sources', 'download', org])
  const manifest = readJson(`${release}/${org}/manifest.json`)
  let tag = `${org}-${sha256(`${release}/${org}/manifest.json`).slice(0, 7)}`
  let notes = `${org}'s packages, every one carried (its manifest as released)`
  let dropped = {}
  if (drop) {
    const gone = `${org}/${drop}`
    if (!manifest.packages[gone]) {
      console.log(JSON.stringify({ org, dry, repo: DOCS, drop: gone, inManifest: false, done: false, note: `not in ${org}'s released manifest: nothing to drop, nothing done` }))
      process.exit(0)
    }
    // each other released bundle naming it, by its bytes: listed, not refused
    const namedBy = Object.entries(manifest.packages)
      .filter(([n, e]) => n !== gone && readFileSync(`${release}/${e.file}`).includes(gone))
      .map(([n]) => n)
    delete manifest.packages[gone]
    tag = `${org}-${sha256Of(manifestText(manifest)).slice(0, 7)}`
    notes = `${org}'s packages, ${gone} dropped (its manifest as released, without it)`
    dropped = { drop: gone, namedBy }
  }
  const there = has('release', 'view', tag, '-R', DOCS)
  const plan = { org, dry, repo: DOCS, tag, packages: Object.keys(manifest.packages).length, ...dropped, there }
  if (!dry && !there) orgRelease(tag, manifest, {}, notes)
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
