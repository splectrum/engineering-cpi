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
//   inLayer(): stops unless run from a task layer's root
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

export function fail (why) { console.error(why); process.exit(1) }

export function inLayer () {
  const branch = String(read('git', ['symbolic-ref', '--short', 'HEAD']).stdout).trim()
  const steps = spawnSync('test', ['-f', 'steps.md']).status === 0
  if (!branch.startsWith('task/') || !steps) { console.error('not a task layer\'s root'); process.exit(2) }
}
