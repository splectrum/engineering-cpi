// sources: cpi/plan/sources [--refresh] [--fetched=<org>/<repo>], CPI's
// sources/ brought to its sources list (README.md beside it): sources/code/
// cloned from the list, the root written over it, the release composed; the
// planning list's, its sources update (--refresh) never a task's. Without
// --refresh (a session's start): only what is absent filled, nothing present
// changed. Again, nothing new fetched.
//   code/    each repository of the sources list (SOURCES_JSON) cloned
//            shallow, whole (a clone left sparse widened); --refresh: a clone
//            there fetched to its default branch, the remote's HEAD (git
//            ls-remote --symref), checked out under that branch's name; a
//            clone not listed (an <org>/<repo> folder with a .git) removed,
//            its organisation folder kept
//   root     (--refresh, or code/node_modules/ absent) from CPI's one
//            third-party list at its latest (base-engineering-cpi's
//            readThirdPartyList and thirdParty): code/package.json, its
//            workspaces the modules organisations' clones with a
//            package.json but those the list names, its dependencies the
//            list, assemble.omit what the active packages omitted (the
//            packages organisations', orgs.json; differing between two
//            thrown), assemble.platforms haicc's pins'; code/node_modules/,
//            the list installed, the modules linked by name; no lockfile
//   release  (--refresh, or no organisation's manifest in sources/release/)
//            haicc's packages written from the list's packages, each
//            organisation among them downloaded by haicc, each package from
//            its own latest release, one with none skipped, said
// No refresh by hash: the root's third-party code always at latest.
// --dry-run: the lists and the clones there read, what it would clone,
// fetch, remove, write and compose said, the run's sources attachment
// (dryRunOf); nothing cloned, fetched or written.
import { writeFileSync, existsSync, readdirSync, mkdirSync, symlinkSync, rmSync } from 'bare-fs'
import { join } from 'bare-path'
import { spawn } from 'bare-subprocess'
import { cpiOf, sourcesOf, SOURCES_JSON, readJson, read, run, orgsWith, thirdPartyList, readThirdPartyList, thirdParty, isActive, listedPackages, platformsOf } from 'base-engineering-cpi'

const USAGE = 'cpi/plan/sources [--refresh] [--fetched=<org>/<repo>] [--at=<CPI checkout>]'
const AT_ONCE = 6
const counted = (n, one, many) => `${n} ${n === 1 ? one : many}`

// A command, asynchronously: its exit status, its stdout and its stderr,
// once its pipes are closed (bare-subprocess's exit comes before they are
// read to their end; its close after).
const spawned = (cmd, args) => new Promise(resolve => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] })
  let out = ''
  let err = ''
  p.stdout.on('data', d => { out += d })
  p.stderr.on('data', d => { err += d })
  p.on('close', status => resolve({ status, out: out.trim(), err: err.trim() }))
})

// One repository: cloned, or (refresh) fetched to its default branch; ->
// { repo, as: 'cloned' | 'fetched' }, or null.
async function one (code, repo, refresh) {
  const dir = `${code}/${repo}`
  let done = null
  if (!existsSync(`${dir}/.git`)) {
    const r = await spawned('git', ['clone', '-q', '--depth', '1', `https://github.com/${repo}`, dir])
    if (r.status !== 0) throw new Error(`${repo}: clone: ${r.err}`)
    done = 'cloned'
  } else if (!refresh) {
    return null
  } else {
    const before = run('git', ['-C', dir, 'rev-parse', 'HEAD'])
    // the default branch, the remote's HEAD: ref: refs/heads/<branch>\tHEAD
    const h = await spawned('git', ['-C', dir, 'ls-remote', '--symref', 'origin', 'HEAD'])
    if (h.status !== 0) throw new Error(`${repo}: ls-remote: ${h.err}`)
    const branch = /^ref: refs\/heads\/(\S+)\tHEAD$/m.exec(h.out)?.[1]
    if (!branch) throw new Error(`${repo}: no default branch at origin`)
    const r = await spawned('git', ['-C', dir, 'fetch', '-q', '--depth', '1', 'origin', branch])
    if (r.status !== 0) throw new Error(`${repo}: fetch: ${r.err}`)
    if (run('git', ['-C', dir, 'rev-parse', 'FETCH_HEAD']) !== before) {
      run('git', ['-C', dir, 'checkout', '-q', '-B', branch, 'FETCH_HEAD'])
      done = 'fetched'
    }
  }
  // whole: a clone left sparse by an earlier run widened
  if (String(read('git', ['-C', dir, 'config', 'core.sparseCheckout'], { stderr: 'ignore' }).stdout).trim() === 'true') run('git', ['-C', dir, 'sparse-checkout', 'disable'])
  return done && { repo, as: done }
}

// Each repository, a few at a time; the first failure stops the rest from
// starting (stopped). -> { cloned: [repo...], fetched: [repo...] }
async function clones (code, listed, refresh) {
  const out = { cloned: [], fetched: [] }
  const queue = [...listed]
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    while (queue.length) {
      const done = await one(code, queue.shift(), refresh).catch(err => stopped(queue, err))
      if (done) out[done.as].push(done.repo)
    }
  }))
  return out
}

// A clone failing, its exception path: the repositories not yet started
// left out, the failure thrown on.
function stopped (queue, err) {
  queue.length = 0
  throw err
}

// The clones not listed: every <org>/<repo> folder with a .git (not
// node_modules/, nor a file).
const unlistedIn = (code, listed) => readdirSync(code, { withFileTypes: true })
  .filter(o => o.isDirectory() && o.name !== 'node_modules')
  .flatMap(o => readdirSync(`${code}/${o.name}`).map(r => `${o.name}/${r}`))
  .filter(r => existsSync(`${code}/${r}/.git`) && !listed.includes(r)).sort()

// The active packages, the packages organisations' (orgs.json) listed with
// a status active and modules/third-party.json: their omissions alike, the
// builder's assemble.omit.
function activeIn (cpi, code, listed) {
  const orgs = orgsWith(cpi, 'packages')
  return listed.filter(r => orgs.includes(r.split('/')[0]) && isActive(`${code}/${r}`) && existsSync(`${code}/${r}/modules/third-party.json`)).sort()
}

// The root's modules and omissions, from the clones there and the list:
// -> { workspaces, omit }; the active packages' omissions differing thrown.
function rootOf (cpi, code, listed, list, active) {
  let omitted = null
  for (const pkg of active) {
    const om = JSON.stringify([...readJson(`${code}/${pkg}/modules/third-party.json`).omitted].sort())
    if (omitted !== null && om !== omitted.list) throw new Error(`omitted differs: ${omitted.from} ${omitted.list}, ${pkg} ${om}`)
    omitted ??= { list: om, from: pkg }
  }
  const omit = JSON.parse(omitted?.list ?? '[]')
  // the modules: the modules organisations' clones with a package.json, but
  // those the list names, third-party code (built from the list, not the
  // clone)
  const workspaces = orgsWith(cpi, 'modules').filter(o => existsSync(`${code}/${o}`)).flatMap(o => readdirSync(`${code}/${o}`).map(m => `${o}/${m}`)).sort()
    .filter(m => listed.includes(m) && existsSync(`${code}/${m}/package.json`) && !(readJson(`${code}/${m}/package.json`).name in list))
  return { workspaces, omit }
}

// The root over code/, from the list; -> its line.
function writeRoot (cpi, code, sources, listed, list, active) {
  const { workspaces, omit } = rootOf(cpi, code, listed, list, active)
  const sorted = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a < b ? -1 : 1))
  writeFileSync(`${code}/package.json`, JSON.stringify({
    name: 'cpi-sources-code',
    private: true,
    description: 'Written by base-engineering-cpi\'s cpi/plan/sources: the root the builder and the Platform State Report read.',
    workspaces,
    dependencies: sorted(list),
    assemble: { omit, platforms: platformsOf(sources) }
  }, null, 2) + '\n')
  rmSync(`${code}/package-lock.json`, { force: true })
  // node_modules: the third-party code, then the modules linked by name
  const got = thirdParty(list, { code, sources })
  for (const m of workspaces) {
    const name = readJson(`${code}/${m}/package.json`).name
    const link = `${code}/node_modules/${name}`
    mkdirSync(link.slice(0, link.lastIndexOf('/')), { recursive: true })
    symlinkSync(`${name.includes('/') ? '../' : ''}../${m}`, link)
  }
  return rootLine(workspaces, list, omit, got)
}

// The root's line; got, what was installed, null in a dry run.
const rootLine = (workspaces, list, omit, got) => ({ workspaces: workspaces.length, list: Object.keys(list).length, packages: got?.packages ?? null, github: got?.github ?? null, addons: got?.addons ?? null, aliases: Object.values(list).filter(v => v.startsWith('npm:')).length, omit })

// The release's packages and their organisations, from the clones there.
function releaseOf (code, listed) {
  const packages = listedPackages(code, listed)
  return { packages, orgs: [...new Set(packages.map(p => p.split('/')[0]))] }
}

// A dry run: what the run would clone, fetch, remove, write and compose,
// read from the sources list and the clones there, its attachment the
// run's: code's cloned the clones to make, fetched those to fetch (with
// --refresh, each clone there; --fetched counted), the root's and the
// release's read from the clones there, what only an install or a
// download gives null; nothing cloned, fetched or written.
function dryRunOf (exec, { cpi, src, code, listed, list, unlisted, refresh, fetchedGiven }) {
  const there = listed.filter(r => existsSync(`${code}/${r}/.git`))
  const fetched = [...(refresh ? there : []), ...(fetchedGiven ? [fetchedGiven] : [])].sort()
  const active = activeIn(cpi, code, listed)
  const rooted = refresh || !existsSync(`${code}/node_modules`)
  let root = null
  if (rooted) {
    const { workspaces, omit } = rootOf(cpi, code, listed, list, active)
    root = rootLine(workspaces, list, omit, null)
  }
  const r = refresh || !anyManifestIn(`${src}/release`) ? releaseOf(code, listed) : null
  const release = r && { packages: r.packages.length, orgs: r.orgs, composed: null }
  const value = { code: { repositories: listed.length, cloned: listed.length - there.length, fetched, removed: unlisted, active }, refresh, root, release, bare: Bare.version }
  const said = [
    `Dry run: ${counted(listed.length, 'repository', 'repositories')}, ${listed.length - there.length} to clone, ${fetched.length} to fetch, ${unlisted.length} to remove${unlisted.length ? ` (${unlisted.join(', ')})` : ''};`,
    root ? `the root to write, ${counted(root.workspaces, 'module', 'modules')}, ${counted(root.list, 'third-party entry', 'third-party entries')};` : 'the root kept;',
    release ? `the release to compose, ${counted(release.packages, 'package', 'packages')} of ${counted(release.orgs.length, 'organisation', 'organisations')};` : 'the release kept;',
    'nothing cloned, fetched or written.'
  ].join(' ')
  exec.log('info', 'dryRun', said)
  return { message: said, attachments: [{ name: 'sources', type: 'sources', value }] }
}

const anyManifestIn = dir => existsSync(dir) && readdirSync(dir).some(o => existsSync(`${dir}/${o}/manifest.json`))

export async function sources (exec, { args = [], flags = {} } = {}) {
  if (args.length) throw new Error(`${USAGE}: no arguments, ${args.length} given`)
  if (flags.fetched !== undefined && typeof flags.fetched !== 'string') throw new Error(`${USAGE}: --fetched, no repository given`)
  const refresh = flags.refresh === true
  const cpi = cpiOf(typeof flags.at === 'string' ? flags.at : '.')
  const src = sourcesOf(cpi)
  const code = `${src}/code`
  const listed = readJson(join(cpi, SOURCES_JSON)).code
  // CPI's one list: its entries clashing or malformed thrown, before
  // anything is fetched or written
  const list = await exec.step('list', l => `The third-party list read, ${Object.keys(l).length} entries.`, () => readThirdPartyList(thirdPartyList(cpi)))
  const unlisted = refresh && existsSync(code) ? unlistedIn(code, listed) : []
  if (flags['dry-run'] === true) return dryRunOf(exec, { cpi, src, code, listed, list, unlisted, refresh, fetchedGiven: flags.fetched })

  const got = await exec.step('clones', c => `${listed.length} repositories: ${c.cloned.length} cloned, ${c.fetched.length} fetched.`, () => clones(code, listed, refresh))
  // fetched by sources.sh already (base-linux-haicc), counted with these
  const fetched = [...got.fetched, ...(flags.fetched ? [flags.fetched] : [])].sort()
  for (const repo of unlisted) {
    rmSync(`${code}/${repo}`, { recursive: true, force: true })
    exec.log('info', 'removed', `${repo}: not listed, removed.`)
  }

  const active = activeIn(cpi, code, listed)
  const rooted = refresh || !existsSync(`${code}/node_modules`)
  const root = rooted ? await exec.step('root', r => `The root written: ${r.workspaces} modules, ${r.list} entries, ${r.packages} packages installed.`, () => writeRoot(cpi, code, src, listed, list, active)) : null

  const releaseDir = `${src}/release`
  let release = null
  if (refresh || !anyManifestIn(releaseDir)) {
    const { packages, orgs } = releaseOf(code, listed)
    writeFileSync(`${src}/haicc/packages`, '# packages: written by base-engineering-cpi\'s cpi/plan/sources, from the sources list\n' + packages.map(p => `${p}\n`).join(''))
    for (const org of orgs) {
      const said = await exec.step('download', `${org}: downloaded by haicc.`, () => run(`${src}/bin/haicc`, ['sources', 'download', org]))
      if (said) exec.log('info', 'downloaded', said)
    }
    release = { packages: packages.length, orgs, composed: Object.fromEntries(orgs.map(o => [o, existsSync(`${releaseDir}/${o}/manifest.json`) ? Object.keys(readJson(`${releaseDir}/${o}/manifest.json`).packages).length : 0])) }
  }

  const value = {
    code: { repositories: listed.length, cloned: got.cloned.length, fetched, removed: unlisted, active },
    refresh,
    root,
    release,
    bare: Bare.version
  }
  const said = [
    `Sources${refresh ? ', refreshed' : ''}: ${counted(listed.length, 'repository', 'repositories')}, ${got.cloned.length} cloned, ${fetched.length} fetched, ${unlisted.length} removed${unlisted.length ? ` (${unlisted.join(', ')})` : ''};`,
    root ? `the root written, ${counted(root.workspaces, 'module', 'modules')}, ${counted(root.list, 'third-party entry', 'third-party entries')};` : 'the root kept;',
    release ? `the release composed, ${counted(release.packages, 'package', 'packages')} of ${counted(release.orgs.length, 'organisation', 'organisations')}.` : 'the release kept.'
  ].join(' ')
  exec.log('info', 'said', said)
  return { message: said, attachments: [{ name: 'sources', type: 'sources', value }] }
}
