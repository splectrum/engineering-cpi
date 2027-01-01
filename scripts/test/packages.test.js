// A task of two packages, on a stand-in layer, run from a scratch CPI in
// local's tree (test/cpi.js), every repository a scratch one: GitHub's
// URLs read as a folder of bare repositories (git's url.<base>.insteadOf).
// The repositories: haiccing/base-a, a package carrying
// pear-full-square/base-package-builder (a stand-in), its principal, and
// pear-full-square/mod-a; haiccing/base-b,
// a new package, empty but its LICENSE; pear-full-square/mod-b, its
// principal to be, empty but its LICENSE; haiccing/base-docs-z, info;
// haiccing/base-package-builder, the builder package, its code changed
// (test/run.js, then index.js); haiccing/base-c, a package naming its base,
// haiccing/base-root, without modules/;
// haiccing/base-docs-new, its old repository with commits, then a new one
// in its place, no commit (as the twin's: renamed, created empty), local's
// copy of the old one left in place, then moved aside;
// haiccing/base-docs-empty, new, no commit. The builder's actions update.js
// invokes the builder module's (test/cpi.js's BUILDER).
// setup.js: both packages set up, a run each, their bases recorded, the
// ignore line once; the shared module refused as an additional repository,
// CPI refused --also, never an additional repository, nothing copied; the
// info one and the builder package set up --also; --new without
// --also refused; an empty
// repository without --new stopped, nothing set up; base-docs-new set up
// --also --new from the old repository, its copy the old content, its base
// git's empty tree, again nothing; base-docs-empty --also --new, its copy
// empty, its base the empty tree. update.js: base-b, no modules/ and no
// base, nothing; base-a, its moved-on module replaced by the builder's
// package/module-update, its base its main; other test files stopped by the
// builder, named; base-c: --bases, its base package's base recorded; its
// base folders brought up by package/base-update, the folder it owns and its
// root's files kept, the base package's base kept as --bases recorded it;
// again the same, none recorded then, its main recorded.
// base-b made in the task (a clone of base-a's module, its principal
// added): update.js --bases, its principal at its main, the shared
// module's base kept, run again nothing. test.js (the scratch CPI's
// third-party list empty; its released builder a stand-in bundle writing a
// passing report, in its own sources/release/, the real one's other entries
// linked, never written): each package, a run each, its report's totals
// (test-reports/full/full.json);
// base-b's copy of the shared module made different, refused, both named
// (the new repository's info check against the empty tree passing, the
// builder package's code too); the stand-in told to, base-a's pre-release
// without a report (the last one, passed, in place before it), the builder's
// answer said, then one not passed, its line saying why, each exit 1.
// push.js: base-a's dry run, local's copy of the old repository in
// place: stopped, named, untouched; moved aside; base-b's dry run first,
// its modules apart, the builder package's code too, any of it (index.js);
// base-a's dry run again, the new repository's copy an empty clone,
// left empty again, its origin with no commit; base-a pushed (its change,
// its modules apart, their repositories not pushed, the additional
// repositories with it, the new one's first, root commit, its tree the
// copy's, the builder package's commit not info); base-b's dry run then:
// its modules apart, the package pushed in the dry run, the additional
// repositories there already; every copy back after it. integrate.js
// base-a after its push, no sources.sh: its main the pushed commit, from
// local's own copy; first a pre-release not passed, the stand-in told to,
// stopping it, said, nothing signed off; a workspace change not pushed
// stopped, named, nothing
// signed off; undone, signoff.integration naming the pushed commit, the
// carried modules' clones in sources/code/ (the builder's at its recorded
// base, the task's changed module, not moved on; mod-a's main moved from
// its base, said moved on); again, done already. lib/repos.js on base-docs-empty (a child script, a commit
// in its empty clone): a run stopping, the copy empty again; one ending, a
// commit left, then copyOf stopped, commits not on GitHub.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/packages.test.js   (from scripts/; CPI_MODULE, CPI_BUILDER: test/cpi.js)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, existsSync, readdirSync, symlinkSync, unlinkSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import Bundle from 'bare-bundle'
import { scratchCpi, SCRIPTS, BUILDER as BUILDER_COPY } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }
const has = (what, text, part) => { if (!String(text).includes(part)) fail(`${what}: "${String(text).trim()}" without "${part}"`) }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/packages-test-`)
// GitHub's URLs, a folder of bare repositories; a committer for the copies.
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
const write = (dir, files) => { for (const [p, t] of Object.entries(files)) { mkdirSync(`${dir}/${p}`.slice(0, `${dir}/${p}`.lastIndexOf('/')), { recursive: true }); writeFileSync(`${dir}/${p}`, t) } }
const read = f => readFileSync(f, 'utf8')
const json = f => JSON.parse(read(f))

const LICENSE = 'MIT\n'
const BUILDER = {
  'package.json': JSON.stringify({ name: 'base-package-builder', type: 'module', dependencies: {} }, null, 2) + '\n',
  'README.md': '# base-package-builder\n\nA stand-in.\n',
  LICENSE
}
// The released builder, a stand-in: package/test writing the bundle's entry
// and a passing report naming its content; told otherwise by the file mode
// (answering, below), a report not passed or none, its answer ok as the real
// one's; its bare-fs these scripts' own.
const RELEASED = `import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'file://${SCRIPTS}/node_modules/bare-fs/index.js'
const [target, pkg, ...flags] = Bare.argv.slice(2)
const manifest = flags.find(f => f.startsWith('--out=')).slice('--out='.length) + '/haiccing/manifest.json'
const built = JSON.parse(readFileSync(manifest, 'utf8'))
built.packages['haiccing/' + pkg.split('/').at(-1)] = { content: 'stand-in' }
writeFileSync(manifest, JSON.stringify(built))
const mode = existsSync('${root}/mode') ? readFileSync('${root}/mode', 'utf8') : 'passed'
const ok = mode === 'passed'
if (mode !== 'no report') {
  mkdirSync(pkg + '/test-reports/full', { recursive: true })
  writeFileSync(pkg + '/test-reports/full/full.json', JSON.stringify({ ok, content: 'stand-in', units: [{ unit: 'stand-in', ok, tests: { passed: ok ? 1 : 0, total: 1 }, asserts: { passed: 2, total: 2 } }] }))
}
console.log(JSON.stringify({ target, ok: true, message: 'Pre-released: 1 package, ' + mode + '.', attachments: [] }))
`
const pkgJson = (name, modules, principal) => JSON.stringify({ name, description: name, modules, principal, status: 'active', pending: [], signoff: { package: null, integration: null, regression: null } }, null, 2) + '\n'

try {
  // The origins, each its main.
  const origin = (repo, files) => {
    const at = `${root}/origins/${repo}`
    git(root, 'init', '-q', '--bare', '-b', 'main', at)
    const work = `${root}/work/${repo}`
    git(root, 'init', '-q', '-b', 'main', work)
    write(work, files)
    git(work, 'add', '-A')
    git(work, 'commit', '-q', '-m', 'first')
    git(work, 'push', '-q', at, 'main')
    return work
  }
  const head = repo => git(root, 'ls-remote', `${root}/origins/${repo}`, 'main').split(/\s/)[0]
  const builderWork = origin('pear-full-square/base-package-builder', BUILDER)
  const builderFirst = head('pear-full-square/base-package-builder')
  origin('pear-full-square/mod-b', { LICENSE })
  const MOD_A = { LICENSE, 'package.json': '{ "name": "mod-a", "type": "module" }\n', 'index.js': 'export default 1\n' }
  const modAWork = origin('pear-full-square/mod-a', MOD_A)
  const within = (prefix, files) => Object.fromEntries(Object.entries(files).map(([p, t]) => [`${prefix}/${p}`, t]))
  origin('haiccing/base-a', { LICENSE, 'README.md': '# base-a\n', 'package.json': pkgJson('base-a', ['pear-full-square/base-package-builder', 'pear-full-square/mod-a'], ['pear-full-square/base-package-builder']), ...within('modules/pear-full-square/base-package-builder', BUILDER), ...within('modules/pear-full-square/mod-a', MOD_A) })
  origin('haiccing/base-b', { LICENSE })
  origin('haiccing/base-docs-z', { LICENSE, 'README.md': '# base-docs-z\n' })
  const PKG_BUILDER = 'haiccing/base-package-builder'
  origin(PKG_BUILDER, { LICENSE, 'README.md': '# base-package-builder\n', 'index.js': 'export default 1\n', 'test/run.js': '// run\n' })
  // base-c, a package naming its base, base-root, without modules/: its
  // folder own/ owned, its lib/ holding a file the base no longer has.
  const ROOT = 'haiccing/base-root'
  const rootWork = origin(ROOT, { LICENSE, 'README.md': '# base-root\n', 'package.json': JSON.stringify({ name: 'base-root', owns: ['docs', 'lib', 'own'] }, null, 2) + '\n', 'docs/guide.md': '# Guide\n', 'lib/x.js': 'export default 1\n', 'own/base.md': 'the base\'s own\n' })
  origin('haiccing/base-c', { LICENSE, 'README.md': '# base-c\n', 'package.json': JSON.stringify({ name: 'base-c', base: ROOT, owns: ['own'], status: 'active' }, null, 2) + '\n', 'own/notes.md': 'its own\n', 'lib/old.js': 'export default 0\n' })
  // The new repositories, created with no commit.
  // base-docs-new's old repository, with commits; base-docs-empty, none.
  const NEW = 'haiccing/base-docs-new'
  const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'
  origin(NEW, { LICENSE, 'README.md': '# base-docs-new, old\n' })
  git(root, 'init', '-q', '--bare', '-b', 'main', `${root}/origins/haiccing/base-docs-empty`)
  const unborn = at => spawnSync('git', ['-C', at, 'rev-parse', '--verify', '-q', 'HEAD'], { env }).status !== 0

  // Local's tree, CPI a scratch one in it, its third-party list empty (no
  // network: test.js's root without third-party code); the layer.
  const cpi = scratchCpi(`${root}/tree/splectrum/engineering-cpi`)
  // local's CPI a git checkout (lib/repos.js's isLocal)
  git(cpi, 'init', '-q')
  writeFileSync(`${cpi}/scripts/third-party.json`, JSON.stringify({ dependencies: {} }, null, 2) + '\n')
  // Its sources/release/ its own, the real one's entries linked but the
  // builder's bundle, the stand-in.
  const release = `${cpi}/sources/release`
  const realRelease = new URL('../../sources/release', import.meta.url).pathname
  unlinkSync(release)
  mkdirSync(`${release}/haiccing`, { recursive: true })
  for (const e of readdirSync(realRelease).filter(e => e !== 'haiccing')) symlinkSync(`${realRelease}/${e}`, `${release}/${e}`)
  for (const e of readdirSync(`${realRelease}/haiccing`).filter(e => e !== 'base-package-builder.bundle')) symlinkSync(`${realRelease}/haiccing/${e}`, `${release}/haiccing/${e}`)
  const released = new Bundle()
  released.write('/main.js', RELEASED, { main: true })
  writeFileSync(`${release}/haiccing/base-package-builder.bundle`, released.toBuffer())
  const bare = (cwd, name, ...args) => {
    const r = spawnSync(process.execPath, [`${cpi}/scripts/${name}`, ...args], { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    let j = null
    try { j = JSON.parse(out.split('\n').at(-1)) } catch {}
    return { status: r.status, out, err: String(r.stderr).trim(), json: j }
  }
  const ok = (what, r) => { if (r.status !== 0) fail(`${what}: exit ${r.status}, ${r.err || r.out}`); return r }
  // A script run, the stand-in released builder told a mode for it alone.
  const answering = (mode, name, ...args) => {
    writeFileSync(`${root}/mode`, mode)
    try { return bare(layer, name, ...args) } finally { unlinkSync(`${root}/mode`) }
  }
  const layer = `${root}/layer`
  git(root, 'init', '-q', '-b', 'task/x', layer)
  write(layer, { 'steps.md': '# Steps\n\n- 6. [C cloud] setup: the packages (`setup.js`)\n', 'steps.jsonl': '', '.gitignore': read(new URL('../../model-task/.gitignore', import.meta.url).pathname) })
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'open')
  const bases = () => json(`${layer}/workspace/bases.json`)

  // setup.js: both packages, a run each; the shared module refused --also;
  // the info repository --also.
  ok('setup.js base-a', bare(layer, 'setup.js', 'haiccing/base-a'))
  ok('setup.js base-b', bare(layer, 'setup.js', 'haiccing/base-b'))
  eq('both set up, their bases', [existsSync(`${layer}/workspace/haiccing/base-a/package.json`), existsSync(`${layer}/workspace/haiccing/base-b/LICENSE`), bases()['haiccing/base-a'], bases()['haiccing/base-b']], [true, true, head('haiccing/base-a'), head('haiccing/base-b')])
  eq('the ignore line once', read(`${layer}/.gitignore`).split('\n').filter(l => l === 'workspace/*/*/modules/node_modules/').length, 1)
  let r = bare(layer, 'setup.js', 'pear-full-square/base-package-builder', '--also')
  if (r.status !== 2) fail(`setup.js --also, a module a package carries: exit ${r.status}, not 2`)
  r = bare(layer, 'setup.js', 'splectrum/engineering-cpi', '--also')
  if (r.status !== 2) fail(`setup.js --also, CPI: exit ${r.status}, not 2`)
  has('setup.js --also, CPI, said', r.err, 'splectrum/engineering-cpi: CPI, never an additional repository: its changes on main-update/<label>')
  eq('setup.js --also, CPI, nothing copied', [existsSync(`${layer}/workspace/also/splectrum`), bases()['splectrum/engineering-cpi']], [false, undefined])
  r = bare(layer, 'setup.js', NEW, '--new')
  if (r.status !== 2) fail(`setup.js --new without --also: exit ${r.status}, not 2`)
  r = bare(layer, 'setup.js', 'haiccing/base-docs-empty', '--also')
  if (r.status !== 1) fail(`setup.js --also, an empty repository: exit ${r.status}, not 1 (${r.err})`)
  else has('setup.js --also, an empty repository, said', r.err, 'haiccing/base-docs-empty: no commit, a new repository (setup.js --also --new)')
  eq('nothing set up', [existsSync(`${layer}/workspace/also/haiccing/base-docs-empty`), bases()['haiccing/base-docs-empty']], [false, undefined])
  ok('setup.js --also base-docs-z', bare(layer, 'setup.js', 'haiccing/base-docs-z', '--also'))
  ok('setup.js --also the builder package', bare(layer, 'setup.js', PKG_BUILDER, '--also'))
  r = ok('setup.js --also --new base-docs-new', bare(layer, 'setup.js', NEW, '--also', '--new'))
  eq('the new one: its copy the old content, its base the empty tree', [r.json?.commit, readdirSync(`${layer}/workspace/also/${NEW}`).sort(), read(`${layer}/workspace/also/${NEW}/README.md`), bases()[NEW]], [EMPTY_TREE, ['LICENSE', 'README.md'], '# base-docs-new, old\n', EMPTY_TREE])
  r = ok('setup.js --also --new again', bare(layer, 'setup.js', NEW, '--also', '--new'))
  eq('again, nothing done', [r.json?.commit, r.json?.restored], [EMPTY_TREE, false])
  r = ok('setup.js --also --new base-docs-empty', bare(layer, 'setup.js', 'haiccing/base-docs-empty', '--also', '--new'))
  eq('an empty one: its copy empty, its base the empty tree', [r.json?.commit, readdirSync(`${layer}/workspace/also/haiccing/base-docs-empty`), bases()['haiccing/base-docs-empty']], [EMPTY_TREE, [], EMPTY_TREE])
  // base-docs-new's old repository renamed, a new one, empty, in its place;
  // local's copy of the old one left in place.
  const newCopy = `${root}/tree/${NEW}`
  git(root, 'clone', '-q', `${root}/origins/${NEW}`, newCopy)
  const oldMain = head(NEW)
  sh(root, 'mv', [`${root}/origins/${NEW}`, `${root}/origins/${NEW}-history`])
  git(root, 'init', '-q', '--bare', '-b', 'main', `${root}/origins/${NEW}`)

  // update.js: base-b, no modules/ and no base, nothing; the builder moved
  // on, base-a's copy replaced by the builder's package/module-update, its
  // base its main.
  r = ok('update.js base-b', bare(layer, 'update.js', 'haiccing/base-b'))
  eq('base-b: no modules and no base, nothing', r.json, { package: 'haiccing/base-b', moved: [], noteRemoved: false })
  write(builderWork, { 'README.md': '# base-package-builder\n\nA stand-in, moved on.\n' })
  git(builderWork, 'commit', '-q', '-am', 'moved on')
  git(builderWork, 'push', '-q', `${root}/origins/pear-full-square/base-package-builder`, 'main')
  const builderMain = head('pear-full-square/base-package-builder')
  r = ok('update.js base-a', bare(layer, 'update.js', 'haiccing/base-a'))
  eq('base-a: the builder moved on, replaced', [r.json?.moved?.map(m => m.module), read(`${layer}/workspace/haiccing/base-a/modules/pear-full-square/base-package-builder/README.md`), bases()['pear-full-square/base-package-builder']], [['pear-full-square/base-package-builder'], '# base-package-builder\n\nA stand-in, moved on.\n', builderMain])
  if (builderFirst === builderMain) fail('the builder did not move on')
  has('the builder\'s answer on stderr', r.err, 'Differs: 1 of 2 platform modules replaced')
  // a module whose test files differ: stopped by the builder, named,
  // nothing written
  write(`${layer}/workspace/haiccing/base-a/modules/pear-full-square/base-package-builder`, { 'test/x.test.js': '// a test of its own\n' })
  r = bare(layer, 'update.js', 'haiccing/base-a')
  if (r.status !== 1) fail(`update.js, other test files: exit ${r.status}, not 1 (${r.err})`)
  else has('update.js, other test files, stopped', r.err, 'Stopped: pear-full-square/base-package-builder, a file added or removed under its test/')
  rmSync(`${layer}/workspace/haiccing/base-a/modules/pear-full-square/base-package-builder/test`, { recursive: true, force: true })
  // base-c: its base package's base recorded with --bases; its base folders
  // brought up by the builder's package/base-update, the folder it owns and
  // its root's files kept, the base package's base recorded; again the same.
  ok('setup.js base-c', bare(layer, 'setup.js', 'haiccing/base-c'))
  r = ok('update.js base-c --bases', bare(layer, 'update.js', 'haiccing/base-c', '--bases'))
  const rootBase = head(ROOT)
  eq('base-c --bases: its base package\'s base', [r.json?.recorded, r.json?.kept, bases()[ROOT]], [[{ module: ROOT, commit: rootBase }], [], rootBase])
  write(rootWork, { 'docs/guide.md': '# Guide, moved on\n' })
  git(rootWork, 'commit', '-q', '-am', 'moved on')
  git(rootWork, 'push', '-q', `${root}/origins/${ROOT}`, 'main')
  r = ok('update.js base-c', bare(layer, 'update.js', 'haiccing/base-c'))
  const c = `${layer}/workspace/haiccing/base-c`
  eq('base-c: its base folders written', r.json, { package: 'haiccing/base-c', moved: [], base: { repo: ROOT, commit: head(ROOT), files: ['Added: docs/guide.md', 'Added: lib/x.js', 'Removed: lib/old.js'] }, noteRemoved: false })
  eq('base-c: the base\'s folders, its own kept, its base package\'s base kept', [read(`${c}/docs/guide.md`), existsSync(`${c}/lib/old.js`), read(`${c}/own/notes.md`), existsSync(`${c}/own/base.md`), read(`${c}/README.md`), bases()[ROOT], rootBase === head(ROOT)], ['# Guide, moved on\n', false, 'its own\n', false, '# base-c\n', rootBase, false])
  // again, its base package's base not recorded: its main recorded
  writeFileSync(`${layer}/workspace/bases.json`, JSON.stringify({ ...bases(), [ROOT]: undefined }, null, 2) + '\n')
  r = ok('update.js base-c again', bare(layer, 'update.js', 'haiccing/base-c'))
  eq('base-c again: the same, none recorded, its main recorded', [r.json?.base?.files, bases()[ROOT]], [[], head(ROOT)])
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'set up')

  // base-b made in the task: base-a's module copied in, its principal
  // added; update.js --bases: its principal at its main, the shared kept.
  const b = `${layer}/workspace/haiccing/base-b`
  mkdirSync(`${b}/modules/pear-full-square`, { recursive: true })
  sh(root, 'cp', ['-a', `${layer}/workspace/haiccing/base-a/modules/pear-full-square/base-package-builder`, `${b}/modules/pear-full-square/`])
  write(b, { 'package.json': pkgJson('base-b', ['pear-full-square/base-package-builder', 'pear-full-square/mod-b'], ['pear-full-square/mod-b']), 'README.md': '# base-b\n', 'modules/pear-full-square/mod-b/index.js': 'export default 1\n', 'modules/pear-full-square/mod-b/package.json': '{ "name": "mod-b", "type": "module" }\n', 'modules/pear-full-square/mod-b/LICENSE': LICENSE })
  r = ok('update.js base-b --bases', bare(layer, 'update.js', 'haiccing/base-b', '--bases'))
  eq('its principal recorded, the shared kept', [r.json?.recorded, r.json?.kept, bases()['pear-full-square/mod-b'], bases()['pear-full-square/base-package-builder']], [[{ module: 'pear-full-square/mod-b', commit: head('pear-full-square/mod-b') }], ['pear-full-square/base-package-builder'], head('pear-full-square/mod-b'), builderMain])
  r = ok('update.js base-b --bases again', bare(layer, 'update.js', 'haiccing/base-b', '--bases'))
  eq('again, nothing recorded', r.json?.recorded, [])
  eq('nothing compared or replaced', read(`${b}/modules/pear-full-square/mod-b/index.js`), 'export default 1\n')

  // The task's change: base-a's module, its principal's code; base-b's
  // copy equal; base-a's README; the info repository's README.
  const shared = 'modules/pear-full-square/base-package-builder'
  for (const p of ['haiccing/base-a', 'haiccing/base-b']) write(`${layer}/workspace/${p}/${shared}`, { 'index.js': 'export const changed = true\n' })
  write(`${layer}/workspace/haiccing/base-a`, { 'README.md': '# base-a\n\nChanged.\n' })
  write(`${layer}/workspace/also/haiccing/base-docs-z`, { 'README.md': '# base-docs-z\n\nChanged.\n' })
  write(`${layer}/workspace/also/${PKG_BUILDER}`, { 'test/run.js': '// run, changed\n' })
  write(`${layer}/workspace/also/${NEW}`, { 'README.md': '# base-docs-new\n', 'docs/page.md': '# A page\n' })

  // test.js: each package, a run each.
  for (const p of ['haiccing/base-a', 'haiccing/base-b']) {
    r = ok(`test.js ${p}`, bare(layer, 'test.js', p))
    eq(`test.js ${p}, its totals`, [r.json?.package, r.json?.ok, r.json?.units, r.json?.tests, r.json?.asserts], [p, true, 1, '1/1', '2/2'])
  }
  // base-a's pre-release without a report, its last one, passed, in place;
  // then one not passed: each exit 1, said.
  r = answering('no report', 'test.js', 'haiccing/base-a')
  eq('test.js, no report: exit 1, no line', [r.status, r.out], [1, ''])
  has('test.js, no report, the builder\'s answer said', r.err, 'haiccing/base-a: the pre-release broken off, no report written: Pre-released: 1 package, no report.')
  r = answering('not passed', 'test.js', 'haiccing/base-a')
  eq('test.js, not passed: exit 1, its line, why', [r.status, r.json?.ok, r.json?.tests, r.json?.failed, r.json?.why], [1, false, '0/1', ['stand-in'], 'not passed: Pre-released: 1 package, not passed.'])
  rmSync(`${layer}/workspace/haiccing/base-a/test-reports`, { recursive: true, force: true })
  // base-b's copy of the shared module different: refused, both named.
  write(`${b}/${shared}`, { 'index.js': 'export const changed = false\n' })
  r = bare(layer, 'test.js', 'haiccing/base-b')
  if (r.status !== 1) fail(`test.js, the copies unequal: exit ${r.status}, not 1 (${r.err})`)
  else has('test.js, the copies unequal, named', r.err, 'haiccing/base-b: module copies not equal across the task\'s packages: pear-full-square/base-package-builder (haiccing/base-a)')
  write(`${b}/${shared}`, { 'index.js': 'export const changed = true\n' })
  rmSync(`${layer}/workspace/haiccing/base-a/test-reports`, { recursive: true, force: true })
  rmSync(`${b}/test-reports`, { recursive: true, force: true })
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'Step closing-review: signed off')
  const signed = git(layer, 'rev-parse', 'HEAD')

  // base-a's dry run: the new repository's first commit made in its empty
  // clone, then the clone empty again; its origin with no commit.
  // Local's copy of the old repository still in place: stopped, named,
  // nothing touched; then moved aside.
  r = bare(layer, 'push.js', 'haiccing/base-a', signed, '--dry-run')
  if (r.status !== 1) fail(`push.js, the old repository's copy in place: exit ${r.status}, not 1 (${r.err})`)
  else has('the old copy, stopped, named', r.err, `${NEW} (${newCopy}): commits not on GitHub; not touched`)
  eq('the old copy untouched', [git(newCopy, 'rev-parse', 'HEAD'), git(newCopy, 'status', '--porcelain'), read(`${newCopy}/README.md`), git(root, 'ls-remote', `${root}/origins/${NEW}`)], [oldMain, '', '# base-docs-new, old\n', ''])
  sh(root, 'mv', [newCopy, `${newCopy}-old`])
  // base-b's dry run first: its modules apart (a push request's, after
  // release); the builder package's code too.
  const before = ['pear-full-square/base-package-builder', 'pear-full-square/mod-b', 'haiccing/base-b', PKG_BUILDER].map(head)
  r = ok('push.js base-b first --dry-run, a module not its principal', bare(layer, 'push.js', 'haiccing/base-b', signed, '--dry-run'))
  eq('base-b first: its modules apart, the additional repositories', ['modules' in (r.json ?? {}), r.json?.also?.map(a => [a.repo, a.already])], [false, [[NEW, false], ['haiccing/base-docs-z', false], [PKG_BUILDER, false]]])
  eq('base-b first: nothing pushed', ['pear-full-square/base-package-builder', 'pear-full-square/mod-b', 'haiccing/base-b', PKG_BUILDER].map(head), before)
  // The builder package's code, any of it: allowed.
  write(`${layer}/workspace/also/${PKG_BUILDER}`, { 'index.js': 'export default 2\n' })
  git(layer, 'commit', '-q', '-am', 'the builder package\'s other code')
  r = ok('push.js, the builder package\'s index.js, allowed', bare(layer, 'push.js', 'haiccing/base-a', git(layer, 'rev-parse', 'HEAD'), '--dry-run'))
  write(`${layer}/workspace/also/${PKG_BUILDER}`, { 'index.js': 'export default 1\n' })
  git(layer, 'commit', '-q', '-am', 'undone')
  r = ok('push.js base-a --dry-run', bare(layer, 'push.js', 'haiccing/base-a', signed, '--dry-run'))
  eq('base-a in the dry run', r.json?.also?.map(a => [a.repo, a.already]), [[NEW, false], ['haiccing/base-docs-z', false], [PKG_BUILDER, false]])
  has('the new one, said', r.err, `${NEW}: would push`)
  eq('the new one\'s copy empty again, its origin with no commit', [unborn(newCopy), readdirSync(newCopy), git(newCopy, 'status', '--porcelain'), git(root, 'ls-remote', `${root}/origins/${NEW}`)], [true, ['.git'], '', ''])
  // base-a pushed: its change, its modules apart, the additional
  // repositories, the new one's first, root commit, its tree the copy's.
  r = ok('push.js base-a', bare(layer, 'push.js', 'haiccing/base-a', signed))
  eq('base-a pushed', ['modules' in (r.json ?? {}), r.json?.also?.map(a => [a.repo, a.already]), Boolean(r.json?.pushed?.signoff)], [false, [[NEW, false], ['haiccing/base-docs-z', false], [PKG_BUILDER, false]], true])
  const newMain = head(NEW)
  eq('the new one: its first, root commit, its tree the copy\'s', [newMain, git(root, '--git-dir', `${root}/origins/${NEW}`, 'rev-list', '--parents', 'main'), git(root, '--git-dir', `${root}/origins/${NEW}`, 'rev-parse', 'main^{tree}'), git(root, '--git-dir', `${root}/origins/${NEW}`, 'log', '-1', '--format=%s', 'main')], [r.json?.also?.[0]?.commit, newMain, git(layer, 'rev-parse', `${signed}:workspace/also/${NEW}`), `x: info, from engineering-cpi task/x at ${signed}`])
  eq('the builder package: its code, its commit not info', [git(root, '--git-dir', `${root}/origins/${PKG_BUILDER}`, 'show', 'main:test/run.js'), git(root, '--git-dir', `${root}/origins/${PKG_BUILDER}`, 'log', '-1', '--format=%s', 'main')], ['// run, changed', `x: from engineering-cpi task/x at ${signed}`])
  eq('its modules apart: the shared module\'s main as it was, the package\'s copy pushed with it', [head('pear-full-square/base-package-builder'), git(root, '--git-dir', `${root}/origins/haiccing/base-a`, 'show', `main:${shared}/index.js`)], [builderMain, 'export const changed = true'])
  // integrate.js base-a: no sources.sh (a stand-in recording a call); its
  // main the commit push pushed, read from local's own copy. A workspace
  // change not pushed: stopped, named, nothing signed off; undone: the
  // compare passing, signoff.integration naming that commit pushed; again,
  // done already.
  writeFileSync(`${cpi}/scripts/sources.sh`, `echo called >> "${root}/sources-sh-called"\n`)
  const aMain = head('haiccing/base-a')
  const aSigned = JSON.parse(git(root, '--git-dir', `${root}/origins/haiccing/base-a`, 'show', 'main:package.json')).signoff.package.commit
  // A pre-release not passed, the workspace its main: stopped, said,
  // nothing signed off.
  r = answering('not passed', 'integrate.js', 'haiccing/base-a')
  eq('integrate.js, not passed: exit 1, no line', [r.status, r.out], [1, ''])
  has('integrate.js, not passed, said', r.err, 'haiccing/base-a: the pre-release not passed: Pre-released: 1 package, not passed.')
  eq('integrate.js, not passed: nothing signed off, its main as before', [head('haiccing/base-a'), JSON.parse(git(root, '--git-dir', `${root}/origins/haiccing/base-a`, 'show', 'main:package.json')).signoff.integration], [aMain, null])
  rmSync(`${layer}/workspace/haiccing/base-a/test-reports`, { recursive: true, force: true })
  write(`${layer}/workspace/haiccing/base-a`, { 'README.md': '# base-a, not pushed\n' })
  r = bare(layer, 'integrate.js', 'haiccing/base-a')
  if (r.status !== 1) fail(`integrate.js, a change not pushed: exit ${r.status}, not 1 (${r.err})`)
  else has('integrate.js, a change not pushed, named', r.err, 'haiccing/base-a: the workspace differs from its main: README.md')
  eq('integrate.js, a change not pushed: nothing signed off', head('haiccing/base-a'), aMain)
  write(`${layer}/workspace/haiccing/base-a`, { 'README.md': '# base-a\n\nChanged.\n' })
  // the carried modules' clones in sources/code/: the builder's at its
  // recorded base (the task's change to it sent by push request after
  // release: not moved on), mod-a's main moved from its base (moved on)
  const codeOrg = `${cpi}/sources/code/pear-full-square`
  rmSync(`${codeOrg}/base-package-builder`)
  git(root, 'clone', '-q', `${root}/origins/pear-full-square/base-package-builder`, `${codeOrg}/base-package-builder`)
  write(modAWork, { 'index.js': 'export default 2\n' })
  git(modAWork, 'commit', '-q', '-am', 'moved on')
  git(modAWork, 'push', '-q', `${root}/origins/pear-full-square/mod-a`, 'main')
  git(root, 'clone', '-q', `${root}/origins/pear-full-square/mod-a`, `${codeOrg}/mod-a`)
  r = ok('integrate.js base-a', bare(layer, 'integrate.js', 'haiccing/base-a'))
  rmSync(`${codeOrg}/base-package-builder`, { recursive: true, force: true })
  rmSync(`${codeOrg}/mod-a`, { recursive: true, force: true })
  symlinkSync(BUILDER_COPY, `${codeOrg}/base-package-builder`)
  eq('integrate.js base-a: its main the pushed commit, signed off', [r.json?.commit, r.json?.ok, JSON.parse(git(root, '--git-dir', `${root}/origins/haiccing/base-a`, 'show', 'main:package.json')).signoff.integration?.commit], [aSigned, true, aSigned])
  eq('integrate.js base-a: moved on against the recorded bases, the task\'s changed module not', r.json?.movedOn, [{ module: 'pear-full-square/mod-a', main: head('pear-full-square/mod-a') }])
  eq('integrate.js again: done already', ok('integrate.js base-a again', bare(layer, 'integrate.js', 'haiccing/base-a')).json?.already, true)
  eq('integrate.js: no sources.sh', existsSync(`${root}/sources-sh-called`), false)
  rmSync(`${layer}/workspace/haiccing/base-a/test-reports`, { recursive: true, force: true })
  // base-b's dry run: its modules apart, the package; the additional
  // repositories there already.
  const mains = ['pear-full-square/mod-b', 'haiccing/base-b'].map(head)
  r = ok('push.js base-b --dry-run', bare(layer, 'push.js', 'haiccing/base-b', signed, '--dry-run'))
  eq('base-b in the dry run', ['modules' in (r.json ?? {}), r.json?.also, Boolean(r.json?.pushed?.signoff)], [false, [{ repo: NEW, already: true }, { repo: 'haiccing/base-docs-z', already: true }, { repo: PKG_BUILDER, already: true }], true])
  eq('nothing pushed, each copy back, no module\'s copy taken', [['pear-full-square/mod-b', 'haiccing/base-b', NEW].map(head), ['haiccing/base-b', NEW].map(p => git(`${root}/tree/${p}`, 'status', '--porcelain')), existsSync(`${root}/tree/pear-full-square`)], [[...mains, newMain], ['', ''], false])

  // lib/repos.js on a repository with no commit: a child script takes its
  // empty clone (copyOf), commits in it, then exits.
  const EMPTY = 'haiccing/base-docs-empty'
  const emptyCopy = `${root}/tree/${EMPTY}`
  writeFileSync(`${cpi}/scripts/child.js`, "import process from 'bare-process'\nimport { writeFileSync } from 'bare-fs'\nimport { spawnSync } from 'bare-subprocess'\nimport { copyOf } from './lib/repos.js'\nconst at = copyOf(process.argv[2])\nwriteFileSync(`${at}/a.md`, '# a\\n')\nspawnSync('git', ['-C', at, 'add', '-A'])\nspawnSync('git', ['-C', at, 'commit', '-q', '-m', 'a'])\nprocess.exit(Number(process.argv[3]))\n")
  r = bare(root, 'child.js', EMPTY, '1')
  eq('a run stopping: its exit', r.status, 1)
  eq('a run stopping: the copy empty again', [unborn(emptyCopy), readdirSync(emptyCopy), git(emptyCopy, 'status', '--porcelain')], [true, ['.git'], ''])
  r = ok('a run ending: a commit left', bare(root, 'child.js', EMPTY, '0'))
  eq('its commit left', unborn(emptyCopy), false)
  r = bare(root, 'child.js', EMPTY, '0')
  if (r.status !== 1) fail(`copyOf, a commit not on GitHub: exit ${r.status}, not 1 (${r.err})`)
  else has('copyOf, a commit not on GitHub, said', r.err, `${EMPTY} (${emptyCopy}): commits not on GitHub; not touched`)
  eq('never reset', [unborn(emptyCopy), git(emptyCopy, 'status', '--porcelain'), git(root, 'ls-remote', `${root}/origins/${EMPTY}`)], [false, '', ''])
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `packages: ${failures.length} failed` : 'packages: ok')
if (failures.length) Bare.exit(1)
