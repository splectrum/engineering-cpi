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
// ignore line once; the shared module, a package of the task and a
// repository not there each stopped as an additional repository, said,
// nothing copied; CPI not checked for, set up --also as any other, then
// push.js on local and test.js on cloud each stopped on it, nothing of its
// checkout touched; the info one and the builder package set up --also; --new without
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
// that base package set up --also then, its copy at that base, again nothing;
// again the same, none recorded then, its main recorded.
// base-b made in the task (a clone of base-a's module, its principal
// added): update.js --bases, its principal at its main, the shared
// module's base kept, run again nothing. test.js (the scratch CPI's
// third-party list empty; its released builder a stand-in bundle writing a
// passing report, in its own sources/release/, the real one's other entries
// linked, never written): each package, a run each, its report's totals
// (test-reports/full/full.json), then a changed run's, what it left out
// said, the package's last full report as it was, and a judged failure, not
// passed;
// base-b's copy of the shared module made different, and code in the
// info-only one, each a finding, in the answer and the log, the run going on
// (the new repository's info check against the empty tree passing, the
// builder package's code too); the stand-in told to, base-a's pre-release
// without a report (the last one, passed, in place before it), the builder's
// answer said, then one not passed, its line saying why, each exit 1.
// push.js: base-a's dry run, local's copy of the old repository in
// place: stopped, named, untouched; moved aside; base-b's dry run first,
// its two changed modules, the builder package's code too, any of it
// (index.js); base-a's dry run again, the new repository's copy an empty
// clone, left empty again, its origin with no commit; base-a pushed, the
// order each origin's post-receive hook records: the additional
// repositories (the new one's first, root commit, its tree the copy's, the
// builder package's commit not info), its changed module whole, the
// package last; mod-a, unchanged, left alone; again, all there; an
// additional repository corrected after its push, its change partly taken
// back or put back to its base too, stopped, named. base-b's
// dry run then: the shared module there already, every copy back; mod-b's
// main moved on, stopped, named, nothing pushed, brought up by rebase.js,
// pushed, broken off after the modules by an origin refusing the package,
// the module corrected then, stopped, named, a file changed, one taken
// away or put back to its base, and run again; again with its main moved on, this copy in it;
// rebase.js on the shared module, both packages' copies, one
// conflicting, nothing written in either. base-c's base folders changed:
// the dry run; its base package moved on, stopped, a merge; pushed before
// the package, the folder it owns left alone, a file whose exec bit alone
// changed pushed, its own, a module's and a base folder's (this one only
// with a builder module comparing the bit, else said not checked), a module
// moved on without the bit stopped; again, there; without its
// signoff refused, nothing pushed; corrected after its push, stopped,
// named. The base package an additional repository too, two packages more
// on it: a base-folder file it changed or removed and the package did not,
// stopped, named, its See also alone or the same change in both passed, as a package
// whose base folders are unchanged or that does not carry the folder, the
// change kept on its main;
// one's push broken off after the base package, its two commits told
// apart, its base folders corrected or put back to their base, stopped,
// named, the other package's push not, then run again, nothing changed,
// all there. push.js from a CPI not in local's tree: stopped, exit 1,
// nothing fetched. integrate.js and release-signoff.js
// base-a after its push, no sources.sh, its base in workspace/bases.json the
// signed-off commit, as a release's, its repository local's own copy, a
// stand-in package whose minimal install includes it in sources/code/ and
// the release, its deployed set told to pass or not. integrate.js, nothing
// written in the package's repository by any run: a pre-release not passed,
// the stand-in told to, a functional failure stopping it, said, why in its
// answered entry, its build at the commit; no report; a workspace change not
// pushed stopped, named, its build not at the commit; undone, passed, the
// deployed set run, mod-a, its main no longer the package's copy, said moved
// on, the task's module, pushed, not; the deployed set failing, alone and
// with a judged failure, not ok, why; a judged failure alone, not ok, in its
// answer and why, the deployed set run, a later signoff.package on its main
// a finding. release-signoff.js: no report there, stopped; after the judged
// failure, its dry run, then signoff.integration naming the layer's base
// and the full report in one commit, what its main had kept; again, both
// done already; signoff.integration at a commit after the base, or on
// another line, stopped, its main untouched; at one before it, going on.
// lib/repos.js on base-docs-empty (a child script, a commit
// in its empty clone): a run stopping, and one a throw nothing caught ends,
// the copy empty again; one ending, a
// commit left, then copyOf stopped, commits not on GitHub; copyOf on CPI, its
// checkout with uncommitted changes and its origin moved on: stopped, nothing
// fetched, reset or changed. lib/signoff.js on base-e, another's push
// reaching its origin just before its own: stopped, nothing merged, the copy
// back where it was; run again, the sign-off written on the other's commit.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/packages.test.js   (from scripts/; CPI_MODULE, CPI_BUILDER: test/cpi.js)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, existsSync, readdirSync, symlinkSync, unlinkSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import Bundle from 'bare-bundle'
import { scratchCpi, moduleOf, SCRIPTS, BUILDER as BUILDER_COPY, LOGGING } from './cpi.js'

const { parseToolLog, parseDetail } = await moduleOf()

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
// and a passing report naming its content, in the package, --changed
// ignored; told otherwise by the file mode (answering, below), a report not
// passed, judged (its judged unit alone not passed) or none, its answer ok
// as the builder released before's; changed, as the one after it: the
// changed run's report beside the bundle, what was left out said; its
// bare-fs these scripts' own.
const RELEASED = `import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'file://${SCRIPTS}/node_modules/bare-fs/index.js'
import Bundle from 'file://${SCRIPTS}/node_modules/bare-bundle/index.js'
const [target, pkg, ...flags] = Bare.argv.slice(2)
const manifest = flags.find(f => f.startsWith('--out=')).slice('--out='.length) + '/haiccing/manifest.json'
const built = JSON.parse(readFileSync(manifest, 'utf8'))
const file = 'haiccing/' + pkg.split('/').at(-1) + '.bundle'
built.packages['haiccing/' + pkg.split('/').at(-1)] = { file, content: 'stand-in' }
writeFileSync(manifest, JSON.stringify(built))
const mode = existsSync('${root}/mode') ? readFileSync('${root}/mode', 'utf8') : 'passed'
const ok = ['passed', 'changed'].includes(mode)
if (mode !== 'no report') {
  const at = mode === 'changed' ? flags.find(f => f.startsWith('--out=')).slice('--out='.length) + '/reports/haiccing/' + pkg.split('/').at(-1) + '/test-reports/changed/changed' : pkg + '/test-reports/full/full'
  if (mode === 'changed' && !flags.some(f => f.startsWith('--changed=') && existsSync(f.slice('--changed='.length) + '/haiccing/manifest.json'))) throw new Error('no --changed')
  mkdirSync(at.slice(0, at.lastIndexOf('/')), { recursive: true })
  const unit = mode === 'judged'
    ? { unit: 'base-a/atomic/rules/what', ok, tests: { passed: 0, total: 1 }, asserts: { passed: 0, total: 1 }, failures: [{ test: 'README.md', asserts: [{ message: 'what: it retells the code', actual: null, expected: null }] }] }
    : { unit: 'stand-in', ok, tests: { passed: ok ? 1 : 0, total: 1 }, asserts: { passed: 2, total: 2 } }
  writeFileSync(at + '.json', JSON.stringify({ ok, content: 'stand-in', units: [unit] }))
  const b = new Bundle()
  b.write('/main.js', '', { main: true })
  if (mode !== 'changed') b.write('/test-reports/full/full.json', readFileSync(at + '.json'))
  writeFileSync(manifest.slice(0, -'haiccing/manifest.json'.length) + file, b.toBuffer())
}
console.log(JSON.stringify({ target, ok: true, message: 'Pre-released: 1 package, ' + mode + '.' + (mode === 'changed' ? '\\nLeft out: x' : ''), attachments: [] }))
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
  // The pushes an origin took since the last time asked, in order: its
  // post-receive hook's.
  const recorded = repo => {
    const hook = `${root}/origins/${repo}/hooks/post-receive`
    write(`${root}/origins/${repo}`, { 'hooks/post-receive': `#!/bin/sh\necho "${repo}" >> "${root}/pushes"\n` })
    sh(root, 'chmod', ['+x', hook])
  }
  const pushed = () => {
    const lines = existsSync(`${root}/pushes`) ? read(`${root}/pushes`).split('\n').filter(Boolean) : []
    rmSync(`${root}/pushes`, { force: true })
    return lines
  }
  // A file's mode on an origin's main.
  const modeOf = (repo, p) => git(root, '--git-dir', `${root}/origins/${repo}`, 'ls-tree', 'main', p).split(' ')[0]
  const head = repo => git(root, 'ls-remote', `${root}/origins/${repo}`, 'main').split(/\s/)[0]
  const builderWork = origin('pear-full-square/base-package-builder', BUILDER)
  const builderFirst = head('pear-full-square/base-package-builder')
  origin('pear-full-square/mod-b', { LICENSE })
  const MOD_A = { LICENSE, 'package.json': '{ "name": "mod-a", "type": "module" }\n', 'index.js': 'export default 1\n' }
  const modAWork = origin('pear-full-square/mod-a', MOD_A)
  const modAFirst = head('pear-full-square/mod-a')
  const within = (prefix, files) => Object.fromEntries(Object.entries(files).map(([p, t]) => [`${prefix}/${p}`, t]))
  origin('haiccing/base-a', { LICENSE, 'test/base-a/atomic/rules/what.json': '{ "handler": "pear-full-square/base-package-builder-test/byAgent", "input": {} }\n', 'README.md': '# base-a\n', 'package.json': pkgJson('base-a', ['pear-full-square/base-package-builder', 'pear-full-square/mod-a'], ['pear-full-square/base-package-builder']), ...within('modules/pear-full-square/base-package-builder', BUILDER), ...within('modules/pear-full-square/mod-a', MOD_A) })
  origin('haiccing/base-b', { LICENSE })
  origin('haiccing/base-docs-z', { LICENSE, 'README.md': '# base-docs-z\n' })
  const PKG_BUILDER = 'haiccing/base-package-builder'
  origin(PKG_BUILDER, { LICENSE, 'README.md': '# base-package-builder\n', 'index.js': 'export default 1\n', 'test/run.js': '// run\n' })
  // base-c, a package naming its base, base-root, without modules/: its
  // folder own/ owned, its lib/ holding a file the base no longer has.
  const ROOT = 'haiccing/base-root'
  const rootWork = origin(ROOT, { LICENSE, 'README.md': '# base-root\n', 'package.json': JSON.stringify({ name: 'base-root', owns: ['docs', 'lib', 'own'] }, null, 2) + '\n', 'docs/README.md': '# docs/\n', 'docs/guide.md': '# Guide\n', 'lib/run.sh': 'echo run\n', 'lib/x.js': 'export default 1\n', 'own/base.md': 'the base\'s own\n' })
  origin('haiccing/base-c', { LICENSE, 'README.md': '# base-c\n', 'package.json': JSON.stringify({ name: 'base-c', base: ROOT, owns: ['own'], status: 'active', signoff: { package: null, integration: null, regression: null } }, null, 2) + '\n', 'own/notes.md': 'its own\n', 'lib/old.js': 'export default 0\n' })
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
  // The layer's last run's entries: each event, a finding's line with it.
  const lastRun = () => {
    const all = parseToolLog(read(`${layer}/headline.jsonl`))
    const details = parseDetail(read(`${layer}/detail.jsonl`))
    return all.slice(all.findLastIndex(h => h.event === 'started')).map(h => h.event === 'finding' ? details.find(d => d.guid === h.guid).line : [h.event, h.outcome ?? null])
  }
  // A run that cannot go on after its started: exit 1, not refused, said.
  const stopped = (what, r, why) => {
    eq(`${what}: exit 1, no answer`, [r.status, r.out], [1, ''])
    has(`${what}: said`, r.err, why)
    if (existsSync(LOGGING)) eq(`${what}: started, then not ok`, lastRun(), [['started', null], ['answered', 'not ok']])
  }

  // setup.js: both packages, a run each; the shared module, a
  // package of the task and a repository not there stopped --also; the info
  // repository --also.
  ok('setup.js base-a', bare(layer, 'setup.js', 'haiccing/base-a'))
  ok('setup.js base-b', bare(layer, 'setup.js', 'haiccing/base-b'))
  eq('both set up, their bases', [existsSync(`${layer}/workspace/haiccing/base-a/package.json`), existsSync(`${layer}/workspace/haiccing/base-b/LICENSE`), bases()['haiccing/base-a'], bases()['haiccing/base-b']], [true, true, head('haiccing/base-a'), head('haiccing/base-b')])
  eq('the ignore line once', read(`${layer}/.gitignore`).split('\n').filter(l => l === 'workspace/*/*/modules/node_modules/').length, 1)
  let r = bare(layer, 'setup.js', 'pear-full-square/base-package-builder', '--also')
  stopped('setup.js --also, a module a package carries', r, 'pear-full-square/base-package-builder: a module haiccing/base-a carries, its copy there already')
  stopped('setup.js --also, a package of the task', bare(layer, 'setup.js', 'haiccing/base-a', '--also'), 'haiccing/base-a: a package of the task, its copy there already')
  stopped('setup.js --also, a repository not there', bare(layer, 'setup.js', 'haiccing/base-none', '--also'), 'https://github.com/haiccing/base-none')
  eq('setup.js --also, each stopped: nothing copied, no base', [existsSync(`${layer}/workspace/also`), Object.keys(bases())], [false, ['haiccing/base-a', 'haiccing/base-b']])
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
  eq('base-c: its base folders written', r.json, { package: 'haiccing/base-c', moved: [], base: { repo: ROOT, commit: head(ROOT), files: ['Added: docs/README.md', 'Added: docs/guide.md', 'Added: lib/run.sh', 'Added: lib/x.js', 'Removed: lib/old.js'] }, noteRemoved: false })
  eq('base-c: the base\'s folders, its own kept, its base package\'s base kept', [read(`${c}/docs/guide.md`), existsSync(`${c}/lib/old.js`), read(`${c}/own/notes.md`), existsSync(`${c}/own/base.md`), read(`${c}/README.md`), bases()[ROOT], rootBase === head(ROOT)], ['# Guide, moved on\n', false, 'its own\n', false, '# base-c\n', rootBase, false])
  // the base package --also after its base is recorded, its main moved on
  // since: its copy at that base; again, nothing. Then taken away.
  const alsoRootOf = () => readdirSync(`${layer}/workspace/also/${ROOT}`).sort()
  r = ok('setup.js --also a base package, its base recorded', bare(layer, 'setup.js', ROOT, '--also'))
  eq('a base package --also: its copy at its recorded base', [r.json, alsoRootOf(), read(`${layer}/workspace/also/${ROOT}/docs/guide.md`), bases()[ROOT]], [{ name: ROOT, also: true, commit: rootBase, restored: false }, ['LICENSE', 'README.md', 'docs', 'lib', 'own', 'package.json'], '# Guide\n', rootBase])
  write(`${layer}/workspace/also/${ROOT}`, { 'README.md': '# base-root, by the task\n' })
  r = ok('setup.js --also a base package again', bare(layer, 'setup.js', ROOT, '--also'))
  eq('a base package --also again: nothing done', [r.json?.commit, read(`${layer}/workspace/also/${ROOT}/README.md`), bases()[ROOT]], [rootBase, '# base-root, by the task\n', rootBase])
  rmSync(`${layer}/workspace/also/${ROOT}`, { recursive: true })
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
  const SHARED = 'pear-full-square/base-package-builder'
  const shared = `modules/${SHARED}`
  for (const p of ['haiccing/base-a', 'haiccing/base-b']) write(`${layer}/workspace/${p}/${shared}`, { 'index.js': 'export const changed = true\n' })
  write(`${layer}/workspace/haiccing/base-a`, { 'README.md': '# base-a\n\nChanged.\n' })
  write(`${layer}/workspace/also/haiccing/base-docs-z`, { 'README.md': '# base-docs-z\n\nChanged.\n', 'docs/page.md': '# A page\n' })
  sh(layer, 'chmod', ['+x', `workspace/also/haiccing/base-docs-z/LICENSE`])
  write(`${layer}/workspace/also/${PKG_BUILDER}`, { 'test/run.js': '// run, changed\n' })
  write(`${layer}/workspace/also/${NEW}`, { 'README.md': '# base-docs-new\n', 'docs/page.md': '# A page\n' })

  // test.js: each package, a run each.
  for (const p of ['haiccing/base-a', 'haiccing/base-b']) {
    r = ok(`test.js ${p}`, bare(layer, 'test.js', p))
    eq(`test.js ${p}, its totals, a builder that runs all`, [r.json?.package, r.json?.ok, r.json?.run, r.json?.units, r.json?.tests, r.json?.asserts, r.json?.findings], [p, true, 'full', 1, '1/1', '2/2', []])
  }
  // a changed run: its totals, what it left out; the package's last full
  // report as it was.
  const aReport = `${layer}/workspace/haiccing/base-a/test-reports/full/full.json`
  const lastReport = read(aReport)
  r = answering('changed', 'test.js', 'haiccing/base-a')
  eq('test.js, a changed run', [r.status, r.json?.run, r.json?.tests, r.json?.said, read(aReport) === lastReport, existsSync(`${layer}/workspace/haiccing/base-a/test-reports/changed`)], [0, 'changed', '1/1', 'Pre-released: 1 package, changed.\nLeft out: x', true, false])
  r = answering('judged', 'test.js', 'haiccing/base-a')
  eq('test.js, a judged failure: not passed', [r.status, r.json?.ok, r.json?.failed], [1, false, ['base-a/atomic/rules/what']])
  // base-a's pre-release without a report, its last one, passed, in place;
  // then one not passed: each exit 1, said.
  r = answering('no report', 'test.js', 'haiccing/base-a')
  eq('test.js, no report: exit 1, no line', [r.status, r.out], [1, ''])
  has('test.js, no report, the builder\'s answer said', r.err, 'haiccing/base-a: the pre-release broken off, no report written: Pre-released: 1 package, no report.')
  r = answering('not passed', 'test.js', 'haiccing/base-a')
  eq('test.js, not passed: exit 1, its line, why', [r.status, r.json?.ok, r.json?.tests, r.json?.failed, r.json?.why], [1, false, '0/1', ['stand-in'], 'not passed: Pre-released: 1 package, not passed.'])
  rmSync(`${layer}/workspace/haiccing/base-a/test-reports`, { recursive: true, force: true })
  // base-b's copy of the shared module different, and code in the info-only
  // repository: each a finding, the pre-release run all the same.
  write(`${b}/${shared}`, { 'index.js': 'export const changed = false\n' })
  write(`${layer}/workspace/also/haiccing/base-docs-z`, { 'run.js': '// code\n' })
  rmSync(`${b}/test-reports`, { recursive: true, force: true })
  const FOUND = ['haiccing/base-docs-z: code in an additional repository (info only): run.js', `${SHARED}: its copies in haiccing/base-b and haiccing/base-a not equal`]
  r = ok('test.js, its findings', bare(layer, 'test.js', 'haiccing/base-b'))
  eq('test.js, its findings: in its answer, the run gone on', [r.json?.findings, r.json?.ok, r.json?.tests, existsSync(`${b}/test-reports/full/full.json`)], [FOUND, true, '1/1', true])
  if (existsSync(LOGGING)) eq('test.js, its findings: in the log', lastRun(), [['started', null], ...FOUND, ['answered', 'ok']])
  write(`${b}/${shared}`, { 'index.js': 'export const changed = true\n' })
  rmSync(`${layer}/workspace/also/haiccing/base-docs-z/run.js`)
  rmSync(`${layer}/workspace/haiccing/base-a/test-reports`, { recursive: true, force: true })
  rmSync(`${b}/test-reports`, { recursive: true, force: true })
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'Step closing-review: signed off')
  const signed = git(layer, 'rev-parse', 'HEAD')

  for (const p of ['haiccing/base-a', 'haiccing/base-b', 'haiccing/base-c', 'haiccing/base-docs-z', NEW, PKG_BUILDER, ROOT, SHARED, 'pear-full-square/mod-a', 'pear-full-square/mod-b']) recorded(p)
  // base-a's dry run: the new repository's first commit made in its empty
  // clone, then the clone empty again; its origin with no commit.
  // Local's copy of the old repository still in place: stopped, named,
  // nothing touched; then moved aside.
  r = bare(layer, 'push.js', 'haiccing/base-a', signed, '--dry-run')
  if (r.status !== 1) fail(`push.js, the old repository's copy in place: exit ${r.status}, not 1 (${r.err})`)
  else has('the old copy, stopped, named', r.err, `${NEW} (${newCopy}): commits not on GitHub; not touched`)
  eq('the old copy untouched', [git(newCopy, 'rev-parse', 'HEAD'), git(newCopy, 'status', '--porcelain'), read(`${newCopy}/README.md`), git(root, 'ls-remote', `${root}/origins/${NEW}`)], [oldMain, '', '# base-docs-new, old\n', ''])
  sh(root, 'mv', [newCopy, `${newCopy}-old`])
  // base-b's dry run first: both its modules changed, each to its own
  // repository; the builder package's code too.
  const before = ['pear-full-square/base-package-builder', 'pear-full-square/mod-b', 'haiccing/base-b', PKG_BUILDER].map(head)
  r = ok('push.js base-b first --dry-run, a module not its principal', bare(layer, 'push.js', 'haiccing/base-b', signed, '--dry-run'))
  eq('base-b first: its modules, the additional repositories', [r.json?.modules?.map(a => [a.repo, a.already]), r.json?.also?.map(a => [a.repo, a.already])], [[[SHARED, false], ['pear-full-square/mod-b', false]], [[NEW, false], ['haiccing/base-docs-z', false], [PKG_BUILDER, false]]])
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
  // base-a pushed: its change, its changed module whole, mod-a, unchanged,
  // left alone, the additional repositories, the new one's first, root
  // commit, its tree the copy's.
  r = ok('push.js base-a', bare(layer, 'push.js', 'haiccing/base-a', signed))
  eq('base-a pushed', [r.json?.modules, r.json?.base, r.json?.also?.map(a => [a.repo, a.already]), Boolean(r.json?.pushed?.signoff)], [[{ repo: SHARED, commit: head(SHARED), already: false }], undefined, [[NEW, false], ['haiccing/base-docs-z', false], [PKG_BUILDER, false]], true])
  const newMain = head(NEW)
  eq('the new one: its first, root commit, its tree the copy\'s', [newMain, git(root, '--git-dir', `${root}/origins/${NEW}`, 'rev-list', '--parents', 'main'), git(root, '--git-dir', `${root}/origins/${NEW}`, 'rev-parse', 'main^{tree}'), git(root, '--git-dir', `${root}/origins/${NEW}`, 'log', '-1', '--format=%s', 'main')], [r.json?.also?.[0]?.commit, newMain, git(layer, 'rev-parse', `${signed}:workspace/also/${NEW}`), `x: info, from engineering-cpi task/x at ${signed}`])
  eq('the builder package: its code, its commit not info', [git(root, '--git-dir', `${root}/origins/${PKG_BUILDER}`, 'show', 'main:test/run.js'), git(root, '--git-dir', `${root}/origins/${PKG_BUILDER}`, 'log', '-1', '--format=%s', 'main')], ['// run, changed', `x: from engineering-cpi task/x at ${signed}`])
  eq('its changed module: its repository the package\'s copy whole, its commit; mod-a\'s as it was', [git(root, '--git-dir', `${root}/origins/${SHARED}`, 'rev-parse', 'main^{tree}'), git(root, '--git-dir', `${root}/origins/${SHARED}`, 'log', '-1', '--format=%s', 'main'), git(root, '--git-dir', `${root}/origins/${SHARED}`, 'rev-parse', 'main^'), head('pear-full-square/mod-a')], [git(layer, 'rev-parse', `${signed}:workspace/haiccing/base-a/${shared}`), `x: from engineering-cpi task/x at ${signed}`, builderMain, modAFirst])
  // the order: each push recorded by its origin (below), the package last
  eq('the order pushed: the additional repositories, the module, the package', pushed(), [NEW, 'haiccing/base-docs-z', PKG_BUILDER, SHARED, 'haiccing/base-a'])
  r = ok('push.js base-a again', bare(layer, 'push.js', 'haiccing/base-a', signed))
  eq('base-a again: all there already, nothing pushed', [r.json?.modules, r.json?.also?.every(a => a.already), r.json?.pushed?.already, pushed()], [[{ repo: SHARED, already: true }], true, true, []])
  eq('an additional repository\'s file, its exec bit alone changed: pushed', modeOf('haiccing/base-docs-z', 'LICENSE'), '100755')
  // in cloud by mistake, a CPI not in local's tree, sources/code/ holding
  // the repositories: stopped, local only, nothing fetched there.
  const cloud = scratchCpi(`${root}/cloud`)
  rmSync(`${cloud}/sources/code/haiccing`, { force: true })
  for (const p of [NEW, 'haiccing/base-docs-z', PKG_BUILDER]) git(root, 'clone', '-q', `${root}/origins/${p}`, `${cloud}/sources/code/${p}`)
  const inCloud = spawnSync(process.execPath, [`${cloud}/scripts/push.js`, '--also-only', signed], { cwd: layer, env, stdio: ['ignore', 'pipe', 'pipe'] })
  eq('push.js in cloud: stopped, nothing fetched', [inCloud.status, String(inCloud.stdout), [NEW, 'haiccing/base-docs-z', PKG_BUILDER].map(p => existsSync(`${cloud}/sources/code/${p}/.git/FETCH_HEAD`)), pushed()], [1, '', [false, false, false], []])
  has('push.js in cloud, said', inCloud.stderr, 'local\'s tree of copies; local only')
  if (existsSync(LOGGING)) eq('push.js in cloud: started, then not ok', lastRun(), [['started', null], ['answered', 'not ok']])
  // CPI set up --also, not checked for, its code changed: push.js on local
  // and test.js on cloud each stopped on it. CPI's checkout on local, here a
  // scratch one, has changes not committed and its origin moved on: nothing
  // fetched, reset or changed in it.
  const CPI = 'splectrum/engineering-cpi'
  const cpiWork = origin(CPI, { LICENSE, 'README.md': '# CPI\n' })
  git(cpi, 'remote', 'add', 'origin', `https://github.com/${CPI}`)
  git(cpi, 'fetch', '-q', 'origin')
  git(cpi, 'reset', '-q', 'origin/main')
  git(cpi, 'checkout', '-q', '-B', 'main', 'origin/main')
  write(cpi, { 'README.md': '# CPI, being changed\n' })
  rmSync(`${cpi}/.git/FETCH_HEAD`)
  write(cpiWork, { 'README.md': '# CPI\n\nMoved on.\n' })
  git(cpiWork, 'commit', '-q', '-am', 'moved on')
  git(cpiWork, 'push', '-q', `${root}/origins/${CPI}`, 'main')
  const checkout = () => [git(cpi, 'rev-parse', 'HEAD', 'origin/main'), git(cpi, 'status', '--porcelain'), git(cpi, 'stash', 'list'), read(`${cpi}/README.md`), existsSync(`${cpi}/.git/FETCH_HEAD`)]
  const live = checkout()
  eq('CPI\'s checkout: a change not committed, its origin moved on', [live[1].includes('M README.md'), live[3], live[4], head(CPI) === git(cpi, 'rev-parse', 'origin/main')], [true, '# CPI, being changed\n', false, false])
  r = ok('setup.js --also CPI, not checked for', bare(layer, 'setup.js', CPI, '--also'))
  eq('setup.js --also CPI: added all the same', [r.json?.commit, bases()[CPI], read(`${layer}/workspace/also/${CPI}/README.md`)], [head(CPI), head(CPI), '# CPI\n\nMoved on.\n'])
  write(`${layer}/workspace/also/${CPI}`, { 'scripts/x.js': '// code\n' })
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'CPI added')
  const withCpi = git(layer, 'rev-parse', 'HEAD')
  for (const given of [['haiccing/base-a', withCpi], ['--also-only', withCpi, '--dry-run']]) {
    stopped(`push.js, CPI an additional repository, ${given[0]}`, bare(layer, 'push.js', ...given), `${CPI} (${cpi}): CPI, its place the live checkout, no copy to write in; not touched`)
    eq(`push.js, CPI an additional repository, ${given[0]}: nothing pushed, its checkout untouched`, [pushed(), checkout()], [[], live])
  }
  git(root, 'clone', '-q', `${root}/origins/haiccing/base-docs-empty`, `${cloud}/sources/code/haiccing/base-docs-empty`)
  const cloudTest = spawnSync(process.execPath, [`${cloud}/scripts/test.js`, 'haiccing/base-a'], { cwd: layer, env, stdio: ['ignore', 'pipe', 'pipe'] })
  eq('test.js in cloud, CPI an additional repository: stopped', [cloudTest.status, String(cloudTest.stdout)], [1, ''])
  has('test.js in cloud, CPI an additional repository: said', cloudTest.stderr, `${CPI}: not in sources/code/`)
  git(layer, 'rm', '-q', '-r', `workspace/also/${CPI}`)
  git(layer, 'checkout', '-q', signed, '--', 'workspace/bases.json')
  git(layer, 'commit', '-q', '-m', 'CPI out')
  // An additional repository corrected after its push: a file changed, one
  // it added taken away again (the rest of its change there), an exec bit,
  // or put back to its base; the builder package, its commit not info, put
  // back too. Each stopped, named, nothing pushed, no rebase.js.
  const corrected = (commit, edit) => { edit(); git(layer, 'add', '-A'); git(layer, 'commit', '-q', '-m', commit); return git(layer, 'rev-parse', 'HEAD') }
  const Z = 'haiccing/base-docs-z'
  const z = `${layer}/workspace/also/${Z}`
  const Z_FIRST = { LICENSE, 'README.md': '# base-docs-z\n' }
  for (const [what, repo, files, edit] of [
    ['a file changed', Z, 'README.md', () => write(z, { 'README.md': '# base-docs-z\n\nCorrected.\n' })],
    ['its change partly taken back', Z, 'docs/page.md', () => rmSync(`${z}/docs/page.md`)],
    ['an exec bit', Z, 'LICENSE', () => sh(z, 'chmod', ['-x', 'LICENSE'])],
    ['put back to its base', Z, 'LICENSE, README.md, docs/page.md', () => { rmSync(`${z}/docs/page.md`); write(z, Z_FIRST); sh(z, 'chmod', ['-x', 'LICENSE']) }],
    ['its code put back to its base', PKG_BUILDER, 'test/run.js', () => write(`${layer}/workspace/also/${PKG_BUILDER}`, { 'test/run.js': '// run\n' })]
  ]) {
    const at = corrected(`${repo} corrected, ${what}`, edit)
    for (const given of [['haiccing/base-a', at], ['--also-only', at]]) {
      r = bare(layer, 'push.js', ...given)
      eq(`an additional repository corrected after its push, ${what}, ${given[0]}: stopped, nothing pushed, no rebase.js`, [r.status, r.out, pushed(), r.err.includes('rebase.js')], [1, '', [], false])
      has(`an additional repository corrected after its push, ${what}: said`, r.err, `${repo}: corrected after its push, its main holding this task's ${head(repo)}, the copy changed since (${files})`)
    }
    corrected('undone', () => git(layer, 'checkout', '-q', signed, '--', 'workspace/also'))
  }
  // integrate.js and release-signoff.js base-a, in this layer, its base in
  // workspace/bases.json the signed-off commit as a release's: no sources.sh
  // (a stand-in recording a call); the commit push pushed, read from local's
  // own copy, an info commit after it there.
  const A = 'haiccing/base-a'
  const aWork = `${root}/work/${A}`
  const aMainOf = (...a) => git(root, '--git-dir', `${root}/origins/${A}`, ...a)
  const aSignoff = () => JSON.parse(aMainOf('show', 'main:package.json')).signoff
  // A commit on base-a's main, by another: files written, and its package.json's
  // signoff as given.
  const onA = (message, files, signoff = null) => {
    git(aWork, 'pull', '-q', `${root}/origins/${A}`, 'main')
    write(aWork, files)
    if (signoff) write(aWork, { 'package.json': JSON.stringify({ ...json(`${aWork}/package.json`), signoff: { ...json(`${aWork}/package.json`).signoff, ...signoff } }, null, 2) + '\n' })
    git(aWork, 'add', '-A')
    git(aWork, 'commit', '-q', '-m', message)
    git(aWork, 'push', '-q', `${root}/origins/${A}`, 'main')
    return head(A)
  }
  onA('info', { 'README.md': '# base-a\n\nChanged, then said otherwise.\n' })
  pushed()
  writeFileSync(`${cpi}/scripts/sources.sh`, `echo called >> "${root}/sources-sh-called"\n`)
  const aMain = head(A)
  const aSigned = aSignoff().package.commit
  const taskBases = read(`${layer}/workspace/bases.json`)
  writeFileSync(`${layer}/workspace/bases.json`, JSON.stringify({ ...bases(), [A]: aSigned }, null, 2) + '\n')
  // base-over, a package whose minimal install includes base-a, its deployed
  // set its released bundle's answer: the file deployed's, passed or not.
  const OVER = 'haiccing/base-over'
  const code = `${cpi}/sources/code/haiccing`
  const realCode = new URL('../../sources/code/haiccing', import.meta.url).pathname
  unlinkSync(code)
  mkdirSync(code)
  for (const e of readdirSync(realCode)) symlinkSync(`${realCode}/${e}`, `${code}/${e}`)
  write(`${cpi}/sources/code/${OVER}`, { 'package.json': JSON.stringify({ name: 'base-over', status: 'active', signoff: {} }), 'mrepo/packages/.layer.json': JSON.stringify({ packages: [A, OVER] }), 'test/deployed/deployed.json': '{}\n' })
  const over = new Bundle()
  over.write('/main.js', `import { readFileSync } from 'file://${SCRIPTS}/node_modules/bare-fs/index.js'\nconst said = readFileSync('${root}/deployed', 'utf8')\nconsole.log('deployed: ' + said)\nif (said !== 'passed') Bare.exit(1)\n`, { main: true })
  writeFileSync(`${release}/${OVER}.bundle`, over.toBuffer())
  const manifest = json(`${realRelease}/haiccing/manifest.json`)
  unlinkSync(`${release}/haiccing/manifest.json`)
  writeFileSync(`${release}/haiccing/manifest.json`, JSON.stringify({ ...manifest, packages: { ...manifest.packages, [OVER]: { file: `${OVER}.bundle`, content: 'over', addons: [] } } }))
  writeFileSync(`${root}/deployed`, 'passed')
  // Its last run's answered entry's line, its findings.
  const why = () => existsSync(LOGGING) ? parseDetail(read(`${layer}/detail.jsonl`)).at(-1).line : null
  const whySays = (what, part) => { if (existsSync(LOGGING)) has(what, why(), part) }
  // Nothing of the package's repository written, its copy as its main.
  const unwritten = (what, main = aMain) => eq(`${what}: nothing written in the package's repository`, [head(A), git(`${root}/tree/${A}`, 'rev-parse', 'HEAD'), git(`${root}/tree/${A}`, 'status', '--porcelain'), pushed()], [main, main, '', []])
  const entryOf = () => json(`${layer}/workspace/build/haiccing/manifest.json`).packages[A]
  // A pre-release not passed, the workspace its main: a functional failure,
  // stopped, the deployed sets not run, said.
  r = answering('not passed', 'integrate.js', A)
  eq('integrate.js, a functional failure: exit 1, no line', [r.status, r.out], [1, ''])
  has('integrate.js, a functional failure, said', r.err, `${A}: a functional failure: the pre-release not passed: Pre-released: 1 package, not passed.`)
  whySays('integrate.js, a functional failure: why in its answered entry', `cpi/task/integrate ${A}: not ok, exit 1; ${A}: a functional failure: the pre-release not passed`)
  eq('integrate.js, a functional failure: its build at the signed-off commit', entryOf()?.commit, aSigned)
  unwritten('integrate.js, a functional failure')
  // No report written: release-signoff.js stopped.
  r = answering('no report', 'integrate.js', A)
  eq('integrate.js, no report: exit 1, no line', [r.status, r.out], [1, ''])
  stopped('release-signoff.js, no report', bare(layer, 'release-signoff.js', A), `${A}: no full report in the workspace (integrate.js)`)
  unwritten('release-signoff.js, no report')
  // A workspace change not pushed: stopped, named, its build no commit's.
  write(`${layer}/workspace/${A}`, { 'README.md': '# base-a, not pushed\n' })
  stopped('integrate.js, a change not pushed', bare(layer, 'integrate.js', A), `${A}: the workspace differs from its signed-off commit ${aSigned}: README.md`)
  eq('integrate.js, a change not pushed: its build at no signed-off commit', entryOf()?.commit === aSigned, false)
  unwritten('integrate.js, a change not pushed')
  write(`${layer}/workspace/${A}`, { 'README.md': '# base-a\n\nChanged.\n' })
  // the carried modules' clones in sources/code/: the builder's the
  // package's copy, pushed with it (not moved on), mod-a's main moved on
  const codeOrg = `${cpi}/sources/code/pear-full-square`
  rmSync(`${codeOrg}/base-package-builder`)
  git(root, 'clone', '-q', `${root}/origins/pear-full-square/base-package-builder`, `${codeOrg}/base-package-builder`)
  write(modAWork, { 'index.js': 'export default 2\n' })
  git(modAWork, 'commit', '-q', '-am', 'moved on')
  git(modAWork, 'push', '-q', `${root}/origins/pear-full-square/mod-a`, 'main')
  pushed()
  git(root, 'clone', '-q', `${root}/origins/pear-full-square/mod-a`, `${codeOrg}/mod-a`)
  r = ok('integrate.js base-a, passed', bare(layer, 'integrate.js', A))
  const RAN = { package: OVER, deployed: true, ran: true, ok: true, last: 'deployed: passed' }
  eq('integrate.js base-a, passed: the signed-off commit, ok, its deployed set run', [r.json?.commit, r.json?.ok, r.json?.judged, r.json?.results, r.json?.none, r.json?.empty, r.json?.findings], [aSigned, true, [], [RAN], [], false, []])
  eq('integrate.js base-a: moved on, a module whose copy is not its repository\'s main; the task\'s, pushed, not', r.json?.movedOn, [{ module: 'pear-full-square/mod-a', main: head('pear-full-square/mod-a') }])
  unwritten('integrate.js base-a, passed')
  rmSync(`${codeOrg}/base-package-builder`, { recursive: true, force: true })
  rmSync(`${codeOrg}/mod-a`, { recursive: true, force: true })
  symlinkSync(BUILDER_COPY, `${codeOrg}/base-package-builder`)
  // A deployed set failing: not ok, its last line in its result.
  writeFileSync(`${root}/deployed`, 'broken')
  r = bare(layer, 'integrate.js', A)
  eq('integrate.js, a deployed set failing: not ok, its last line', [r.status, r.json?.ok, r.json?.judged, r.json?.results], [1, false, [], [{ ...RAN, ok: false, last: 'deployed: broken' }]])
  whySays('integrate.js, a deployed set failing: why', `not ok, exit 1; ${A}: a functional failure: deployed tests failed: ${OVER}: deployed: broken`)
  unwritten('integrate.js, a deployed set failing')
  // Judged failures with it: functional still, both said.
  const JUDGED = [{ page: 'README.md', why: 'what: it retells the code', verdict: true }]
  r = answering('judged', 'integrate.js', A)
  eq('integrate.js, both: not ok, each there', [r.status, r.json?.judged, r.json?.results?.[0]?.ok], [1, JUDGED, false])
  whySays('integrate.js, both: why', `a functional failure: deployed tests failed: ${OVER}: deployed: broken; judged failures too: README.md: what: it retells the code`)
  writeFileSync(`${root}/deployed`, 'passed')
  // A judged failure alone, and a later signoff.package on its main, a
  // finding: the deployed set still run, the layer's base still the commit.
  const aLater = onA('a later change', { 'later.md': '# Later\n' })
  const withLater = onA('a later sign-off', {}, { package: { date: '2027-01-02', commit: aLater } })
  pushed()
  const LATER = [`${A}: signoff.package on its main at ${aLater}, later than the layer's base ${aSigned}; left for the next release`]
  eq('integrate.js --dry-run, a later signoff.package: a finding, the base the commit', (r => [r.json?.commit, r.json?.affected, r.json?.findings])(ok('integrate.js --dry-run', bare(layer, 'integrate.js', A, '--dry-run'))), [aSigned, [{ package: OVER, deployed: true }], LATER])
  r = answering('judged', 'integrate.js', A)
  eq('integrate.js, a judged failure alone: not ok, its page and why, the deployed set run, the finding', [r.status, r.json?.commit, r.json?.ok, r.json?.judged, r.json?.results, r.json?.findings], [1, aSigned, false, JUDGED, [RAN], LATER])
  whySays('integrate.js, a judged failure alone: why', `not ok, exit 1; ${A}: judged failures alone: README.md: what: it retells the code`)
  if (existsSync(LOGGING)) eq('integrate.js, a judged failure alone: its entries', lastRun(), [['started', null], ...LATER, ['answered', 'not ok']])
  unwritten('integrate.js, a judged failure alone', withLater)
  // release-signoff.js after it: its dry run; signoff.integration at the
  // layer's base and the full report in one commit, pushed; again, nothing.
  r = ok('release-signoff.js --dry-run', bare(layer, 'release-signoff.js', A, '--dry-run'))
  eq('release-signoff.js --dry-run: the commit, the finding', [r.json?.commit, r.json?.dry, r.json?.already, r.json?.findings], [aSigned, true, false, LATER])
  unwritten('release-signoff.js --dry-run', withLater)
  r = ok('release-signoff.js base-a', bare(layer, 'release-signoff.js', A))
  const aDone = head(A)
  eq('release-signoff.js base-a: at the layer\'s base, pushed', [r.json, aSignoff().integration?.commit, aSignoff().package?.commit, pushed()], [{ package: A, commit: aSigned, dry: false, already: false, signoff: aDone, findings: LATER }, aSigned, aLater, [A]])
  eq('release-signoff.js base-a: the sign-off and the full report in one commit, what is later kept', [aMainOf('rev-parse', 'main^'), aMainOf('diff', '--name-only', 'main^', 'main').split('\n'), JSON.parse(aMainOf('show', 'main:test-reports/full/full.json')).ok, aMainOf('show', 'main:README.md'), aMainOf('show', 'main:later.md')], [withLater, ['package.json', 'test-reports/full/full.json'], false, '# base-a\n\nChanged, then said otherwise.', '# Later'])
  eq('release-signoff.js again: nothing done', ok('release-signoff.js again', bare(layer, 'release-signoff.js', A)).json, { package: A, commit: aSigned, dry: false, already: true, findings: LATER })
  eq('integrate.js again: done already', ok('integrate.js base-a again', bare(layer, 'integrate.js', A)).json, { package: A, commit: aSigned, already: true, findings: LATER })
  unwritten('both again', aDone)
  // Its signoff.integration at a commit after the base: stopped; at one on
  // neither's line: stopped too; at one before the base: going on.
  const apart = aMainOf('commit-tree', 'main^{tree}', '-p', aMainOf('rev-list', '--max-parents=0', 'main'), '-m', 'on another line')
  aMainOf('update-ref', 'refs/heads/apart', apart)
  for (const [what, commit] of [['after the base', aLater], ['on another line', apart]]) {
    const passed = onA(`signoff.integration ${what}`, {}, { integration: { date: '2027-01-02', commit } })
    pushed()
    eq(`integrate.js --dry-run, signoff.integration ${what}: a finding, going on`, ok('integrate.js --dry-run, passed', bare(layer, 'integrate.js', A, '--dry-run')).json?.findings, [...LATER, `${A}: signoff.integration on its main at ${commit}, not before the layer's base ${aSigned}: release-signoff.js and publish.js will stop on it`])
    for (const dry of [['--dry-run'], []]) {
      r = bare(layer, 'release-signoff.js', A, ...dry)
      eq(`release-signoff.js, signoff.integration ${what}${dry}: exit 1, no answer`, [r.status, r.out], [1, ''])
      has(`release-signoff.js, signoff.integration ${what}${dry}: said`, r.err, `${A}: signoff.integration on its main at ${commit}, not before the layer's base ${aSigned}: another release has passed this one; nothing written`)
      unwritten(`release-signoff.js, signoff.integration ${what}${dry}`, passed)
    }
  }
  onA('signoff.integration before the base', {}, { integration: { date: '2026-12-01', commit: aMainOf('rev-list', '--max-parents=0', 'main') } })
  eq('release-signoff.js, signoff.integration before the base: signed off', [ok('release-signoff.js, before the base', bare(layer, 'release-signoff.js', A)).json?.already, aSignoff().integration?.commit], [false, aSigned])
  eq('integrate.js, release-signoff.js: no sources.sh', existsSync(`${root}/sources-sh-called`), false)
  // A base its repository does not have: stopped, nothing written.
  const aBefore = head(A)
  pushed()
  const nowhere = '1'.repeat(40)
  writeFileSync(`${layer}/workspace/bases.json`, JSON.stringify({ ...JSON.parse(taskBases), [A]: nowhere }))
  for (const script of ['integrate.js', 'release-signoff.js']) {
    r = bare(layer, script, A)
    eq(`${script}, a base not in its repository: stopped`, [r.status, r.out], [1, ''])
    has(`${script}, a base not in its repository: said`, r.err, `${A}: the layer's base ${nowhere} not a commit of its repository`)
    unwritten(`${script}, a base not in its repository`, aBefore)
  }
  rmSync(`${layer}/workspace/${A}/test-reports`, { recursive: true, force: true })
  writeFileSync(`${layer}/workspace/bases.json`, taskBases)
  // base-b's dry run: the shared module there already, mod-b, the package;
  // the additional repositories there already.
  const mains = [SHARED, 'pear-full-square/mod-b', 'haiccing/base-b'].map(head)
  pushed()
  const copiesOf = () => [SHARED, 'pear-full-square/mod-b', 'haiccing/base-b', NEW].map(p => [git(`${root}/tree/${p}`, 'status', '--porcelain'), git(`${root}/tree/${p}`, 'rev-parse', 'HEAD') === head(p)])
  const BACK = Array(4).fill(['', true])
  r = ok('push.js base-b --dry-run', bare(layer, 'push.js', 'haiccing/base-b', signed, '--dry-run'))
  eq('base-b in the dry run', [r.json?.modules?.map(a => [a.repo, a.already]), r.json?.also, Boolean(r.json?.pushed?.signoff)], [[[SHARED, true], ['pear-full-square/mod-b', false]], [{ repo: NEW, already: true }, { repo: 'haiccing/base-docs-z', already: true }, { repo: PKG_BUILDER, already: true }], true])
  eq('nothing pushed, each copy back', [[SHARED, 'pear-full-square/mod-b', 'haiccing/base-b'].map(head), pushed(), copiesOf()], [mains, [], BACK])
  // mod-b's main moved on from its base: stopped, named, rebase.js with it,
  // nothing pushed; brought up by rebase.js, in the package's copy, the
  // task's change kept; pushed then, from the new commit.
  const modB = `${b}/modules/pear-full-square/mod-b`
  const modBWork = `${root}/work/pear-full-square/mod-b`
  write(modBWork, { 'README.md': '# mod-b\n' })
  git(modBWork, 'add', '-A')
  git(modBWork, 'commit', '-q', '-m', 'moved on')
  git(modBWork, 'push', '-q', `${root}/origins/pear-full-square/mod-b`, 'main')
  pushed()
  r = bare(layer, 'push.js', 'haiccing/base-b', signed)
  eq('a module moved on: stopped, nothing pushed', [r.status, r.out, pushed()], [1, '', []])
  has('a module moved on: named, with rebase.js', r.err, `pear-full-square/mod-b: its main ${head('pear-full-square/mod-b')} moved on from its base`)
  has('a module moved on: rebase.js', r.err, 'rebase.js pear-full-square/mod-b')
  r = ok('rebase.js mod-b', bare(layer, 'rebase.js', 'pear-full-square/mod-b'))
  eq('rebase.js, a module: main\'s change in the copy, the task\'s kept, its base its main', [r.json?.moved, r.json?.files, read(`${modB}/README.md`), read(`${modB}/index.js`), bases()['pear-full-square/mod-b']], [true, 1, '# mod-b\n', 'export default 1\n', head('pear-full-square/mod-b')])
  // the shared module moved on, in both packages' copies; a conflict in
  // one, nothing written in either.
  const copies = ['haiccing/base-a', 'haiccing/base-b'].map(p => `${layer}/workspace/${p}/${shared}`)
  git(builderWork, 'pull', '-q', `${root}/origins/${SHARED}`, 'main')
  write(builderWork, { 'README.md': '# base-package-builder\n\nA stand-in, moved on again.\n' })
  git(builderWork, 'commit', '-q', '-am', 'moved on again')
  git(builderWork, 'push', '-q', `${root}/origins/${SHARED}`, 'main')
  // its base the pushed commit, as at the next task's update
  writeFileSync(`${layer}/workspace/bases.json`, JSON.stringify({ ...bases(), [SHARED]: git(builderWork, 'rev-parse', 'HEAD^') }, null, 2) + '\n')
  write(copies[1], { 'README.md': '# base-package-builder\n\nSaid otherwise.\n' })
  r = bare(layer, 'rebase.js', SHARED)
  eq('rebase.js, one copy conflicting: stopped, nothing written in either', [r.status, read(`${copies[0]}/README.md`), bases()[SHARED]], [1, '# base-package-builder\n\nA stand-in, moved on.\n', git(builderWork, 'rev-parse', 'HEAD^')])
  write(copies[1], { 'README.md': '# base-package-builder\n\nA stand-in, moved on.\n' })
  ok('rebase.js, the shared module', bare(layer, 'rebase.js', SHARED))
  eq('rebase.js, the shared module: both copies', copies.map(c => read(`${c}/README.md`)), Array(2).fill('# base-package-builder\n\nA stand-in, moved on again.\n'))
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'In push: brought up')
  pushed()
  // broken off after the modules, the package's push refused; its module
  // corrected then: a file changed, or one it added taken away again (the
  // rest of its change there), or put back to its base, stopped, named, no rebase.js; undone, run
  // again: the module there already, the package pushed.
  const bSigned = git(layer, 'rev-parse', 'HEAD')
  const refusing = `${root}/origins/haiccing/base-b/hooks/pre-receive`
  write(`${root}/origins/haiccing/base-b`, { 'hooks/pre-receive': '#!/bin/sh\nexit 1\n' })
  sh(root, 'chmod', ['+x', refusing])
  r = bare(layer, 'push.js', 'haiccing/base-b', bSigned)
  eq('a push broken off after the modules: stopped, mod-b pushed, the package\'s copy back', [r.status, pushed(), copiesOf()[2]], [1, ['pear-full-square/mod-b'], ['', true]])
  rmSync(refusing)
  const PUSHED_B = head('pear-full-square/mod-b')
  for (const [what, file, edit] of [
    ['a file changed', 'index.js', () => write(modB, { 'index.js': 'export default 2\n' })],
    ['a file it added taken away', 'package.json', () => rmSync(`${modB}/package.json`)],
    ['put back to its base', 'index.js, package.json', () => { rmSync(`${modB}/index.js`); rmSync(`${modB}/package.json`) }]
  ]) {
    r = bare(layer, 'push.js', 'haiccing/base-b', corrected(`mod-b corrected, ${what}`, edit))
    eq(`a module corrected after its push, ${what}: stopped, nothing pushed, no rebase.js`, [r.status, r.out, pushed(), r.err.includes('rebase.js')], [1, '', [], false])
    has(`a module corrected after its push, ${what}: said`, r.err, `pear-full-square/mod-b: corrected after its push, its main holding this task's ${PUSHED_B}, the copy changed since (${file})`)
    corrected('undone', () => git(layer, 'checkout', '-q', bSigned, '--', 'workspace/haiccing/base-b'))
  }
  r = ok('push.js base-b', bare(layer, 'push.js', 'haiccing/base-b', bSigned))
  eq('base-b run again: mod-b there, then the package', [r.json?.modules?.map(a => [a.repo, a.already]), pushed(), git(root, '--git-dir', `${root}/origins/pear-full-square/mod-b`, 'rev-parse', 'main^{tree}')], [[['pear-full-square/mod-b', true]], ['haiccing/base-b'], git(layer, 'rev-parse', `HEAD:workspace/haiccing/base-b/modules/pear-full-square/mod-b`)])

  // mod-b moved on by another after the push, this copy in it: there already.
  git(modBWork, 'pull', '-q', `${root}/origins/pear-full-square/mod-b`, 'main')
  write(modBWork, { 'NOTES.md': '# Notes\n' })
  git(modBWork, 'add', '-A')
  git(modBWork, 'commit', '-q', '-m', 'another\'s')
  git(modBWork, 'push', '-q', `${root}/origins/pear-full-square/mod-b`, 'main')
  pushed()
  r = ok('push.js base-b again', bare(layer, 'push.js', 'haiccing/base-b', bSigned))
  eq('base-b again, mod-b moved on with this copy in it: all there', [r.json?.modules, r.json?.pushed?.already, pushed()], [[{ repo: 'pear-full-square/mod-b', already: true }], true, []])

  // base-c: its base folders changed in the task, a file changed, one
  // added, one removed; the folder it owns, in its base too, and its root's
  // files left alone. The dry run; the base package's main moved on,
  // stopped, no rebase.js named; undone, pushed before the package; again.
  write(c, { 'docs/guide.md': '# Guide, by the task\n', 'docs/more.md': '# More\n', 'own/notes.md': 'its own, changed\n', 'README.md': '# base-c, changed\n' })
  rmSync(`${c}/lib/x.js`)
  write(c, { 'lib/y.js': 'export default 2\n' })
  // A file whose exec bit alone changed: one of its own, one of a base
  // folder (a builder that compares the bit), and one of a module it
  // carries, mod-a as its main is, nothing else of it changed.
  const MOD = 'pear-full-square/mod-a'
  const modA = `${c}/modules/${MOD}`
  git(root, 'clone', '-q', `${root}/origins/${MOD}`, modA)
  rmSync(`${modA}/.git`, { recursive: true, force: true })
  writeFileSync(`${layer}/workspace/bases.json`, JSON.stringify({ ...bases(), [MOD]: head(MOD) }, null, 2) + '\n')
  sh(c, 'chmod', ['+x', 'LICENSE', 'lib/run.sh', `modules/${MOD}/index.js`])
  const { filesOf } = await import(`${BUILDER_COPY}/lib/generic.js`)
  const bits = filesOf(`${c}/lib`)['run.sh'].exec === true
  if (!bits) console.log('packages: a base folder\'s exec bit not checked, the builder module without it (CPI_BUILDER)')
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'base-c changed')
  const cSigned = git(layer, 'rev-parse', 'HEAD')
  const rootMain = head(ROOT)
  // without its signoff: refused with the checks, nothing pushed.
  const cJson = read(`${c}/package.json`)
  r = bare(layer, 'push.js', 'haiccing/base-c', corrected('base-c without its signoff', () => write(c, { 'package.json': JSON.stringify({ ...JSON.parse(cJson), signoff: undefined }, null, 2) + '\n' })))
  eq('a package without its signoff: refused, nothing pushed', [r.status, r.out, pushed()], [1, '', []])
  has('a package without its signoff, said', r.err, 'haiccing/base-c: its package.json has no signoff.package to write')
  corrected('its signoff back', () => write(c, { 'package.json': cJson }))
  r = ok('push.js base-c --dry-run', bare(layer, 'push.js', 'haiccing/base-c', cSigned, '--dry-run'))
  eq('base-c in the dry run: its base package, nothing pushed, its copy back', [[r.json?.base?.repo, r.json?.base?.already], r.json?.modules?.map(a => [a.repo, a.already]), pushed(), git(`${root}/tree/${ROOT}`, 'rev-parse', 'HEAD'), git(`${root}/tree/${ROOT}`, 'status', '--porcelain')], [[ROOT, false], [[MOD, false]], [], rootMain, ''])
  // mod-a moved on, without the bit: not taken as there already.
  const modAMain = head(MOD)
  git(modAWork, 'commit', '-q', '--allow-empty', '-m', 'moved on again')
  git(modAWork, 'push', '-q', `${root}/origins/${MOD}`, 'main')
  pushed()
  r = bare(layer, 'push.js', 'haiccing/base-c', cSigned)
  eq('a module moved on, its copy\'s exec bit alone changed: stopped, nothing pushed', [r.status, r.out, pushed()], [1, '', []])
  has('a module moved on, its copy\'s exec bit alone changed: rebase.js', r.err, `rebase.js ${MOD}`)
  git(modAWork, 'push', '-q', '-f', `${root}/origins/${MOD}`, 'HEAD^:main')
  git(`${root}/tree/${MOD}`, 'reset', '-q', '--hard', modAMain)
  pushed()
  git(rootWork, 'commit', '-q', '--allow-empty', '-m', 'moved on again')
  git(rootWork, 'push', '-q', `${root}/origins/${ROOT}`, 'main')
  pushed()
  r = bare(layer, 'push.js', 'haiccing/base-c', cSigned)
  eq('the base package moved on: stopped, nothing pushed', [r.status, r.out, pushed(), r.err.includes('rebase.js')], [1, '', [], false])
  has('the base package moved on: named', r.err, `${ROOT}: its main ${head(ROOT)} moved on from its base ${rootMain}; the package's base folders changed in the task: a merge, the task leader's`)
  git(rootWork, 'push', '-q', '-f', `${root}/origins/${ROOT}`, 'HEAD^:main')
  git(`${root}/tree/${ROOT}`, 'reset', '-q', '--hard', rootMain)
  pushed()
  r = ok('push.js base-c', bare(layer, 'push.js', 'haiccing/base-c', cSigned))
  const rootOf = (...a) => git(root, '--git-dir', `${root}/origins/${ROOT}`, ...a)
  eq('base-c pushed: its base package, then itself', [r.json?.base, pushed()], [{ repo: ROOT, commit: head(ROOT), already: false }, [MOD, ROOT, 'haiccing/base-c']])
  eq('a module\'s file, its exec bit alone changed: pushed, nothing else', [modeOf(MOD, 'index.js'), git(root, '--git-dir', `${root}/origins/${MOD}`, 'diff', '--name-status', modAMain, 'main')], ['100755', 'M\tindex.js'])
  eq('the package\'s file, a base folder\'s: pushed', [modeOf('haiccing/base-c', 'LICENSE'), modeOf(ROOT, 'lib/run.sh')], ['100755', bits ? '100755' : '100644'])
  eq('the base package: its folders the package\'s, what the package owns and its root\'s files its own', [rootOf('diff', '--name-status', rootMain, 'main').split('\n'), rootOf('show', 'main:docs/guide.md'), rootOf('show', 'main:own/base.md'), rootOf('show', 'main:README.md')], [['M\tdocs/guide.md', 'A\tdocs/more.md', ...(bits ? ['M\tlib/run.sh'] : []), 'D\tlib/x.js', 'A\tlib/y.js'], '# Guide, by the task', 'the base\'s own', '# base-root'])
  r = ok('push.js base-c again', bare(layer, 'push.js', 'haiccing/base-c', cSigned))
  eq('base-c again: there already, nothing pushed', [r.json?.base, r.json?.modules, r.json?.pushed?.already, pushed()], [{ repo: ROOT, already: true }, [{ repo: MOD, already: true }], true, []])
  // corrected after its push: a page changed, or one it added taken away.
  const PUSHED_C = git(root, '--git-dir', `${root}/origins/haiccing/base-c`, 'rev-parse', 'main^')
  for (const [file, edit] of [['README.md', () => write(c, { 'README.md': '# base-c, corrected\n' })], ['docs/more.md', () => rmSync(`${c}/docs/more.md`)]]) {
    r = bare(layer, 'push.js', 'haiccing/base-c', corrected('base-c corrected', edit))
    eq(`the package corrected after its push, ${file}: stopped, nothing pushed`, [r.status, r.out, pushed()], [1, '', []])
    if (!/haiccing\/base-c: corrected after its push, its main holding this task's [0-9a-f]{40}\^?, the copy changed since/.test(r.err) || !r.err.includes(PUSHED_C) || !r.err.includes(`(${file})`)) fail(`the package corrected after its push, ${file}, said: ${r.err}`)
    corrected('undone', () => git(layer, 'checkout', '-q', cSigned, '--', 'workspace/haiccing/base-c'))
  }

  // The base package an additional repository too, and two packages more on
  // it: base-d, its base folders changed, a folder added, and base-e, its
  // base folders as the base's. base-d's push broken off after the base
  // package's two commits; its base folders corrected then, a folder they
  // added taken away whole or put back to their base, stopped, named;
  // base-e pushed, base-d's push not stopping it; base-d run again.
  const [D, E] = ['haiccing/base-d', 'haiccing/base-e']
  const d = `${layer}/workspace/${D}`
  // its base its main, as at the next task's update
  writeFileSync(`${layer}/workspace/bases.json`, JSON.stringify({ ...bases(), [ROOT]: head(ROOT) }, null, 2) + '\n')
  ok('setup.js --also the base package', bare(layer, 'setup.js', ROOT, '--also'))
  for (const p of [D, E]) {
    origin(p, { LICENSE, 'README.md': `# ${p}\n`, 'package.json': JSON.stringify({ name: p.split('/')[1], base: ROOT, owns: ['own'], status: 'active', signoff: { package: null, integration: null, regression: null } }, null, 2) + '\n' })
    recorded(p)
    ok(`setup.js ${p}`, bare(layer, 'setup.js', p))
    ok(`update.js ${p}`, bare(layer, 'update.js', p))
  }
  const dSet = corrected('base-d and base-e set up', () => {})
  // the additional repository's copy changes docs/more.md, base-d the same,
  // base-e, its base folders unchanged, not, and adds docs/apart/, a folder
  // neither carries: both stay on its main through each push
  const SAID = '# More, by the base\n'
  const kept = () => [rootOf('show', 'main:docs/more.md'), rootOf('show', 'main:docs/apart/b.md')]
  const KEPT = [SAID.trim(), '# B']
  const dSigned = corrected('base-d changed', () => {
    write(d, { 'docs/guide.md': '# Guide, by base-d\n', 'docs/deep/a.md': '# A\n', 'docs/more.md': SAID })
    for (const p of [D, E]) write(`${layer}/workspace/${p}`, { 'README.md': `# ${p}, changed\n` })
    write(`${layer}/workspace/also/${ROOT}`, { 'README.md': '# base-root, changed\n', 'own/base.md': 'the base\'s own, changed\n', 'docs/more.md': SAID, 'docs/apart/b.md': '# B\n' })
  })
  pushed()
  // the additional repository's copy changing or removing a base-folder file
  // base-d holds otherwise, its base folders changed: stopped, named, nothing pushed; a page's
  // ## See also alone, or the same change in both: passed, and so, above,
  // a file in the folder base-d owns or in one it does not carry.
  const alsoRoot = `${layer}/workspace/also/${ROOT}`
  const AGAIN = '# More, by the base, again\n'
  for (const [what, passes, edit] of [
    ['changed', false, () => write(alsoRoot, { 'docs/more.md': AGAIN })],
    ['removed', false, () => rmSync(`${alsoRoot}/docs/more.md`)],
    ['its See also alone', true, () => write(alsoRoot, { 'docs/README.md': '# docs/\n\n## See also\n\n- [Guide](guide.md)\n' })],
    ['the same in both', true, () => { for (const at of [alsoRoot, d]) write(at, { 'docs/more.md': AGAIN }) }]
  ]) {
    r = bare(layer, 'push.js', D, corrected(`the base package's docs/, ${what}`, edit), ...(passes ? ['--dry-run'] : []))
    if (passes) eq(`a base-folder file the additional repository changed, ${what}: passed`, [r.status, r.json?.also?.find(a => a.repo === ROOT)?.already, r.json?.base?.already, pushed()], [0, false, false, []])
    else {
      eq(`a base-folder file the additional repository ${what}, the package not: stopped, nothing pushed`, [r.status, r.out, pushed()], [1, '', []])
      has(`a base-folder file the additional repository ${what}: said`, r.err, `${ROOT}: changed as an additional repository in base folders ${D} holds otherwise (docs/more.md)`)
    }
    corrected('undone', () => git(layer, 'checkout', '-q', dSigned, '--', 'workspace'))
  }
  write(`${root}/origins/${D}`, { 'hooks/pre-receive': '#!/bin/sh\nexit 1\n' })
  sh(root, 'chmod', ['+x', `${root}/origins/${D}/hooks/pre-receive`])
  r = bare(layer, 'push.js', D, dSigned)
  eq('base-d broken off after its base package: that one pushed twice, each commit its own subject', [r.status, pushed(), rootOf('log', '-2', '--format=%s', 'main').split('\n')], [1, [ROOT, ROOT], [`x: base folders of ${D}, from engineering-cpi task/x at ${dSigned}`, `x: info, from engineering-cpi task/x at ${dSigned}`]])
  rmSync(`${root}/origins/${D}/hooks/pre-receive`)
  eq('base-d\'s push: the additional repository\'s change kept, in a folder base-d does not carry too', kept(), KEPT)
  const PUSHED_D = head(ROOT)
  for (const [what, files, edit] of [
    ['a file changed', 'docs/guide.md', () => write(d, { 'docs/guide.md': '# Guide, corrected\n' })],
    ['a folder they added taken away', 'docs/deep/a.md', () => rmSync(`${d}/docs/deep`, { recursive: true })],
    ['put back to their base', 'docs/deep/a.md, docs/guide.md, docs/more.md', () => { rmSync(`${d}/docs/deep`, { recursive: true }); git(layer, 'checkout', '-q', dSet, '--', `workspace/${D}/docs`) }]
  ]) {
    r = bare(layer, 'push.js', D, corrected(`base-d's base folders corrected, ${what}`, edit))
    eq(`base folders corrected after their push, ${what}: stopped, nothing pushed, no rebase.js`, [r.status, r.out, pushed(), r.err.includes('rebase.js')], [1, '', [], false])
    has(`base folders corrected after their push, ${what}: said`, r.err, `${ROOT}: ${D}'s base folders corrected after their push, its main holding this task's ${PUSHED_D}, the copy changed since (${files})`)
    corrected('undone', () => git(layer, 'checkout', '-q', dSigned, '--', `workspace/${D}`))
  }
  r = ok('push.js base-e', bare(layer, 'push.js', E, dSigned))
  eq('base-e, its base folders as the base\'s, base-d\'s pushed there: pushed', [r.json?.base, r.json?.also?.find(a => a.repo === ROOT), pushed()], [undefined, { repo: ROOT, already: true }, [E]])
  eq('base-e, its base folders unchanged, a file of them the additional repository\'s change: pushed, that change kept', [kept(), read(`${layer}/workspace/${E}/docs/more.md`)], [KEPT, '# More\n'])
  r = ok('push.js base-d run again', bare(layer, 'push.js', D, dSigned))
  eq('base-d run again, nothing changed: its base package there, then the package', [r.json?.base, r.json?.also?.every(a => a.already), pushed()], [{ repo: ROOT, already: true }, true, [D]])

  const liveNow = checkout()
  // lib/repos.js on a repository with no commit: a child script takes its
  // empty clone (copyOf), commits in it, then exits.
  const EMPTY = 'haiccing/base-docs-empty'
  const emptyCopy = `${root}/tree/${EMPTY}`
  writeFileSync(`${cpi}/scripts/child.js`, "import process from 'bare-process'\nimport { writeFileSync } from 'bare-fs'\nimport { spawnSync } from 'bare-subprocess'\nimport { copyOf } from './lib/repos.js'\nconst at = copyOf(process.argv[2])\nwriteFileSync(`${at}/a.md`, '# a\\n')\nspawnSync('git', ['-C', at, 'add', '-A'])\nspawnSync('git', ['-C', at, 'commit', '-q', '-m', 'a'])\nif (process.argv[3] === 'throw') { writeFileSync(`${at}/untracked.md`, '# u\\n'); throw new Error('broken') }\nprocess.exit(Number(process.argv[3]))\n")
  r = bare(root, 'child.js', EMPTY, '1')
  eq('a run stopping: its exit', r.status, 1)
  eq('a run stopping: the copy empty again', [unborn(emptyCopy), readdirSync(emptyCopy), git(emptyCopy, 'status', '--porcelain')], [true, ['.git'], ''])
  r = bare(root, 'child.js', EMPTY, 'throw')
  eq('a throw nothing caught: not ended, said as Bare says it', [r.status === 0, r.err.includes('Uncaught Error: broken')], [false, true])
  eq('a throw nothing caught: the copy empty again', [unborn(emptyCopy), readdirSync(emptyCopy), git(emptyCopy, 'status', '--porcelain')], [true, ['.git'], ''])
  r = ok('a run ending: a commit left', bare(root, 'child.js', EMPTY, '0'))
  eq('its commit left', unborn(emptyCopy), false)
  r = bare(root, 'child.js', EMPTY, '0')
  if (r.status !== 1) fail(`copyOf, a commit not on GitHub: exit ${r.status}, not 1 (${r.err})`)
  else has('copyOf, a commit not on GitHub, said', r.err, `${EMPTY} (${emptyCopy}): commits not on GitHub; not touched`)
  // copyOf on CPI itself: stopped, its checkout, a change in it, untouched.
  r = bare(root, 'child.js', CPI, '0')
  eq('copyOf on CPI: stopped, its checkout untouched', [r.status, r.err, checkout()], [1, `${CPI} (${cpi}): CPI, its place the live checkout, no copy to write in; not touched`, liveNow])
  eq('never reset', [unborn(emptyCopy), git(emptyCopy, 'status', '--porcelain'), git(root, 'ls-remote', `${root}/origins/${EMPTY}`)], [false, '', ''])
  // A sign-off written (lib/signoff.js), another's push reaching its origin
  // just before its own: stopped, nothing merged nor forced, the copy back
  // where it was; run again, written on the other's commit, pushed.
  writeFileSync(`${cpi}/scripts/sign.js`, `import { copyOf } from './lib/repos.js'\nimport { pushSignoff } from './lib/signoff.js'\nconsole.log(JSON.stringify(pushSignoff({ at: copyOf('${E}'), key: 'integration', value: { commit: 'x' }, message: 'signed', dry: false })))\n`)
  const eCopy = `${root}/tree/${E}`
  const eWork = `${root}/work/${E}`
  const eMain = head(E)
  git(eWork, 'pull', '-q', `${root}/origins/${E}`, 'main')
  write(eWork, { 'NOTES.md': '# Notes\n' })
  git(eWork, 'add', '-A')
  git(eWork, 'commit', '-q', '-m', 'another\'s')
  const theirs = git(eWork, 'rev-parse', 'HEAD')
  write(eCopy, { '.git/hooks/pre-push': `#!/bin/sh\nunset GIT_DIR\nexec git -C "${eWork}" push -q "${root}/origins/${E}" HEAD:main\n` })
  sh(eCopy, 'chmod', ['+x', '.git/hooks/pre-push'])
  r = bare(root, 'sign.js')
  rmSync(`${eCopy}/.git/hooks/pre-push`)
  eq('a sign-off\'s push refused: stopped, its origin the other\'s, the copy back where it was', [r.status, r.out, head(E), git(eCopy, 'rev-parse', 'HEAD'), git(eCopy, 'status', '--porcelain')], [1, '', theirs, eMain, ''])
  has('a sign-off\'s push refused: said', r.err, `${eCopy}: the push refused; stopped, nothing merged`)
  r = ok('a sign-off run again', bare(root, 'sign.js'))
  eq('a sign-off run again: on the other\'s commit, pushed', [r.json, git(root, '--git-dir', `${root}/origins/${E}`, 'rev-parse', 'main^')], [head(E), theirs])
  // A file there that git ignores: kept by a run that stops, its own writes
  // gone; main no longer ignoring it, or git told not to say what is
  // untracked: stopped, the file kept.
  const gitignore = (text, message) => {
    git(eWork, 'pull', '-q', `${root}/origins/${E}`, 'main')
    write(eWork, { '.gitignore': text })
    git(eWork, 'add', '-A')
    git(eWork, 'commit', '-q', '-m', message)
    git(eWork, 'push', '-q', `${root}/origins/${E}`, 'HEAD:main')
  }
  gitignore('mine.md\n', 'mine.md ignored')
  git(eCopy, 'pull', '-q', '--ff-only', 'origin', 'main')
  write(eCopy, { 'mine.md': '# Mine\n' })
  const mine = () => [read(`${eCopy}/mine.md`), existsSync(`${eCopy}/a.md`), existsSync(`${eCopy}/untracked.md`)]
  const KEPT_MINE = ['# Mine\n', false, false]
  for (const how of ['1', 'throw']) {
    r = bare(root, 'child.js', E, how)
    eq(`an ignored file, a run ended by ${how}: kept, the run's own gone`, [r.status === 0, mine(), git(eCopy, 'status', '--porcelain'), git(eCopy, 'rev-parse', 'HEAD')], [false, KEPT_MINE, '', head(E)])
  }
  gitignore('other.md\n', 'mine.md ignored no more')
  r = bare(root, 'child.js', E, 'throw')
  eq('a file main ignores no more: stopped, kept', [r.status, r.err, mine()], [1, `${E} (${eCopy}): files its main ignores no more; not touched`, KEPT_MINE])
  git(eCopy, 'config', 'status.showUntrackedFiles', 'no')
  r = bare(root, 'child.js', E, 'throw')
  eq('an untracked file, git told not to say it: stopped, kept', [r.status, r.err, mine()], [1, `${E} (${eCopy}): local changes; not touched`, KEPT_MINE])
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `packages: ${failures.length} failed` : 'packages: ok')
if (failures.length) Bare.exit(1)
