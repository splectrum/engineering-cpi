// log: cpi/task/log, an entry appended to a task's step log (README.md
// beside it): its event, its line's label, who did it and its note the
// arguments; the optional fields flags, typed here, at the action's
// boundary; the entry's shape checked once, by append, where it enters.
// --dry-run: the entry checked as append would, nothing appended.
import { existsSync } from 'bare-fs'
import { join } from 'bare-path'
import { append, checkEvent, LIST, LOG } from 'base-engineering-cpi'

const USAGE = 'cpi/task/log <event> <label> <by> <note> [--with=<who>] [--outcome=<outcome>] [--signed-off=true|false] [--at=<folder>]'

// The flags it takes: the optional fields, the layer and the global
// --dry-run; the dispatcher's --log and action.js's (--step, --json) never
// reach it.
const FLAGS = ['with', 'outcome', 'signed-off', 'at', 'dry-run']

// The optional fields, as they come in, typed: --signed-off a boolean,
// --with and --outcome strings; any other flag refused, an entry never
// rewritten.
function optionalOf (flags) {
  const unknown = Object.keys(flags).filter(k => !FLAGS.includes(k))
  if (unknown.length) throw new Error(`${unknown.map(k => `--${k}`).join(', ')}: not a flag of cpi/task/log; ${USAGE}`)
  const out = {}
  for (const k of ['with', 'outcome']) {
    if (flags[k] === undefined) continue
    if (typeof flags[k] !== 'string') throw new Error(`--${k}: no value; ${USAGE}`)
    out[k] = flags[k]
  }
  const s = flags['signed-off']
  if (s !== undefined) {
    if (s !== 'true' && s !== 'false') throw new Error(`--signed-off${s === true ? '' : `=${s}`}: not --signed-off=true or --signed-off=false`)
    out.signedOff = s === 'true'
  }
  return out
}

export async function log (exec, { args = [], flags = {} } = {}) {
  const at = typeof flags.at === 'string' ? flags.at : '.'
  if (args.length !== 4) throw new Error(`Not an entry: ${args.length} arguments, four wanted; ${USAGE}`)
  const [event, step, by, note] = args
  const optional = optionalOf(flags)
  if (!existsSync(join(at, LIST))) throw new Error(`${at}: not a task's layer, no ${LIST}`)
  const entry = { event, step, by, note, ...optional }
  if (flags['dry-run'] === true) {
    const value = checkEvent({ time: new Date().toISOString(), ...entry })
    const said = `Dry run: ${event} ${step}, by ${by}, would be appended to ${LOG}; nothing appended.`
    exec.log('info', 'dryRun', said)
    return { message: said, attachments: [{ name: 'entry', type: 'entry', value }] }
  }
  const line = await exec.step('append', `${LOG}: ${event} ${step}, appended`, () => append(join(at, LOG), entry))
  const said = `Logged: ${event} ${step}, by ${by}.`
  exec.log('info', 'logged', said)
  return { message: said, attachments: [{ name: 'entry', type: 'entry', value: JSON.parse(line) }] }
}
