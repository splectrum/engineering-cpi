// Module update: each module copy in the workspace's package compared with its
// repository's main (LICENSE, record, log, node_modules and status, pending,
// signoff apart); the moved-on ones replaced, the package's movedOn removed,
// committed. A moved-on module with other dependencies or test files stops
// the update: a new task first. Run from the layer's root.
//   bare <cpi>/scripts/update.js <org>/<package>
import process from 'bare-process'
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'bare-fs'
import { run, git, inLayer } from './lib/run.js'

const name = process.argv[2]
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/update.js <org>/<package>'); process.exit(2) }
inLayer()
const pkg = `workspace/${name}`
const STATE = ['status', 'pending', 'signoff']
const SKIP = ['.git', 'LICENSE', 'record', 'log', 'node_modules']
const readJson = f => JSON.parse(readFileSync(f, 'utf8'))

// A module's folder as compared: a copy without SKIP, package.json without STATE.
function normal (from, to) {
  run('mkdir', ['-p', to])
  run('sh', ['-c', `cd "${from}" && tar cf - ${SKIP.map(s => `--exclude=./${s}`).join(' ')} . | (cd "${to}" && tar xf -)`])
  const f = `${to}/package.json`
  if (existsSync(f)) { const j = readJson(f); for (const k of STATE) delete j[k]; writeFileSync(f, JSON.stringify(j, null, 2) + '\n') }
}
const tests = d => run('sh', ['-c', `cd "${d}" && { find test -type f 2>/dev/null || true; } | sort`])
const deps = d => JSON.stringify(readJson(`${d}/package.json`).dependencies ?? {})

const tmp = run('mktemp', ['-d'])
const moved = []
const stopped = []
for (const org of readdirSync(`${pkg}/modules`)) {
  if (org === 'node_modules' || !existsSync(`${pkg}/modules/${org}/`) || org.includes('.')) continue
  for (const m of readdirSync(`${pkg}/modules/${org}`)) {
    const copy = `${pkg}/modules/${org}/${m}`
    const repo = `${tmp}/${org}/${m}`
    run('git', ['clone', '-q', '--depth', '1', `https://github.com/${org}/${m}`, repo])
    const commit = run('git', ['-C', repo, 'rev-parse', 'HEAD'])
    normal(copy, `${tmp}/a/${org}/${m}`)
    normal(repo, `${tmp}/b/${org}/${m}`)
    const same = run('sh', ['-c', `diff -rq "${tmp}/a/${org}/${m}" "${tmp}/b/${org}/${m}" >/dev/null && echo same || true`]) === 'same'
    if (same) continue
    if (deps(copy) !== deps(repo) || tests(copy) !== tests(repo)) { stopped.push({ module: `${org}/${m}`, commit }); continue }
    moved.push({ module: `${org}/${m}`, commit })
  }
}
if (stopped.length) { run('rm', ['-rf', tmp]); console.log(JSON.stringify({ package: name, stopped, why: 'other dependencies or test files: a new task first' })); process.exit(3) }

for (const { module } of moved) {
  const copy = `${pkg}/modules/${module}`
  run('sh', ['-c', `cd "${copy}" && find . -mindepth 1 -maxdepth 1 ! -name node_modules -exec rm -rf {} +`])
  run('sh', ['-c', `cd "${tmp}/b/${module}" && tar cf - . | (cd "$OLDPWD/${copy}" && tar xf -)`])
}
const pj = readJson(`${pkg}/package.json`)
const hadNote = 'movedOn' in pj
if (hadNote) { delete pj.movedOn; writeFileSync(`${pkg}/package.json`, JSON.stringify(pj, null, 2) + '\n') }
run('rm', ['-rf', tmp])

let commit = null
if (moved.length || hadNote) {
  git('add', pkg)
  git('commit', '-q', '-m', `update: ${name}, moved on: ${moved.map(x => `${x.module} at ${x.commit}`).join(', ') || 'none'}`)
  commit = git('rev-parse', 'HEAD')
}
console.log(JSON.stringify({ package: name, moved, commit }))
