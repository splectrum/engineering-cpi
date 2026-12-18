// The workspace's actions, cpi/task/setup, /update, /update-base and /test,
// through each with a stand-in exec, on a stand-in CPI (base-engineering-
// cpi's test/stand-in.js: a git checkout, its origin a bare repository in a
// scratch folder, its organisations of their own, mod-org the modules';
// its third-party list empty; its sources/: a clone of an additional
// repository in code/, a root of the builder, its node_modules/ empty, a
// release of the packages' organisation) and its layer, task/x, a worktree
// of it, the current folder for each action, put back after. Every
// repository a scratch one: GitHub's URLs read as a folder of bare
// repositories (git's url.<base>.insteadOf, in the process's environment,
// set when its tests start, put back after);
// the builder a stand-in, its package-test.js writing a report, passing
// unless the package holds a FAIL file. The handlers' own folders in a
// scratch TMPDIR, none left. setup: its usage, not a layer; both packages,
// a run each, their bases, the ignore line once; a module a package
// carries refused --also; an empty repository without --new thrown,
// nothing set up; --also; --also --new from a repository with commits and
// from an empty one, the empty tree their base; again nothing; a package
// again, nothing done. update: its usage, not a package of the task set
// up; a LICENSE-only package, no modules, nothing; the builder moved on, replaced, its
// base its main, movedOn removed; moved on with other test files, thrown, nothing replaced;
// --bases, its principal recorded, the shared module's base kept, again
// nothing. test: its usage, not a package of the task; a shared module's
// copies unequal, refused, named; each package, its totals; a unit failing
// thrown, its totals said; no info check. update-base: its usage; neither
// a package nor an additional one, no base, thrown; at its base, nothing;
// main moved on, the copy brought up, its base its main, no info check; a
// conflict thrown, nothing written. Each --dry-run: setup's repository
// checked, update's modules compared in a scratch clone, the moved-on said,
// update-base's diff checked, test's pre-release named; nothing written or
// run. Removed after.
import test, { hook } from 'brittle'
import process from 'bare-process'
import { readFileSync, readdirSync, rmSync, mkdirSync, existsSync, writeFileSync } from 'bare-fs'
import { join } from 'bare-path'
import { setup, update, updateBase, test as pretest } from '../../index.js'
import { put, page, scratch, git, repository, cpiCheckout, standInExec, COPY } from 'base-engineering-cpi/test/stand-in.js'

const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'
const BARE_FS = new URL('../../../../node_modules/bare-fs/index.js', import.meta.url).pathname
const root = scratch('cpi-workspace-test-')
const origins = join(root, 'origins')
const tmp = join(root, 'tmp')
mkdirSync(tmp)

// GitHub's URLs a folder of bare repositories; the handlers' folders in
// tmp: set when this file's tests start, put back after (the test files of
// a run loaded in one process, each its own environment while its tests
// run).
const ENV = { GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: `url.file://${origins}/.insteadOf`, GIT_CONFIG_VALUE_0: 'https://github.com/', TMPDIR: tmp }
let was = {}
hook('its environment set', () => {
  was = Object.fromEntries(Object.keys(ENV).map(k => [k, process.env[k]]))
  Object.assign(process.env, ENV)
})

const read = f => readFileSync(f, 'utf8')
const json = f => JSON.parse(read(f))
const head = repo => git(root, 'ls-remote', join(origins, `${repo}.git`), 'main').split(/\s/)[0]

// The stand-in builder: its report passing unless the package holds FAIL.
const BUILDER = {
  'package.json': JSON.stringify({ name: 'base-package-builder', type: 'module' }, null, 2) + '\n',
  'README.md': '# base-package-builder\n\nA stand-in.\n',
  'package-test.js': `import { writeFileSync, mkdirSync, existsSync } from '${BARE_FS}'\nconst pkg = Bare.argv[2]\nconst ok = !existsSync(\`\${pkg}/FAIL\`)\nmkdirSync(\`\${pkg}/test-reports\`, { recursive: true })\nwriteFileSync(\`\${pkg}/test-reports/full.json\`, JSON.stringify({ ok, units: [{ unit: 'stand-in', ok, tests: { passed: ok ? 1 : 0, total: 1 }, asserts: { passed: 2, total: 2 } }] }))\nconsole.log(JSON.stringify({ package: pkg, report: 'full', ok, content: 'stand-in' }))\n`,
  LICENSE: 'MIT\n'
}
const SHARED = 'mod-org/base-package-builder'
const pkgJson = (name, modules, principal, more = {}) => JSON.stringify({ name, description: name, modules, principal, status: 'active', pending: [], ...more, signoff: { package: null, integration: null, regression: null } }, null, 2) + '\n'
const within = (prefix, files) => Object.fromEntries(Object.entries(files).map(([p, t]) => [`${prefix}/${p}`, t]))

// The origins.
const builderWork = join(root, 'work', SHARED)
repository(builderWork, origins, SHARED, BUILDER)
repository(join(root, 'work', 'mod-org/mod-b'), origins, 'mod-org/mod-b', { LICENSE: 'MIT\n' })
repository(join(root, 'work', 'pkg-org/base-a'), origins, 'pkg-org/base-a', { LICENSE: 'MIT\n', 'README.md': '# base-a\n', 'package.json': pkgJson('base-a', [SHARED], [SHARED], { movedOn: [SHARED] }), ...within(`modules/${SHARED}`, BUILDER) })
repository(join(root, 'work', 'pkg-org/base-b'), origins, 'pkg-org/base-b', { LICENSE: 'MIT\n' })
const DOCS = 'pkg-org/base-docs-z'
const DOCS_BASE = { LICENSE: 'MIT\n', 'README.md': '# base-docs-z\n\nOne.\n\na\n\nb\n\nc\n\nTwo.\n', 'index.js': 'export default 1\n' }
const docsWork = join(root, 'work', DOCS)
repository(docsWork, origins, DOCS, DOCS_BASE)
const NEW = 'pkg-org/base-docs-new'
repository(join(root, 'work', NEW), origins, NEW, { LICENSE: 'MIT\n', 'README.md': '# base-docs-new, old\n' })
const EMPTY = 'pkg-org/base-docs-empty'
mkdirSync(join(origins, 'pkg-org'), { recursive: true })
git(root, 'init', '-q', '--bare', '-b', 'main', join(origins, `${EMPTY}.git`))

// CPI: its list empty; sources/: the additional repository's clone, the
// root (the builder, node_modules/ empty), the packages' release.
const cpi = cpiCheckout(join(root, 'cpi'), origins, { files: { 'scripts/third-party.json': '{ "dependencies": {} }\n' } })
const sources = join(cpi, 'sources')
git(root, 'clone', '-q', join(origins, `${DOCS}.git`), join(sources, 'code', DOCS))
for (const [f, v] of Object.entries({
  'code/package.json': JSON.stringify({ name: 'cpi-sources-code', private: true, workspaces: [SHARED], dependencies: {} }, null, 2) + '\n',
  ...within(`code/${SHARED}`, BUILDER),
  'code/node_modules/.keep': '',
  'release/pkg-org/manifest.json': JSON.stringify({ depends: {}, packages: { 'pkg-org/base-boot-boot': { file: 'pkg-org/base-boot-boot.bundle', addons: [] } } }),
  'release/pkg-org/base-boot-boot.bundle': 'boot'
})) put(sources, f, v)

// The layer, task/x, a worktree of CPI's checkout.
const layer = join(root, 'layer')
git(cpi, 'worktree', 'add', '-q', '-b', 'task/x', layer)
put(layer, 'steps.md', page(COPY))
put(layer, 'steps.jsonl', '')
put(layer, '.gitignore', 'workspace/build/\n')
git(layer, 'add', '-A')
git(layer, 'commit', '-q', '-m', 'open')

const here = process.cwd()
const form = (action, args = [], flags = {}) => ({ protocol: 'cpi/task', action, uri: ['.'], args, flags })
const inLayer = async fn => { process.chdir(layer); try { return await fn() } finally { process.chdir(here) } }
const running = (fn, action, args, flags) => inLayer(async () => { const exec = standInExec(); const a = await fn(exec, form(action, args, flags)); return { a, exec, v: a.attachments[0].value } })
const refused = (t, fn, action, args, flags, part, why) => t.exception(inLayer(() => fn(standInExec(), form(action, args, flags))), part, why)
const bases = () => json(join(layer, 'workspace/bases.json'))
const ws = p => join(layer, 'workspace', p)

test('cpi/task/setup: its usage; not a layer\'s root thrown', async (t) => {
  await refused(t, setup, 'setup', [], {}, /cpi\/task\/setup <org>\/<name> \[--also \[--new\]\]: no name given/)
  await refused(t, setup, 'setup', ['a', 'b'], {}, /2 arguments, one name/)
  await refused(t, setup, 'setup', ['Bad'], {}, /Bad, not <org>\/<name>/)
  await refused(t, setup, 'setup', ['pkg-org/base-a'], { force: true }, /--force: not a flag of cpi\/task\/setup/)
  await refused(t, setup, 'setup', ['pkg-org/base-a'], { also: 'x' }, /--also: not a flag/, 'a flag with a value')
  await refused(t, setup, 'setup', [NEW], { new: true }, /--new without --also/)
  process.chdir(cpi)
  try { await t.exception(setup(standInExec(), form('setup', ['pkg-org/base-a'])), /not a task layer's root/) } finally { process.chdir(here) }
  t.is(existsSync(join(layer, 'workspace')), false, 'nothing set up')
})

test('cpi/task/setup: both packages, a run each, their bases recorded, the ignore line once', async (t) => {
  let r = await running(setup, 'setup', ['pkg-org/base-a'])
  t.alike(r.v, { name: 'pkg-org/base-a', also: false, commit: head('pkg-org/base-a') })
  t.is(r.a.message, `Set up: pkg-org/base-a into workspace/pkg-org/base-a, its base ${head('pkg-org/base-a').slice(0, 7)}; nothing committed.`)
  t.alike(r.exec.entries.map(e => [e.level, e.event]), [['verbose', 'clone'], ['verbose', 'copy'], ['info', 'setUp']])
  r = await running(setup, 'setup', ['pkg-org/base-b'])
  t.alike([readdirSync(ws('pkg-org/base-a')).sort(), readdirSync(ws('pkg-org/base-b'))], [['LICENSE', 'README.md', 'modules', 'package.json'], ['LICENSE']], 'as is, without .git')
  t.alike([bases()['pkg-org/base-a'], bases()['pkg-org/base-b']], [head('pkg-org/base-a'), head('pkg-org/base-b')])
  t.is(read(join(layer, '.gitignore')).split('\n').filter(l => l === 'workspace/*/*/modules/node_modules/').length, 1, 'the ignore line once')
  t.alike(readdirSync(tmp), [], 'its folder removed')
})

test('cpi/task/setup: --also; a module a package carries refused; an empty repository without --new thrown; --also --new, the empty tree its base; again nothing', async (t) => {
  await refused(t, setup, 'setup', [SHARED], { also: true }, /mod-org\/base-package-builder, a package of the task or a module one carries/)
  await refused(t, setup, 'setup', [EMPTY], { also: true }, /pkg-org\/base-docs-empty: no commit, a new repository \(cpi\/task\/setup pkg-org\/base-docs-empty --also --new\); nothing set up/)
  t.alike([existsSync(ws(`also/${EMPTY}`)), bases()[EMPTY]], [false, undefined], 'nothing set up')
  let r = await running(setup, 'setup', [DOCS], { also: true })
  t.alike([r.v.commit, bases()[DOCS], readdirSync(ws(`also/${DOCS}`)).sort()], [head(DOCS), head(DOCS), ['LICENSE', 'README.md', 'index.js']])
  r = await running(setup, 'setup', [NEW], { also: true, new: true })
  t.alike([r.v.commit, bases()[NEW], readdirSync(ws(`also/${NEW}`)).sort(), read(ws(`also/${NEW}/README.md`))], [EMPTY_TREE, EMPTY_TREE, ['LICENSE', 'README.md'], '# base-docs-new, old\n'], 'its copy the old content, its base the empty tree')
  t.ok(r.a.message.includes('its base git\'s empty tree (a new repository)'), r.a.message)
  r = await running(setup, 'setup', [NEW], { also: true, new: true })
  t.alike([r.v, r.a.message], [{ name: NEW, also: true, commit: EMPTY_TREE }, `${NEW}: there already, its base ${EMPTY_TREE.slice(0, 7)}; nothing done.`], 'again, nothing done')
  r = await running(setup, 'setup', [EMPTY], { also: true, new: true })
  t.alike([r.v.commit, readdirSync(ws(`also/${EMPTY}`)), bases()[EMPTY]], [EMPTY_TREE, [], EMPTY_TREE], 'an empty one: its copy empty')
  t.alike(readdirSync(tmp), [], 'its folders removed')
})

test('cpi/task/setup: a package again, there with its base: nothing done, its modules/node_modules/ as it was', async (t) => {
  put(ws('pkg-org/base-a'), 'modules/node_modules/x/index.js', 'kept\n')
  const base = bases()['pkg-org/base-a']
  const r = await running(setup, 'setup', ['pkg-org/base-a'])
  t.alike([r.v, r.a.message], [{ name: 'pkg-org/base-a', also: false, commit: base }, `pkg-org/base-a: there already, its base ${base.slice(0, 7)}; nothing done.`])
  t.alike(r.exec.entries.map(e => [e.level, e.event]), [['info', 'there']], 'nothing cloned')
  t.alike([read(ws('pkg-org/base-a/modules/node_modules/x/index.js')), read(ws('pkg-org/base-a/README.md')), bases()['pkg-org/base-a']], ['kept\n', '# base-a\n', base], 'nothing deleted, nothing copied')
  rmSync(ws('pkg-org/base-a/modules/node_modules'), { recursive: true })
  t.alike(readdirSync(tmp), [], 'no folder made')
})

test('cpi/task/update: its usage; not a package of the task set up, absent, mistyped or additional, --bases too; a LICENSE-only package without modules, nothing; the builder moved on, replaced, its base its main, movedOn removed', async (t) => {
  await refused(t, update, 'update', [], {}, /cpi\/task\/update <org>\/<package> \[--bases\]: no package given/)
  await refused(t, update, 'update', ['pkg-org/base-a'], { force: true }, /--force: not a flag of cpi\/task\/update/)
  await refused(t, update, 'update', ['pkg-org/base-x'], {}, /cpi\/task\/update <org>\/<package> \[--bases\]: pkg-org\/base-x, not a package of the task set up \(workspace\/pkg-org\/base-x, its base in workspace\/bases\.json\)/, 'absent')
  await refused(t, update, 'update', ['pkg-org/base-aa'], { bases: true }, /pkg-org\/base-aa, not a package of the task/, 'mistyped, --bases')
  await refused(t, update, 'update', [DOCS], {}, /pkg-org\/base-docs-z, not a package of the task/, 'an additional repository')
  let r = await running(update, 'update', ['pkg-org/base-b'])
  t.alike([r.v, r.a.message], [{ package: 'pkg-org/base-b', modules: 0, moved: [] }, 'pkg-org/base-b: no modules, nothing to update.'], 'a new package\'s repository, its LICENSE alone')
  put(builderWork, 'README.md', '# base-package-builder\n\nA stand-in, moved on.\n')
  git(builderWork, 'commit', '-q', '-am', 'moved on')
  git(builderWork, 'push', '-q', 'origin', 'main')
  r = await running(update, 'update', ['pkg-org/base-a'])
  t.alike(r.v, { package: 'pkg-org/base-a', moved: [{ module: SHARED, commit: head(SHARED) }], noteRemoved: true })
  t.is(read(ws(`pkg-org/base-a/modules/${SHARED}/README.md`)), '# base-package-builder\n\nA stand-in, moved on.\n', 'replaced')
  t.is(existsSync(ws(`pkg-org/base-a/modules/${SHARED}/.git`)), false, 'without its .git')
  t.is(bases()[SHARED], head(SHARED), 'its base its main')
  t.is('movedOn' in json(ws('pkg-org/base-a/package.json')), false, 'movedOn removed')
  r = await running(update, 'update', ['pkg-org/base-a'])
  t.alike([r.v.moved, r.v.noteRemoved], [[], false], 'again, nothing moved on')
  t.alike(readdirSync(tmp), [], 'its folder removed')
})

test('cpi/task/update: moved on with other test files thrown, nothing replaced', async (t) => {
  const before = [bases()[SHARED], read(ws(`pkg-org/base-a/modules/${SHARED}/README.md`))]
  put(builderWork, 'test/x.test.js', '// a new test\n')
  put(builderWork, 'README.md', '# base-package-builder\n\nAgain.\n')
  git(builderWork, 'add', '-A')
  git(builderWork, 'commit', '-q', '-m', 'a test')
  git(builderWork, 'push', '-q', 'origin', 'main')
  await refused(t, update, 'update', ['pkg-org/base-a'], {}, new RegExp(`pkg-org/base-a: mod-org/base-package-builder \\(${head(SHARED).slice(0, 7)}\\): moved on with other test files, a new task first; nothing replaced`))
  t.alike([bases()[SHARED], read(ws(`pkg-org/base-a/modules/${SHARED}/README.md`))], before, 'nothing replaced, its base kept')
  t.alike(readdirSync(tmp), [], 'its folder removed')
})

test('cpi/task/update: --bases on a package made in the task, its principal recorded, the shared module\'s base kept; again nothing', async (t) => {
  const b = ws('pkg-org/base-b')
  for (const [f, v] of Object.entries({
    'package.json': pkgJson('base-b', [SHARED, 'mod-org/mod-b'], ['mod-org/mod-b']),
    'README.md': '# base-b\n',
    'modules/mod-org/mod-b/index.js': 'export default 1\n',
    'modules/mod-org/mod-b/LICENSE': 'MIT\n',
    ...within(`modules/${SHARED}`, Object.fromEntries(readdirSync(ws(`pkg-org/base-a/modules/${SHARED}`)).map(f => [f, read(ws(`pkg-org/base-a/modules/${SHARED}/${f}`))])))
  })) put(b, f, v)
  const shared = bases()[SHARED]
  let r = await running(update, 'update', ['pkg-org/base-b'], { bases: true })
  t.alike([r.v.recorded, r.v.kept, bases()['mod-org/mod-b'], bases()[SHARED]], [[{ module: 'mod-org/mod-b', commit: head('mod-org/mod-b') }], [SHARED], head('mod-org/mod-b'), shared])
  r = await running(update, 'update', ['pkg-org/base-b'], { bases: true })
  t.alike(r.v.recorded, [], 'again, nothing recorded')
  t.is(read(join(b, 'modules/mod-org/mod-b/index.js')), 'export default 1\n', 'nothing compared or replaced')
})

test('cpi/task/test: its usage; not a package of the task; a shared module\'s copies unequal refused, named', async (t) => {
  await refused(t, pretest, 'test', [], {}, /cpi\/task\/test <org>\/<package>: no package given/)
  await refused(t, pretest, 'test', ['pkg-org/base-a'], { force: true }, /--force: not a flag of cpi\/task\/test/)
  await refused(t, pretest, 'test', ['pkg-org/base-x'], {}, /pkg-org\/base-x, not a package of the task \(pkg-org\/base-a, pkg-org\/base-b\)/)
  put(ws('pkg-org/base-b'), `modules/${SHARED}/index.js`, 'export const changed = false\n')
  await refused(t, pretest, 'test', ['pkg-org/base-b'], {}, /pkg-org\/base-b: module copies not equal across the task's packages: mod-org\/base-package-builder \(pkg-org\/base-a\)/)
  t.is(existsSync(ws('build')), false, 'nothing pre-released')
  rmSync(ws(`pkg-org/base-b/modules/${SHARED}/index.js`))
})

test('cpi/task/test: each package, its totals; no info check; a unit failing thrown, its totals said', async (t) => {
  put(ws(`also/${DOCS}`), 'index.js', 'export default 2\n')
  for (const p of ['pkg-org/base-a', 'pkg-org/base-b']) {
    const r = await running(pretest, 'test', [p])
    t.alike(r.v, { package: p, ok: true, content: 'stand-in', units: 1, tests: '1/1', asserts: '2/2', failed: [] }, `${p}: its totals`)
    t.is(r.a.message, `Tested: ${p}, its pre-release passed, 1 unit, tests 1/1, asserts 2/2; content stand-in.`)
    t.alike(r.exec.entries.map(e => [e.level, e.event]), [['verbose', 'copies'], ['verbose', 'seed'], ['verbose', 'root'], ['verbose', 'prerelease'], ['info', 'tested']])
  }
  t.ok(existsSync(ws('build/pkg-org/base-boot-boot.bundle')), 'its build seeded')
  t.ok(existsSync(ws(`${SHARED}/package-test.js`)), 'the workspace its root')
  put(ws('pkg-org/base-a'), 'FAIL', '')
  await refused(t, pretest, 'test', ['pkg-org/base-a'], {}, /pkg-org\/base-a: its pre-release failed: stand-in failing; 1 unit, tests 0\/1, asserts 2\/2/)
  rmSync(ws('pkg-org/base-a/FAIL'))
})

test('cpi/task/update-base: its usage; neither a package nor an additional one, no base, thrown', async (t) => {
  await refused(t, updateBase, 'update-base', [], {}, /cpi\/task\/update-base <org>\/<name>: no name given/)
  await refused(t, updateBase, 'update-base', [DOCS], { dry: true }, /--dry: not a flag of cpi\/task\/update-base/)
  await refused(t, updateBase, 'update-base', ['pkg-org/base-docs-w'], {}, /pkg-org\/base-docs-w: neither a package nor an additional repository in workspace\/ \(a module: cpi\/task\/update\)/)
  put(ws('also/pkg-org/base-docs-w'), 'README.md', '# w\n')
  await refused(t, updateBase, 'update-base', ['pkg-org/base-docs-w'], {}, /pkg-org\/base-docs-w: no base in workspace\/bases\.json/)
  rmSync(ws('also/pkg-org/base-docs-w'), { recursive: true })
})

test('cpi/task/update-base: at its base, nothing; main moved on, the copy brought up, its base its main, no info check; a conflict thrown, nothing written', async (t) => {
  let r = await running(updateBase, 'update-base', [DOCS])
  t.alike([r.v, r.a.message], [{ repo: DOCS, base: head(DOCS), moved: false }, `${DOCS}: its main at its base, ${head(DOCS).slice(0, 7)}; nothing done.`])
  const base = head(DOCS)
  put(ws(`also/${DOCS}`), 'README.md', '# base-docs-z\n\nOne, said again.\n\na\n\nb\n\nc\n\nTwo.\n')
  put(docsWork, 'README.md', '# base-docs-z\n\nOne.\n\na\n\nb\n\nc\n\nTwo, moved on.\n')
  put(docsWork, 'docs/other.md', '# Other\n')
  git(docsWork, 'add', '-A')
  git(docsWork, 'commit', '-q', '-m', 'moved on')
  git(docsWork, 'push', '-q', 'origin', 'main')
  const moved = head(DOCS)
  r = await running(updateBase, 'update-base', [DOCS])
  t.alike(r.v, { repo: DOCS, from: base, to: moved, moved: true, files: 2 })
  t.alike([read(ws(`also/${DOCS}/README.md`)), read(ws(`also/${DOCS}/docs/other.md`)), bases()[DOCS]], ['# base-docs-z\n\nOne, said again.\n\na\n\nb\n\nc\n\nTwo, moved on.\n', '# Other\n', moved], 'brought up, its base its main')
  t.is(read(ws(`also/${DOCS}/index.js`)), 'export default 2\n', 'its code change kept, no info check')
  put(docsWork, 'README.md', '# base-docs-z\n\nOne, said otherwise.\n\na\n\nb\n\nc\n\nTwo, moved on.\n')
  git(docsWork, 'commit', '-q', '-am', 'a conflict')
  git(docsWork, 'push', '-q', 'origin', 'main')
  const before = [read(ws(`also/${DOCS}/README.md`)), read(ws('bases.json'))]
  await refused(t, updateBase, 'update-base', [DOCS], {}, /pkg-org\/base-docs-z: main's change since its base conflicts with the copy; nothing written/)
  t.alike([read(ws(`also/${DOCS}/README.md`)), read(ws('bases.json'))], before, 'nothing written')
  t.alike(readdirSync(tmp), [], 'its folders removed')
})

test('cpi/task/setup --dry-run: the repository checked, nothing copied and no base recorded', async (t) => {
  const C = 'pkg-org/base-c'
  repository(join(root, 'work', C), origins, C, { LICENSE: 'MIT\n' })
  const before = [read(join(layer, '.gitignore')), read(ws('bases.json'))]
  let r = await running(setup, 'setup', [C], { 'dry-run': true })
  t.alike([r.v, r.a.message], [{ name: C, also: false, commit: head(C) }, `Dry run: ${C} would be copied into workspace/${C}, its base ${head(C).slice(0, 7)} recorded; nothing copied or recorded.`])
  const EMPTY_TOO = 'pkg-org/base-docs-blank'
  git(root, 'init', '-q', '--bare', '-b', 'main', join(origins, `${EMPTY_TOO}.git`))
  await refused(t, setup, 'setup', [EMPTY_TOO], { also: true, 'dry-run': true }, /pkg-org\/base-docs-blank: no commit, a new repository \(cpi\/task\/setup pkg-org\/base-docs-blank --also --new\); nothing set up/, 'an empty repository without --new, the run\'s check')
  r = await running(setup, 'setup', [EMPTY_TOO], { also: true, new: true, 'dry-run': true })
  t.is(r.v.commit, EMPTY_TREE, '--new, the empty tree')
  await refused(t, setup, 'setup', ['pkg-org/base-none'], { 'dry-run': true }, /pkg-org\/base-none/, 'a repository not there')
  t.alike([existsSync(ws(C)), existsSync(ws(`also/${EMPTY_TOO}`)), read(join(layer, '.gitignore')), read(ws('bases.json'))], [false, false, ...before], 'nothing copied, no base recorded, the ignore line as it was')
  t.alike(readdirSync(tmp), [], 'no folder left')
})

test('cpi/task/update --dry-run: the modules compared in a scratch clone, the moved-on ones said, nothing brought in', async (t) => {
  const copy = ws(`pkg-org/base-a/modules/${SHARED}`)
  put(copy, 'test/x.test.js', '// a new test\n')
  const before = [read(join(copy, 'README.md')), read(ws('bases.json')), read(ws('pkg-org/base-a/package.json'))]
  const r = await running(update, 'update', ['pkg-org/base-a'], { 'dry-run': true })
  t.alike(r.v, { package: 'pkg-org/base-a', moved: [{ module: SHARED, commit: head(SHARED) }], noteRemoved: false }, 'compared, moved on')
  t.is(r.a.message, `Dry run: pkg-org/base-a: moved on, would be replaced: ${SHARED} ${head(SHARED).slice(0, 7)}; nothing brought in, no base recorded, nothing committed.`)
  t.alike(r.exec.entries.map(e => [e.level, e.event]), [['verbose', 'compare'], ['info', 'dryRun']])
  t.alike([read(join(copy, 'README.md')), read(ws('bases.json')), read(ws('pkg-org/base-a/package.json'))], before, 'nothing brought in, no base recorded')
  t.alike(readdirSync(tmp), [], 'its scratch clone removed')
  rmSync(join(copy, 'test'), { recursive: true })
})

test('cpi/task/update-base --dry-run: the diff checked against main, nothing applied', async (t) => {
  const base = bases()[DOCS]
  put(ws(`also/${DOCS}`), 'README.md', '# base-docs-z\n\nOne.\n\na\n\nb\n\nc\n\nTwo, moved on.\n')
  const before = [read(ws(`also/${DOCS}/README.md`)), read(ws('bases.json'))]
  const r = await running(updateBase, 'update-base', [DOCS], { 'dry-run': true })
  t.alike(r.v, { repo: DOCS, from: base, to: head(DOCS), moved: true, files: 1 })
  t.is(r.a.message, `Dry run: workspace/also/${DOCS} would be brought up from ${base.slice(0, 7)} to its main, ${head(DOCS).slice(0, 7)}, 1 file, its base recorded; nothing written.`)
  t.alike([read(ws(`also/${DOCS}/README.md`)), read(ws('bases.json'))], before, 'nothing applied, its base kept')
  t.alike(readdirSync(tmp), [], 'its folder removed')
})

test('cpi/task/test --dry-run: the pre-release named, nothing built or run', async (t) => {
  rmSync(ws('build'), { recursive: true, force: true })
  rmSync(ws('pkg-org/base-a/test-reports'), { recursive: true, force: true })
  const r = await running(pretest, 'test', ['pkg-org/base-a'], { 'dry-run': true })
  t.alike(r.v, { package: 'pkg-org/base-a', ok: null, content: null, units: null, tests: null, asserts: null, failed: [] })
  t.is(r.a.message, 'Dry run: pkg-org/base-a would be pre-released over the workspace and its full set run; nothing seeded, built or run.')
  t.alike(r.exec.entries.map(e => [e.level, e.event]), [['verbose', 'copies'], ['info', 'dryRun']])
  t.alike([existsSync(ws('build')), existsSync(ws('pkg-org/base-a/test-reports'))], [false, false], 'nothing seeded, built or run')
})

hook('removed after', () => {
  for (const [k, v] of Object.entries(was)) {
    if (v === undefined) delete process.env[k]
    else process.env[k] = v
  }
  rmSync(root, { recursive: true, force: true })
})
