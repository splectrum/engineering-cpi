// A package's sign-off.
//   writeSignoff(file, key, value): one key of its package.json's signoff
//     written (package, integration, regression), the file's layout kept,
//     the JSON still parsing
//   pushSignoff({ at, key, value, message, dry, report }) -> the commit
//     made, or null when the value was there already: the same into its
//     repository, in local's copy at at (lib/repos.js's copyOf), in one
//     commit, pushed unless dry (the copy then back to origin/main); report
//     a folder whose test-reports/full/ replaces the repository's
//   releaseOf(name, finding) -> { at, commit, integrated, passed }: a
//     package in a release's layer (integrate.js, release-signoff.js,
//     publish.js): local's copy, synced with GitHub; the signed-off commit,
//     the layer's base in workspace/bases.json, stopped where the copy has
//     no such commit, never its main as it is then; integrated, whether its signoff.integration there is at that
//     commit; passed, the later commit that one is at, else null. A later
//     signoff.package there a finding, left for the next release
//   releaseStill(name, finding) -> releaseOf's, a passed one stopped on
//     (release-signoff.js, publish.js): another release's sign-off, report
//     and place as latest not written over
// Later: neither the base nor an ancestor of it, in the repository's
// history; so a commit of another line, neither before the base nor after
// it, and one that is not there, are later: not known to be before it.
import { readFileSync, writeFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, fail } from './run.js'
import { copyOf, pushCopy, resetCopy, mainOf, EMPTY_TREE } from './repos.js'
import { bases } from './layer.js'
import { readJson } from './sources.js'

export function writeSignoff (file, key, value) {
  const text = readFileSync(file, 'utf8')
  const at = text.search(/"signoff":\s*\{/)
  if (at < 0) throw new Error(`${file}: no signoff`)
  const head = text.slice(0, at)
  const tail = text.slice(at)
  const re = new RegExp(`("${key}":\\s*)(\\{[^}]*\\}|null)`)
  if (!re.test(tail)) throw new Error(`${file}: no signoff.${key}`)
  const line = value === null ? 'null' : `{ ${Object.entries(value).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(', ')} }`
  writeFileSync(file, head + tail.replace(re, `$1${line}`))
  JSON.parse(readFileSync(file, 'utf8'))
}

export function pushSignoff ({ at, key, value, message, dry, report = null }) {
  if (report) {
    run('rm', ['-rf', `${at}/test-reports/full`])
    run('mkdir', ['-p', `${at}/test-reports`])
    run('cp', ['-a', `${report}/test-reports/full`, `${at}/test-reports/`])
  }
  writeSignoff(`${at}/package.json`, key, value)
  if (!run('git', ['-C', at, 'status', '--porcelain'])) return null
  run('git', ['-C', at, 'add', '-A'])
  run('git', ['-C', at, 'commit', '-q', '-m', message])
  const commit = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  if (dry) resetCopy(at); else pushCopy(at)
  return commit
}

export function releaseOf (name, finding) {
  const commit = bases()[name]
  if (!commit) fail(`${name}: no base in workspace/bases.json (setup.js --release)`)
  const at = copyOf(name)
  if (mainOf(at, commit) === EMPTY_TREE) fail(`${name}: the layer's base ${commit} not a commit of its repository`)
  const { package: signed, integration } = readJson(`${at}/package.json`).signoff ?? {}
  const later = s => Boolean(s) && s.commit !== commit && spawnSync('git', ['-C', at, 'merge-base', '--is-ancestor', s.commit, commit]).status !== 0
  if (later(signed)) finding(`${name}: signoff.package on its main at ${signed.commit}, later than the layer's base ${commit}; left for the next release`)
  return { at, commit, integrated: integration?.commit === commit, passed: later(integration) ? integration.commit : null }
}

export function releaseStill (name, finding) {
  const release = releaseOf(name, finding)
  if (release.passed) fail(`${name}: signoff.integration on its main at ${release.passed}, not before the layer's base ${release.commit}: another release has passed this one; nothing written`)
  return release
}
