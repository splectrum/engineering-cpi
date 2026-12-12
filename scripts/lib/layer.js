// A task layer's records, from its root: workspace/bases.json (each
// repository's commit its copy was taken from: the packages, their
// modules, the additional repositories), the packages
// (workspace/<org>/<name>), the additional repositories
// (workspace/also/<org>/<name>), the step list and log (steps.md,
// steps.jsonl: base-engineering-cpi's module, lib/sources.js).
//   bases(), setBase(name, commit)
//   packages() -> ['<org>/<name>', ...], the task's packages
//   carried(pkg) -> ['<org>/<name>', ...], the modules a package carries
//     (workspace/<pkg>/modules/<org>/<name>; none without modules/)
//   additional() -> ['<org>/<name>', ...]
//   LIST, LOG: the step list's and the step log's files
//   logged(step) -> whether the step log has a line of the step ('11')
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'bare-fs'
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

export const carried = pkg => existsSync(`workspace/${pkg}/modules`)
  ? readdirSync(`workspace/${pkg}/modules`).filter(o => o !== 'node_modules' && !o.includes('.') && statSync(`workspace/${pkg}/modules/${o}`).isDirectory())
    .flatMap(o => readdirSync(`workspace/${pkg}/modules/${o}`).map(m => `${o}/${m}`)).sort()
  : []

export const additional = () => existsSync(ALSO)
  ? readdirSync(ALSO).flatMap(o => readdirSync(`${ALSO}/${o}`).map(n => `${o}/${n}`)).sort()
  : []

export const logged = step => readLog(LOG).some(e => e.step === step)
