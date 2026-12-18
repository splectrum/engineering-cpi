// cpi/plan/sources on a stand-in CPI (a git checkout, its origin a bare
// repository, its orgs.json stand-in organisations, its sources list and an
// empty third-party list, so no npm and no network; its sources/: haicc's
// pins and a stand-in haicc recording its download), never CPI's own;
// GitHub's URLs read as a folder of bare repositories (git's
// url.<base>.insteadOf): a third-party fork on master, a module and a
// package on main. Cloned without --refresh, the root written, the release
// composed; fetched with --refresh; a clone not listed removed; the
// omissions differing, a bad list and a usage thrown. --dry-run: what it
// would clone, fetch and compose said, its attachment the run's, nothing
// written. Removed after.
import test, { hook } from 'brittle'
import process from 'bare-process'
import { readFileSync, existsSync, readdirSync, readlinkSync, mkdirSync, rmSync, writeFileSync } from 'bare-fs'
import { join } from 'bare-path'
import { run } from 'base-engineering-cpi'
import { put, scratch, git, standInExec, cpiCheckout } from 'base-engineering-cpi/test/stand-in.js'
import { sources } from '../../index.js'

const dirs = []
const env = ['GIT_CONFIG_COUNT', 'GIT_CONFIG_KEY_0', 'GIT_CONFIG_VALUE_0']
const kept = Object.fromEntries(env.map(k => [k, process.env[k]]))

// The scene: the origins (GitHub's URLs read from them), a working clone of
// each to commit from, and the stand-in CPI.
const BRANCHES = { 'tp-org/upstream': 'master', 'mod-org/m': 'main', 'pkg-org/p': 'main' }
const FILES = {
  'tp-org/upstream': { 'README.md': 'upstream\n' },
  'mod-org/m': { 'package.json': JSON.stringify({ name: 'm' }) + '\n' },
  'pkg-org/p': { 'package.json': JSON.stringify({ name: 'p', status: 'active', signoff: {} }) + '\n', 'modules/third-party.json': JSON.stringify({ omitted: ['y', 'x'] }) + '\n' }
}
function scene () {
  const root = scratch('cpi-sources-')
  dirs.push(root)
  process.env.GIT_CONFIG_COUNT = '1'
  process.env.GIT_CONFIG_KEY_0 = `url.file://${root}/origins/.insteadOf`
  process.env.GIT_CONFIG_VALUE_0 = 'https://github.com/'
  const origin = repo => {
    git(root, 'init', '-q', '--bare', '-b', BRANCHES[repo], join(root, 'origins', repo))
    const work = join(root, 'work', repo)
    git(root, 'init', '-q', '-b', BRANCHES[repo], work)
    for (const [f, v] of Object.entries(FILES[repo] ?? { 'README.md': `${repo}\n` })) put(work, f, v)
    git(work, 'add', '-A')
    git(work, 'commit', '-q', '-m', 'first')
    git(work, 'push', '-q', join(root, 'origins', repo), BRANCHES[repo] ?? 'main')
  }
  for (const repo of Object.keys(BRANCHES)) origin(repo)
  const cpi = cpiCheckout(join(root, 'cpi'), join(root, 'cpi-origins'), {
    files: {
      'scripts/sources.json': JSON.stringify({ code: Object.keys(BRANCHES) }, null, 2) + '\n',
      'scripts/third-party.json': JSON.stringify({ dependencies: {} }, null, 2) + '\n'
    }
  })
  const src = join(cpi, 'sources')
  put(src, 'haicc/pins', "# pins: a stand-in\nBARE_PLATFORMS='linux-x64 darwin-arm64'\n")
  put(src, 'code/package-lock.json', '{}\n')
  // haicc's download, a stand-in: its call recorded, a manifest written
  put(src, 'bin/haicc', `#!/bin/sh\necho "$*" >> "${root}/haicc-calls"\nmkdir -p "${src}/release/$3" && printf '{ "packages": {} }\\n' > "${src}/release/$3/manifest.json"\necho "$3: downloaded"\n`)
  run('chmod', ['+x', join(src, 'bin/haicc')])
  const commit = (repo, text) => {
    const work = join(root, 'work', repo)
    put(work, 'README.md', text)
    git(work, 'add', '-A')
    git(work, 'commit', '-q', '-m', text.trim())
    git(work, 'push', '-q', join(root, 'origins', repo), BRANCHES[repo] ?? 'main')
    return git(work, 'rev-parse', 'HEAD')
  }
  const calls = () => existsSync(join(root, 'haicc-calls')) ? readFileSync(join(root, 'haicc-calls'), 'utf8').trim().split('\n') : []
  return { root, cpi, src, code: join(src, 'code'), commit, origin, calls }
}
const form = (cpi, flags = {}, args = []) => ({ protocol: 'cpi/plan', action: 'sources', uri: ['.'], args, flags: { at: cpi, ...flags } })
const state = (code, repo) => [git(join(code, repo), 'symbolic-ref', '--short', 'HEAD'), git(join(code, repo), 'rev-parse', 'HEAD'), git(join(code, repo), 'status', '--porcelain')]
const value = a => a.attachments[0].value

test('cpi/plan/sources: cloned without --refresh, each on its default branch; the root written from the list, its modules the modules organisations\', its omissions the active packages\', no lockfile; the release composed by haicc\'s download', async (t) => {
  const s = scene()
  const exec = standInExec()
  const a = await sources(exec, form(s.cpi, { fetched: 'tp-org/base-installer' }))
  t.is(a.message, 'Sources: 3 repositories, 3 cloned, 1 fetched, 0 removed; the root written, 1 module, 0 third-party entries; the release composed, 1 package of 1 organisation.')
  const v = value(a)
  t.alike(v.code, { repositories: 3, cloned: 3, fetched: ['tp-org/base-installer'], removed: [], active: ['pkg-org/p'] }, 'cloned; the fetched given counted')
  t.is(v.refresh, false)
  t.is(v.bare, Bare.version)
  for (const repo of Object.keys(BRANCHES)) t.is(state(s.code, repo)[0], BRANCHES[repo], `${repo} on its default branch`)
  const pj = JSON.parse(readFileSync(join(s.code, 'package.json'), 'utf8'))
  t.alike(pj.workspaces, ['mod-org/m'], 'the modules organisations\' clones with a package.json')
  t.alike(pj.dependencies, {})
  t.alike(pj.assemble, { omit: ['x', 'y'], platforms: ['linux-x64', 'darwin-arm64'] }, 'the active packages\' omissions, haicc\'s pins\' platforms')
  t.is(readlinkSync(join(s.code, 'node_modules/m')), '../mod-org/m', 'the module linked by name')
  t.absent(existsSync(join(s.code, 'package-lock.json')), 'no lockfile kept')
  t.alike(readFileSync(join(s.src, 'haicc/packages'), 'utf8').split('\n').filter(l => l && !l.startsWith('#')), ['pkg-org/p'], 'haicc\'s packages, the list\'s packages')
  t.alike(s.calls(), ['sources download pkg-org'])
  t.alike(v.release, { packages: 1, orgs: ['pkg-org'], composed: { 'pkg-org': 0 } })
  t.ok(exec.entries.some(e => e.level === 'info' && e.event === 'downloaded' && e.line === 'pkg-org: downloaded'), 'haicc\'s download said')
})

test('cpi/plan/sources: --refresh fetched to the default branch, checked out under its name; again nothing fetched; without --refresh nothing present changed, the root and the release kept', async (t) => {
  const s = scene()
  await sources(standInExec(), form(s.cpi))
  const second = Object.fromEntries(Object.keys(BRANCHES).map(repo => [repo, s.commit(repo, 'second\n')]))
  let a = await sources(standInExec(), form(s.cpi, { refresh: true }))
  t.alike([value(a).code.cloned, value(a).code.fetched, value(a).refresh], [0, Object.keys(BRANCHES).sort(), true])
  t.ok(a.message.startsWith('Sources, refreshed: 3 repositories, 0 cloned, 3 fetched, 0 removed; the root written'))
  for (const repo of Object.keys(BRANCHES)) t.alike(state(s.code, repo), [BRANCHES[repo], second[repo], ''], `${repo} fetched, clean`)
  t.alike(s.calls().length, 2, 'the release composed again')
  a = await sources(standInExec(), form(s.cpi, { refresh: true }))
  t.alike(value(a).code.fetched, [], 'again, nothing fetched')
  for (const repo of Object.keys(BRANCHES)) s.commit(repo, 'third\n')
  const root = readFileSync(join(s.code, 'package.json'), 'utf8')
  writeFileSync(join(s.code, 'node_modules/.kept'), '')
  a = await sources(standInExec(), form(s.cpi))
  t.is(a.message, 'Sources: 3 repositories, 0 cloned, 0 fetched, 0 removed; the root kept; the release kept.')
  t.alike([value(a).root, value(a).release], [null, null])
  for (const repo of Object.keys(BRANCHES)) t.is(state(s.code, repo)[1], second[repo], `${repo} not fetched`)
  t.is(readFileSync(join(s.code, 'package.json'), 'utf8'), root, 'the root kept')
  t.ok(existsSync(join(s.code, 'node_modules/.kept')))
  t.is(s.calls().length, 3, 'no download')
})

test('cpi/plan/sources: --refresh, a clone not listed removed and named, its organisation folder kept; a folder with none kept; again none removed', async (t) => {
  const s = scene()
  await sources(standInExec(), form(s.cpi))
  BRANCHES['mod-org/old'] = 'main'
  s.origin('mod-org/old')
  delete BRANCHES['mod-org/old']
  git(s.root, 'clone', '-q', 'https://github.com/mod-org/old', join(s.code, 'mod-org/old'))
  put(s.code, 'mod-org/old/local.txt', 'a local change: no guard\n')
  mkdirSync(join(s.code, 'other'))
  const exec = standInExec()
  let a = await sources(exec, form(s.cpi, { refresh: true }))
  t.alike(value(a).code.removed, ['mod-org/old'])
  t.ok(a.message.includes('1 removed (mod-org/old)'))
  t.absent(existsSync(join(s.code, 'mod-org/old')), 'removed')
  t.ok(existsSync(join(s.code, 'mod-org/m')) && existsSync(join(s.code, 'other')), 'the listed and the organisation folders kept')
  t.ok(exec.entries.some(e => e.event === 'removed' && e.line === 'mod-org/old: not listed, removed.'))
  a = await sources(standInExec(), form(s.cpi, { refresh: true }))
  t.alike(value(a).code.removed, [])
})

test('cpi/plan/sources: the active packages\' omissions differing, thrown, both named', async (t) => {
  const s = scene()
  BRANCHES['pkg-org/q'] = 'main'
  FILES['pkg-org/q'] = { 'package.json': JSON.stringify({ name: 'q', status: 'active', signoff: {} }) + '\n', 'modules/third-party.json': JSON.stringify({ omitted: ['z'] }) + '\n' }
  s.origin('pkg-org/q')
  put(s.cpi, 'scripts/sources.json', JSON.stringify({ code: Object.keys(BRANCHES) }) + '\n')
  delete BRANCHES['pkg-org/q']
  await t.exception(sources(standInExec(), form(s.cpi)), /omitted differs: pkg-org\/p \["x","y"\], pkg-org\/q \["z"\]/)
})

test('cpi/plan/sources: a clone failing, thrown, named; the repositories not yet started left out', async (t) => {
  const s = scene()
  const more = Array.from({ length: 30 }, (_, i) => `mod-org/r${String(i).padStart(2, '0')}`)
  for (const repo of more) { BRANCHES[repo] = 'main'; s.origin(repo); delete BRANCHES[repo] }
  // the first not on GitHub (no origin): its clone fails first
  put(s.cpi, 'scripts/sources.json', JSON.stringify({ code: ['mod-org/missing', ...more] }) + '\n')
  await t.exception(sources(standInExec(), form(s.cpi)), /mod-org\/missing: clone:/)
  const cloned = more.filter(r => existsSync(join(s.code, r, '.git')))
  t.ok(cloned.length < more.length, `the rest not started: ${cloned.length} of ${more.length} cloned, those already started`)
})

test('cpi/plan/sources: a third-party list naming an entry twice, or one of another form, thrown, named, nothing cloned', async (t) => {
  const s = scene()
  put(s.cpi, 'scripts/third-party.json', '{\n  "dependencies": {\n    "dep-a": "latest",\n    "dep-a": "npm:dep-b@latest"\n  }\n}\n')
  await t.exception(sources(standInExec(), form(s.cpi)), /entries clashing, named twice: dep-a/)
  put(s.cpi, 'scripts/third-party.json', JSON.stringify({ dependencies: { 'dep-a': '1.2.3' } }) + '\n')
  await t.exception(sources(standInExec(), form(s.cpi)), /dep-a: 1\.2\.3/)
  t.absent(existsSync(join(s.code, 'mod-org')), 'nothing cloned')
})

test('cpi/plan/sources: a usage refused, an argument or --fetched without a repository; not in a CPI checkout, thrown', async (t) => {
  const s = scene()
  await t.exception(sources(standInExec(), form(s.cpi, {}, ['x'])), /cpi\/plan\/sources \[--refresh\] \[--fetched=<org>\/<repo>\] \[--at=<CPI checkout>\]: no arguments, 1 given/)
  await t.exception(sources(standInExec(), form(s.cpi, { fetched: true })), /--fetched, no repository given/)
  mkdirSync(join(s.root, 'none'))
  await t.exception(sources(standInExec(), form(join(s.root, 'none'))), /not in CPI's checkout nor a task layer's worktree/)
  t.absent(existsSync(join(s.code, 'mod-org')), 'nothing cloned')
  t.alike(readdirSync(s.code), ['package-lock.json'])
})

test('cpi/plan/sources --dry-run: what it would clone, fetch and compose said, its attachment as the run\'s, nothing written', async (t) => {
  const s = scene()
  let a = await sources(standInExec(), form(s.cpi, { 'dry-run': true }))
  t.is(a.message, 'Dry run: 3 repositories, 3 to clone, 0 to fetch, 0 to remove; the root to write, 0 modules, 0 third-party entries; the release to compose, 0 packages of 0 organisations; nothing cloned, fetched or written.')
  t.alike(value(a), { code: { repositories: 3, cloned: 3, fetched: [], removed: [], active: [] }, refresh: false, root: { workspaces: 0, list: 0, packages: null, github: null, addons: null, aliases: 0, omit: [] }, release: { packages: 0, orgs: [], composed: null }, bare: Bare.version }, 'the run\'s attachment, nothing there yet')
  t.alike([readdirSync(s.code), s.calls()], [['package-lock.json'], []], 'nothing cloned or written, haicc not called')
  await sources(standInExec(), form(s.cpi))
  for (const repo of Object.keys(BRANCHES)) s.commit(repo, 'second\n')
  const before = () => [...Object.keys(BRANCHES).map(repo => state(s.code, repo)), readFileSync(join(s.code, 'package.json'), 'utf8'), readFileSync(join(s.src, 'haicc/packages'), 'utf8'), readdirSync(join(s.code, 'node_modules')), s.calls()]
  const was = before()
  const exec = standInExec()
  a = await sources(exec, form(s.cpi, { refresh: true, fetched: 'tp-org/base-installer', 'dry-run': true }))
  t.alike(value(a), { code: { repositories: 3, cloned: 0, fetched: ['mod-org/m', 'pkg-org/p', 'tp-org/base-installer', 'tp-org/upstream'], removed: [], active: ['pkg-org/p'] }, refresh: true, root: { workspaces: 1, list: 0, packages: null, github: null, addons: null, aliases: 0, omit: ['x', 'y'] }, release: { packages: 1, orgs: ['pkg-org'], composed: null }, bare: Bare.version }, '--refresh: each clone to fetch, the root and the release read from the clones')
  t.is(a.message, 'Dry run: 3 repositories, 0 to clone, 4 to fetch, 0 to remove; the root to write, 1 module, 0 third-party entries; the release to compose, 1 package of 1 organisation; nothing cloned, fetched or written.')
  t.alike(before(), was, 'nothing fetched, written or downloaded')
  t.alike(exec.entries.map(e => e.event), ['list', 'dryRun'])
})

hook('removed after', () => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true })
  for (const k of env) { if (kept[k] === undefined) delete process.env[k]; else process.env[k] = kept[k] }
})
