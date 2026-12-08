// Push: the signed-off change of the workspace's package, from its base, applied
// as a diff to each changed module's repository, then to the package's
// (node_modules left as they are); then the package's signoff.package naming
// its pushed commit. Stops when a diff does not apply or the package's main is
// not the base. Run from the layer's root; --dry-run: everything but the push.
//   bare <cpi>/scripts/push.js <org>/<package> <signed-off commit> [--dry-run]
import process from 'bare-process'
import { readFileSync, writeFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, git, inLayer } from './lib/run.js'

const [name, signed] = process.argv.slice(2).filter(a => !a.startsWith('--'))
const dry = process.argv.includes('--dry-run')
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name) || !signed) { console.error('bare <cpi>/scripts/push.js <org>/<package> <signed-off commit> [--dry-run]'); process.exit(2) }
inLayer()
const dir = `workspace/${name}`
const label = git('symbolic-ref', '--short', 'HEAD').slice('task/'.length)
const setup = git('log', '--format=%H %s', '--grep', `^setup: ${name} at `).split('\n')[0]
if (!setup) { console.error(`${name}: no setup commit`); process.exit(1) }
const [baseCommit] = setup.split(' ')
const pkgBase = setup.split(' at ')[1]
const signedFull = git('rev-parse', `${signed}^{commit}`)
const between = (a, b) => spawnSync('git', ['merge-base', '--is-ancestor', a, b]).status === 0
if (!between(baseCommit, signedFull) || !between(signedFull, 'HEAD')) { console.error(`${signed}: not between the base and HEAD`); process.exit(2) }
const date = git('log', '-1', '--format=%cs', signedFull)
const msg = `${label}: from engineering-cpi task/${label} at ${signedFull}`

const changed = git('diff', '--name-only', baseCommit, signedFull, '--', dir).split('\n').filter(Boolean)
if (!changed.length) { console.log(JSON.stringify({ package: name, changed: false })); process.exit(0) }
const modules = [...new Set(changed.map(p => p.slice(dir.length + 1).match(/^modules\/([^/]+\/[^/]+)\//)?.[1]).filter(m => m && !m.startsWith('node_modules')))]

const tmp = run('mktemp', ['-d'])
function applyTo (repo, sub, depth) {
  const at = `${tmp}/${repo.replace('/', '-')}`
  run('git', ['clone', '-q', '--depth', '1', `https://github.com/${repo}`, at])
  const patch = `${tmp}/${repo.replace('/', '-')}.patch`
  const d = spawnSync('git', ['diff', '--binary', '--no-color', '--no-ext-diff', '--no-textconv', '--src-prefix=a/', '--dst-prefix=b/', baseCommit, signedFull, '--', sub], { stdio: ['ignore', 'pipe', 'inherit'] })
  writeFileSync(patch, d.stdout)
  // 4: already there (a rerun after a partial push): nothing to commit.
  if (spawnSync('git', ['-C', at, 'apply', '-R', '--check', `-p${depth}`, patch]).status === 0) return { at, already: true }
  run('git', ['-C', at, 'apply', `-p${depth}`, patch])
  run('git', ['-C', at, 'add', '-A'])
  run('git', ['-C', at, 'commit', '-q', '-m', msg])
  return { at, already: false }
}

// The package's main still the base, before anything is pushed.
const head = run('git', ['ls-remote', `https://github.com/${name}`, 'refs/heads/main']).split(/\s/)[0]
if (head !== pkgBase) { console.error(`${name}: main is not the base ${pkgBase}`); process.exit(1) }
const out = { package: name, signed: signedFull, dry, modules: [] }
for (const m of modules) {
  const { at, already } = applyTo(m, `${dir}/modules/${m}`, dir.split('/').length + 4)
  if (!dry && !already) run('git', ['-C', at, 'push', '-q', 'origin', 'HEAD:main'])
  const commit = run('git', ['-C', at, 'rev-parse', 'HEAD'])
  console.error(`${m}: ${already ? 'already there' : dry ? 'would push' : 'pushed'} ${commit}`)
  out.modules.push({ module: m, commit, already })
}
const { at: pkgAt } = applyTo(name, dir, dir.split('/').length + 1)
const P = run('git', ['-C', pkgAt, 'rev-parse', 'HEAD'])
// signoff.package's line only, the file's layout kept.
const f = `${pkgAt}/package.json`
const text = readFileSync(f, 'utf8')
const line = `"package": { "date": "${date}", "commit": "${P}" }`
if (!/"signoff":\s*\{\s*"package":\s*(\{[^}]*\}|null)/.test(text)) { console.error(`${name}: no signoff.package in package.json`); process.exit(1) }
writeFileSync(f, text.replace(/("signoff":\s*\{\s*)"package":\s*(\{[^}]*\}|null)/, `$1${line}`))
JSON.parse(readFileSync(f, 'utf8'))
run('git', ['-C', pkgAt, 'commit', '-q', '-am', `${label}: signoff.package, ${P}`])
if (!dry) run('git', ['-C', pkgAt, 'push', '-q', 'origin', 'HEAD:main'])
out.pushed = { commit: P, signoff: run('git', ['-C', pkgAt, 'rev-parse', 'HEAD']) }
out.diff = run('git', ['-C', pkgAt, 'diff', '--stat', `${pkgBase}`, 'HEAD'])
run('rm', ['-rf', tmp])
console.log(JSON.stringify(out))
