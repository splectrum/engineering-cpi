// CPI's place and its sources/, found from this file's place, whether a
// script is run from CPI's root or from a task layer's; a JSON file read.
import { readFileSync } from 'bare-fs'

export const cpi = new URL('../..', import.meta.url).pathname.replace(/\/$/, '')
export const sources = `${cpi}/sources`
export const readJson = f => JSON.parse(readFileSync(f, 'utf8'))
