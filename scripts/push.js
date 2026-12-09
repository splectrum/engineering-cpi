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
// (its tracked files replaced, a file the copy no longer holds deleted;
// what local's copy ignores left),
// committed, pushed; the package's change applied as a diff, then its
// signoff.package naming its pushed commit; each additional repository's
// change applied as a diff (its changed files only: its
// modules/node_modules/ is not in the copy), committed, pushed.
// Each repository written in local's own copy (lib/repos.js: synced with
// GitHub, the change applied, committed, pushed), never a scratch clone nor
// sources/. Run from the layer's root; --dry-run: everything but the push,
// each copy then back to origin/main.
//   bare <cpi>/scripts/push.js <org>/<package> <signed-off commit> [--dry-run]
import process from 'bare-process'
import { readFileSync, writeFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, git, inLayer } from './lib/run.js'
import { sources } from './lib/sources.js'
import { writeSignoff } from './lib/signoff.js'
import { bases, stepCommit } from './lib/layer.js'
import { codeBetween, codeOf } from './lib/info.js'
import { copyOf, pushCopy, resetCopy } from './lib/repos.js'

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
  const patch = `${tmp}/${at.split('/').slice(-2).join('-')}.patch`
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
const touched = []
const clone = r => { const at = copyOf(r); touched.push(at); return at }
// A repository at a commit, its files only, from local's copy (its
// working tree never read: what it ignores is local's, not the repository's).
function cloneAt (r, at, commit) {
  const to = `${tmp}/at/${slug(r)}-${commit}`
  run('mkdir', ['-p', to])
  if (spawnSync('git', ['-C', at, 'cat-file', '-e', `${commit}^{commit}`]).status !== 0) run('git', ['-C', at, 'fetch', '-q', 'origin', commit])
  run('sh', ['-c', `git -C "${at}" archive ${commit} | tar -x -C "${to}"`])
  return to
}
// Two folders' differences that are code (lib/info.js's codeOf), as is.
function codeOfFolders (a, b) {
  const files = d => new Map(walk(d, { skip: skipOurs }).map(f => [f.path, f]))
  const x = files(a)
  const y = files(b)
  const text = (d, p, f) => f && f.link === undefined ? readFileSync(`${d}/${p}`, 'utf8') : null
  return [...new Set([...x.keys(), ...y.keys()])].sort().filter(p => {
    const f = x.get(p)
    const g = y.get(p)
    if (f && g && f.link === g.link && f.exec === g.exec && (f.link !== undefined || readFileSync(`${a}/${p}`).equals(readFileSync(`${b}/${p}`)))) return false
    return codeOf(p, text(a, p, f), text(b, p, g))
  })
}
// A folder's subfolders at the signed-off commit; none when it is not there
// (a package with no modules/, a task with no additional repository).
const dirsAt = path => spawnSync('git', ['cat-file', '-e', `${signedFull}:${path}`]).status === 0
  ? git('ls-tree', '-d', '--name-only', `${signedFull}:${path}`).split('\n').filter(Boolean)
  : []
const changedIn = sub => git('diff', '--name-only', baseCommit, signedFull, '--', sub).split('\n').filter(Boolean).length > 0

// The checks, before anything is pushed.
// Each module the package carries: already its repository's main (a rerun,
// or not changed), or unchanged from its base (its repository moved on
// since step 7: integrate.js says so), skipped; else changed: code only in
// the package's principal modules, info in any; its main its base.
const principal = JSON.parse(git('show', `${signedFull}:${dir}/package.json`)).principal || []
const carried = dirsAt(`${dir}/modules`).filter(o => o !== 'node_modules')
  .flatMap(o => dirsAt(`${dir}/modules/${o}`).map(m => `${o}/${m}`))
const modules = []
for (const m of carried) {
  const copy = extract(`${dir}/modules/${m}`, `${tmp}/copy/${m}`)
  const at = clone(m)
  if (same(copy, cloneAt(m, at, 'HEAD'))) continue
  if (!base[m]) fail(`${m}: changed, no base in workspace/bases.json (update.js)`)
  const was = cloneAt(m, at, base[m])
  if (same(copy, was)) continue
  const code = principal.includes(m) ? [] : codeOfFolders(was, copy)
  if (code.length) fail(`${m}: code changed in a module not the package's principal (info only): ${code.join(', ')}`)
  const main = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  if (main !== base[m]) fail(`${m}: its main ${main} moved on from its base ${base[m]}`)
  modules.push({ module: m, copy, at })
}
// Each additional repository: info only; its main its base, or the change
// there already (a rerun).
const also = dirsAt('workspace/also').flatMap(o => dirsAt(`workspace/also/${o}`).map(n => `${o}/${n}`))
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
// The package: its main its base, or this task's signoff.package there
// already (a rerun: the package done).
const pkgAt = clone(name)
const pkgMain = run('git', ['-C', pkgAt, 'rev-parse', 'HEAD'])
const pkgDone = pkgMain !== pkgBase && run('git', ['-C', pkgAt, 'log', '-1', '--format=%s']).startsWith(`${label}: signoff.package, `)
if (pkgMain !== pkgBase && !pkgDone) fail(`${name}: main ${pkgMain} is not the base ${pkgBase}`)

// The pushes: the modules, the additional repositories, the package last
// (its signoff.package the end of the push).
const out = { package: name, signed: signedFull, dry, modules: [], also: [] }
for (const { module, copy, at } of modules) {
  // Its tracked files replaced by the copy's; what the copy ignores
  // (local's node_modules/, a build's output) left as it is.
  run('git', ['-C', at, 'rm', '-rqf', '--ignore-unmatch', '.'])
  run('sh', ['-c', `cd "${copy}" && tar cf - . | (cd "${at}" && tar xf -)`])
  run('git', ['-C', at, 'add', '-A'])
  run('git', ['-C', at, 'commit', '-q', '-m', msg])
  if (!dry) pushCopy(at)
  const commit = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  console.error(`${module}: ${dry ? 'would push' : 'pushed'} ${commit}`)
  out.modules.push({ module, commit })
}
for (const { repo, at } of alsoAt) {
  if (applyDiff(at, `workspace/also/${repo}`)) { out.also.push({ repo, already: true }); continue }
  run('git', ['-C', at, 'add', '-A'])
  run('git', ['-C', at, 'commit', '-q', '-m', `${label}: info, from engineering-cpi task/${label} at ${signedFull}`])
  if (!dry) pushCopy(at)
  const commit = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  console.error(`${repo}: ${dry ? 'would push' : 'pushed'} ${commit}`)
  out.also.push({ repo, commit, already: false })
}
if (pkgDone) out.pushed = { already: true, signoff: pkgMain }
else {
  if (!applyDiff(pkgAt, dir)) {
    run('git', ['-C', pkgAt, 'add', '-A'])
    run('git', ['-C', pkgAt, 'commit', '-q', '-m', msg])
  }
  const P = run('git', ['-C', pkgAt, 'rev-parse', 'HEAD'])
  // signoff.package's line only, the file's layout kept.
  try { writeSignoff(`${pkgAt}/package.json`, 'package', { date, commit: P }) } catch (e) { fail(`${name}: ${e.message}`) }
  run('git', ['-C', pkgAt, 'commit', '-q', '-am', `${label}: signoff.package, ${P}`])
  if (!dry) pushCopy(pkgAt)
  out.pushed = { commit: P, signoff: run('git', ['-C', pkgAt, 'rev-parse', 'HEAD']) }
  out.diff = run('git', ['-C', pkgAt, 'diff', '--stat', pkgBase, 'HEAD'])
}
// A dry run: each copy back to origin/main, nothing left of it.
if (dry) for (const at of touched) resetCopy(at)
run('rm', ['-rf', tmp])
console.log(JSON.stringify(out))
