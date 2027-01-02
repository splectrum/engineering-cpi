// Update (update): a workspace package brought up from sources before
// test, its modules and its base folders. update.js's part the
// bookkeeping: each module's repository, and the base package's where the
// package names a base (its package.json's base), cloned from its main into
// a folder of its own, removed after; the comparing and the writing the
// builder's (its module in sources/code/, lib/sources.js):
// package/module-update over the package's modules, then package/base-update
// over its base folders, each answering what it found and wrote, a line
// each, on stderr; a module whose test files differ stops it, the
// builder's, nothing written (its dependencies not compared: the
// third-party code is CPI's list's, each at its latest,
// lib/third-party.js). Then each clone's commit recorded in
// workspace/bases.json (lib/layer.js), the modules', the ones the copies
// now are, and the base package's where none is recorded (one recorded
// kept, as --bases keeps it: one key serving a repository's copy and a
// base package's base, docs/execution/layers.md's known issue); the
// package's movedOn removed. A
// package without modules/ (a new package's repository, empty but its
// LICENSE): its base folders alone, or nothing. A task's packages each so,
// a run each, in the plan's order: a module two of them carry recorded
// once, its base its repository's (update bringing each copy to it).
// --bases, a package made in the task (a clone of the builder package, its
// own layer added), or a module created in a package (package/create-module): its modules' and its base package's bases recorded,
// nothing compared or replaced: one without a base, its repository's main
// (a new principal's, empty but its LICENSE), one with one kept (a module
// another package of the task carries, its copy that one's). Nothing
// committed (the next commit line, commit.js). Run from the layer's root.
//   bare <cpi>/scripts/update.js <org>/<package> [--bases] [--step=<label>]
import process from 'bare-process'
import { writeFileSync, existsSync } from 'bare-fs'
import { run, inLayer, fail, refuse, temp } from './lib/run.js'
import { logRun } from './lib/log.js'
import { bases, setBase, carried } from './lib/layer.js'
import { readJson, builder } from './lib/sources.js'

const { args, started } = logRun('cpi/task/update')
const name = args.find(a => !a.startsWith('--'))
const only = args.includes('--bases')
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name) || args.some(a => a.startsWith('--') && a !== '--bases')) refuse('bare <cpi>/scripts/update.js <org>/<package> [--bases] [--step=<label>]')
inLayer()
started()
const pkg = `workspace/${name}`

// The package's modules, <org>/<name>, none without modules/; its base
// package, none where it names none.
const modules = carried(name)
const base = existsSync(`${pkg}/package.json`) ? readJson(`${pkg}/package.json`).base ?? null : null
if (!modules.length && !base) { console.log(JSON.stringify({ package: name, moved: [], noteRemoved: false })); process.exit(0) }

// --bases: each base where it has none, its repository's main.
if (only) {
  const repos = base ? [...modules, base] : modules
  const recorded = repos.filter(r => !bases()[r])
    .map(r => ({ module: r, commit: run('git', ['ls-remote', `https://github.com/${r}`, 'HEAD']).split(/\s/)[0] }))
  for (const { module, commit } of recorded) setBase(module, commit)
  console.log(JSON.stringify({ package: name, recorded, kept: repos.filter(r => !recorded.some(x => x.module === r)) }))
  process.exit(0)
}

// The builder's actions, their exec: its log and steps on stderr.
const exec = {
  log: (level, event, line) => console.error(`${level} ${event}: ${line}`),
  step: async (event, line, fn) => { const r = await fn(); console.error(`verbose ${event}: ${typeof line === 'function' ? line(r) : line}`); return r }
}
const { moduleUpdate } = await import(`${builder}/external/module-update/index.js`)
const { baseUpdate } = await import(`${builder}/external/base-update/index.js`)

// Each repository cloned from its main into a folder of tmp.
const tmp = temp()
const commits = {}
const clone = (r, at) => {
  run('git', ['clone', '-q', '--depth', '1', `https://github.com/${r}`, `${at}/${r}`])
  commits[r] = run('git', ['-C', `${at}/${r}`, 'rev-parse', 'HEAD'])
}
for (const m of modules) clone(m, `${tmp}/modules`)
if (base) clone(base, `${tmp}/base`)

const out = { package: name, moved: [] }
try {
  if (modules.length) {
    const said = await moduleUpdate(exec, { args: [pkg], flags: { modules: `${tmp}/modules` } })
    out.moved = said.split('\n').map(l => /^Replaced: ([^,]+),/.exec(l)?.[1]).filter(Boolean).map(module => ({ module, commit: commits[module] }))
  }
  if (base) {
    const said = await baseUpdate(exec, { args: [pkg], flags: { base: `${tmp}/base/${base}` } })
    out.base = { repo: base, commit: commits[base], files: said.split('\n').filter(l => /^(?:Added|Changed|Removed): /.test(l)) }
  }
} catch (err) { fail(`${name}: ${err.message}`) }

// The bases recorded, the base package's once recorded kept; movedOn
// removed.
const kept = base && bases()[base] ? base : null
for (const [r, c] of Object.entries(commits)) if (r !== kept) setBase(r, c)
out.noteRemoved = false
if (existsSync(`${pkg}/package.json`)) {
  const pj = readJson(`${pkg}/package.json`)
  if ('movedOn' in pj) { delete pj.movedOn; writeFileSync(`${pkg}/package.json`, JSON.stringify(pj, null, 2) + '\n'); out.noteRemoved = true }
}
console.log(JSON.stringify(out))
