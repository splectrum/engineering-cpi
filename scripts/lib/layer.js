// A task layer's records, from its root: workspace/bases.json (each
// repository's commit its copy was taken from: the package, its modules,
// the additional repositories), the additional repositories
// (workspace/also/<org>/<name>), the commit points and the last Step 6
// commit (the workspace as set up).
//   bases(), setBase(name, commit)
//   additional() -> ['<org>/<name>', ...]
//   POINTS, the commit points' steps
//   stepCommit(n) -> the layer's last `Step <n>: ` commit, or null
//   lastPoint() -> the last commit point ticked in steps.md, in the log's order, -1 when none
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

// The last commit point ticked in steps.md, in the log's order (a step
// gone back to appended), -1 when none.
export function lastPoint () {
  const ticked = readFileSync('steps.md', 'utf8').split('\n').map(l => /^- \[x\] (\d+)\. /.exec(l)).filter(Boolean).map(m => Number(m[1]))
  return ticked.filter(n => POINTS.includes(n)).at(-1) ?? -1
}

export const stepCommit = n => git('log', '-1', '--format=%H', '--grep', `^Step ${n}: `) || null
