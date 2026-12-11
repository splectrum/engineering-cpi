// The checks and patches against each repository's base: scratch
// repositories, a bare one each repository's origin, local's tree (a copy
// of these scripts at <tree>/splectrum/engineering-cpi, the repository's
// own copy at <tree>/<org>/<name>), and a layer (task/x) with an
// additional repository's copy and its base in workspace/bases.json.
// lib/info.js: the copy at its base told unchanged (a symlink in it, its
// link text); changed in info and in
// code, both told, in the working tree and at a commit; CPI's code
// allowed; a repository with no base refused. push.js --also-only
// --dry-run: the repository's main at its base, pushed in the dry run, the
// copy back after; main moved on, stopped, update-base.js named; its usage.
// update-base.js: main moved on, the copy brought up and its base updated;
// 12's failure (a fixture list, 11 and 12, and its log), its rerun's line
// put in: next.js --decided refused while update-base.js's change is
// uncommitted, naming it; committed by commit.js 12, --decided saying
// push.js with that commit, the last Step 12: one, and push.js going on
// with it; a conflicting main stopping it, nothing
// written. Exit 0 passed, 1 not, each failure a line.
//   bare test/base.test.js   (from scripts/)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { codeAgainst, changesAgainst, additionalCode, CPI } from '../lib/info.js'
import { append } from '../lib/steps.js'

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
  const scripts = `${tree}/splectrum/engineering-cpi/scripts`
  mkdirSync(`${tree}/splectrum/engineering-cpi`, { recursive: true })
  sh(root, 'cp', ['-a', new URL('..', import.meta.url).pathname.replace(/\/$/, ''), scripts])
  const bare = (cwd, name, ...args) => {
    const r = spawnSync(process.execPath, [`${scripts}/${name}`, ...args], { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    let json = null
    try { json = JSON.parse(out.split('\n').at(-1)) } catch {}
    return { status: r.status, out, err: String(r.stderr).trim(), json }
  }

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
  const LIST = '# Steps\n\n- 11. [C cloud] Closing review: the change whole (the reviewer)\n- 12. [A local] Push: `--dry-run` first, then the run (`push.js`)\n'
  write(layer, { 'steps.md': LIST, 'steps.jsonl': '', 'workspace/bases.json': JSON.stringify({ [repo]: base }, null, 2) + '\n' })
  write(`${layer}/${sub}`, BASE)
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
  // CPI's code allowed: not reported, no base asked for.
  write(`${layer}/workspace/also/${CPI}`, { 'scripts/next.js': '// code\n' })
  const bases = { [repo]: base }
  eq('additionalCode: CPI\'s allowed', additionalCode([CPI, repo], bases, { repoOf: () => copy }), [{ repo, code: ['index.js', 'lib/more.js', 'package.json'] }])
  throws('additionalCode: no base', () => additionalCode(['haiccing/base-docs-w'], bases, { repoOf: () => copy }), 'no base')
  rmSync(`${layer}/workspace/also/splectrum`, { recursive: true, force: true })

  // The signed-off change: info only.
  write(`${layer}/${sub}`, BASE)
  rmSync(`${layer}/${sub}/lib`, { recursive: true, force: true })
  write(`${layer}/${sub}`, { 'README.md': '# base-docs-z\n\nOne, said again.\n\na\n\nb\n\nc\n\nd\n\nTwo.\n', 'docs/new.md': '# New\n' })
  append(`${layer}/steps.jsonl`, { event: 'signed-off', step: '11', by: 'reviewer', note: 'info only' })
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'Step 11: info only')
  const signed = git(layer, 'rev-parse', 'HEAD')
  eq('the signed-off change: info only', [codeAgainst(copy, base, sub, signed), changesAgainst(copy, base, sub, signed).map(c => c.path)], [[], ['README.md', 'docs/new.md']])
  process.chdir(here)

  // push.js --also-only --dry-run: main at its base, pushed in the dry run.
  const refusedUsage = (what, r) => { if (r.status !== 2) fail(`${what}: exit ${r.status}, not 2 (${r.err})`) }
  refusedUsage('push.js --also-only, no commit', bare(layer, 'push.js', '--also-only'))
  refusedUsage('push.js --also-only, a package too', bare(layer, 'push.js', '--also-only', 'haiccing/x', signed))
  refusedUsage('push.js, a flag unknown', bare(layer, 'push.js', '--also-only', signed, '--force'))
  let r = bare(layer, 'push.js', '--also-only', signed, '--dry-run')
  if (r.status !== 0) fail(`push.js dry run at the base: exit ${r.status}, ${r.err}`)
  else {
    eq('pushed in the dry run', [r.json.package, r.json.dry, r.json.also.map(a => [a.repo, a.already]), r.json.pushed], [null, true, [[repo, false]], null])
    has('said', r.err, `${repo}: would push`)
  }
  eq('the copy back at origin/main', git(copy, 'rev-parse', 'HEAD'), base)
  eq('nothing left in it', git(copy, 'status', '--porcelain'), '')
  eq('origin untouched', git(work, 'ls-remote', origin, 'main').split(/\s/)[0], base)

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

  // 12 failed, its line in, the rerun's line put in; update-base.js's
  // change not committed: next.js --decided refused, naming it. Committed
  // by commit.js 12, the failure's point: --decided goes on, push.js given
  // that commit.
  const said = r => { try { return JSON.parse(r.out.split('\n')[0]) } catch { return null } }
  const failure = 'push: main moved on; update-base.js'
  append(`${layer}/steps.jsonl`, { event: 'failed', step: '12', by: 'task-leader', note: failure })
  r = bare(layer, 'next.js', '--side=local')
  eq('next.js after 12 failed: stopped', [r.status, said(r)?.step, said(r)?.do], [0, '12', 'decide'])
  write(layer, { 'steps.md': LIST + '- 12. [A local] Push: `--dry-run` first, then the run (`push.js`)\n' })
  r = bare(layer, 'next.js', '--side=local', '--decided')
  if (r.status !== 1) fail(`next.js --decided, update-base.js uncommitted: exit ${r.status}, not 1 (${r.err || r.out})`)
  else {
    has('next.js --decided refused, the files named', r.err, `uncommitted changes in the layer (${sub}/README.md, workspace/bases.json, ${sub}/docs/other.md)`)
    has('next.js --decided refused, commit.js named', r.err, 'commit.js 12')
  }
  r = bare(layer, 'commit.js', '12', failure, '--failed')
  if (r.status !== 0) fail(`commit.js 12 --failed: exit ${r.status}, ${r.err}`)
  else eq('12 failed, committed with the copy brought up', [r.json.why, r.json.committed, git(layer, 'status', '--porcelain'), git(layer, 'show', '--format=%s', '--name-only', 'HEAD').split('\n').filter(Boolean)], [['failure'], true, '', [`Step 12: ${failure}`, 'steps.jsonl', 'steps.md', `${sub}/README.md`, `${sub}/docs/other.md`, 'workspace/bases.json']])
  const twelve = git(layer, 'rev-parse', 'HEAD')
  r = bare(layer, 'next.js', '--side=local', '--decided')
  const push = `${process.execPath} ${scripts}/push.js`
  eq('next.js --decided: the rerun, push.js given 12\'s commit', [r.status, said(r)?.step, said(r)?.do, said(r)?.command], [0, '12', 'run', [`${push} --also-only ${twelve} --dry-run`, `${push} --also-only ${twelve}`]])
  r = bare(layer, 'push.js', '--also-only', twelve, '--dry-run')
  if (r.status !== 0) fail(`push.js after update-base.js: exit ${r.status}, ${r.err}`)
  else eq('pushed after it', r.json.also.map(a => [a.repo, a.already]), [[repo, false]])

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
} catch (err) {
  fail(err.message)
} finally {
  process.chdir(here)
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `base: ${failures.length} failed` : 'base: ok')
if (failures.length) Bare.exit(1)
