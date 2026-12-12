// lib/run.js's read and run: a command's stdout read whole, through a file,
// never a pipe (bare-subprocess cuts a pipe's output past maxBuffer, 1 MiB,
// its tail spliced, status 0). An output of 3 MiB, a known pattern, read
// byte for byte (head -c over it); a command's env given; stderr piped,
// inherited or ignored; a failing command's status and stderr returned by
// read, which goes on; run's output trimmed; run exiting on a failure, its
// command and stderr said (in a child Bare); read's folder removed after,
// each time. Exit 0 passed, 1 not, each failure a line.
//   bare test/run.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, mkdtempSync, rmSync, readdirSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { read, run } from '../lib/run.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/run-test-`)
const was = process.env.TMPDIR
// read's folders made here, to see each removed.
process.env.TMPDIR = root
const env = { ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])) }

try {
  // 3 MiB, a pattern no splice keeps the same (each byte its offset's, mod 251).
  const SIZE = 3 * 1024 * 1024
  const pattern = Buffer.alloc(SIZE + 4096)
  for (let i = 0; i < pattern.length; i++) pattern[i] = i % 251
  writeFileSync(`${root}/pattern`, pattern)
  const big = read('head', ['-c', String(SIZE), `${root}/pattern`])
  eq('3 MiB: status', big.status, 0)
  eq('3 MiB: length', big.stdout.length, SIZE)
  eq('3 MiB: byte for byte', Buffer.isBuffer(big.stdout) && big.stdout.equals(pattern.subarray(0, SIZE)), true)
  eq('3 MiB: run whole', run('sh', ['-c', `head -c ${SIZE} "${root}/pattern" | wc -c`]), String(SIZE))

  // env given; stderr piped (the default), inherited, ignored.
  eq('env', String(read('sh', ['-c', 'printf %s "$RUN_TEST"'], { env: { ...env, RUN_TEST: 'given' } }).stdout), 'given')
  const both = 'printf out; printf err >&2'
  const piped = read('sh', ['-c', both])
  eq('stderr piped', [String(piped.stdout), String(piped.stderr)], ['out', 'err'])
  eq('stderr ignored', read('sh', ['-c', both], { stderr: 'ignore' }).stderr, null)
  eq('stderr inherited', read('sh', ['-c', 'printf out'], { stderr: 'inherit' }).stderr, null)
  eq('empty stdout', read('true', []).stdout.length, 0)

  // A failing command: read returns its status, its stdout and stderr.
  const failed = read('sh', ['-c', 'printf partial; printf broken >&2; exit 3'])
  eq('a failure: status', failed.status, 3)
  eq('a failure: stdout, stderr', [String(failed.stdout), String(failed.stderr)], ['partial', 'broken'])
  eq('run trimmed', run('sh', ['-c', 'printf "  a line\\n\\n"']), 'a line')

  // run exiting on a failure (a child Bare): its command and stderr said.
  const child = spawnSync(process.execPath, ['-e', `import('${new URL('../lib/run.js', import.meta.url).href}').then(m => { m.run('sh', ['-c', 'printf broken >&2; exit 4']); console.log('went on') })`], { stdio: ['ignore', 'pipe', 'pipe'] })
  eq('run: exit', child.status, 1)
  eq('run: stopped', String(child.stdout), '')
  eq('run: said', String(child.stderr).trim(), 'sh -c printf broken >&2; exit 4: broken')

  // Each read's folder removed.
  eq('folders removed', readdirSync(root).filter(f => f.startsWith('cpi-run-')), [])
} catch (err) {
  fail(err.message)
} finally {
  if (was === undefined) delete process.env.TMPDIR
  else process.env.TMPDIR = was
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `run: ${failures.length} failed` : 'run: ok')
if (failures.length) Bare.exit(1)
