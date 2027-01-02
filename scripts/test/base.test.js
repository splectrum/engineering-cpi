// The checks and patches against each repository's base: scratch
// repositories, a bare one each repository's origin, local's tree (a copy
// of these scripts at <tree>/splectrum/engineering-cpi, the repository's
// own copy at <tree>/<org>/<name>), and a layer (task/x) with an
// additional repository's copy and its base in workspace/bases.json.
// lib/info.js: the copy at its base told unchanged (a symlink in it, its
// link text); changed in info and in
// code, both told, in the working tree and at a commit, a file whose exec
// bit alone changed too; the own third-party
// repositories, a stand-in list's GitHub entries (CPI's
// scripts/third-party.json, lib/third-party.js's parse: an npm entry, an
// alias and a spec with a commit none); theirs code allowed, no base asked
// for; CPI's not, its base asked for; a
// repository with no base refused; the builder package (haiccing/base-package-builder,
// a stand-in copy) its code allowed, any path of it, no other repository's.
// A second additional repository, an own third-party
// one (the scratch CPI's list a stand-in naming it), its code
// changed throughout: commit.js, push.js and rebase.js passing it.
// commit.js, code in the additional repository: no info check at a commit,
// committed; push.js --also-only --dry-run on it going on, the code a
// finding, in its answer and its entry, its commit not `info`, nothing
// pushed; the code out, committed. push.js --also-only
// --dry-run: the repository's main at its base, pushed in the dry run, the
// copy back after, its commit `info`, the own third-party one's not; main
// moved on, stopped, rebase.js named; its usage.
// rebase.js: main moved on, the copy brought up and its base updated;
// push's failure (a fixture list, closing-review and push, and its log), the
// change committed by commit.js, push.js going on with that commit; a conflicting main stopping it, nothing written; the
// own third-party one's main moved on, brought up, its code passing. Last,
// code in the info-only one: rebase.js bringing it up, its base updated, the
// code a finding, exit 0; push.js, another's push reaching its origin just
// before its own (a pre-push hook in local's copy), stopped, nothing merged
// nor forced, the copy back where it was, and run again stopped on the main
// moved on, rebase.js named; brought up and run again, pushed, the code a
// finding, and so at a rerun, there already. push.js's commit not in the
// layer's history: started, then stopped, exit 1, not refused. The
// scripts run from local's tree, a scratch CPI (test/cpi.js), a git
// checkout; without .git, a copy at that place (a task layer's) is not
// local's tree.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/base.test.js   (from scripts/; CPI_MODULE: test/cpi.js)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, existsSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { codeAgainst, changesAgainst, additionalCode, ownThirdParty, carriesCode, codeAllowed, BUILDER } from '../lib/info.js'
import { CPI } from '../lib/repos.js'
import { scratchCpi, moduleOf, LOGGING } from './cpi.js'

const { append, parseToolLog, parseDetail } = await moduleOf()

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
  const LIST = `# Steps\n\n- 11. [C cloud] closing-review: the change whole (the reviewer)\n${PUSH}`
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
  sh(`${layer}/${sub}`, 'chmod', ['+x', 'index.js', 'README.md'])
  eq('an exec bit alone changed: a change, code by its path', [changesAgainst(copy, base, sub).map(c => c.path), codeAgainst(copy, base, sub)], [['README.md', 'index.js'], ['index.js']])
  git(layer, 'commit', '-q', '-am', 'bits')
  eq('an exec bit alone changed, at a commit', [changesAgainst(copy, base, sub, 'HEAD').map(c => c.path), changesAgainst(copy, base, sub, 'HEAD^')], [['README.md', 'index.js'], []])
  sh(`${layer}/${sub}`, 'chmod', ['-x', 'index.js', 'README.md'])
  git(layer, 'commit', '-q', '-am', 'bits back')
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
  eq('carriesCode', [CPI, own, 'bare-for-pear/avsc-z', 'bare-for-pear/short-z', 'npm-z', repo].map(r => carriesCode(r, list)), [false, true, true, false, false, false])
  // The own third-party repositories' code allowed: not reported, no base
  // asked for; CPI's not, never an additional repository: its base asked
  // for.
  write(`${layer}/workspace/also/${CPI}`, { 'scripts/x.js': '// code\n' })
  const bases = { [repo]: base }
  eq('additionalCode: the own third-party ones\' allowed', additionalCode(['bare-for-pear/avsc-z', repo], bases, { repoOf: () => copy, list }), [{ repo, code: ['index.js', 'lib/more.js', 'package.json'] }])
  throws('additionalCode: CPI\'s code not allowed, its base asked for', () => additionalCode([CPI], bases, { repoOf: () => copy, list }), 'no base')
  throws('additionalCode: no base', () => additionalCode(['haiccing/base-docs-w'], bases, { repoOf: () => copy, list }), 'no base')
  // The builder package: its code allowed, any path of it.
  eq('codeAllowed: the builder package\'s code, any path', [['test/run.js', 'test/generic/info/x.js', 'modules/pear-full-square/mrepo-base-info/index.js', 'LICENSE', 'index.js', 'test/specific/x/x.js', 'package.json'].map(p => codeAllowed(BUILDER, p, list)), codeAllowed(repo, 'test/run.js', list), codeAllowed(CPI, 'index.js', list)], [[true, true, true, true, true, true, true], false, false])
  const builderSub = `${layer}/workspace/also/${BUILDER}`
  sh(layer, 'cp', ['-a', `${layer}/${sub}`, builderSub])
  write(builderSub, { 'test/run.js': '// run\n', 'modules/pear-full-square/mrepo-base-info/index.js': '// a module\n' })
  eq('additionalCode: the builder package\'s code allowed', additionalCode([BUILDER], { [BUILDER]: base }, { repoOf: () => copy, list }), [])
  rmSync(builderSub, { recursive: true, force: true })
  rmSync(`${layer}/workspace/also/splectrum`, { recursive: true, force: true })

  // A run's entries, the last of the layer's: [event, line, outcome].
  const entriesOf = () => existsSync(`${layer}/headline.jsonl`) ? parseToolLog(read(`${layer}/headline.jsonl`)) : []
  const lastRun = () => {
    const all = entriesOf()
    const details = parseDetail(read(`${layer}/detail.jsonl`))
    return all.slice(all.findLastIndex(h => h.event === 'started')).map(h => [h.event, details.find(d => d.guid === h.guid).line, h.outcome ?? null])
  }
  // A finding each, in the answer and, warn, in the log, the run ok.
  const found = (what, r, lines) => {
    eq(`${what}: exit 0, its findings`, [r.status, r.json?.findings], [0, lines])
    if (existsSync(LOGGING)) eq(`${what}: its findings in the log`, lastRun().map(([event, line, outcome]) => event === 'finding' ? line : [event, outcome]), [['started', null], ...lines, ['answered', 'ok']])
  }

  // The layer's commit, code in the additional repository: no info
  // check at a commit, committed; push.js's dry run on it going on, the
  // code a finding.
  write(`${layer}/${sub}`, BASE)
  rmSync(`${layer}/${sub}/lib`, { recursive: true, force: true })
  write(`${layer}/${sub}`, { 'README.md': '# base-docs-z\n\nOne, said again.\n\na\n\nb\n\nc\n\nd\n\nTwo.\n', 'docs/new.md': '# New\n', 'index.js': 'export default 3\n' })
  // The own third-party repository's code changed: allowed.
  write(`${layer}/${ownSub}`, { 'index.js': 'export default 2\n', 'lib/more.js': 'export const x = 1\n' })
  append(`${layer}/steps.jsonl`, { event: 'signed-off', step: 'closing-review', by: 'reviewer', note: 'info only' })
  process.chdir(here)
  let r = bare(layer, 'commit.js', 'closing-review signed off')
  if (r.status !== 0) fail(`commit.js, code in an additional repository: exit ${r.status}, ${r.err}`)
  eq('committed, its code in it', [git(layer, 'log', '-1', '--format=%s'), git(layer, 'show', '--format=', '--name-only', 'HEAD').split('\n').includes(`${sub}/index.js`)], ['closing-review signed off', true])
  const withCode = git(layer, 'rev-parse', 'HEAD')
  r = bare(layer, 'push.js', '--also-only', withCode, '--dry-run')
  found('push.js dry run, code in an additional repository', r, [`${repo}: code in an additional repository (info only): index.js`])
  const dryOf = r.json?.also.find(a => a.repo === repo)
  eq('push.js dry run, code in it: its commit not info, nothing pushed, the copy back', [dryOf?.already, git(copy, 'log', '-1', '--format=%s', dryOf?.commit ?? 'HEAD'), git(work, 'ls-remote', origin, 'main').split(/\s/)[0], git(copy, 'rev-parse', 'HEAD'), git(copy, 'status', '--porcelain')], [false, `x: from engineering-cpi task/x at ${withCode}`, base, base, ''])
  // The code out: the signed-off change info only, committed.
  write(`${layer}/${sub}`, { 'index.js': BASE['index.js'] })
  r = bare(layer, 'commit.js', 'the code out')
  if (r.status !== 0) fail(`commit.js, the code out: exit ${r.status}, ${r.err}`)
  const signed = git(layer, 'rev-parse', 'HEAD')
  eq('the code out committed', git(layer, 'log', '-1', '--format=%s'), 'the code out')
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
    eq('pushed in the dry run', [r.json.package, r.json.dry, r.json.findings, r.json.also.map(a => [a.repo, a.already]), r.json.pushed], [null, true, [], [[repo, false], [own, false]], null])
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

  // main moved on: push.js stopped, rebase.js named.
  write(work, { 'docs/other.md': '# Other\n', 'README.md': '# base-docs-z\n\nOne.\n\na\n\nb\n\nc\n\nd\n\nTwo, moved on.\n' })
  git(work, 'add', '-A')
  git(work, 'commit', '-q', '-m', 'moved on')
  git(work, 'push', '-q', 'origin', 'main')
  const moved = git(work, 'rev-parse', 'HEAD')
  r = bare(layer, 'push.js', '--also-only', signed, '--dry-run')
  if (r.status !== 1) fail(`push.js, main moved on: exit ${r.status}, not 1 (${r.err})`)
  has('push.js names rebase.js', r.err, `rebase.js ${repo}`)
  eq('the copy back at origin/main, stopped', [git(copy, 'rev-parse', 'HEAD'), git(copy, 'status', '--porcelain')], [moved, ''])

  // rebase.js: the copy brought up, its base updated, the checks again.
  r = bare(layer, 'rebase.js', repo)
  if (r.status !== 0) fail(`rebase.js: exit ${r.status}, ${r.err}`)
  else eq('rebase.js, its line', [r.json.from, r.json.to, r.json.moved, r.json.files, r.json.findings], [base, moved, true, 2, []])
  eq('the copy brought up', [read(`${layer}/${sub}/README.md`), read(`${layer}/${sub}/docs/other.md`)], ['# base-docs-z\n\nOne, said again.\n\na\n\nb\n\nc\n\nd\n\nTwo, moved on.\n', '# Other\n'])
  eq('its base updated', JSON.parse(read(`${layer}/workspace/bases.json`))[repo], moved)
  r = bare(layer, 'rebase.js', repo)
  eq('rebase.js again: at its base', [r.status, r.json?.moved], [0, false])

  // push failed; rebase.js's change committed with it; push.js goes on
  // with that commit.
  const failure = 'push: main moved on; rebase.js'
  append(`${layer}/steps.jsonl`, { event: 'failed', step: 'push', by: 'task-leader', note: failure })
  r = bare(layer, 'commit.js', 'push: the copy brought up')
  if (r.status !== 0) fail(`commit.js, the copy brought up: exit ${r.status}, ${r.err}`)
  else eq('the failure and the copy brought up committed', [r.json, git(layer, 'status', '--porcelain'), git(layer, 'show', '--format=%s', '--name-only', 'HEAD').split('\n').filter(Boolean)], [{ head: git(layer, 'rev-parse', 'HEAD') }, '', ['push: the copy brought up', ...(existsSync(LOGGING) ? ['detail.jsonl', 'headline.jsonl'] : []), 'steps.jsonl', `${sub}/README.md`, `${sub}/docs/other.md`, 'workspace/bases.json']])
  const again = git(layer, 'rev-parse', 'HEAD')
  r = bare(layer, 'push.js', '--also-only', again, '--dry-run')
  if (r.status !== 0) fail(`push.js after rebase.js: exit ${r.status}, ${r.err}`)
  else eq('pushed after it', r.json.also.map(a => [a.repo, a.already]), [[repo, false], [own, false]])

  // A conflicting main: stopped, nothing written.
  write(work, { 'README.md': '# base-docs-z\n\nOne, said otherwise.\n\na\n\nb\n\nc\n\nd\n\nTwo, moved on.\n' })
  git(work, 'commit', '-q', '-am', 'a conflict')
  git(work, 'push', '-q', 'origin', 'main')
  const before = [read(`${layer}/${sub}/README.md`), read(`${layer}/workspace/bases.json`), git(layer, 'status', '--porcelain')]
  r = bare(layer, 'rebase.js', repo)
  if (r.status !== 1) fail(`rebase.js, a conflict: exit ${r.status}, not 1 (${r.err})`)
  has('the conflict said', r.err, 'conflicts with the copy; nothing written')
  eq('nothing written', [read(`${layer}/${sub}/README.md`), read(`${layer}/workspace/bases.json`), git(layer, 'status', '--porcelain')], before)
  // rebase.js on what is neither the package nor an additional one.
  r = bare(layer, 'rebase.js', 'haiccing/base-docs-w')
  if (r.status !== 1) fail(`rebase.js, not in workspace/: exit ${r.status}`)

  // The own third-party repository's main moved on: brought up, its code
  // passing the check again.
  write(ownWork, { 'README.md': '# p2p-z\n\nMoved on.\n' })
  git(ownWork, 'commit', '-q', '-am', 'moved on')
  git(ownWork, 'push', '-q', 'origin', 'main')
  const ownMoved = git(ownWork, 'rev-parse', 'HEAD')
  r = bare(layer, 'rebase.js', own)
  if (r.status !== 0) fail(`rebase.js, the own third-party one: exit ${r.status}, ${r.err}`)
  else eq('rebase.js, the own third-party one: its code passing', [r.json.from, r.json.to, r.json.moved, r.json.files, r.json.findings], [ownBase, ownMoved, true, 1, []])
  eq('its copy brought up, its code kept', [read(`${layer}/${ownSub}/README.md`), read(`${layer}/${ownSub}/index.js`), JSON.parse(read(`${layer}/workspace/bases.json`))[own]], ['# p2p-z\n\nMoved on.\n', 'export default 2\n', ownMoved])

  // Code in the info-only one, its main moved on: rebase.js bringing it up,
  // its base updated, the code a finding.
  const recorded = () => JSON.parse(read(`${layer}/workspace/bases.json`))
  const mainAt = () => git(work, 'ls-remote', origin, 'main').split(/\s/)[0]
  const CODE = `${repo}: code in an additional repository (info only): index.js`
  const committed = message => { git(layer, 'add', '-A'); git(layer, 'commit', '-q', '-m', message); return git(layer, 'rev-parse', 'HEAD') }
  git(work, 'checkout', '-q', moved)
  write(work, { 'docs/third.md': '# Third\n' })
  git(work, 'add', '-A')
  git(work, 'commit', '-q', '-m', 'moved on, no conflict')
  git(work, 'push', '-q', '-f', 'origin', 'HEAD:main')
  git(copy, 'fetch', '-q', 'origin')
  git(copy, 'reset', '-q', '--hard', 'origin/main')
  write(`${layer}/${sub}`, { 'index.js': 'export default 3\n' })
  r = bare(layer, 'rebase.js', repo)
  found('rebase.js, code in an info-only one', r, [CODE])
  eq('rebase.js, code in it: brought up, its base updated', [r.json?.moved, read(`${layer}/${sub}/docs/third.md`), read(`${layer}/${sub}/index.js`), recorded()[repo]], [true, '# Third\n', 'export default 3\n', mainAt()])

  // push.js on it, another's push reaching its origin just before its own:
  // stopped, nothing merged nor forced, the copy back where it was; again,
  // stopped on the main moved on; brought up, pushed, then there already.
  let at = committed('code in it')
  const ours = mainAt()
  write(work, { 'docs/fourth.md': '# Fourth\n' })
  git(work, 'add', '-A')
  git(work, 'commit', '-q', '-m', 'another\'s')
  write(copy, { '.git/hooks/pre-push': `#!/bin/sh\nunset GIT_DIR\nexec git -C "${work}" push -q origin HEAD:main\n` })
  sh(copy, 'chmod', ['+x', '.git/hooks/pre-push'])
  r = bare(layer, 'push.js', '--also-only', at)
  rmSync(`${copy}/.git/hooks/pre-push`)
  const theirs = git(work, 'rev-parse', 'HEAD')
  eq('a push refused: stopped, no answer', [r.status, r.out], [1, ''])
  has('a push refused: said', r.err, `${copy}: the push refused; stopped, nothing merged`)
  eq('a push refused: its origin the other\'s, the copy back where it was', [mainAt(), git(copy, 'rev-parse', 'HEAD'), git(copy, 'status', '--porcelain')], [theirs, ours, ''])
  r = bare(layer, 'push.js', '--also-only', at)
  eq('run again: stopped on the main moved on, nothing pushed', [r.status, r.out, mainAt(), git(copy, 'rev-parse', 'HEAD')], [1, '', theirs, theirs])
  has('run again: rebase.js named', r.err, `rebase.js ${repo}`)
  found('rebase.js after it', bare(layer, 'rebase.js', repo), [CODE])
  at = committed('brought up')
  r = bare(layer, 'push.js', '--also-only', at)
  found('push.js, code in an info-only one', r, [CODE])
  eq('push.js, code in it: pushed, its commit not info', [r.json?.also.find(a => a.repo === repo), git(origin, 'log', '-1', '--format=%s', 'main'), git(origin, 'show', 'main:index.js')], [{ repo, commit: mainAt(), already: false }, `x: from engineering-cpi task/x at ${at}`, 'export default 3'])
  r = bare(layer, 'push.js', '--also-only', at)
  found('push.js again', r, [CODE])
  eq('push.js again: there already', r.json?.also.map(a => a.already), [true, true])

  // push.js's commit not in the layer's history: started, then stopped.
  const apart = git(layer, 'commit-tree', 'HEAD^{tree}', '-m', 'apart')
  r = bare(layer, 'push.js', '--also-only', apart)
  eq('push.js, a commit not in the layer\'s history: exit 1, no answer', [r.status, r.out], [1, ''])
  has('push.js, a commit not in the layer\'s history: said', r.err, `${apart}: not in the layer's history`)
  if (existsSync(LOGGING)) eq('push.js, a commit not in the layer\'s history: started, then not ok', lastRun().map(e => [e[0], e[2]]), [['started', null], ['answered', 'not ok']])
} catch (err) {
  fail(err.message)
} finally {
  process.chdir(here)
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `base: ${failures.length} failed` : 'base: ok')
if (failures.length) Bare.exit(1)
