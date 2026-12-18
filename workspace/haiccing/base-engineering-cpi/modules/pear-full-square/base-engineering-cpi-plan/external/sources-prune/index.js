// sources-prune: cpi/plan/sources-prune, CPI's sources/ kept after a task
// (README.md beside it): haicc's list of source folders,
// sources/haicc/sources.list, kept to the folders that are there: each
// folder: entry whose folder is gone taken off (haicc sources unlink, the
// entry as listed), each said; the folders there and the other sources
// (github:<org>) kept. sources/ the link resolved, as haicc registered it.
// --dry-run: the entries gone said, none taken off.
import { readFileSync, existsSync, statSync, realpathSync } from 'bare-fs'
import { cpiOf, sourcesOf, run } from 'base-engineering-cpi'

const USAGE = 'cpi/plan/sources-prune [--at=<CPI checkout>]'
const FOLDER = 'folder:'

const isFolder = p => existsSync(p) && statSync(p).isDirectory()

export async function sourcesPrune (exec, { args = [], flags = {} } = {}) {
  if (args.length) throw new Error(`${USAGE}: no arguments, ${args.length} given`)
  const cpi = cpiOf(typeof flags.at === 'string' ? flags.at : '.')
  const there = sourcesOf(cpi)
  if (!existsSync(there)) throw new Error(`${there}: not there; nothing pruned`)
  const src = realpathSync(there)
  const list = `${src}/haicc/sources.list`
  if (!existsSync(list)) throw new Error(`${list}: not there; nothing pruned`)
  // read whole first: each unlink writes the list again
  const dryRun = flags['dry-run'] === true
  const entries = await exec.step('read', e => `${list} read, ${e.length} folder entries.`, () => readFileSync(list, 'utf8').split('\n').filter(l => l.startsWith(FOLDER)))
  const gone = []
  for (const entry of entries) {
    const folder = entry.slice(FOLDER.length)
    if (isFolder(folder)) continue
    if (!dryRun) await exec.step('unlink', `${folder}: gone, taken off ${list}.`, () => run(`${src}/bin/haicc`, ['sources', 'unlink', entry]), 'info')
    gone.push(folder)
  }
  const said = dryRun
    ? `Dry run: ${gone.length} ${gone.length === 1 ? 'folder' : 'folders'} gone${gone.length ? `, ${gone.join(', ')},` : ''} would be taken off ${list}; ${entries.length - gone.length} kept, nothing pruned.`
    : gone.length
    ? `Pruned: ${gone.length} ${gone.length === 1 ? 'folder' : 'folders'} gone, taken off ${list}: ${gone.join(', ')}; ${entries.length - gone.length} kept.`
    : `Nothing pruned: every folder of ${list} there, ${entries.length} kept.`
  exec.log('info', dryRun ? 'dryRun' : 'said', said)
  return { message: said, attachments: [{ name: 'pruned', type: 'pruned', value: { list, gone, kept: entries.length - gone.length } }] }
}
