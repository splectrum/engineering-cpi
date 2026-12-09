// Release (the model task's step 14), local, after integrate.js: the build
// tested in workspace/build/ published as the package's release. Run from the
// layer's root, on haicc's Bare, with gh. Refused without signoff.integration
// for the signed-off commit, or with a report not current and passed
// (base-package-builder's lib/report.js). In order, a re-run finishing the
// half that is missing:
//   1. the package's own release, r-<commit, 7> on its repository, its
//      assets <package>.bundle and <package>-addons.tar (addons/<sha256>):
//      what haicc downloads, from the package's latest release; created
//      not latest
//   2. base-docs-haicc's next release, tag <org>/<package>-r-<commit, 7> on
//      its main, marked latest: the latest release's other assets carried
//      over, its manifest.json with only this package's entry replaced or
//      added, the entry's commit the package's own
//   3. the package's own release marked latest, now that the manifest
//      names it (a download before it gets the release before, as the
//      manifest before it says)
// A package with no bundle (no modules/), an installer (base-linux-haicc):
// its own release alone, its asset haicc-install.sh, marked latest (the
// install fetches it from there); the manifest untouched; refused only
// without signoff.integration.
// --dry-run first: what it would create and change, nothing created (sources/
// brought up to date first). haiccing's packages only. A half whose upload
// failed partway is taken as done by a re-run (scripts/README.md, notes).
//   bare <cpi>/scripts/publish.js <org>/<package> [--dry-run]
import process from 'bare-process'
import { writeFileSync, readdirSync, existsSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, inLayer } from './lib/run.js'
import { cpi, sources, readJson, entriesOf, builder } from './lib/sources.js'

const name = process.argv.slice(2).find(a => !a.startsWith('--'))
const dry = process.argv.includes('--dry-run')
if (!name || !/^haiccing\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/publish.js <org>/<package> [--dry-run]'); process.exit(2) }
inLayer()
const fail = why => { console.error(`${name}: ${why}`); process.exit(1) }
const [org, pkg] = name.split('/')
const DOCS = `${org}/base-docs-haicc`
const ws = `${process.cwd()}/workspace/${name}`
const build = `${process.cwd()}/workspace/build`
const gh = (...args) => run('gh', args)
const has = (...args) => spawnSync('gh', args, { stdio: ['ignore', 'ignore', 'ignore'] }).status === 0

// code/ brought up to date: the signed-off commit and its integration
const s = spawnSync('sh', [`${cpi}/scripts/sources.sh`], { stdio: ['ignore', 'pipe', 'inherit'] })
if (s.status !== 0) fail('sources.sh failed')
const pj = readJson(`${sources}/code/${name}/package.json`)
const commit = pj.signoff?.package?.commit
if (!commit) fail('no signoff.package on its main')
if (pj.signoff?.integration?.commit !== commit) fail(`no signoff.integration for ${commit} (integrate.js)`)
const tag = `r-${commit.slice(0, 7)}`
const own = has('release', 'view', tag, '-R', name)

// An installer: its own release alone, marked latest.
if (!existsSync(`${ws}/modules`)) {
  if (!existsSync(`${ws}/haicc-install.sh`)) fail('no modules/ and no haicc-install.sh: neither a package with a bundle nor an installer')
  const plan = { package: name, commit, dry, installer: true, own: { repo: name, tag, assets: ['haicc-install.sh'], there: own, latest: true } }
  if (!dry && !own) gh('release', 'create', tag, '-R', name, '--target', commit, '--latest', '--title', tag, '--notes', `${name} at ${commit}`, `${ws}/haicc-install.sh`)
  if (!dry && own) gh('release', 'edit', tag, '-R', name, '--latest')
  console.log(JSON.stringify({ ...plan, done: !dry }))
  process.exit(0)
}

const entry = entriesOf(build, org)[name]
if (!entry) fail('not in workspace/build/ (integrate.js)')
const { statusOf } = await import(`${builder}/lib/report.js`)
const report = statusOf(ws, entry.content)
if (report !== 'current') fail(`its report is ${report}, not current and passed`)

const docsTag = `${name}-${tag}`
const docs = has('release', 'view', docsTag, '-R', DOCS)
const latest = JSON.parse(gh('release', 'view', '-R', DOCS, '--json', 'tagName,assets'))
const plan = {
  package: name, commit, dry,
  own: { repo: name, tag, assets: [`${pkg}.bundle`, `${pkg}-addons.tar`], there: own },
  docs: { repo: DOCS, tag: docsTag, from: latest.tagName, carried: latest.assets.map(a => a.name).filter(n => n !== 'manifest.json'), manifest: 'manifest.json', there: docs }
}
if (dry) { console.log(JSON.stringify({ ...plan, done: own && docs })); process.exit(0) }

const tmp = run('mktemp', ['-d'])
if (!own) {
  run('cp', [`${build}/${entry.file}`, `${tmp}/${pkg}.bundle`])
  run('mkdir', ['-p', `${tmp}/x/addons`])
  for (const a of entry.addons) run('cp', [`${build}/addons/${a}`, `${tmp}/x/addons/${a}`])
  run('tar', ['-cf', `${tmp}/${pkg}-addons.tar`, '-C', `${tmp}/x`, 'addons'])
  gh('release', 'create', tag, '-R', name, '--target', commit, '--latest=false', '--title', tag, '--notes', `${name} at ${commit}`, `${tmp}/${pkg}.bundle`, `${tmp}/${pkg}-addons.tar`)
}
if (!docs) {
  run('mkdir', ['-p', `${tmp}/docs`])
  gh('release', 'download', latest.tagName, '-R', DOCS, '-D', `${tmp}/docs`)
  const manifest = readJson(`${tmp}/docs/manifest.json`)
  manifest.packages[name] = { ...entry, commit }
  manifest.packages = Object.fromEntries(Object.entries(manifest.packages).sort(([a], [b]) => a < b ? -1 : 1))
  writeFileSync(`${tmp}/docs/manifest.json`, JSON.stringify(manifest, null, 2) + '\n')
  const files = readdirSync(`${tmp}/docs`).map(f => `${tmp}/docs/${f}`)
  gh('release', 'create', docsTag, '-R', DOCS, '--target', 'main', '--latest', '--title', docsTag, '--notes', `${name} released at ${commit}`, ...files)
}
// the manifest names it: the package's own release now its latest
gh('release', 'edit', tag, '-R', name, '--latest')
run('rm', ['-rf', tmp])
console.log(JSON.stringify({ ...plan, done: true }))
