// bare on PATH in every session: CPI's .claude/settings.json's SessionStart
// hooks run as Claude Code runs them (CLAUDE_ENV_FILE a scratch file,
// CLAUDE_PROJECT_DIR this CPI), then a shell that reads that file before
// its command, as each Bash call does, its PATH without sources/bin: bare
// found at sources/bin/bare, and running. This CPI's own sources/ read,
// never changed.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/session-path.test.js   (from scripts/)
import process from 'bare-process'
import { readFileSync, mkdtempSync, rmSync, existsSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { SCRIPTS } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

const cpi = SCRIPTS.slice(0, SCRIPTS.lastIndexOf('/'))
const bin = `${cpi}/sources/bin`
const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/session-path-test-`)
try {
  const envFile = `${root}/env`
  const path = (process.env.PATH || '').split(':').filter(p => p && p !== bin).join(':')
  const env = { ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])), PATH: path, CLAUDE_ENV_FILE: envFile, CLAUDE_PROJECT_DIR: cpi }
  const settings = JSON.parse(readFileSync(`${cpi}/.claude/settings.json`, 'utf8'))
  const hooks = (settings.hooks?.SessionStart || []).flatMap(m => m.hooks || []).filter(h => h.type === 'command')
  eq('a SessionStart command hook', hooks.length > 0, true)
  for (const h of hooks) {
    const r = spawnSync('sh', ['-c', h.command], { cwd: cpi, env, stdio: ['ignore', 'pipe', 'pipe'] })
    eq(`the hook exits 0: ${h.command}`, r.status, 0)
  }
  eq('the hook writes CLAUDE_ENV_FILE', existsSync(envFile), true)
  const r = spawnSync('sh', ['-c', `. "${envFile}"; command -v bare; bare -e 'console.log(1)'`], { cwd: cpi, env, stdio: ['ignore', 'pipe', 'pipe'] })
  eq('a Bash call after it: bare found at sources/bin/bare, running', [r.status, String(r.stdout).trim().split('\n')], [0, [`${bin}/bare`, '1']])
} catch (e) {
  fail(e.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(`session-path: ${failures.length ? `${failures.length} failed` : 'ok'}`)
if (failures.length) Bare.exit(1)
