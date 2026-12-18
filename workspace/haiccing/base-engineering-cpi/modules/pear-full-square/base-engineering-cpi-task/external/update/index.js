// update: cpi/task/update <org>/<package> [--bases], a package's moved-on
// modules brought in as is (README.md beside it), from the layer's root.
// Each module copy the package carries compared with its repository's main
// as is (lib/modules.js's same: CPI's own walk and filter, what is not the
// repository's left out); a moved-on one replaced whole by its repository,
// as is but its .git; each module's commit recorded in workspace/bases.json
// (lib/workspace.js), the one its copy now is; the package's movedOn
// removed. A moved-on module with other test files thrown, nothing
// replaced: a new task first (its dependencies not compared: the
// third-party code is CPI's list's, each at its latest). A package without
// modules/ (a new package's repository, empty but its LICENSE): nothing.
// The argument a package of the task set up, its folder and its base
// (lib/workspace.js's isSetUp), one mistyped or absent thrown. --bases, a
// package made in the task: its modules' bases recorded, nothing
// compared or replaced: a module without one, its repository's main; one
// with one kept (a module another package of the task carries). The clones
// in a folder of their own, removed after. Nothing committed (the next
// commit line, cpi/task/commit). --dry-run: the modules cloned into the
// scratch folder and compared as the run does, the moved-on ones said,
// nothing brought in or recorded (a scratch clone not the action's write);
// with --bases, the bases it would record read.
import process from 'bare-process'
import { mkdtempSync, rmSync, writeFileSync } from 'bare-fs'
import { inLayer, run, cpiOf, isSetUp, bases, setBase, carried, same, readJson } from 'base-engineering-cpi'

const USAGE = 'cpi/task/update <org>/<package> [--bases]'
const NAME = /^[a-z0-9-]+\/[a-z0-9-]+$/

// The form's arguments: one package, the flag --bases alone; -> what is
// wrong, or null.
function usageOf (args, flags) {
  if (args.length !== 1) return args.length ? `${args.length} arguments, one package` : 'no package given'
  if (!NAME.test(args[0])) return `${args[0]}, not <org>/<package>`
  const unknown = Object.keys(flags).filter(k => !['bases', 'dry-run'].includes(k) || flags[k] !== true)
  if (unknown.length) return `${unknown.map(k => `--${k}`).join(', ')}: not a flag of cpi/task/update`
  return null
}

// A folder's test files, sorted, one a line.
const tests = d => run('sh', ['-c', 'cd "$1" && { find test -type f 2>/dev/null || true; } | sort', 'sh', d])

// --bases: each module's base where it has none, its repository's main;
// recorded unless a dry run.
function recordedOf (modules, dryRun) {
  const recorded = modules.filter(m => !bases()[m])
    .map(m => ({ module: m, commit: run('git', ['ls-remote', `https://github.com/${m}`, 'HEAD']).split(/\s/)[0] }))
  if (!dryRun) for (const { module, commit } of recorded) setBase(module, commit)
  return { recorded, kept: modules.filter(m => !recorded.some(r => r.module === m)) }
}

// Each module cloned into tmp and compared with its copy: -> { moved,
// stopped, commits }.
function compared (pkg, modules, tmp) {
  const moved = []
  const stopped = []
  const commits = {}
  for (const module of modules) {
    const copy = `${pkg}/modules/${module}`
    const repo = `${tmp}/${module}`
    run('git', ['clone', '-q', '--depth', '1', `https://github.com/${module}`, repo])
    const commit = run('git', ['-C', repo, 'rev-parse', 'HEAD'])
    commits[module] = commit
    if (same(copy, repo)) continue
    if (tests(copy) !== tests(repo)) stopped.push({ module, commit })
    else moved.push({ module, commit })
  }
  return { moved, stopped, commits }
}

// The moved-on copies replaced whole, their bases recorded, movedOn
// removed: -> whether the package carried the note.
function replaced (pkg, moved, commits, tmp) {
  for (const { module } of moved) {
    const copy = `${pkg}/modules/${module}`
    run('sh', ['-c', 'cd "$1" && find . -mindepth 1 -maxdepth 1 ! -name node_modules -exec rm -rf {} +', 'sh', copy])
    run('sh', ['-c', 'cd "$1" && tar cf - --exclude=./.git . | (cd "$2" && tar xf -)', 'sh', `${tmp}/${module}`, `${process.cwd()}/${copy}`])
  }
  for (const [m, c] of Object.entries(commits)) setBase(m, c)
  const pj = readJson(`${pkg}/package.json`)
  if (!('movedOn' in pj)) return false
  delete pj.movedOn
  writeFileSync(`${pkg}/package.json`, JSON.stringify(pj, null, 2) + '\n')
  return true
}

// A dry run's answer, the modules compared in the scratch clones: the
// moved-on ones said, nothing brought in or recorded.
function dryRunOf (exec, name, moved) {
  const said = `Dry run: ${name}: ${moved.length ? `moved on, would be replaced: ${moved.map(m => `${m.module} ${m.commit.slice(0, 7)}`).join(', ')}` : 'no module moved on'}; nothing brought in, no base recorded, nothing committed.`
  exec.log('info', 'dryRun', said)
  return { message: said, attachments: [{ name: 'update', type: 'update', value: { package: name, moved, noteRemoved: false } }] }
}

export async function update (exec, { args = [], flags = {} } = {}) {
  const wrong = usageOf(args, flags)
  if (wrong) throw new Error(`${USAGE}: ${wrong}`)
  const name = args[0]
  inLayer('.')
  if (!isSetUp(name, cpiOf('.'))) throw new Error(`${USAGE}: ${name}, not a package of the task set up (workspace/${name}, its base in workspace/bases.json)`)
  const pkg = `workspace/${name}`
  const modules = carried(name)
  if (!modules.length) {
    const said = `${name}: no modules, nothing to update.`
    exec.log('info', 'none', said)
    return { message: said, attachments: [{ name: 'update', type: 'update', value: { package: name, modules: 0, moved: [] } }] }
  }
  const dryRun = flags['dry-run'] === true
  if (flags.bases === true) {
    const { recorded, kept } = await exec.step('bases', r => `${r.recorded.length} ${r.recorded.length === 1 ? 'base' : 'bases'} ${dryRun ? 'to record' : 'recorded'}, ${r.kept.length} kept.`, () => recordedOf(modules, dryRun))
    const said = `${dryRun ? 'Dry run: ' : ''}${name}: its modules' bases: ${recorded.length ? `${dryRun ? 'would be recorded' : 'recorded'}, ${recorded.map(r => `${r.module} ${r.commit.slice(0, 7)}`).join(', ')}` : 'none recorded'}; ${kept.length ? `kept, ${kept.join(', ')}` : 'none kept'}; nothing compared or replaced, nothing committed.`
    exec.log('info', dryRun ? 'dryRun' : 'bases', said)
    return { message: said, attachments: [{ name: 'update', type: 'update', value: { package: name, recorded, kept } }] }
  }
  const tmp = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/cpi-update-`)
  let moved
  let noteRemoved
  try {
    const c = await exec.step('compare', r => `${modules.length} ${modules.length === 1 ? 'module' : 'modules'} compared: ${r.moved.length} moved on, ${r.stopped.length} with other test files.`, () => compared(pkg, modules, tmp))
    if (c.stopped.length) throw new Error(`${name}: ${c.stopped.map(s => `${s.module} (${s.commit.slice(0, 7)})`).join(', ')}: moved on with other test files, a new task first; nothing replaced`)
    moved = c.moved
    if (dryRun) return dryRunOf(exec, name, moved)
    noteRemoved = await exec.step('replace', `${c.moved.length} replaced, each module's base recorded.`, () => replaced(pkg, c.moved, c.commits, tmp))
  } finally { rmSync(tmp, { recursive: true, force: true }) }
  const said = `${name}: ${moved.length ? `moved on, replaced: ${moved.map(m => `${m.module} ${m.commit.slice(0, 7)}`).join(', ')}` : 'no module moved on'}; each module's base recorded${noteRemoved ? ', movedOn removed' : ''}; nothing committed.`
  exec.log('info', 'updated', said)
  return { message: said, attachments: [{ name: 'update', type: 'update', value: { package: name, moved, noteRemoved } }] }
}
