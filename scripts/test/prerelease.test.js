// lib/prerelease.js's workspaceRoot and preRelease on planning's ground, on
// a scratch CPI of its own (these scripts copied, its own list and sources/:
// never the real one, nor test/cpi.js's links to it) and a scratch layer; no
// network, no npm (a stand-in first on PATH recording a call).
// The list: dep-a (npm), dep-own (github:test-org/dep-own, an own
// third-party repository). The root, sources/code/, as planning's sources
// update leaves it: two modules, pear-full-square/mod-x (declaring both,
// dep-own github:) and a stand-in builder, pear-full-square/base-package-
// builder; node_modules/ dep-a, dep-own (its nested node_modules/dep-n, a
// dependency as npm resolved it) and the modules' name links (relative).
// The layer: haiccing/base-a, its base folder dispatcher/, carrying mod-x
// (its copy changed), haiccing/base-b carrying the builder module (the
// task's copy, changed).
// Without a layer copy of dep-own: node_modules/ a link to the root's, as
// it is. With one (workspace/also/test-org/dep-own, changed there, its
// package.json's files naming index.js, a test/ and an extra file beside):
// node_modules/ a real folder, the root's copied in, dep-a the root's,
// dep-own the layer's copy packed (index.js and package.json, the rest
// left out), its nested node_modules/ the root's kept, the name links
// absolute to sources/code/'s clones. Either way: workspace/package.json
// the root's, its workspaces the task's; mod-x base-a's copy, the builder
// module the root's clone (base-b's copy base-b's alone); no lockfile;
// sources/ untouched, its every file, link and byte; npm never called. Then
// the real released builder's bundle (sources/release/, read only), its
// package/assemble over base-a with the overlaid root: its third-party.json
// records dep-own from GitHub, its node_modules/ carrying the layer's copy.
// base-b's root: its own builder copy.
// preRelease, each builder a stand-in recording what it is asked: the
// released one a bundle in the scratch sources/release/, its
// package/assemble putting the root's modules into the package, as the real
// one; the task's haiccing/base-package-builder's main.js, which does not
// start before its assembly. Without the builder package in the task, the
// released bundle; with it, its main.js, assembled first from its own root,
// its module change still there after base-a's pre-release. The outcome, a
// passed report of the same content in place before each: passed; not passed
// (the answer ok; a report naming another content, or an answer not ok
// over a passed one, too); refused, the bundle there before it not taken
// as its own (the task's
// builder's assembly too, stopped); broken off before its start; broken off
// once started, with an answer or none. A changed run: --changed asked with
// the scratch release, its report read from build/, the package's last one
// as it was, also when it broke off, its report cut off, or the script
// killed in it; a builder ignoring the flag, or a
// package without a release, read as full, its report new by its bytes. A
// report cut off none, in a full run too. A failure told by its test: only
// judged ones, no verdict apart, listed; a functional one, alone or beside
// them, a judged unit with no result, a test of it with none, a run with no
// unit, each none; a judged report whose bundle does not hold it, refused
// after it was written or its content changed, none, either builder's answer.
// A list naming an entry twice: stopped, named.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/prerelease.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync, lstatSync, readlinkSync, symlinkSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import Bundle from 'bare-bundle'
import { SCRIPTS } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }
const has = (what, text, part) => { if (!String(text).includes(part)) fail(`${what}: "${String(text).trim()}" without "${part}"`) }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/prerelease-test-`)
const env = {
  ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])),
  PATH: `${root}/bin:${process.env.PATH}`
}
const sh = (cwd, cmd, args) => {
  const r = spawnSync(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${String(r.stderr).trim()}`)
  return String(r.stdout).trim()
}
const write = (dir, files) => { for (const [p, t] of Object.entries(files)) { mkdirSync(`${dir}/${p}`.slice(0, `${dir}/${p}`.lastIndexOf('/')), { recursive: true }); writeFileSync(`${dir}/${p}`, t) } }
const read = f => readFileSync(f, 'utf8')
const json = f => JSON.parse(read(f))
const RELEASED = new URL('../../sources/release/haiccing/base-package-builder.bundle', import.meta.url).pathname
const pj = (name, extra = {}) => JSON.stringify({ name, version: '0.0.0-development', main: 'index.js', license: 'MIT', ...extra }, null, 2) + '\n'

try {
  // npm, a stand-in: a call recorded.
  write(root, { 'bin/npm': `#!/bin/sh\necho "$*" >> "${root}/npm-called"\nexit 1\n` })
  sh(root, 'chmod', ['+x', `${root}/bin/npm`])

  // The scratch CPI: these scripts, its list; its sources/: the root.
  const cpi = `${root}/cpi`
  mkdirSync(cpi)
  sh(root, 'cp', ['-a', SCRIPTS, `${cpi}/scripts`])
  const LIST = `${cpi}/scripts/third-party.json`
  const list = { 'dep-a': 'latest', 'dep-own': 'github:test-org/dep-own' }
  writeFileSync(LIST, JSON.stringify({ dependencies: list }, null, 2) + '\n')
  const sources = `${cpi}/sources`
  const code = `${sources}/code`
  const MODX = { dependencies: { 'dep-a': 'latest', 'dep-own': 'github:test-org/dep-own' } }
  write(code, {
    'package.json': JSON.stringify({ name: 'cpi-sources-code', private: true, workspaces: ['pear-full-square/base-package-builder', 'pear-full-square/mod-x'], dependencies: list, assemble: { omit: [], platforms: ['linux-x64'] } }, null, 2) + '\n',
    'pear-full-square/mod-x/package.json': JSON.stringify({ name: 'mod-x', type: 'module', ...MODX }, null, 2) + '\n',
    'pear-full-square/mod-x/index.js': "import a from 'dep-a'\nimport o from 'dep-own'\nexport default [a, o]\n",
    'pear-full-square/base-package-builder/package.json': JSON.stringify({ name: 'base-package-builder', type: 'module' }, null, 2) + '\n',
    'pear-full-square/base-package-builder/index.js': "export default 'the clone'\n",
    'node_modules/dep-a/package.json': pj('dep-a'),
    'node_modules/dep-a/index.js': "module.exports = 'dep-a, the root'\n",
    'node_modules/dep-own/package.json': pj('dep-own', { files: ['index.js'], dependencies: { 'dep-n': '^1.0.0' } }),
    'node_modules/dep-own/index.js': "module.exports = 'dep-own, the root'\n",
    'node_modules/dep-own/node_modules/dep-n/package.json': pj('dep-n'),
    'node_modules/dep-own/node_modules/dep-n/index.js': "module.exports = 'dep-n 1'\n"
  })
  symlinkSync('../pear-full-square/mod-x', `${code}/node_modules/mod-x`)
  symlinkSync('../pear-full-square/base-package-builder', `${code}/node_modules/base-package-builder`)
  const listing = () => sh(sources, 'sh', ['-c', 'find . | sort | while read f; do if [ -L "$f" ]; then echo "$f -> $(readlink "$f")"; elif [ -f "$f" ]; then echo "$f $(sha256sum < "$f")"; else echo "$f/"; fi; done'])
  const before = listing()

  // The layer: base-a carrying mod-x, base-b the builder.
  const layer = `${root}/layer`
  const work = `${layer}/workspace`
  const pkgJson = (name, modules) => JSON.stringify({ name, modules, status: 'active' }, null, 2) + '\n'
  write(work, {
    'haiccing/base-a/package.json': pkgJson('base-a', ['pear-full-square/mod-x']),
    'haiccing/base-a/dispatcher/main.js': '// the dispatcher\n',
    'haiccing/base-a/modules/pear-full-square/mod-x/package.json': JSON.stringify({ name: 'mod-x', type: 'module', ...MODX }, null, 2) + '\n',
    'haiccing/base-a/modules/pear-full-square/mod-x/index.js': "import a from 'dep-a'\nimport o from 'dep-own'\nexport default [a, o, 'base-a']\n",
    'haiccing/base-b/package.json': pkgJson('base-b', ['pear-full-square/base-package-builder']),
    'haiccing/base-b/modules/pear-full-square/base-package-builder/package.json': JSON.stringify({ name: 'base-package-builder', type: 'module' }, null, 2) + '\n',
    'haiccing/base-b/modules/pear-full-square/base-package-builder/index.js': "export default 'the task copy'\n"
  })
  const runner = `${root}/root.mjs`
  writeFileSync(runner, `import { workspaceRoot } from '${cpi}/scripts/lib/prerelease.js'\nconsole.log(workspaceRoot(Bare.argv[2]))\n`)
  const wsRoot = name => {
    const r = spawnSync(process.execPath, [runner, name], { cwd: layer, env, stdio: ['ignore', 'pipe', 'pipe'] })
    return { status: r.status, out: String(r.stdout).trim(), err: String(r.stderr).trim() }
  }
  const ok = (what, r) => { if (r.status !== 0) fail(`${what}: exit ${r.status}, ${r.err || r.out}`); return r }
  const nm = `${work}/node_modules`
  const common = what => {
    const top = json(`${work}/package.json`)
    eq(`${what}: the root's package.json, its workspaces`, [top.dependencies, top.workspaces], [list, ['pear-full-square/base-package-builder', 'pear-full-square/mod-x']])
    eq(`${what}: no lockfile`, existsSync(`${work}/package-lock.json`), false)
    eq(`${what}: sources/ untouched`, listing() === before, true)
    eq(`${what}: npm not called`, existsSync(`${root}/npm-called`), false)
  }

  // No layer copy: the root's node_modules linked as it is.
  ok('workspaceRoot base-a, no layer copy', wsRoot('haiccing/base-a'))
  eq('no layer copy: node_modules a link to the root\'s', lstatSync(nm).isSymbolicLink() && readlinkSync(nm), `${code}/node_modules`)
  eq('mod-x base-a\'s copy, the builder module the root\'s clone', [read(`${work}/pear-full-square/mod-x/index.js`).includes('base-a'), read(`${work}/pear-full-square/base-package-builder/index.js`)], [true, "export default 'the clone'\n"])
  common('no layer copy')

  // The layer's copy of dep-own: placed packed over the root's.
  write(`${work}/also/test-org/dep-own`, {
    'package.json': pj('dep-own', { files: ['index.js'], dependencies: { 'dep-n': '^1.0.0' } }),
    'index.js': "module.exports = 'dep-own, the layer'\n",
    'extra.js': '\n',
    'test/a.js': '\n',
    LICENSE: 'MIT\n'
  })
  ok('workspaceRoot base-a, a layer copy', wsRoot('haiccing/base-a'))
  eq('a layer copy: node_modules a real folder', lstatSync(nm).isDirectory() && !lstatSync(nm).isSymbolicLink(), true)
  eq('dep-a the root\'s, dep-own the layer\'s packed', [read(`${nm}/dep-a/index.js`), read(`${nm}/dep-own/index.js`), ['extra.js', 'test', 'LICENSE', 'package.json'].map(f => existsSync(`${nm}/dep-own/${f}`))], ["module.exports = 'dep-a, the root'\n", "module.exports = 'dep-own, the layer'\n", [false, false, true, true]])
  eq('its dependencies the root\'s as they are', read(`${nm}/dep-own/node_modules/dep-n/index.js`), "module.exports = 'dep-n 1'\n")
  eq('the name links absolute to sources/code/\'s clones', [readlinkSync(`${nm}/mod-x`), readlinkSync(`${nm}/base-package-builder`)], [`${code}/pear-full-square/mod-x`, `${code}/pear-full-square/base-package-builder`])
  eq('nothing aside left', sh(nm, 'sh', ['-c', 'ls -A | grep "^\\." || true']), '')
  common('a layer copy')

  // The released builder over base-a with that root: recorded, carried.
  const as = spawnSync(process.execPath, [RELEASED, 'package/assemble', `${work}/haiccing/base-a`, `--root=${work}`], { cwd: layer, env, stdio: ['ignore', 'pipe', 'pipe'] })
  if (as.status !== 0) fail(`the builder's assemble: exit ${as.status}, ${String(as.stdout).trim()} ${String(as.stderr).trim()}`)
  else {
    eq('recorded by the builder', json(`${work}/haiccing/base-a/modules/third-party.json`).modules.map(e => [e.name, e.resolved]), [['dep-a', 'npm'], ['dep-own', 'github:test-org/dep-own']])
    eq('carried by the package: the layer\'s copy', read(`${work}/haiccing/base-a/modules/node_modules/dep-own/index.js`), "module.exports = 'dep-own, the layer'\n")
  }

  // base-b: its own builder copy, mod-x the clone.
  ok('workspaceRoot base-b', wsRoot('haiccing/base-b'))
  eq('base-b: its builder copy, mod-x the clone', [read(`${work}/pear-full-square/base-package-builder/index.js`), read(`${work}/pear-full-square/mod-x/index.js`).includes('base-a')], ["export default 'the task copy'\n", false])
  common('base-b')

  // preRelease. The stand-in builders: what each is asked recorded, a line
  // each; package/test doing what the file mode says, over a bundle whose
  // content is always 'built'.
  const asked = `${root}/asked.jsonl`
  const standIn = by => `import { readFileSync, writeFileSync, appendFileSync, mkdirSync, rmSync, existsSync, realpathSync } from 'file://${SCRIPTS}/node_modules/bare-fs/index.js'
import { spawnSync } from 'file://${SCRIPTS}/node_modules/bare-subprocess/index.js'
import Bundle from 'file://${SCRIPTS}/node_modules/bare-bundle/index.js'
const [target, pkg, ...flags] = Bare.argv.slice(2)
const flag = n => flags.find(f => f.startsWith('--' + n + '='))?.slice(n.length + 3)
const mode = readFileSync('${root}/mode', 'utf8')
appendFileSync('${asked}', JSON.stringify({ by: '${by}', target, pkg, flags }) + '\\n')
const answer = (ok, message) => { console.log(JSON.stringify({ target, ok, message, attachments: [] })); Bare.exit(ok ? 0 : 1) }
const report = r => { mkdirSync(pkg + '/test-reports/full', { recursive: true }); writeFileSync(pkg + '/test-reports/full/full.json', JSON.stringify({ content: 'built', units: [], ...r })) }
const changedAt = flag('out') + '/reports/haiccing/' + pkg.split('/').at(-1) + '/test-reports/changed'
const changedReport = r => { if (!flag('changed')) throw new Error('no --changed'); mkdirSync(changedAt, { recursive: true }); writeFileSync(changedAt + '/changed.json', JSON.stringify({ content: 'built', units: [], ...r })) }
if (target === 'package/assemble') {
  if (mode === 'assembly refused') answer(false, 'Refused: no dispatcher/main.js')
  rmSync(pkg + '/modules', { recursive: true, force: true })
  for (const m of JSON.parse(readFileSync(pkg + '/package.json', 'utf8')).modules) {
    mkdirSync(pkg + '/modules/' + m, { recursive: true })
    writeFileSync(pkg + '/modules/' + m + '/index.js', readFileSync(flag('root') + '/' + m + '/index.js'))
  }
  mkdirSync(pkg + '/modules/node_modules', { recursive: true })
  writeFileSync(pkg + '/modules/node_modules/assembled.js', 'export default true\\n')
  answer(true, 'Assembled.')
}
const release = flag('changed')
if (release && (!existsSync(release) || existsSync(flag('out')) && realpathSync(release) === realpathSync(flag('out')))) answer(false, 'Refused: ' + release + ', no release folder, or the one written to.')
if (mode === 'refused') answer(false, 'Refused: its mapping')
mkdirSync(flag('out') + '/haiccing', { recursive: true })
const name = pkg.split('/').at(-1)
const fullAt = pkg + '/test-reports/full/full.json'
// the package bundled, its report in it where there is one, or not
const bundled = (content, withReport = true) => {
  const b = new Bundle()
  b.write('/main.js', '', { main: true })
  if (withReport && existsSync(fullAt)) b.write('/test-reports/full/full.json', readFileSync(fullAt))
  writeFileSync(flag('out') + '/haiccing/' + name + '.bundle', b.toBuffer())
  writeFileSync(flag('out') + '/haiccing/manifest.json', JSON.stringify({ packages: { ['haiccing/' + name]: { file: 'haiccing/' + name + '.bundle', content } } }))
}
bundled('built')
if (mode === 'killed') {
  // the script running this builder, its parent, killed, then itself
  spawnSync('sh', ['-c', 'kill -9 $(cut -d" " -f4 /proc/$PPID/stat) $PPID'])
}
if (mode === 'cut off') { report({ ok: true }); writeFileSync(fullAt, '{ "content": "bu'); answer(true, 'no answer: the run broke off') }
if (mode === 'changed, cut off') { changedReport({ ok: true }); writeFileSync(changedAt + '/changed.json', '{ "content": "bu'); answer(false, 'no answer: the run broke off') }
if (mode === 'passed') { report({ ok: true }); answer(true, 'Pre-released: 1 package, passed.') }
if (mode === 'not passed') { report({ ok: false }); answer(true, 'Pre-released: 1 package, 1 not passed.') }
if (mode === 'changed, passed') { changedReport({ ok: true }); answer(true, 'Pre-released: 1 package, passed.') }
if (mode === 'changed, not passed') { changedReport({ ok: false }); answer(false, 'Pre-released: 1 package, 1 not passed.') }
if (mode === 'changed, no release') { report({ ok: true }); answer(true, 'Pre-released: 1 package, in full.') }
if (mode === 'answer not ok') { report({ ok: true }); answer(false, 'Pre-released: 1 package, 1 not passed.') }
if (mode.startsWith('given')) {
  report(JSON.parse(readFileSync('${root}/report.json', 'utf8')))
  if (mode === 'given, refused') answer(false, 'Refused: its mapping, at its second bundling')
  bundled(mode === 'given, its content changed' ? 'built otherwise' : 'built')
  if (mode === 'given, its content changed') answer(false, 'its content changed by adding the report')
  answer(mode === 'given, answered ok', 'Pre-released: 1 package, 1 not passed.')
}
if (mode === 'another content') { report({ ok: true, content: 'another' }); answer(true, 'Pre-released: 1 package, 1 not passed.') }
if (mode === 'broken off before') answer(true, 'no answer: the run broke off')
if (!mode.startsWith('changed')) rmSync(pkg + '/test-reports/full', { recursive: true, force: true })
if (mode === 'changed, broken off') answer(false, 'no answer: the run broke off')
if (mode === 'broken off once started') answer(true, 'no answer: the run broke off')
Bare.exit(1)
`
  const bundle = new Bundle()
  bundle.write('/main.js', standIn('released'), { main: true })
  mkdirSync(`${sources}/release/haiccing`, { recursive: true })
  writeFileSync(`${sources}/release/haiccing/base-package-builder.bundle`, bundle.toBuffer())
  const pre = `${root}/pre.mjs`
  writeFileSync(pre, `import { preRelease } from '${cpi}/scripts/lib/prerelease.js'\nconsole.log(JSON.stringify(preRelease('${work}', Bare.argv[2], { changed: Bare.argv[3] === 'changed' })))\n`)
  const A = `${work}/haiccing/base-a`
  const PB = `${work}/haiccing/base-package-builder`
  // A pre-release of base-a in a mode, a passed report and a build of the
  // same content in place before it, a changed run's too. -> its outcome
  // and what was asked.
  const LAST = JSON.stringify({ ok: true, content: 'built', units: [], last: true })
  const preOf = (mode, ...changed) => {
    writeFileSync(`${root}/mode`, mode)
    writeFileSync(asked, '')
    write(A, { 'test-reports/full/full.json': LAST, 'test-reports/full/full.md': 'passed\n' })
    write(work, { 'build/reports/haiccing/base-a/test-reports/changed/changed.json': JSON.stringify({ ok: true, content: 'built', units: [], last: true }) })
    write(work, { 'build/haiccing/manifest.json': JSON.stringify({ packages: { 'haiccing/base-a': { content: 'built' } } }) })
    // TMPDIR the test's own: the killed one leaves its folder there
    const r = spawnSync(process.execPath, [pre, 'haiccing/base-a', ...changed], { cwd: layer, env: { ...env, TMPDIR: root }, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    return { status: r.status, json: out ? JSON.parse(out) : null, err: String(r.stderr).trim(), asked: read(asked).split('\n').filter(Boolean).map(l => JSON.parse(l)) }
  }
  const testOfA = (by, ...flags) => ({ by, target: 'package/test', pkg: A, flags: [`--out=${work}/build`, `--root=${work}`, '--force', ...flags] })

  // No builder package in the task: the released bundle; each outcome.
  const PASSED = 'Pre-released: 1 package, passed.'
  const passed = { package: 'haiccing/base-a', ok: true, run: 'full', built: true, content: 'built', report: { content: 'built', units: [], ok: true }, judged: null, said: PASSED, why: null }
  let p = ok('preRelease, passed', preOf('passed'))
  eq('no builder package in the task: the released bundle asked', p.asked, [testOfA('released')])
  eq('passed', p.json, passed)
  for (const [mode, report, why] of [
    ['not passed', true, 'not passed: Pre-released: 1 package, 1 not passed.'],
    ['another content', true, 'not passed, its report names another content (another, built built): Pre-released: 1 package, 1 not passed.'],
    ['refused', false, 'refused or broken off, no report written: Refused: its mapping'],
    ['answer not ok', true, 'not passed: Pre-released: 1 package, 1 not passed.'],
    ['broken off before', false, 'broken off, no report written: no answer: the run broke off'],
    ['broken off once started', false, 'broken off, no report written: no answer: the run broke off'],
    ['cut off', false, 'broken off, no report written: no answer: the run broke off'],
    ['no answer', false, 'broken off, the builder gave no answer']
  ]) {
    p = ok(`preRelease, ${mode}`, preOf(mode))
    eq(`${mode}, told`, [p.json?.ok, p.json?.report !== null, p.json?.judged, p.json?.why], [false, report, null, why])
    eq(`${mode}: its bundle this run's, or the one there before`, p.json?.built, mode !== 'refused')
  }

  // A changed run: --changed the release asked for; its report from build/,
  // the package's last full report as it was; a builder that runs all, or a
  // package without a release, its full report, new by its bytes, read as
  // such; broken off, cut off or refused, no report, neither the last
  // changed run's nor the package's; the script killed in it, the package's
  // as it was.
  const lastThere = () => [existsSync(`${A}/test-reports/full/full.json`) && read(`${A}/test-reports/full/full.json`) === LAST, existsSync(`${A}/test-reports/full/full.md`)]
  p = ok('a changed run, passed', preOf('changed, passed', 'changed'))
  eq('a changed run: asked with the release', p.asked, [testOfA('released', `--changed=${sources}/release`)])
  eq('a changed run: its report, the package\'s as it was', [p.json, lastThere()], [{ ...passed, run: 'changed' }, [true, true]])
  p = ok('a changed run, not passed', preOf('changed, not passed', 'changed'))
  eq('a changed run, not passed', [p.json?.ok, p.json?.run, p.json?.why, lastThere()], [false, 'changed', 'not passed: Pre-released: 1 package, 1 not passed.', [true, true]])
  for (const mode of ['passed', 'changed, no release']) {
    p = ok(`a changed run asked, ${mode}`, preOf(mode, 'changed'))
    eq(`a changed run asked, run in full (${mode}): its report read as full`, [p.json?.ok, p.json?.run, lastThere()], [true, 'full', [false, true]])
  }
  for (const mode of ['broken off before', 'changed, broken off', 'changed, cut off', 'refused']) {
    p = ok(`a changed run, ${mode}`, preOf(mode, 'changed'))
    eq(`a changed run, ${mode}: no report, the package's as it was`, [p.json?.ok, p.json?.report, lastThere()], [false, null, [true, true]])
  }
  for (const mode of ['broken off once started', 'cut off']) {
    p = ok(`a changed run asked of one that runs all, ${mode}`, preOf(mode, 'changed'))
    eq(`a changed run asked of one that runs all, ${mode}: no report`, [p.json?.ok, p.json?.report, p.json?.why], [false, null, 'broken off, no report written: no answer: the run broke off'])
  }
  p = preOf('killed', 'changed')
  eq('a changed run, killed: the package\'s as it was', [p.status === 0, p.json, p.asked.length, lastThere()], [false, null, 1, [true, true]])

  // A failure told by its test: base-a's records, a judged one and a
  // script's; each report as the builder writes it.
  write(A, {
    'test/base-a/atomic/rules/what.json': '{ "handler": "pear-full-square/base-package-builder-test/byAgent", "input": {} }\n',
    'test/base-a/atomic/code/rules.json': '{ "handler": "pear-full-square/base-package-builder-test/script", "input": {} }\n'
  })
  const failedUnit = (unit, failures, counts = { passed: 0, total: 1 }) => ({ unit, ok: false, tests: counts, asserts: counts, failures })
  const verdict = (page, message) => ({ test: page, asserts: [{ message, actual: null, expected: null }] })
  const WHAT = 'base-a/atomic/rules/what'
  const judgedUnit = failedUnit(WHAT, [verdict('README.md', 'what: it says: no verdict: in a sentence of its own'), verdict('docs/a.md', 'what: no verdict: claude: a limit'), verdict('docs/b.md', 'what: no verdict is said there'), verdict('example bad-2.md', 'what: bad-2.md: judged to hold, breaking the rule'), verdict('example bad-1.md', 'what: bad-1.md: no verdict: no answer')])
  const passedUnit = { unit: 'base-a/atomic/code/rules', ok: true, tests: { passed: 1, total: 1 }, asserts: { passed: 1, total: 1 }, failures: [] }
  for (const [what, units, want] of [
    ['only judged failures, no verdict apart', [passedUnit, judgedUnit], [{ page: 'README.md', why: 'what: it says: no verdict: in a sentence of its own', verdict: true }, { page: 'docs/a.md', why: 'what: no verdict: claude: a limit', verdict: false }, { page: 'docs/b.md', why: 'what: no verdict is said there', verdict: true }, { page: 'example bad-2.md', why: 'what: bad-2.md: judged to hold, breaking the rule', verdict: true }, { page: 'example bad-1.md', why: 'what: bad-1.md: no verdict: no answer', verdict: false }]],
    ['a functional one', [failedUnit('base-a/atomic/code/rules', [verdict('rules', 'no')])], null],
    ['a functional one beside a judged', [failedUnit('base-a/atomic/code/rules', [verdict('rules', 'no')]), judgedUnit], null],
    ['a carried module\'s, no record of its own', [failedUnit('base-a/atomic/units/units/pear-full-square/mod-x', [verdict('x', 'no')])], null],
    ['a judged unit with no result', [failedUnit(WHAT, [{ test: 'no test ran: no summary reported', asserts: [] }], null)], null],
    ['a judged unit, a test of it ended with none', [failedUnit(WHAT, [verdict('README.md', 'what: it does'), { test: 'docs/a.md', asserts: [], died: true }])], null],
    ['a judged unit, no failure named', [failedUnit(WHAT, [])], null],
    ['a run stopped, no unit', [], null]
  ]) {
    writeFileSync(`${root}/report.json`, JSON.stringify({ ok: false, units }))
    p = ok(what, preOf('given'))
    eq(`${what}: not passed, told`, [p.json?.ok, p.json?.judged], [false, want])
  }
  // Released as tested: a judged report, each builder's answer to it, its
  // bundle holding it; refused after it was written, or the content changed
  // by it, functional; in a changed run asked, run in full, the same.
  const ONE = [{ page: 'README.md', why: 'what: it does', verdict: true }]
  writeFileSync(`${root}/report.json`, JSON.stringify({ ok: false, units: [failedUnit(WHAT, [verdict('README.md', 'what: it does')])] }))
  for (const [mode, want] of [['given', ONE], ['given, answered ok', ONE], ['given, refused', null], ['given, its content changed', null]]) {
    p = ok(mode, preOf(mode))
    eq(`a judged report, ${mode}`, [p.json?.ok, p.json?.report?.units?.length, p.json?.judged], [false, 1, want])
  }

  // The builder package in the task, its module changed, never assembled:
  // assembled by the released one from its own root, then its main.js run.
  const changed = "export default 'the builder package\\'s copy'\n"
  write(PB, {
    'package.json': pkgJson('base-package-builder', ['pear-full-square/base-package-builder']),
    'main.js': `import './modules/node_modules/assembled.js'\n${standIn('task')}`,
    'modules/pear-full-square/base-package-builder/package.json': JSON.stringify({ name: 'base-package-builder', type: 'module' }, null, 2) + '\n',
    'modules/pear-full-square/base-package-builder/index.js': changed
  })
  p = ok('preRelease, the builder package in the task', preOf('passed'))
  eq('the builder package in the task: assembled first, its main.js asked', p.asked, [{ by: 'released', target: 'package/assemble', pkg: PB, flags: [`--root=${work}`] }, testOfA('task')])
  eq('by the task\'s builder: passed', p.json, passed)
  eq('its module change still there, the root base-a\'s', [read(`${PB}/modules/pear-full-square/base-package-builder/index.js`), read(`${work}/pear-full-square/base-package-builder/index.js`)], [changed, "export default 'the clone'\n"])
  p = preOf('assembly refused')
  eq('its assembly refused: stopped, no pre-release asked', [p.status, p.asked.map(a => a.target)], [1, ['package/assemble']])
  has('its assembly refused, its answer said', p.err, 'haiccing/base-package-builder: the task\'s builder not assembled: Refused: no dispatcher/main.js')

  // A list naming an entry twice: stopped, named.
  writeFileSync(LIST, '{\n  "dependencies": {\n    "dep-a": "latest",\n    "dep-a": "latest"\n  }\n}\n')
  const r = wsRoot('haiccing/base-a')
  eq('a name twice: stopped', r.status, 1)
  has('a name twice, named', r.err, 'entries clashing, named twice: dep-a')
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `prerelease: ${failures.length} failed` : 'prerelease: ok')
if (failures.length) Bare.exit(1)
