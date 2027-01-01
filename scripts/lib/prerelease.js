// A workspace package's pre-release into workspace/build/, the same in the
// cloud's package testing (test.js, package-test) and local's integration
// (integrate.js, integrate): build/ seeded from sources/release/ with the
// bundles, entries and addons of the packages given (base-boot-boot's
// added: a test set boots with it), then the builder's package/test
// requested over the workspace package, the workspace its root. A build is
// only ever from the layer's repositories, never from sources/code/ alone
// (baseline, package-test, integrate). It
// writes into the package what the builder generates (its module copies,
// modules/README.md, third-party.json, test-reports/), so what is pushed is
// what is released. Never run before sources/ is filled (sources.sh): the
// root's modules read from its code/, the released builder from its release/.
// The builder (builderOf): the task's, its workspace main.js, when
// haiccing/base-package-builder is a package of the task, else the released
// bundle; a builder module changed in another package's copy alone never
// runs it. The task's is assembled first, by the released one
// (package/assemble), from its own root: an assembly takes every module
// from the root it is given, and its main.js runs on modules/node_modules/,
// never committed. An assembly refused stops the script, its answer said.
// The outcome (preRelease): the last full report removed first, so one there
// is this run's. Passed, all four: the builder's answer ok, a full report
// there, naming the content of the bundle just built (build/'s manifest),
// its ok; the answer alone does not tell (ok on a run not passed). Otherwise
// why says which: refused, broken off, not passed, each with the answer.
// The root, the workspace (workspaceRoot): every module of sources/code/'s
// root copied to workspace/pear-full-square/ (a module the package comes to
// need found there), each the package carries the package's copy alone (the
// task's change kept; the copy is the module's repository as is). The
// modules are pear-full-square's: another organisation's stops it. The
// modules a package carries listed by lib/layer.js's carried, from the
// current folder's workspace/, the layer's root.
// Its third-party code planning's (sources/code/node_modules/, as the
// planning list's sources update left it: no npm, nothing fetched in a
// task), linked; a layer's own copy of an own third-party repository (a
// list's GitHub entry, workspace/also/<org>/<repo>) placed packed over
// it, in a real folder (below). workspace/package.json the root's, its
// workspaces the task's. Nothing written in sources/.
// A file deleted from a module the package does not carry, by a tombstone:
// an empty file at workspace/tombstones/<org>/<module>/<path>, committed in
// the layer; removed after copying the module's clone, each run. A carried
// module needs none: its copy alone is the root's. Only
// pear-full-square/<module>/<path> of a module in the root: another stops
// it; one whose file is not there said (stderr), nothing removed.
//   seedBuild(build, org, packages)
//   workspaceRoot(name) -> the root, the current folder's workspace/
//   preRelease(work, name) -> { package, ok, content, report, why }: its
//     root made, the builder run; content the bundle's, report the full
//     report as data, null when none was written, why null when passed
import process from 'bare-process'
import { writeFileSync, existsSync, symlinkSync, readdirSync, lstatSync, readlinkSync, unlinkSync, renameSync } from 'bare-fs'
import { run, read, fail } from './run.js'
import { sources, readJson, entriesOf } from './sources.js'
import { carried as carriedBy, packages } from './layer.js'
import { packedCopy, readList, githubOf } from './third-party.js'

const release = `${sources}/release`
const BUILDER = 'haiccing/base-package-builder'

export function seedBuild (build, org, packages) {
  const released = entriesOf(release, org)
  run('rm', ['-rf', build])
  run('mkdir', ['-p', `${build}/${org}`, `${build}/addons`])
  const manifest = { packages: {}, depends: readJson(`${release}/${org}/manifest.json`).depends }
  for (const p of new Set([...packages, `${org}/base-boot-boot`])) {
    const e = released[p]
    if (!e) fail(`${p}: not in the release, nothing to seed it from`)
    run('cp', [`${release}/${e.file}`, `${build}/${e.file}`])
    for (const a of e.addons) run('cp', [`${release}/addons/${a}`, `${build}/addons/${a}`])
    manifest.packages[p] = e
  }
  writeFileSync(`${build}/${org}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n')
}

export function workspaceRoot (name) {
  const code = `${sources}/code`
  const work = `${process.cwd()}/workspace`
  const pkg = `${work}/${name}`
  const carried = carriedBy(name)
  const other = [...new Set(carried.map(m => m.split('/')[0]))].filter(o => o !== 'pear-full-square')
  if (other.length) fail(`${name}: modules of ${other.join(', ')}; only pear-full-square's are built here`)
  const top = readJson(`${code}/package.json`)
  run('rm', ['-rf', `${work}/pear-full-square`])
  for (const m of top.workspaces) {
    run('mkdir', ['-p', `${work}/${m}`])
    run('sh', ['-c', `cp -a "${code}/${m}/." "${work}/${m}/" && rm -rf "${work}/${m}/.git"`])
  }
  // A carried module the package's copy alone, not on top of its clone:
  // the copy is the module's repository as is.
  const copies = carried.map(m => [m, `${pkg}/modules/${m}`])
  for (const [m, from] of copies) {
    run('rm', ['-rf', `${work}/${m}`])
    run('mkdir', ['-p', `${work}/${m}`])
    run('cp', ['-a', `${from}/.`, `${work}/${m}/`])
  }
  const workspaces = [...new Set([...top.workspaces, ...copies.map(([m]) => m)])].sort()
  const graves = run('sh', ['-c', `[ -d "${work}/tombstones" ] && cd "${work}/tombstones" && find . -type f | sed 's|^\\./||' || true`]).split('\n').filter(Boolean)
  for (const g of graves) {
    const [org, mod, ...rest] = g.split('/')
    if (org !== 'pear-full-square' || !rest.length || !workspaces.includes(`${org}/${mod}`)) fail(`tombstones/${g}: not pear-full-square/<module>/<path> of a module here`)
    if (existsSync(`${work}/${g}`)) run('rm', ['-rf', `${work}/${g}`])
    else console.error(`tombstones/${g}: no such file, nothing removed`)
  }
  writeFileSync(`${work}/package.json`, JSON.stringify({ ...top, name: 'cpi-workspace-root', description: 'Written by engineering-cpi\'s scripts/lib/prerelease.js: the root package-test\'s and integrate\'s pre-release builds from.', workspaces }, null, 2) + '\n')
  run('rm', ['-rf', `${work}/node_modules`, `${work}/package-lock.json`])
  // The third-party code planning's root's (sources/code/node_modules/), as
  // it is: linked; but where the layer has its own copy of a list's GitHub
  // entry (workspace/also/<org>/<repo>), node_modules/ a real folder, the
  // root's copied in, its module name links absolute to sources/code/'s
  // clones (as through the link), that copy placed packed over the root's
  // (lib/third-party.js's packedCopy), its dependencies the root's as they
  // are (the root's nested node_modules/ of it kept).
  let list
  try { list = readList() } catch (err) { fail(err.message) }
  const own = Object.entries(list).map(([n, sp]) => [n, githubOf(sp)?.repo]).filter(([, r]) => r && existsSync(`${work}/also/${r}/package.json`))
  if (!own.length) run('ln', ['-sfn', `${code}/node_modules`, `${work}/node_modules`])
  else {
    const nm = `${work}/node_modules`
    run('mkdir', ['-p', nm])
    run('cp', ['-a', `${code}/node_modules/.`, `${nm}/`])
    for (const n of readdirSync(nm)) for (const e of n.startsWith('@') ? readdirSync(`${nm}/${n}`).map(x => `${n}/${x}`) : [n]) {
      const at = `${nm}/${e}`
      if (!lstatSync(at).isSymbolicLink()) continue
      const to = readlinkSync(at)
      unlinkSync(at)
      symlinkSync(absolute(`${code}/node_modules/${e}`.split('/').slice(0, -1).join('/'), to), at)
    }
    for (const [n, r] of own) {
      const at = `${nm}/${n}`
      const nested = existsSync(`${at}/node_modules`)
      const aside = `${nm}/.${n.replace('/', '-')}.nested`
      if (nested) renameSync(`${at}/node_modules`, aside)
      packedCopy(`${work}/also/${r}`, at)
      if (nested) renameSync(aside, `${at}/node_modules`)
    }
  }
  return work
}

// A relative link's target from its folder, absolute.
const absolute = (dir, to) => `${dir}/${to}`.split('/').reduce((out, p) => p === '..' ? out.slice(0, -1) : p === '.' ? out : [...out, p], []).join('/')

// The builder requested, its answer its last line, { target, ok, message,
// attachments }; null when it gave none (it broke off).
function request (builder, target, pkg, ...flags) {
  const r = read(process.execPath, [builder, target, pkg, ...flags], { stderr: 'inherit' })
  // catch: no answer line: none
  try { return JSON.parse(String(r.stdout).trim().split('\n').at(-1)) } catch { return null }
}

// The builder running the task's pre-releases: a file Bare runs.
function builderOf (work) {
  const released = `${release}/${BUILDER}.bundle`
  if (!packages().includes(BUILDER)) return released
  const answer = request(released, 'package/assemble', `${work}/${BUILDER}`, `--root=${workspaceRoot(BUILDER)}`)
  if (!answer?.ok) fail(`${BUILDER}: the task's builder not assembled: ${answer?.message ?? 'broken off, no answer'}`)
  return `${work}/${BUILDER}/main.js`
}

export function preRelease (work, name) {
  const pkg = `${work}/${name}`
  const full = `${pkg}/test-reports/full/full`
  run('rm', ['-f', `${full}.json`, `${full}.md`])
  const builder = builderOf(work)
  const answer = request(builder, 'package/test', pkg, `--out=${work}/build`, `--root=${workspaceRoot(name)}`, '--force')
  const content = readJson(`${work}/build/${name.split('/')[0]}/manifest.json`).packages[name]?.content ?? null
  const report = existsSync(`${full}.json`) ? readJson(`${full}.json`) : null
  const why = whyNot(answer, report, content)
  return { package: name, ok: why === null, content, report, why }
}

// Why a pre-release did not pass, the builder's answer said; null: passed.
function whyNot (answer, report, content) {
  if (!answer) return 'broken off, the builder gave no answer'
  if (!answer.ok) return `refused: ${answer.message}`
  if (!report) return `broken off, no report written: ${answer.message}`
  if (report.content !== content) return `not passed, its report names another content (${report.content}, built ${content}): ${answer.message}`
  if (!report.ok) return `not passed: ${answer.message}`
  return null
}
