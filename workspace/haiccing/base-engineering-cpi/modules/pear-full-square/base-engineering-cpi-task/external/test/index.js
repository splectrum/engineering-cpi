// test: cpi/task/test <org>/<package>, a package of the task pre-released
// (README.md beside it), from the layer's root: baseline and package-test.
// Each module the package carries that another of the task's packages
// carries too, their copies equal (lib/modules.js's same), so the root's
// copy, the package's, is every package's; a difference thrown, the
// modules named. Then its pre-release (lib/prerelease.js): workspace/build/
// seeded from sources/release/ with its list's packages, then
// base-package-builder's package-test.js over the workspace as its root
// (workspaceRoot: the task's module changes kept, the task's builder, the
// third-party code planning's root's, the task's own copies laid over it),
// its full set run from the bundle; its totals from the report
// (test-reports/full.json). What the builder writes into the package (its
// module copies, modules/README.md, third-party.json, test-reports/) is
// pushed with it. A unit failing, thrown, its totals said. The argument a
// package of the task (lib/workspace.js's packages). The info check not
// here: cpi/task/commit's, its one place. --dry-run: the checks, nothing
// seeded, built or run.
import process from 'bare-process'
import { inLayer, cpiOf, packages, carried, same, listOf, seedBuild, workspaceRoot, preRelease, readJson } from 'base-engineering-cpi'

const USAGE = 'cpi/task/test <org>/<package>'

// The modules the package carries that another package carries too, their
// copies not equal: -> ['<module> (<other package>)', ...].
const unequalOf = (work, name, pkgs) => pkgs.filter(p => p !== name)
  .flatMap(p => carried(p).filter(m => carried(name).includes(m))
    .filter(m => !same(`${work}/${name}/modules/${m}`, `${work}/${p}/modules/${m}`)).map(m => `${m} (${p})`))

// The report's totals: -> { units, tests, asserts, failed }.
function totalsOf (res) {
  const sum = k => res.units.reduce((n, u) => n + u[k].passed, 0) + '/' + res.units.reduce((n, u) => n + u[k].total, 0)
  return { units: res.units.length, tests: sum('tests'), asserts: sum('asserts'), failed: res.units.filter(u => !u.ok).map(u => u.unit) }
}

export async function test (exec, { args = [], flags = {} } = {}) {
  const unknown = Object.keys(flags).filter(k => k !== 'dry-run' || flags[k] !== true)
  if (args.length !== 1 || unknown.length) throw new Error(`${USAGE}: ${unknown.length ? `${unknown.map(k => `--${k}`).join(', ')}: not a flag of cpi/task/test` : args.length ? `${args.length} arguments, one package` : 'no package given'}`)
  const name = args[0]
  inLayer('.')
  const cpi = cpiOf('.')
  const pkgs = packages(cpi)
  if (!pkgs.includes(name)) throw new Error(`${USAGE}: ${name}, not a package of the task (${pkgs.join(', ') || 'none in workspace/'})`)
  const work = `${process.cwd()}/workspace`
  const unequal = await exec.step('copies', u => u.length ? `${u.length} carried module copies not equal.` : 'Each module carried by another package too, its copies equal.', () => unequalOf(work, name, pkgs))
  if (unequal.length) throw new Error(`${name}: module copies not equal across the task's packages: ${unequal.join(', ')}`)
  if (flags['dry-run'] === true) {
    const said = `Dry run: ${name} would be pre-released over the workspace and its full set run; nothing seeded, built or run.`
    exec.log('info', 'dryRun', said)
    return { message: said, attachments: [{ name: 'test', type: 'test', value: { package: name, ok: null, content: null, units: null, tests: null, asserts: null, failed: [] } }] }
  }
  await exec.step('seed', `${work}/build seeded from sources/release/.`, () => seedBuild(`${work}/build`, name.split('/')[0], listOf(work, name).filter(p => p !== name), cpi))
  const root = await exec.step('root', 'The workspace its root.', () => workspaceRoot(exec, name, cpi))
  const pre = await exec.step('prerelease', p => `${name} pre-released, ok ${p.ok}.`, () => preRelease(exec, work, name, root, cpi))
  const res = readJson(`${work}/${name}/test-reports/full.json`)
  const t = totalsOf(res)
  const value = { package: name, ok: pre.ok && res.ok, content: pre.content, ...t }
  const totals = `${t.units} ${t.units === 1 ? 'unit' : 'units'}, tests ${t.tests}, asserts ${t.asserts}`
  if (!value.ok) throw new Error(`${name}: its pre-release failed: ${t.failed.length ? `${t.failed.join(', ')} failing` : 'not ok'}; ${totals}`)
  const said = `Tested: ${name}, its pre-release passed, ${totals}; content ${pre.content}.`
  exec.log('info', 'tested', said)
  return { message: said, attachments: [{ name: 'test', type: 'test', value }] }
}
