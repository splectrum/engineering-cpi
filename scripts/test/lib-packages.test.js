// lib/packages.js on its own, on a stand-in root, a scratch folder: its
// organisations, the folders holding packages (an entry carrying signoff,
// docs or template: haiccing, splectral, myctral), not those holding none
// (pear-full-square's modules, bare-for-pear's third-party code, an empty
// folder), nor node_modules/ nor a file; a package's list, none without
// one; whether a folder is active; the active packages, each
// organisation's sorted, a dormant one and a module left out, a keep given;
// the platforms, a sources folder's haicc pins', in their order; the listed
// packages (any status, sorted; a module, third-party code, one not cloned,
// one not listed left out).
// Exit 0 passed, 1 not, each failure a line.
//   bare test/lib-packages.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, mkdtempSync, rmSync, mkdirSync } from 'bare-fs'
import { orgsOf, listOf, isActive, packagesHere, platformsOf, listedPackages } from '../lib/packages.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

const write = (dir, files) => { for (const [p, t] of Object.entries(files)) { mkdirSync(`${dir}/${p}`.slice(0, `${dir}/${p}`.lastIndexOf('/')), { recursive: true }); writeFileSync(`${dir}/${p}`, typeof t === 'string' ? t : JSON.stringify(t)) } }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/lib-packages-test-`)
try {
  write(root, {
    'haiccing/base-b/package.json': { name: 'base-b', status: 'active', signoff: {} },
    'haiccing/base-a/package.json': { name: 'base-a', status: 'active', signoff: {} },
    'haiccing/base-a/mrepo/packages/.layer.json': { packages: ['haiccing/base-b', 'haiccing/base-a'] },
    'haiccing/base-c/package.json': { name: 'base-c', status: 'dormant', signoff: {} },
    'haiccing/base-c/mrepo/packages/.layer.json': {},
    'haiccing/notes.txt': 'not a package\n',
    'splectral/splectral-docs/package.json': { name: 'splectral-docs', status: 'active', docs: true },
    'myctral/myctral-x/package.json': { name: 'myctral-x', status: 'planned', template: 'haiccing/base-docs-package' },
    'pear-full-square/base-m/package.json': { name: 'base-m', status: 'active' },
    'bare-for-pear/avsc/package.json': { name: 'avsc', version: '1.0.0' },
    'node_modules/base-m/package.json': { name: 'base-m', signoff: {} },
    'package.json': { name: 'root', workspaces: [] },
    'sources/haicc/pins': "# pins: a stand-in\nBARE_PLATFORMS='linux-x64 darwin-arm64'\nBARE_linux_x64_FILE=x.tgz\n"
  })
  mkdirSync(`${root}/other`)

  eq('the organisations', orgsOf(root), ['haiccing', 'myctral', 'splectral'])
  eq('a list', listOf(root, 'haiccing/base-a'), ['haiccing/base-b', 'haiccing/base-a'])
  eq('a list without packages', listOf(root, 'haiccing/base-c'), [])
  eq('no list', listOf(root, 'haiccing/base-b'), [])
  eq('active', [isActive(`${root}/haiccing/base-a`), isActive(`${root}/haiccing/base-c`), isActive(`${root}/myctral/myctral-x`), isActive(`${root}/other`)], [true, false, false, false])
  eq('the active packages', packagesHere(root), ['haiccing/base-a', 'haiccing/base-b', 'splectral/splectral-docs'])
  eq('the active packages, an organisation\'s', packagesHere(root, o => o === 'haiccing'), ['haiccing/base-a', 'haiccing/base-b'])
  eq('the platforms, the pins\', in their order', platformsOf(`${root}/sources`), ['linux-x64', 'darwin-arm64'])
  eq('the active packages, by their package.json', packagesHere(root, (o, p, pj) => pj.docs === true), ['splectral/splectral-docs'])
  eq('the listed packages: any status, sorted; a module, third-party code, one not cloned, one not listed left out', listedPackages(root, ['myctral/myctral-x', 'haiccing/base-c', 'pear-full-square/base-m', 'bare-for-pear/avsc', 'haiccing/base-gone', 'haiccing/base-a']), ['haiccing/base-a', 'haiccing/base-c', 'myctral/myctral-x'])
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `lib-packages: ${failures.length} failed` : 'lib-packages: ok')
if (failures.length) Bare.exit(1)
