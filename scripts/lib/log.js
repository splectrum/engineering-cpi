// A run's entries in the tool log (docs/execution/layers.md, "The logs"),
// through base-package-builder-logging (lib/sources.js, logging): no such
// module, or one that does not load, no entries; a file not opened, that
// one not written; the run going on. The sh scripts' own: log.sh.
//   logRun(action, { okSaid }) -> { args, started, finding, findings, need },
//     a script's run, its action its protocol and its name (cpi/task/test), called first:
//     args       the command line without --step=<label>, the step its entries
//                name, taken off for a script that logs into a layer, one not
//                of its form refused, exit 2; a cpi/plan script's as given
//     started()  its started entry, called once its usage and its place are
//                checked, before its work
//     finding(line)  what it noticed and went on from, warn
//     findings   each finding's line, in order, its answer's findings: none, []
//     need(at)   the module at at, imported, which its usage is checked
//                with; not there, or not loading, the run cannot go on: its
//                started, then stopped, exit 1, why said
//     its answered entry by itself at the script's end, its outcome from its
//     exit (0 ok, 2 refused, any other not ok), its arguments, why where not
//     ok (run.js's atEnd) and its ms; okSaid false, none when ok
//     (commit.js, the layer clean after its commit)
//   logFor(action, step) -> entry(level, event, line, { ms, outcome }), the
//     entries of an action, its pair chosen by its protocol: backlog/ of the
//     CPI checkout this is in for cpi/plan, wherever it is run from; else the
//     layer it is run from (steps.jsonl in that folder, which main's templates
//     have not), and where none,
//     backlog/. In a layer each names the step given, or the step under way
//     as it is written; none for cpi/task/next, run between steps
//   isStep(step)  a step's form, <label>[ <pointer>], the module's STEP
//     (base-engineering-cpi); true where the module is not there
import process from 'bare-process'
import { existsSync } from 'bare-fs'
import { cpi, engineering, logging } from './sources.js'
import { atEnd, fail, refuse } from './run.js'

// catch: no such module, or one that does not load: null, the run going on
const load = at => import(`${at}/index.js`).catch(() => null)
const engine = await load(engineering)
const streams = await load(logging)

const isPlan = action => Boolean(action?.startsWith('cpi/plan/'))
const STEPLESS = ['cpi/task/next']

export const isStep = step => engine?.STEP.test(step) ?? true

// The step under way from the module's walk, its label with its pointer;
// null with no position yet.
function underway () {
  // catch: a walk that cannot run (a list or log not of its format, no
  // module or an older one): null, the run not refused
  try {
    const w = engine.walk(engine.readList('steps.md'), engine.readLog('steps.jsonl'))
    return w.underway ? engine.named(w.underway) : null
  } catch { return null }
}

export function logFor (action, step = null) {
  const layer = !isPlan(action) && existsSync('steps.jsonl')
  const stepOf = () => {
    if (!layer) return null
    if (step !== null) return engine && isStep(step) ? step : null
    return STEPLESS.includes(action) ? null : underway()
  }
  for (const s of ['headline', 'detail']) streams?.attach(s, streams.toFile(`${layer ? '' : `${cpi}/backlog/`}${s}.jsonl`))
  return (level, event, line, { ms = null, outcome = null } = {}) => streams?.log(
    { action, event, level, step: stepOf(), ...(outcome === null ? {} : { outcome }) },
    { line, ...(ms === null ? {} : { ms }) })
}

export function logRun (action, { okSaid = true } = {}) {
  const began = Date.now()
  const given = process.argv.slice(2)
  const steps = isPlan(action) ? [] : given.filter(a => a === '--step' || a.startsWith('--step='))
  const args = given.filter(a => !steps.includes(a))
  const step = steps.length ? steps.at(-1).slice('--step='.length) : null
  const said = [action, ...args].join(' ')
  const entry = logFor(action, step)
  atEnd((code, why) => {
    if (code === 0 && !okSaid) return
    const outcome = code === 0 ? 'ok' : code === 2 ? 'refused' : 'not ok'
    entry('info', 'answered', `${said}: ${outcome}, exit ${code}${code !== 0 && why ? `; ${why}` : ''}`, { ms: Date.now() - began, outcome })
  })
  if (step !== null && !isStep(step)) refuse(`${steps.at(-1)}: not a step, --step=<label>[ <pointer>]`)
  const started = () => entry('info', 'started', said)
  const need = at => import(`${at}/index.js`).catch(err => { started(); fail(`${at}: ${String(err?.message ?? err).split('\n')[0]}`) })
  const findings = []
  const finding = line => { findings.push(line); entry('warn', 'finding', line) }
  return { args, started, finding, findings, need }
}
