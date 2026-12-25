// Action: a protocol action run from a package's bundle outside an mrepo,
// its handler mapping's protocol/action form (haiccing/base-package-builder).
// HAICC_BUILD set in this process before the bundle is imported (a
// standalone run: a record runs only if its build flag holds); then the
// bundle's run('<protocol>/<action>', { args, flags, exec, dryRun }), its
// answer the one output structure, { target, ok, message, attachments }.
//   exec    log(level, event, line) and step(event, line, fn, level =
//           'verbose') only, another member refused, named; the event
//           <protocol>.<action>.<event>, the target dotted, each name in
//           camelCase (cpi.task.pushRequest.answered); each entry a line on
//           standard error, <level> <event>: <line>, a step's (<ms> ms)
//           after it, its line said once its result is there (a function
//           of it), a step that throws logged (its line's last period off, then ": failed,
//           <why>"), then thrown on; in a task layer (steps.md in the folder
//           it is run from) also a JSON line appended to its log.jsonl,
//           { time, task_step, level, event, line }, task_step the step as
//           given, a string, the step log's step ('baseline', 'evaluate
//           push'); without one, the step under way (below); a step's also
//           ms; outside one, standard error only
//   the streams  in a layer, each entry, whatever its level, also through
//           base-package-builder-logging's log (lib/sources.js, logging) to
//           headline.jsonl, { action, event, level, step }: action the target
//           as given (cpi/task/next), null for none, event the entry's own
//           name (answered), step as log.jsonl's task_step, of an entry before
//           the first kept there the step under way as it is logged, and on the
//           boundary's entry outcome (ok, not ok, refused); and to
//           detail.jsonl, { line }, a step's and the boundary's ms; each with
//           the guid and time the module adds; no such module, or one that
//           does not load: neither; a file not opened: that one not written;
//           the run going on (docs/execution/layers.md, "The logs")
//   the boundary  one info entry a run, its own refusals among them,
//           <protocol>.<action>.answered (what of it reads): the target,
//           its arguments, the outcome and the exit code, its ms the run's
//           own time, from the script's start to its answer; written
//           whatever the level kept; a refusal's entry its level info and
//           its step none when those were what it refused
//   --step=<label>  the task step its entries carry, the line's label with
//           its pointer where it has one, as the step log names it (plan,
//           baseline, 'evaluate push'), its form the module's STEP
//           (base-engineering-cpi, from sources/code/: lib/sources.js);
//           never required. In a layer without it, every run, a refusal of
//           this script's among them, takes the step under way, the
//           position's label, from the module's walk over steps.md and
//           steps.jsonl (docs/execution/list.md, "The position", "The step
//           under way"); task_step null only for cpi/task/next (the next
//           line, run between steps: no step its own), a walk that cannot
//           run (a list or log not of its format, an older module
//           throwing) and no position yet (nothing placed); outside a
//           layer nothing new needed from the module (STEP alone), main's
//           action.js running on sources/code/'s until the next sources
//           update
//   --log=<level>  the level kept, for log.jsonl and standard error alike:
//           info by default; error and warn always, and the boundary's
//           answered entry
//   --json  the structure as is, one line; without it, rendered for a person
//           as mrepo-base-request's printed.js has it: its message, then each
//           attachment, Attached: <name> (<type>), its value below (a text as
//           it is, a test's report a unit a line, anything else its JSON)
//   --dry-run  run()'s dryRun; --x=y a flag { x: 'y' }, --x { x: true }, the
//           rest the action's args
// Its exit code the answer's: 0 ok, 1 not, 2 refused (the bundle's
// dispatcher's refusals among them). Its own refusals, the structure with
// refused true, before the bundle is called: its usage (--step or --log without =<value>,
// an unknown --log level, a --step not a step, <label>[ <pointer>], among it), no such
// bundle, not a bundle, bundle/run (a program,
// run from the command line, not through this). A failure's rendering its
// message, nothing more. A throw (run() throwing: a bundle built before the
// handler mapping, its dispatcher throwing for a target it has not):
// its message, exit 1.
//   bare <cpi>/scripts/action.js <bundle> <protocol>/<action> [args...] [--step=<label>] [--log=<level>] [--json] [--dry-run]
import process from 'bare-process'
import { existsSync, statSync, readFileSync, appendFileSync } from 'bare-fs'
import Bundle from 'bare-bundle'
import { engineering, logging } from './lib/sources.js'

// The run's own time: from here, the script's start, to its answer.
const started = Date.now()
const USAGE = 'bare <cpi>/scripts/action.js <bundle> <protocol>/<action> [args...] [--step=<label>] [--log=<level>] [--json] [--dry-run]'
// A task step: a line's label with its pointer where it has one, as the
// step log names it: base-engineering-cpi's module's STEP, from its clone
// in sources/code/ (lib/sources.js, engineering), as commit.js reads it.
const engine = await import(`${engineering}/index.js`)
const { STEP } = engine
// The levels, the most kept first: error and warn always.
const LEVELS = ['error', 'warn', 'info', 'verbose', 'debug']

// The command line: the bundle, the target, then its own flags (--step,
// --log, --json, --dry-run) taken off, the rest the action's.
const [file, target] = process.argv.slice(2)
const own = { step: null, level: 'info', json: false, dryRun: false, bare: [] }
const given = []
const args = []
const flags = {}
for (const a of process.argv.slice(4)) {
  if (a === '--json') own.json = true
  else if (a === '--step' || a === '--log') own.bare.push(a)
  else if (a.startsWith('--step=')) own.step = a.slice('--step='.length)
  else if (a.startsWith('--log=')) own.level = a.slice('--log='.length)
  else {
    given.push(a)
    if (a === '--dry-run') own.dryRun = true
    else if (a.startsWith('--') && a.includes('=')) flags[a.slice(2, a.indexOf('='))] = a.slice(a.indexOf('=') + 1)
    else if (a.startsWith('--')) flags[a.slice(2)] = true
    else args.push(a)
  }
}

// The answer printed (rendered, or as is with --json), its exit code.
const answer = (ok, message, attachments = []) => ({ target: target ?? null, ok, message, attachments })
const refusal = message => ({ target: target ?? null, ok: false, refused: true, message, attachments: [] })
const codeOf = a => a.refused ? 2 : a.ok ? 0 : 1
function done (a) {
  // the boundary: one info entry a run, what was asked and how it was answered
  const outcome = a.refused ? 'refused' : a.ok ? 'ok' : 'not ok'
  // the boundary's entry kept whatever the level, its ms the run's own time
  write('info', 'answered', `${[target ?? '', ...given].join(' ').trim()}: ${outcome}, exit ${codeOf(a)}; ${String(a.message ?? '').split('\n')[0]}`, Date.now() - started, outcome)
  console.log(own.json ? JSON.stringify(a) : rendered(a).join('\n'))
  process.exit(codeOf(a))
}

// For a person, as printed.js: its message; each attachment a line,
// Attached: <name> (<type>), its value below it, not indented: a text as it
// is (its last newline off), a test's report a unit a line, anything else
// its JSON.
function rendered (a) {
  const out = [a.message]
  for (const at of a.attachments ?? []) {
    out.push(`Attached: ${at.name} (${at.type})`)
    if (!Object.keys(at).includes('value')) continue
    if (at.type === 'report' && Array.isArray(at.value?.units)) out.push(...at.value.units.map(unitLine))
    else out.push(typeof at.value === 'string' ? at.value.replace(/\n$/, '') : JSON.stringify(at.value))
  }
  return out
}
const counted = c => c ? `${c.passed}/${c.total}` : 'none'
const unitLine = u => `${u.unit}: ${u.ok ? 'passed' : 'failed'}, tests ${counted(u.tests)}, asserts ${counted(u.asserts)}`

const layer = existsSync('steps.md')

// The streams, in a layer: each to its own file.
// catch: no such module, or one that does not load: no streams, the run going on
const streams = layer ? await import(`${logging}/index.js`).catch(() => null) : null
for (const s of ['headline', 'detail']) streams?.attach(s, streams.toFile(`${s}.jsonl`))

// The exec: log and step only, each entry on standard error and, in a
// layer, appended to its log.jsonl; kept to the level given, the
// boundary's answered entry, the one with an outcome, always; the streams
// given every entry.
// A target's protocol and action, as far as it reads, its events' prefix:
// dotted, each name in camelCase (cpi/task/push-request,
// cpi.task.pushRequest); a level or a step not given right: info, none, for
// the refusal's own entry.
const named = target?.includes('/') ? target.split('/').map(n => n.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())).join('.') : null
const most = Math.max(LEVELS.includes(own.level) ? LEVELS.indexOf(own.level) : LEVELS.indexOf('info'), 1)
const kept = lvl => LEVELS.indexOf(lvl) <= most
function write (lvl, event, line, ms = null, outcome = null) {
  const keep = outcome !== null || kept(lvl)
  const timed = ms === null ? {} : { ms }
  streams?.log({ action: target ?? null, event, level: lvl, step: taskStep(keep), ...(outcome === null ? {} : { outcome }) }, { line, ...timed })
  if (!keep) return
  const ev = [named, event].filter(Boolean).join('.')
  // console: the exec's entries, a line each on standard error
  console.error(`${lvl} ${ev}: ${line}${ms === null ? '' : ` (${ms} ms)`}`)
  if (layer) appendFileSync('log.jsonl', JSON.stringify({ time: new Date().toISOString(), task_step: taskStep(keep), level: lvl, event: ev, line, ...timed }) + '\n')
}
// The task step its entries carry: the one given (a step not of its form,
// what it refused, none); without one the step under way, null for
// cpi/task/next: read once, at the first entry kept, an entry before it, on
// the streams alone, reading its own (an action may append to the step log
// between the two).
const STEPLESS = ['cpi/task/next']
let underway
function taskStep (keep) {
  if (own.step !== null) return STEP.test(own.step) ? own.step : null
  if (STEPLESS.includes(target)) return null
  if (underway !== undefined) return underway
  const now = underwayOf()
  if (keep) underway = now
  return now
}
// The step under way from the module's walk, its label with its pointer;
// null with no position yet.
function underwayOf () {
  // catch: a walk that cannot run (a list or log not of its format, an
  // older module throwing or without it): null, the run not refused
  try {
    const w = engine.walk(engine.readList('steps.md'), engine.readLog('steps.jsonl'))
    return w.underway ? engine.named(w.underway) : null
  } catch { return null }
}
const log = (lvl, event, line) => write(lvl, event, line)
const step = async (event, line, fn, lvl = 'verbose') => {
  const began = Date.now()
  let r
  try { r = await fn() } catch (err) {
    write(lvl, event, `${(typeof line === 'function' ? event : line).replace(/\.$/, '')}: failed, ${err.message}`, Date.now() - began)
    throw err
  }
  write(lvl, event, typeof line === 'function' ? line(r) : line, Date.now() - began)
  return r
}
const exec = new Proxy({ log, step }, {
  get (given, k) {
    if (typeof k !== 'string' || k === 'then' || k in given) return given[k]
    throw new Error(`exec.${k}: not given here, a standalone run's exec has log and step only`)
  }
})

// The wrapper's own refusals, before the bundle is called.
if (!file || !target || file.startsWith('--') || !/^[^/]+\/.*$/.test(target)) done(refusal(`Refused: the usage, ${USAGE}.`))
if (own.bare.length) done(refusal(`Refused: ${own.bare.join(', ')} without its value: --step=<label>, --log=<level>; the usage, ${USAGE}.`))
if (!LEVELS.includes(own.level)) done(refusal(`Refused: --log=${own.level}, not a level: ${LEVELS.join(', ')}.`))
if (own.step !== null && !STEP.test(own.step)) done(refusal(`Refused: --step=${own.step}, not a step, <label>[ <pointer>].`))
if (target === 'bundle/run') done(refusal('Refused: bundle/run is a program, run from the command line (bare <bundle> bundle/run), not through this.'))
if (!existsSync(file) || !statSync(file).isFile()) done(refusal(`Refused: no such bundle, ${file}.`))
// catch: a file that does not read as a bundle: refused, said
try { Bundle.from(readFileSync(file)) } catch { done(refusal(`Refused: not a bundle: ${file}.`)) }

// A standalone run: HAICC_BUILD set before the bundle is imported.
process.env.HAICC_BUILD = '1'
const at = new URL('file:///')
at.pathname = file.startsWith('/') ? file : `${process.cwd()}/${file}`
const { run } = await import(at.href)
if (typeof run !== 'function') done(refusal(`Refused: not a bundle: ${file}, its main has no run().`))
let a
try {
  a = await run(target, { args, flags, exec, dryRun: own.dryRun })
} catch (err) {
  // catch: run() throwing (a bundle built before the handler mapping): said, not ok, exit 1
  a = answer(false, err?.message ?? String(err))
}
done(a)
