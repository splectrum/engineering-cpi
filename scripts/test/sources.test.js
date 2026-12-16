// sources.js's clones, on a scratch CPI of its own: these scripts copied,
// its own sources.json and sources/code/ (never the real one, nor
// test/cpi.js's links to it), GitHub's URLs read as a folder of bare
// repositories (git's url.<base>.insteadOf); no haiccing package, so no
// third-party code (its list, scripts/third-party.json, a stand-in, empty)
// and no network. The repositories: bare-for-pear/upstream,
// its default branch master (as bare-for-pear/avsc), and
// bare-for-pear/usual, its default main. Cloned without --refresh (a
// fresh container filled), each on its default branch, the root written;
// a new commit pushed to each; fetched again (--refresh, as every run
// after but one): the new commit checked out under the default branch's
// name, the clone clean, both counted fetched; run again, nothing fetched.
// Then clones not listed (bare-for-pear/gone, pear-full-square/old, both
// from origins of their own; an organisation folder with none, other/), a
// third commit on each listed origin: without --refresh nothing present
// changed (nothing fetched nor removed, the root kept, its line null); one
// with local changes stops
// the run, named, nothing fetched (a third commit on each listed origin
// waiting) nor removed; its change undone, run again: both removed, named
// in removed, the listed kept and fetched, the organisation folders kept.
// The root's platforms, assemble.platforms, haicc's pins' (a stand-in
// sources/haicc/pins, its BARE_PLATFORMS), beside assemble.omit; its
// dependencies the list's; no lockfile (one left by an earlier run
// removed). A list naming an entry twice, or one of another form: the run
// stopped, named, before anything is fetched. The release composed
// (--refresh) by haicc's download (sources/bin/haicc, a stand-in): haicc's
// packages written from sources.json's packages, the download run for
// their organisation; without --refresh, a manifest there, kept, no
// download.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/sources.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync, readdirSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { SCRIPTS } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/sources-test-`)
// GitHub's URLs, a folder of bare repositories; a committer.
const env = {
  ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])),
  GIT_CONFIG_COUNT: '1',
  GIT_CONFIG_KEY_0: `url.file://${root}/origins/.insteadOf`,
  GIT_CONFIG_VALUE_0: 'https://github.com/',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.invalid'
}
const sh = (cwd, cmd, args) => {
  const r = spawnSync(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${String(r.stderr).trim()}`)
  return String(r.stdout).trim()
}
const git = (cwd, ...args) => sh(cwd, 'git', args)

try {
  // The origins, each on its default branch; a working clone to commit from.
  const REPOS = { 'bare-for-pear/upstream': 'master', 'bare-for-pear/usual': 'main' }
  const commit = (repo, text) => {
    const work = `${root}/work/${repo}`
    writeFileSync(`${work}/README.md`, text)
    git(work, 'add', '-A')
    git(work, 'commit', '-q', '-m', text.trim())
    git(work, 'push', '-q', `${root}/origins/${repo}`, REPOS[repo])
    return git(work, 'rev-parse', 'HEAD')
  }
  const first = {}
  for (const [repo, branch] of Object.entries(REPOS)) {
    git(root, 'init', '-q', '--bare', '-b', branch, `${root}/origins/${repo}`)
    git(root, 'init', '-q', '-b', branch, `${root}/work/${repo}`)
    first[repo] = commit(repo, 'first\n')
  }

  // The scratch CPI: these scripts, its list the two, an empty code/,
  // haicc's pins a stand-in, its third-party list empty.
  const cpi = `${root}/cpi`
  mkdirSync(cpi)
  sh(root, 'cp', ['-a', SCRIPTS, `${cpi}/scripts`])
  writeFileSync(`${cpi}/scripts/sources.json`, JSON.stringify({ code: Object.keys(REPOS) }, null, 2) + '\n')
  const LIST = `${cpi}/scripts/third-party.json`
  writeFileSync(LIST, JSON.stringify({ dependencies: {} }, null, 2) + '\n')
  mkdirSync(`${cpi}/sources/code/pear-full-square`, { recursive: true })
  mkdirSync(`${cpi}/sources/haicc`)
  writeFileSync(`${cpi}/sources/haicc/pins`, "# pins: a stand-in\nBARE_PLATFORMS='linux-x64 darwin-arm64'\nHAICC_ORG=haiccing\n")
  const code = `${cpi}/sources/code`
  writeFileSync(`${code}/package-lock.json`, '{}\n')
  const sourcesRun = (...args) => {
    const r = spawnSync(process.execPath, [`${cpi}/scripts/sources.js`, ...args], { cwd: cpi, env, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    let json = null
    try { json = JSON.parse(out) } catch {}
    return { status: r.status, json, out, err: String(r.stderr).trim() }
  }
  const sources = (...args) => {
    const r = sourcesRun(...args)
    if (r.status !== 0) fail(`sources.js: exit ${r.status}, ${r.err || r.out}`)
    return r.json
  }
  const state = repo => [git(`${code}/${repo}`, 'symbolic-ref', '--short', 'HEAD'), git(`${code}/${repo}`, 'rev-parse', 'HEAD'), git(`${code}/${repo}`, 'status', '--porcelain')]

  // Cloned, each on its default branch, without --refresh (a fresh
  // container filled), the root written (absent).
  let r = sources()
  eq('first run: cloned, none fetched', [r?.code?.cloned, r?.code?.fetched], [2, []])
  eq('first run: the root\'s dependencies the list\'s, no lockfile', [JSON.parse(readFileSync(`${code}/package.json`)).dependencies, existsSync(`${code}/package-lock.json`), r?.root?.list], [{}, false, 0])
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} cloned`, state(repo), [branch, first[repo], ''])

  // A new commit on each; fetched again, checked out under its branch.
  const second = Object.fromEntries(Object.keys(REPOS).map(repo => [repo, commit(repo, 'second\n')]))
  r = sources('--refresh')
  eq('second run: none cloned, both fetched', [r?.code?.cloned, r?.code?.fetched], [0, Object.keys(REPOS).sort()])
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} fetched`, state(repo), [branch, second[repo], ''])

  // Run again: nothing new.
  r = sources('--refresh')
  eq('third run: nothing fetched', [r?.code?.cloned, r?.code?.fetched], [0, []])
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} unchanged`, state(repo), [branch, second[repo], ''])
  eq('third run: none removed', r?.code?.removed, [])

  // Clones not listed: each cloned from an origin of its own; an
  // organisation folder with none.
  const UNLISTED = ['bare-for-pear/gone', 'pear-full-square/old']
  for (const repo of UNLISTED) {
    git(root, 'init', '-q', '--bare', '-b', 'main', `${root}/origins/${repo}`)
    git(root, 'init', '-q', '-b', 'main', `${root}/work/${repo}`)
    writeFileSync(`${root}/work/${repo}/package.json`, JSON.stringify({ name: repo.split('/')[1] }) + '\n')
    git(`${root}/work/${repo}`, 'add', '-A')
    git(`${root}/work/${repo}`, 'commit', '-q', '-m', 'first')
    git(`${root}/work/${repo}`, 'push', '-q', `${root}/origins/${repo}`, 'main')
    git(root, 'clone', '-q', `https://github.com/${repo}`, `${code}/${repo}`)
  }
  mkdirSync(`${code}/other`)
  const third = Object.fromEntries(Object.keys(REPOS).map(repo => [repo, commit(repo, 'third\n')]))

  // Without --refresh: nothing present changed: nothing fetched, the
  // unlisted kept, the root kept (code/package.json, node_modules/).
  const rootBefore = [readFileSync(`${code}/package.json`, 'utf8'), readdirSync(`${code}/node_modules`)]
  writeFileSync(`${code}/node_modules/.kept`, '')
  r = sources()
  eq('without --refresh: nothing fetched nor removed, the root null', [r?.code?.cloned, r?.code?.fetched, r?.code?.removed, r?.refresh, r?.root], [0, [], [], false, null])
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} not fetched without --refresh`, state(repo), [branch, second[repo], ''])
  for (const repo of UNLISTED) eq(`${repo} not removed without --refresh`, existsSync(`${code}/${repo}/.git`), true)
  eq('without --refresh: the root kept', [readFileSync(`${code}/package.json`, 'utf8'), readdirSync(`${code}/node_modules`).filter(n => n !== '.kept'), existsSync(`${code}/node_modules/.kept`)], [...rootBefore, true])

  // One with local changes: the run stopped, named; nothing fetched, nothing
  // removed.
  writeFileSync(`${code}/pear-full-square/old/local.txt`, 'mine\n')
  const stopped = sourcesRun('--refresh')
  eq('local changes: stopped', stopped.status, 1)
  if (!stopped.err.includes('pear-full-square/old')) fail(`local changes: not named: ${stopped.err}`)
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} not fetched`, state(repo), [branch, second[repo], ''])
  for (const repo of UNLISTED) eq(`${repo} not removed`, existsSync(`${code}/${repo}/.git`), true)

  // Its change undone: both removed and named, the listed kept and fetched,
  // the organisation folders kept.
  rmSync(`${code}/pear-full-square/old/local.txt`)
  r = sources('--refresh')
  eq('removed', r?.code?.removed, UNLISTED)
  eq('removed: fetched', r?.code?.fetched, Object.keys(REPOS).sort())
  for (const repo of UNLISTED) eq(`${repo} removed`, existsSync(`${code}/${repo}`), false)
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} kept`, state(repo), [branch, third[repo], ''])
  for (const org of ['bare-for-pear', 'pear-full-square', 'other']) eq(`${org}/ kept`, existsSync(`${code}/${org}`), true)
  eq('the root\'s workspaces', JSON.parse(readFileSync(`${code}/package.json`)).workspaces, [])
  eq('the root\'s assemble: its omit, haicc\'s pins\' platforms', JSON.parse(readFileSync(`${code}/package.json`)).assemble, { omit: [], platforms: ['linux-x64', 'darwin-arm64'] })

  // Run again: none removed.
  r = sources('--refresh')
  eq('run again: none removed', r?.code?.removed, [])

  // The release composed (--refresh) by haicc's download: haicc's packages
  // written, sources.json's packages (a clone whose package.json carries a
  // package's fields), base-x and base-y; haicc sources download haiccing
  // run (a stand-in, recording its call and writing a manifest).
  const PKGS = ['haiccing/base-x', 'haiccing/base-y']
  for (const repo of PKGS) {
    git(root, 'init', '-q', '--bare', '-b', 'main', `${root}/origins/${repo}`)
    git(root, 'init', '-q', '-b', 'main', `${root}/work/${repo}`)
    writeFileSync(`${root}/work/${repo}/package.json`, JSON.stringify({ name: repo.split('/')[1], status: 'dormant', signoff: {} }) + '\n')
    git(`${root}/work/${repo}`, 'add', '-A')
    git(`${root}/work/${repo}`, 'commit', '-q', '-m', 'first')
    git(`${root}/work/${repo}`, 'push', '-q', `${root}/origins/${repo}`, 'main')
  }
  writeFileSync(`${cpi}/scripts/sources.json`, JSON.stringify({ code: [...Object.keys(REPOS), ...PKGS] }, null, 2) + '\n')
  const calls = `${root}/haicc-calls`
  mkdirSync(`${cpi}/sources/bin`, { recursive: true })
  writeFileSync(`${cpi}/sources/bin/haicc`, `#!/bin/sh\necho "$*" >> "${calls}"\nmkdir -p "${cpi}/sources/release/$3" && printf '{ "packages": {} }\\n' > "${cpi}/sources/release/$3/manifest.json"\necho "$3: downloaded"\n`)
  sh(root, 'chmod', ['+x', `${cpi}/sources/bin/haicc`])
  const called = () => existsSync(calls) ? readFileSync(calls, 'utf8').trim().split('\n') : []
  r = sources('--refresh')
  eq('composed: haicc\'s packages, sources.json\'s packages', readFileSync(`${cpi}/sources/haicc/packages`, 'utf8').split('\n').filter(l => l && !l.startsWith('#')), PKGS)
  eq('composed: haicc\'s download run for the organisation', [called(), r?.release], [['sources download haiccing'], { packages: 2, orgs: ['haiccing'], composed: { haiccing: 0 } }])
  r = sources()
  eq('without --refresh, a manifest there: the release kept, no download', [r?.release, called().length], [null, 1])

  // A list naming an entry twice, or one of another form: stopped, named,
  // nothing fetched (a fourth commit on each origin waiting).
  for (const repo of Object.keys(REPOS)) commit(repo, 'fourth\n')
  writeFileSync(LIST, '{\n  "dependencies": {\n    "dep-a": "latest",\n    "dep-a": "npm:dep-b@latest"\n  }\n}\n')
  let bad = sourcesRun('--refresh')
  eq('a name twice: stopped', bad.status, 1)
  if (!bad.err.includes('entries clashing, named twice: dep-a')) fail(`a name twice: not named: ${bad.err}`)
  writeFileSync(LIST, JSON.stringify({ dependencies: { 'dep-a': '1.2.3' } }) + '\n')
  bad = sourcesRun('--refresh')
  eq('a pinned entry: stopped', bad.status, 1)
  if (!bad.err.includes('dep-a: 1.2.3')) fail(`a pinned entry: not named: ${bad.err}`)
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} not fetched on a bad list`, state(repo), [branch, third[repo], ''])
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `sources: ${failures.length} failed` : 'sources: ok')
if (failures.length) Bare.exit(1)
