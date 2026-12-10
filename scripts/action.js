// Action: a protocol action run from a package's bundle outside an mrepo,
// its handler mapping's protocol/action form (haiccing/base-docs-package).
// HAICC_BUILD set in this process before the bundle is imported (a
// standalone run: a record runs only if its build flag holds); then the
// bundle's run('<protocol>/<action>', { args, flags, exec, dryRun }), its
// answer the one output structure, { target, ok, message, attachments }.
//   exec    log(level, event, line) and step(event, line, fn, level =
//           'verbose') only, another member refused, named; the event
//           <protocol>.<action>.<event>; each entry a line on standard
//           error, <level> <event>: <line>, a step's (<ms> ms) after it, its
//           line said once its result is there (a function of it), a step
//           that throws logged, then thrown on; in a task layer (steps.md in
//           the folder it is run from) also a JSON line appended to its
//           log.jsonl, { time, task_step, level, event, line }, a step's
//           also ms; outside one, standard error only
//   --step  the task step its entries carry; refused in a layer without it
//   --log   the level kept, for the file and standard error alike: info by
//           default; error and warn always
//   --json  the structure as is, one line; without it, rendered for a person:
//           its message, then each attachment named and its value (a test's
//           report a unit a line)
//   --dry-run  run()'s dryRun; --x=y a flag { x: 'y' }, --x { x: true }, the
//           rest the action's args
// Its exit code the answer's: 0 ok, 1 not, 2 refused. Its own refusals, the
// structure with refused true: its usage (an unknown --log level, a --step
// not a step's number among it), no such bundle, --step missing in a layer,
// bundle/run (a program, run from the command line, not through this). A
// throw (the bundle not imported, a target no protocol of it has): its
// message, exit 1.
//   bare <cpi>/scripts/action.js <bundle> <protocol>/<action> [args...] [--step=<n>] [--log=<level>] [--json] [--dry-run]
import process from 'bare-process'
import { existsSync, statSync, appendFileSync } from 'bare-fs'

const USAGE = 'bare <cpi>/scripts/action.js <bundle> <protocol>/<action> [args...] [--step=<n>] [--log=<level>] [--json] [--dry-run]'
// The levels, the most kept first: error and warn always.
const LEVELS = ['error', 'warn', 'info', 'verbose', 'debug']

// The command line: the bundle, the target, then its own flags (--step,
// --log, --json, --dry-run) taken off, the rest the action's.
const [file, target] = process.argv.slice(2)
const own = { step: null, level: 'info', json: false, dryRun: false }
const args = []
const flags = {}
for (const a of process.argv.slice(4)) {
  if (a === '--json') own.json = true
  else if (a === '--dry-run') own.dryRun = true
  else if (a.startsWith('--step=')) own.step = a.slice('--step='.length)
  else if (a.startsWith('--log=')) own.level = a.slice('--log='.length)
  else if (a.startsWith('--') && a.includes('=')) flags[a.slice(2, a.indexOf('='))] = a.slice(a.indexOf('=') + 1)
  else if (a.startsWith('--')) flags[a.slice(2)] = true
  else args.push(a)
}

// The answer printed (rendered, or as is with --json), its exit code.
const answer = (ok, message, attachments = []) => ({ target: target ?? null, ok, message, attachments })
const refusal = message => ({ target: target ?? null, ok: false, refused: true, message, attachments: [] })
function done (a) {
  console.log(own.json ? JSON.stringify(a) : rendered(a))
  process.exit(a.refused ? 2 : a.ok ? 0 : 1)
}

// For a person: its message; each attachment named, its value under it (a
// test's report a unit a line; a text its lines; a list an item a line;
// anything else its JSON).
function rendered (a) {
  const lines = [a.message]
  for (const at of a.attachments ?? []) {
    lines.push(`Attached: ${at.name}${at.type && at.type !== at.name ? ` (${at.type})` : ''}`)
    lines.push(...valueLines(at).map(l => `  ${l}`))
  }
  return lines.join('\n')
}
function valueLines ({ type, value }) {
  if (type === 'report' && Array.isArray(value?.units)) return value.units.map(unitLine)
  if (typeof value === 'string') return value.split('\n')
  if (Array.isArray(value)) return value.map(v => typeof v === 'string' ? v : JSON.stringify(v))
  return [JSON.stringify(value)]
}
const counted = c => c ? `${c.passed}/${c.total}` : 'none'
const unitLine = u => `${u.unit}: ${u.ok ? 'passed' : 'failed'}, tests ${counted(u.tests)}, asserts ${counted(u.asserts)}`

// The wrapper's own refusals, before anything is imported.
const layer = existsSync('steps.md')
if (!file || !target || file.startsWith('--') || !/^[^/]+\/.*$/.test(target)) done(refusal(`Refused: the usage, ${USAGE}.`))
if (!LEVELS.includes(own.level)) done(refusal(`Refused: --log=${own.level}, not a level: ${LEVELS.join(', ')}.`))
if (own.step !== null && !/^\d+$/.test(own.step)) done(refusal(`Refused: --step=${own.step}, not a step's number.`))
if (target === 'bundle/run') done(refusal('Refused: bundle/run is a program, run from the command line (bare <bundle> bundle/run), not through this.'))
if (!existsSync(file) || !statSync(file).isFile()) done(refusal(`Refused: no such bundle, ${file}.`))
if (layer && own.step === null) done(refusal('Refused: --step=<n> missing: in a task layer (steps.md here) its log.jsonl entries carry the task step.'))

// The exec: log and step only, each entry on standard error and, in a
// layer, appended to its log.jsonl; kept to the level given.
const protocol = target.slice(0, target.indexOf('/'))
const action = target.slice(target.indexOf('/') + 1)
const most = Math.max(LEVELS.indexOf(own.level), 1)
const kept = lvl => LEVELS.indexOf(lvl) <= most
function write (lvl, event, line, ms = null) {
  if (!kept(lvl)) return
  const ev = `${protocol}.${action}.${event}`
  // console: the exec's entries, a line each on standard error
  console.error(`${lvl} ${ev}: ${line}${ms === null ? '' : ` (${ms} ms)`}`)
  if (layer) appendFileSync('log.jsonl', JSON.stringify({ time: new Date().toISOString(), task_step: Number(own.step), level: lvl, event: ev, line, ...(ms === null ? {} : { ms }) }) + '\n')
}
const log = (lvl, event, line) => write(lvl, event, line)
const step = async (event, line, fn, lvl = 'verbose') => {
  const began = Date.now()
  let r
  try { r = await fn() } catch (err) {
    write(lvl, event, `${typeof line === 'function' ? event : line}: failed, ${err.message}`, Date.now() - began)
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

// A standalone run: HAICC_BUILD set before the bundle is imported.
process.env.HAICC_BUILD = '1'
const at = new URL('file:///')
at.pathname = file.startsWith('/') ? file : `${process.cwd()}/${file}`
let a
try {
  const { run } = await import(at.href)
  a = await run(target, { args, flags, exec, dryRun: own.dryRun })
} catch (err) {
  // catch: the bundle not imported, or run() throwing (a target no protocol of the bundle has): said, exit 1
  a = answer(false, err?.message ?? String(err))
}
done(a)
