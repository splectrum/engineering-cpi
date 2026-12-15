// lib/prerelease.js's workspaceRoot, a third-party change in a task, on a
// scratch CPI of its own (these scripts copied, its own sources/: never the
// real one, nor test/cpi.js's links to it) and a scratch layer; no network:
// the npm entries' tarballs scratch ones in its sources/npm/ cache, the
// GitHub entry's repository a local bare one (GitHub's URLs read as a folder
// of bare repositories, git's url.<base>.insteadOf).
// The root, sources/code/: a module, pear-full-square/mod-x, importing
// dep-a, dep-gh and dep-keep; node_modules/ the three and mod-x's name link
// (relative, as sources.js writes it); its lockfile, dep-a 1.0.0 from npm,
// dep-gh a GitHub entry at its first commit (an integrity carried), dep-keep.
// haiccing/base-b carries no change: the two links, as ever. haiccing/base-a
// carries a change: dep-a 2.0.0 (npm), dep-gh at its second commit (no
// integrity), dep-new 1.0.0 (not in the root), dep-keep as the root's.
// Its root: node_modules/ a real folder, the root's copied (dep-keep), the
// changed fetched over theirs (dep-a's tarball from the cache, checked;
// dep-gh fetched into the cache's repository), mod-x's name link absolute to
// sources/code/'s clone; the lockfile a file, the root's with the changes,
// dep-gh no integrity; the staging gone; sources/code/ untouched (its files,
// links and bytes listed before and after). Then the real builder's
// package-assemble.js (sources/code/'s, read only, run from where it is)
// over base-a with that root: its third-party.json records the changes
// (dep-gh's integrity null), its node_modules/ carries them. Run again:
// the same root. base-b after it: the two links back. Stopped, named: base-b carrying dep-a 1.5.0 (both named);
// dep-a 3.0.0 depending on dep-none, not in the root.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/prerelease.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync, symlinkSync, lstatSync, readlinkSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { SCRIPTS } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }
const has = (what, text, part) => { if (!String(text).includes(part)) fail(`${what}: "${String(text).trim()}" without "${part}"`) }

// The real builder, read only, run from its clone.
const BUILDER = new URL('../../sources/code/pear-full-square/base-package-builder', import.meta.url).pathname

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/prerelease-test-`)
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
const pj = (name, version, extra = {}) => JSON.stringify({ name, version, main: 'index.js', license: 'MIT', ...extra }, null, 2) + '\n'
const integrityOf = f => 'sha512-' + Buffer.from(sh(root, 'sha512sum', [f]).split(' ')[0], 'hex').toString('base64')

try {
  // The GitHub entry's repository: two commits.
  const ghWork = `${root}/work/test-org/dep-gh`
  git(root, 'init', '-q', '--bare', '-b', 'main', `${root}/origins/test-org/dep-gh`)
  git(root, 'init', '-q', '-b', 'main', ghWork)
  const ghCommit = text => {
    write(ghWork, { 'package.json': pj('dep-gh', '0.0.0-development'), 'index.js': `module.exports = '${text}'\n`, 'LICENSE': 'MIT\n' })
    git(ghWork, 'add', '-A')
    git(ghWork, 'commit', '-q', '-m', text)
    git(ghWork, 'push', '-q', `${root}/origins/test-org/dep-gh`, 'main')
    return git(ghWork, 'rev-parse', 'HEAD')
  }
  const gh1 = ghCommit('gh one')
  const gh2 = ghCommit('gh two')
  const ghResolved = c => `git+ssh://git@github.com/test-org/dep-gh.git#${c}`

  // The scratch CPI: these scripts; its sources/: the root and the cache.
  const cpi = `${root}/cpi`
  mkdirSync(cpi)
  sh(root, 'cp', ['-a', SCRIPTS, `${cpi}/scripts`])
  const code = `${cpi}/sources/code`
  const npm = `${cpi}/sources/npm`
  // npm's tarballs, scratch ones, cached as the registry's path without /-/.
  const tarball = (name, version, deps) => {
    const at = `${root}/tarballs/${name}-${version}`
    write(at, { 'package/package.json': pj(name, version, deps ? { dependencies: deps } : {}), 'package/index.js': `module.exports = '${name} ${version}'\n` })
    const tgz = `${npm}/${name}/${name}-${version}.tgz`
    mkdirSync(`${npm}/${name}`, { recursive: true })
    sh(at, 'tar', ['-czf', tgz, 'package'])
    return { name, version, resolved: `https://registry.npmjs.org/${name}/-/${name}-${version}.tgz`, integrity: integrityOf(tgz), license: 'MIT' }
  }
  const a1 = tarball('dep-a', '1.0.0')
  const a2 = tarball('dep-a', '2.0.0')
  const a3 = tarball('dep-a', '3.0.0', { 'dep-none': '^1.0.0' })
  const a15 = tarball('dep-a', '1.5.0')
  const fresh = tarball('dep-new', '1.0.0')
  const keep = tarball('dep-keep', '1.0.0')
  const gh1Entry = { name: 'dep-gh', version: '0.0.0-development', resolved: ghResolved(gh1), integrity: 'sha512-old', license: 'MIT' }
  const gh2Entry = { name: 'dep-gh', version: '0.0.0-development', resolved: ghResolved(gh2), license: 'MIT' }

  // The root, as sources.js writes it.
  write(code, {
    'package.json': JSON.stringify({ name: 'cpi-sources-code', private: true, workspaces: ['pear-full-square/mod-x'], dependencies: {}, assemble: { omit: [], platforms: ['linux-x64'] } }, null, 2) + '\n',
    'pear-full-square/mod-x/package.json': JSON.stringify({ name: 'mod-x', type: 'module', dependencies: { 'dep-a': '*', 'dep-gh': '*', 'dep-keep': '*', 'dep-new': '*' } }, null, 2) + '\n',
    'pear-full-square/mod-x/index.js': "import a from 'dep-a'\nimport g from 'dep-gh'\nimport k from 'dep-keep'\nexport default [a, g, k]\n",
    'pear-full-square/mod-x/LICENSE': 'MIT\n',
    'pear-full-square/mod-x/README.md': '# mod-x\n',
    'node_modules/dep-a/package.json': pj('dep-a', '1.0.0'),
    'node_modules/dep-a/index.js': "module.exports = 'dep-a 1.0.0'\n",
    'node_modules/dep-gh/package.json': pj('dep-gh', '0.0.0-development'),
    'node_modules/dep-gh/index.js': "module.exports = 'gh one'\n",
    'node_modules/dep-keep/package.json': pj('dep-keep', '1.0.0'),
    'node_modules/dep-keep/index.js': "module.exports = 'dep-keep 1.0.0'\n"
  })
  symlinkSync('../pear-full-square/mod-x', `${code}/node_modules/mod-x`)
  const lockEntry = ({ version, resolved, integrity, license }) => ({ version, resolved, integrity, license })
  writeFileSync(`${code}/package-lock.json`, JSON.stringify({ name: 'cpi-sources-code', lockfileVersion: 3, requires: true, packages: { '': { name: 'cpi-sources-code', workspaces: ['pear-full-square/mod-x'] }, 'node_modules/dep-a': lockEntry(a1), 'node_modules/dep-gh': lockEntry(gh1Entry), 'node_modules/dep-keep': lockEntry(keep) } }, null, 2) + '\n')
  // sources/code/'s every file, link and its bytes: compared after.
  const listing = () => sh(code, 'sh', ['-c', 'find . | sort | while read f; do if [ -L "$f" ]; then echo "$f -> $(readlink "$f")"; elif [ -f "$f" ]; then echo "$f $(sha256sum < "$f")"; else echo "$f/"; fi; done'])
  const before = listing()

  // The layer: two packages.
  const layer = `${root}/layer`
  const work = `${layer}/workspace`
  const record = modules => JSON.stringify({ platforms: ['linux-x64'], omitted: [], modules }, null, 2) + '\n'
  const pkgJson = name => JSON.stringify({ name, modules: ['pear-full-square/mod-x'], status: 'active' }, null, 2) + '\n'
  write(work, {
    'haiccing/base-a/package.json': pkgJson('base-a'),
    'haiccing/base-a/modules/third-party.json': record([a2, gh2Entry, fresh, keep]),
    'haiccing/base-b/package.json': pkgJson('base-b')
  })
  const runner = `${root}/root.mjs`
  writeFileSync(runner, `import { workspaceRoot } from '${cpi}/scripts/lib/prerelease.js'\nconsole.log(workspaceRoot(Bare.argv[2]))\n`)
  const wsRoot = name => {
    const r = spawnSync(process.execPath, [runner, name], { cwd: layer, env, stdio: ['ignore', 'pipe', 'pipe'] })
    return { status: r.status, out: String(r.stdout).trim(), err: String(r.stderr).trim() }
  }
  const ok = (what, r) => { if (r.status !== 0) fail(`${what}: exit ${r.status}, ${r.err || r.out}`); return r }
  const isLink = p => lstatSync(p).isSymbolicLink()

  // base-b, no change: the two links, as ever.
  ok('workspaceRoot base-b', wsRoot('haiccing/base-b'))
  eq('base-b: the two links', [isLink(`${work}/node_modules`) && readlinkSync(`${work}/node_modules`), isLink(`${work}/package-lock.json`) && readlinkSync(`${work}/package-lock.json`)], [`${code}/node_modules`, `${code}/package-lock.json`])

  // base-a, a change: built into its root.
  const changedRootChecked = what => {
    const nm = `${work}/node_modules`
    eq(`${what}: node_modules a real folder, the lockfile a file`, [lstatSync(nm).isDirectory(), lstatSync(`${work}/package-lock.json`).isFile()], [true, true])
    eq(`${what}: the changed fetched, the rest the root's`, ['dep-a', 'dep-gh', 'dep-new', 'dep-keep'].map(d => read(`${nm}/${d}/index.js`)), ["module.exports = 'dep-a 2.0.0'\n", "module.exports = 'gh two'\n", "module.exports = 'dep-new 1.0.0'\n", "module.exports = 'dep-keep 1.0.0'\n"])
    eq(`${what}: the module's name link absolute, to sources/code/'s clone`, readlinkSync(`${nm}/mod-x`), `${code}/pear-full-square/mod-x`)
    const lock = json(`${work}/package-lock.json`).packages
    eq(`${what}: the lockfile, the root's with the changes`, [lock['node_modules/dep-a'], lock['node_modules/dep-gh'], lock['node_modules/dep-new'], lock['node_modules/dep-keep'], Object.keys(lock)],
      [lockEntry(a2), { version: '0.0.0-development', resolved: ghResolved(gh2), license: 'MIT' }, lockEntry(fresh), lockEntry(keep), ['', 'node_modules/dep-a', 'node_modules/dep-gh', 'node_modules/dep-keep', 'node_modules/dep-new']])
    eq(`${what}: the staging gone`, existsSync(`${work}/build/.third-party.tmp`), false)
    eq(`${what}: sources/code/ untouched`, listing() === before, true)
  }
  ok('workspaceRoot base-a', wsRoot('haiccing/base-a'))
  changedRootChecked('base-a')
  eq('dep-gh fetched into the cache\'s repository', git(root, '--git-dir', `${npm}/github/test-org/dep-gh`, 'cat-file', '-t', gh2), 'commit')

  // The real builder over base-a with that root: recorded.
  const assembler = `${root}/assemble.mjs`
  writeFileSync(assembler, `import { assemble } from '${BUILDER}/package-assemble.js'\nBare.exitCode = assemble({ args: [Bare.argv[2], '--root=' + Bare.argv[3]], print: l => console.log(l), printError: l => console.error(l) })\n`)
  const as = spawnSync(process.execPath, [assembler, `${work}/haiccing/base-a`, work], { cwd: layer, env, stdio: ['ignore', 'pipe', 'pipe'] })
  if (as.status !== 0) fail(`the builder's assemble: exit ${as.status}, ${String(as.stderr).trim()}`)
  else {
    const tp = json(`${work}/haiccing/base-a/modules/third-party.json`).modules
    const by = n => tp.find(e => e.name === n)
    eq('recorded by the builder', [by('dep-a'), by('dep-gh'), by('dep-keep')],
      [{ name: 'dep-a', version: '2.0.0', license: 'MIT', resolved: a2.resolved, integrity: a2.integrity }, { name: 'dep-gh', version: '0.0.0-development', license: 'MIT', resolved: ghResolved(gh2), integrity: null }, { name: 'dep-keep', version: '1.0.0', license: 'MIT', resolved: keep.resolved, integrity: keep.integrity }])
    eq('carried by the package', ['dep-a', 'dep-gh'].map(d => read(`${work}/haiccing/base-a/modules/node_modules/${d}/index.js`)), ["module.exports = 'dep-a 2.0.0'\n", "module.exports = 'gh two'\n"])
  }

  // Run again (the package's record as edited, the builder's carried mod-x
  // copy now the root's): the same root.
  writeFileSync(`${work}/haiccing/base-a/modules/third-party.json`, record([a2, gh2Entry, fresh, keep]))
  ok('workspaceRoot base-a again', wsRoot('haiccing/base-a'))
  changedRootChecked('base-a again')

  // base-b carrying dep-a differently: stopped, both named.
  write(`${work}/haiccing/base-b`, { 'modules/third-party.json': record([a15]) })
  let r = wsRoot('haiccing/base-a')
  if (r.status !== 1) fail(`two packages carrying dep-a differently: exit ${r.status}, not 1 (${r.err})`)
  else has('two packages, both named', r.err, `dep-a: haiccing/base-a 2.0.0 (${a2.resolved}), haiccing/base-b 1.5.0 (${a15.resolved})`)
  rmSync(`${work}/haiccing/base-b/modules`, { recursive: true })

  // base-b after base-a: the two links back.
  ok('workspaceRoot base-b after base-a', wsRoot('haiccing/base-b'))
  eq('base-b after base-a: the two links', [isLink(`${work}/node_modules`) && readlinkSync(`${work}/node_modules`), isLink(`${work}/package-lock.json`) && readlinkSync(`${work}/package-lock.json`)], [`${code}/node_modules`, `${code}/package-lock.json`])

  // A changed entry's dependency not in the root: stopped, named.
  writeFileSync(`${work}/haiccing/base-a/modules/third-party.json`, record([a3]))
  r = wsRoot('haiccing/base-a')
  if (r.status !== 1) fail(`a dependency not in the root: exit ${r.status}, not 1 (${r.err})`)
  else has('a dependency not in the root, named', r.err, 'haiccing/base-a: a changed entry\'s dependency not in the root: dep-a@3.0.0: dep-none')
  eq('sources/code/ untouched at the end', listing() === before, true)
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `prerelease: ${failures.length} failed` : 'prerelease: ok')
if (failures.length) Bare.exit(1)
