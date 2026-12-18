// platform-state.js on a scratch CPI of its own: these scripts copied, its
// own sources/ a stand-in (code/: the root, its workspaces the modules m, n,
// o, p; haiccing/a active, haiccing/b active, splectral/s dormant;
// pear-full-square holding modules only, no package; haicc/pins; the
// builder's lib/generic.js, a stand-in, not a workspace: lib/info.js
// imports it), never the real one. The records written into its sources/platform-state/: state.json
// (the organisations, the root's folders holding packages; the platforms,
// the pins'; the statuses carried; every package, whatever its status; every
// module; the problems) and report.md; a package's carried modules its
// modules/<org>/<module>/ folders: m's copy differing in code (a .js file),
// n's in info only (a page, a LICENSE, package.json's description, status,
// pending), p's in both, o's the same but what is not the module's (its
// .git, a top-level log); a copy of a module not here a problem. Run again,
// written anew. An argument refused, exit 2.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/platform-state.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { SCRIPTS } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

const write = (dir, files) => { for (const [p, t] of Object.entries(files)) { mkdirSync(`${dir}/${p}`.slice(0, `${dir}/${p}`.lastIndexOf('/')), { recursive: true }); writeFileSync(`${dir}/${p}`, typeof t === 'string' ? t : JSON.stringify(t, null, 2) + '\n') } }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/platform-state-test-`)
try {
  const cpi = `${root}/cpi`
  mkdirSync(cpi)
  const cp = spawnSync('cp', ['-a', SCRIPTS, `${cpi}/scripts`])
  if (cp.status !== 0) throw new Error(`cp ${SCRIPTS}: failed`)
  const code = `${cpi}/sources/code`
  const signoff = { package: { date: '2026-12-01', commit: 'a'.repeat(40) }, integration: null, regression: null }
  write(`${cpi}/sources`, {
    'haicc/pins': "# pins: a stand-in\nBARE_PLATFORMS='linux-x64 darwin-arm64'\n",
    'code/pear-full-square/base-package-builder/package.json': { type: 'module' },
    'code/pear-full-square/base-package-builder/lib/generic.js': 'export const onGeneric = () => false\n',
    'code/package.json': { name: 'cpi-sources-code', workspaces: ['pear-full-square/m', 'pear-full-square/n', 'pear-full-square/o', 'pear-full-square/p'] },
    // the modules
    'code/pear-full-square/m/package.json': { name: 'm', description: 'Module m.', status: 'active', pending: ['a change to make'] },
    'code/pear-full-square/m/index.js': "import 'n'\nimport x from 'third'\nimport y from './y.js'\n",
    'code/pear-full-square/m/y.js': 'export default 2\n',
    'code/pear-full-square/m/test/m.test.js': "import 'o'\n",
    'code/pear-full-square/n/package.json': { name: 'n', description: 'Module n, now.', status: 'active', pending: [] },
    'code/pear-full-square/n/index.js': '',
    'code/pear-full-square/n/README.md': '# n\n\nNow.\n',
    'code/pear-full-square/n/LICENSE': 'MIT\n',
    'code/pear-full-square/o/package.json': { name: 'o', status: 'unknown', pending: [] },
    'code/pear-full-square/o/index.js': "export const load = () => import('n')\n",
    'code/pear-full-square/o/.git/HEAD': 'ref: refs/heads/main\n',
    'code/pear-full-square/o/log': 'a run\n',
    'code/pear-full-square/p/package.json': { name: 'p', status: 'deprecated', pending: [] },
    'code/pear-full-square/p/index.js': "export { x } from 'm'\nexport const two = 2\n",
    'code/pear-full-square/p/README.md': '# p\n\nNow.\n',
    // the packages
    'code/haiccing/a/package.json': { name: 'a', modules: ['pear-full-square/m'], principal: ['pear-full-square/m', 'pear-full-square/p'], status: 'active', pending: ['its | issue'], signoff },
    'code/haiccing/a/mrepo/packages/.layer.json': { packages: ['haiccing/b', 'haiccing/a'] },
    'code/haiccing/a/modules/README.md': '# modules\n',
    'code/haiccing/a/modules/pear-full-square/m/package.json': { name: 'm', description: 'Module m.', status: 'active', pending: ['a change to make'] },
    'code/haiccing/a/modules/pear-full-square/m/index.js': "import 'n'\nimport x from 'third'\nimport y from './y.js'\n",
    'code/haiccing/a/modules/pear-full-square/m/y.js': 'export default 1\n',
    'code/haiccing/a/modules/pear-full-square/m/test/m.test.js': "import 'o'\n",
    'code/haiccing/a/modules/pear-full-square/n/package.json': { name: 'n', description: 'Module n.' },
    'code/haiccing/a/modules/pear-full-square/n/index.js': '',
    'code/haiccing/a/modules/pear-full-square/n/README.md': '# n\n',
    'code/haiccing/a/modules/pear-full-square/o/package.json': { name: 'o', status: 'unknown', pending: [] },
    'code/haiccing/a/modules/pear-full-square/o/index.js': "export const load = () => import('n')\n",
    'code/haiccing/a/modules/pear-full-square/p/package.json': { name: 'p' },
    'code/haiccing/a/modules/pear-full-square/p/index.js': "export { x } from 'm'\n",
    'code/haiccing/a/modules/pear-full-square/p/README.md': '# p\n',
    'code/haiccing/a/modules/pear-full-square/gone/index.js': '',
    'code/haiccing/b/package.json': { name: 'b', modules: ['pear-full-square/n'], principal: ['pear-full-square/n'], status: 'active', pending: [], signoff: { package: null, integration: null, regression: null } },
    'code/haiccing/b/mrepo/packages/.layer.json': { packages: ['haiccing/zz', 'haiccing/b'] },
    'code/splectral/s/package.json': { name: 's', principal: ['pear-full-square/n'], status: 'dormant', pending: [], docs: true },
    'code/splectral/s/mrepo/packages/.layer.json': { packages: ['splectral/s'] }
  })
  mkdirSync(`${code}/bare-for-pear/avsc`, { recursive: true })
  writeFileSync(`${code}/bare-for-pear/avsc/package.json`, JSON.stringify({ name: 'avsc', version: '1.0.0' }))

  const runIt = (...args) => {
    const r = spawnSync(process.execPath, [`${cpi}/scripts/platform-state.js`, ...args], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] })
    return { status: r.status, out: String(r.stdout).trim(), err: String(r.stderr).trim() }
  }

  const r = runIt()
  eq('exit', r.status, 0)
  eq('its answer', JSON.parse(r.out), { written: `${cpi}/sources/platform-state`, packages: 3, modules: 4, problems: 4 })
  const s = JSON.parse(readFileSync(`${cpi}/sources/platform-state/state.json`, 'utf8'))
  eq('the record\'s fields', Object.keys(s), ['made', 'organisations', 'platforms', 'statuses', 'packages', 'modules', 'problems'])
  if (Number.isNaN(Date.parse(s.made))) fail(`made: ${s.made}, not a time`)
  eq('the organisations, the root\'s folders holding packages', s.organisations, ['haiccing', 'splectral'])
  eq('the platforms, the pins\'', s.platforms, ['linux-x64', 'darwin-arm64'])
  eq('the statuses carried', s.statuses, ['active', 'deprecated', 'dormant', 'unknown'])

  eq('every package, whatever its status, sorted', s.packages.map(p => p.name), ['haiccing/a', 'haiccing/b', 'splectral/s'])
  const [a, b, sp] = s.packages
  eq('a package\'s fields', Object.keys(a), ['name', 'status', 'pending', 'signoff', 'modules', 'install', 'dependents', 'principalOf', 'nextBuild', 'nextInfo'])
  eq('its state', [a.status, a.pending, a.signoff, sp.status, sp.signoff], ['active', ['its | issue'], signoff, 'dormant', null])
  eq('its top-level modules', [a.modules, b.modules, sp.modules], [['pear-full-square/m'], ['pear-full-square/n'], []])
  eq('its list but itself', [a.install, b.install, sp.install], [['haiccing/b'], ['haiccing/zz'], []])
  eq('its dependents', [a.dependents, b.dependents, sp.dependents], [[], ['haiccing/a'], []])
  eq('principal of', [a.principalOf, b.principalOf, sp.principalOf], [['pear-full-square/m', 'pear-full-square/p'], ['pear-full-square/n'], ['pear-full-square/n']])
  eq('the next build, the code changes: m (a .js file), p (both)', a.nextBuild, ['pear-full-square/m', 'pear-full-square/p'])
  eq('the info changes: n (a page, a LICENSE, description, status, pending), p (both)', a.nextInfo, ['pear-full-square/n', 'pear-full-square/p'])
  eq('no copies, none', [b.nextBuild, b.nextInfo, sp.nextBuild, sp.nextInfo], [[], [], [], []])

  eq('every module, sorted', s.modules.map(m => m.name), ['pear-full-square/m', 'pear-full-square/n', 'pear-full-square/o', 'pear-full-square/p'])
  const [m, n, o, p] = s.modules
  eq('a module\'s fields', Object.keys(m), ['name', 'status', 'pending', 'imports', 'principal', 'carriers'])
  eq('its state', [m.status, m.pending, o.status, p.status], ['active', ['a change to make'], 'unknown', 'deprecated'])
  eq('its imports, by a bare name, its own code only', [m.imports, n.imports, o.imports, p.imports], [['pear-full-square/n'], [], ['pear-full-square/n'], ['pear-full-square/m']])
  eq('its principal', [m.principal, n.principal, o.principal], [['haiccing/a'], ['haiccing/b', 'splectral/s'], []])
  eq('its carriers', [m.carriers, n.carriers, o.carriers, p.carriers], [['haiccing/a'], ['haiccing/a'], ['haiccing/a'], ['haiccing/a']])

  eq('the problems', s.problems, [
    'haiccing/a: its copy of pear-full-square/gone, not here',
    'haiccing/b: its list names haiccing/zz, not here',
    'pear-full-square/n: more than one principal (haiccing/b, splectral/s)',
    'pear-full-square/o: no principal'
  ])

  const md = readFileSync(`${cpi}/sources/platform-state/report.md`, 'utf8')
  if (!md.startsWith('# Platform State Report\n\nThe state of every package and module')) fail('report.md: its heading and line')
  if (!md.includes('- Platforms: linux-x64, darwin-arm64')) fail('report.md: the platforms')
  if (!md.includes('| haiccing/a | active | its \\| issue | 2026-12-01 | - | - | pear-full-square/m | haiccing/b | - | pear-full-square/m, pear-full-square/p | pear-full-square/m, pear-full-square/p | pear-full-square/n, pear-full-square/p |')) fail('report.md: a package a row')
  if (!md.includes('| pear-full-square/n | active | - | - | haiccing/b, splectral/s | haiccing/a |')) fail('report.md: a module a row')
  if (!(md.indexOf('## Problems') > md.indexOf('## Modules') && md.includes('- pear-full-square/o: no principal'))) fail('report.md: the problems after the tables')

  // written anew: a file left there gone
  writeFileSync(`${cpi}/sources/platform-state/left.json`, '{}')
  eq('run again, exit', runIt().status, 0)
  if (existsSync(`${cpi}/sources/platform-state/left.json`)) fail('run again: not written anew')

  const refused = runIt('--json')
  eq('an argument refused', [refused.status, refused.err], [2, 'bare <cpi>/scripts/platform-state.js'])
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `platform-state: ${failures.length} failed` : 'platform-state: ok')
if (failures.length) Bare.exit(1)
