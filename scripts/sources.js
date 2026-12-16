// Sources, after sources.sh: sources/code/ brought to sources.json's
// repositories, the root written over them, and what it all is, one line of
// JSON. Run by sources.sh on haicc's Bare; again, nothing new is fetched.
// --refresh, the planning list's sources update alone (docs/planning/
// cycle.md), never a task's: every part below. Without it (a session's
// start): only what is absent, a fresh container filled: a listed
// repository not cloned, cloned; the root, code/node_modules/ absent,
// written; nothing present changed (no fetch, nothing removed, the root
// kept).
//   code/   each repository cloned shallow, whole (a clone left sparse by
//           an earlier run widened). --refresh: a clone there fetched to
//           its default branch, the remote's HEAD (git ls-remote --symref; a
//           fetch never sets origin/HEAD), checked out under that branch's
//           name; a clone with local changes stops it, named (never reset);
//           a clone not listed (an <org>/<repo> folder with a .git) removed,
//           said; one with local changes stops it, named, before anything
//           is fetched or removed. The organisation folders kept, emptied or
//           not (the root reads code/pear-full-square/).
//   root    (--refresh, or code/node_modules/ absent) from CPI's one
//           list, scripts/third-party.json, each at its latest
//           (lib/third-party.js: its entries clashing or malformed stop it,
//           named); kept otherwise, its line null.
//           code/package.json: workspaces, the pear-full-square clones with
//           a package.json, but those the list names (third-party code);
//           dependencies, the list; assemble.omit, what the active haiccing
//           packages omitted (modules/third-party.json's omitted: differing
//           between two stops it, naming them); assemble.platforms, haicc's
//           pins' (haicc/pins, BARE_PLATFORMS), the platforms the builder
//           builds for.
//           code/node_modules/: the third-party code npm installs from the
//           list, a GitHub entry its default branch, the .bare builds the
//           tarballs' own linux prebuilds (lib/third-party.js); the modules
//           linked by name (node_modules/<name> -> ../pear-full-square/<m>).
//           No lockfile kept (code/package-lock.json removed).
//   release sources/release/ (a link to haicc's own sources folder,
//           sources.sh), composed (--refresh, or no organisation's manifest
//           there) by haicc's download from haicc's packages
//           (sources/haicc/packages), written here: each package of
//           sources.json, a clone whose package.json carries a package's
//           fields, from its own latest release, one with none skipped;
//           its line the counts, null when kept.
//   bare <cpi>/scripts/sources.js [--refresh] [--fetched=<org>/<repo>...]
//     --refresh  the full update: clones fetched, the unlisted removed, the
//                root written anew from the list at latest
//     --fetched  fetched already, by sources.sh (base-linux-haicc), counted
//                with those fetched here; cloned by it, not counted
import process from 'bare-process'
import { writeFileSync, existsSync, readdirSync, mkdirSync, symlinkSync, rmSync } from 'bare-fs'
import { spawn } from 'bare-subprocess'
import { run, read, fail } from './lib/run.js'
import { cpi, sources, readJson } from './lib/sources.js'
import { thirdParty, readList } from './lib/third-party.js'
import { isActive, listedPackages, platformsOf } from './lib/packages.js'

const code = `${sources}/code`
const listed = readJson(`${cpi}/scripts/sources.json`).code
const git = (dir, ...args) => run('git', ['-C', dir, ...args])
const carries = dir => existsSync(`${dir}/modules/third-party.json`)
const refresh = process.argv.includes('--refresh')

// A command, asynchronously: its exit status, its stdout and its stderr,
// once its pipes are closed (bare-subprocess's exit comes before they are
// read to their end; its close after).
const exec = (cmd, args) => new Promise(resolve => {
  const p = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] })
  let out = ''
  let err = ''
  p.stdout.on('data', d => { out += d })
  p.stderr.on('data', d => { err += d })
  p.on('close', status => resolve({ status, out: out.trim(), err: err.trim() }))
})

// CPI's one list, the root's (lib/third-party.js, readList): its entries
// clashing or malformed stop it, before anything is fetched or written.
let list
try { list = readList() } catch (e) { fail(e.message) }

// The clones not listed: every <org>/<repo> folder with a .git (not
// node_modules/, nor a file); code/ not there yet, none; without
// --refresh, none (nothing present removed).
const unlisted = (refresh && existsSync(code) ? readdirSync(code, { withFileTypes: true }) : []).filter(o => o.isDirectory() && o.name !== 'node_modules').flatMap(o => readdirSync(`${code}/${o.name}`).map(r => `${o.name}/${r}`))
  .filter(r => existsSync(`${code}/${r}/.git`) && !listed.includes(r)).sort()

// What a clone is to become, said before the network is used: a clone with
// local changes, listed or not, stops it.
for (const repo of listed) {
  const dir = `${code}/${repo}`
  if (refresh && existsSync(`${dir}/.git`) && git(dir, 'status', '--porcelain')) fail(`${repo}: local changes in ${dir}; nothing fetched`)
}
for (const repo of unlisted) {
  const dir = `${code}/${repo}`
  if (git(dir, 'status', '--porcelain')) fail(`${repo}: not listed, local changes in ${dir}; nothing fetched, nothing removed`)
}

// Each repository, a few at a time: cloned, or (--refresh) fetched to its
// default branch.
const cloned = []
// fetched by sources.sh already (base-linux-haicc, its installer first)
const fetched = process.argv.filter(a => a.startsWith('--fetched=')).map(a => a.slice('--fetched='.length))
async function one (repo) {
  const dir = `${code}/${repo}`
  const url = `https://github.com/${repo}`
  if (!existsSync(`${dir}/.git`)) {
    const r = await exec('git', ['clone', '-q', '--depth', '1', url, dir])
    if (r.status !== 0) fail(`${repo}: clone: ${r.err}`)
    cloned.push(repo)
  } else if (!refresh) {
    return
  } else {
    const before = git(dir, 'rev-parse', 'HEAD')
    // the default branch, the remote's HEAD: ref: refs/heads/<branch>\tHEAD
    const h = await exec('git', ['-C', dir, 'ls-remote', '--symref', 'origin', 'HEAD'])
    if (h.status !== 0) fail(`${repo}: ls-remote: ${h.err}`)
    const branch = /^ref: refs\/heads\/(\S+)\tHEAD$/m.exec(h.out)?.[1] ?? fail(`${repo}: no default branch at origin`)
    const r = await exec('git', ['-C', dir, 'fetch', '-q', '--depth', '1', 'origin', branch])
    if (r.status !== 0) fail(`${repo}: fetch: ${r.err}`)
    if (git(dir, 'rev-parse', 'FETCH_HEAD') !== before) { git(dir, 'checkout', '-q', '-B', branch, 'FETCH_HEAD'); fetched.push(repo) }
  }
  // whole: a clone left sparse by an earlier run widened
  const sparse = String(read('git', ['-C', dir, 'config', 'core.sparseCheckout'], { stderr: 'ignore' }).stdout).trim() === 'true'
  if (sparse) git(dir, 'sparse-checkout', 'disable')
}
const queue = [...listed]
await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await one(queue.shift()) }))

// The clones not listed, removed: the list the truth (their organisation
// folders kept).
for (const repo of unlisted) run('rm', ['-rf', `${code}/${repo}`])

// The root, from the list: with --refresh, or code/node_modules/ absent.
const rooted = refresh || !existsSync(`${code}/node_modules`)
// the active packages (their omissions, alike: the builder's assemble.omit)
const active = listed.filter(r => r.startsWith('haiccing/') && isActive(`${code}/${r}`) && carries(`${code}/${r}`)).sort()
function writeRoot () {
  let omitted = null
  for (const pkg of active) {
    const om = JSON.stringify([...readJson(`${code}/${pkg}/modules/third-party.json`).omitted].sort())
    if (omitted !== null && om !== omitted.list) fail(`omitted differs: ${omitted.from} ${omitted.list}, ${pkg} ${om}`)
    omitted ??= { list: om, from: pkg }
  }
  // the modules: the pear-full-square clones with a package.json, but those the
  // list names, third-party code (p2p-git: its default branch, as the list
  // names it, not built from its clone)
  const workspaces = readdirSync(`${code}/pear-full-square`).sort().map(m => `pear-full-square/${m}`)
    .filter(m => listed.includes(m) && existsSync(`${code}/${m}/package.json`) && !(readJson(`${code}/${m}/package.json`).name in list))
  // the platforms, haicc's pins' (lib/packages.js)
  const platforms = platformsOf(sources)
  const sorted = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a < b ? -1 : 1))
  writeFileSync(`${code}/package.json`, JSON.stringify({
    name: 'cpi-sources-code',
    private: true,
    description: 'Written by engineering-cpi\'s scripts/sources.js: the root the builder and the Platform State Report read.',
    workspaces,
    dependencies: sorted(list),
    assemble: { omit: JSON.parse(omitted?.list ?? '[]'), platforms }
  }, null, 2) + '\n')
  // no lockfile kept
  rmSync(`${code}/package-lock.json`, { force: true })
  // node_modules: the third-party code (lib/third-party.js), then the modules
  // linked by name
  let got
  try { got = thirdParty(list, { code, sources }) } catch (e) { fail(e.message) }
  for (const m of workspaces) {
    const name = readJson(`${code}/${m}/package.json`).name
    const link = `${code}/node_modules/${name}`
    mkdirSync(link.slice(0, link.lastIndexOf('/')), { recursive: true })
    symlinkSync(`${name.includes('/') ? '../' : ''}../${m}`, link)
  }
  return { workspaces: workspaces.length, list: Object.keys(list).length, packages: got.packages, github: got.github, addons: got.addons, aliases: Object.values(list).filter(v => v.startsWith('npm:')).length, omit: JSON.parse(omitted?.list ?? '[]') }
}
const root = rooted ? writeRoot() : null

// The release, composed by haicc's download (bin/haicc-sources, download
// <org>): with --refresh, or no organisation's manifest there (a fresh
// container); haicc's packages ($HAICC_HOME/packages, sources/haicc/
// packages) written first, the packages of sources.json (a clone whose
// package.json carries a package's fields), sorted; each organisation
// among them downloaded, each package from its own latest release, one
// with none skipped (said on stderr).
const releaseDir = `${sources}/release`
const anyManifest = () => existsSync(releaseDir) && readdirSync(releaseDir).some(o => existsSync(`${releaseDir}/${o}/manifest.json`))
let release = null
if (refresh || !anyManifest()) {
  const packages = listedPackages(code, listed)
  writeFileSync(`${sources}/haicc/packages`, '# packages: written by engineering-cpi\'s scripts/sources.js, from scripts/sources.json\n' + packages.map(p => `${p}\n`).join(''))
  const orgs = [...new Set(packages.map(p => p.split('/')[0]))]
  // its lines (fetched, there, skipped) said on stderr: the line here the answer
  for (const org of orgs) console.error(run(`${sources}/bin/haicc`, ['sources', 'download', org], { stderr: 'inherit' }))
  release = { packages: packages.length, orgs, composed: Object.fromEntries(orgs.map(o => [o, existsSync(`${releaseDir}/${o}/manifest.json`) ? Object.keys(readJson(`${releaseDir}/${o}/manifest.json`).packages).length : 0])) }
}

console.log(JSON.stringify({
  code: { repositories: listed.length, cloned: cloned.length, fetched: fetched.sort(), removed: unlisted, active },
  refresh,
  root,
  release,
  bare: Bare.version
}))
