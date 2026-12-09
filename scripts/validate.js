// Validate: a package's bundle, its content checked against what it was
// built from. One line of JSON; a difference fails it (exit 1), named.
//   modules   every module repository extracted from the bundle
//             (/modules/<org>/<module>/) against its clone in
//             sources/code/<org>/<module> (its tracked files): missing,
//             extra, changed
//   third     every third-party file the bundle holds
//             (/modules/node_modules/<m>/...) against the root's
//             (sources/code/node_modules/): missing, changed; an omitted
//             module's stub (the root's assemble.omit) left out
//   release   the bundle against its package's release in sources/release/
//             (lib/compare.js, test reports left out): added, removed,
//             changed, resolutions; its addons against the release's
//   bare <cpi>/scripts/validate.js <bundle file>
//     the package: <org> the bundle's folder's name, <package> its file's
import process from 'bare-process'
import { readFileSync, existsSync } from 'bare-fs'
import Bundle from 'bare-bundle'
import { run } from './lib/run.js'
import { sources, entriesOf, bundleOf, builder } from './lib/sources.js'
import { compare } from './lib/compare.js'

const file = process.argv[2]
if (!file || !file.endsWith('.bundle') || !existsSync(file)) { console.error('bare <cpi>/scripts/validate.js <bundle file>'); process.exit(2) }
const parts = file.replace(/\.bundle$/, '').split('/')
const name = `${parts.at(-2)}/${parts.at(-1)}`
const code = `${sources}/code`
const b = Bundle.from(readFileSync(file))
const { isReport } = await import(`${builder}/package-bundle.js`)
const same = (path, bytes) => existsSync(path) && Buffer.compare(readFileSync(path), bytes) === 0

// modules: each of ours, its repository as is
const files = Object.keys(b.files)
const ours = new Map()
for (const k of files) {
  const m = /^\/modules\/([^/]+)\/([^/]+)\/(.+)$/.exec(k)
  if (!m || m[1] === 'node_modules') continue
  const mod = `${m[1]}/${m[2]}`
  if (!ours.has(mod)) ours.set(mod, [])
  ours.get(mod).push(m[3])
}
const modules = {}
for (const [mod, inBundle] of [...ours].sort()) {
  const dir = `${code}/${mod}`
  if (!existsSync(`${dir}/.git`)) { modules[mod] = { clone: false }; continue }
  const tracked = run('git', ['-C', dir, 'ls-files']).split('\n').filter(Boolean)
  const have = new Set(inBundle)
  const r = {
    missing: tracked.filter(f => !have.has(f)),
    extra: inBundle.filter(f => !tracked.includes(f)).sort(),
    changed: inBundle.filter(f => tracked.includes(f) && !same(`${dir}/${f}`, b.read(`/modules/${mod}/${f}`))).sort()
  }
  if (r.missing.length || r.extra.length || r.changed.length) modules[mod] = r
}

// third: each third-party file, the root's
const third = { missing: [], changed: [] }
const omit = JSON.parse(readFileSync(`${code}/package.json`, 'utf8')).assemble?.omit || []
const omitted = k => omit.some(o => k.startsWith(`/modules/node_modules/${o}/`))
for (const k of files.filter(k => k.startsWith('/modules/node_modules/') && !omitted(k))) {
  const at = `${code}/node_modules/${k.slice('/modules/node_modules/'.length)}`
  if (!existsSync(at)) third.missing.push(k)
  else if (!same(at, b.read(k))) third.changed.push(k)
}

// release: its package's, as released
const org = name.split('/')[0]
const released = entriesOf(`${sources}/release`, org)[name]
let release = null
if (released) {
  const rel = bundleOf(`${sources}/release`, released)
  release = compare(rel, b, { skip: isReport })
  const addons = x => JSON.stringify([...new Set(Object.values(x.resolutions).flatMap(m => Object.values(m || {})).flatMap(v => v?.addon ? Object.values(v.addon) : []))].sort())
  release.addons = addons(rel) !== addons(b)
}

const ok = !Object.keys(modules).length && !third.missing.length && !third.changed.length &&
  (!release || (!release.added.length && !release.removed.length && !release.changed.length && !release.resolutions && !release.addons))
console.log(JSON.stringify({ package: name, ok, modules, third, release: release ?? 'not released' }))
process.exit(ok ? 0 : 1)
