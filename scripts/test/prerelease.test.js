// lib/prerelease.js's workspaceRoot on planning's ground, on a scratch CPI
// of its own (these scripts copied, its own list and sources/: never the
// real one, nor test/cpi.js's links to it) and a scratch layer; no
// network, no npm (a stand-in first on PATH recording a call).
// The list: dep-a (npm), dep-own (github:test-org/dep-own, an own
// third-party repository). The root, sources/code/, as planning's sources
// update leaves it: two modules, pear-full-square/mod-x (declaring both,
// dep-own github:) and a stand-in builder, pear-full-square/base-package-
// builder; node_modules/ dep-a, dep-own (its nested node_modules/dep-n, a
// dependency as npm resolved it) and the modules' name links (relative).
// The layer: haiccing/base-a carrying mod-x (its copy changed),
// haiccing/base-b carrying the builder (the task's copy, changed).
// Without a layer copy of dep-own: node_modules/ a link to the root's, as
// it is. With one (workspace/also/test-org/dep-own, changed there, its
// package.json's files naming index.js, a test/ and an extra file beside):
// node_modules/ a real folder, the root's copied in, dep-a the root's,
// dep-own the layer's copy packed (index.js and package.json, the rest
// left out), its nested node_modules/ the root's kept, the name links
// absolute to sources/code/'s clones. Either way: workspace/package.json
// the root's, its workspaces the task's; mod-x base-a's copy, the builder
// base-b's (the task's, building every package); no lockfile; sources/
// untouched, its every file, link and byte; npm never called. Then the
// builder module (test/cpi.js's BUILDER, read only) over base-a with the
// overlaid root: its third-party.json records dep-own from GitHub, its
// node_modules/ carrying the layer's copy. base-b's root: its own builder
// copy. A list naming an entry twice: stopped, named.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/prerelease.test.js   (from scripts/; CPI_BUILDER: test/cpi.js)
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync, lstatSync, readlinkSync, symlinkSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { SCRIPTS, BUILDER } from './cpi.js'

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
  eq('mod-x base-a\'s copy, the builder the task\'s', [read(`${work}/pear-full-square/mod-x/index.js`).includes('base-a'), read(`${work}/pear-full-square/base-package-builder/index.js`)], [true, "export default 'the task copy'\n"])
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

  // The builder module over base-a with that root: recorded, carried.
  const assembler = `${root}/assemble.mjs`
  writeFileSync(assembler, `import { assemble } from '${BUILDER}/package-assemble.js'\nBare.exitCode = assemble({ args: [Bare.argv[2], '--root=' + Bare.argv[3]], print: l => console.log(l), printError: l => console.error(l) })\n`)
  const as = spawnSync(process.execPath, [assembler, `${work}/haiccing/base-a`, work], { cwd: layer, env, stdio: ['ignore', 'pipe', 'pipe'] })
  if (as.status !== 0) fail(`the builder's assemble: exit ${as.status}, ${String(as.stderr).trim()}`)
  else {
    eq('recorded by the builder', json(`${work}/haiccing/base-a/modules/third-party.json`).modules.map(e => [e.name, e.resolved]), [['dep-a', 'npm'], ['dep-own', 'github:test-org/dep-own']])
    eq('carried by the package: the layer\'s copy', read(`${work}/haiccing/base-a/modules/node_modules/dep-own/index.js`), "module.exports = 'dep-own, the layer'\n")
  }

  // base-b: its own builder copy, mod-x the clone.
  ok('workspaceRoot base-b', wsRoot('haiccing/base-b'))
  eq('base-b: its builder copy, mod-x the clone', [read(`${work}/pear-full-square/base-package-builder/index.js`), read(`${work}/pear-full-square/mod-x/index.js`).includes('base-a')], ["export default 'the task copy'\n", false])
  common('base-b')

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
