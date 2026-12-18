// integrate: cpi/task/integrate <org>/<package>, local's (README.md beside
// it): from the layer's root, after the push, a package of the task
// pre-released from the task's workspace into workspace/build/, and the
// packages whose minimal install includes it, but itself, deployed from
// there and their runtime tests (deployed) run; all passing, the release
// sign-off, signoff.integration, written into the package's repository
// and pushed. A task's packages each so, a run each, in push's order;
// workspace/build/ rebuilt by each run, the package's own build: run again
// just before its cpi/task/publish. An empty set is not by accident: said,
// signed off. sources/ as it is, never brought up to date here.
//   its main        the commit push pushed, its signoff.package, read from
//                   the package's repository itself: local's own copy
//                   (lib/repos.js's copyOf, synced with GitHub); its
//                   signoff.integration for it there already, nothing done
//   workspace/build/  seeded from sources/release/ with the bundles,
//                   entries and addons of every package in the lists of
//                   those it deploys and of the changed one; then the
//                   pre-release (lib/prerelease.js, the workspace its root,
//                   as package-test ran it); the builder's output at debug
//   movedOn         each carried module whose repository's main in
//                   sources/code/ differs from the package's copy, as is
//                   (moved on since the push: said, not built in)
//   each deployed set's last line kept in the result, its output at debug;
//   a failing set's output said in the error thrown
// A package with no bundle (no modules/: an installer): no pre-release.
// The workspace against its main not checked here: push's and package-test's
// state, not this action's. --dry-run: the packages it would deploy, each
// with whether it has a deployed set, how many would run; nothing run or
// written.
import process from 'bare-process'
import { existsSync } from 'bare-fs'
import { inLayer, read, run, cpiOf, sourcesOf, packages, bases, copyOf, readJson, listOf, packagesHere, seedBuild, workspaceRoot, preRelease, same, pushSignoff } from 'base-engineering-cpi'

const USAGE = 'cpi/task/integrate <org>/<package> [--dry-run]'

// The form's arguments: one package, no flag but --dry-run; -> what is
// wrong, or null.
function usageOf (args, flags) {
  const unknown = Object.keys(flags).filter(k => k !== 'dry-run' || flags[k] !== true)
  if (unknown.length) return `${unknown.map(k => `--${k}`).join(', ')}: not a flag of cpi/task/integrate`
  if (args.length !== 1) return args.length ? `${args.length} arguments, one package` : 'no package given'
  return null
}

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`

export async function integrate (exec, { args = [], flags = {} } = {}) {
  const wrong = usageOf(args, flags)
  if (wrong) throw new Error(`${USAGE}: ${wrong}`)
  const dryRun = flags['dry-run'] === true
  const name = args[0]
  inLayer('.')
  const cpi = cpiOf('.')
  const pkgs = packages(cpi)
  if (!pkgs.includes(name)) throw new Error(`${USAGE}: ${name}, not a package of the task (${pkgs.join(', ') || 'none in workspace/'})`)
  const org = name.split('/')[0]
  const code = `${sourcesOf(cpi)}/code`
  const work = `${process.cwd()}/workspace`
  const build = `${work}/build`

  // The package's main, the commit push pushed: local's own copy, synced
  // with GitHub. The signed-off commit there; done already for it?
  const main = await exec.step('main', m => `${name}'s main, local's copy ${m}.`, () => copyOf(name, cpi))
  const pj = readJson(`${main}/package.json`)
  const commit = pj.signoff?.package?.commit
  if (!commit) throw new Error(`${name}: no signoff.package on its main, nothing to integrate (cpi/task/push)`)
  if (pj.signoff?.integration?.commit === commit) {
    const said = `${name}: integrated already at ${commit.slice(0, 7)}, its signoff.integration there; nothing done.`
    exec.log('info', 'already', said)
    return { message: said, attachments: [{ name: 'integrate', type: 'integrate', value: { package: name, commit, already: true } }] }
  }

  // The packages whose minimal install includes it, but itself: the
  // active packages of its organisation whose list names it.
  const affected = packagesHere(code, o => o === org).filter(p => p !== name).filter(p => listOf(code, p).includes(name)).sort()
    .map(p => ({ package: p, deployed: existsSync(`${code}/${p}/test/deployed`) }))
  const willRun = affected.filter(a => a.deployed).length
  const sets = `${count(affected.length, 'package', 'packages')} to deploy${affected.length ? ` (${affected.map(a => `${a.package}${a.deployed ? '' : ', no deployed set'}`).join('; ')})` : ''}, ${willRun} ${willRun === 1 ? 'set' : 'sets'} to run`
  if (dryRun) {
    const said = `Dry run: ${name} at ${commit.slice(0, 7)}: ${sets}; nothing run or written.`
    exec.log('info', 'dryRun', said)
    return { message: said, attachments: [{ name: 'integrate', type: 'integrate', value: { package: name, commit, dryRun: true, affected, willRun } }] }
  }

  // workspace/build/ seeded from the release, then the pre-release into it
  let pre = null
  if (existsSync(`${work}/${name}/modules`)) {
    await exec.step('seed', `${build} seeded from sources/release/.`, () => seedBuild(build, org, [...affected.flatMap(a => listOf(code, a.package)), ...listOf(code, name)].filter(p => p !== name), cpi))
    const root = await exec.step('root', 'The workspace its root.', () => workspaceRoot(exec, name, cpi))
    pre = await exec.step('prerelease', r => `${name} pre-released, ok ${r.ok}.`, () => preRelease(exec, work, name, root, cpi))
    if (!pre.ok) throw new Error(`${name}: the pre-release failed: ${JSON.stringify(pre)}`)
  }

  // The carried modules moved on since: said, not built in
  const ws = `${work}/${name}`
  const movedOn = Object.keys(bases()).filter(m => existsSync(`${ws}/modules/${m}`) && existsSync(`${code}/${m}/.git`))
    .filter(m => !same(`${ws}/modules/${m}`, `${code}/${m}`))
    .map(m => ({ module: m, main: run('git', ['-C', `${code}/${m}`, 'rev-parse', 'HEAD']) }))
  if (movedOn.length) exec.log('warn', 'movedOn', `Moved on since the push, not built in: ${movedOn.map(m => `${m.module} (${m.main.slice(0, 7)})`).join(', ')}.`)

  // Each deployed set, from workspace/build/, its output at debug
  const env = { ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])), SOURCES: build }
  const results = []
  const outputs = new Map()
  for (const a of affected) {
    if (!a.deployed) { results.push({ ...a, ran: false }); continue }
    const r = await exec.step('deployed', x => `${a.package}: its deployed set ${x.result.ok ? 'passed' : 'failed'}, ${x.result.last}.`, () => {
      const e = readJson(`${build}/${org}/manifest.json`).packages[a.package]
      const got = read(process.execPath, [`${build}/${e.file}`, '/test/deployed'], { env })
      const said = [String(got.stdout).trim(), String(got.stderr ?? '').trim()].filter(Boolean).join('\n')
      if (said) exec.log('debug', 'integrate.deployed', said)
      return { result: { ...a, ran: true, ok: got.status === 0, last: String(got.stdout).trim().split('\n').at(-1) }, said }
    })
    results.push(r.result)
    if (!r.result.ok) outputs.set(a.package, r.said)
  }
  const failed = results.filter(r => r.ran && !r.ok)
  const none = results.filter(r => !r.ran).map(r => r.package)
  // a failing set's output said in the error, as the builder's (preRelease)
  if (failed.length) throw new Error(`${name}: ${count(failed.length, 'deployed set', 'deployed sets')} failing, nothing signed off: ${failed.map(f => `${f.package} (${f.last})${outputs.get(f.package) ? `; its set said: ${outputs.get(f.package)}` : ''}`).join('; ')}`)

  // The release sign-off
  const label = run('git', ['symbolic-ref', '--short', 'HEAD']).slice('task/'.length)
  const date = new Date().toISOString().slice(0, 10)
  const signoff = await exec.step('signoff', s => s ? `signoff.integration pushed, ${s}.` : 'signoff.integration there already.', () => pushSignoff({ repo: name, key: 'integration', value: { date, commit }, message: `${label}: signoff.integration, ${commit}${affected.length ? '' : ' (no package\'s minimal install includes it)'}`, cpi }))
  const value = { package: name, commit, pre, results, none, movedOn, empty: affected.length === 0, ok: true, signoff }
  const ran = results.filter(r => r.ran).length
  const said = `Integrated: ${name} at ${commit.slice(0, 7)}${pre ? `, pre-released, content ${pre.content}` : ', no bundle'}; ${affected.length ? `${count(affected.length, 'package', 'packages')} deployed, ${ran} ${ran === 1 ? 'set' : 'sets'} passed${none.length ? `, ${none.join(', ')} with none` : ''}` : 'no package\'s minimal install includes it'}${movedOn.length ? `; moved on, not built in: ${movedOn.map(m => m.module).join(', ')}` : ''}; signoff.integration ${signoff ? `pushed, ${signoff.slice(0, 7)}` : 'there already'}.`
  exec.log('info', 'integrated', said)
  return { message: said, attachments: [{ name: 'integrate', type: 'integrate', value }] }
}
