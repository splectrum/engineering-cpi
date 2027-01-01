// Workspace setup (setup): a package of the task cloned into the layer's
// workspace/<org>/<package>, as is but its .git; its commit recorded in
// workspace/bases.json (lib/layer.js), its base; nothing committed (the
// next commit line, commit.js). A task's packages each set up so, a run
// each, in the plan's order. Run again: its modules/node_modules/
// restored from its base, the rest as it is (retired: no repository
// carries it now; a run again stops there). Run from the layer's root.
// --release, in a release's layer: the package at the commit its main's
// signoff.package names (the one its release is tagged at, an info commit
// after it left for the next: docs/execution/layers.md,
// "`task/release-<label>`"), that commit its base; one without it stopped;
// run again, nothing done.
// A base recorded but no copy there (a base package's, update.js having
// recorded it): the copy taken at that base.
// --also: an additional repository (info only: base-docs-hdlc, "Validation",
// "The flow"; the own third-party repositories and the builder package,
// their code too: lib/info.js), copied as is but its .git and
// modules/node_modules/ into workspace/also/<org>/<name>, its commit
// recorded; run again, nothing done. CPI, splectrum/engineering-cpi,
// refused: never an additional repository, its changes on
// main-update/<label>. --new, with --also: a new repository (created by a
// person, no commit yet, or to be, in place of the one there now), its
// copy the repository as it is, with its commits or empty, its base git's
// empty tree either way, what the new repository holds (lib/repos.js's
// EMPTY_TREE; docs/execution/layers.md, "Bases"); a repository with no
// commit, without --new, stops it.
// Not a package of the task, nor a module one carries (updated within the
// package).
// Set up at any time, its base recorded; when, the task leader's (the
// sequence).
//   bare <cpi>/scripts/setup.js <org>/<name> [--release | --also [--new]]
import process from 'bare-process'
import { existsSync } from 'bare-fs'
import { run, inLayer, fail } from './lib/run.js'
import { readJson } from './lib/sources.js'
import { bases, setBase, ALSO, packages } from './lib/layer.js'
import { CPI } from './lib/info.js'
import { EMPTY_TREE, mainOf } from './lib/repos.js'

const name = process.argv.slice(2).find(a => !a.startsWith('--'))
const also = process.argv.includes('--also')
const fresh = process.argv.includes('--new')
const release = process.argv.includes('--release')
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name) || (fresh && !also) || (release && also)) { console.error('bare <cpi>/scripts/setup.js <org>/<name> [--release | --also [--new]]'); process.exit(2) }
inLayer()
const dir = also ? `${ALSO}/${name}` : `workspace/${name}`
const IGNORE = 'workspace/*/*/modules/node_modules/'

// An additional repository is neither a package of the task nor a module
// one carries (those are updated within the package).
if (also) {
  if (name === CPI) { console.error(`${name}: CPI, never an additional repository: its changes on main-update/<label>`); process.exit(2) }
  const pkgs = packages()
  if (pkgs.includes(name) || pkgs.some(p => existsSync(`workspace/${p}/modules/${name}`))) { console.error(`${name}: a package of the task or a module one carries, updated within the package, not --also`); process.exit(2) }
}
const base = bases()[name]
const there = existsSync(dir)
if (there && !base) fail(`${dir}: there, but no base in workspace/bases.json`)
if ((also || release) && base && there) { console.log(JSON.stringify({ name, also, commit: base, restored: false })); process.exit(0) }
const tmp = run('mktemp', ['-d'])
if (base) {
  // at its base; the empty tree never fetched, its copy empty
  run('git', ['init', '-q', `${tmp}/p`])
  if (base !== EMPTY_TREE) run('git', ['-C', `${tmp}/p`, 'fetch', '-q', '--depth', '1', `https://github.com/${name}`, base])
  if (base !== EMPTY_TREE) run('git', ['-C', `${tmp}/p`, 'checkout', '-q', 'FETCH_HEAD'])
} else run('git', ['clone', '-q', '--depth', '1', `https://github.com/${name}`, `${tmp}/p`])
// A release's: at its signed-off commit.
if (release && !base) {
  const signed = readJson(`${tmp}/p/package.json`).signoff?.package?.commit
  if (!signed) { run('rm', ['-rf', tmp]); fail(`${name}: no signoff.package on its main, nothing to release`) }
  run('git', ['-C', `${tmp}/p`, 'fetch', '-q', '--depth', '1', 'origin', signed])
  run('git', ['-C', `${tmp}/p`, 'checkout', '-q', signed])
}
const commit = base ?? (fresh ? EMPTY_TREE : mainOf(`${tmp}/p`))
if (commit === EMPTY_TREE && !fresh && !base) { run('rm', ['-rf', tmp]); fail(`${name}: no commit, a new repository (setup.js --also --new)`) }
if (there) {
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
console.log(JSON.stringify({ name, also, commit, restored: there }))
