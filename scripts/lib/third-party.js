// The root's third-party code (sources/code/node_modules/; a task's changed
// entries, the workspace's: lib/prerelease.js), from the packages'
// modules/third-party.json, never from a package's copy (the repositories
// carry none):
//   an npm entry   its tarball, cached in sources/npm/<name>/<file> (the
//                  registry's path without /-/; an alias by its real
//                  tarball), checked against its integrity (sha512)
//                  whenever used; fetched only when not there or not holding
//   a GitHub entry (git+ssh://git@github.com/<org>/<repo>.git#<commit>)
//                  its commit, the id it is checked by, fetched over https
//                  into a cache repository, sources/npm/github/<org>/<repo>
//                  (fetched only when not there), archived from it; then
//                  what npm would pack: its package.json's files, else the
//                  folders of its main and types; package.json, README,
//                  LICENSE, NOTICE always
//   every entry    what upstream carries beside the code left out, but what
//                  its files names: prebuilds/ whole; test/, tests/,
//                  __tests__/, .bin anywhere; docs, website, benchmarks,
//                  CI, lockfiles and dotfiles at its top; .node builds
//                  anywhere
//   the .bare      each module whose tarball had linux prebuilds: its
//                  builds from CPI's haicc install (sources/release/addons/
//                  <sha256>), which hash is which read from the release
//                  bundles' resolutions (a file of /modules/node_modules/<m>/,
//                  its addon.x64|arm64), the bundle's <m> the same version; put
//                  at prebuilds/linux-<arch>/<file>, its sha256 checked. One
//                  not found stops it, named
//   thirdParty(entries, { code, sources, stage }) -> { fetched, cached, github, addons }
//     entries: [{ name, version, resolved, integrity }]
//     code: the root whose node_modules/ they go into (sources/code, or a
//     task's workspace: lib/prerelease.js); sources: the cache's (npm/) and
//     the release's; stage: the staging folder, on code's filesystem (a
//     rename into node_modules/), emptied before and removed after;
//     <sources>/.third-party.tmp by default
//   githubOf(resolved) -> a GitHub entry's { repo: '<org>/<repo>', commit },
//     else null: the one parse of a GitHub entry's resolved, shared (lib/info.js:
//     the own third-party repositories, the root lockfile's GitHub entries)
import { existsSync, readdirSync, readFileSync, mkdirSync, rmSync, renameSync, copyFileSync, statSync } from 'bare-fs'
import Bundle from 'bare-bundle'
import { spawnSync } from 'bare-subprocess'
import { run } from './run.js'

const ARCHS = ['x64', 'arm64']
const TOP = ['docs', 'doc', 'website', 'benchmark', 'benchmarks', 'bench', 'example', 'examples', '.github', '.circleci', 'coverage',
  'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'npm-shrinkwrap.json', 'azure-pipelines.yml', '.travis.yml', 'appveyor.yml', '.gitlab-ci.yml']
const ANY = ['test', 'tests', '__tests__', '.bin']
const ALWAYS = /^(package\.json|readme(\..*)?|licen[cs]e(\..*)?|notice(\..*)?)$/i

export function githubOf (resolved) {
  const gh = /^git\+(?:ssh:\/\/git@|https:\/\/)github\.com[/:](.+?)(?:\.git)?#([0-9a-f]{40})$/.exec(resolved || '')
  return gh && { repo: gh[1], commit: gh[2] }
}

const hashOf = (algo, file) => run(`${algo}sum`, [file]).split(' ')[0]
const integrityOf = file => 'sha512-' + Buffer.from(hashOf('sha512', file), 'hex').toString('base64')

// Every path under a folder, relative, folders included.
function walkAll (dir) {
  const out = []
  const go = rel => {
    for (const n of readdirSync(rel ? `${dir}/${rel}` : dir)) {
      const r = rel ? `${rel}/${n}` : n
      out.push(r)
      if (statSync(`${dir}/${r}`).isDirectory()) go(r)
    }
  }
  go('')
  return out
}

// What was cleaned left out of a module's folder; its linux prebuilds' file
// names returned ({ x64, arm64 }) before prebuilds/ goes.
function strip (dir, files = []) {
  const linux = {}
  for (const a of ARCHS) {
    const p = `${dir}/prebuilds/linux-${a}`
    const bare = existsSync(p) ? readdirSync(p).filter(f => f.endsWith('.bare')) : []
    if (bare.length) linux[a] = bare[0]
  }
  rmSync(`${dir}/prebuilds`, { recursive: true, force: true })
  const named = r => files.some(f => f === r || r.startsWith(`${f}/`))
  for (const t of [...TOP, ...readdirSync(dir).filter(n => n.startsWith('.'))]) if (!named(t)) rmSync(`${dir}/${t}`, { recursive: true, force: true })
  for (const r of walkAll(dir).sort((x, y) => y.length - x.length)) {
    const base = r.split('/').at(-1)
    if (!existsSync(`${dir}/${r}`) || named(r)) continue
    if (ANY.includes(base) || base.endsWith('.node')) rmSync(`${dir}/${r}`, { recursive: true, force: true })
  }
  return linux
}

// A GitHub entry's files as npm would pack them: its files, else the
// folders of its main and types; package.json, README, LICENSE, NOTICE
// always. -> the names kept.
function packFiles (dir) {
  const pj = JSON.parse(readFileSync(`${dir}/package.json`, 'utf8'))
  const top = f => f.replace(/^\.\//, '').replace(/\/$/, '').split('/')[0]
  const keep = Array.isArray(pj.files)
    ? [...pj.files, pj.main].filter(Boolean).map(f => f.replace(/^\.\//, '').replace(/\/$/, ''))
    : [pj.main || 'index.js', pj.types || pj.typings].filter(Boolean).map(top)
  for (const n of readdirSync(dir)) {
    if (ALWAYS.test(n) || keep.some(k => k === n || k.startsWith(`${n}/`))) continue
    rmSync(`${dir}/${n}`, { recursive: true, force: true })
  }
  return keep
}

// Which addon hash is which module's, per arch, from the release bundles:
// name -> [{ version, x64, arm64 }].
function addonsOf (release) {
  const found = new Map()
  const dir = `${release}/haiccing`
  if (!existsSync(dir)) return found
  for (const f of readdirSync(dir).filter(f => f.endsWith('.bundle'))) {
    const b = Bundle.from(readFileSync(`${dir}/${f}`))
    for (const [from, map] of Object.entries(b.resolutions)) {
      const m = /^\/modules\/node_modules\/((?:@[^/]+\/)?[^/]+)\//.exec(from)
      const addon = Object.values(map || {}).find(v => v && typeof v === 'object' && v.addon)?.addon
      if (!m || !addon) continue
      const pj = `/modules/node_modules/${m[1]}/package.json`
      if (!b.exists(pj)) continue
      const version = JSON.parse(b.read(pj).toString()).version
      const hashes = Object.fromEntries(ARCHS.filter(a => addon[a]).map(a => [a, addon[a].split('/').at(-1)]))
      const list = found.get(m[1]) || []
      if (!list.some(e => e.version === version)) list.push({ version, ...hashes })
      found.set(m[1], list)
    }
  }
  return found
}

export function thirdParty (entries, { code, sources, stage = `${sources}/.third-party.tmp` }) {
  const fail = why => { throw new Error(why) }
  const nm = `${code}/node_modules`
  const npm = `${sources}/npm`
  const addons = `${sources}/release/addons`
  // beside node_modules/: a rename into it stays on one filesystem
  const tmp = stage
  rmSync(tmp, { recursive: true, force: true })
  mkdirSync(tmp, { recursive: true })
  try { return place(entries, { nm, npm, addons, tmp, sources, fail }) } finally { rmSync(tmp, { recursive: true, force: true }) }
}

function place (entries, { nm, npm, addons, tmp, sources, fail }) {
  const out = { fetched: 0, cached: 0, github: [], addons: 0 }
  const bare = new Map() // name -> { version, linux }
  for (const e of entries) {
    const to = `${nm}/${e.name}`
    mkdirSync(to.slice(0, to.lastIndexOf('/')), { recursive: true })
    const gh = githubOf(e.resolved)
    let files = []
    if (gh) {
      const repo = `${npm}/github/${gh.repo}`
      if (!existsSync(repo)) run('git', ['init', '-q', '--bare', repo])
      const have = spawnSync('git', ['-C', repo, 'cat-file', '-e', `${gh.commit}^{commit}`]).status === 0
      if (!have) { run('git', ['-C', repo, 'fetch', '-q', '--depth', '1', `https://github.com/${gh.repo}`, gh.commit]); out.fetched++ } else out.cached++
      const at = `${tmp}/gh-${out.github.length}`
      mkdirSync(at, { recursive: true })
      run('git', ['-C', repo, 'archive', '-o', `${at}.tar`, gh.commit])
      run('tar', ['-xf', `${at}.tar`, '-C', at])
      files = packFiles(at)
      renameSync(at, to)
      out.github.push(`${e.name}@${gh.commit.slice(0, 7)}`)
    } else {
      const url = /^https:\/\/registry\.npmjs\.org\/(.+)$/.exec(e.resolved || '') || fail(`${e.name}@${e.version}: not from npm nor GitHub (${e.resolved})`)
      if (!e.integrity?.startsWith('sha512-')) fail(`${e.name}@${e.version}: no sha512 integrity`)
      const tgz = `${npm}/${url[1].replace('/-/', '/')}`
      if (existsSync(tgz) && integrityOf(tgz) === e.integrity) out.cached++
      else {
        mkdirSync(tgz.slice(0, tgz.lastIndexOf('/')), { recursive: true })
        run('curl', ['-fsSL', '-o', `${tgz}.part`, e.resolved])
        if (integrityOf(`${tgz}.part`) !== e.integrity) { rmSync(`${tgz}.part`); fail(`${e.name}@${e.version}: not as its integrity says: ${e.resolved}`) }
        renameSync(`${tgz}.part`, tgz)
        out.fetched++
      }
      mkdirSync(to, { recursive: true })
      run('tar', ['-xzf', tgz, '-C', to, '--strip-components=1', '--no-same-owner'])
    }
    const linux = strip(to, files)
    if (Object.keys(linux).length) bare.set(e.name, { version: e.version, linux })
  }
  if (bare.size) {
    const known = addonsOf(`${sources}/release`)
    for (const [name, { version, linux }] of bare) {
      const rec = (known.get(name) || []).find(r => r.version === version)
      if (!rec) fail(`${name}@${version}: linux prebuilds, no release bundle naming its addons at that version`)
      for (const [arch, file] of Object.entries(linux)) {
        const hash = rec[arch] || fail(`${name}@${version}: no ${arch} addon in the release bundles`)
        const src = `${addons}/${hash}`
        if (!existsSync(src) || hashOf('sha256', src) !== hash) fail(`${name}@${version}: addon ${hash} not in ${addons} or not as named`)
        mkdirSync(`${nm}/${name}/prebuilds/linux-${arch}`, { recursive: true })
        copyFileSync(src, `${nm}/${name}/prebuilds/linux-${arch}/${file}`)
        out.addons++
      }
    }
  }
  return out
}
