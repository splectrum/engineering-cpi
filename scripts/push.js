// Push (push), local: the signed-off change of a package of the task, of
// its modules and base folders, and of the additional repositories, each
// into its repository, each against its base in workspace/bases.json
// (lib/layer.js): the copy at the signed-off commit against its repository
// at that commit (docs/execution/layers.md, "Modules at push", "Bases").
// With --also-only, no package: the additional repositories alone. A
// task's packages each so, a run each, in the plan's order; the additional
// repositories pushed with the first, found there already by the others
// (as at a rerun), a module two packages carry so too.
// Everything is checked before anything is pushed:
//   the package: its package.json's signoff there to write; its main its
//     base, or this task's push of this copy, its signoff.package last (a
//     rerun)
//   each module it carries changed from its base, whole: its main its base,
//     or the change there already
//   the base folders (package.json's base; the builder's lib/generic.js:
//     the package's owned folders left alone, a page's ## See also not
//     compared), changed from the base package's at its base: its main its
//     base, or the folders there already
//   each additional repository changed: its change info only (lib/info.js's
//     additionalCode; the own third-party repositories, their code too,
//     the builder package's code too), code in another a finding, in the log
//     and in the answer's findings, pushed all the same; its
//     main its base, or the change there
//     already (a rerun); a repository with no commit on GitHub (a new one,
//     setup.js --also --new) as at its base, git's empty tree
//     (lib/repos.js's EMPTY_TREE), local's copy an empty clone
// A main moved on from its base stops it, named: the copy brought up to
// date first (rebase.js), but the base package's, a merge, the task
// leader's. A package, a module, a package's base folders or an additional
// repository whose main holds this task's push of another copy, corrected
// since or put back to its base, stops it too, named, never taken as there
// already: brought to its main by hand, the task leader's.
// A base package an additional repository too: a base-folder file its copy
// changed from its base, in a folder the package carries and not the same
// there, stops it, named, where the package's base folders are pushed: the
// package's older one never written over it.
// A file's exec bit is part of its change, all through.
// Then, in this order: each additional repository's change applied as a
// diff (modules/node_modules/ left out: not in the copy), committed
// (`<label>: info, ...`, but one whose code changed), pushed (a refused push
// stops the run, nothing merged: lib/repos.js's pushCopy); each changed
// module's so, always as code; the base folders written into the base
// package, committed (`<label>: base folders of <org>/<package>, ...`, told
// from the base package's push as an additional repository and from
// another package's), pushed; the package's change, then its
// signoff.package naming its pushed commit, the push's end. A change's
// diff: from its base, fetched into
// the layer from local's copy (objects only; the empty tree never), to the
// copy at the signed-off commit; from the empty tree, the whole copy,
// applied and committed the repository's first, root commit; a rerun
// finds it there (main's tree the copy's).
// Each repository written in local's own copy (lib/repos.js: synced with
// GitHub, the change applied, committed, pushed), never a scratch clone nor
// sources/. Run from the layer's root; --dry-run: everything but the push,
// each copy then back to origin/main (with no commit on GitHub, empty again).
// Its answer a JSON line: also, modules and, where its folders changed,
// base, each { repo, commit, already }; findings, a line each.
//   bare <cpi>/scripts/push.js <org>/<package> <signed-off commit> [--dry-run] [--step=<label>]
//   bare <cpi>/scripts/push.js --also-only <signed-off commit> [--dry-run] [--step=<label>]
import { openSync, closeSync, writeFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, read, git, inLayer, fail, refuse, temp } from './lib/run.js'
import { logRun } from './lib/log.js'
import { writeSignoff } from './lib/signoff.js'
import { builder } from './lib/sources.js'
import { bases, additional, carried } from './lib/layer.js'
import { changesAgainst, codeAgainst, baseRepo, carriesCode, codeAllowed, codeFound } from './lib/info.js'
import { root, copyOf, pushCopy, resetCopy, mainOf, writeTree, EMPTY_TREE } from './lib/repos.js'

const USAGE = 'bare <cpi>/scripts/push.js <org>/<package> <signed-off commit> [--dry-run] [--step=<label>]\n  bare <cpi>/scripts/push.js --also-only <signed-off commit> [--dry-run] [--step=<label>]'
const { args, started, finding, findings } = logRun('cpi/task/push')
const dry = args.includes('--dry-run')
const alsoOnly = args.includes('--also-only')
const given = args.filter(a => !a.startsWith('--'))
const [name, signed] = alsoOnly ? [null, given[0]] : given
if (given.length !== (alsoOnly ? 1 : 2) || !signed || (name !== null && !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) || args.some(a => a.startsWith('--') && !['--dry-run', '--also-only'].includes(a))) refuse(USAGE)
inLayer()
started()
root() // local only: stopped here, before anything is fetched
const dir = name && `workspace/${name}`
const label = git('symbolic-ref', '--short', 'HEAD').slice('task/'.length)
const base = bases()
const pkgBase = name && base[name]
if (name && !pkgBase) fail(`${name}: no base in workspace/bases.json`)
const signedFull = git('rev-parse', `${signed}^{commit}`)
const between = (a, b) => spawnSync('git', ['merge-base', '--is-ancestor', a, b]).status === 0
if (!between(signedFull, 'HEAD')) fail(`${signed}: not in the layer's history`)
const date = git('log', '-1', '--format=%cs', signedFull)
const FROM = `${label}: from engineering-cpi task/${label} at `
const INFO_FROM = `${label}: info, from engineering-cpi task/${label} at `
const msg = `${FROM}${signedFull}`
const FOLDERS_FROM = `${label}: base folders of ${name}, from engineering-cpi task/${label} at `
const SIGNOFF = `${label}: signoff.package, `
const tmp = temp()
const slug = r => r.replace('/', '-')
const moved = (r, main, next = `the copy brought up to date first: rebase.js ${r}`) => fail(`${r}: its main ${main} moved on from its base ${base[r]}; ${next}`)

// A repository's change: the diff from its base (fetched into the layer
// from local's copy, objects only; the empty tree, held by every
// repository, never) to its copy at the signed-off commit,
// modules/node_modules/ left out, written straight to its file (never read
// through a pipe: lib/run.js); whether already there (a rerun); applied.
function patchOf (repo, at, sub) {
  const b = base[repo]
  baseRepo(repo, b)
  if (spawnSync('git', ['cat-file', '-e', `${b}^{tree}`]).status !== 0) run('git', ['fetch', '-q', '--no-tags', at, b])
  const patch = `${tmp}/${slug(repo)}.patch`
  const fd = openSync(patch, 'w')
  let d
  try {
    d = spawnSync('git', ['diff', '--binary', '--no-color', '--no-ext-diff', '--no-textconv', '--src-prefix=a/', '--dst-prefix=b/', b, `${signedFull}:${sub}`, '--', '.', ':(exclude)modules/node_modules'], { stdio: ['ignore', fd, 'inherit'] })
  } finally { closeSync(fd) }
  if (d.status !== 0) fail(`${repo}: its diff from its base failed`)
  return patch
}
function already (repo, at, sub) {
  return spawnSync('git', ['-C', at, 'apply', '-R', '--check', '-p1', patchOf(repo, at, sub)], { stdio: 'ignore' }).status === 0 && modesThere(repo, at, sub)
}
// The modes the change sets, each file's on main (the reverse patch checked
// only warns of another exec bit).
function modesThere (repo, at, sub) {
  const fields = run('git', ['diff', '--raw', '-z', '--no-renames', base[repo], `${signedFull}:${sub}`, '--', '.', ':(exclude)modules/node_modules']).split('\0').filter(Boolean)
  for (let k = 0; k < fields.length; k += 2) {
    const [was, now] = fields[k].slice(1).split(' ')
    if (was === now || now === '000000') continue
    if (!run('git', ['-C', at, 'ls-tree', 'HEAD', '--', fields[k + 1]]).startsWith(`${now} `)) return false
  }
  return true
}
// Applied unless already there; true if it was.
function applyDiff (repo, at, sub) {
  if (already(repo, at, sub)) return true
  run('git', ['-C', at, 'apply', '-p1', patchOf(repo, at, sub)])
  return false
}
const touched = []
const clone = r => { const at = copyOf(r); touched.push(at); return at }
// A repository's copy at the signed-off commit changed from its base.
function changed (repo, sub) {
  try { return changesAgainst(baseRepo(repo, base[repo]), base[repo], sub, signedFull).length > 0 } catch (err) { fail(err.message) }
}
// This task's last push since the base on a repository's main on GitHub (as
// last fetched), by its commit's subject, one of those given; null without one.
function pushedBy (subjects, repo, at) {
  const r = read('git', ['-C', at, 'log', '--format=%H %s', 'refs/remotes/origin/main', ...(base[repo] === EMPTY_TREE ? [] : [`^${base[repo]}`])], { stderr: 'ignore' })
  const line = String(r.stdout).split('\n').find(l => subjects.some(s => l.slice(l.indexOf(' ') + 1).startsWith(s)))
  return line ? line.split(' ')[0] : null
}
const corrected = (what, commit, differs) => fail(`${what}, its main holding this task's ${commit}, the copy changed since (${differs.join(', ')}); brought to its main by hand, the task leader's`)
// A commit this task pushed checked to hold this copy: one corrected since
// stops it.
function holding (repo, at, commit, sub) {
  let differs
  try { differs = changesAgainst(at, commit, sub, signedFull).map(c => c.path) } catch (err) { fail(err.message) }
  if (differs.length) corrected(`${repo}: corrected after its push`, commit, differs)
}
// A repository's main fetched, local's copy otherwise as it is. -> the copy.
function fetched (repo) {
  let at
  try { at = baseRepo(repo, base[repo]) } catch (err) { fail(err.message) }
  run('git', ['-C', at, 'fetch', '-q', '--prune', 'origin'])
  return at
}
// A module or an additional repository checked so, changed from its base or
// not.
function uncorrected (repo, sub) {
  const at = fetched(repo)
  const ours = pushedBy([FROM, INFO_FROM], repo, at)
  if (ours) holding(repo, at, ours, sub)
}
// What was written in a repository's copy committed, and pushed unless
// dry. -> its part of the answer.
function committed (repo, at, message) {
  run('git', ['-C', at, 'add', '-A'])
  run('git', ['-C', at, 'commit', '-q', '-m', message])
  if (!dry) pushCopy(at)
  const commit = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  console.error(`${repo}: ${dry ? 'would push' : 'pushed'} ${commit}`)
  return { repo, commit, already: false }
}

// The package's base folders at the signed-off commit, where they changed
// from its base package's at its base: { repo, at, there(), write() },
// there whether its copy has them already; null without a base package or a
// change. This package's push of them on the base package's main first
// checked to hold them, changed from its base or not: as the builder
// compares them, and each file it wrote still in the copy (a folder the
// copy no longer carries is not compared). The base package an additional
// repository too, and the package's folders changed: each base-folder file
// its copy changed, one removed too, the same in the package, as the builder
// compares them, a folder the package does not carry left alone.
async function baseFolders (pj) {
  if (!pj.base) return null
  const repo = pj.base
  if (!base[repo]) fail(`${repo}: no base in workspace/bases.json (update.js)`)
  const { filesOf, changes, writeChanges } = await import(`${builder}/lib/generic.js`)
  const filesAt = (at, tree, to) => { writeTree(at, tree, to); return filesOf(to) }
  const from = fetched(repo)
  const was = filesAt(from, base[repo], `${tmp}/base`)
  const files = filesAt('.', `${signedFull}:${dir}`, `${tmp}/package`)
  const all = d => [...d.added, ...d.removed, ...d.changed]
  const any = d => all(d).length > 0
  const ours = pushedBy([FOLDERS_FROM], repo, from)
  if (ours) {
    const wrote = run('git', ['-C', from, 'diff', '--name-only', '-z', '--no-renames', '--diff-filter=d', `${ours}^`, ours]).split('\0').filter(Boolean)
    const differs = new Set([...all(changes(files, filesAt(from, ours, `${tmp}/pushed`), pj.owns)), ...wrote.filter(p => !(p in files))])
    if (differs.size) corrected(`${repo}: ${name}'s base folders corrected after their push`, ours, [...differs].sort())
  }
  if (!any(changes(files, was, pj.owns))) return null
  if (additional(signedFull).includes(repo)) {
    const theirs = filesAt('.', `${signedFull}:workspace/also/${repo}`, `${tmp}/also`)
    const older = new Set(all(changes(files, theirs, pj.owns)))
    const differs = all(changes(theirs, was, pj.owns, true)).filter(p => older.has(p)).sort()
    if (differs.length) fail(`${repo}: changed as an additional repository in base folders ${name} holds otherwise (${differs.join(', ')}); the same in both first, nothing pushed`)
  }
  const at = clone(repo)
  const now = () => changes(files, filesOf(at), pj.owns)
  return { repo, at, there: () => !any(now()), write: () => writeChanges(at, files, now()) }
}

// The checks, before anything is pushed.
// Each additional repository, this task's push on its main of this copy;
// each changed from its base: info only, else a finding, but the code
// allowed (lib/info.js's codeAllowed: the own third-party repositories'
// and the builder package's); its main its base (with no commit, the empty
// tree), or the change there already (a rerun). Its commit `info`, but the
// own third-party repositories' always as code, any other's when its code changed.
const alsoAt = []
for (const r of additional(signedFull)) {
  if (!base[r]) fail(`${r}: no base in workspace/bases.json (setup.js --also)`)
  const sub = `workspace/also/${r}`
  uncorrected(r, sub)
  if (!changed(r, sub)) continue
  let code, coded
  try {
    const all = carriesCode(r) ? null : codeAgainst(baseRepo(r, base[r]), base[r], sub, signedFull)
    code = all ? all.filter(p => !codeAllowed(r, p)) : []
    coded = !all || all.length > 0
  } catch (err) { fail(err.message) }
  if (code.length) finding(codeFound({ repo: r, code }))
  alsoAt.push({ repo: r, at: clone(r), sub, coded })
}
for (const { repo, at, sub } of alsoAt) {
  const main = mainOf(at)
  if (main !== base[repo] && !already(repo, at, sub)) moved(repo, main)
}
// The package: its signoff there to write, tried on a copy of its
// package.json; its main its base, or this task's push of this copy, its
// signoff.package main's last commit (a rerun: the package done).
const pkgText = name && git('show', `${signedFull}:${dir}/package.json`)
if (name) {
  writeFileSync(`${tmp}/package.json`, pkgText)
  try { writeSignoff(`${tmp}/package.json`, 'package', { date, commit: signedFull }) } catch (e) { fail(`${name}: its package.json has no signoff.package to write: ${e.message}`) }
}
const pkgAt = name && clone(name)
const pkgMain = name && run('git', ['-C', pkgAt, 'rev-parse', 'HEAD'])
const pkgPushed = name && pushedBy([SIGNOFF], name, pkgAt)
if (pkgPushed) holding(name, pkgAt, run('git', ['-C', pkgAt, 'rev-parse', `${pkgPushed}^`]), dir)
const pkgDone = Boolean(pkgPushed) && pkgPushed === pkgMain
if (name && pkgMain !== pkgBase && !pkgDone) moved(name, pkgMain)
// Its modules, this task's push on a module's main of this copy; each
// changed, whole against its base.
const modulesAt = []
for (const m of name ? carried(name, signedFull) : []) {
  if (!base[m]) fail(`${m}: no base in workspace/bases.json (update.js)`)
  const sub = `${dir}/modules/${m}`
  uncorrected(m, sub)
  if (!changed(m, sub)) continue
  const at = clone(m)
  const main = mainOf(at)
  if (main !== base[m] && !already(m, at, sub)) moved(m, main)
  modulesAt.push({ repo: m, at, sub })
}
// Its base folders, the base package's main.
const folders = name && await baseFolders(JSON.parse(pkgText))
if (folders) {
  const main = mainOf(folders.at)
  if (main !== base[folders.repo] && !folders.there()) moved(folders.repo, main, `the package's base folders changed in the task: a merge, the task leader's`)
}

// The pushes: the additional repositories, the modules, the base folders,
// the package last (its signoff.package the end of the push).
const out = { package: name, signed: signedFull, dry, findings, also: [] }
for (const { repo, at, sub, coded } of alsoAt) {
  out.also.push(applyDiff(repo, at, sub) ? { repo, already: true } : committed(repo, at, coded ? msg : `${INFO_FROM}${signedFull}`))
}
if (name) out.modules = modulesAt.map(({ repo, at, sub }) => applyDiff(repo, at, sub) ? { repo, already: true } : committed(repo, at, msg))
if (folders) {
  const { repo, at, there, write } = folders
  if (there()) out.base = { repo, already: true }
  else { write(); out.base = committed(repo, at, `${FOLDERS_FROM}${signedFull}`) }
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
  run('git', ['-C', pkgAt, 'commit', '-q', '-am', `${SIGNOFF}${P}`])
  if (!dry) pushCopy(pkgAt)
  out.pushed = { commit: P, signoff: run('git', ['-C', pkgAt, 'rev-parse', 'HEAD']) }
  out.diff = run('git', ['-C', pkgAt, 'diff', '--stat', pkgBase, 'HEAD'])
}
// A dry run: each copy back to origin/main, nothing left of it.
if (dry) for (const at of touched) resetCopy(at)
console.log(JSON.stringify(out))
