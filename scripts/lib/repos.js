// Local's own copies of the repositories, outside CPI: one folder tree,
// <root>/<org>/<name>, CPI one of them (<root>/splectrum/engineering-cpi);
// what local writes to a repository is written there: synced with GitHub,
// the change applied, committed, pushed. Not sources/ (read-only, step 3).
//   isLocal() -> whether CPI is at <root>/splectrum/engineering-cpi, local's
//     tree (a cloud session's checkout is not)
//   root(): the tree's root, from CPI's place
//   copyOf(repo) -> its copy, cloned if not there; clean, on main, synced
//     with origin/main (fetched, fast-forwarded); a copy with local changes
//     or commits not on GitHub stops it, named (never reset)
//   pushCopy(at): pushed to main; a refused push fetched and merged, then
//     pushed again, never forced
//   resetCopy(at): back to origin/main (after a dry run)
// A run that stops leaves each copy it was handed back at origin/main.
import process from 'bare-process'
import { existsSync, realpathSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run } from './run.js'
import { cpi } from './sources.js'

export function isLocal () {
  const r = realpathSync(`${cpi}/../..`)
  return existsSync(`${r}/splectrum/engineering-cpi`) && realpathSync(`${r}/splectrum/engineering-cpi`) === realpathSync(cpi)
}

export function root () {
  if (!isLocal()) {
    console.error(`${cpi}: not at <root>/splectrum/engineering-cpi, local's tree of copies; local only`)
    process.exit(2)
  }
  return realpathSync(`${cpi}/../..`)
}

const g = (at, ...args) => run('git', ['-C', at, ...args])

// The copies handed out: a run that stops (any exit but 0) leaves none of
// its writes in them, each back to origin/main (copyOf took them clean and
// synced, so what is there is the run's own).
const handed = new Set()
process.on('exit', code => {
  if (code === 0) return
  for (const at of handed) spawnSync('git', ['-C', at, 'reset', '-q', '--hard', 'origin/main'])
})

export function copyOf (repo) {
  const at = `${root()}/${repo}`
  if (!existsSync(at)) {
    run('mkdir', ['-p', at.slice(0, at.lastIndexOf('/'))])
    run('git', ['clone', '-q', `https://github.com/${repo}`, at])
  }
  const stop = why => { console.error(`${repo} (${at}): ${why}`); process.exit(1) }
  if (g(at, 'status', '--porcelain')) stop('local changes; not touched')
  if (g(at, 'symbolic-ref', '--short', 'HEAD') !== 'main') stop('not on main; not touched')
  g(at, 'fetch', '-q', 'origin', 'main')
  if (g(at, 'rev-list', '--count', 'origin/main..HEAD') !== '0') stop('commits not on GitHub; not touched')
  g(at, 'merge', '-q', '--ff-only', 'origin/main')
  handed.add(at)
  return at
}

export function pushCopy (at) {
  const push = () => spawnSync('git', ['-C', at, 'push', '-q', 'origin', 'HEAD:main'], { stdio: ['ignore', 'ignore', 'pipe'] }).status === 0
  if (push()) return
  g(at, 'fetch', '-q', 'origin', 'main')
  g(at, 'merge', '-q', '--no-edit', 'origin/main')
  if (!push()) { console.error(`${at}: the push refused, after a merge too`); process.exit(1) }
}

export const resetCopy = at => g(at, 'reset', '-q', '--hard', 'origin/main')
