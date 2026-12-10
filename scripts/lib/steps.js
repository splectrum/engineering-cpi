// A task's step list and its step log, read and walked together
// (docs/execution/steps.md, "The template and the task's copy", "The
// log"). The list: the template's (model-task/steps.md) or a task's copy
// (steps.md), a line a step, `- <n>. [<directive> <where>] <title>: <what>
// (<action>)`, a plan item's `- 9.<n>. ...`; the lines before the page's
// first `## ` section. The log: steps.jsonl, a JSON line an event,
// `{ time, event, step, by, note }`, append only. A failure throws, the
// why its message.
//   parseList(text) -> [{ id, directive, where, title, what, action }, ...]
//   readList(file) -> parseList of the file
//   check(event) -> the event, as it is; throws unless of the log's shape
//   readLog(file) -> [event, ...], each checked; [] when there is no file
//   append(file, event) -> the line appended; the event checked first,
//     `time` now when not given; nothing before it rewritten
//   walk(list, events) -> { position, index, open, failed, last, next }:
//     each event consuming the list's next line, matching it; position
//     the last consumed line (null before any), index its place, open
//     a sign-off step done but not yet signed off (failing ends it),
//     failed the last event a failure (the next event its step again, a
//     rerun, or a 9.n, a plan reset; any other step refused; after a
//     failed 9.k a reset's 9.n not told from the plan's next item: kept
//     apart by the task leader, the dispatcher from step-log item 4),
//     last the last event, next the list's line to run next (null past
//     the end); 18, the clear, never logged
// check() holds every event to the shape; of the actors it checks only
// the sign-off's, the reviewer's: the others by convention.
import { readFileSync, existsSync, appendFileSync } from 'bare-fs'

export const DIRECTIVES = ['C', 'A', 'N/A']
export const SIDES = ['cloud', 'local']
export const EVENTS = ['done', 'skipped', 'signed-off', 'failed']
export const ACTORS = ['task-leader', 'implementer', 'reviewer', 'digester']
const FIELDS = ['time', 'event', 'step', 'by', 'note']

const ID = /^(?:\d+|9\.\d+)$/
const LINE = /^- (\d+|9\.\d+)\. \[(\S+) (\S+)\] ([^:]+): (.+) \(([^()]+)\)$/
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/

// The steps that end on the reviewer's sign-off: the plan review, the
// closing review, each plan item.
export const signs = id => id === '5' || id === '11' || /^9\.\d+$/.test(id)

export function parseList (text) {
  const head = text.split(/\n## /)[0]
  return head.split('\n').filter(l => l.startsWith('- ')).map(l => {
    const m = LINE.exec(l)
    if (!m) throw new Error(`not a step line: ${l}`)
    const [, id, directive, where, title, what, action] = m
    if (!DIRECTIVES.includes(directive)) throw new Error(`${id}: directive ${directive}, not ${DIRECTIVES.join(', ')}`)
    if (!SIDES.includes(where)) throw new Error(`${id}: side ${where}, not ${SIDES.join(', ')}`)
    return { id, directive, where, title: title.trim(), what: what.trim(), action: action.trim() }
  })
}

export const readList = file => parseList(readFileSync(file, 'utf8'))

export function check (e) {
  const bad = why => { throw new Error(`not a step log event (${why}): ${JSON.stringify(e)}`) }
  if (!e || typeof e !== 'object' || Array.isArray(e)) bad('not an object')
  const keys = Object.keys(e)
  for (const k of FIELDS) if (!keys.includes(k)) bad(`no ${k}`)
  for (const k of keys) if (!FIELDS.includes(k)) bad(`${k} not of the shape`)
  for (const k of FIELDS) if (typeof e[k] !== 'string') bad(`${k} not a string`)
  if (!ISO.test(e.time) || Number.isNaN(Date.parse(e.time))) bad('time not an ISO time')
  if (!EVENTS.includes(e.event)) bad(`event not ${EVENTS.join(', ')}`)
  if (!ID.test(e.step)) bad('step not <n> or 9.<n>')
  if (!ACTORS.includes(e.by)) bad(`by not ${ACTORS.join(', ')}`)
  if (e.event === 'signed-off' && e.by !== 'reviewer') bad('signed off by the reviewer only')
  if (e.event === 'failed' && !e.note.trim()) bad('a failure without its note')
  return e
}

export function readLog (file) {
  if (!existsSync(file)) return []
  const text = readFileSync(file, 'utf8')
  if (!text) return []
  if (!text.endsWith('\n')) throw new Error(`${file}: its last line unended`)
  return text.slice(0, -1).split('\n').map((l, k) => {
    try { return check(JSON.parse(l)) } catch (err) { throw new Error(`${file}:${k + 1}: ${err.message}`) }
  })
}

export function append (file, event) {
  const e = check({ time: new Date().toISOString(), ...event })
  if (existsSync(file)) {
    const text = readFileSync(file, 'utf8')
    if (text && !text.endsWith('\n')) throw new Error(`${file}: its last line unended`)
  }
  const line = JSON.stringify({ time: e.time, event: e.event, step: e.step, by: e.by, note: e.note })
  appendFileSync(file, line + '\n')
  return line
}

export function walk (list, events) {
  let index = -1
  let open = false
  let failed = null
  for (const [k, e] of events.entries()) {
    const at = `event ${k + 1} (${e.event} ${e.step})`
    if (open) {
      // A sign-off step done: done again (a review cycle's fix), signed
      // off, closing it, or failed, ending it.
      if (e.step !== list[index].id || !['done', 'signed-off', 'failed'].includes(e.event)) throw new Error(`${at}: ${list[index].id} awaits its sign-off`)
      if (e.event !== 'done') open = false
      failed = e.event === 'failed' ? e.step : null
      continue
    }
    // After a failure: its step again (a rerun) or a 9.n (a plan reset).
    if (failed !== null && e.step !== failed && !/^9\.\d+$/.test(e.step)) throw new Error(`${at}: after ${failed} failed, ${failed} again or a plan reset's 9.n`)
    if (e.step === '18') throw new Error(`${at}: 18, the clear, is not logged`)
    const line = list[index + 1]
    if (!line) throw new Error(`${at}: past the list's end`)
    if (line.id !== e.step) throw new Error(`${at}: the list's next step is ${line.id}`)
    if ((line.directive === 'N/A') !== (e.event === 'skipped')) throw new Error(`${at}: ${line.id} is ${line.directive}; an N/A step is skipped, only it`)
    if (e.event === 'signed-off' && !(line.id === '5' || line.id === '11')) throw new Error(`${at}: ${signs(line.id) ? `${line.id} signed off before it is done` : `${line.id} not a step signed off`}`)
    index++
    if (e.event === 'done' && signs(line.id)) open = true
    failed = e.event === 'failed' ? e.step : null
  }
  const last = events.at(-1) ?? null
  return {
    position: index >= 0 ? list[index] : null,
    index,
    open,
    failed: last?.event === 'failed',
    last,
    next: open ? list[index] : list[index + 1] ?? null
  }
}
