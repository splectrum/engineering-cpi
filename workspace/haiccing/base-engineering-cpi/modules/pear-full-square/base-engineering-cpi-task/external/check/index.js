// check: cpi/task/check, the format only (README.md beside it): the list's
// lines, the log's entries, each entry's shape checked itself; the list's
// validity the task leader's, judged by no tool.
import { readFileSync, existsSync } from 'bare-fs'
import { join } from 'bare-path'
import { parseLine, listLines, parseEntries, checkEvent, routeOf, LIST, LOG } from 'base-engineering-cpi'

// Each line's problems, every one: its format, the route it carries.
function problemsOf (text) {
  const out = []
  // a line not well formed its problem, the others still read
  const lines = listLines(text).map((l, k) => {
    try { return parseLine(l, k + 1) } catch (err) { out.push(err.message); return null }
  })
  for (const line of lines) {
    if (!line) continue
    try { routeOf(line) } catch (err) { out.push(`line ${line.position}: ${err.message}`) }
  }
  return out
}

// The log's entries, each its shape checked here, its job (the reads
// cpi/task's handlers share not checking again): one not, thrown, named by
// its line.
function shapeOf (log, name) {
  return parseEntries(log, name).map((e, k) => {
    try { return checkEvent(e) } catch (err) { throw new Error(`${name}:${k + 1}: ${err.message}`, { cause: err }) }
  })
}

export async function check (exec, { flags = {} } = {}) {
  const at = typeof flags.at === 'string' ? flags.at : '.'
  if (!existsSync(join(at, LIST))) throw new Error(`${at}: not a task's layer, no ${LIST}`)
  const text = readFileSync(join(at, LIST), 'utf8')
  const problems = await exec.step('format', p => `The format: ${p.length ? `${p.length} problems` : 'every line well formed'}.`, () => problemsOf(text))
  if (problems.length) throw new Error([`Not well formed: ${LIST}, ${problems.length} ${problems.length === 1 ? 'problem' : 'problems'}.`, ...problems].join('\n'))
  const log = existsSync(join(at, LOG)) ? readFileSync(join(at, LOG), 'utf8') : ''
  const events = await exec.step('log', e => `The log's entries, ${e.length}, each of its shape.`, () => shapeOf(log, join(at, LOG)))
  const said = `Well formed: ${LIST}, ${listLines(text).length} lines; ${LOG}, ${events.length} ${events.length === 1 ? 'entry' : 'entries'}.`
  exec.log('info', 'checked', said)
  return said
}
