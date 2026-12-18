// publish: cpi/task/publish <org>/<package>, local's, with gh (README.md
// beside it): from the layer's root, a package of the task released on its
// own, in its own repository (base-docs-hdlc, "Released on its own"), its
// build in workspace/build/ (its cpi/task/integrate run just before: the
// build its own); a task's packages each so, in push's order. Its main
// read from the package's repository itself, local's own copy
// (lib/repos.js's copyOf, synced with GitHub): its signoff.package the
// commit released. Its release r-<commit, 7>, on its repository, target
// that commit, latest, carrying <package>.bundle, <package>.json (its
// manifest entry as the build wrote it, its commit the signed-off one)
// and its own addons.tar (every addon the entry names), as the build wrote
// them (not checked again), in a folder of its own, removed after. A
// package with no bundle (no modules/), an installer: its release alone,
// its asset haicc-install.sh at the signed-off commit. No set released, no
// earlier release read, sources/ never brought up to date here. A release
// there with that tag: not made again. Neither signoff.integration nor the
// report checked here: integrate's and the pre-release's state, not this
// action's. --dry-run: what it would create, nothing created.
import process from 'bare-process'
import { writeFileSync, existsSync, mkdtempSync, mkdirSync, rmSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { inLayer, run, cpiOf, packages, copyOf, readJson, entriesOf } from 'base-engineering-cpi'

const USAGE = 'cpi/task/publish <org>/<package> [--dry-run]'

// The form's arguments: one package, no flag but --dry-run; -> what is
// wrong, or null.
function usageOf (args, flags) {
  const unknown = Object.keys(flags).filter(k => k !== 'dry-run' || flags[k] !== true)
  if (unknown.length) return `${unknown.map(k => `--${k}`).join(', ')}: not a flag of cpi/task/publish`
  if (args.length !== 1) return args.length ? `${args.length} arguments, one package` : 'no package given'
  return null
}

const gh = (...a) => run('gh', a)
// Whether gh answers 0 (a release there).
const has = (...a) => spawnSync('gh', a, { stdio: ['ignore', 'ignore', 'ignore'] }).status === 0

// Its assets in a folder of its own, removed after; -> what fn returns.
function staged (fn) {
  const tmp = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/cpi-publish-`)
  try { return fn(tmp) } finally { rmSync(tmp, { recursive: true, force: true }) }
}

// A package's own release: its bundle, its entry and its addons from the
// build (<build>/<entry.file>, <build>/addons/<sha256>), as they are there,
// created on its repository, latest.
const ownRelease = (name, entry, build, tag) => staged(tmp => {
  const pkg = name.split('/')[1]
  mkdirSync(`${tmp}/x/addons`, { recursive: true })
  run('cp', [`${build}/${entry.file}`, `${tmp}/${pkg}.bundle`])
  for (const a of entry.addons) run('cp', [`${build}/addons/${a}`, `${tmp}/x/addons/${a}`])
  run('tar', ['-cf', `${tmp}/addons.tar`, '-C', `${tmp}/x`, 'addons'])
  writeFileSync(`${tmp}/${pkg}.json`, JSON.stringify(entry, null, 2) + '\n')
  gh('release', 'create', tag, '-R', name, '--target', entry.commit, '--latest', '--title', tag, '--notes', `${name} released at ${entry.commit}`, `${tmp}/${pkg}.bundle`, `${tmp}/${pkg}.json`, `${tmp}/addons.tar`)
})

// An installer's release: haicc-install.sh at the signed-off commit.
const installerRelease = (name, main, commit, tag) => staged(tmp => {
  run('sh', ['-c', `git -C "${main}" show ${commit}:haicc-install.sh > "${tmp}/haicc-install.sh"`])
  gh('release', 'create', tag, '-R', name, '--target', commit, '--latest', '--title', tag, '--notes', `${name} at ${commit}`, `${tmp}/haicc-install.sh`)
})

export async function publish (exec, { args = [], flags = {} } = {}) {
  const wrong = usageOf(args, flags)
  if (wrong) throw new Error(`${USAGE}: ${wrong}`)
  const dryRun = flags['dry-run'] === true
  const name = args[0]
  inLayer('.')
  const cpi = cpiOf('.')
  const pkgs = packages(cpi)
  if (!pkgs.includes(name)) throw new Error(`${USAGE}: ${name}, not a package of the task (${pkgs.join(', ') || 'none in workspace/'})`)
  const [org, pkg] = name.split('/')
  const ws = `${process.cwd()}/workspace/${name}`
  const build = `${process.cwd()}/workspace/build`
  // Its main, the commit push pushed: local's own copy, synced with GitHub.
  const main = await exec.step('main', m => `${name}'s main, local's copy ${m}.`, () => copyOf(name, cpi))
  const commit = readJson(`${main}/package.json`).signoff?.package?.commit
  if (!commit) throw new Error(`${name}: no signoff.package on its main, nothing to release (cpi/task/push)`)
  const tag = `r-${commit.slice(0, 7)}`
  const there = await exec.step('release', t => `${name}: ${tag} ${t ? 'there already' : 'not there'}.`, () => has('release', 'view', tag, '-R', name))

  let plan
  if (!existsSync(`${ws}/modules`)) {
    // An installer: its own release alone, latest, from the signed-off commit.
    if (!existsSync(`${ws}/haicc-install.sh`)) throw new Error(`${name}: no modules/ and no haicc-install.sh: neither a package with a bundle nor an installer`)
    plan = { package: name, commit, dryRun, installer: true, repo: name, tag, assets: ['haicc-install.sh'], there }
    if (!dryRun && !there) await exec.step('create', `${name}: ${tag} created, latest.`, () => installerRelease(name, main, commit, tag))
  } else {
    const entry = entriesOf(build, org)[name]
    if (!entry) throw new Error(`${name}: not in workspace/build/, no build to release (cpi/task/integrate)`)
    plan = { package: name, commit, dryRun, repo: name, tag, assets: [`${pkg}.bundle`, `${pkg}.json`, 'addons.tar'], there }
    if (!dryRun && !there) await exec.step('create', `${name}: ${tag} created, latest.`, () => ownRelease(name, { ...entry, commit }, build, tag))
  }
  const value = { ...plan, done: !dryRun || there }
  const assets = plan.assets.join(', ')
  const said = there
    ? `${name}: its release ${tag} there already, at ${commit.slice(0, 7)}; nothing created.`
    : dryRun
      ? `Dry run: ${name}, its release ${tag} would be created on ${name}, target ${commit.slice(0, 7)}, latest, carrying ${assets}; nothing created.`
      : `Released: ${name}, ${tag} on ${name}, target ${commit.slice(0, 7)}, latest, carrying ${assets}.`
  exec.log('info', there ? 'already' : dryRun ? 'dryRun' : 'released', said)
  return { message: said, attachments: [{ name: 'publish', type: 'publish', value }] }
}
