// A workspace package's pre-release into workspace/build/, the same in the
// cloud's package testing (test.js, package-test) and local's integration
// (integrate.js, integrate): build/ seeded from sources/release/ with the
// bundles, entries and addons of the packages given (base-boot-boot's
// added: a test set boots with it), then base-package-builder's
// package-test.js over the workspace package, the workspace its root and
// the builder the root's (a package's copy alone, not its clone: a task's
// change to the builder the one run; its imports by name sources/code/'s,
// through the root's node_modules). A build is only ever from the layer's
// repositories, never from sources/code/ alone (baseline, package-test, integrate). It
// writes into the package what the builder generates (its module copies,
// modules/README.md, third-party.json, test-reports/), so what is pushed is
// what is released. Its line returned, parsed (ok false: a unit failed);
// no line, the script stopped. The root read from sources/code/ when run:
// never run before sources/code/ is filled (sources.sh).
// The root, the workspace (workspaceRoot): every module of sources/code/'s
// root copied to workspace/pear-full-square/ (a module the package comes to need found
// there), each the package carries the package's copy alone (the task's
// change kept; the copy is the module's repository as is); the
// third-party code and the lockfile sources/code/'s, linked, but where the
// package carries a third-party change (below). The modules
// are pear-full-square's: another organisation's stops it. The modules a
// package carries listed by lib/layer.js's carried, from the current
// folder's workspace/, the layer's root.
// A third-party change, a package's: an entry of its modules/third-party.json
// differing from the root's lockfile by version or resolved, or not in it
// (an npm entry's integrity npm's; a GitHub entry none, its commit its id).
// The package carrying one: workspace/node_modules/ a real folder,
// sources/code/node_modules/ copied in (cp -a, nothing shared with
// sources/), the module name links rewritten absolute to sources/code/'s
// clones (as they resolve through the link), the changed entries fetched
// over theirs (lib/third-party.js: the cache sources/npm/, each entry
// checked whenever used; the staging workspace/build/.third-party.tmp);
// workspace/package-lock.json written, the root's with the changed entries,
// which the builder records. sources/code/ never written. Stopped, named: a
// changed entry's dependency not in the root; another of the task's
// packages carrying the same entry differently.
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
import { writeFileSync, existsSync, readdirSync, lstatSync, readlinkSync, unlinkSync, symlinkSync } from 'bare-fs'
import { run, read, fail } from './run.js'
import { sources, readJson, entriesOf } from './sources.js'
import { carried as carriedBy, packages } from './layer.js'
import { thirdParty, githubOf } from './third-party.js'

const release = `${sources}/release`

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
  for (const m of carried) {
    run('rm', ['-rf', `${work}/${m}`])
    run('mkdir', ['-p', `${work}/${m}`])
    run('cp', ['-a', `${pkg}/modules/${m}/.`, `${work}/${m}/`])
  }
  const workspaces = [...new Set([...top.workspaces, ...carried])].sort()
  const graves = run('sh', ['-c', `[ -d "${work}/tombstones" ] && cd "${work}/tombstones" && find . -type f | sed 's|^\\./||' || true`]).split('\n').filter(Boolean)
  for (const g of graves) {
    const [org, mod, ...rest] = g.split('/')
    if (org !== 'pear-full-square' || !rest.length || !workspaces.includes(`${org}/${mod}`)) fail(`tombstones/${g}: not pear-full-square/<module>/<path> of a module here`)
    if (existsSync(`${work}/${g}`)) run('rm', ['-rf', `${work}/${g}`])
    else console.error(`tombstones/${g}: no such file, nothing removed`)
  }
  writeFileSync(`${work}/package.json`, JSON.stringify({ ...top, name: 'cpi-workspace-root', description: 'Written by engineering-cpi\'s scripts/lib/prerelease.js: the root package-test\'s and integrate\'s pre-release builds from.', workspaces }, null, 2) + '\n')
  run('rm', ['-rf', `${work}/node_modules`, `${work}/package-lock.json`])
  const changed = changesOf(name, readJson(`${code}/package-lock.json`))
  if (changed.length) changedRoot(name, changed, { code, work })
  else {
    run('ln', ['-sfn', `${code}/node_modules`, `${work}/node_modules`])
    run('ln', ['-sfn', `${code}/package-lock.json`, `${work}/package-lock.json`])
  }
  return work
}

// A package's third-party entries differing from the root's lockfile (by
// version, resolved), or not in it; none without modules/third-party.json.
const recordOf = pkg => existsSync(`workspace/${pkg}/modules/third-party.json`) ? readJson(`workspace/${pkg}/modules/third-party.json`).modules : []
const differs = (a, b) => !b || a.version !== b.version || a.resolved !== b.resolved
function changesOf (name, lock) {
  return recordOf(name).filter(e => differs(e, lock.packages[`node_modules/${e.name}`]))
}

// A relative link's target from its folder, absolute.
const absolute = (dir, to) => `${dir}/${to}`.split('/').reduce((out, p) => p === '..' ? out.slice(0, -1) : p === '.' ? out : [...out, p], []).join('/')

// The root of a package carrying a change: node_modules/ a real folder, the
// changed entries fetched over the root's, the lockfile written with them.
function changedRoot (name, changed, { code, work }) {
  const other = packages().filter(p => p !== name).flatMap(p => recordOf(p).flatMap(o => changed
    .filter(e => e.name === o.name && differs(e, o)).map(e => `${e.name}: ${name} ${e.version} (${e.resolved}), ${p} ${o.version} (${o.resolved})`)))
  if (other.length) fail(`third-party entries carried differently by the task's packages: ${other.join('; ')}`)
  const nm = `${work}/node_modules`
  run('mkdir', ['-p', nm])
  run('cp', ['-a', `${code}/node_modules/.`, `${nm}/`])
  // the module name links, absolute: sources/code/'s clones, as through the link
  for (const n of readdirSync(nm)) for (const e of n.startsWith('@') ? readdirSync(`${nm}/${n}`).map(x => `${n}/${x}`) : [n]) {
    const at = `${nm}/${e}`
    if (!lstatSync(at).isSymbolicLink()) continue
    const to = readlinkSync(at)
    unlinkSync(at)
    symlinkSync(absolute(`${code}/node_modules/${e}`.split('/').slice(0, -1).join('/'), to), at)
  }
  for (const e of changed) run('rm', ['-rf', `${nm}/${e.name}`])
  try { thirdParty(changed, { code: work, sources, stage: `${work}/build/.third-party.tmp` }) } catch (err) { fail(`${name}: ${err.message}`) }
  const missing = changed.flatMap(e => Object.keys(readJson(`${nm}/${e.name}/package.json`).dependencies || {})
    .filter(d => !existsSync(`${nm}/${e.name}/node_modules/${d}`) && !existsSync(`${nm}/${d}`)).map(d => `${e.name}@${e.version}: ${d}`))
  if (missing.length) fail(`${name}: a changed entry's dependency not in the root: ${missing.join(', ')}`)
  const lock = readJson(`${code}/package-lock.json`)
  // a GitHub entry no integrity: its commit its id
  for (const { name: n, version, resolved, integrity, license } of changed) lock.packages[`node_modules/${n}`] = { version, resolved, integrity: githubOf(resolved) ? undefined : integrity, license }
  lock.packages = Object.fromEntries(Object.entries(lock.packages).sort(([a], [b]) => a < b ? -1 : 1))
  writeFileSync(`${work}/package-lock.json`, JSON.stringify(lock, null, 2) + '\n')
}

export function preRelease (work, name, root) {
  const pre = read(process.execPath, [`${root}/pear-full-square/base-package-builder/package-test.js`, `${work}/${name}`, `--out=${work}/build`, `--root=${root}`, '--force'], { stderr: 'inherit' })
  const line = String(pre.stdout).trim().split('\n').at(-1)
  try { return JSON.parse(line) } catch { fail(`${name}: the pre-release failed: ${line}`) }
}
