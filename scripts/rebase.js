// A base brought up (docs/execution/layers.md, "Bases"): a repository's
// main moved on from its base, the layer's copy brought up to date, a
// package (workspace/<org>/<name>), an additional repository
// (workspace/also/<org>/<name>) or a module the task's packages carry, its
// copy in each of them (docs/execution/layers.md, "Modules at push": never
// update.js, which would replace the task's change). Its main fetched in the repository holding its base
// (lib/info.js, baseRepo: cloud sources/code/<org>/<name>; local its own
// copy); main's diff from the base
// (modules/node_modules/ left out) applied to the copy, every one checked first: a
// conflict stops it, nothing written; then its base in
// workspace/bases.json its main; then the info check again, an additional
// repository's change against the new base info only (lib/info.js's
// additionalCode: the own third-party repositories' and the builder
// package's code allowed), else a finding, in the log and in its answer's
// findings, the work done; its main at its base already, nothing done or
// checked, no findings in its answer. Nothing committed
// (commit.js's).
// push.js names it when it finds a main moved on. Run from the layer's
// root.
//   bare <cpi>/scripts/rebase.js <org>/<name> [--step=<label>]
import process from 'bare-process'
import { existsSync, openSync, closeSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, git, inLayer, fail, refuse, temp } from './lib/run.js'
import { logRun } from './lib/log.js'
import { bases, setBase, packages, carried, ALSO } from './lib/layer.js'
import { baseRepo, additionalCode, codeFound } from './lib/info.js'

const { args, started, finding, findings } = logRun('cpi/task/rebase')
const [name] = args
if (!name || args.length !== 1 || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) refuse('bare <cpi>/scripts/rebase.js <org>/<name> [--step=<label>]')
inLayer()
started()
const also = existsSync(`${ALSO}/${name}`)
// Its copies: a module's, one in each package carrying it (never the
// root's, workspace/pear-full-square/, the pre-release's); else the
// additional repository's or the package's.
const within = packages().filter(p => carried(p).includes(name)).map(p => `workspace/${p}/modules/${name}`)
const subs = within.length ? within : [also ? `${ALSO}/${name}` : `workspace/${name}`].filter(d => existsSync(d))
if (!subs.length) fail(`${name}: neither a package, an additional repository nor a carried module in workspace/`)
const base = bases()[name]
if (!base) fail(`${name}: no base in workspace/bases.json`)

let at
try { at = baseRepo(name, base) } catch (err) { fail(err.message) }
const shallow = git('-C', at, 'rev-parse', '--is-shallow-repository') === 'true'
run('git', ['-C', at, 'fetch', '-q', '--no-tags', ...(shallow ? ['--depth', '1'] : []), 'origin', 'main'])
const main = git('-C', at, 'rev-parse', 'FETCH_HEAD')
if (main === base) { console.log(JSON.stringify({ repo: name, base, moved: false })); process.exit(0) }

// main's diff from the base, applied to each copy; each checked first.
const tmp = temp()
const patch = `${tmp}/base.patch`
// Written straight to its file, never read through a pipe (lib/run.js).
const fd = openSync(patch, 'w')
let d
try {
  d = spawnSync('git', ['-C', at, 'diff', '--binary', '--no-color', '--no-ext-diff', '--no-textconv', '--src-prefix=a/', '--dst-prefix=b/', base, main, '--', '.', ':(exclude)modules/node_modules'], { stdio: ['ignore', fd, 'pipe'] })
} finally { closeSync(fd) }
if (d.status !== 0) fail(`${name}: main's diff from its base: ${String(d.stderr).trim()}`)
const files = git('-C', at, 'diff', '--name-only', base, main, '--', '.', ':(exclude)modules/node_modules').split('\n').filter(Boolean)
if (files.length) {
  for (const sub of subs) {
    const check = spawnSync('git', ['apply', '--check', '-p1', `--directory=${sub}`, patch], { stdio: ['ignore', 'pipe', 'pipe'] })
    if (check.status !== 0) fail(`${name}: main's change since its base conflicts with the copy; nothing written, ${sub}:\n${String(check.stderr).trim()}`)
  }
  for (const sub of subs) run('git', ['apply', '-p1', `--directory=${sub}`, patch])
}
setBase(name, main)

// The info check again, against the new base.
try { if (also) additionalCode([name], { [name]: main }, { repoOf: () => at }).map(codeFound).forEach(finding) } catch (err) { fail(err.message) }
console.log(JSON.stringify({ repo: name, from: base, to: main, moved: true, files: files.length, findings }))
