// Push (step 12), local: the signed-off change of the workspace's package
// and of the additional repositories, each into its repository, from the
// workspace as set up (the layer's last Step 6 commit) and the bases in
// workspace/bases.json (lib/layer.js). Everything is checked before
// anything is pushed:
//   each module the package carries: its copy at the signed-off commit
//     against its repository's main, as is (base-engineering-platform's
//     walk and skipOurs); the same, skipped; else its main must be its
//     base (the commit step 7 brought in; moved on: stop)
//   the package: its main its base
//   each additional repository: its change info only (lib/info.js), its
//     main its base, or the change there already (a rerun)
// Then: each changed module, its copy written over its repository as is
// (every file but .git replaced, a file the copy no longer holds deleted),
// committed, pushed; the package's change applied as a diff, then its
// signoff.package naming its pushed commit; each additional repository's
// change applied as a diff (its changed files only: its
// modules/node_modules/ is not in the copy), committed, pushed.
// Run from the layer's root; --dry-run: everything but the push.
//   bare <cpi>/scripts/push.js <org>/<package> <signed-off commit> [--dry-run]
import process from 'bare-process'
import { readFileSync, writeFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, git, inLayer } from './lib/run.js'
import { sources } from './lib/sources.js'
import { writeSignoff } from './lib/signoff.js'
import { bases, stepCommit } from './lib/layer.js'
import { codeBetween } from './lib/info.js'

const [name, signed] = process.argv.slice(2).filter(a => !a.startsWith('--'))
const dry = process.argv.includes('--dry-run')
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name) || !signed) { console.error('bare <cpi>/scripts/push.js <org>/<package> <signed-off commit> [--dry-run]'); process.exit(2) }
inLayer()
const fail = why => { console.error(why); process.exit(1) }
const { walk, skipOurs } = await import(`${sources}/code/pear-full-square/base-engineering-platform/index.js`)
const dir = `workspace/${name}`
const label = git('symbolic-ref', '--short', 'HEAD').slice('task/'.length)
const baseCommit = stepCommit(6)
if (!baseCommit) fail('no Step 6 commit: the workspace not set up')
const base = bases()
const pkgBase = base[name]
if (!pkgBase) fail(`${name}: no base in workspace/bases.json`)
const signedFull = git('rev-parse', `${signed}^{commit}`)
const between = (a, b) => spawnSync('git', ['merge-base', '--is-ancestor', a, b]).status === 0
if (!between(baseCommit, signedFull) || !between(signedFull, 'HEAD')) { console.error(`${signed}: not between the workspace as set up and HEAD`); process.exit(2) }
const date = git('log', '-1', '--format=%cs', signedFull)
const msg = `${label}: from engineering-cpi task/${label} at ${signedFull}`
const tmp = run('mktemp', ['-d'])
const slug = r => r.replace('/', '-')
const mainOf = r => run('git', ['ls-remote', `https://github.com/${r}`, 'refs/heads/main']).split(/\s/)[0]

// A folder of the layer at the signed-off commit, extracted.
function extract (path, to) {
  run('mkdir', ['-p', to])
  run('sh', ['-c', `git archive ${signedFull} "${path}" | tar -x -C "${to}" --strip-components=${path.split('/').length}`])
  return to
}
function same (a, b) {
  const x = walk(a, { skip: skipOurs })
  const y = walk(b, { skip: skipOurs })
  if (x.length !== y.length) return false
  return x.every((f, i) => f.path === y[i].path && f.link === y[i].link && f.exec === y[i].exec &&
    (f.link !== undefined || readFileSync(`${a}/${f.path}`).equals(readFileSync(`${b}/${f.path}`))))
}
// A repository's change, the layer's diff between the workspace as set up
// and the signed-off commit: whether already there (a rerun); applied.
function patchOf (at, sub) {
  const patch = `${at}.patch`
  const d = spawnSync('git', ['diff', '--binary', '--no-color', '--no-ext-diff', '--no-textconv', '--src-prefix=a/', '--dst-prefix=b/', baseCommit, signedFull, '--', sub], { stdio: ['ignore', 'pipe', 'inherit'] })
  writeFileSync(patch, d.stdout)
  return { patch, depth: sub.split('/').length + 1 }
}
function already (at, sub) {
  const { patch, depth } = patchOf(at, sub)
  return spawnSync('git', ['-C', at, 'apply', '-R', '--check', `-p${depth}`, patch]).status === 0
}
// Applied unless already there; true if it was.
function applyDiff (at, sub) {
  if (already(at, sub)) return true
  const { patch, depth } = patchOf(at, sub)
  run('git', ['-C', at, 'apply', `-p${depth}`, patch])
  return false
}
const clone = r => { const at = `${tmp}/${slug(r)}`; run('git', ['clone', '-q', '--depth', '1', `https://github.com/${r}`, at]); return at }
const changedIn = sub => git('diff', '--name-only', baseCommit, signedFull, '--', sub).split('\n').filter(Boolean).length > 0

// The checks, before anything is pushed.
const carried = git('ls-tree', '-d', '--name-only', `${signedFull}:${dir}/modules`).split('\n')
  .filter(o => o && o !== 'node_modules')
  .flatMap(o => git('ls-tree', '-d', '--name-only', `${signedFull}:${dir}/modules/${o}`).split('\n').filter(Boolean).map(m => `${o}/${m}`))
const modules = []
for (const m of carried) {
  const copy = extract(`${dir}/modules/${m}`, `${tmp}/copy/${m}`)
  const at = clone(m)
  if (same(copy, at)) continue
  const main = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  if (!base[m]) fail(`${m}: changed, no base in workspace/bases.json (update.js)`)
  if (main !== base[m]) fail(`${m}: its main ${main} moved on from its base ${base[m]}`)
  modules.push({ module: m, copy, at })
}
if (mainOf(name) !== pkgBase) fail(`${name}: main is not the base ${pkgBase}`)
const also = git('ls-tree', '-d', '--name-only', `${signedFull}:workspace/also`).split('\n').filter(Boolean)
  .flatMap(o => git('ls-tree', '-d', '--name-only', `${signedFull}:workspace/also/${o}`).split('\n').filter(Boolean).map(n => `${o}/${n}`))
  .filter(r => changedIn(`workspace/also/${r}`))
for (const r of also) {
  const code = codeBetween(baseCommit, signedFull, `workspace/also/${r}`)
  if (code.length) fail(`${r}: code in an additional repository (info only): ${code.join(', ')}`)
  if (!base[r]) fail(`${r}: no base in workspace/bases.json (setup.js --also)`)
}
const alsoAt = also.map(r => ({ repo: r, at: clone(r) }))
for (const { repo, at } of alsoAt) {
  const main = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  if (main !== base[repo] && !already(at, `workspace/also/${repo}`)) fail(`${repo}: its main ${main} moved on from its base ${base[repo]}`)
}

// The pushes.
const out = { package: name, signed: signedFull, dry, modules: [], also: [] }
for (const { module, copy, at } of modules) {
  run('sh', ['-c', `cd "${at}" && find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +`])
  run('sh', ['-c', `cd "${copy}" && tar cf - . | (cd "${at}" && tar xf -)`])
  run('git', ['-C', at, 'add', '-A'])
  run('git', ['-C', at, 'commit', '-q', '-m', msg])
  if (!dry) run('git', ['-C', at, 'push', '-q', 'origin', 'HEAD:main'])
  const commit = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  console.error(`${module}: ${dry ? 'would push' : 'pushed'} ${commit}`)
  out.modules.push({ module, commit })
}
const pkgAt = clone(name)
if (!applyDiff(pkgAt, dir)) {
  run('git', ['-C', pkgAt, 'add', '-A'])
  run('git', ['-C', pkgAt, 'commit', '-q', '-m', msg])
}
const P = run('git', ['-C', pkgAt, 'rev-parse', 'HEAD'])
// signoff.package's line only, the file's layout kept.
try { writeSignoff(`${pkgAt}/package.json`, 'package', { date, commit: P }) } catch (e) { fail(`${name}: ${e.message}`) }
run('git', ['-C', pkgAt, 'commit', '-q', '-am', `${label}: signoff.package, ${P}`])
if (!dry) run('git', ['-C', pkgAt, 'push', '-q', 'origin', 'HEAD:main'])
out.pushed = { commit: P, signoff: run('git', ['-C', pkgAt, 'rev-parse', 'HEAD']) }
out.diff = run('git', ['-C', pkgAt, 'diff', '--stat', pkgBase, 'HEAD'])
for (const { repo, at } of alsoAt) {
  if (applyDiff(at, `workspace/also/${repo}`)) { out.also.push({ repo, already: true }); continue }
  run('git', ['-C', at, 'add', '-A'])
  run('git', ['-C', at, 'commit', '-q', '-m', `${label}: info, from engineering-cpi task/${label} at ${signedFull}`])
  if (!dry) run('git', ['-C', at, 'push', '-q', 'origin', 'HEAD:main'])
  const commit = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  console.error(`${repo}: ${dry ? 'would push' : 'pushed'} ${commit}`)
  out.also.push({ repo, commit, already: false })
}
run('rm', ['-rf', tmp])
console.log(JSON.stringify(out))
