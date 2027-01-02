// Local's own copies of the repositories, outside CPI: one folder tree,
// <root>/<org>/<name>, CPI one of them (<root>/splectrum/engineering-cpi);
// what local writes to a repository is written there: synced with GitHub,
// the change applied, committed, pushed. Not sources/ (read-only).
//   CPI: 'splectrum/engineering-cpi', CPI's own repository, its place on
//     local the live checkout, no copy to write in
//   isLocal() -> whether CPI is at <root>/splectrum/engineering-cpi, local's
//     tree, and a git checkout (a cloud session's checkout is not at such
//     a place; a task layer's copy, workspace/also/splectrum/
//     engineering-cpi, has the place's shape but no .git: setup.js copies
//     without it)
//   root(): the tree's root, from CPI's place; stopped where CPI is not in
//     local's tree
//   placeOf(repo) -> where its copy is, there or not; stopped on CPI,
//     before anything is touched
//   EMPTY_TREE: git's empty tree; a repository with no commit (a new one,
//     before its first) taken as at it: its main, and its base
//     (docs/execution/layers.md, "Bases")
//   mainOf(at, ref = 'HEAD') -> the ref's commit; the empty tree where it
//     has none (main unborn: an empty clone)
//   copyOf(repo) -> its copy, at its place (placeOf), cloned if not there;
//     clean, on main, synced with origin/main (fetched, pruned,
//     fast-forwarded); a repository
//     with no commit, its copy an empty clone; a copy with local changes,
//     a file its main ignores no more among them,
//     or commits not on GitHub stops it, named (never reset): a copy of a
//     repository whose name a new, empty one took (its origin/main pruned)
//     among them, to be moved aside first
//   pushCopy(at): pushed to main; a refused push stops the run, nothing
//     merged, never forced, the copy back at origin/main as last fetched
//   writeTree(at, tree, to): a tree's files (a commit's, or a folder's at
//     one, <commit>:<path>) of the repository at at, written into the
//     folder to, made; its checkout and index as they are
//   resetCopy(at): back to origin/main (after a dry run); with no commit on
//     GitHub, empty again, main unborn
// A run that stops, or that a throw nothing caught ends, leaves each copy it
// was handed back so, a file git does not track but was there before it kept.
import process from 'bare-process'
import { existsSync, realpathSync, rmSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, read, fail, atEnd } from './run.js'
import { cpi } from './sources.js'

export const CPI = 'splectrum/engineering-cpi'

export function isLocal () {
  const r = realpathSync(`${cpi}/../..`)
  return existsSync(`${cpi}/.git`) && existsSync(`${r}/${CPI}`) && realpathSync(`${r}/${CPI}`) === realpathSync(cpi)
}

export function root () {
  if (!isLocal()) fail(`${cpi}: not at <root>/${CPI}, local's tree of copies; local only`)
  return realpathSync(`${cpi}/../..`)
}

export function placeOf (repo) {
  const at = `${root()}/${repo}`
  if (repo === CPI) fail(`${repo} (${at}): CPI, its place the live checkout, no copy to write in; not touched`)
  return at
}

const g = (at, ...args) => run('git', ['-C', at, ...args])

export const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'
export function mainOf (at, ref = 'HEAD') {
  const r = read('git', ['-C', at, 'rev-parse', '--verify', '-q', `${ref}^{commit}`])
  return r.status === 0 ? String(r.stdout).trim() : EMPTY_TREE
}

// A copy back to origin/main, its tracked files and main; with no
// origin/main (no commit on GitHub), to the empty tree, main unborn; then
// each file git does not track removed but those there when copyOf handed
// the copy out (ignored ones, whatever main ignores since): the run's own.
const others = at => String(read('git', ['-C', at, 'ls-files', '--others', '-z']).stdout).split('\0').filter(Boolean)
const back = (at, git) => {
  if (mainOf(at, 'refs/remotes/origin/main') !== EMPTY_TREE) git('reset', '-q', '--hard', 'origin/main')
  else { git('read-tree', '-u', '--reset', EMPTY_TREE); git('update-ref', '-d', 'refs/heads/main') }
  for (const f of others(at)) if (!handed.get(at).has(f)) rmSync(`${at}/${f}`, { recursive: true, force: true })
}

// The copies handed out: a run that stops (any exit but 0) leaves none of
// its writes in them, each back (copyOf took them clean and synced, so
// what is there is the run's own); each with the files git did not track
// in it then.
const handed = new Map()
atEnd(code => {
  if (code === 0) return
  for (const at of handed.keys()) back(at, (...args) => spawnSync('git', ['-C', at, ...args]))
})

export function copyOf (repo) {
  const at = placeOf(repo)
  if (!existsSync(at)) {
    run('mkdir', ['-p', at.slice(0, at.lastIndexOf('/'))])
    run('git', ['clone', '-q', `https://github.com/${repo}`, at])
  }
  const stop = why => fail(`${repo} (${at}): ${why}`)
  const changed = () => g(at, 'status', '--porcelain', '--untracked-files=normal')
  if (changed()) stop('local changes; not touched')
  if (g(at, 'symbolic-ref', '--short', 'HEAD') !== 'main') stop('not on main; not touched')
  // origin fetched, pruned: no origin/main on a repository with no commit,
  // a stale one (the name taken by a new repository) dropped.
  g(at, 'fetch', '-q', '--prune', 'origin')
  const origin = mainOf(at, 'refs/remotes/origin/main')
  if (mainOf(at) !== EMPTY_TREE && (origin === EMPTY_TREE || g(at, 'rev-list', '--count', `${origin}..HEAD`) !== '0')) stop('commits not on GitHub; not touched')
  if (origin !== EMPTY_TREE) g(at, 'merge', '-q', '--ff-only', origin)
  // A file ignored until main dropped its rule: the run would commit it.
  if (changed()) stop('files its main ignores no more; not touched')
  if (!handed.has(at)) handed.set(at, new Set(others(at)))
  return at
}

export function pushCopy (at) {
  const pushed = read('git', ['-C', at, 'push', '-q', 'origin', 'HEAD:main'])
  if (pushed.status !== 0) fail(`${at}: the push refused; stopped, nothing merged (${String(pushed.stderr).trim()})`)
}

export function writeTree (at, tree, to) {
  const env = { ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])), GIT_INDEX_FILE: `${to}.index` }
  run('mkdir', ['-p', to])
  run('git', ['-C', at, 'read-tree', tree], { env })
  run('git', ['-C', at, 'checkout-index', '-a', `--prefix=${to}/`], { env })
  run('rm', ['-f', `${to}.index`])
}

export const resetCopy = at => back(at, (...args) => g(at, ...args))
