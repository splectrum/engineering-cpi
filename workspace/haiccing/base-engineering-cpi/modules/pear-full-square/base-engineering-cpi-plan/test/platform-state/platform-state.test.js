// cpi/plan/platform-state on a stand-in CPI (a git checkout, its origin a
// bare repository, its orgs.json stand-in organisations: pkg-org and
// pkg-two packages, pkg-none packages with no folder, mod-org modules,
// tp-org third-party), never CPI's own; its sources/ a stand-in: code/, the
// root, its workspaces the modules m, n, o, p; pkg-org/a and pkg-org/b
// active, pkg-two/s dormant; a third-party clone and a package of an
// organisation orgs.json does not name, not read; haicc/pins. The records
// written into its sources/platform-state/, state.json and report.md; a
// package's carried copies against their modules, in code, in info, both,
// neither; the problems; run again, written anew; a usage thrown;
// --dry-run, the report made, nothing written. Removed after.
import test, { hook } from 'brittle'
import { readFileSync, writeFileSync, existsSync, rmSync } from 'bare-fs'
import { join } from 'bare-path'
import { put, scratch, standInExec, cpiCheckout } from 'base-engineering-cpi/test/stand-in.js'
import { platformState } from '../../index.js'

const dirs = []
const ORGS = { 'pkg-org': { role: 'packages' }, 'pkg-two': { role: 'packages' }, 'pkg-none': { role: 'packages' }, 'mod-org': { role: 'modules' }, 'tp-org': { role: 'third-party' } }
const signoff = { package: { date: '2026-12-01', commit: 'a'.repeat(40) }, integration: null, regression: null }
const json = v => JSON.stringify(v, null, 2) + '\n'
const M = {
  'm/package.json': json({ name: 'm', description: 'Module m.', status: 'active', pending: ['a change to make'] }),
  'm/index.js': "import 'n'\nimport x from 'third'\nimport y from './y.js'\n",
  'm/y.js': 'export default 2\n',
  'm/test/m.test.js': "import 'o'\n",
  'n/package.json': json({ name: 'n', description: 'Module n, now.', status: 'active', pending: [] }),
  'n/index.js': '',
  'n/README.md': '# n\n\nNow.\n',
  'n/LICENSE': 'MIT\n',
  'o/package.json': json({ name: 'o', status: 'unknown', pending: [] }),
  'o/index.js': "export const load = () => import('n')\n",
  'o/.git/HEAD': 'ref: refs/heads/main\n',
  'o/log': 'a run\n',
  'p/package.json': json({ name: 'p', status: 'deprecated', pending: [] }),
  'p/index.js': "export { x } from 'm'\nexport const two = 2\n",
  'p/README.md': '# p\n\nNow.\n'
}
// a's copies: m differing in code (a .js file), n in info only (a page, a
// LICENSE, package.json's description, status, pending), p in both, o the
// same but what is not the module's; gone, a module not here
const COPIES = {
  'm/package.json': M['m/package.json'],
  'm/index.js': M['m/index.js'],
  'm/y.js': 'export default 1\n',
  'm/test/m.test.js': M['m/test/m.test.js'],
  'n/package.json': json({ name: 'n', description: 'Module n.' }),
  'n/index.js': '',
  'n/README.md': '# n\n',
  'o/package.json': M['o/package.json'],
  'o/index.js': M['o/index.js'],
  'p/package.json': json({ name: 'p' }),
  'p/index.js': "export { x } from 'm'\n",
  'p/README.md': '# p\n',
  'gone/index.js': ''
}

function scene () {
  const root = scratch('cpi-platform-state-')
  dirs.push(root)
  const cpi = cpiCheckout(join(root, 'cpi'), join(root, 'origins'), { orgs: ORGS })
  const code = join(cpi, 'sources/code')
  put(cpi, 'sources/haicc/pins', "# pins: a stand-in\nBARE_PLATFORMS='linux-x64 darwin-arm64'\n")
  put(code, 'package.json', json({ name: 'cpi-sources-code', workspaces: ['mod-org/m', 'mod-org/n', 'mod-org/o', 'mod-org/p'] }))
  for (const [f, v] of Object.entries(M)) put(code, `mod-org/${f}`, v)
  for (const [f, v] of Object.entries(COPIES)) put(code, `pkg-org/a/modules/mod-org/${f}`, v)
  put(code, 'pkg-org/a/modules/README.md', '# modules\n')
  put(code, 'pkg-org/a/package.json', json({ name: 'a', modules: ['mod-org/m'], principal: ['mod-org/m', 'mod-org/p'], status: 'active', pending: ['its | issue'], signoff }))
  put(code, 'pkg-org/a/mrepo/packages/.layer.json', json({ packages: ['pkg-org/b', 'pkg-org/a'] }))
  put(code, 'pkg-org/b/package.json', json({ name: 'b', modules: ['mod-org/n'], principal: ['mod-org/n'], status: 'active', pending: [], signoff: { package: null, integration: null, regression: null } }))
  put(code, 'pkg-org/b/mrepo/packages/.layer.json', json({ packages: ['pkg-org/zz', 'pkg-org/b'] }))
  put(code, 'pkg-two/s/package.json', json({ name: 's', principal: ['mod-org/n'], status: 'dormant', pending: [], docs: true }))
  put(code, 'pkg-two/s/mrepo/packages/.layer.json', json({ packages: ['pkg-two/s'] }))
  put(code, 'tp-org/avsc/package.json', json({ name: 'avsc', version: '1.0.0' }))
  put(code, 'other-org/q/package.json', json({ name: 'q', principal: ['mod-org/o'], status: 'active', signoff }))
  return { cpi, out: join(cpi, 'sources/platform-state') }
}
const form = (cpi, args = []) => ({ protocol: 'cpi/plan', action: 'platform-state', uri: ['.'], args, flags: { at: cpi } })

test('cpi/plan/platform-state: state.json, the organisations orgs.json\'s packages organisations, the platforms the pins\', the statuses carried; every package of their folders whatever its status, every module; answered, the problems warned', async (t) => {
  const s = scene()
  const exec = standInExec()
  const a = await platformState(exec, form(s.cpi))
  t.is(a.message, `The Platform State Report written: ${s.out}, 3 packages, 4 modules, 4 problems.`)
  t.alike(a.attachments[0].value, { written: s.out, packages: 3, modules: 4, problems: 4 })
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['verbose', 'write'], ['warn', 'problems'], ['info', 'said']])
  const st = JSON.parse(readFileSync(join(s.out, 'state.json'), 'utf8'))
  t.alike(Object.keys(st), ['made', 'organisations', 'platforms', 'statuses', 'packages', 'modules', 'problems'])
  t.ok(!Number.isNaN(Date.parse(st.made)), 'made, a time')
  t.alike(st.organisations, ['pkg-none', 'pkg-org', 'pkg-two'], 'orgs.json\'s packages organisations, sorted, one with no folder among them')
  t.alike(st.platforms, ['linux-x64', 'darwin-arm64'])
  t.alike(st.statuses, ['active', 'deprecated', 'dormant', 'unknown'])
  t.alike(st.packages.map(p => p.name), ['pkg-org/a', 'pkg-org/b', 'pkg-two/s'], 'every package of their folders, sorted; another organisation\'s not read')
  const [a1, b, sp] = st.packages
  t.alike(Object.keys(a1), ['name', 'status', 'pending', 'signoff', 'modules', 'install', 'dependents', 'principalOf', 'nextBuild', 'nextInfo'])
  t.alike([a1.status, a1.pending, a1.signoff, sp.status, sp.signoff], ['active', ['its | issue'], signoff, 'dormant', null])
  t.alike([a1.modules, b.modules, sp.modules], [['mod-org/m'], ['mod-org/n'], []])
  t.alike([a1.install, b.install, sp.install], [['pkg-org/b'], ['pkg-org/zz'], []], 'its list but itself')
  t.alike([a1.dependents, b.dependents, sp.dependents], [[], ['pkg-org/a'], []])
  t.alike([a1.principalOf, b.principalOf, sp.principalOf], [['mod-org/m', 'mod-org/p'], ['mod-org/n'], ['mod-org/n']])
  t.alike(a1.nextBuild, ['mod-org/m', 'mod-org/p'], 'the next build: m (a .js file), p (both)')
  t.alike(a1.nextInfo, ['mod-org/n', 'mod-org/p'], 'the info: n (a page, a LICENSE, description, status, pending), p (both)')
  t.alike([b.nextBuild, b.nextInfo, sp.nextBuild, sp.nextInfo], [[], [], [], []], 'no copies, none')
  t.alike(st.modules.map(m => m.name), ['mod-org/m', 'mod-org/n', 'mod-org/o', 'mod-org/p'])
  const [m, n, o, p] = st.modules
  t.alike(Object.keys(m), ['name', 'status', 'pending', 'imports', 'principal', 'carriers'])
  t.alike([m.status, m.pending, o.status, p.status], ['active', ['a change to make'], 'unknown', 'deprecated'])
  t.alike([m.imports, n.imports, o.imports, p.imports], [['mod-org/n'], [], ['mod-org/n'], ['mod-org/m']], 'by a bare name, its own code only')
  t.alike([m.principal, n.principal, o.principal], [['pkg-org/a'], ['pkg-org/b', 'pkg-two/s'], []], 'another organisation\'s package not counted')
  t.alike([m.carriers, n.carriers, o.carriers, p.carriers], [['pkg-org/a'], ['pkg-org/a'], ['pkg-org/a'], ['pkg-org/a']])
  t.alike(st.problems, [
    'mod-org/n: more than one principal (pkg-org/b, pkg-two/s)',
    'mod-org/o: no principal',
    'pkg-org/a: its copy of mod-org/gone, not here',
    'pkg-org/b: its list names pkg-org/zz, not here'
  ])
})

test('cpi/plan/platform-state: report.md, its heading, the platforms, a package a row, a module a row, the problems after the tables; run again, written anew', async (t) => {
  const s = scene()
  await platformState(standInExec(), form(s.cpi))
  const md = readFileSync(join(s.out, 'report.md'), 'utf8')
  t.ok(md.startsWith('# Platform State Report\n\nThe state of every package and module'))
  t.ok(md.includes('- Organisations: pkg-none, pkg-org, pkg-two'))
  t.ok(md.includes('- Platforms: linux-x64, darwin-arm64'))
  t.ok(md.includes('| pkg-org/a | active | its \\| issue | 2026-12-01 | - | - | mod-org/m | pkg-org/b | - | mod-org/m, mod-org/p | mod-org/m, mod-org/p | mod-org/n, mod-org/p |'))
  t.ok(md.includes('| mod-org/n | active | - | - | pkg-org/b, pkg-two/s | pkg-org/a |'))
  t.ok(md.indexOf('## Problems') > md.indexOf('## Modules') && md.includes('- mod-org/o: no principal'))
  writeFileSync(join(s.out, 'left.json'), '{}')
  await platformState(standInExec(), form(s.cpi))
  t.absent(existsSync(join(s.out, 'left.json')), 'written anew')
})

test('cpi/plan/platform-state: a usage refused, an argument; nothing written', async (t) => {
  const s = scene()
  await t.exception(platformState(standInExec(), form(s.cpi, ['--json'])), /cpi\/plan\/platform-state \[--at=<CPI checkout>\]: no arguments, 1 given/)
  t.absent(existsSync(s.out))
})

test('cpi/plan/platform-state --dry-run: the report made, nothing written into sources/platform-state/', async (t) => {
  const s = scene()
  const exec = standInExec()
  const a = await platformState(exec, { ...form(s.cpi), flags: { at: s.cpi, 'dry-run': true } })
  t.is(a.message, `Dry run: the Platform State Report would be written: ${s.out}, 3 packages, 4 modules, 4 problems; nothing written.`)
  t.alike(a.attachments[0].value, { written: null, packages: 3, modules: 4, problems: 4 }, 'the report made, its counts')
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['warn', 'problems'], ['info', 'dryRun']])
  t.absent(existsSync(s.out), 'nothing written into sources/platform-state/')
})

hook('removed after', () => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
