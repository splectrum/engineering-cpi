// Commands run, their output read whole. bare-subprocess's spawnSync reads
// a pipe into a buffer of maxBuffer bytes and, past it, cuts and splices
// the output and still returns the child's status (0): a length check never
// sees it. So stdout is never read from a pipe here: written to a file, in
// a folder of its own (mkdtempSync, removed after), and read back whole.
//   read(cmd, args, { env, stderr }) -> { status, stdout, stderr }: stdout a
//     Buffer, whole; stderr 'pipe' (default: a Buffer, a pipe's, maxBuffer
//     its room), 'inherit' or 'ignore' (null); env the command's, else the
//     script's; never exits (a command that cannot start: status null)
//   run(cmd, args, { env, stderr }) -> stdout as a string, trimmed: read's;
//     a non-zero status printed with its stderr, the script stopped
//   git(...args) -> run('git', args)
//   fail(why): the script stopped, the reason on stderr, exit 1: the work
//     cannot be done
//   refuse(why): the script refused, its usage or where it is run from, the
//     reason on stderr, exit 2
//   because(why): why a script exits not ok, where it says it itself
//   atEnd(fn): fn(code, why) as the script ends, its exit code and what fail,
//     refuse or because gave; a throw nothing caught too, which Bare ends
//     with no exit event, code 134: said as Bare says it, an error's cause
//     and its own fields with it, its message the why, then ended as Bare ends it
//   temp() -> a temporary folder of the script's, removed as it ends
//   inLayer(): refuses unless run from a task layer's root
import process from 'bare-process'
import { spawnSync } from 'bare-subprocess'
import { mkdtempSync, openSync, closeSync, readFileSync, rmSync } from 'bare-fs'

export function read (cmd, args, { env, stderr = 'pipe' } = {}) {
  const dir = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/cpi-run-`)
  try {
    const file = `${dir}/stdout`
    const fd = openSync(file, 'w')
    let r
    try {
      r = spawnSync(cmd, args, { stdio: ['ignore', fd, stderr], ...(env ? { env } : {}) })
    } finally { closeSync(fd) }
    return { status: r.status, stdout: readFileSync(file), stderr: stderr === 'pipe' && r.stderr ? r.stderr : null }
  } finally { rmSync(dir, { recursive: true }) }
}

export function run (cmd, args, opts = {}) {
  const r = read(cmd, args, opts)
  if (r.status !== 0) fail(`${cmd} ${args.join(' ')}: ${String(r.stderr ?? '').trim()}`)
  return String(r.stdout).trim()
}

export const git = (...args) => run('git', args)

let why = null
export function because (said) { why = said }
function stop (said, code) { because(said); console.error(said); process.exit(code) }
export const fail = said => stop(said, 1)
export const refuse = said => stop(said, 2)

const ends = []
const ABORTED = 134
export function atEnd (fn) {
  ends.push(fn)
  if (ends.length > 1) return
  const end = code => { for (const f of ends) f(code, why) }
  const thrown = how => err => {
    console.error(`${how} %o`, err)
    because(err?.message ?? String(err))
    end(ABORTED)
    process.abort()
  }
  process.on('exit', end)
  process.on('uncaughtException', thrown('Uncaught'))
  process.on('unhandledRejection', thrown('Uncaught (in promise)'))
}

const folders = []
export function temp () {
  // catch: a folder that cannot be removed: left, the script ending as it was
  if (!folders.length) atEnd(() => { for (const d of folders) try { rmSync(d, { recursive: true, force: true }) } catch {} })
  const dir = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/cpi-temp-`)
  folders.push(dir)
  return dir
}

export function inLayer () {
  const branch = String(read('git', ['symbolic-ref', '--short', 'HEAD']).stdout).trim()
  const steps = spawnSync('test', ['-f', 'steps.md']).status === 0
  if (!branch.startsWith('task/') || !steps) refuse('not a task layer\'s root')
}
