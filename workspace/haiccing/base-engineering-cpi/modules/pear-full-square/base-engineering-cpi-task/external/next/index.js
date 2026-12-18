// next: cpi/task/next, a layer's next line, reading only (README.md beside
// it): its list and log walked, the next line not yet logged said, from the
// entries placed; an entry the walk cannot place, out of order, never
// stopping it (the log append only, the entry there for good): reported
// beside it, attached and warned, the out-of-order log the digest's.
import { existsSync } from 'bare-fs'
import { join } from 'bare-path'
import { readLayerOver, LIST, nextIn, unplacedOf } from 'base-engineering-cpi'

const listed = u => u.map(e => `entry ${e.entry} (${e.event} ${e.step})`).join(', ')

export async function next (exec, { flags = {} } = {}) {
  const at = typeof flags.at === 'string' ? flags.at : '.'
  if (!existsSync(join(at, LIST))) throw new Error(`${at}: not a task's layer, no ${LIST}`)
  const read = await exec.step('read', r => `The list read, ${r.list.length} lines; the log, ${r.events.length} entries.`, () => readLayerOver(at))
  const n = nextIn(read, 'cpi/task/route')
  const unplaced = unplacedOf(read.w)
  if (unplaced.length) exec.log('warn', 'unplaced', `Out of order, not placed: ${listed(unplaced)}; the digest's.`)
  exec.log('info', 'said', n.said)
  return { message: n.said, attachments: [{ name: 'next', type: 'line', value: n.value }, ...(unplaced.length ? [{ name: 'unplaced', type: 'entries', value: unplaced }] : [])] }
}
