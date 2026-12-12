// A base brought up (docs/execution/layers.md, "Bases"): a repository's
// main moved on from its base, the layer's copy brought up to date, the
// a package (workspace/<org>/<name>) or an additional repository
// (workspace/also/<org>/<name>); a module a package carries is
// update.js's. Its main fetched in the repository holding its base
// (lib/info.js, baseRepo: cloud sources/code/<org>/<name>, CPI its own
// checkout; local its own copy); main's diff from the base
// (modules/node_modules/ left out) applied to the copy, checked first: a
// conflict stops it, nothing written; then its base in
// workspace/bases.json its main; then the info check again, an additional
// repository's (but CPI's) change against the new base info only, else
// said, exit 1. Nothing committed (the next commit line, commit.js).
// push.js names it when it finds a main moved on. Run from the layer's
// root.
//   bare <cpi>/scripts/update-base.js <org>/<name>
import process from 'bare-process'
import { existsSync, openSync, closeSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, git, inLayer } from './lib/run.js'
import { bases, setBase, ALSO } from './lib/layer.js'
import { baseRepo, codeAgainst, CPI } from './lib/info.js'

const name = process.argv[2]
if (!name || process.argv.length !== 3 || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/update-base.js <org>/<name>'); process.exit(2) }
inLayer()
const fail = why => { console.error(why); process.exit(1) }
const also = existsSync(`${ALSO}/${name}`)
const sub = also ? `${ALSO}/${name}` : `workspace/${name}`
if (!existsSync(sub)) fail(`${name}: neither a package nor an additional repository in workspace/ (a module: update.js)`)
const base = bases()[name]
if (!base) fail(`${name}: no base in workspace/bases.json`)

let at
try { at = baseRepo(name, base) } catch (err) { fail(err.message) }
const shallow = git('-C', at, 'rev-parse', '--is-shallow-repository') === 'true'
run('git', ['-C', at, 'fetch', '-q', '--no-tags', ...(shallow ? ['--depth', '1'] : []), 'origin', 'main'])
const main = git('-C', at, 'rev-parse', 'FETCH_HEAD')
if (main === base) { console.log(JSON.stringify({ repo: name, base, moved: false })); process.exit(0) }

// main's diff from the base, applied to the copy; checked first.
const tmp = run('mktemp', ['-d'])
const patch = `${tmp}/base.patch`
// Written straight to its file, never read through a pipe (lib/run.js).
const fd = openSync(patch, 'w')
let d
try {
  d = spawnSync('git', ['-C', at, 'diff', '--binary', '--no-color', '--no-ext-diff', '--no-textconv', '--src-prefix=a/', '--dst-prefix=b/', base, main, '--', '.', ':(exclude)modules/node_modules'], { stdio: ['ignore', fd, 'pipe'] })
} finally { closeSync(fd) }
if (d.status !== 0) { run('rm', ['-rf', tmp]); fail(`${name}: main's diff from its base: ${String(d.stderr).trim()}`) }
const files = git('-C', at, 'diff', '--name-only', base, main, '--', '.', ':(exclude)modules/node_modules').split('\n').filter(Boolean)
if (files.length) {
  const check = spawnSync('git', ['apply', '--check', '-p1', `--directory=${sub}`, patch], { stdio: ['ignore', 'pipe', 'pipe'] })
  if (check.status !== 0) { run('rm', ['-rf', tmp]); fail(`${name}: main's change since its base conflicts with the copy; nothing written:\n${String(check.stderr).trim()}`) }
  run('git', ['apply', '-p1', `--directory=${sub}`, patch])
}
run('rm', ['-rf', tmp])
setBase(name, main)

// The info check again, against the new base.
const code = also && name !== CPI ? codeAgainst(at, main, sub) : []
console.log(JSON.stringify({ repo: name, from: base, to: main, moved: true, files: files.length, code }))
if (code.length) { console.error(`${name}: code in an additional repository (info only): ${code.join(', ')}`); process.exit(1) }
