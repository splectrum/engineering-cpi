// Local's own copies of the repositories, outside CPI: one folder tree,
// <root>/<org>/<name>, CPI one of them (<root>/splectrum/engineering-cpi);
// what local writes to a repository is written there: synced with GitHub,
// the change applied, committed, pushed. Not sources/ (read-only).
//   isLocal() -> whether CPI is at <root>/splectrum/engineering-cpi, local's
//     tree, and a git checkout (a cloud session's checkout is not at such
//     a place; a task layer's copy, workspace/also/splectrum/
//     engineering-cpi, has the place's shape but no .git: setup.js copies
//     without it)
//   root(): the tree's root, from CPI's place
//   EMPTY_TREE: git's empty tree; a repository with no commit (a new one,
//     before its first) taken as at it: its main, and its base
//     (docs/execution/layers.md, "Bases")
//   mainOf(at, ref = 'HEAD') -> the ref's commit; the empty tree where it
//     has none (main unborn: an empty clone)
//   copyOf(repo) -> its copy, cloned if not there; clean, on main, synced
//     with origin/main (fetched, pruned, fast-forwarded); a repository
//     with no commit, its copy an empty clone; a copy with local changes
//     or commits not on GitHub stops it, named (never reset): a copy of a
//     repository whose name a new, empty one took (its origin/main pruned)
//     among them, to be moved aside first
//   pushCopy(at): pushed to main; a refused push fetched and merged, then
//     pushed again, never forced
//   writeTree(at, tree, to): a tree's files (a commit's, or a folder's at
//     one, <commit>:<path>) of the repository at at, written into the
//     folder to, made; its checkout and index as they are
//   resetCopy(at): back to origin/main (after a dry run); with no commit on
//     GitHub, empty again, main unborn
// A run that stops leaves each copy it was handed back so.
import process from 'bare-process'
import { existsSync, realpathSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, read, fail } from './run.js'
import { cpi } from './sources.js'

export function isLocal () {
  const r = realpathSync(`${cpi}/../..`)
  return existsSync(`${cpi}/.git`) && existsSync(`${r}/splectrum/engineering-cpi`) && realpathSync(`${r}/splectrum/engineering-cpi`) === realpathSync(cpi)
}

export function root () {
  if (!isLocal()) {
    console.error(`${cpi}: not at <root>/splectrum/engineering-cpi, local's tree of copies; local only`)
    process.exit(2)
  }
  return realpathSync(`${cpi}/../..`)
}

const g = (at, ...args) => run('git', ['-C', at, ...args])

export const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'
export function mainOf (at, ref = 'HEAD') {
  const r = read('git', ['-C', at, 'rev-parse', '--verify', '-q', `${ref}^{commit}`])
  return r.status === 0 ? String(r.stdout).trim() : EMPTY_TREE
}

// A copy back to origin/main, its tracked files and main; with no
// origin/main (no commit on GitHub), to the empty tree, main unborn.
const back = (at, git) => mainOf(at, 'refs/remotes/origin/main') !== EMPTY_TREE
  ? git('reset', '-q', '--hard', 'origin/main')
  : (git('read-tree', '-u', '--reset', EMPTY_TREE), git('update-ref', '-d', 'refs/heads/main'))

// The copies handed out: a run that stops (any exit but 0) leaves none of
// its writes in them, each back (copyOf took them clean and synced, so
// what is there is the run's own).
const handed = new Set()
process.on('exit', code => {
  if (code === 0) return
  for (const at of handed) back(at, (...args) => spawnSync('git', ['-C', at, ...args]))
})

export function copyOf (repo) {
  const at = `${root()}/${repo}`
  if (!existsSync(at)) {
    run('mkdir', ['-p', at.slice(0, at.lastIndexOf('/'))])
    run('git', ['clone', '-q', `https://github.com/${repo}`, at])
  }
  const stop = why => fail(`${repo} (${at}): ${why}`)
  if (g(at, 'status', '--porcelain')) stop('local changes; not touched')
  if (g(at, 'symbolic-ref', '--short', 'HEAD') !== 'main') stop('not on main; not touched')
  // origin fetched, pruned: no origin/main on a repository with no commit,
  // a stale one (the name taken by a new repository) dropped.
  g(at, 'fetch', '-q', '--prune', 'origin')
  const origin = mainOf(at, 'refs/remotes/origin/main')
  if (mainOf(at) !== EMPTY_TREE && (origin === EMPTY_TREE || g(at, 'rev-list', '--count', `${origin}..HEAD`) !== '0')) stop('commits not on GitHub; not touched')
  if (origin !== EMPTY_TREE) g(at, 'merge', '-q', '--ff-only', origin)
  handed.add(at)
  return at
}

export function pushCopy (at) {
  const push = () => spawnSync('git', ['-C', at, 'push', '-q', 'origin', 'HEAD:main'], { stdio: ['ignore', 'ignore', 'pipe'] }).status === 0
  if (push()) return
  g(at, 'fetch', '-q', 'origin', 'main')
  g(at, 'merge', '-q', '--no-edit', 'origin/main')
  if (!push()) fail(`${at}: the push refused, after a merge too`)
}

export function writeTree (at, tree, to) {
  const env = { ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])), GIT_INDEX_FILE: `${to}.index` }
  run('mkdir', ['-p', to])
  run('git', ['-C', at, 'read-tree', tree], { env })
  run('git', ['-C', at, 'checkout-index', '-a', `--prefix=${to}/`], { env })
  run('rm', ['-f', `${to}.index`])
}

export const resetCopy = at => back(at, (...args) => g(at, ...args))
