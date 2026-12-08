// A workspace package's pre-release into workspace/build/, the same in the
// cloud's package testing (test.js, step 10) and local's integration
// (integrate.js, step 13): build/ seeded from sources/release/ with the
// bundles, entries and addons of the packages given (base-boot-boot's
// added: a test set boots with it), then base-package-builder's
// package-test.js over the workspace package, --root sources/code/. It
// writes into the package what the builder generates (its module copies,
// modules/README.md, third-party.json, test-reports/), so what is pushed is
// what is released. Its line returned, parsed (ok false: a unit failed);
// no line, the script stopped.
// The root: sources/code/ (step 13, the change pushed), or the workspace
// (step 10, workspaceRoot): there each module the package carries is its
// clone from sources/code/ with the package's copy on top (the task's change
// kept, what the copy lacks from the repository), the other modules and the
// third-party code sources/code/'s. A file a task deletes from a module copy
// comes back from its clone: delete it in both.
//   seedBuild(build, org, packages)
//   workspaceRoot(work, name) -> the root, work
//   preRelease(work, name, root) -> { package, report, ok, content }
import process from 'bare-process'
import { writeFileSync, existsSync, readdirSync } from 'bare-fs'
import { relative } from 'bare-path'
import { spawnSync } from 'bare-subprocess'
import { run } from './run.js'
import { sources, readJson, entriesOf, builder } from './sources.js'

const release = `${sources}/release`

export function seedBuild (build, org, packages) {
  const released = entriesOf(release, org)
  run('rm', ['-rf', build])
  run('mkdir', ['-p', `${build}/${org}`, `${build}/addons`])
  const manifest = { packages: {}, depends: readJson(`${release}/${org}/manifest.json`).depends }
  for (const p of new Set([...packages, `${org}/base-boot-boot`])) {
    const e = released[p]
    if (!e) { console.error(`${p}: not in the release, nothing to seed it from`); process.exit(1) }
    run('cp', [`${release}/${e.file}`, `${build}/${e.file}`])
    for (const a of e.addons) run('cp', [`${release}/addons/${a}`, `${build}/addons/${a}`])
    manifest.packages[p] = e
  }
  writeFileSync(`${build}/${org}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n')
}

export function workspaceRoot (work, name) {
  const code = `${sources}/code`
  const pkg = `${work}/${name}`
  const carried = ['haiccing', 'pear-full-square'].flatMap(o => existsSync(`${pkg}/modules/${o}`) ? readdirSync(`${pkg}/modules/${o}`).map(m => `${o}/${m}`) : [])
  for (const m of carried) {
    run('rm', ['-rf', `${work}/${m}`])
    run('mkdir', ['-p', `${work}/${m}`])
    if (existsSync(`${code}/${m}/package.json`)) run('sh', ['-c', `cp -a "${code}/${m}/." "${work}/${m}/" && rm -rf "${work}/${m}/.git"`])
    run('cp', ['-a', `${pkg}/modules/${m}/.`, `${work}/${m}/`])
  }
  const top = readJson(`${code}/package.json`)
  const workspaces = [...new Set([...top.workspaces.map(w => carried.includes(w) ? w : relative(work, `${code}/${w}`)), ...carried])]
  writeFileSync(`${work}/package.json`, JSON.stringify({ ...top, name: 'cpi-workspace-root', description: 'Written by engineering-cpi\'s scripts/lib/prerelease.js: the root step 10\'s pre-release builds from.', workspaces }, null, 2) + '\n')
  run('ln', ['-sfn', `${code}/node_modules`, `${work}/node_modules`])
  run('ln', ['-sfn', `${code}/package-lock.json`, `${work}/package-lock.json`])
  return work
}

export function preRelease (work, name, root = `${sources}/code`) {
  const pre = spawnSync(process.execPath, [`${builder}/package-test.js`, `${work}/${name}`, `--out=${work}/build`, `--root=${root}`, '--force'], { stdio: ['ignore', 'pipe', 'inherit'] })
  const line = String(pre.stdout).trim().split('\n').at(-1)
  try { return JSON.parse(line) } catch { console.error(`${name}: the pre-release failed: ${line}`); process.exit(1) }
}
