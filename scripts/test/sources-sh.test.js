// sources.sh, with and without --refresh, on a scratch CPI of its own (these
// scripts copied, its own sources.json, an empty third-party list, and its
// own sources/: never the real one), GitHub's URLs read as a folder of bare
// repositories (git's url.<base>.insteadOf); no network. Its sources/
// filled with stand-ins: base-linux-haicc's clone (its origin a bare
// repository, its haicc-install.sh a stand-in recording its run), haicc's
// command (sources/bin/haicc, a stand-in recording each call), haicc's
// Bare (a link to the Bare running this), the release's manifest, the
// release link, the root (code/package.json, code/node_modules/), Bare
// linked as sources/bin/bare. sources/bin/bare gone: linked again to
// haicc's Bare, and it runs; with --refresh, linked there too.
// Without --refresh, a new commit on the origin waiting: nothing called,
// nothing fetched, every file, link and its bytes in sources/ as before
// (the clone's commit too), sources.js's line refresh false, its root null.
// Then haicc's Bare gone: the installer not run, the Bare downloaded and
// put in place (download bare, prereq). With --refresh:
// the clone fetched (the new commit), the installer run, the Bare
// downloaded, prereq run, the release composed by sources.js (here no
// package: none), the root written anew (sources.js given --refresh).
// haicc's own sources folder registered once (a stand-in sources.list
// naming it: not again). prereq's missing sources (the release not
// composed yet, exit 3) let through; Bare missing, or an exit 1 with no
// missing line, stopped, said. An argument other than --refresh refused,
// exit 2.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/sources-sh.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync, symlinkSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { SCRIPTS } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/sources-sh-test-`)
const env = {
  ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])),
  GIT_CONFIG_COUNT: '1',
  GIT_CONFIG_KEY_0: `url.file://${root}/origins/.insteadOf`,
  GIT_CONFIG_VALUE_0: 'https://github.com/',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.invalid'
}
const sh = (cwd, cmd, args) => {
  const r = spawnSync(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${String(r.stderr).trim()}`)
  return String(r.stdout).trim()
}
const git = (cwd, ...args) => sh(cwd, 'git', args)
const write = (dir, files) => { for (const [p, t] of Object.entries(files)) { mkdirSync(`${dir}/${p}`.slice(0, `${dir}/${p}`.lastIndexOf('/')), { recursive: true }); writeFileSync(`${dir}/${p}`, t) } }

try {
  const cpi = `${root}/cpi`
  const src = `${cpi}/sources`
  const calls = `${root}/calls`
  const LINUX = 'haiccing/base-linux-haicc'
  // base-linux-haicc's origin: its installer a stand-in recording its run.
  const work = `${root}/work/${LINUX}`
  git(root, 'init', '-q', '--bare', '-b', 'main', `${root}/origins/${LINUX}`)
  git(root, 'init', '-q', '-b', 'main', work)
  const commit = text => {
    write(work, { 'haicc-install.sh': `echo install >> "${calls}"\n`, 'README.md': text })
    git(work, 'add', '-A')
    git(work, 'commit', '-q', '-m', text.trim())
    git(work, 'push', '-q', `${root}/origins/${LINUX}`, 'main')
    return git(work, 'rev-parse', 'HEAD')
  }
  const first = commit('first\n')

  // The scratch CPI, its sources/ filled.
  mkdirSync(cpi)
  sh(root, 'cp', ['-a', SCRIPTS, `${cpi}/scripts`])
  writeFileSync(`${cpi}/scripts/sources.json`, JSON.stringify({ code: [LINUX] }, null, 2) + '\n')
  writeFileSync(`${cpi}/scripts/third-party.json`, JSON.stringify({ dependencies: {} }, null, 2) + '\n')
  git(root, 'clone', '-q', `https://github.com/${LINUX}`, `${src}/code/${LINUX}`)
  write(src, {
    'bin/haicc': `#!/bin/sh\necho "haicc $*" >> "${calls}"\n[ "$1 $2" = "sources link" ] && echo "folder:$3" >> "$HAICC_HOME/sources.list"\n[ "$1" = prereq ] && [ -f "${root}/prereq" ] && { cat "${root}/prereq"; exit $(cat "${root}/prereq.exit" 2>/dev/null || echo 3); }\nexit 0\n`,
    'haicc/pins': "BARE_PLATFORMS='linux-x64'\n",
    'haicc/sources/haiccing/manifest.json': '{ "packages": {} }\n',
    'code/package.json': '{ "name": "cpi-sources-code", "kept": true }\n',
    'code/node_modules/kept/index.js': '\n',
    'code/pear-full-square/.keep': ''
  })
  sh(root, 'chmod', ['+x', `${src}/bin/haicc`])
  const real = sh(root, 'realpath', [src])
  writeFileSync(`${src}/haicc/sources.list`, `folder:${real}/haicc/sources\n`)
  const linkBare = () => { mkdirSync(`${src}/haicc/bare/bin`, { recursive: true }); symlinkSync(process.execPath, `${src}/haicc/bare/bin/bare`) }
  linkBare()
  symlinkSync('haicc/sources', `${src}/release`)
  // Bare linked beside haicc's command, as sources.sh leaves it
  const BARE = `${real}/haicc/bare/bin/bare`
  symlinkSync(BARE, `${src}/bin/bare`)
  const linked = () => sh(root, 'readlink', [`${src}/bin/bare`])
  const listing = () => sh(src, 'sh', ['-c', 'find . -path "*/.git" -prune -o -print | sort | while read f; do if [ -L "$f" ]; then echo "$f -> $(readlink "$f")"; elif [ -f "$f" ]; then echo "$f $(sha256sum < "$f")"; else echo "$f/"; fi; done'])
  const run = (...args) => {
    rmSync(calls, { force: true })
    const r = spawnSync('sh', [`${cpi}/scripts/sources.sh`, ...args], { env, stdio: ['ignore', 'pipe', 'pipe'] })
    let json = null
    try { json = JSON.parse(String(r.stdout).trim().split('\n').at(-1)) } catch {}
    return { status: r.status, json, err: String(r.stderr).trim(), calls: existsSync(calls) ? readFileSync(calls, 'utf8').trim().split('\n') : [] }
  }
  const head = () => git(`${src}/code/${LINUX}`, 'rev-parse', 'HEAD')

  // Without --refresh, a new commit waiting: nothing changed.
  const second = commit('second\n')
  const before = listing()
  let r = run()
  eq('without --refresh: its exit', [r.status, r.err], [0, ''])
  eq('without --refresh: nothing called', r.calls, [])
  eq('without --refresh: the clone not fetched', head(), first)
  eq('without --refresh: sources/ as before', listing() === before, true)
  eq('without --refresh: sources.js not refreshing, the root kept', [r.json?.refresh, r.json?.root, r.json?.code?.fetched], [false, null, []])
  // sources/bin/bare gone: linked again, to haicc's Bare, which runs
  rmSync(`${src}/bin/bare`)
  r = run()
  eq('sources/bin/bare absent: linked again to haicc\'s Bare', [r.status, linked()], [0, BARE])
  eq('sources/bin/bare: runs', sh(root, `${src}/bin/bare`, ['-e', 'console.log(1)']), '1')

  // haicc's Bare gone: only it filled (download bare, prereq).
  rmSync(`${src}/haicc/bare`, { recursive: true })
  r = run()
  eq('Bare absent: only it downloaded and put in place', r.calls, ['haicc sources download bare', 'haicc prereq'])
  // (the stand-in prereq puts nothing in place: the Bare linked back)
  if (!existsSync(`${src}/haicc/bare/bin/bare`)) linkBare()

  // With --refresh: every part.
  r = run('--refresh')
  eq('--refresh: its exit', [r.status, r.err], [0, ''])
  eq('--refresh: installed, Bare downloaded and put in place, the release composed by sources.js (no package here)', [r.calls, r.json?.release], [['install', 'haicc sources download bare', 'haicc prereq'], { packages: 0, orgs: [], composed: {} }])

  // prereq: the sources missing (the release not composed yet) let through;
  // anything else missing stops it, said.
  writeFileSync(`${root}/prereq`, 'ok       platform: linux-x64\nmissing  sources: no folder registered holds it\nok       bare: put in place\n')
  const p1 = run('--refresh')
  eq('prereq, the sources missing: let through', [p1.status, p1.json?.refresh], [0, true])
  writeFileSync(`${root}/prereq`, 'missing  sources: no folder registered holds it\nmissing  bare: could not be unpacked\n')
  const p2 = run('--refresh')
  eq('prereq, Bare missing: stopped, said', [p2.status, p2.err.includes('missing  bare: could not be unpacked'), p2.json], [1, true, null])
  writeFileSync(`${root}/prereq`, 'ok       platform: linux-x64\n')
  writeFileSync(`${root}/prereq.exit`, '1\n')
  const p3 = run('--refresh')
  eq('prereq, an exit 1 with no missing line: stopped, said', [p3.status, p3.err.includes('haicc prereq: exit 1'), p3.json], [1, true, null])
  rmSync(`${root}/prereq.exit`)
  rmSync(`${root}/prereq`)
  eq('--refresh: the clone fetched', head(), second)
  eq('--refresh: sources/bin/bare linked to haicc\'s Bare', linked(), BARE)
  eq('--refresh: sources.js refreshing, the root written anew', [r.json?.refresh, r.json?.root?.list, JSON.parse(readFileSync(`${src}/code/package.json`)).kept, existsSync(`${src}/code/node_modules/kept`), r.json?.code?.fetched], [true, 0, undefined, false, [LINUX]])

  // Another argument: refused.
  r = run('--other')
  eq('another argument: refused', [r.status, r.calls], [2, []])
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `sources-sh: ${failures.length} failed` : 'sources-sh: ok')
if (failures.length) Bare.exit(1)
