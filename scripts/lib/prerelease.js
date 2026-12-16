// A workspace package's pre-release into workspace/build/, the same in the
// cloud's package testing (test.js, package-test) and local's integration
// (integrate.js, integrate): build/ seeded from sources/release/ with the
// bundles, entries and addons of the packages given (base-boot-boot's
// added: a test set boots with it), then base-package-builder's
// package-test.js over the workspace package, the workspace its root and
// the builder the root's (the task's copy, below: a task's change to the
// builder the one run; its imports by name planning's root's, through
// the workspace's node_modules). A build is only ever from the layer's
// repositories, never from sources/code/ alone (baseline, package-test, integrate). It
// writes into the package what the builder generates (its module copies,
// modules/README.md, third-party.json, test-reports/), so what is pushed is
// what is released. Its line returned, parsed (ok false: a unit failed);
// no line, the script stopped. The modules read from sources/code/ when
// run: never run before sources/code/ is filled (sources.sh).
// The root, the workspace (workspaceRoot): every module of sources/code/'s
// root copied to workspace/pear-full-square/ (a module the package comes to
// need found there), each the package carries the package's copy alone (the
// task's change kept; the copy is the module's repository as is); the
// builder module (pear-full-square/base-package-builder), where a package of
// the task carries it, the task's copy (the first of them, its copies equal:
// test.js), building every package of the task. The modules are
// pear-full-square's: another organisation's stops it. The modules a
// package carries listed by lib/layer.js's carried, from the current
// folder's workspace/, the layer's root.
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
//   preRelease(work, name, root) -> { package, report, ok, content }
//     root: workspaceRoot's
import process from 'bare-process'
import { writeFileSync, existsSync, symlinkSync, readdirSync, lstatSync, readlinkSync, unlinkSync, renameSync } from 'bare-fs'
import { run, read, fail } from './run.js'
import { sources, readJson, entriesOf } from './sources.js'
import { carried as carriedBy, packages } from './layer.js'
import { packedCopy, readList, githubOf } from './third-party.js'

const release = `${sources}/release`
const BUILDER = 'pear-full-square/base-package-builder'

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
  // The task's builder, building every package of the task: the copy of
  // the first package carrying it (the package's own, where it does).
  const builderOf = [name, ...packages().filter(p => p !== name)].find(p => carriedBy(p).includes(BUILDER))
  // A carried module the package's copy alone, not on top of its clone:
  // the copy is the module's repository as is.
  const copies = carried.map(m => [m, `${pkg}/modules/${m}`])
  if (builderOf && !carried.includes(BUILDER)) copies.push([BUILDER, `${work}/${builderOf}/modules/${BUILDER}`])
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

export function preRelease (work, name, root) {
  const pre = read(process.execPath, [`${root}/pear-full-square/base-package-builder/package-test.js`, `${work}/${name}`, `--out=${work}/build`, `--root=${root}`, '--force'], { stderr: 'inherit' })
  const line = String(pre.stdout).trim().split('\n').at(-1)
  try { return JSON.parse(line) } catch { fail(`${name}: the pre-release failed: ${line}`) }
}
