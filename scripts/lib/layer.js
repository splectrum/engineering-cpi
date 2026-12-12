// A task layer's records, from its root: workspace/bases.json (each
// repository's commit its copy was taken from: the packages, their
// modules, the additional repositories), the packages
// (workspace/<org>/<name>), the additional repositories
// (workspace/also/<org>/<name>), the step list and log (steps.md,
// steps.jsonl: base-engineering-cpi's module, lib/sources.js).
//   bases(), setBase(name, commit)
//   packages() -> ['<org>/<name>', ...], the task's packages
//   carried(pkg, at) -> ['<org>/<name>', ...], the modules a package carries
//     (workspace/<pkg>/modules/<org>/<name>; none without modules/)
//   additional(at) -> ['<org>/<name>', ...] (workspace/also/<org>/<name>)
//     each from the working tree, or with at, a commit, from its tree
//     (git ls-tree -d; push.js, the signed-off commit), one result: folders
//     only (a linked folder none, git listing no link as a folder), names
//     without a ., sorted; none where the path is not there
//   LIST, LOG: the step list's and the step log's files
//   logged(step) -> whether the step log has a line of the step ('11')
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, lstatSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { git } from './run.js'
import { engineering } from './sources.js'

const { readLog } = await import(`${engineering}/index.js`)

const BASES = 'workspace/bases.json'
export const ALSO = 'workspace/also'
export const LIST = 'steps.md'
export const LOG = 'steps.jsonl'

export const bases = () => existsSync(BASES) ? JSON.parse(readFileSync(BASES, 'utf8')) : {}
export function setBase (name, commit) {
  const b = bases()
  b[name] = commit
  writeFileSync(BASES, JSON.stringify(Object.fromEntries(Object.entries(b).sort()), null, 2) + '\n')
}

// workspace/'s folders that hold no package: the additional repositories,
// the root's modules and links, the build, the tombstones.
const OUT = ['also', 'pear-full-square', 'build', 'tombstones', 'node_modules']
export const packages = () => existsSync('workspace')
  ? readdirSync('workspace').filter(o => !OUT.includes(o) && !o.includes('.') && statSync(`workspace/${o}`).isDirectory())
    .flatMap(o => readdirSync(`workspace/${o}`).map(n => `${o}/${n}`)).filter(p => existsSync(`workspace/${p}/package.json`)).sort()
  : []

// A folder's subfolders, not links, names without a ., none without it:
// in the working tree, or at a commit (at).
const folders = (path, at) => (!at
  ? existsSync(path) ? readdirSync(path).filter(n => lstatSync(`${path}/${n}`).isDirectory()) : []
  : spawnSync('git', ['cat-file', '-e', `${at}:${path}`]).status === 0
    ? git('ls-tree', '-d', '--name-only', `${at}:${path}`).split('\n').filter(Boolean)
    : []).filter(n => !n.includes('.'))
// <org>/<name> under a folder, from the organisations given; sorted.
const listed = (path, orgs, at) => orgs.flatMap(o => folders(`${path}/${o}`, at).map(n => `${o}/${n}`)).sort()

export const carried = (pkg, at) => {
  const path = `workspace/${pkg}/modules`
  return listed(path, folders(path, at).filter(o => o !== 'node_modules'), at)
}

export const additional = at => listed(ALSO, folders(ALSO, at), at)

export const logged = step => readLog(LOG).some(e => e.step === step)
