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
//   seedBuild(build, org, packages)
//   preRelease(work, name) -> { package, report, ok, content }
import process from 'bare-process'
import { writeFileSync } from 'bare-fs'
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

export function preRelease (work, name) {
  const pre = spawnSync(process.execPath, [`${builder}/package-test.js`, `${work}/${name}`, `--out=${work}/build`, `--root=${sources}/code`, '--force'], { stdio: ['ignore', 'pipe', 'inherit'] })
  const line = String(pre.stdout).trim().split('\n').at(-1)
  try { return JSON.parse(line) } catch { console.error(`${name}: the pre-release failed: ${line}`); process.exit(1) }
}
