// Sources, after sources.sh: sources/code/ brought to sources.json's
// repositories, the root written over them, and what it all is, one line of
// JSON. Run by sources.sh on haicc's Bare; again, nothing new is fetched.
//   code/   each repository cloned shallow, whole (a clone left sparse by
//           an earlier run widened); a clone there fetched to its default
//           branch, the remote's HEAD (git ls-remote --symref; a fetch never
//           sets origin/HEAD), checked out under that branch's name; a
//           clone with local changes stops it, named (never reset); a clone
//           not listed (an <org>/<repo> folder with a .git) removed, said;
//           one with local changes stops it, named, before anything is
//           fetched or removed. The organisation folders kept, emptied or
//           not (the root reads code/pear-full-square/).
//   root    from the active haiccing packages that carry a
//           modules/third-party.json, merged: a version, an alias or an
//           omission differing between two stops it, naming them.
//           code/package.json: workspaces, the pear-full-square clones with
//           a package.json, but those carried as third-party code;
//           dependencies, the npm: aliases; assemble.omit, what they omitted.
//           code/node_modules/: the third-party code from npm and GitHub, the
//           .bare builds from the release's addons (lib/third-party.js); our
//           modules linked by name (node_modules/<name> ->
//           ../pear-full-square/<m>). code/package-lock.json, from the
//           third-party.json.
//   release sources/release/, written by haicc (sources.sh): counted here.
//   bare <cpi>/scripts/sources.js [--fetched=<org>/<repo>...]
//     --fetched  fetched already, by sources.sh (base-linux-haicc), counted
//                with those fetched here; cloned by it, not counted
import process from 'bare-process'
import { writeFileSync, existsSync, readdirSync, mkdirSync, symlinkSync } from 'bare-fs'
import { spawn } from 'bare-subprocess'
import { run, read } from './lib/run.js'
import { cpi, sources, readJson } from './lib/sources.js'
import { thirdParty } from './lib/third-party.js'

const code = `${sources}/code`
const listed = readJson(`${cpi}/scripts/sources.json`).code
const git = (dir, ...args) => run('git', ['-C', dir, ...args])
const fail = (why) => { console.error(why); process.exit(1) }
// Its own, not base-engineering-platform's: the platform's clone and
// code/node_modules/, which its import needs, come later in this run.
const isActive = dir => existsSync(`${dir}/package.json`) && readJson(`${dir}/package.json`).status === 'active'
const carries = dir => existsSync(`${dir}/modules/third-party.json`)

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

// The clones not listed: every <org>/<repo> folder with a .git (not
// node_modules/, nor a file); code/ not there yet, none.
const unlisted = (existsSync(code) ? readdirSync(code, { withFileTypes: true }) : []).filter(o => o.isDirectory() && o.name !== 'node_modules').flatMap(o => readdirSync(`${code}/${o.name}`).map(r => `${o.name}/${r}`))
  .filter(r => existsSync(`${code}/${r}/.git`) && !listed.includes(r)).sort()

// What a clone is to become, said before the network is used: a clone with
// local changes, listed or not, stops it.
for (const repo of listed) {
  const dir = `${code}/${repo}`
  if (existsSync(`${dir}/.git`) && git(dir, 'status', '--porcelain')) fail(`${repo}: local changes in ${dir}; nothing fetched`)
}
for (const repo of unlisted) {
  const dir = `${code}/${repo}`
  if (git(dir, 'status', '--porcelain')) fail(`${repo}: not listed, local changes in ${dir}; nothing fetched, nothing removed`)
}

// Each repository, a few at a time: cloned, or fetched to its default branch.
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

// The root, from the active packages' third-party.json.
const active = listed.filter(r => r.startsWith('haiccing/') && isActive(`${code}/${r}`) && carries(`${code}/${r}`)).sort()
const third = new Map() // name -> { entry, from }
const aliases = {}
let omitted = null
for (const pkg of active) {
  const tp = readJson(`${code}/${pkg}/modules/third-party.json`)
  const om = JSON.stringify([...tp.omitted].sort())
  if (omitted !== null && om !== omitted.list) fail(`omitted differs: ${omitted.from} ${omitted.list}, ${pkg} ${om}`)
  omitted ??= { list: om, from: pkg }
  for (const e of tp.modules) {
    const had = third.get(e.name)
    if (had && had.entry.version !== e.version) fail(`${e.name}: ${had.from} ${had.entry.version}, ${pkg} ${e.version}`)
    if (!had) third.set(e.name, { entry: e, from: pkg })
    // an alias: the tarball another name's (fs from bare-node-fs)
    const real = /^https:\/\/registry\.npmjs\.org\/(.+)\/-\//.exec(e.resolved || '')?.[1]
    if (real && real !== e.name) {
      const spec = `npm:${real}@${e.version}`
      if (aliases[e.name] && aliases[e.name] !== spec) fail(`${e.name}: aliases ${aliases[e.name]}, ${spec} (${pkg})`)
      aliases[e.name] = spec
    }
  }
}
// our modules: the pear-full-square clones with a package.json, but those the
// active packages carry as third-party code (p2p-git: at its commit, as
// third-party.json names it, not built from its clone)
const workspaces = readdirSync(`${code}/pear-full-square`).sort().map(m => `pear-full-square/${m}`)
  .filter(m => listed.includes(m) && existsSync(`${code}/${m}/package.json`) && !third.has(readJson(`${code}/${m}/package.json`).name))
const sorted = o => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a < b ? -1 : 1))
writeFileSync(`${code}/package.json`, JSON.stringify({
  name: 'cpi-sources-code',
  private: true,
  description: 'Written by engineering-cpi\'s scripts/sources.js: the root the builder and the Platform State Report read.',
  workspaces,
  dependencies: sorted(aliases),
  assemble: { omit: JSON.parse(omitted?.list ?? '[]') }
}, null, 2) + '\n')
const lock = { name: 'cpi-sources-code', lockfileVersion: 3, requires: true, packages: { '': { name: 'cpi-sources-code', workspaces } } }
for (const [name, { entry }] of [...third].sort(([a], [b]) => a < b ? -1 : 1)) {
  const { version, resolved, integrity, license } = entry
  lock.packages[`node_modules/${name}`] = { version, resolved, integrity, license }
}
writeFileSync(`${code}/package-lock.json`, JSON.stringify(lock, null, 2) + '\n')
// node_modules: the third-party code (lib/third-party.js), then our modules
// linked by name
run('rm', ['-rf', `${code}/node_modules`])
mkdirSync(`${code}/node_modules`, { recursive: true })
let got
try {
  got = thirdParty([...third.values()].map(({ entry }) => entry).sort((a, b) => a.name < b.name ? -1 : 1), { code, sources })
} catch (e) { fail(e.message) }
for (const m of workspaces) {
  const name = readJson(`${code}/${m}/package.json`).name
  const link = `${code}/node_modules/${name}`
  mkdirSync(link.slice(0, link.lastIndexOf('/')), { recursive: true })
  symlinkSync(`${name.includes('/') ? '../' : ''}../${m}`, link)
}

const manifest = `${sources}/release/haiccing/manifest.json`
const release = existsSync(manifest) ? Object.keys(readJson(manifest).packages).length : 0
console.log(JSON.stringify({
  code: { repositories: listed.length, cloned: cloned.length, fetched: fetched.sort(), removed: unlisted, active },
  root: { workspaces: workspaces.length, third: third.size, fetched: got.fetched, cached: got.cached, github: got.github, addons: got.addons, aliases: Object.keys(aliases).length, omit: JSON.parse(omitted?.list ?? '[]') },
  release: { packages: release },
  bare: Bare.version
}))
