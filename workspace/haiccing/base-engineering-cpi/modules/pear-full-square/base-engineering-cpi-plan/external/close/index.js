// close: cpi/plan/close <label> --message=<summary>, after the task
// (README.md beside it): the task's block removed from wip/, its line and
// every line beneath it; the pages read through the one validator; wip/
// committed with the message given, the task's summary, alone, and pushed to
// origin's main; again, what a failed commit left committed, then the push
// alone where not pushed.
// --dry-run: the pages read and the edit made in memory, nothing written,
// committed or pushed.
import { writeFileSync } from 'bare-fs'
import { join } from 'bare-path'
import { WIP, readPages, closed, cpiOf, commitFiles, commitLeft, pushTo, pushAgain } from 'base-engineering-cpi'

const USAGE = 'cpi/plan/close <label> --message=<the task\'s summary> [--at=<CPI checkout>]'

export async function close (exec, { args = [], flags = {} } = {}) {
  const label = args[0]
  if (!label) throw new Error(`${USAGE}: no label given`)
  if (typeof flags.message !== 'string' || !flags.message.trim()) throw new Error(`${USAGE}: no message given, the task's summary`)
  const cpi = cpiOf(typeof flags.at === 'string' ? flags.at : '.')
  const { wip } = await exec.step('read', `The backlog and ${WIP} read, valid.`, () => readPages(cpi))
  const out = closed(wip, label)
  if (flags['dry-run'] === true) {
    const said = out ? `Dry run: ${WIP} would be written, committed with the message given and pushed to origin's main; nothing written.` : `Dry run: nothing to write; any pages a failed commit left would be committed, any commits not pushed pushed; nothing written.`
    exec.log('info', 'dryRun', said)
    return said
  }
  if (!out) {
    const left = await exec.step('commit', c => c ? `Pages a failed commit left committed, ${c}.` : 'Nothing left to commit.', () => commitLeft(cpi, [WIP], flags.message))
    const n = await exec.step('push', k => k ? `${k} ${k === 1 ? 'commit' : 'commits'} not pushed, pushed.` : 'Nothing to push.', () => pushAgain(cpi, 'main'))
    const said = `${label} not in wip/: nothing to close, nothing written; ${left ? `the pages a failed commit left committed, ${left}; ` : ''}${n ? `${n} ${n === 1 ? 'commit' : 'commits'} not pushed, pushed.` : 'nothing to push.'}`
    exec.log('warn', 'none', said)
    return said
  }
  await exec.step('write', `${WIP} written.`, () => writeFileSync(join(cpi, WIP), out.wip))
  const commit = await exec.step('commit', c => `${WIP} committed, ${c}.`, () => commitFiles(cpi, [WIP], flags.message))
  await exec.step('push', 'Pushed to origin\'s main.', () => pushTo(cpi, 'main'))
  const beneath = out.labels.slice(1)
  const said = `Closed: ${label}'s block removed from wip/, ${beneath.length ? `with the ${beneath.length} ${beneath.length === 1 ? 'line' : 'lines'} beneath it: ${beneath.join(', ')}` : 'no line beneath it'}; committed ${commit}, pushed.`
  exec.log('info', 'closed', said)
  return said
}
