// A workspace package's pre-release into workspace/build/, the same in the
// cloud's package testing (test.js, step 10) and local's integration
// (integrate.js, step 13): build/ seeded from sources/release/ with the
// bundles, entries and addons of the packages given (base-boot-boot's
// added: a test set boots with it), then base-package-builder's
// package-test.js over the workspace package, the workspace its root and
// the builder the root's (a package's copy alone, not its clone: a task's
// change to the builder the one run; its imports by name sources/code/'s,
// through the root's node_modules). A build is only ever from the layer's
// repositories, never from sources/code/ alone (steps 8, 10, 13). It
// writes into the package what the builder generates (its module copies,
// modules/README.md, third-party.json, test-reports/), so what is pushed is
// what is released. Its line returned, parsed (ok false: a unit failed);
// no line, the script stopped. Imports lib/layer.js, which loads
// base-engineering-cpi's module from sources/code/ at its import
// (lib/sources.js): never imported before sources/code/ is filled.
// The root, the workspace (workspaceRoot): every module of sources/code/'s
// root copied to workspace/pear-full-square/ (a module the package comes to need found
// there), each the package carries the package's copy alone (the task's
// change kept; the copy is the module's repository as is); the
// third-party code and the lockfile sources/code/'s, linked. The modules
// are pear-full-square's: another organisation's stops it. The modules a
// package carries listed by lib/layer.js's carried, from the current
// folder's workspace/, the layer's root.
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
import { writeFileSync, existsSync } from 'bare-fs'
import { run, read, fail } from './run.js'
import { sources, readJson, entriesOf } from './sources.js'
import { carried as carriedBy } from './layer.js'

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
  writeFileSync(`${work}/package.json`, JSON.stringify({ ...top, name: 'cpi-workspace-root', description: 'Written by engineering-cpi\'s scripts/lib/prerelease.js: the root step 10\'s pre-release builds from.', workspaces }, null, 2) + '\n')
  run('ln', ['-sfn', `${code}/node_modules`, `${work}/node_modules`])
  run('ln', ['-sfn', `${code}/package-lock.json`, `${work}/package-lock.json`])
  return work
}

export function preRelease (work, name, root) {
  const pre = read(process.execPath, [`${root}/pear-full-square/base-package-builder/package-test.js`, `${work}/${name}`, `--out=${work}/build`, `--root=${root}`, '--force'], { stderr: 'inherit' })
  const line = String(pre.stdout).trim().split('\n').at(-1)
  try { return JSON.parse(line) } catch { fail(`${name}: the pre-release failed: ${line}`) }
}
