// The checks and patches against each repository's base: scratch
// repositories, a bare one each repository's origin, local's tree (a copy
// of these scripts at <tree>/splectrum/engineering-cpi, the repository's
// own copy at <tree>/<org>/<name>), and a layer (task/x) with an
// additional repository's copy and its base in workspace/bases.json.
// lib/info.js: the copy at its base told unchanged (a symlink in it, its
// link text); changed in info and in
// code, both told, in the working tree and at a commit; the own third-party
// repositories, a stand-in list's GitHub entries (CPI's
// scripts/third-party.json, lib/third-party.js's parse: an npm entry, an
// alias and a spec with a commit none); CPI's and theirs code allowed, no base asked for; a repository
// with no base refused; the builder package (haiccing/base-package-builder,
// a stand-in copy) its generic layer's code allowed (the builder's
// lib/generic.js), its other code refused. A second additional repository, an own third-party
// one (the scratch CPI's list a stand-in naming it), its code
// changed throughout: commit.js, push.js and update-base.js passing it.
// push.js --also-only
// --dry-run: the repository's main at its base, pushed in the dry run, the
// copy back after, its commit `info`, the own third-party one's not; main
// moved on, stopped, update-base.js named; its usage.
// update-base.js: main moved on, the copy brought up and its base updated;
// push's failure (a fixture list, closing-review, its commit line and
// push, and its log, closing-review's commit by commit.js, the info check
// passing), its evaluation and its route (commit, push) added: the route's
// commit line committing update-base.js's change by commit.js, `Step push,
// evaluate push:`, and push.js going on
// with that commit; a conflicting main stopping it, nothing written; the
// own third-party one's main moved on, brought up, its code passing. The
// scripts run from local's tree, a scratch CPI (test/cpi.js), a git
// checkout; without .git, a copy at that place (a task layer's) is not
// local's tree.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/base.test.js   (from scripts/; CPI_MODULE: test/cpi.js)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { codeAgainst, changesAgainst, additionalCode, ownThirdParty, carriesCode, codeAllowed, CPI, BUILDER } from '../lib/info.js'
import { scratchCpi, moduleOf } from './cpi.js'

const { append } = await moduleOf()

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }
const has = (what, text, part) => { if (!String(text).includes(part)) fail(`${what}: "${String(text).trim()}" without "${part}"`) }
const throws = (what, f, part) => {
  try { f() } catch (err) { if (part && !err.message.includes(part)) fail(`${what}: refused, but "${err.message}", not "${part}"`); return }
  fail(`${what}: not refused`)
}

const sh = (cwd, cmd, args) => {
  const r = spawnSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${String(r.stderr).trim()}`)
  return String(r.stdout).trim()
}
const git = (cwd, ...args) => sh(cwd, 'git', args)
const identity = cwd => {
  git(cwd, 'config', 'user.email', 'test@example.invalid')
  git(cwd, 'config', 'user.name', 'test')
  git(cwd, 'config', 'commit.gpgsign', 'false')
}
const write = (dir, files) => { for (const [p, t] of Object.entries(files)) { mkdirSync(`${dir}/${p}`.slice(0, `${dir}/${p}`.lastIndexOf('/')), { recursive: true }); writeFileSync(`${dir}/${p}`, t) } }
const read = f => readFileSync(f, 'utf8')

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/base-test-`)
const here = process.cwd()
try {
  // Local's tree: these scripts as CPI's, the repository's own copy.
  const tree = `${root}/tree`
  const scripts = `${scratchCpi(`${tree}/splectrum/engineering-cpi`)}/scripts`
  // Local's tree only where CPI is a git checkout: a copy at
  // <x>/splectrum/engineering-cpi without .git (a task layer's) is not.
  const local = () => String(spawnSync(process.execPath, ['-e', `import('${scripts}/lib/repos.js').then(m => console.log(m.isLocal()))`], { stdio: ['ignore', 'pipe', 'pipe'] }).stdout).trim()
  eq('a copy at <x>/splectrum/engineering-cpi without .git: not local\'s tree', local(), 'false')
  sh(`${tree}/splectrum/engineering-cpi`, 'git', ['init', '-q'])
  eq('with .git: local\'s tree', local(), 'true')
  const bare = (cwd, name, ...args) => {
    const r = spawnSync(process.execPath, [`${scripts}/${name}`, ...args], { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    let json = null
    try { json = JSON.parse(out.split('\n').at(-1)) } catch {}
    return { status: r.status, out, err: String(r.stderr).trim(), json }
  }

  // CPI's list, a stand-in (the scratch CPI's, and lib/info.js's given):
  // three GitHub entries, two naming one repository; an npm one; an alias;
  // a spec with a commit.
  const own = 'pear-full-square/p2p-z'
  const list = `${tree}/splectrum/engineering-cpi/scripts/third-party.json`
  writeFileSync(list, JSON.stringify({ dependencies: {
    'p2p-z': `github:${own}`,
    'p2p-z-again': `github:${own}`,
    'avsc-z': 'github:bare-for-pear/avsc-z',
    'short-z': 'github:bare-for-pear/short-z#d7d154d',
    'npm-z': 'latest',
    'fs-z': 'npm:bare-node-fs@latest'
  } }, null, 2) + '\n')

  // The own third-party repository, pear-full-square/p2p-z: its origin, its
  // base, local's copy.
  const ownOrigin = `${root}/origins/p2p-z.git`
  git(root, 'init', '-q', '--bare', '-b', 'main', ownOrigin)
  const ownWork = `${root}/own-work`
  git(root, 'init', '-q', '-b', 'main', ownWork)
  identity(ownWork)
  const OWN = { 'README.md': '# p2p-z\n', 'index.js': 'export default 1\n', 'package.json': '{\n  "name": "p2p-z",\n  "version": "1.0.0"\n}\n' }
  write(ownWork, OWN)
  git(ownWork, 'add', '-A')
  git(ownWork, 'commit', '-q', '-m', 'base')
  git(ownWork, 'remote', 'add', 'origin', ownOrigin)
  git(ownWork, 'push', '-q', 'origin', 'main')
  const ownBase = git(ownWork, 'rev-parse', 'HEAD')
  const ownCopy = `${tree}/${own}`
  git(root, 'clone', '-q', ownOrigin, ownCopy)
  identity(ownCopy)

  // The repository, haiccing/base-docs-z: its origin, its base commit.
  const repo = 'haiccing/base-docs-z'
  const origin = `${root}/origins/base-docs-z.git`
  git(root, 'init', '-q', '--bare', '-b', 'main', origin)
  const work = `${root}/work`
  git(root, 'init', '-q', '-b', 'main', work)
  identity(work)
  const BASE = {
    'README.md': '# base-docs-z\n\nOne.\n\na\n\nb\n\nc\n\nd\n\nTwo.\n',
    'LICENSE': 'MIT\n',
    'package.json': '{\n  "name": "base-docs-z",\n  "description": "z",\n  "version": "1.0.0"\n}\n',
    'index.js': 'export default 1\n',
    'docs/page.md': '# A page\n'
  }
  write(work, BASE)
  sh(work, 'ln', ['-s', 'docs/page.md', 'link.md'])
  git(work, 'add', '-A')
  git(work, 'commit', '-q', '-m', 'base')
  git(work, 'remote', 'add', 'origin', origin)
  git(work, 'push', '-q', 'origin', 'main')
  const base = git(work, 'rev-parse', 'HEAD')
  const copy = `${tree}/${repo}`
  git(root, 'clone', '-q', origin, copy)
  identity(copy)

  // The layer: its copy as set up, its base recorded.
  const layer = `${root}/layer`
  git(root, 'init', '-q', '--bare', `${root}/layer.git`)
  git(root, 'init', '-q', '-b', 'task/x', layer)
  identity(layer)
  const sub = `workspace/also/${repo}`
  const PUSH = '- 12. [A local] push: `--dry-run` first, then the run (`push.js`)\n'
  const COMMIT = side => `- [A ${side}] commit: the layer committed and pushed (\`commit.js\`)\n`
  const LIST = `# Steps\n\n- 11. [C cloud] closing-review: the change whole (the reviewer)\n${COMMIT('cloud')}${PUSH}`
  const ownSub = `workspace/also/${own}`
  write(layer, { 'steps.md': LIST, 'steps.jsonl': '', 'workspace/bases.json': JSON.stringify({ [repo]: base, [own]: ownBase }, null, 2) + '\n' })
  write(`${layer}/${sub}`, BASE)
  write(`${layer}/${ownSub}`, OWN)
  sh(`${layer}/${sub}`, 'ln', ['-s', 'docs/page.md', 'link.md'])
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'set up')
  git(layer, 'remote', 'add', 'origin', `${root}/layer.git`)
  git(layer, 'push', '-q', 'origin', 'task/x')

  // lib/info.js, from the layer's root.
  process.chdir(layer)
  eq('the copy at its base, a symlink in it', changesAgainst(copy, base, sub), [])
  eq('the copy at its base, at a commit', changesAgainst(copy, base, sub, 'HEAD'), [])
  write(`${layer}/${sub}`, { 'README.md': '# base-docs-z\n\nOne, said again.\n\na\n\nb\n\nc\n\nd\n\nTwo.\n', 'package.json': '{\n  "name": "base-docs-z",\n  "description": "z, said again",\n  "version": "1.0.0"\n}\n', 'docs/new.md': '# New\n' })
  eq('info changed: its changes', changesAgainst(copy, base, sub).map(c => c.path), ['README.md', 'docs/new.md', 'package.json'])
  eq('info changed: no code', codeAgainst(copy, base, sub), [])
  write(`${layer}/${sub}`, { 'index.js': 'export default 2\n', 'lib/more.js': 'export const x = 1\n' })
  rmSync(`${layer}/${sub}/LICENSE`)
  eq('code changed: told', codeAgainst(copy, base, sub), ['index.js', 'lib/more.js'])
  write(`${layer}/${sub}`, { 'package.json': '{\n  "name": "base-docs-z",\n  "description": "z",\n  "version": "1.0.1"\n}\n' })
  eq('a package.json\'s version: code', codeAgainst(copy, base, sub), ['index.js', 'lib/more.js', 'package.json'])
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'code')
  const coded = git(layer, 'rev-parse', 'HEAD')
  eq('at a commit', codeAgainst(copy, base, sub, coded), ['index.js', 'lib/more.js', 'package.json'])
  // The own third-party repositories: the list's GitHub entries.
  eq('ownThirdParty: the GitHub entries', ownThirdParty(list), ['bare-for-pear/avsc-z', own])
  eq('carriesCode', [CPI, own, 'bare-for-pear/avsc-z', 'bare-for-pear/short-z', 'npm-z', repo].map(r => carriesCode(r, list)), [true, true, true, false, false, false])
  eq('carriesCode: CPI, no list read', carriesCode(CPI, `${root}/none.json`), true)
  // CPI's and the own third-party repositories' code allowed: not reported,
  // no base asked for.
  write(`${layer}/workspace/also/${CPI}`, { 'scripts/x.js': '// code\n' })
  const bases = { [repo]: base }
  eq('additionalCode: CPI\'s and the own third-party ones\' allowed', additionalCode([CPI, 'bare-for-pear/avsc-z', repo], bases, { repoOf: () => copy, list }), [{ repo, code: ['index.js', 'lib/more.js', 'package.json'] }])
  throws('additionalCode: no base', () => additionalCode(['haiccing/base-docs-w'], bases, { repoOf: () => copy, list }), 'no base')
  // The builder package: its generic layer's code allowed, its other code
  // refused.
  eq('codeAllowed: the builder package\'s generic layer only', [['test/run.js', 'test/generic/info/x.js', 'modules/pear-full-square/mrepo-base-info/index.js', 'LICENSE', 'index.js', 'test/specific/x/x.js', 'package.json'].map(p => codeAllowed(BUILDER, p, list)), codeAllowed(repo, 'test/run.js', list), codeAllowed(CPI, 'index.js', list)], [[true, true, true, true, false, false, false], false, true])
  const builderSub = `${layer}/workspace/also/${BUILDER}`
  sh(layer, 'cp', ['-a', `${layer}/${sub}`, builderSub])
  write(builderSub, { 'test/run.js': '// generic\n', 'test/generic/info/x.js': '// generic\n', 'modules/pear-full-square/mrepo-base-info/index.js': '// generic\n' })
  eq('additionalCode: the builder package\'s other code refused', additionalCode([BUILDER], { [BUILDER]: base }, { repoOf: () => copy, list }), [{ repo: BUILDER, code: ['index.js', 'lib/more.js', 'package.json'] }])
  sh(layer, 'rm', ['-rf', builderSub])
  mkdirSync(builderSub, { recursive: true })
  sh(layer, 'sh', ['-c', `git -C "${copy}" archive ${base} | tar -x -C "${builderSub}"`])
  write(builderSub, { 'test/run.js': '// generic\n', 'test/generic/info/x.js': '// generic\n', 'modules/pear-full-square/mrepo-base-info/index.js': '// generic\n' })
  eq('additionalCode: the builder package\'s generic layer\'s code allowed', additionalCode([BUILDER], { [BUILDER]: base }, { repoOf: () => copy, list }), [])
  rmSync(builderSub, { recursive: true, force: true })
  rmSync(`${layer}/workspace/also/splectrum`, { recursive: true, force: true })

  // The signed-off change: info only.
  write(`${layer}/${sub}`, BASE)
  rmSync(`${layer}/${sub}/lib`, { recursive: true, force: true })
  write(`${layer}/${sub}`, { 'README.md': '# base-docs-z\n\nOne, said again.\n\na\n\nb\n\nc\n\nd\n\nTwo.\n', 'docs/new.md': '# New\n' })
  // The own third-party repository's code changed: allowed.
  write(`${layer}/${ownSub}`, { 'index.js': 'export default 2\n', 'lib/more.js': 'export const x = 1\n' })
  append(`${layer}/steps.jsonl`, { event: 'signed-off', step: 'closing-review', by: 'reviewer', note: 'info only' })
  process.chdir(here)
  let r = bare(layer, 'commit.js')
  if (r.status !== 0) fail(`commit.js after closing-review, info only: exit ${r.status}, ${r.err}`)
  const signed = git(layer, 'rev-parse', 'HEAD')
  eq('closing-review committed', git(layer, 'log', '-1', '--format=%s'), 'Step closing-review: info only')
  process.chdir(layer)
  eq('the signed-off change: info only', [codeAgainst(copy, base, sub, signed), changesAgainst(copy, base, sub, signed).map(c => c.path)], [[], ['README.md', 'docs/new.md']])
  process.chdir(here)

  // push.js --also-only --dry-run: main at its base, pushed in the dry run.
  const refusedUsage = (what, r) => { if (r.status !== 2) fail(`${what}: exit ${r.status}, not 2 (${r.err})`) }
  refusedUsage('push.js --also-only, no commit', bare(layer, 'push.js', '--also-only'))
  refusedUsage('push.js --also-only, a package too', bare(layer, 'push.js', '--also-only', 'haiccing/x', signed))
  refusedUsage('push.js, a flag unknown', bare(layer, 'push.js', '--also-only', signed, '--force'))
  r = bare(layer, 'push.js', '--also-only', signed, '--dry-run')
  if (r.status !== 0) fail(`push.js dry run at the base: exit ${r.status}, ${r.err}`)
  else {
    eq('pushed in the dry run', [r.json.package, r.json.dry, r.json.also.map(a => [a.repo, a.already]), r.json.pushed], [null, true, [[repo, false], [own, false]], null])
    has('said', r.err, `${repo}: would push`)
    has('said, the own third-party one', r.err, `${own}: would push`)
    const subject = (at, r) => git(at, 'log', '-1', '--format=%s', r.json.also.find(a => a.repo === r.repo).commit)
    eq('its commit: info; the own third-party one\'s: not', [subject(copy, { json: r.json, repo }), subject(ownCopy, { json: r.json, repo: own })], [`x: info, from engineering-cpi task/x at ${signed}`, `x: from engineering-cpi task/x at ${signed}`])
    eq('the own third-party one\'s code in it', git(ownCopy, 'show', '--name-only', '--format=', r.json.also.find(a => a.repo === own).commit).split('\n'), ['index.js', 'lib/more.js'])
  }
  eq('the copy back at origin/main', git(copy, 'rev-parse', 'HEAD'), base)
  eq('nothing left in it', git(copy, 'status', '--porcelain'), '')
  eq('origin untouched', git(work, 'ls-remote', origin, 'main').split(/\s/)[0], base)
  eq('the own third-party one back, its origin untouched', [git(ownCopy, 'rev-parse', 'HEAD'), git(ownCopy, 'status', '--porcelain'), git(ownWork, 'ls-remote', ownOrigin, 'main').split(/\s/)[0]], [ownBase, '', ownBase])

  // main moved on: push.js stopped, update-base.js named.
  write(work, { 'docs/other.md': '# Other\n', 'README.md': '# base-docs-z\n\nOne.\n\na\n\nb\n\nc\n\nd\n\nTwo, moved on.\n' })
  git(work, 'add', '-A')
  git(work, 'commit', '-q', '-m', 'moved on')
  git(work, 'push', '-q', 'origin', 'main')
  const moved = git(work, 'rev-parse', 'HEAD')
  r = bare(layer, 'push.js', '--also-only', signed, '--dry-run')
  if (r.status !== 1) fail(`push.js, main moved on: exit ${r.status}, not 1 (${r.err})`)
  has('push.js names update-base.js', r.err, `update-base.js ${repo}`)
  eq('the copy back at origin/main, stopped', [git(copy, 'rev-parse', 'HEAD'), git(copy, 'status', '--porcelain')], [moved, ''])

  // update-base.js: the copy brought up, its base updated, the checks again.
  r = bare(layer, 'update-base.js', repo)
  if (r.status !== 0) fail(`update-base.js: exit ${r.status}, ${r.err}`)
  else eq('update-base.js, its line', [r.json.from, r.json.to, r.json.moved, r.json.files, r.json.code], [base, moved, true, 2, []])
  eq('the copy brought up', [read(`${layer}/${sub}/README.md`), read(`${layer}/${sub}/docs/other.md`)], ['# base-docs-z\n\nOne, said again.\n\na\n\nb\n\nc\n\nd\n\nTwo, moved on.\n', '# Other\n'])
  eq('its base updated', JSON.parse(read(`${layer}/workspace/bases.json`))[repo], moved)
  r = bare(layer, 'update-base.js', repo)
  eq('update-base.js again: at its base', [r.status, r.json?.moved], [0, false])

  // push failed; its evaluation and its route (commit, push) added, the
  // evaluation's done route; the route's commit line commits
  // update-base.js's change, push's failure and its evaluation closed;
  // push.js goes on with that commit.
  const failure = 'push: main moved on; update-base.js'
  append(`${layer}/steps.jsonl`, { event: 'failed', step: 'push', by: 'task-leader', note: failure })
  write(layer, { 'steps.md': `${LIST}- [C local] evaluate push: push's failure; resume, route or halt (the task leader with the collaborator)\n${COMMIT('local')}${PUSH}` })
  append(`${layer}/steps.jsonl`, { event: 'done', step: 'evaluate push', by: 'task-leader', outcome: 'route', note: 'a rerun, the copy brought up' })
  r = bare(layer, 'commit.js')
  if (r.status !== 0) fail(`commit.js, the route's commit: exit ${r.status}, ${r.err}`)
  else eq('push failed, committed with the copy brought up', [r.json.closes, r.json.signedOff, r.json.committed, git(layer, 'status', '--porcelain'), git(layer, 'show', '--format=%s', '--name-only', 'HEAD').split('\n').filter(Boolean)], [['push', 'evaluate push'], false, true, '', ['Step push, evaluate push: a rerun, the copy brought up', 'steps.jsonl', 'steps.md', `${sub}/README.md`, `${sub}/docs/other.md`, 'workspace/bases.json']])
  const routed = git(layer, 'rev-parse', 'HEAD')
  r = bare(layer, 'push.js', '--also-only', routed, '--dry-run')
  if (r.status !== 0) fail(`push.js after update-base.js: exit ${r.status}, ${r.err}`)
  else eq('pushed after it', r.json.also.map(a => [a.repo, a.already]), [[repo, false], [own, false]])

  // A conflicting main: stopped, nothing written.
  write(work, { 'README.md': '# base-docs-z\n\nOne, said otherwise.\n\na\n\nb\n\nc\n\nd\n\nTwo, moved on.\n' })
  git(work, 'commit', '-q', '-am', 'a conflict')
  git(work, 'push', '-q', 'origin', 'main')
  const before = [read(`${layer}/${sub}/README.md`), read(`${layer}/workspace/bases.json`), git(layer, 'status', '--porcelain')]
  r = bare(layer, 'update-base.js', repo)
  if (r.status !== 1) fail(`update-base.js, a conflict: exit ${r.status}, not 1 (${r.err})`)
  has('the conflict said', r.err, 'conflicts with the copy; nothing written')
  eq('nothing written', [read(`${layer}/${sub}/README.md`), read(`${layer}/workspace/bases.json`), git(layer, 'status', '--porcelain')], before)
  // update-base.js on what is neither the package nor an additional one.
  r = bare(layer, 'update-base.js', 'haiccing/base-docs-w')
  if (r.status !== 1) fail(`update-base.js, not in workspace/: exit ${r.status}`)

  // The own third-party repository's main moved on: brought up, its code
  // passing the check again.
  write(ownWork, { 'README.md': '# p2p-z\n\nMoved on.\n' })
  git(ownWork, 'commit', '-q', '-am', 'moved on')
  git(ownWork, 'push', '-q', 'origin', 'main')
  const ownMoved = git(ownWork, 'rev-parse', 'HEAD')
  r = bare(layer, 'update-base.js', own)
  if (r.status !== 0) fail(`update-base.js, the own third-party one: exit ${r.status}, ${r.err}`)
  else eq('update-base.js, the own third-party one: its code passing', [r.json.from, r.json.to, r.json.moved, r.json.files, r.json.code], [ownBase, ownMoved, true, 1, []])
  eq('its copy brought up, its code kept', [read(`${layer}/${ownSub}/README.md`), read(`${layer}/${ownSub}/index.js`), JSON.parse(read(`${layer}/workspace/bases.json`))[own]], ['# p2p-z\n\nMoved on.\n', 'export default 2\n', ownMoved])
} catch (err) {
  fail(err.message)
} finally {
  process.chdir(here)
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `base: ${failures.length} failed` : 'base: ok')
if (failures.length) Bare.exit(1)
