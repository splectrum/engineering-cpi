// commit: cpi/task/commit [<note>], a commit line, from the layer's root
// (README.md beside it). The list and the log walked over the entries
// placed (an entry out of order passed over), nothing judged: the next line
// a commit line, its own done appended to the step log (lib/steps.js's
// append, the shared append; no other action requested), signedOff the
// walk's, its note the one given, else the last closed line's ending
// entry's; the position a commit line done, run again without a note,
// nothing appended; else nothing appended, the note given the message. Each
// additional repository checked info only first, its one place
// (lib/info.js's additionalCode; CPI's and the own third-party
// repositories' code allowed). Then what is new committed, a library call
// (lib/run.js's commitAll), `Step <labels>: <note>`, the lines closed, and
// pushed to origin's branch (pushTo); a refused push stopped, nothing
// forced, nothing merged. No message, neither a note given nor one to
// take: the commit cannot be made, thrown, nothing written. --dry-run:
// the walk and the info check, nothing appended, committed or pushed.
import { join } from 'bare-path'
import { readLayerOver, isCommit, closedBy, closing, named, inLayer, additional, bases, additionalCode, git, commitAll, pushTo, append, LOG } from 'base-engineering-cpi'

const USAGE = 'cpi/task/commit ["<note>"]'

// What the walk says the commit is: the lines it closes, its note, whether
// the commit line's done is appended (logged), its signedOff.
function commitOf (list, w, given) {
  const ending = w.index >= 0 ? w.ended.get(w.index) : null
  // the position a commit line done, run again: nothing appended
  if (given === null && w.position && isCommit(w.position) && ending?.event === 'done') return { closed: closedBy(list, w.index), note: ending.note, logged: false, signedOff: ending.signedOff ?? null }
  const c = closing(list, w)
  if (!c) {
    if (given === null) throw new Error(`No message: no commit line next (${w.next ? `${named(w.next)}${w.open ? ', its sign-off awaited' : ''}` : 'the list\'s end'}), no note given; ${USAGE}`)
    return { closed: null, note: given, logged: false, signedOff: null }
  }
  const note = given ?? c.ending?.note
  if (!note) throw new Error(`No message: a commit line next, nothing before it to close, no note to take, none given; ${USAGE}`)
  return { closed: c.closed, note, logged: true, signedOff: c.signedOff }
}

export async function commit (exec, { args = [], flags = {} } = {}) {
  const given = args[0] === undefined ? null : args[0].trim()
  if (args.length > 1 || given === '') throw new Error(`${USAGE}: ${args.length > 1 ? `${args.length} arguments, one note at most` : 'an empty note'}`)
  const unknown = Object.keys(flags).filter(k => k !== 'dry-run')
  if (unknown.length) throw new Error(`${unknown.map(k => `--${k}`).join(', ')}: not a flag of cpi/task/commit; ${USAGE}`)
  const dryRun = flags['dry-run'] === true
  inLayer('.')
  const { list, w } = await exec.step('read', r => `The list read, ${r.list.length} lines; the log, ${r.events.length} entries.`, () => readLayerOver('.'))
  const { closed, note, logged, signedOff } = commitOf(list, w, given)

  const code = await exec.step('info', c => c.length ? `Code in ${c.length} additional ${c.length === 1 ? 'repository' : 'repositories'}.` : 'Each additional repository info only.', () => additionalCode(additional(), bases()))
  if (code.length) throw new Error(`Code in an additional repository (info only): ${code.map(c => `${c.repo} (${c.code.join(', ')})`).join('; ')}; nothing written`)

  // the labels closed, in order, each once
  const labels = closed ? [...new Set(closed.map(named))] : null
  const message = labels?.length ? `Step ${labels.join(', ')}: ${note}` : note
  if (dryRun) {
    const branch = git('symbolic-ref', '--short', 'HEAD')
    const said = `Dry run: ${message}${logged ? `, its done would be appended, signedOff ${signedOff}` : ''}; what is new would be committed and pushed to origin's ${branch}; nothing written.`
    exec.log('info', 'dryRun', said)
    return { message: said, attachments: [{ name: 'commit', type: 'commit', value: { closes: labels, signedOff, committed: false, head: git('rev-parse', 'HEAD') } }] }
  }
  if (logged) await exec.step('done', `${LOG}: done commit, appended, signedOff ${signedOff}.`, () => append(join('.', LOG), { event: 'done', step: 'commit', by: 'task-leader', note, signedOff }))
  const made = await exec.step('commit', c => c ? `Committed, ${c}.` : 'Nothing new to commit.', () => commitAll('.', message))
  const branch = git('symbolic-ref', '--short', 'HEAD')
  await exec.step('push', `Pushed to origin's ${branch}.`, () => pushTo('.', branch))
  const value = { closes: labels, signedOff, committed: Boolean(made), head: git('rev-parse', 'HEAD') }
  const said = `${made ? `Committed: ${message} (${made})` : 'Nothing new to commit'}${logged ? `, its done logged, signedOff ${signedOff}` : ''}; pushed to origin's ${branch}.`
  exec.log('info', 'committed', said)
  return { message: said, attachments: [{ name: 'commit', type: 'commit', value }] }
}
