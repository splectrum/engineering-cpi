// The tests' stand-in CPI. CPI's scripts import base-engineering-cpi's
// module from sources/code/ (lib/sources.js, engineering); for the tests it
// is taken from CPI_MODULE when set (a module copy, a task layer's, before
// its repository has it), else from sources/code/'s clone. sources/ itself
// is never changed: a scratch CPI is made instead. The builder module
// likewise: from CPI_BUILDER when set (a task layer's copy), else
// sources/code/'s clone; the logging module from CPI_LOGGING, left out
// where there is none.
//   MODULE        the module's folder
//   BUILDER       the builder module's folder
//   LOGGING       the logging module's folder, there or not
//   moduleOf()    the module, imported (its index.js)
//   scratchCpi(at)  a scratch CPI at at: these scripts copied to
//                 <at>/scripts, its sources/ a stand-in, each of the real
//                 one's entries linked, code/'s and code/pear-full-square/'s
//                 too, but code/pear-full-square/base-engineering-cpi,
//                 MODULE, code/pear-full-square/base-package-builder,
//                 BUILDER, and code/pear-full-square/base-package-builder-logging,
//                 LOGGING, where there is one, and its backlog/ with an
//                 empty log pair, so that no test writes into CPI's own; -> at
//   SCRIPTS       these scripts' folder
import process from 'bare-process'
import { readdirSync, mkdirSync, symlinkSync, existsSync, writeFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'

export const SCRIPTS = new URL('..', import.meta.url).pathname.replace(/\/$/, '')
const SOURCES = new URL('../../sources', import.meta.url).pathname
export const MODULE = process.env.CPI_MODULE || `${SOURCES}/code/pear-full-square/base-engineering-cpi`
export const BUILDER = process.env.CPI_BUILDER || `${SOURCES}/code/pear-full-square/base-package-builder`
export const LOGGING = process.env.CPI_LOGGING || `${SOURCES}/code/pear-full-square/base-package-builder-logging`

export const moduleOf = () => import(`${MODULE}/index.js`)

export function scratchCpi (at) {
  mkdirSync(at, { recursive: true })
  const cp = spawnSync('cp', ['-a', SCRIPTS, `${at}/scripts`], { stdio: ['ignore', 'ignore', 'pipe'] })
  if (cp.status !== 0) throw new Error(`cp ${SCRIPTS}: ${String(cp.stderr).trim()}`)
  // sources/: each entry linked, code/ and code/pear-full-square/ entry by
  // entry, the module MODULE, the builder BUILDER, the logging LOGGING
  const link = (from, to, skip = []) => {
    mkdirSync(to, { recursive: true })
    for (const e of readdirSync(from).filter(e => !skip.includes(e))) symlinkSync(`${from}/${e}`, `${to}/${e}`)
  }
  link(SOURCES, `${at}/sources`, ['code'])
  link(`${SOURCES}/code`, `${at}/sources/code`, ['pear-full-square'])
  link(`${SOURCES}/code/pear-full-square`, `${at}/sources/code/pear-full-square`, ['base-engineering-cpi', 'base-package-builder', 'base-package-builder-logging'])
  symlinkSync(MODULE, `${at}/sources/code/pear-full-square/base-engineering-cpi`)
  symlinkSync(BUILDER, `${at}/sources/code/pear-full-square/base-package-builder`)
  if (existsSync(LOGGING)) symlinkSync(LOGGING, `${at}/sources/code/pear-full-square/base-package-builder-logging`)
  mkdirSync(`${at}/backlog`)
  for (const f of ['headline.jsonl', 'detail.jsonl']) writeFileSync(`${at}/backlog/${f}`, '')
  return at
}
