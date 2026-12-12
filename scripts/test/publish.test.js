// publish.js <org> and its --drop, on a scratch CPI of its own: these
// scripts copied, a stand-in sources.sh (exit 0), its own
// sources/release/haiccing/ (a manifest of three packages, their bundles
// and addons; never the real one, nor test/cpi.js's links to it), a
// stand-in gh first on PATH, each call's arguments recorded, release view
// answering from the tags it made, release create keeping a copy of each
// file it is given. Usage refused (--drop with a package, without a value,
// a value not a bare name, twice), nothing run. The drop's dry run: the
// tag the new manifest's, the bundle naming the dropped package listed,
// nothing created, gh only asked whether the tag is there. The drop: gh's
// create given the tag and the files, the manifest without the entry, its
// bundle not carried, its own addon not, a shared one and the others' kept;
// run again, the tag there, nothing made. The manifest without the entry
// (as downloaded once the drop is released): nothing done, said so, gh not
// called. <org> alone, its tag the manifest file's. Every temporary folder
// removed. Exit 0 passed, 1 not, each failure a line.
//   bare test/publish.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync, readdirSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { SCRIPTS } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/publish-test-`)
const sh = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${String(r.stderr).trim()}`)
  return String(r.stdout).trim()
}
const sha256 = f => sh('sha256sum', [f]).split(' ')[0]
const text = manifest => JSON.stringify(manifest, null, 2) + '\n'
const shaOfText = t => { writeFileSync(`${root}/sha`, t); return sha256(`${root}/sha`) }

try {
  // The stand-in gh: its calls recorded, a line each; release view: the
  // tags it made; release create: the tag made, each file given copied.
  const bin = `${root}/bin`
  mkdirSync(bin)
  writeFileSync(`${bin}/gh`, [
    '#!/bin/sh',
    'echo "$*" >> "$GH_LOG"',
    'case "$1 $2" in',
    '  "release view") [ -f "$GH_TAGS" ] && grep -qx "$3" "$GH_TAGS"; exit $? ;;',
    '  "release create") d="$GH_MADE/$3"; mkdir -p "$d"; for a; do [ -f "$a" ] && cp "$a" "$d/"; done; echo "$3" >> "$GH_TAGS"; exit 0 ;;',
    'esac',
    'exit 1',
    ''
  ].join('\n'))
  sh('chmod', ['+x', `${bin}/gh`])
  const log = `${root}/gh.log`
  const made = `${root}/made`
  const tmp = `${root}/tmp`
  mkdirSync(tmp)
  const env = {
    ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])),
    PATH: `${bin}:${process.env.PATH}`,
    GH_LOG: log,
    GH_TAGS: `${root}/gh.tags`,
    GH_MADE: made,
    TMPDIR: tmp
  }
  const calls = () => existsSync(log) ? readFileSync(log, 'utf8').split('\n').filter(Boolean) : []

  // The scratch CPI: these scripts, sources.sh a stand-in; its release.
  const cpi = `${root}/cpi`
  mkdirSync(cpi)
  sh('cp', ['-a', SCRIPTS, `${cpi}/scripts`])
  writeFileSync(`${cpi}/scripts/sources.sh`, 'exit 0\n')
  const release = `${cpi}/sources/release`
  mkdirSync(`${release}/haiccing`, { recursive: true })
  mkdirSync(`${release}/addons`)
  const addon = content => {
    writeFileSync(`${root}/addon`, content)
    const a = sha256(`${root}/addon`)
    writeFileSync(`${release}/addons/${a}`, content)
    return a
  }
  const shared = addon('shared addon\n')
  const twosOwn = addon('base-two\'s own addon\n')
  const threesOwn = addon('base-three\'s own addon\n')
  const entry = (pkg, bytes, addons) => {
    const file = `haiccing/${pkg}.bundle`
    writeFileSync(`${release}/${file}`, bytes)
    return { file, sha256: sha256(`${release}/${file}`), addons }
  }
  const manifest = {
    packages: {
      'haiccing/base-one': entry('base-one', 'bundle one, naming haiccing/base-three only\n', [shared]),
      'haiccing/base-three': entry('base-three', 'bundle three: deploys haiccing/base-two\n', [shared, threesOwn]),
      'haiccing/base-two': entry('base-two', 'bundle two, haiccing/base-two itself\n', [shared, twosOwn])
    },
    depends: []
  }
  writeFileSync(`${release}/haiccing/manifest.json`, text(manifest))
  const without = { packages: { 'haiccing/base-one': manifest.packages['haiccing/base-one'], 'haiccing/base-three': manifest.packages['haiccing/base-three'] }, depends: [] }
  const tag = `haiccing-${shaOfText(text(without)).slice(0, 7)}`

  const publish = (...args) => {
    const r = spawnSync(process.execPath, [`${cpi}/scripts/publish.js`, ...args], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    let json = null
    try { json = JSON.parse(out) } catch {}
    return { status: r.status, json, out, err: String(r.stderr).trim() }
  }
  const leftover = what => eq(`${what}: temporary folders removed`, readdirSync(tmp), [])

  // Usage: refused, nothing run.
  for (const args of [['haiccing/base-two', '--drop=base-two'], ['haiccing', '--drop'], ['haiccing', '--drop='], ['haiccing', '--drop=haiccing/base-two'], ['haiccing', '--drop', 'base-two'], ['haiccing', '--drop=base-two', '--drop=base-one']]) {
    const r = publish(...args)
    eq(`usage ${args.join(' ')}: exit`, r.status, 2)
    eq(`usage ${args.join(' ')}: said`, r.err.includes('--drop=<package>'), true)
  }
  eq('usage: gh not called', calls(), [])

  // The drop's dry run: nothing created.
  const dry = publish('haiccing', '--drop=base-two', '--dry-run')
  eq('dry run: exit', dry.status, 0)
  eq('dry run: answer', dry.json, { org: 'haiccing', dry: true, repo: 'haiccing/base-docs-haicc', tag, packages: 2, drop: 'haiccing/base-two', namedBy: ['haiccing/base-three'], there: false, done: false })
  eq('dry run: gh asked only', calls(), [`release view ${tag} -R haiccing/base-docs-haicc`])
  eq('dry run: nothing created', existsSync(made), false)
  eq('dry run: the release on disk unchanged', readFileSync(`${release}/haiccing/manifest.json`, 'utf8'), text(manifest))
  leftover('dry run')

  // The drop: created, the manifest without the entry.
  const run = publish('haiccing', '--drop=base-two')
  eq('drop: exit', run.status, 0)
  eq('drop: answer', run.json, { org: 'haiccing', dry: false, repo: 'haiccing/base-docs-haicc', tag, packages: 2, drop: 'haiccing/base-two', namedBy: ['haiccing/base-three'], there: false, done: true })
  const create = calls().filter(c => c.startsWith('release create'))
  eq('drop: one create', create.length, 1)
  eq('drop: create, tag and repo', (create[0] || '').startsWith(`release create ${tag} -R haiccing/base-docs-haicc --target main --latest --title ${tag} --notes haiccing's packages, haiccing/base-two dropped`), true)
  eq('drop: files given', existsSync(`${made}/${tag}`) ? readdirSync(`${made}/${tag}`).sort() : null, ['addons.tar', 'base-one.bundle', 'base-three.bundle', 'manifest.json'])
  if (existsSync(`${made}/${tag}/manifest.json`)) {
    eq('drop: the manifest without the entry', readFileSync(`${made}/${tag}/manifest.json`, 'utf8'), text(without))
    eq('drop: its sha256 the tag\'s', sha256(`${made}/${tag}/manifest.json`).slice(0, 7), tag.slice('haiccing-'.length))
    eq('drop: the bundles as released', ['base-one', 'base-three'].map(p => sha256(`${made}/${tag}/${p}.bundle`)), [manifest.packages['haiccing/base-one'].sha256, manifest.packages['haiccing/base-three'].sha256])
    eq('drop: the addons, its own not carried', sh('tar', ['-tf', `${made}/${tag}/addons.tar`]).split('\n').filter(f => !f.endsWith('/')).sort(), [`addons/${shared}`, `addons/${threesOwn}`].sort())
  }
  leftover('drop')

  // Run again, the release there: nothing made.
  const again = publish('haiccing', '--drop=base-two')
  eq('again: answer', again.json && [again.json.there, again.json.done], [true, true])
  eq('again: no second create', calls().filter(c => c.startsWith('release create')).length, 1)

  // Once downloaded, the manifest without it: nothing done, said so.
  writeFileSync(`${release}/haiccing/manifest.json`, text(without))
  const before = calls().length
  const rerun = publish('haiccing', '--drop=base-two')
  eq('rerun: exit', rerun.status, 0)
  eq('rerun: said', rerun.json && [rerun.json.drop, rerun.json.inManifest, rerun.json.done], ['haiccing/base-two', false, false])
  eq('rerun: gh not called', calls().length, before)
  leftover('rerun')

  // <org> alone: its tag the manifest file's, as before.
  const org = publish('haiccing', '--dry-run')
  eq('org: answer', org.json, { org: 'haiccing', dry: true, repo: 'haiccing/base-docs-haicc', tag: `haiccing-${sha256(`${release}/haiccing/manifest.json`).slice(0, 7)}`, packages: 2, there: true, done: true })
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `publish: ${failures.length} failed` : 'publish: ok')
if (failures.length) Bare.exit(1)
