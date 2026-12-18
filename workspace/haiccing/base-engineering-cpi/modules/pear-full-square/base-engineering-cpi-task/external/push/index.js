// push: cpi/task/push <org>/<package> <signed-off commit>, local's (README.md
// beside it): from the layer's root, the signed-off change of a package of
// the task and of the additional repositories, each into its repository,
// each against its base in workspace/bases.json: the copy at the
// signed-off commit against its repository at that commit. --also-only,
// no package: the additional repositories alone. A task's packages each
// so, a run each, in the plan's order, a changed module's principal
// package first; the additional repositories pushed with the first, found
// there already by the others. Everything checked before anything is
// pushed:
//   each module the package carries: its copy at the signed-off commit
//     against its repository's main, as is (lib/modules.js); the same,
//     skipped; unchanged from its base, skipped; else changed, any module
//     the package carries, its main its base
//   each additional repository changed: its main its base, or the change
//     there already (a rerun); one with no commit (a new one) as at its
//     base, git's empty tree, local's copy an empty clone
//   the package: its main its base, or this task's signoff.package there
//     already (a rerun)
// A main moved on from its base thrown, named (cpi/task/update-base; a
// module, cpi/task/update); a repository with no base thrown, the work
// cannot be done without it. The info check not here: cpi/task/commit's,
// its one place.
// Then each changed module's copy written over its repository as is (its
// tracked files replaced; what local's copy ignores left), committed,
// pushed; each additional repository's change applied as a diff
// (modules/node_modules/ left out), committed (`<label>: info, ...`, but
// one whose code may change), pushed; the package's change applied, then
// its signoff.package naming its pushed commit. A change's diff: from its
// base (fetched into the layer from local's copy, objects only; the empty
// tree never) to the copy at the signed-off commit, written straight to its
// file; a rerun finds it there. Each repository written in local's own
// copy (lib/repos.js), never a scratch clone nor sources/; the folders of
// its own in TMPDIR, removed after. --dry-run: everything but the push,
// each copy then back to origin/main (with no commit on GitHub, empty
// again).
import process from 'bare-process'
import { openSync, closeSync, mkdtempSync, mkdirSync, rmSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { inLayer, read, run, git, cpiOf, packages, bases, carried, additional, changesAgainst, baseRepo, carriesCode, copyOf, pushCopy, resetCopy, mainOf, same, writeSignoff } from 'base-engineering-cpi'

const USAGE = 'cpi/task/push <org>/<package> <signed-off commit> | --also-only <signed-off commit> [--dry-run]'
const NAME = /^[a-z0-9-]+\/[a-z0-9-]+$/

// The form's arguments: a package and the signed-off commit, or with
// --also-only the commit alone; -> what is wrong, or null.
function usageOf (args, flags) {
  const unknown = Object.keys(flags).filter(k => !['also-only', 'dry-run'].includes(k))
  if (unknown.length) return `${unknown.map(k => `--${k}`).join(', ')}: not a flag of cpi/task/push`
  if (flags['also-only'] !== undefined && flags['also-only'] !== true) return '--also-only takes no value'
  const alsoOnly = flags['also-only'] === true
  const want = alsoOnly ? 1 : 2
  if (args.length !== want) return `${args.length} ${args.length === 1 ? 'argument' : 'arguments'}, ${alsoOnly ? 'the signed-off commit alone' : 'a package and the signed-off commit'}`
  if (!alsoOnly && !NAME.test(args[0])) return `${args[0]}, not <org>/<package>`
  return null
}

const slug = r => r.replace('/', '-')
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`

// The push's work in the layer, its folder of its own (tmp): what each
// repository's copy is, its change, local's copies it was handed.
function pushing ({ cpi, signedFull, base, tmp }) {
  const touched = []
  // A folder of the layer at the signed-off commit, extracted.
  const extract = (path, to) => {
    mkdirSync(to, { recursive: true })
    run('sh', ['-c', `git archive ${signedFull} "${path}" | tar -x -C "${to}" --strip-components=${path.split('/').length}`])
    return to
  }
  // A repository's change: the diff from its base (fetched into the layer
  // from local's copy, objects only; the empty tree, held by every
  // repository, never) to its copy at the signed-off commit,
  // modules/node_modules/ left out, written straight to its file (never
  // read through a pipe: lib/run.js).
  const patchOf = (repo, at, sub) => {
    const b = base[repo]
    baseRepo(repo, b, cpi)
    if (spawnSync('git', ['cat-file', '-e', `${b}^{tree}`]).status !== 0) run('git', ['fetch', '-q', '--no-tags', at, b])
    const patch = `${tmp}/${slug(repo)}.patch`
    const fd = openSync(patch, 'w')
    let d
    try {
      d = spawnSync('git', ['diff', '--binary', '--no-color', '--no-ext-diff', '--no-textconv', '--src-prefix=a/', '--dst-prefix=b/', b, `${signedFull}:${sub}`, '--', '.', ':(exclude)modules/node_modules'], { stdio: ['ignore', fd, 'pipe'] })
    } finally { closeSync(fd) }
    if (d.status !== 0) throw new Error(`${repo}: its diff from its base failed: ${String(d.stderr ?? '').trim()}`)
    return patch
  }
  // Whether the change is there already (a rerun).
  const already = (repo, at, sub) => spawnSync('git', ['-C', at, 'apply', '-R', '--check', '-p1', patchOf(repo, at, sub)]).status === 0
  // Applied unless already there; -> true if it was.
  const applyDiff = (repo, at, sub) => {
    if (already(repo, at, sub)) return true
    run('git', ['-C', at, 'apply', '-p1', patchOf(repo, at, sub)])
    return false
  }
  const clone = r => { const at = copyOf(r, cpi); touched.push(at); return at }
  // A repository at a commit, its files only, from local's copy (its
  // working tree never read: what it ignores is local's).
  const cloneAt = (r, at, commit) => {
    const to = `${tmp}/at/${slug(r)}-${commit}`
    mkdirSync(to, { recursive: true })
    if (spawnSync('git', ['-C', at, 'cat-file', '-e', `${commit}^{commit}`]).status !== 0) run('git', ['-C', at, 'fetch', '-q', 'origin', commit])
    run('sh', ['-c', `git -C "${at}" archive ${commit} | tar -x -C "${to}"`])
    return to
  }
  // A repository's copy at the signed-off commit changed from its base.
  const changed = (repo, sub) => changesAgainst(baseRepo(repo, base[repo], cpi), base[repo], sub, signedFull).length > 0
  return { touched, extract, already, applyDiff, clone, cloneAt, changed }
}

// The checks, before anything is pushed: -> { modules, alsoAt, pkgAt,
// pkgMain, pkgDone }.
function checked ({ name, dir, label, base, signedFull, cpi }, p) {
  const moved = (r, main, how) => { throw new Error(`${r}: its main ${main} moved on from its base ${base[r]}; the copy brought up to date first: ${how}`) }
  // Each module the package carries: already its repository's main (a
  // rerun, or not changed), or unchanged from its base (its repository
  // moved on since update), skipped; else changed, its main its base.
  const modules = []
  for (const m of name ? carried(name, signedFull) : []) {
    const copy = p.extract(`${dir}/modules/${m}`, `${p.tmp}/copy/${m}`)
    const at = p.clone(m)
    if (same(copy, p.cloneAt(m, at, 'HEAD'))) continue
    if (!base[m]) throw new Error(`${m}: changed, no base in workspace/bases.json (cpi/task/update)`)
    const was = p.cloneAt(m, at, base[m])
    if (same(copy, was)) continue
    const main = run('git', ['-C', at, 'rev-parse', 'HEAD'])
    if (main !== base[m]) moved(m, main, `cpi/task/update ${name}`)
    modules.push({ module: m, copy, at })
  }
  // Each additional repository changed from its base: its main its base
  // (with no commit, the empty tree), or the change there already (a rerun).
  const alsoAt = []
  for (const r of additional(signedFull)) {
    if (!base[r]) throw new Error(`${r}: no base in workspace/bases.json (cpi/task/setup ${r} --also)`)
    const sub = `workspace/also/${r}`
    if (!p.changed(r, sub)) continue
    alsoAt.push({ repo: r, at: p.clone(r), sub, coded: carriesCode(r, cpi) })
  }
  for (const { repo, at, sub } of alsoAt) {
    const main = mainOf(at)
    if (main !== base[repo] && !p.already(repo, at, sub)) moved(repo, main, `cpi/task/update-base ${repo}`)
  }
  // The package: its main its base, or this task's signoff.package there
  // already (a rerun: the package done).
  const pkgAt = name && p.clone(name)
  const pkgMain = name && run('git', ['-C', pkgAt, 'rev-parse', 'HEAD'])
  const pkgDone = Boolean(name) && pkgMain !== base[name] && run('git', ['-C', pkgAt, 'log', '-1', '--format=%s']).startsWith(`${label}: signoff.package, `)
  if (name && pkgMain !== base[name] && !pkgDone) moved(name, pkgMain, `cpi/task/update-base ${name}`)
  return { modules, alsoAt, pkgAt, pkgMain, pkgDone }
}

export async function push (exec, { args = [], flags = {} } = {}) {
  const wrong = usageOf(args, flags)
  if (wrong) throw new Error(`${USAGE}: ${wrong}`)
  const dryRun = flags['dry-run'] === true
  const alsoOnly = flags['also-only'] === true
  const [name, signed] = alsoOnly ? [null, args[0]] : args
  inLayer('.')
  const cpi = cpiOf('.')
  if (name) {
    const pkgs = packages(cpi)
    if (!pkgs.includes(name)) throw new Error(`${USAGE}: ${name}, not a package of the task (${pkgs.join(', ') || 'none in workspace/'})`)
  }
  const base = bases()
  if (name && !base[name]) throw new Error(`${name}: no base in workspace/bases.json`)
  const r = read('git', ['rev-parse', '--verify', '-q', `${signed}^{commit}`])
  if (r.status !== 0) throw new Error(`${USAGE}: ${signed}, not a commit`)
  const signedFull = String(r.stdout).trim()
  if (spawnSync('git', ['merge-base', '--is-ancestor', signedFull, 'HEAD']).status !== 0) throw new Error(`${USAGE}: ${signed}, not in the layer's history`)
  const dir = name && `workspace/${name}`
  const label = git('symbolic-ref', '--short', 'HEAD').slice('task/'.length)
  const date = git('log', '-1', '--format=%cs', signedFull)
  const msg = `${label}: from engineering-cpi task/${label} at ${signedFull}`
  const tmp = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/cpi-push-`)
  try {
    const p = { tmp, ...pushing({ cpi, signedFull, base, tmp }) }
    const c = await exec.step('checks', k => `Checked: ${count(k.modules.length, 'module', 'modules')}, ${count(k.alsoAt.length, 'additional repository', 'additional repositories')} changed${name ? `, ${name} ${k.pkgDone ? 'pushed already' : 'at its base'}` : ''}.`, () => checked({ name, dir, label, base, signedFull, cpi }, p))

    // The pushes: the modules, the additional repositories, the package
    // last (its signoff.package the end of the push).
    const out = { package: name, signed: signedFull, dryRun, modules: [], also: [] }
    const would = dryRun ? 'would push' : 'pushed'
    for (const { module, copy, at } of c.modules) {
      // Its tracked files replaced by the copy's; what the copy ignores
      // (local's node_modules/, a build's output) left as it is.
      const commit = await exec.step('module', k => `${module}: ${would} ${k}.`, () => {
        run('git', ['-C', at, 'rm', '-rqf', '--ignore-unmatch', '.'])
        run('sh', ['-c', `cd "${copy}" && tar cf - . | (cd "${at}" && tar xf -)`])
        run('git', ['-C', at, 'add', '-A'])
        run('git', ['-C', at, 'commit', '-q', '-m', msg])
        if (!dryRun) pushCopy(at)
        return run('git', ['-C', at, 'rev-parse', 'HEAD'])
      })
      out.modules.push({ module, commit })
    }
    for (const { repo, at, sub, coded } of c.alsoAt) {
      const done = await exec.step('also', k => `${repo}: ${k.already ? 'its change there already' : `${would} ${k.commit}`}.`, () => {
        if (p.applyDiff(repo, at, sub)) return { repo, already: true }
        run('git', ['-C', at, 'add', '-A'])
        run('git', ['-C', at, 'commit', '-q', '-m', coded ? msg : `${label}: info, from engineering-cpi task/${label} at ${signedFull}`])
        if (!dryRun) pushCopy(at)
        return { repo, commit: run('git', ['-C', at, 'rev-parse', 'HEAD']), already: false }
      })
      out.also.push(done)
    }
    if (!name) out.pushed = null
    else if (c.pkgDone) out.pushed = { already: true, signoff: c.pkgMain }
    else {
      out.pushed = await exec.step('package', k => `${name}: ${would} ${k.commit}, its signoff.package ${k.signoff}.`, () => {
        const at = c.pkgAt
        if (p.changed(name, dir) && !p.applyDiff(name, at, dir)) {
          run('git', ['-C', at, 'add', '-A'])
          run('git', ['-C', at, 'commit', '-q', '-m', msg])
        }
        const P = run('git', ['-C', at, 'rev-parse', 'HEAD'])
        // signoff.package's line only, the file's layout kept.
        writeSignoff(`${at}/package.json`, 'package', { date, commit: P })
        run('git', ['-C', at, 'commit', '-q', '-am', `${label}: signoff.package, ${P}`])
        if (!dryRun) pushCopy(at)
        return { commit: P, signoff: run('git', ['-C', at, 'rev-parse', 'HEAD']) }
      })
      out.diff = run('git', ['-C', c.pkgAt, 'diff', '--stat', base[name], 'HEAD'])
    }
    // A dry run: each copy back to origin/main, nothing left of it.
    if (dryRun) await exec.step('reset', `${count(p.touched.length, 'copy', 'copies')} back to origin/main.`, () => { for (const at of p.touched) resetCopy(at) })

    const parts = [
      `${count(out.modules.length, 'module', 'modules')}${out.modules.length ? ` (${out.modules.map(m => m.module).join(', ')})` : ''}`,
      `${count(out.also.length, 'additional repository', 'additional repositories')}${out.also.length ? ` (${out.also.map(a => `${a.repo}${a.already ? ', there already' : ''}`).join('; ')})` : ''}`,
      ...(!name ? [] : out.pushed.already ? [`${name} there already, its signoff.package ${out.pushed.signoff.slice(0, 7)}`] : [`${name} at ${out.pushed.commit.slice(0, 7)}, its signoff.package ${out.pushed.signoff.slice(0, 7)}`])
    ]
    const what = name ?? 'the additional repositories'
    const said = dryRun
      ? `Dry run: ${what}, signed off at ${signedFull.slice(0, 7)}: would push ${parts.join('; ')}; each copy back to origin/main, nothing pushed.`
      : `Pushed: ${what}, signed off at ${signedFull.slice(0, 7)}: ${parts.join('; ')}.`
    exec.log('info', dryRun ? 'dryRun' : 'pushed', said)
    return { message: said, attachments: [{ name: 'push', type: 'push', value: out }] }
  } finally { rmSync(tmp, { recursive: true, force: true }) }
}
