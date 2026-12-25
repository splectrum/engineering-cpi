// CPI's place and its sources/, found from this file's place, whether a
// script is run from CPI's root or from a task layer's; a JSON file read.
import { readFileSync, existsSync } from 'bare-fs'
import process from 'bare-process'
import Bundle from 'bare-bundle'

export const cpi = new URL('../..', import.meta.url).pathname.replace(/\/$/, '')
export const sources = `${cpi}/sources`
export const readJson = f => JSON.parse(readFileSync(f, 'utf8'))

// A sources folder's organisation: its manifest's entries ({} when none).
export const entriesOf = (folder, org) => existsSync(`${folder}/${org}/manifest.json`) ? readJson(`${folder}/${org}/manifest.json`).packages : {}
// A package's bundle in a sources folder, by its manifest entry.
export const bundleOf = (folder, entry) => Bundle.from(readFileSync(`${folder}/${entry.file}`))
// The builder's own code, from its clone in code/, used as it is; a task
// layer's copy when CPI_BUILDER names it (a task running on its own tools).
export const builder = process.env.CPI_BUILDER || `${sources}/code/pear-full-square/base-package-builder`
// CPI's own functionality, base-engineering-cpi's module, from its clone in
// code/: a task's list and log read and walked (its index.js); a task
// layer's copy when CPI_MODULE names it.
export const engineering = process.env.CPI_MODULE || `${sources}/code/pear-full-square/base-engineering-cpi`
// The logging module, from its clone in code/, where there is one; a task
// layer's copy when CPI_LOGGING names it.
export const logging = process.env.CPI_LOGGING || `${sources}/code/pear-full-square/base-package-builder-logging`
