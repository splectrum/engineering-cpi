// Workspace setup (step 6): a package cloned into the layer's
// workspace/<org>/<package>, as is but its .git; its commit recorded in
// workspace/bases.json (lib/layer.js), its base; nothing committed (step 6's
// commit, commit.js). Run again: its modules/node_modules/ restored from its
// base, the rest as it is. Run from the layer's root.
// --also: an additional repository (info only: model-task/steps.md, "Code
// and info"), copied as is but its .git and modules/node_modules/ into
// workspace/also/<org>/<name>, its commit recorded; run again, nothing done.
//   bare <cpi>/scripts/setup.js <org>/<name> [--also]
import process from 'bare-process'
import { existsSync } from 'bare-fs'
import { run, inLayer } from './lib/run.js'
import { bases, setBase, ALSO } from './lib/layer.js'

const name = process.argv.slice(2).find(a => !a.startsWith('--'))
const also = process.argv.includes('--also')
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/setup.js <org>/<name> [--also]'); process.exit(2) }
inLayer()
const dir = also ? `${ALSO}/${name}` : `workspace/${name}`
const IGNORE = 'workspace/*/*/modules/node_modules/'

const base = bases()[name]
if (existsSync(dir) && !base) { console.error(`${dir}: there, but no base in workspace/bases.json`); process.exit(1) }
if (also && base) { console.log(JSON.stringify({ name, also, commit: base, restored: false })); process.exit(0) }
const tmp = run('mktemp', ['-d'])
if (base) {
  run('git', ['init', '-q', `${tmp}/p`])
  run('git', ['-C', `${tmp}/p`, 'fetch', '-q', '--depth', '1', `https://github.com/${name}`, base])
  run('git', ['-C', `${tmp}/p`, 'checkout', '-q', 'FETCH_HEAD'])
} else run('git', ['clone', '-q', '--depth', '1', `https://github.com/${name}`, `${tmp}/p`])
const commit = run('git', ['-C', `${tmp}/p`, 'rev-parse', 'HEAD'])
if (base) {
  run('rm', ['-rf', `${dir}/modules/node_modules`])
  run('cp', ['-a', `${tmp}/p/modules/node_modules`, `${dir}/modules/`])
} else {
  run('rm', ['-rf', `${tmp}/p/.git`])
  if (also) run('rm', ['-rf', `${tmp}/p/modules/node_modules`])
  run('mkdir', ['-p', dir.slice(0, dir.lastIndexOf('/'))])
  run('cp', ['-a', `${tmp}/p`, dir])
  if (!also) run('sh', ['-c', `grep -qxF '${IGNORE}' .gitignore 2>/dev/null || echo '${IGNORE}' >> .gitignore`])
  setBase(name, commit)
}
run('rm', ['-rf', tmp])
console.log(JSON.stringify({ name, also, commit, restored: Boolean(base) }))
