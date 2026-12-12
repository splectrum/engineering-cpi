// A task of two packages, on a stand-in layer, run from a scratch CPI in
// local's tree (test/cpi.js), every repository a scratch one: GitHub's
// URLs read as a folder of bare repositories (git's url.<base>.insteadOf).
// The repositories: haiccing/base-a, a package carrying
// pear-full-square/base-package-builder (a stand-in builder, its
// package-test.js writing a passing report), its principal; haiccing/base-b,
// a new package, empty but its LICENSE; pear-full-square/mod-b, its
// principal to be, empty but its LICENSE; haiccing/base-docs-z, info.
// setup.js: both packages set up, a run each, their bases recorded, the
// ignore line once; the shared module refused as an additional repository,
// the info one set up --also. update.js: base-b, no modules/, nothing;
// base-a, its moved-on module replaced, its base its main. base-b made in
// the task (a clone of base-a's module, its principal added): update.js
// --bases, its principal at its main, the shared module's base kept, run
// again nothing. test.js: each package, a run each, its report's totals;
// base-b's copy of the shared module made different, refused, both named.
// push.js: base-b before base-a refused (code in a module not its
// principal); base-a pushed (its module, its change, the additional
// repository with it); base-b's dry run then: the shared module already
// its main, skipped, its principal and the package pushed in the dry run,
// the additional repository there already; every copy back after it.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/packages.test.js   (from scripts/; CPI_MODULE: test/cpi.js)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, existsSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { scratchCpi } from './cpi.js'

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
  'package-test.js': "import { writeFileSync, mkdirSync } from 'bare-fs'\nconst pkg = Bare.argv[2]\nmkdirSync(`${pkg}/test-reports`, { recursive: true })\nwriteFileSync(`${pkg}/test-reports/full.json`, JSON.stringify({ ok: true, units: [{ unit: 'stand-in', ok: true, tests: { passed: 1, total: 1 }, asserts: { passed: 2, total: 2 } }] }))\nconsole.log(JSON.stringify({ package: pkg, report: 'full', ok: true, content: 'stand-in' }))\n",
  LICENSE
}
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
  origin('haiccing/base-a', { LICENSE, 'README.md': '# base-a\n', 'package.json': pkgJson('base-a', ['pear-full-square/base-package-builder'], ['pear-full-square/base-package-builder']), ...Object.fromEntries(Object.entries(BUILDER).map(([p, t]) => [`modules/pear-full-square/base-package-builder/${p}`, t])) })
  origin('haiccing/base-b', { LICENSE })
  origin('haiccing/base-docs-z', { LICENSE, 'README.md': '# base-docs-z\n' })

  // Local's tree, CPI a scratch one in it; the layer.
  const cpi = scratchCpi(`${root}/tree/splectrum/engineering-cpi`)
  const bare = (cwd, name, ...args) => {
    const r = spawnSync(process.execPath, [`${cpi}/scripts/${name}`, ...args], { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    let j = null
    try { j = JSON.parse(out.split('\n').at(-1)) } catch {}
    return { status: r.status, out, err: String(r.stderr).trim(), json: j }
  }
  const ok = (what, r) => { if (r.status !== 0) fail(`${what}: exit ${r.status}, ${r.err || r.out}`); return r }
  const layer = `${root}/layer`
  git(root, 'init', '-q', '-b', 'task/x', layer)
  write(layer, { 'steps.md': '# Steps\n\n- 6. [C cloud] Workspace setup: the packages (`setup.js`)\n', 'steps.jsonl': '', '.gitignore': read(new URL('../../model-task/.gitignore', import.meta.url).pathname) })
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
  ok('setup.js --also base-docs-z', bare(layer, 'setup.js', 'haiccing/base-docs-z', '--also'))

  // update.js: base-b, no modules/, nothing; the builder moved on, base-a's
  // copy replaced, its base its main.
  r = ok('update.js base-b', bare(layer, 'update.js', 'haiccing/base-b'))
  eq('base-b: no modules, nothing', [r.json?.modules, r.json?.moved], [0, []])
  write(builderWork, { 'README.md': '# base-package-builder\n\nA stand-in, moved on.\n' })
  git(builderWork, 'commit', '-q', '-am', 'moved on')
  git(builderWork, 'push', '-q', `${root}/origins/pear-full-square/base-package-builder`, 'main')
  const builderMain = head('pear-full-square/base-package-builder')
  r = ok('update.js base-a', bare(layer, 'update.js', 'haiccing/base-a'))
  eq('base-a: the builder moved on, replaced', [r.json?.moved?.map(m => m.module), read(`${layer}/workspace/haiccing/base-a/modules/pear-full-square/base-package-builder/README.md`), bases()['pear-full-square/base-package-builder']], [['pear-full-square/base-package-builder'], '# base-package-builder\n\nA stand-in, moved on.\n', builderMain])
  if (builderFirst === builderMain) fail('the builder did not move on')
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'set up')

  // base-b made in the task: base-a's module copied in, its principal
  // added; update.js --bases: its principal at its main, the shared kept.
  const b = `${layer}/workspace/haiccing/base-b`
  sh(root, 'cp', ['-a', `${layer}/workspace/haiccing/base-a/modules`, `${b}/modules`])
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

  // test.js: each package, a run each.
  for (const p of ['haiccing/base-a', 'haiccing/base-b']) {
    r = ok(`test.js ${p}`, bare(layer, 'test.js', p))
    eq(`test.js ${p}, its totals`, [r.json?.package, r.json?.ok, r.json?.units, r.json?.tests, r.json?.asserts], [p, true, 1, '1/1', '2/2'])
  }
  // base-b's copy of the shared module different: refused, both named.
  write(`${b}/${shared}`, { 'index.js': 'export const changed = false\n' })
  r = bare(layer, 'test.js', 'haiccing/base-b')
  if (r.status !== 1) fail(`test.js, the copies unequal: exit ${r.status}, not 1 (${r.err})`)
  else has('test.js, the copies unequal, named', r.err, 'haiccing/base-b: module copies not equal across the task\'s packages: pear-full-square/base-package-builder (haiccing/base-a)')
  write(`${b}/${shared}`, { 'index.js': 'export const changed = true\n' })
  rmSync(`${layer}/workspace/haiccing/base-a/test-reports`, { recursive: true, force: true })
  rmSync(`${b}/test-reports`, { recursive: true, force: true })
  git(layer, 'add', '-A')
  git(layer, 'commit', '-q', '-m', 'Step 11: signed off')
  const signed = git(layer, 'rev-parse', 'HEAD')

  // push.js: base-b first refused, the shared module not its principal.
  r = bare(layer, 'push.js', 'haiccing/base-b', signed, '--dry-run')
  if (r.status !== 1) fail(`push.js base-b first: exit ${r.status}, not 1 (${r.err})`)
  else has('push.js base-b first, refused', r.err, 'pear-full-square/base-package-builder: code changed in a module not the package\'s principal')
  // base-a pushed: its module, its change, the additional repository.
  r = ok('push.js base-a', bare(layer, 'push.js', 'haiccing/base-a', signed))
  eq('base-a pushed', [r.json?.modules?.map(m => m.module), r.json?.also?.map(a => [a.repo, a.already]), Boolean(r.json?.pushed?.signoff)], [['pear-full-square/base-package-builder'], [['haiccing/base-docs-z', false]], true])
  eq('the shared module\'s main the copy', git(root, '--git-dir', `${root}/origins/pear-full-square/base-package-builder`, 'show', 'main:index.js'), 'export const changed = true')
  // base-b's dry run: the shared module already its main, skipped; its
  // principal pushed, the package; the additional repository there already.
  const mains = ['pear-full-square/mod-b', 'haiccing/base-b'].map(head)
  r = ok('push.js base-b --dry-run', bare(layer, 'push.js', 'haiccing/base-b', signed, '--dry-run'))
  eq('base-b in the dry run', [r.json?.modules?.map(m => m.module), r.json?.also, Boolean(r.json?.pushed?.signoff)], [['pear-full-square/mod-b'], [{ repo: 'haiccing/base-docs-z', already: true }], true])
  eq('nothing pushed, each copy back', [['pear-full-square/mod-b', 'haiccing/base-b'].map(head), ['pear-full-square/mod-b', 'haiccing/base-b'].map(p => git(`${root}/tree/${p}`, 'status', '--porcelain'))], [mains, ['', '']])
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `packages: ${failures.length} failed` : 'packages: ok')
if (failures.length) Bare.exit(1)
