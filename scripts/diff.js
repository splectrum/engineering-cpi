// Diff: a package's build in sources/build/ against the latest published
// release in sources/release/, what is not yet released. One line of JSON,
// { package, state, added, removed, changed, resolutions, addons }; state:
//   same       the same content (base-package-builder's contentOf)
//   differs    the files added, removed and changed (test reports left out,
//              as the content leaves them out), the resolutions or addons
//   new        built, not in the release
//   not built  not in sources/build/
// A manifest entry's commit is read as a release tag only. A build into
// sources/build/ is made from an export of the clone, never the clone in place:
//   git -C sources/code/<org>/<package> archive HEAD | tar -x -C <scratch>/<org>/<package>
//   bare sources/code/pear-full-square/base-package-builder/package-bundle.js \
//     <scratch>/<org>/<package> --org=<org> --root=sources/code --out=sources/build
//   bare <cpi>/scripts/diff.js <org>/<package>
import process from 'bare-process'
import { sources, entriesOf, bundleOf, builder } from './lib/sources.js'

const name = process.argv[2]
if (!name || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name)) { console.error('bare <cpi>/scripts/diff.js <org>/<package>'); process.exit(2) }
const org = name.split('/')[0]
const { isReport } = await import(`${builder}/package-bundle.js`)
const built = entriesOf(`${sources}/build`, org)[name]
const released = entriesOf(`${sources}/release`, org)[name]
const out = { package: name, state: null, added: [], removed: [], changed: [], resolutions: false, addons: false }

if (!built) out.state = 'not built'
else if (!released) out.state = 'new'
else if (built.content === released.content) out.state = 'same'
else {
  const a = bundleOf(`${sources}/release`, released)
  const b = bundleOf(`${sources}/build`, built)
  const keys = x => Object.keys(x.files).filter(k => !isReport(k))
  const ka = new Set(keys(a))
  const kb = new Set(keys(b))
  out.added = [...kb].filter(k => !ka.has(k)).sort()
  out.removed = [...ka].filter(k => !kb.has(k)).sort()
  out.changed = [...kb].filter(k => ka.has(k) && Buffer.compare(a.read(k), b.read(k)) !== 0).sort()
  out.resolutions = JSON.stringify(a.resolutions) !== JSON.stringify(b.resolutions)
  out.addons = JSON.stringify([...released.addons].sort()) !== JSON.stringify([...built.addons].sort())
  out.state = 'differs'
}
console.log(JSON.stringify(out))
