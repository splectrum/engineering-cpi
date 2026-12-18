// close: cpi/task/close <label>, a task's layer deleted (README.md beside
// it): the branch task/<label> deleted on origin; not there, nothing done,
// said. Nothing of the sequence checked, nor what the branch carries: the
// task leader's (the task's last line, close, after digest's commit line;
// cpi/plan/close on main after it). Local's (a cloud session's git proxy
// refuses the deletion). CPI's checkout found from the folder given
// (lib/cpi.js). --dry-run: the branch looked for on origin, nothing
// deleted.
import { LABEL, cpiOf, run } from 'base-engineering-cpi'

const USAGE = 'cpi/task/close <label> [--at=<CPI checkout>]'

export async function close (exec, { args = [], flags = {} } = {}) {
  const label = args[0]
  if (!label || !LABEL.test(label)) throw new Error(`${USAGE}: ${label ? `${label}, not a label ([a-z0-9][a-z0-9-]*)` : 'no label given'}`)
  const cpi = cpiOf(typeof flags.at === 'string' ? flags.at : '.')
  const branch = `task/${label}`
  const head = await exec.step('remote', h => h ? `${branch} on origin, ${h.slice(0, 7)}.` : `${branch} not on origin.`, () => run('git', ['-C', cpi, 'ls-remote', '--heads', 'origin', branch]).split(/\s/)[0])
  if (!head) {
    const said = `${branch} not there: nothing deleted.`
    exec.log('warn', 'none', said)
    return { message: said, attachments: [{ name: 'layer', type: 'layer', value: { branch, deleted: false, why: 'not there' } }] }
  }
  if (flags['dry-run'] === true) {
    const said = `Dry run: ${branch} would be deleted, its head ${head.slice(0, 7)}; nothing deleted.`
    exec.log('info', 'dryRun', said)
    return { message: said, attachments: [{ name: 'layer', type: 'layer', value: { branch, deleted: false, head } }] }
  }
  await exec.step('delete', `${branch} deleted on origin.`, () => run('git', ['-C', cpi, 'push', '-q', 'origin', '--delete', branch]))
  const said = `Closed: ${branch} deleted, its head ${head.slice(0, 7)}.`
  exec.log('info', 'closed', said)
  return { message: said, attachments: [{ name: 'layer', type: 'layer', value: { branch, deleted: true, head } }] }
}
