// add: cpi/plan/add <label> <text> --message=<text>, a line written into
// CPI's backlog (README.md beside it): `- `<label>`: <text>`, at the
// backlog's top, or before a backlog line (--before=<label>); each label its
// closing clause pulls in a backlog line; the pages read through the one
// validator; the backlog committed with the message given, alone, and pushed
// to origin's main; a label in the backlog or wip/ already, nothing written,
// what a failed commit left committed, then the push alone where not
// pushed.
// --dry-run: the pages read and the edit made in memory, nothing written,
// committed or pushed.
import { writeFileSync } from 'bare-fs'
import { join } from 'bare-path'
import { BACKLOG, WIP, readPages, added, cpiOf, commitFiles, commitLeft, pushTo, pushAgain } from 'base-engineering-cpi'

const USAGE = 'cpi/plan/add <label> <text> --message=<text> [--before=<label>] [--at=<CPI checkout>]'

export async function add (exec, { args = [], flags = {} } = {}) {
  if (args.length !== 2) throw new Error(`${USAGE}: the line's label and its text, two arguments, ${args.length} given`)
  const [label, text] = args
  if (typeof flags.message !== 'string' || !flags.message.trim()) throw new Error(`${USAGE}: no message given, the commit's`)
  if (flags.before !== undefined && typeof flags.before !== 'string') throw new Error(`${USAGE}: --before, no label given`)
  const cpi = cpiOf(typeof flags.at === 'string' ? flags.at : '.')
  const pages = await exec.step('read', `${BACKLOG} and ${WIP} read, valid.`, () => readPages(cpi))
  const out = added(pages, label, text, flags.before)
  if (flags['dry-run'] === true) {
    const said = out ? `Dry run: ${BACKLOG} would be written, committed with the message given and pushed to origin's main; nothing written.` : `Dry run: nothing to write; any pages a failed commit left would be committed, any commits not pushed pushed; nothing written.`
    exec.log('info', 'dryRun', said)
    return said
  }
  if (!out) {
    const left = await exec.step('commit', c => c ? `Pages a failed commit left committed, ${c}.` : 'Nothing left to commit.', () => commitLeft(cpi, [BACKLOG], flags.message))
    const n = await exec.step('push', k => k ? `${k} ${k === 1 ? 'commit' : 'commits'} not pushed, pushed.` : 'Nothing to push.', () => pushAgain(cpi, 'main'))
    const said = `${label} in the backlog or wip/ already: nothing written; ${left ? `the pages a failed commit left committed, ${left}; ` : ''}${n ? `${n} ${n === 1 ? 'commit' : 'commits'} not pushed, pushed.` : 'nothing to push.'}`
    exec.log('warn', 'there', said)
    return said
  }
  await exec.step('write', `${BACKLOG} written.`, () => writeFileSync(join(cpi, BACKLOG), out.backlog))
  const commit = await exec.step('commit', c => `${BACKLOG} committed, ${c}.`, () => commitFiles(cpi, [BACKLOG], flags.message))
  await exec.step('push', 'Pushed to origin\'s main.', () => pushTo(cpi, 'main'))
  const said = `Added: ${label} into the backlog, ${flags.before ? `before ${flags.before}` : 'at its top'}; committed ${commit}, pushed.`
  exec.log('info', 'added', said)
  return said
}
