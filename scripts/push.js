// Push (step 12), local: the signed-off change of a package of the task
// and of the additional repositories, each into its repository, each
// against its base in workspace/bases.json (lib/layer.js): the copy at the
// signed-off commit against its repository at that commit. With
// --also-only, no package: the additional repositories alone. A task's
// packages each so, a run each, in the plan's order, a changed module's
// principal package before the others carrying it (their copies equal,
// test.js: then already its repository's main, skipped); the additional
// repositories pushed with the first, found there already by the others
// (as at a rerun). Everything is checked before anything is pushed:
//   each module the package carries: its copy at the signed-off commit
//     against its repository's main, as is (base-engineering-platform's
//     walk and skipOurs); the same, skipped; else its main must be its
//     base (the commit step 7 brought in; moved on: stop)
//   the package: its main its base, or this task's signoff.package there
//     already (a rerun)
//   each additional repository changed: its change info only (lib/info.js;
//     CPI, splectrum/engineering-cpi, its code too), its main its base, or
//     the change there already (a rerun)
// A main moved on from its base stops it, named: the copy brought up to
// date first (update-base.js; a module, update.js).
// Then: each changed module, its copy written over its repository as is
// (its tracked files replaced, a file the copy no longer holds deleted;
// what local's copy ignores left),
// committed, pushed; the package's change applied as a diff, then its
// signoff.package naming its pushed commit; each additional repository's
// change applied as a diff (modules/node_modules/ left out: not in the
// copy), committed, pushed. A change's diff: from its base, fetched into
// the layer from local's copy (objects only), to the copy at the
// signed-off commit.
// Each repository written in local's own copy (lib/repos.js: synced with
// GitHub, the change applied, committed, pushed), never a scratch clone nor
// sources/. Run from the layer's root; --dry-run: everything but the push,
// each copy then back to origin/main.
//   bare <cpi>/scripts/push.js <org>/<package> <signed-off commit> [--dry-run]
//   bare <cpi>/scripts/push.js --also-only <signed-off commit> [--dry-run]
import process from 'bare-process'
import { readFileSync, writeFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, git, inLayer } from './lib/run.js'
import { sources } from './lib/sources.js'
import { writeSignoff } from './lib/signoff.js'
import { bases } from './lib/layer.js'
import { codeOf, codeAgainst, changesAgainst, baseRepo, CPI } from './lib/info.js'
import { copyOf, pushCopy, resetCopy } from './lib/repos.js'

const USAGE = 'bare <cpi>/scripts/push.js <org>/<package> <signed-off commit> [--dry-run]\n  bare <cpi>/scripts/push.js --also-only <signed-off commit> [--dry-run]'
const args = process.argv.slice(2)
const dry = args.includes('--dry-run')
const alsoOnly = args.includes('--also-only')
const given = args.filter(a => !a.startsWith('--'))
const [name, signed] = alsoOnly ? [null, given[0]] : given
if (given.length !== (alsoOnly ? 1 : 2) || !signed || (name !== null && !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) || args.some(a => a.startsWith('--') && !['--dry-run', '--also-only'].includes(a))) { console.error(USAGE); process.exit(2) }
inLayer()
const fail = why => { console.error(why); process.exit(1) }
const dir = name && `workspace/${name}`
const label = git('symbolic-ref', '--short', 'HEAD').slice('task/'.length)
const base = bases()
const pkgBase = name && base[name]
if (name && !pkgBase) fail(`${name}: no base in workspace/bases.json`)
const signedFull = git('rev-parse', `${signed}^{commit}`)
const between = (a, b) => spawnSync('git', ['merge-base', '--is-ancestor', a, b]).status === 0
if (!between(signedFull, 'HEAD')) { console.error(`${signed}: not in the layer's history`); process.exit(2) }
const date = git('log', '-1', '--format=%cs', signedFull)
const msg = `${label}: from engineering-cpi task/${label} at ${signedFull}`
const tmp = run('mktemp', ['-d'])
const slug = r => r.replace('/', '-')
const moved = (r, main) => fail(`${r}: its main ${main} moved on from its base ${base[r]}; the copy brought up to date first: update-base.js ${r}`)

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
// A repository's change: the diff from its base (fetched into the layer
// from local's copy, objects only) to its copy at the signed-off commit,
// modules/node_modules/ left out; whether already there (a rerun); applied.
const PATCH_MAX = 64 * 1024 * 1024
function patchOf (repo, at, sub) {
  const b = base[repo]
  baseRepo(repo, b)
  if (spawnSync('git', ['cat-file', '-e', `${b}^{commit}`]).status !== 0) run('git', ['fetch', '-q', '--no-tags', at, b])
  const patch = `${tmp}/${slug(repo)}.patch`
  const d = spawnSync('git', ['diff', '--binary', '--no-color', '--no-ext-diff', '--no-textconv', '--src-prefix=a/', '--dst-prefix=b/', b, `${signedFull}:${sub}`, '--', '.', ':(exclude)modules/node_modules'], { stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: PATCH_MAX })
  if (d.status !== 0) fail(`${repo}: its diff from its base failed`)
  // spawnSync stops reading at maxBuffer and still exits 0: a patch that
  // fills it may be cut off, never applied.
  if (d.stdout.length >= PATCH_MAX) fail(`${repo}: its diff from its base is ${PATCH_MAX} bytes or more, maybe cut off`)
  writeFileSync(patch, d.stdout)
  return patch
}
function already (repo, at, sub) {
  return spawnSync('git', ['-C', at, 'apply', '-R', '--check', '-p1', patchOf(repo, at, sub)]).status === 0
}
// Applied unless already there; true if it was.
function applyDiff (repo, at, sub) {
  if (already(repo, at, sub)) return true
  run('git', ['-C', at, 'apply', '-p1', patchOf(repo, at, sub)])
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
// A repository's copy at the signed-off commit changed from its base.
function changed (repo, sub) {
  try { return changesAgainst(baseRepo(repo, base[repo]), base[repo], sub, signedFull).length > 0 } catch (err) { fail(err.message) }
}

// The checks, before anything is pushed.
// Each module the package carries: already its repository's main (a rerun,
// or not changed), or unchanged from its base (its repository moved on
// since step 7: integrate.js says so), skipped; else changed: code only in
// the package's principal modules, info in any; its main its base.
const { walk, skipOurs } = name ? await import(`${sources}/code/pear-full-square/base-engineering-platform/index.js`) : {}
const principal = name ? JSON.parse(git('show', `${signedFull}:${dir}/package.json`)).principal || [] : []
const carried = name ? dirsAt(`${dir}/modules`).filter(o => o !== 'node_modules')
  .flatMap(o => dirsAt(`${dir}/modules/${o}`).map(m => `${o}/${m}`)) : []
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
  if (main !== base[m]) fail(`${m}: its main ${main} moved on from its base ${base[m]} (update.js)`)
  modules.push({ module: m, copy, at })
}
// Each additional repository changed from its base: info only (CPI's code
// allowed); its main its base, or the change there already (a rerun).
const alsoAt = []
for (const r of dirsAt('workspace/also').flatMap(o => dirsAt(`workspace/also/${o}`).map(n => `${o}/${n}`))) {
  if (!base[r]) fail(`${r}: no base in workspace/bases.json (setup.js --also)`)
  const sub = `workspace/also/${r}`
  if (!changed(r, sub)) continue
  let code
  try { code = r === CPI ? [] : codeAgainst(baseRepo(r, base[r]), base[r], sub, signedFull) } catch (err) { fail(err.message) }
  if (code.length) fail(`${r}: code in an additional repository (info only): ${code.join(', ')}`)
  alsoAt.push({ repo: r, at: clone(r), sub })
}
for (const { repo, at, sub } of alsoAt) {
  const main = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  if (main !== base[repo] && !already(repo, at, sub)) moved(repo, main)
}
// The package: its main its base, or this task's signoff.package there
// already (a rerun: the package done).
const pkgAt = name && clone(name)
const pkgMain = name && run('git', ['-C', pkgAt, 'rev-parse', 'HEAD'])
const pkgDone = name && pkgMain !== pkgBase && run('git', ['-C', pkgAt, 'log', '-1', '--format=%s']).startsWith(`${label}: signoff.package, `)
if (name && pkgMain !== pkgBase && !pkgDone) moved(name, pkgMain)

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
for (const { repo, at, sub } of alsoAt) {
  if (applyDiff(repo, at, sub)) { out.also.push({ repo, already: true }); continue }
  run('git', ['-C', at, 'add', '-A'])
  run('git', ['-C', at, 'commit', '-q', '-m', repo === CPI ? msg : `${label}: info, from engineering-cpi task/${label} at ${signedFull}`])
  if (!dry) pushCopy(at)
  const commit = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  console.error(`${repo}: ${dry ? 'would push' : 'pushed'} ${commit}`)
  out.also.push({ repo, commit, already: false })
}
if (!name) out.pushed = null
else if (pkgDone) out.pushed = { already: true, signoff: pkgMain }
else {
  if (changed(name, dir) && !applyDiff(name, pkgAt, dir)) {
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
