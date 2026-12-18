// The package's own test of its principal modules, base-engineering-cpi,
// base-engineering-cpi-task and base-engineering-cpi-plan (README.md beside
// it): each index.js loading from the package's modules/; each action of
// cpi/task and cpi/plan an entry of handlers/mapping.json, build true and
// runtime false; each entry's handler a function its module exports; every
// action's dry run, through the package's dispatcher (main.js, --dry-run
// passed to the handler with the flags), reaching its handler and running
// nothing. Imported inside the test's body by a literal path, so a module
// that does not load fails the test, said.
import test from '../../../modules/node_modules/brittle/index.js'
import { readFileSync, readdirSync, mkdtempSync, rmSync } from '../../../modules/node_modules/bare-fs/index.js'
import os from '../../../modules/node_modules/bare-os/index.js'

const mapping = () => JSON.parse(readFileSync(new URL('../../../handlers/mapping.json', import.meta.url), 'utf8'))

const load = () => Promise.all([
  import('../../../modules/pear-full-square/base-engineering-cpi/index.js'),
  import('../../../modules/pear-full-square/base-engineering-cpi-task/index.js'),
  import('../../../modules/pear-full-square/base-engineering-cpi-plan/index.js')
])

test('its principal modules load from modules/: base-engineering-cpi, base-engineering-cpi-task and base-engineering-cpi-plan', async (t) => {
  const [cpi, task, plan] = await load()
  t.is(typeof cpi.append, 'function', 'base-engineering-cpi, its shared code')
  t.absent('ENTRIES' in cpi, 'base-engineering-cpi, no actions of its own')
  t.ok(task.ENTRIES.every(k => k.startsWith('cpi/task/')), 'base-engineering-cpi-task, the actions of cpi/task')
  t.ok(plan.ENTRIES.every(k => k.startsWith('cpi/plan/')), 'base-engineering-cpi-plan, the actions of cpi/plan')
})

test('the actions: each cpi/task and cpi/plan action an entry of the mapping, build true and runtime false', async (t) => {
  const [, task, plan] = await load()
  const m = mapping()
  t.alike(Object.keys(m).sort(), [...task.ENTRIES, ...plan.ENTRIES].sort(), 'an entry per action, keyed <protocol>/<action>, no other')
  t.is(Object.keys(m).length, 24)
  for (const [key, e] of Object.entries(m)) {
    t.is(`${e.protocol}/${e.action}`, key, `${key}: its protocol and action its key`)
    t.alike([e.build, e.runtime], [true, false], `${key}: build true, runtime false`)
  }
})

test('their handlers: each entry\'s handler a function its module exports', async (t) => {
  const [, task, plan] = await load()
  const modules = { 'pear-full-square/base-engineering-cpi-task': task, 'pear-full-square/base-engineering-cpi-plan': plan }
  for (const [key, e] of Object.entries(mapping())) {
    const at = e.handler.lastIndexOf('/')
    const module = modules[e.handler.slice(0, at)]
    const own = key.startsWith('cpi/task/') ? task : plan
    t.ok(module === own, `${key}: its handler in ${own === task ? 'base-engineering-cpi-task' : 'base-engineering-cpi-plan'}`)
    t.is(typeof module?.[e.handler.slice(at + 1)], 'function', `${key}: its handler, ${e.handler}, exported`)
  }
})

test('dry runs: every action\'s dry run reaches its handler and runs nothing', async (t) => {
  const { run } = await import('../../../main.js')
  // a folder of its own, empty, the current one: no layer, no CPI
  // checkout; nothing written into it by any dry run
  const dir = mkdtempSync(`${os.tmpdir()}/cpi-principal-`)
  const here = os.cwd()
  const exec = { log: () => {}, step: (event, line, fn) => fn() }
  os.chdir(dir)
  try {
    for (const key of Object.keys(mapping())) {
      const a = await run(key, { dryRun: true, exec })
      // the dispatcher's own refusal its refused; a handler's answer, its
      // message or its error's, never refused
      t.ok(a.target === key && a.refused !== true && !a.message.startsWith('Refused:'), `${key}: its dry run reached its handler (${a.message.split('\n')[0]})`)
    }
    t.alike(readdirSync(dir), [], 'nothing written, nothing run')
  } finally {
    os.chdir(here)
    rmSync(dir, { recursive: true, force: true })
  }
})
