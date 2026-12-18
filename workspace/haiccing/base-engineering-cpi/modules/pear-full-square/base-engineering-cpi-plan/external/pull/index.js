// pull: cpi/plan/pull <label> <item> --message=<text>, a line pulled into a
// task in progress (README.md beside it): the backlog's line item moved
// beneath the task label in wip/, as it is; the pages read through the one
// validator; the two pages committed with the message given, alone, and
// pushed to origin's main; again, what a failed commit left committed,
// then the push alone where not pushed; an item another backlog line pulls
// in refused, the pages left valid.
// --dry-run: the pages read and the edit made in memory, nothing written,
// committed or pushed.
import { writeFileSync } from 'bare-fs'
import { join } from 'bare-path'
import { BACKLOG, WIP, readPages, pulledFrom, cpiOf, commitFiles, commitLeft, pushTo, pushAgain } from 'base-engineering-cpi'

const USAGE = 'cpi/plan/pull <label> <item> --message=<text> [--at=<CPI checkout>]'

export async function pull (exec, { args = [], flags = {} } = {}) {
  const [label, item] = args
  if (!label || !item) throw new Error(`${USAGE}: a task's label and the backlog line's, both`)
  if (typeof flags.message !== 'string' || !flags.message.trim()) throw new Error(`${USAGE}: no message given, the commit's`)
  const cpi = cpiOf(typeof flags.at === 'string' ? flags.at : '.')
  const pages = await exec.step('read', `${BACKLOG} and ${WIP} read, valid.`, () => readPages(cpi))
  const out = pulledFrom(pages, label, item)
  if (flags['dry-run'] === true) {
    const said = out ? `Dry run: ${BACKLOG} and ${WIP} would be written, committed with the message given and pushed to origin's main; nothing written.` : `Dry run: nothing to write; any pages a failed commit left would be committed, any commits not pushed pushed; nothing written.`
    exec.log('info', 'dryRun', said)
    return said
  }
  if (!out) {
    const left = await exec.step('commit', c => c ? `Pages a failed commit left committed, ${c}.` : 'Nothing left to commit.', () => commitLeft(cpi, [BACKLOG, WIP], flags.message))
    const n = await exec.step('push', k => k ? `${k} ${k === 1 ? 'commit' : 'commits'} not pushed, pushed.` : 'Nothing to push.', () => pushAgain(cpi, 'main'))
    const said = `${item} beneath ${label} in wip/ already: nothing written; ${left ? `the pages a failed commit left committed, ${left}; ` : ''}${n ? `${n} ${n === 1 ? 'commit' : 'commits'} not pushed, pushed.` : 'nothing to push.'}`
    exec.log('warn', 'there', said)
    return said
  }
  await exec.step('write', `${BACKLOG} and ${WIP} written.`, () => {
    writeFileSync(join(cpi, BACKLOG), out.backlog)
    writeFileSync(join(cpi, WIP), out.wip)
  })
  const commit = await exec.step('commit', c => `${BACKLOG} and ${WIP} committed, ${c}.`, () => commitFiles(cpi, [BACKLOG, WIP], flags.message))
  await exec.step('push', 'Pushed to origin\'s main.', () => pushTo(cpi, 'main'))
  const said = `Pulled: ${item} moved beneath ${label} in wip/; committed ${commit}, pushed.`
  exec.log('info', 'pulled', said)
  return said
}
