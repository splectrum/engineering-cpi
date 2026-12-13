// lib/modules.js's differing(a, b) and same(a, b) on their own, on two
// scratch folders, a module and its copy: the same, none differing (a
// file, a nested one, an executable, a symlink); what is not the
// repository's left out (node_modules and .git anywhere, a top-level
// record/ or log), a nested record/ or log not; then each difference told,
// its path differing: a file's bytes, one more file (either side), an exec
// bit, a symlink's text, a file where a symlink was; several at once,
// sorted. Exit 0 passed, 1 not, each failure a line.
//   bare test/modules.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, mkdtempSync, rmSync, mkdirSync, chmodSync, symlinkSync } from 'bare-fs'
import { same, differing } from '../lib/modules.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

const write = (dir, files) => { for (const [p, t] of Object.entries(files)) { mkdirSync(`${dir}/${p}`.slice(0, `${dir}/${p}`.lastIndexOf('/')), { recursive: true }); writeFileSync(`${dir}/${p}`, t) } }
const FILES = { 'index.js': 'export default 1\n', 'lib/a.js': 'export const a = 1\n', 'bin/run.sh': '#!/bin/sh\n' }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/modules-test-`)
try {
  // A module and its copy, built alike.
  const made = d => {
    write(d, FILES)
    chmodSync(`${d}/bin/run.sh`, 0o755)
    symlinkSync('lib/a.js', `${d}/a.js`)
    return d
  }
  const a = made(`${root}/a`)
  const b = made(`${root}/b`)
  eq('the same', [same(a, b), differing(a, b)], [true, []])

  // Not the repository's, left out: only in one of them, still the same.
  write(a, { 'node_modules/x/index.js': 'x\n', '.git/HEAD': 'ref\n', 'lib/node_modules/y/index.js': 'y\n', 'lib/.git': 'gitdir: x\n', 'record/r.json': '{}\n', log: 'a run\n' })
  eq('node_modules and .git anywhere, a top-level record/ and log left out', [same(a, b), differing(a, b)], [true, []])
  // A record/ or a log below the top is the module's.
  write(a, { 'lib/log': 'kept\n', 'lib/record/r.json': '{}\n' })
  eq('a nested log and record/ told', [same(a, b), differing(a, b)], [false, ['lib/log', 'lib/record/r.json']])
  rmSync(`${a}/lib/log`)
  rmSync(`${a}/lib/record`, { recursive: true })

  // Each difference told, then put back.
  write(b, { 'lib/a.js': 'export const a = 2\n' })
  eq('a file\'s bytes', [same(a, b), differing(a, b)], [false, ['lib/a.js']])
  write(b, { 'lib/a.js': FILES['lib/a.js'] })
  write(b, { 'lib/b.js': 'export const b = 1\n' })
  eq('one more file', [same(a, b), differing(a, b)], [false, ['lib/b.js']])
  eq('one more file, the other way', [same(b, a), differing(b, a)], [false, ['lib/b.js']])
  // Several at once, sorted.
  write(b, { 'index.js': 'export default 2\n' })
  eq('several, sorted', differing(a, b), ['index.js', 'lib/b.js'])
  write(b, { 'index.js': FILES['index.js'] })
  rmSync(`${b}/lib/b.js`)
  chmodSync(`${b}/bin/run.sh`, 0o644)
  eq('an exec bit', [same(a, b), differing(a, b)], [false, ['bin/run.sh']])
  chmodSync(`${b}/bin/run.sh`, 0o755)
  rmSync(`${b}/a.js`)
  symlinkSync('index.js', `${b}/a.js`)
  eq('a symlink\'s text', [same(a, b), differing(a, b)], [false, ['a.js']])
  rmSync(`${b}/a.js`)
  write(b, { 'a.js': 'lib/a.js' })
  eq('a file where a symlink was', [same(a, b), differing(a, b)], [false, ['a.js']])
  rmSync(`${b}/a.js`)
  symlinkSync('lib/a.js', `${b}/a.js`)
  eq('put back, the same', [same(a, b), differing(a, b)], [true, []])
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `modules: ${failures.length} failed` : 'modules: ok')
if (failures.length) Bare.exit(1)
