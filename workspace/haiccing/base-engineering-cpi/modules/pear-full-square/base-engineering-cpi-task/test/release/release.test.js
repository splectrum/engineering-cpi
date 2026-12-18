// The release's actions, local's, cpi/task/push, /integrate and /publish,
// through each with a stand-in exec, on local's ground made of scratch
// folders: a tree, <tree>/<org>/<name>, a stand-in CPI in it at
// <tree>/<its repository> (base-engineering-cpi's test/stand-in.js: its
// origin a bare repository, its organisations of their own, mod-org the
// modules'; its third-party list one GitHub entry, tp-org/fork-t; its
// sources/: a root of the builder, its node_modules/ empty, clones of the
// packages of the packages' organisation, each with its list, one with a
// deployed set, and of two modules; a release of the organisation), its
// layer, task/x, a worktree of it, the current folder for each action, put
// back after; each repository's copy in the tree, a clone of its origin, a
// bare repository in a scratch folder. The builder a stand-in, its
// package-test.js writing a report; the deployed set a stand-in, failing
// while a marker file is there; gh a stand-in first on PATH, its calls
// recorded, a release a marker file, the assets it is given kept. The
// handlers' own folders in a scratch TMPDIR, none left. push: its usage,
// not a package, not a commit, not in the layer's history, no base, not a
// layer; a dry run (--dry-run among the flags), nothing pushed, each copy
// back; the run, each module's code, the principal's and the other's (no
// principal check), the additional repositories (one's
// code pushed, no info check here; the other's code may change, its message
// the task's), the package and its signoff.package; again, there already;
// --also-only; a main moved on thrown, named, nothing pushed. integrate: its usage, not a package; no
// signoff.package thrown; a dry run, nothing run or written; a deployed
// set failing thrown, its output said, nothing signed off; the run, the workspace differing
// from its main not checked, movedOn, signoff.integration pushed; again,
// there already. publish: its usage; no build thrown; a dry run, nothing
// created; the run, no report there, not checked, its assets; again there;
// an installer without signoff.integration released, no check of it.
// Removed after.
import test, { hook } from 'brittle'
import process from 'bare-process'
import { readFileSync, readdirSync, rmSync, mkdirSync, existsSync, writeFileSync } from 'bare-fs'
import { join } from 'bare-path'
import { spawnSync } from 'bare-subprocess'
import { push, integrate, publish } from '../../index.js'
import { put, page, scratch, git, repository, cpiCheckout, standInExec, COPY } from 'base-engineering-cpi/test/stand-in.js'

const BARE_FS = new URL('../../../../node_modules/bare-fs/index.js', import.meta.url).pathname
const root = scratch('cpi-release-test-')
const origins = join(root, 'origins')
const tree = join(root, 'tree')
const tmp = join(root, 'tmp')
const gh = join(root, 'gh')
mkdirSync(tmp)

// gh a stand-in: `release view <tag> -R <repo>` 0 where its marker is
// there; `release create <tag> -R <repo> ... <files>` its marker made, its
// files kept in assets/<tag>/; every call recorded.
put(gh, 'bin/gh', `#!/bin/sh
echo "$*" >> "${gh}/calls"
tag="$3"; repo="$5"; mark="${gh}/releases/$(echo "$repo" | tr / -)-$tag"
case "$1 $2" in
  "release view") [ -f "$mark" ] && exit 0; echo "release not found" >&2; exit 1 ;;
  "release create") mkdir -p "${gh}/releases" "${gh}/assets/$tag"; touch "$mark"
    for a in "$@"; do [ -f "$a" ] && cp "$a" "${gh}/assets/$tag/"; done; exit 0 ;;
esac
echo "gh: $*: not stood in" >&2; exit 1
`)
spawnSync('chmod', ['+x', join(gh, 'bin/gh')])

// The handlers' folders in tmp; gh first on PATH; git's identity: set
// when this file's tests start, put back after (the test files of a run
// loaded in one process, each its own environment while its tests run).
const ENV = { TMPDIR: tmp, GIT_CONFIG_COUNT: '2', GIT_CONFIG_KEY_0: 'user.name', GIT_CONFIG_VALUE_0: 'test', GIT_CONFIG_KEY_1: 'user.email', GIT_CONFIG_VALUE_1: 'test@example.invalid' }
let was = {}
hook('its environment set', () => {
  was = Object.fromEntries([...Object.keys(ENV), 'PATH'].map(k => [k, process.env[k]]))
  Object.assign(process.env, ENV, { PATH: `${join(gh, 'bin')}:${process.env.PATH}` })
})

const read = f => readFileSync(f, 'utf8')
const json = f => JSON.parse(read(f))
const head = repo => git(root, 'ls-remote', join(origins, `${repo}.git`), 'main').split(/\s/)[0]
const subject = repo => git(root, '--git-dir', join(origins, `${repo}.git`), 'log', '-1', '--format=%s', 'main')
const shown = (repo, path) => git(root, '--git-dir', join(origins, `${repo}.git`), 'show', `main:${path}`)
const calls = () => existsSync(join(gh, 'calls')) ? read(join(gh, 'calls')).trim().split('\n') : []

// The stand-in builder: its report passing.
const BUILDER = {
  'package.json': JSON.stringify({ name: 'base-package-builder', type: 'module' }, null, 2) + '\n',
  'package-test.js': `import { writeFileSync, mkdirSync } from '${BARE_FS}'\nconst pkg = Bare.argv[2]\nmkdirSync(\`\${pkg}/test-reports\`, { recursive: true })\nwriteFileSync(\`\${pkg}/test-reports/full.json\`, JSON.stringify({ ok: true, units: [] }))\nconsole.log('building')\nconsole.log(JSON.stringify({ package: pkg, report: 'full', ok: true, content: 'stand-in' }))\n`,
  LICENSE: 'MIT\n'
}
const SHARED = 'mod-org/base-package-builder'
const P = 'mod-org/mod-p'
const Q = 'mod-org/mod-q'
const A = 'pkg-org/base-a'
const B = 'pkg-org/base-b'
const DOCS = 'pkg-org/base-docs-z'
const FORK = 'tp-org/fork-t'
const pkgJson = (name, more = {}) => JSON.stringify({ name, description: name, ...more, status: 'active', pending: [], signoff: { package: null, integration: null, regression: null } }, null, 2) + '\n'
const within = (prefix, files) => Object.fromEntries(Object.entries(files).map(([p, t]) => [`${prefix}/${p}`, t]))
const MOD_P = { LICENSE: 'MIT\n', 'README.md': '# mod-p\n', 'index.js': 'export const p = 1\n' }
const MOD_Q = { LICENSE: 'MIT\n', 'README.md': '# mod-q\n', 'index.js': 'export const q = 1\n' }
const BASE_A = { LICENSE: 'MIT\n', 'README.md': '# base-a\n', 'package.json': pkgJson('base-a', { modules: [P, Q], principal: [P] }), ...within(`modules/${P}`, MOD_P), ...within(`modules/${Q}`, MOD_Q) }
const BASE_B = { LICENSE: 'MIT\n', 'README.md': '# base-b\n', 'package.json': pkgJson('base-b'), 'haicc-install.sh': '#!/bin/sh\necho install\n' }
const DOCS_FILES = { LICENSE: 'MIT\n', 'README.md': '# base-docs-z\n', 'index.js': 'export default 1\n' }
const FORK_FILES = { LICENSE: 'MIT\n', 'README.md': '# fork-t\n', 'index.js': 'module.exports = 1\n' }
const ALL = { [P]: MOD_P, [Q]: MOD_Q, [A]: BASE_A, [B]: BASE_B, [DOCS]: DOCS_FILES, [FORK]: FORK_FILES }

// The origins, each its work folder (another writer) and local's copy in
// the tree, a clone of it.
const work = r => join(root, 'work', r)
for (const [r, files] of Object.entries(ALL)) {
  repository(work(r), origins, r, files)
  git(root, 'clone', '-q', join(origins, `${r}.git`), join(tree, r))
}
const moveOn = (r, f, text) => { git(work(r), 'pull', '-q', '--ff-only', 'origin', 'main'); put(work(r), f, text); git(work(r), 'add', '-A'); git(work(r), 'commit', '-q', '-m', `elsewhere: ${f}`); git(work(r), 'push', '-q', 'origin', 'main'); return git(work(r), 'rev-parse', 'HEAD') }

// CPI in the tree: its list one GitHub entry; sources/: the root (the
// builder, node_modules/ empty), the packages' clones (base-c's list
// naming base-a, its deployed set; base-d's naming it, none; base-e's not),
// the modules' clones, the organisation's release.
const cpi = cpiCheckout(join(tree, 'test-org', 'cpi-z'), origins, { files: { 'scripts/third-party.json': JSON.stringify({ dependencies: { 'fork-t': `github:${FORK}` } }) + '\n' } })
const sources = join(cpi, 'sources')
const DEPLOYED_FAIL = join(root, 'deployed-fail')
const listed = (name, list, more = {}) => ({ [`code/${name}/package.json`]: pkgJson(name.split('/')[1]), [`code/${name}/mrepo/packages/.layer.json`]: JSON.stringify({ packages: list }), ...more })
for (const [f, v] of Object.entries({
  'code/package.json': JSON.stringify({ name: 'cpi-sources-code', private: true, workspaces: [SHARED], dependencies: {} }, null, 2) + '\n',
  ...within(`code/${SHARED}`, BUILDER),
  'code/node_modules/.keep': '',
  [`code/${A}/package.json`]: BASE_A['package.json'],
  ...listed('pkg-org/base-c', [A, 'pkg-org/base-c'], { 'code/pkg-org/base-c/test/deployed/README.md': 'its deployed set\n' }),
  ...listed('pkg-org/base-d', [A, 'pkg-org/base-d']),
  ...listed('pkg-org/base-e', ['pkg-org/base-e']),
  'release/pkg-org/manifest.json': JSON.stringify({ depends: {}, packages: Object.fromEntries(['base-boot-boot', 'base-c', 'base-d'].map(n => [`pkg-org/${n}`, { file: `pkg-org/${n}.mjs`, addons: [] }])) }),
  'release/pkg-org/base-boot-boot.mjs': 'boot\n',
  'release/pkg-org/base-c.mjs': `import { existsSync } from '${BARE_FS}'\nconsole.log('deployed ' + Bare.argv.slice(2).join(' '))\nconsole.log(existsSync('${DEPLOYED_FAIL}') ? '# not ok 1/2' : '# ok 2/2')\nif (existsSync('${DEPLOYED_FAIL}')) { console.error('the set\\'s stderr, failing'); Bare.exit(1) }\n`,
  'release/pkg-org/base-d.mjs': 'never run\n'
})) put(sources, f, v)

// The layer, task/x, a worktree of CPI's checkout: each repository's copy
// at its base, the bases recorded, committed.
const layer = join(root, 'layer')
git(cpi, 'worktree', 'add', '-q', '-b', 'task/x', layer)
put(layer, 'steps.md', page(COPY))
put(layer, 'steps.jsonl', '')
put(layer, '.gitignore', 'workspace/build/\nworkspace/package.json\nworkspace/node_modules\nworkspace/mod-org/\nworkspace/*/*/test-reports/\n')
const ws = p => join(layer, 'workspace', p)
for (const [r, files] of Object.entries(ALL)) {
  if (r.startsWith('mod-org/')) continue
  const at = r === DOCS || r === FORK ? `also/${r}` : r
  for (const [f, v] of Object.entries(files)) put(ws(at), f, v)
}
put(layer, 'workspace/bases.json', JSON.stringify(Object.fromEntries(Object.keys(ALL).sort().map(r => [r, head(r)])), null, 2) + '\n')
const commitLayer = message => { git(layer, 'add', '-A'); git(layer, 'commit', '-q', '-m', message); return git(layer, 'rev-parse', 'HEAD') }
commitLayer('setup')

const here = process.cwd()
// the form as the dispatcher gives it: a dry run --dry-run among the flags
const form = (action, args = [], flags = {}, dryRun = false) => ({ protocol: 'cpi/task', action, uri: ['.'], args, flags: dryRun ? { ...flags, 'dry-run': true } : flags })
const inLayer = async fn => { process.chdir(layer); try { return await fn() } finally { process.chdir(here) } }
const running = (fn, action, args, flags, dryRun) => inLayer(async () => { const exec = standInExec(); const a = await fn(exec, form(action, args, flags, dryRun)); return { a, exec, v: a.attachments[0].value } })
const refused = (t, fn, action, args, flags, part, why, dryRun) => t.exception(inLayer(() => fn(standInExec(), form(action, args, flags, dryRun))), part, why)
const clean = r => git(join(tree, r), 'status', '--porcelain') === '' && git(join(tree, r), 'rev-parse', 'HEAD') === git(join(tree, r), 'rev-parse', 'origin/main')
const heads = () => Object.keys(ALL).map(head)

test('cpi/task/push: its usage; not a package of the task, not a commit, not in the layer\'s history, no base, not a layer, thrown', async (t) => {
  await refused(t, push, 'push', [], {}, /^Error: cpi\/task\/push <org>\/<package> <signed-off commit> \| --also-only <signed-off commit> \[--dry-run\]: 0 arguments, a package and the signed-off commit/, 'no arguments, refused as a dry run too', true)
  await refused(t, push, 'push', [A], {}, /1 argument, a package and the signed-off commit/)
  await refused(t, push, 'push', ['Bad', 'HEAD'], {}, /Bad, not <org>\/<package>/)
  await refused(t, push, 'push', [A, 'HEAD'], { force: true }, /--force: not a flag of cpi\/task\/push/)
  await refused(t, push, 'push', ['HEAD'], { 'also-only': 'x' }, /--also-only takes no value/)
  await refused(t, push, 'push', [A, 'HEAD'], { 'also-only': true }, /2 arguments, the signed-off commit alone/)
  await refused(t, push, 'push', ['pkg-org/base-q', 'HEAD'], {}, /pkg-org\/base-q, not a package of the task \(pkg-org\/base-a, pkg-org\/base-b\)/)
  await refused(t, push, 'push', [A, 'nothing-here'], {}, /nothing-here, not a commit/)
  const orphan = git(layer, 'commit-tree', '-m', 'orphan', '4b825dc642cb6eb9a060e54bf8d69288fbee4904')
  await refused(t, push, 'push', [A, orphan], {}, new RegExp(`${orphan}, not in the layer's history`))
  const b = read(ws('bases.json'))
  writeFileSync(ws('bases.json'), JSON.stringify({ ...JSON.parse(b), [A]: undefined }))
  await refused(t, push, 'push', [A, 'HEAD'], {}, /pkg-org\/base-a: no base in workspace\/bases.json/, 'no base: the work cannot be done without it')
  writeFileSync(ws('bases.json'), b)
  process.chdir(cpi)
  try { await t.exception(push(standInExec(), form('push', [A, 'HEAD'])), /not a task layer's root/) } finally { process.chdir(here) }
  t.alike(readdirSync(tmp), [], 'nothing left in TMPDIR')
})

// The task's change: the principal module's code, the other module's code
// too (push unconstrained), the package's README, an additional repository's code (info only
// by commit's check, not push's), the own third-party fork's code.
let signed
const before = {}
test('cpi/task/push: a dry run, everything but the push: said, nothing pushed, each copy back to origin/main', async (t) => {
  put(ws(`${A}/modules/${P}`), 'index.js', 'export const p = 2\n')
  put(ws(`${A}/modules/${Q}`), 'index.js', 'export const q = 2\n')
  put(ws(A), 'README.md', '# base-a, changed\n')
  put(ws(`also/${DOCS}`), 'index.js', 'export default 2\n')
  put(ws(`also/${FORK}`), 'index.js', 'module.exports = 2\n')
  signed = commitLayer('the change')
  for (const r of Object.keys(ALL)) before[r] = head(r)
  const r = await running(push, 'push', [A, signed], {}, true)
  t.is(r.v.dryRun, true)
  t.alike(r.v.modules.map(m => m.module), [P, Q], 'both modules, would push')
  t.alike(r.v.also.map(a => [a.repo, a.already]), [[DOCS, false], [FORK, false]])
  t.ok(r.v.pushed.commit && r.v.pushed.signoff, 'the package and its signoff.package, would push')
  t.ok(r.a.message.startsWith(`Dry run: ${A}, signed off at ${signed.slice(0, 7)}: would push 2 modules (${P}, ${Q}); 2 additional repositories (${DOCS}; ${FORK}); ${A} at `), r.a.message)
  t.ok(r.a.message.endsWith('each copy back to origin/main, nothing pushed.'))
  t.alike(heads(), Object.keys(ALL).map(k => before[k]), 'nothing pushed')
  t.ok(Object.keys(ALL).every(clean), 'each copy back to origin/main, clean')
  t.alike(r.exec.entries.map(e => e.event), ['checks', 'module', 'module', 'also', 'also', 'package', 'reset', 'dryRun'])
  t.alike(readdirSync(tmp), [], 'its folders removed')
})

test('cpi/task/push: the run: the modules, the additional repositories, no info check here, the package and its signoff.package', async (t) => {
  const r = await running(push, 'push', [A, signed])
  const msg = `x: from engineering-cpi task/x at ${signed}`
  t.alike(r.v.modules, [{ module: P, commit: head(P) }, { module: Q, commit: head(Q) }], 'each module pushed')
  t.alike([shown(P, 'index.js'), shown(Q, 'index.js'), subject(P), subject(Q)], ['export const p = 2', 'export const q = 2', msg, msg], 'written over as is, the module not principal\'s code too: no principal check')
  t.alike([shown(DOCS, 'index.js'), subject(DOCS)], ['export default 2', `x: info, from engineering-cpi task/x at ${signed}`], 'code in an additional repository pushed: the info check cpi/task/commit\'s, not here')
  t.alike([shown(FORK, 'index.js'), subject(FORK)], ['module.exports = 2', msg], 'the own third-party fork, its code may change, the task\'s message')
  const pj = JSON.parse(shown(A, 'package.json'))
  t.is(subject(A), `x: signoff.package, ${pj.signoff.package.commit}`)
  t.alike([shown(A, 'README.md'), pj.signoff.package.date, r.v.pushed.signoff], ['# base-a, changed', git(layer, 'log', '-1', '--format=%cs', signed), head(A)], 'the package\'s change, its signoff.package naming its pushed commit')
  t.is(git(root, '--git-dir', join(origins, `${A}.git`), 'log', '-1', '--format=%s', 'main~1'), msg)
  t.ok(r.v.diff.includes('README.md'), 'its diff from its base')
  t.ok(r.a.message.startsWith(`Pushed: ${A}, signed off at ${signed.slice(0, 7)}: 2 modules (${P}, ${Q}); 2 additional repositories (${DOCS}; ${FORK}); ${A} at ${pj.signoff.package.commit.slice(0, 7)}, its signoff.package ${head(A).slice(0, 7)}.`), r.a.message)
  t.alike(readdirSync(tmp), [], 'its folders removed')
})

test('cpi/task/push: again, each there already: nothing pushed, said; a dry run the same', async (t) => {
  const now = heads()
  for (const dryRun of [true, false]) {
    const r = await running(push, 'push', [A, signed], {}, dryRun)
    t.alike([r.v.modules, r.v.also, r.v.pushed], [[], [{ repo: DOCS, already: true }, { repo: FORK, already: true }], { already: true, signoff: head(A) }])
    t.ok(r.a.message.includes(`${A} there already, its signoff.package ${head(A).slice(0, 7)}`), r.a.message)
  }
  t.alike(heads(), now, 'nothing pushed')
})

test('cpi/task/push: --also-only, the additional repositories alone, no package', async (t) => {
  // the fork's base its pushed main (as cpi/task/update-base records it),
  // a change of its own from there
  writeFileSync(ws('bases.json'), JSON.stringify({ ...json(ws('bases.json')), [FORK]: head(FORK) }, null, 2) + '\n')
  put(ws(`also/${FORK}`), 'README.md', '# fork-t, again\n')
  const at = commitLayer('the fork again')
  const pkg = head(A)
  const r = await running(push, 'push', [at], { 'also-only': true })
  t.alike([r.v.package, r.v.modules, r.v.pushed], [null, [], null])
  t.alike(r.v.also.map(a => [a.repo, a.already]), [[DOCS, true], [FORK, false]])
  t.alike([shown(FORK, 'README.md'), head(A)], ['# fork-t, again', pkg], 'the fork pushed, the package not')
  t.ok(r.a.message.startsWith('Pushed: the additional repositories, signed off at'), r.a.message)
})

test('cpi/task/push: a main moved on thrown, named; nothing pushed, the copies clean', async (t) => {
  put(ws(`also/${DOCS}`), 'README.md', '# base-docs-z, from the task\n')
  const at = commitLayer('docs')
  const moved = moveOn(DOCS, 'other.md', 'elsewhere\n')
  const now = heads()
  await refused(t, push, 'push', [A, at], {}, new RegExp(`pkg-org/base-docs-z: its main ${moved} moved on from its base ${before[DOCS]}; the copy brought up to date first: cpi/task/update-base pkg-org/base-docs-z`))
  t.alike(heads(), now, 'nothing pushed')
  t.ok(Object.keys(ALL).every(clean), 'the copies clean, at origin/main')
  git(layer, 'reset', '-q', '--hard', 'HEAD~1')
  t.alike(readdirSync(tmp), [], 'its folders removed')
})

test('cpi/task/integrate: its usage; not a package of the task; no signoff.package on its main thrown', async (t) => {
  await refused(t, integrate, 'integrate', [], {}, /^Error: cpi\/task\/integrate <org>\/<package> \[--dry-run\]: no package given/, 'no package, refused as a dry run too', true)
  await refused(t, integrate, 'integrate', [A, B], {}, /2 arguments, one package/)
  await refused(t, integrate, 'integrate', [A], { split: true }, /--split: not a flag of cpi\/task\/integrate/)
  await refused(t, integrate, 'integrate', ['pkg-org/base-q'], {}, /pkg-org\/base-q, not a package of the task/)
  await refused(t, integrate, 'integrate', [B], {}, /pkg-org\/base-b: no signoff.package on its main, nothing to integrate \(cpi\/task\/push\)/)
})

test('cpi/task/integrate: a dry run, the packages it would deploy, nothing run or written', async (t) => {
  const now = heads()
  const r = await running(integrate, 'integrate', [A], {}, true)
  const commit = JSON.parse(shown(A, 'package.json')).signoff.package.commit
  t.alike(r.v, { package: A, commit, dryRun: true, affected: [{ package: 'pkg-org/base-c', deployed: true }, { package: 'pkg-org/base-d', deployed: false }], willRun: 1 })
  t.is(r.a.message, `Dry run: ${A} at ${commit.slice(0, 7)}: 2 packages to deploy (pkg-org/base-c; pkg-org/base-d, no deployed set), 1 set to run; nothing run or written.`)
  t.alike([existsSync(ws('build')), heads()], [false, now], 'nothing written')
})

test('cpi/task/integrate: a deployed set failing thrown, its output said, nothing signed off; the run, the workspace against its main not checked, signoff.integration pushed; again, there already', async (t) => {
  const commit = JSON.parse(shown(A, 'package.json')).signoff.package.commit
  // a carried module's clone in sources/code/ as pushed, the other moved on
  for (const m of [P, Q]) git(root, 'clone', '-q', join(origins, `${m}.git`), join(sources, 'code', m))
  put(join(sources, 'code', Q), 'later.md', 'later\n')
  git(join(sources, 'code', Q), 'add', '-A')
  git(join(sources, 'code', Q), 'commit', '-q', '-m', 'later')
  writeFileSync(DEPLOYED_FAIL, '')
  let now = heads()
  await refused(t, integrate, 'integrate', [A], {}, /pkg-org\/base-a: 1 deployed set failing, nothing signed off: pkg-org\/base-c \(# not ok 1\/2\); its set said: deployed \/test\/deployed\n# not ok 1\/2\nthe set's stderr, failing/, 'its output, stdout and stderr, said in the error')
  t.alike(heads(), now, 'nothing signed off')
  rmSync(DEPLOYED_FAIL)
  // the workspace package differing from its main: not this action's check
  put(ws(A), 'EXTRA.md', 'not on its main\n')
  const r = await running(integrate, 'integrate', [A])
  rmSync(ws(`${A}/EXTRA.md`))
  t.alike([r.v.pre, r.v.none, r.v.movedOn.map(m => m.module), r.v.empty, r.v.ok], [{ package: ws(A), report: 'full', ok: true, content: 'stand-in' }, ['pkg-org/base-d'], [Q], false, true])
  t.alike(r.v.results.map(x => [x.package, x.ran, x.ok, x.last]), [['pkg-org/base-c', true, true, '# ok 2/2'], ['pkg-org/base-d', false, undefined, undefined]])
  const pj = JSON.parse(shown(A, 'package.json'))
  t.alike([pj.signoff.integration.commit, subject(A), r.v.signoff], [commit, `x: signoff.integration, ${commit}`, head(A)], 'signoff.integration pushed')
  t.is(r.a.message, `Integrated: ${A} at ${commit.slice(0, 7)}, pre-released, content stand-in; 2 packages deployed, 1 set passed, pkg-org/base-d with none; moved on, not built in: ${Q}; signoff.integration pushed, ${head(A).slice(0, 7)}.`)
  t.ok(r.exec.entries.some(e => e.level === 'debug' && e.event === 'integrate.deployed' && e.line.includes('deployed /test/deployed')), 'the deployed set\'s output at debug')
  t.ok(r.exec.entries.some(e => e.level === 'debug' && e.event === 'prerelease.builder' && e.line === 'building'), 'the builder\'s at debug')
  now = heads()
  const again = await running(integrate, 'integrate', [A])
  t.alike([again.v, heads()], [{ package: A, commit, already: true }, now], 'there already, nothing done')
  t.alike(readdirSync(tmp), [], 'its folders removed')
})

test('cpi/task/publish: its usage; not a package; no build thrown; a dry run, nothing created; the run, no report checked, its assets; again, there already', async (t) => {
  await refused(t, publish, 'publish', [], {}, /^Error: cpi\/task\/publish <org>\/<package> \[--dry-run\]: no package given/, 'no package, refused as a dry run too', true)
  await refused(t, publish, 'publish', ['pkg-org'], { split: true }, /--split: not a flag of cpi\/task\/publish/)
  await refused(t, publish, 'publish', ['pkg-org/base-q'], {}, /pkg-org\/base-q, not a package of the task/)
  await refused(t, publish, 'publish', [B], {}, /pkg-org\/base-b: no signoff.package on its main, nothing to release/)
  const commit = JSON.parse(shown(A, 'package.json')).signoff.package.commit
  const tag = `r-${commit.slice(0, 7)}`
  const manifest = json(ws('build/pkg-org/manifest.json'))
  await refused(t, publish, 'publish', [A], {}, /pkg-org\/base-a: not in workspace\/build\/, no build to release \(cpi\/task\/integrate\)/)
  // the build's own entry, as the builder writes it
  const entry = { file: 'pkg-org/base-a.bundle', addons: ['abc'], content: 'stand-in' }
  writeFileSync(ws('build/pkg-org/manifest.json'), JSON.stringify({ ...manifest, packages: { ...manifest.packages, [A]: entry } }))
  put(ws('build'), 'pkg-org/base-a.bundle', 'the bundle\n')
  put(ws('build'), 'addons/abc', 'an addon\n')
  const viewed = calls().length
  let r = await running(publish, 'publish', [A], {}, true)
  t.alike(r.v, { package: A, commit, dryRun: true, repo: A, tag, assets: ['base-a.bundle', 'base-a.json', 'addons.tar'], there: false, done: false })
  t.is(r.a.message, `Dry run: ${A}, its release ${tag} would be created on ${A}, target ${commit.slice(0, 7)}, latest, carrying base-a.bundle, base-a.json, addons.tar; nothing created.`)
  t.alike(calls().slice(viewed), [`release view ${tag} -R ${A}`], 'gh asked, nothing created')
  // no report in the workspace: not this action's check
  rmSync(ws(`${A}/test-reports`), { recursive: true, force: true })
  r = await running(publish, 'publish', [A])
  t.alike([r.v.done, r.v.dryRun], [true, false])
  const made = calls().at(-1)
  const staged = made.split(`${tmp}/`)[1].split('/')[0]
  t.is(made, `release create ${tag} -R ${A} --target ${commit} --latest --title ${tag} --notes ${A} released at ${commit} ${['base-a.bundle', 'base-a.json', 'addons.tar'].map(f => `${tmp}/${staged}/${f}`).join(' ')}`, 'created, latest, its three assets')
  const assets = join(gh, 'assets', tag)
  t.alike([read(join(assets, 'base-a.bundle')), json(join(assets, 'base-a.json'))], ['the bundle\n', { ...entry, commit }], 'its bundle and its entry, its commit the signed-off one')
  mkdirSync(join(root, 'untar'))
  spawnSync('tar', ['-xf', join(assets, 'addons.tar'), '-C', join(root, 'untar')])
  t.is(read(join(root, 'untar', 'addons', 'abc')), 'an addon\n', 'its addons, the entry\'s')
  t.is(r.a.message, `Released: ${A}, ${tag} on ${A}, target ${commit.slice(0, 7)}, latest, carrying base-a.bundle, base-a.json, addons.tar.`)
  const n = calls().length
  r = await running(publish, 'publish', [A])
  t.alike([r.v.there, r.v.done, calls().length], [true, true, n + 1], 'there already: viewed, nothing created')
  t.is(r.a.message, `${A}: its release ${tag} there already, at ${commit.slice(0, 7)}; nothing created.`)
  t.alike(readdirSync(tmp), [], 'its folders removed')
})

test('cpi/task/publish: an installer, no modules/: haicc-install.sh at its signoff.package; no signoff.integration checked here', async (t) => {
  const pj = JSON.parse(BASE_B['package.json'])
  const commit = moveOn(B, 'haicc-install.sh', '#!/bin/sh\necho install, released\n')
  pj.signoff.package = { date: '2026-12-16', commit }
  moveOn(B, 'package.json', JSON.stringify(pj, null, 2) + '\n')
  const tag = `r-${commit.slice(0, 7)}`
  const r = await running(publish, 'publish', [B])
  t.alike(r.v, { package: B, commit, dryRun: false, installer: true, repo: B, tag, assets: ['haicc-install.sh'], there: false, done: true })
  t.is(read(join(gh, 'assets', tag, 'haicc-install.sh')), '#!/bin/sh\necho install, released\n', 'at the signed-off commit')
  t.ok(calls().at(-1).startsWith(`release create ${tag} -R ${B} --target ${commit} --latest --title ${tag} --notes ${B} at ${commit} `), calls().at(-1))
  t.alike(readdirSync(tmp), [], 'its folders removed')
})

hook('removed after', () => {
  for (const [k, v] of Object.entries(was)) {
    if (v === undefined) delete process.env[k]
    else process.env[k] = v
  }
  rmSync(root, { recursive: true, force: true })
})
