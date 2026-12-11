// Module update (step 7): each module copy in a workspace package
// compared with its repository's main as is (base-engineering-platform's
// walk and skipOurs, from its clone: what is not the repository's left
// out); a moved-on one replaced whole by its repository, as is but its
// .git; each module's commit recorded in workspace/bases.json
// (lib/layer.js), the one its copy now is; the package's movedOn removed.
// A moved-on module with other dependencies or test files stops the
// update: a new task first. A package without modules/ (a new package's
// repository, empty but its LICENSE): nothing. A task's packages each so,
// a run each, in the plan's order: a module two of them carry recorded
// once, its base its repository's (step 7 bringing each copy to it).
// --bases, a package made in the task (a clone of the builder package,
// its own layer added): its modules' bases recorded, nothing compared or
// replaced: a module without one, its repository's main (its new
// principal's, empty but its LICENSE), one with one kept (a module another
// package of the task carries, its copy that one's). Nothing committed
// (the next commit line, commit.js). Run from the layer's root.
//   bare <cpi>/scripts/update.js <org>/<package> [--bases]
import process from 'bare-process'
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'bare-fs'
import { run, inLayer } from './lib/run.js'
import { sources } from './lib/sources.js'
import { bases, setBase } from './lib/layer.js'

const args = process.argv.slice(2)
const name = args.find(a => !a.startsWith('--'))
const only = args.includes('--bases')
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name) || args.some(a => a.startsWith('--') && a !== '--bases')) { console.error('bare <cpi>/scripts/update.js <org>/<package> [--bases]'); process.exit(2) }
inLayer()
const { walk, skipOurs } = await import(`${sources}/code/pear-full-square/base-engineering-platform/index.js`)
const pkg = `workspace/${name}`
const readJson = f => JSON.parse(readFileSync(f, 'utf8'))

// A module's folder and its repository's, the same as is.
function same (a, b) {
  const x = walk(a, { skip: skipOurs })
  const y = walk(b, { skip: skipOurs })
  if (x.length !== y.length) return false
  return x.every((f, i) => f.path === y[i].path && f.link === y[i].link && f.exec === y[i].exec &&
    (f.link !== undefined || readFileSync(`${a}/${f.path}`).equals(readFileSync(`${b}/${f.path}`))))
}
const tests = d => run('sh', ['-c', `cd "${d}" && { find test -type f 2>/dev/null || true; } | sort`])
const deps = d => JSON.stringify(readJson(`${d}/package.json`).dependencies ?? {})

// The package's modules, <org>/<name>; none without modules/.
const carried = existsSync(`${pkg}/modules`)
  ? readdirSync(`${pkg}/modules`).filter(o => o !== 'node_modules' && !o.includes('.') && existsSync(`${pkg}/modules/${o}/`))
    .flatMap(o => readdirSync(`${pkg}/modules/${o}`).map(m => `${o}/${m}`))
  : []
if (!carried.length) { console.log(JSON.stringify({ package: name, modules: 0, moved: [] })); process.exit(0) }

// --bases: each module's base where it has none, its repository's main.
if (only) {
  const recorded = carried.filter(m => !bases()[m])
    .map(m => ({ module: m, commit: run('git', ['ls-remote', `https://github.com/${m}`, 'HEAD']).split(/\s/)[0] }))
  for (const { module, commit } of recorded) setBase(module, commit)
  console.log(JSON.stringify({ package: name, recorded, kept: carried.filter(m => !recorded.some(r => r.module === m)) }))
  process.exit(0)
}

const tmp = run('mktemp', ['-d'])
const moved = []
const stopped = []
const commits = {}
for (const module of carried) {
  const copy = `${pkg}/modules/${module}`
  const repo = `${tmp}/${module}`
  run('git', ['clone', '-q', '--depth', '1', `https://github.com/${module}`, repo])
  const commit = run('git', ['-C', repo, 'rev-parse', 'HEAD'])
  commits[module] = commit
  if (same(copy, repo)) continue
  if (deps(copy) !== deps(repo) || tests(copy) !== tests(repo)) { stopped.push({ module, commit }); continue }
  moved.push({ module, commit })
}
if (stopped.length) { run('rm', ['-rf', tmp]); console.log(JSON.stringify({ package: name, stopped, why: 'other dependencies or test files: a new task first' })); process.exit(3) }

for (const { module } of moved) {
  const copy = `${pkg}/modules/${module}`
  run('sh', ['-c', `cd "${copy}" && find . -mindepth 1 -maxdepth 1 ! -name node_modules -exec rm -rf {} +`])
  run('sh', ['-c', `cd "${tmp}/${module}" && tar cf - --exclude=./.git . | (cd "$OLDPWD/${copy}" && tar xf -)`])
}
for (const [m, c] of Object.entries(commits)) setBase(m, c)
const pj = readJson(`${pkg}/package.json`)
const hadNote = 'movedOn' in pj
if (hadNote) { delete pj.movedOn; writeFileSync(`${pkg}/package.json`, JSON.stringify(pj, null, 2) + '\n') }
run('rm', ['-rf', tmp])
console.log(JSON.stringify({ package: name, moved, noteRemoved: hadNote }))
