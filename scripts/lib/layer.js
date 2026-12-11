// A task layer's records, from its root: workspace/bases.json (each
// repository's commit its copy was taken from: the package, its modules,
// the additional repositories), the additional repositories
// (workspace/also/<org>/<name>), the step list and log (steps.md,
// steps.jsonl: lib/steps.js).
//   bases(), setBase(name, commit)
//   additional() -> ['<org>/<name>', ...]
//   LIST, LOG: the step list's and the step log's files
//   logged(step) -> whether the step log has a line of the step ('11')
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'bare-fs'
import { readLog } from './steps.js'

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

export const additional = () => existsSync(ALSO)
  ? readdirSync(ALSO).flatMap(o => readdirSync(`${ALSO}/${o}`).map(n => `${o}/${n}`)).sort()
  : []

export const logged = step => readLog(LOG).some(e => e.step === step)
