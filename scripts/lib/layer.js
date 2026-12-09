// A task layer's records, from its root: workspace/bases.json (each
// repository's commit its copy was taken from: the package, its modules,
// the additional repositories), the additional repositories
// (workspace/also/<org>/<name>), the commit points and the last Step 6
// commit (the workspace as set up).
//   bases(), setBase(name, commit)
//   additional() -> ['<org>/<name>', ...]
//   POINTS, the commit points' steps
//   stepCommit(n) -> the layer's last `Step <n>: ` commit, or null
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'bare-fs'
import { git } from './run.js'

const BASES = 'workspace/bases.json'
export const ALSO = 'workspace/also'
export const POINTS = [3, 4, 5, 6, 8, 10, 11]

export const bases = () => existsSync(BASES) ? JSON.parse(readFileSync(BASES, 'utf8')) : {}
export function setBase (name, commit) {
  const b = bases()
  b[name] = commit
  writeFileSync(BASES, JSON.stringify(Object.fromEntries(Object.entries(b).sort()), null, 2) + '\n')
}

export const additional = () => existsSync(ALSO)
  ? readdirSync(ALSO).flatMap(o => readdirSync(`${ALSO}/${o}`).map(n => `${o}/${n}`)).sort()
  : []

export const stepCommit = n => git('log', '-1', '--format=%H', '--grep', `^Step ${n}: `) || null
