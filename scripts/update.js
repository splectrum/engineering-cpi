// Module update (step 7): each module copy in the workspace's package
// compared with its repository's main as is (base-engineering-platform's
// walk and skipOurs, from its clone: what is not the repository's left
// out); a moved-on one replaced whole by its repository, as is but its
// .git; each module's commit recorded in workspace/bases.json
// (lib/layer.js), the one its copy now is; the package's movedOn removed.
// A moved-on module with other dependencies or test files stops the
// update: a new task first. Nothing committed (the next commit point,
// commit.js).
// Run from the layer's root.
//   bare <cpi>/scripts/update.js <org>/<package>
import process from 'bare-process'
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'bare-fs'
import { run, inLayer } from './lib/run.js'
import { sources } from './lib/sources.js'
import { setBase } from './lib/layer.js'

const name = process.argv[2]
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/update.js <org>/<package>'); process.exit(2) }
inLayer()
const { walk, skipOurs } = await import(`${sources}/code/pear-full-square/base-engineering-platform/index.js`)
const pkg = `workspace/${name}`
const readJson = f => JSON.parse(readFileSync(f, 'utf8'))

// A module's folder and its repository's, the same as is.
function same (a, b) {
  const x = walk(a, { skip: skipOurs })
  const y = walk(b, { skip: skipOurs })
  if (x.length !== y.length) return false
  return x.every((f, i) => f.path === y[i].path && f.link === y[i].link && f.exec === y[i].exec &&
    (f.link !== undefined || readFileSync(`${a}/${f.path}`).equals(readFileSync(`${b}/${f.path}`))))
}
const tests = d => run('sh', ['-c', `cd "${d}" && { find test -type f 2>/dev/null || true; } | sort`])
const deps = d => JSON.stringify(readJson(`${d}/package.json`).dependencies ?? {})

const tmp = run('mktemp', ['-d'])
const moved = []
const stopped = []
const commits = {}
for (const org of readdirSync(`${pkg}/modules`)) {
  if (org === 'node_modules' || !existsSync(`${pkg}/modules/${org}/`) || org.includes('.')) continue
  for (const m of readdirSync(`${pkg}/modules/${org}`)) {
    const copy = `${pkg}/modules/${org}/${m}`
    const repo = `${tmp}/${org}/${m}`
    run('git', ['clone', '-q', '--depth', '1', `https://github.com/${org}/${m}`, repo])
    const commit = run('git', ['-C', repo, 'rev-parse', 'HEAD'])
    commits[`${org}/${m}`] = commit
    if (same(copy, repo)) continue
    if (deps(copy) !== deps(repo) || tests(copy) !== tests(repo)) { stopped.push({ module: `${org}/${m}`, commit }); continue }
    moved.push({ module: `${org}/${m}`, commit })
  }
}
if (stopped.length) { run('rm', ['-rf', tmp]); console.log(JSON.stringify({ package: name, stopped, why: 'other dependencies or test files: a new task first' })); process.exit(3) }

for (const { module } of moved) {
  const copy = `${pkg}/modules/${module}`
  run('sh', ['-c', `cd "${copy}" && find . -mindepth 1 -maxdepth 1 ! -name node_modules -exec rm -rf {} +`])
  run('sh', ['-c', `cd "${tmp}/${module}" && tar cf - --exclude=./.git . | (cd "$OLDPWD/${copy}" && tar xf -)`])
}
for (const [m, c] of Object.entries(commits)) setBase(m, c)
const pj = readJson(`${pkg}/package.json`)
const hadNote = 'movedOn' in pj
if (hadNote) { delete pj.movedOn; writeFileSync(`${pkg}/package.json`, JSON.stringify(pj, null, 2) + '\n') }
run('rm', ['-rf', tmp])
console.log(JSON.stringify({ package: name, moved, noteRemoved: hadNote }))
