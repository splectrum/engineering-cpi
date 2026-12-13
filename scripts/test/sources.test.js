// sources.js's clones, on a scratch CPI of its own: these scripts copied,
// its own sources.json and sources/code/ (never the real one, nor
// test/cpi.js's links to it), GitHub's URLs read as a folder of bare
// repositories (git's url.<base>.insteadOf); no haiccing package, so no
// third-party code and no network. The repositories: bare-for-pear/upstream,
// its default branch master (as bare-for-pear/avsc), and
// bare-for-pear/usual, its default main. Cloned, each on its default
// branch; a new commit pushed to each; fetched again: the new commit
// checked out under the default branch's name, the clone clean, both
// counted fetched; run again, nothing fetched. Then clones not listed
// (bare-for-pear/gone, pear-full-square/old, both from origins of their own;
// an organisation folder with none, other/): one with local changes stops
// the run, named, nothing fetched (a third commit on each listed origin
// waiting) nor removed; its change undone, run again: both removed, named
// in removed, the listed kept and fetched, the organisation folders kept.
// The root's platforms, assemble.platforms, haicc's pins' (a stand-in
// sources/haicc/pins, its BARE_PLATFORMS), beside assemble.omit.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/sources.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync } from 'bare-fs'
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
  // haicc's pins a stand-in.
  const cpi = `${root}/cpi`
  mkdirSync(cpi)
  sh(root, 'cp', ['-a', SCRIPTS, `${cpi}/scripts`])
  writeFileSync(`${cpi}/scripts/sources.json`, JSON.stringify({ code: Object.keys(REPOS) }, null, 2) + '\n')
  mkdirSync(`${cpi}/sources/code/pear-full-square`, { recursive: true })
  mkdirSync(`${cpi}/sources/haicc`)
  writeFileSync(`${cpi}/sources/haicc/pins`, "# pins: a stand-in\nBARE_VERSION=1.36.0\nBARE_PLATFORMS='linux-x64 darwin-arm64'\nHAICC_ORG=haiccing\n")
  const code = `${cpi}/sources/code`
  const sourcesRun = () => {
    const r = spawnSync(process.execPath, [`${cpi}/scripts/sources.js`], { cwd: cpi, env, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    let json = null
    try { json = JSON.parse(out) } catch {}
    return { status: r.status, json, out, err: String(r.stderr).trim() }
  }
  const sources = () => {
    const r = sourcesRun()
    if (r.status !== 0) fail(`sources.js: exit ${r.status}, ${r.err || r.out}`)
    return r.json
  }
  const state = repo => [git(`${code}/${repo}`, 'symbolic-ref', '--short', 'HEAD'), git(`${code}/${repo}`, 'rev-parse', 'HEAD'), git(`${code}/${repo}`, 'status', '--porcelain')]

  // Cloned, each on its default branch.
  let r = sources()
  eq('first run: cloned, none fetched', [r?.code?.cloned, r?.code?.fetched], [2, []])
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} cloned`, state(repo), [branch, first[repo], ''])

  // A new commit on each; fetched again, checked out under its branch.
  const second = Object.fromEntries(Object.keys(REPOS).map(repo => [repo, commit(repo, 'second\n')]))
  r = sources()
  eq('second run: none cloned, both fetched', [r?.code?.cloned, r?.code?.fetched], [0, Object.keys(REPOS).sort()])
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} fetched`, state(repo), [branch, second[repo], ''])

  // Run again: nothing new.
  r = sources()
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

  // One with local changes: the run stopped, named; nothing fetched, nothing
  // removed.
  writeFileSync(`${code}/pear-full-square/old/local.txt`, 'mine\n')
  const stopped = sourcesRun()
  eq('local changes: stopped', stopped.status, 1)
  if (!stopped.err.includes('pear-full-square/old')) fail(`local changes: not named: ${stopped.err}`)
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} not fetched`, state(repo), [branch, second[repo], ''])
  for (const repo of UNLISTED) eq(`${repo} not removed`, existsSync(`${code}/${repo}/.git`), true)

  // Its change undone: both removed and named, the listed kept and fetched,
  // the organisation folders kept.
  rmSync(`${code}/pear-full-square/old/local.txt`)
  r = sources()
  eq('removed', r?.code?.removed, UNLISTED)
  eq('removed: fetched', r?.code?.fetched, Object.keys(REPOS).sort())
  for (const repo of UNLISTED) eq(`${repo} removed`, existsSync(`${code}/${repo}`), false)
  for (const [repo, branch] of Object.entries(REPOS)) eq(`${repo} kept`, state(repo), [branch, third[repo], ''])
  for (const org of ['bare-for-pear', 'pear-full-square', 'other']) eq(`${org}/ kept`, existsSync(`${code}/${org}`), true)
  eq('the root\'s workspaces', JSON.parse(readFileSync(`${code}/package.json`)).workspaces, [])
  eq('the root\'s assemble: its omit, haicc\'s pins\' platforms', JSON.parse(readFileSync(`${code}/package.json`)).assemble, { omit: [], platforms: ['linux-x64', 'darwin-arm64'] })

  // Run again: none removed.
  r = sources()
  eq('run again: none removed', r?.code?.removed, [])
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `sources: ${failures.length} failed` : 'sources: ok')
if (failures.length) Bare.exit(1)
