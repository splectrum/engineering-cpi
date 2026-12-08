// Workspace setup: a package cloned into the layer's workspace/<org>/<package>,
// committed (the base); run again, its modules/node_modules/ restored, the
// workspace commits kept. Run from the layer's root.
//   bare <cpi>/scripts/setup.js <org>/<package>
import process from 'bare-process'
import { run, git, inLayer } from './lib/run.js'

const name = process.argv[2]
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/setup.js <org>/<package>'); process.exit(2) }
inLayer()
const dir = `workspace/${name}`
const IGNORE = 'workspace/*/*/modules/node_modules/'

const exists = run('sh', ['-c', `[ -d "${dir}" ] && echo yes || true`]) === 'yes'
// Run again: the base's commit, from the setup commit's message.
const base = exists ? git('log', '--format=%s', '--grep', `^setup: ${name} at `).split('\n')[0].split(' at ')[1] : null
const tmp = run('mktemp', ['-d'])
if (base) {
  run('git', ['init', '-q', `${tmp}/p`])
  run('git', ['-C', `${tmp}/p`, 'fetch', '-q', '--depth', '1', `https://github.com/${name}`, base])
  run('git', ['-C', `${tmp}/p`, 'checkout', '-q', 'FETCH_HEAD'])
} else run('git', ['clone', '-q', '--depth', '1', `https://github.com/${name}`, `${tmp}/p`])
const commit = run('git', ['-C', `${tmp}/p`, 'rev-parse', 'HEAD'])
if (exists) {
  run('rm', ['-rf', `${dir}/modules/node_modules`])
  run('cp', ['-a', `${tmp}/p/modules/node_modules`, `${dir}/modules/`])
} else {
  run('rm', ['-rf', `${tmp}/p/.git`])
  run('mkdir', ['-p', dir.slice(0, dir.lastIndexOf('/'))])
  run('cp', ['-a', `${tmp}/p`, dir])
  run('sh', ['-c', `grep -qxF '${IGNORE}' .gitignore 2>/dev/null || echo '${IGNORE}' >> .gitignore`])
  git('add', '.gitignore', dir)
  git('commit', '-q', '-m', `setup: ${name} at ${commit}`)
}
run('rm', ['-rf', tmp])
console.log(JSON.stringify({ package: name, commit, restored: exists, base: exists ? null : git('rev-parse', 'HEAD') }))
