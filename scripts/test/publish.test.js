// publish.js on a scratch CPI of its own, in a scratch local tree
// (<root>/tree/splectrum/engineering-cpi: these scripts copied, its own
// sources/release/haiccing/, a manifest of three packages, their bundles
// and addons, as the organisation's release was downloaded; its builder
// test/cpi.js's BUILDER, linked; never the real sources/), GitHub's URLs
// read as a folder of bare repositories (git's url.<base>.insteadOf), a
// stand-in gh first on PATH, each call's arguments recorded, release view
// answering from the releases it made (repository and tag), release create
// keeping a copy of each file it is given; nothing published.
// Usage refused (none, an organisation alone, --drop, --split with a
// package, two), gh not called. --split's dry run: each package, its tag
// r-<its entry's commit, 7>, there or not, what it would add, gh only
// asked; one already there, complete, and an old one, its bundle only;
// one sources.json does not list (its packages, as sources.js gives
// haicc's download; no sources/haicc/packages) left out, said.
// --split: a release each but those there, on its own repository, target
// its commit, latest, its assets its bundle, its entry (as in the
// manifest) and an addons.tar of its own addons only; the old one given
// its entry and addons (upload); run again, nothing made nor added. A
// package of a release (a scratch layer, task/release-x, its base the
// signed-off commit, its workspace and build/; its repository's main,
// local's own copy, signed off for package alone): no base, stopped; no
// build, or one not at that commit, its dry run stopped; its dry run, the
// plan, nothing made; released with no signoff.integration, its notes
// saying so where its report is not current, is not there, holds a
// functional failure or is not its bundle's; with judged failures alone,
// its dry run naming them, its notes each page and why, a rule's example and
// one with no verdict each apart; passed, its release on its own
// repository, r-<signed-off commit, 7>, its entry with that commit, its
// bundle and addons, nothing else in its notes; again, there. A later
// signoff.package on its main a finding, its tag and its target the base
// still; signoff.integration at a commit before the base, going on, at the
// base, going on, at one after it, and at one on another line, stopped, gh
// creating nothing. No sources.sh run (a stand-in recording a call). Every temporary
// folder removed. Exit 0 passed, 1 not, each failure a line.
//   bare test/publish.test.js   (from scripts/; CPI_BUILDER: test/cpi.js)
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync, readdirSync, symlinkSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import Bundle from 'bare-bundle'
import { SCRIPTS, BUILDER } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/publish-test-`)
const tmp = `${root}/tmp`
const env = {
  ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])),
  PATH: `${root}/bin:${process.env.PATH}`,
  GH_LOG: `${root}/gh.log`,
  GH_TAGS: `${root}/gh.tags`,
  GH_MADE: `${root}/made`,
  TMPDIR: tmp,
  GIT_CONFIG_COUNT: '1',
  GIT_CONFIG_KEY_0: `url.file://${root}/origins/.insteadOf`,
  GIT_CONFIG_VALUE_0: 'https://github.com/',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.invalid'
}
const sh = (cmd, args, cwd = root) => {
  const r = spawnSync(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${String(r.stderr).trim()}`)
  return String(r.stdout).trim()
}
const git = (cwd, ...args) => sh('git', args, cwd)
const sha256 = f => sh('sha256sum', [f]).split(' ')[0]
const write = (dir, files) => { for (const [p, t] of Object.entries(files)) { mkdirSync(`${dir}/${p}`.slice(0, `${dir}/${p}`.lastIndexOf('/')), { recursive: true }); writeFileSync(`${dir}/${p}`, t) } }
const json = e => JSON.stringify(e, null, 2) + '\n'

try {
  // The stand-in gh: its calls recorded; release view: the releases it made
  // (<repo> <tag>); release create: the release made, each file copied.
  write(root, {
    'bin/gh': [
      '#!/bin/sh',
      'echo "$*" >> "$GH_LOG"',
      'case "$1 $2" in',
      '  "release view") [ -f "$GH_TAGS" ] && grep -qx "$5 $3" "$GH_TAGS" || exit 1; [ "${6:-}" = --json ] && ls "$GH_MADE/$5/$3"; exit 0 ;;',
      '  "release upload") d="$GH_MADE/$5/$3"; for a; do [ -f "$a" ] && cp "$a" "$d/"; done; exit 0 ;;',
      '  "release create") d="$GH_MADE/$5/$3"; mkdir -p "$d"; for a; do [ -f "$a" ] && cp "$a" "$d/"; done; echo "$5 $3" >> "$GH_TAGS"; exit 0 ;;',
      'esac',
      'exit 1',
      ''
    ].join('\n')
  })
  sh('chmod', ['+x', `${root}/bin/gh`])
  mkdirSync(tmp)
  const calls = () => existsSync(env.GH_LOG) ? readFileSync(env.GH_LOG, 'utf8').split('\n').filter(Boolean) : []
  const made = (repo, tag) => `${env.GH_MADE}/${repo}/${tag}`

  // The scratch CPI in local's tree; sources.sh a stand-in recording a call.
  const cpi = `${root}/tree/splectrum/engineering-cpi`
  mkdirSync(cpi, { recursive: true })
  // local's CPI a git checkout (lib/repos.js's isLocal)
  git(cpi, 'init', '-q')
  sh('cp', ['-a', SCRIPTS, `${cpi}/scripts`])
  writeFileSync(`${cpi}/scripts/sources.sh`, `echo called >> "${root}/sources-sh-called"\n`)
  mkdirSync(`${cpi}/sources/code/pear-full-square`, { recursive: true })
  symlinkSync(BUILDER, `${cpi}/sources/code/pear-full-square/base-package-builder`)
  // Its release, as the organisation's was downloaded: three packages.
  const release = `${cpi}/sources/release`
  const addon = (dir, content) => {
    writeFileSync(`${root}/addon`, content)
    const a = sha256(`${root}/addon`)
    write(dir, { [`addons/${a}`]: content })
    return a
  }
  const shared = addon(release, 'shared addon\n')
  const twosOwn = addon(release, 'base-two\'s own addon\n')
  const C = n => String(n).repeat(40)
  const entry = (dir, pkg, bytes, addons, commit) => {
    const file = `haiccing/${pkg}.bundle`
    write(dir, { [file]: bytes })
    return { file, id: `${pkg}-id`, sha256: sha256(`${dir}/${file}`), content: `${pkg}-content`, bytes: bytes.length, main: '/main.js', entries: ['run'], docs: false, addons, commit, bare: 'v1.40.0' }
  }
  const manifest = {
    packages: {
      'haiccing/base-one': entry(release, 'base-one', 'bundle one\n', [shared], C(1)),
      'haiccing/base-four': entry(release, 'base-four', 'bundle four\n', [twosOwn], C(4)),
      'haiccing/base-three': entry(release, 'base-three', 'bundle three\n', [], C(3)),
      'haiccing/base-two': entry(release, 'base-two', 'bundle two\n', [shared, twosOwn], C(2)),
      'haiccing/base-zero': entry(release, 'base-zero', 'bundle zero\n', [], C(9))
    },
    depends: []
  }
  writeFileSync(`${release}/haiccing/manifest.json`, json(manifest))
  // the list: sources.json's packages (their clones' package.json a
  // package's), as local's sources/ the old scripts filled: no
  // sources/haicc/packages; base-zero not listed, base-docs-x a listed
  // repository that is no package
  writeFileSync(`${cpi}/scripts/sources.json`, JSON.stringify({ code: ['haiccing/base-docs-x', 'haiccing/base-four', 'haiccing/base-one', 'haiccing/base-three', 'haiccing/base-two'] }, null, 2) + '\n')
  for (const p of ['base-four', 'base-one', 'base-three', 'base-two', 'base-zero']) write(`${cpi}/sources/code/haiccing/${p}`, { 'package.json': json({ name: p, signoff: {} }) })
  write(`${cpi}/sources/code/haiccing/base-docs-x`, { 'package.json': json({ name: 'base-docs-x' }) })
  // base-three's release there already, complete; base-four's, an old one,
  // its bundle only
  writeFileSync(env.GH_TAGS, `haiccing/base-three r-${C(3).slice(0, 7)}\nhaiccing/base-four r-${C(4).slice(0, 7)}\n`)
  write(`${env.GH_MADE}/haiccing/base-three/r-${C(3).slice(0, 7)}`, { 'base-three.bundle': 'bundle three\n', 'base-three.json': '{}\n', 'addons.tar': '' })
  write(`${env.GH_MADE}/haiccing/base-four/r-${C(4).slice(0, 7)}`, { 'base-four.bundle': 'bundle four\n' })

  const publish = (cwd, ...args) => {
    const r = spawnSync(process.execPath, [`${cpi}/scripts/publish.js`, ...args], { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    let j = null
    try { j = JSON.parse(out) } catch {}
    return { status: r.status, json: j, out, err: String(r.stderr).trim() }
  }
  const leftover = what => eq(`${what}: temporary folders removed`, readdirSync(tmp).filter(n => n.startsWith('cpi-') || n.startsWith('tmp.')), [])

  // Usage: refused, nothing run.
  for (const args of [[], ['haiccing'], ['haiccing', '--drop=base-two'], ['haiccing/base-two', '--split'], ['haiccing', 'base-two', '--split'], ['haiccing', '--split', '--other']]) {
    const r = publish(root, ...args)
    eq(`usage ${args.join(' ')}: exit, said`, [r.status, r.err.includes('--split')], [2, true])
  }
  eq('usage: gh not called', calls(), [])

  // --split's dry run: each package, there or not; gh only asked.
  const view = n => `release view r-${manifest.packages[n].commit.slice(0, 7)} -R ${n} --json assets --jq .assets[].name`
  const names = Object.keys(manifest.packages).filter(n => n !== 'haiccing/base-zero')
  let r = publish(root, 'haiccing', '--split', '--dry-run')
  const madeNow = () => sh('sh', ['-c', `cd "${env.GH_MADE}" && find . -type f | sort`])
  eq('split dry run: answer', r.json, { org: 'haiccing', split: true, dry: true, packages: names.map(n => ({ package: n, tag: `r-${manifest.packages[n].commit.slice(0, 7)}`, there: n === 'haiccing/base-three', ...(n === 'haiccing/base-four' ? { add: ['base-four.json', 'addons.tar'] } : {}) })), left: ['haiccing/base-zero'], done: false })
  eq('split dry run: the one not listed said', r.err.includes('haiccing/base-zero: not listed, left out'), true)
  eq('split dry run: no sources/haicc/packages read (none there)', existsSync(`${cpi}/sources/haicc/packages`), false)
  eq('split dry run: gh only asked', calls(), names.map(view))
  eq('split dry run: nothing made', madeNow().split('\n').length, 4)

  // --split: a release each but the one there.
  r = publish(root, 'haiccing', '--split')
  eq('split: exit, the one not listed said', [r.status, r.err], [0, 'haiccing/base-zero: not listed, left out'])
  const creates = calls().filter(c => c.startsWith('release create'))
  eq('split: two made, on their own repositories, target their commit, latest', creates.map(c => c.split(' --notes')[0]),
    ['haiccing/base-one', 'haiccing/base-two'].map(n => { const t = `r-${manifest.packages[n].commit.slice(0, 7)}`; return `release create ${t} -R ${n} --target ${manifest.packages[n].commit} --latest --title ${t}` }))
  for (const [n, own] of [['haiccing/base-one', [shared]], ['haiccing/base-two', [shared, twosOwn]]]) {
    const pkg = n.split('/')[1]
    const at = made(n, `r-${manifest.packages[n].commit.slice(0, 7)}`)
    eq(`split ${n}: its assets`, existsSync(at) ? readdirSync(at).sort() : null, ['addons.tar', `${pkg}.bundle`, `${pkg}.json`])
    if (existsSync(at)) {
      eq(`split ${n}: its entry as in the manifest`, readFileSync(`${at}/${pkg}.json`, 'utf8'), json(manifest.packages[n]))
      eq(`split ${n}: its bundle`, sha256(`${at}/${pkg}.bundle`), manifest.packages[n].sha256)
      eq(`split ${n}: its own addons only`, sh('tar', ['-tf', `${at}/addons.tar`]).split('\n').filter(f => !f.endsWith('/')).sort(), own.map(a => `addons/${a}`).sort())
    }
  }
  // base-four's old release: its entry and its addons added, nothing made
  const four = made('haiccing/base-four', `r-${C(4).slice(0, 7)}`)
  eq('split: an old release, its missing assets added', [calls().filter(c => c.startsWith('release upload')).map(c => c.split(' ').slice(0, 5).join(' ')), readdirSync(four).sort()], [[`release upload r-${C(4).slice(0, 7)} -R haiccing/base-four`], ['addons.tar', 'base-four.bundle', 'base-four.json']])
  eq('split: its entry, its own addons', [readFileSync(`${four}/base-four.json`, 'utf8'), sh('tar', ['-tf', `${four}/addons.tar`]).split('\n').filter(f => !f.endsWith('/'))], [json(manifest.packages['haiccing/base-four']), [`addons/${twosOwn}`]])
  leftover('split')
  r = publish(root, 'haiccing', '--split')
  eq('split again: all there, nothing made nor added', [r.json?.packages?.map(p => p.there), calls().filter(c => c.startsWith('release create')).length, calls().filter(c => c.startsWith('release upload')).length], [[true, true, true, true], 2, 1])

  // A package of a release: its repository, each sign-off on its main a
  // commit; the layer, its base the signed-off commit.
  const ONE = 'haiccing/base-one'
  const origin = `${root}/origins/${ONE}`
  const work = `${root}/work/base-one`
  git(root, 'init', '-q', '--bare', '-b', 'main', origin)
  git(root, 'init', '-q', '-b', 'main', work)
  const pushes = (files, message) => { write(work, files); git(work, 'add', '-A'); git(work, 'commit', '-q', '--allow-empty', '-m', message); git(work, 'push', '-q', origin, 'main'); return git(work, 'rev-parse', 'HEAD') }
  const signsOff = (at, integration) => pushes({ 'package.json': json({ name: 'base-one', signoff: { package: { commit: at }, integration: integration && { commit: integration } } }) }, 'signoff')
  const earlier = pushes({ 'package.json': json({ name: 'base-one', signoff: { package: null, integration: null } }) }, 'an earlier change')
  const signed = pushes({ 'a.md': 'a\n' }, 'the change')
  signsOff(signed, null)
  const layer = `${root}/layer`
  git(root, 'init', '-q', '-b', 'task/release-x', layer)
  const build = `${layer}/workspace/build`
  const built = entry(build, 'base-one', 'bundle one, built\n', [], signed)
  const ownAddon = addon(build, 'base-one\'s new addon\n')
  built.addons = [ownAddon]
  const builds = packages => write(build, { 'haiccing/manifest.json': json({ packages, depends: [] }) })
  const report = `${layer}/workspace/${ONE}/test-reports/full/full.json`
  const PASSED = JSON.stringify({ ok: true, content: built.content, units: [] })
  write(layer, {
    'steps.md': '# Steps\n',
    'steps.jsonl': '',
    [`workspace/${ONE}/package.json`]: json({ name: 'base-one' }),
    [`workspace/${ONE}/modules/README.md`]: '# modules/\n',
    [`workspace/${ONE}/test-reports/full/full.json`]: PASSED
  })
  const t1 = `r-${signed.slice(0, 7)}`
  const at = made(ONE, t1)
  const created = () => calls().filter(c => c.startsWith('release create')).length
  const before = created()
  builds({ [ONE]: built })
  r = publish(layer, ONE, '--dry-run')
  eq('a package, no base: stopped, named', [r.status, r.out, r.err], [1, '', `${ONE}: no base in workspace/bases.json (setup.js --release)`])
  write(layer, { 'workspace/bases.json': json({ [ONE]: signed }) })
  for (const [what, packages] of [['no build there', {}], ['a build of another commit, a release\'s seeded or another run\'s', { [ONE]: { ...built, commit: 'f'.repeat(40) } }]]) {
    builds(packages)
    for (const args of [[ONE, '--dry-run'], [ONE]]) {
      r = publish(layer, ...args)
      eq(`${what}, ${args.at(-1)}: stopped, named, nothing made`, [r.status, r.out, r.err, created()], [1, '', `${ONE}: no build of ${signed} in workspace/build/ (integrate.js)`, before])
    }
  }
  builds({ [ONE]: built })
  const asked = calls().length
  const PLAN = { package: ONE, commit: signed, dry: true, repo: ONE, tag: t1, assets: ['base-one.bundle', 'base-one.json', 'addons.tar'], report: 'current', judged: [], there: false, findings: [], done: false }
  r = publish(layer, ONE, '--dry-run')
  eq('a package not signed off, dry run: the plan', r.json, PLAN)
  eq('a package, dry run: gh only asked', calls().slice(asked), [`release view ${t1} -R ${ONE}`])

  // Released whatever its report: its notes, then that release taken away.
  const released = (what, state, notes) => {
    const k = readFileSync(env.GH_LOG, 'utf8').length
    r = publish(layer, ONE)
    const said = readFileSync(env.GH_LOG, 'utf8').slice(k)
    eq(`${what}: released, its report's state, its notes`, [r.status, r.json?.report, r.json?.done, said.split(' --notes ')[1]?.split(` ${tmp}/`)[0]], [0, state, true, `${ONE} released at ${signed}${notes}`])
    eq(`${what}: its tag, its target the base, latest`, said.includes(`release create ${t1} -R ${ONE} --target ${signed} --latest`), true)
    return () => { rmSync(at, { recursive: true }); writeFileSync(env.GH_TAGS, readFileSync(env.GH_TAGS, 'utf8').replace(`${ONE} ${t1}\n`, '')) }
  }
  writeFileSync(report, JSON.stringify({ ok: true, content: 'another', units: [] }))
  released('a report not current', 'stale', '\n\nIts full report is not current: it is of another content.')()
  rmSync(report)
  released('no report', 'none', '\n\nIts full report is not current: there is none.')()
  // a report not passed: a functional failure in it, or its judged ones alone
  const unit = (name, ...failed) => ({ unit: `base-one/atomic/rules/${name}`, ok: false, tests: { passed: 0, total: 1 }, asserts: { passed: 0, total: 1 }, failures: failed.map(([test, message]) => ({ test, asserts: [{ message, actual: null, expected: null }] })) })
  write(`${layer}/workspace/${ONE}/test/base-one/atomic/rules`, { 'what.json': '{ "handler": "pear-full-square/base-package-builder-test/byAgent" }\n', 'code.json': '{ "handler": "pear-full-square/base-package-builder-test/script" }\n' })
  const judged = unit('what', ['README.md', 'what: it retells the code'], ['docs/a.md', 'what: no verdict: no answer'], ['docs/b.md', 'what: no verdict is said there'], ['example bad-1.md', 'what: bad-1.md: judged to hold, breaking the rule'])
  // the report written, the build's bundle holding it, or not
  const plain = readFileSync(`${build}/haiccing/base-one.bundle`)
  const notPassed = (units, held = true) => {
    const text = JSON.stringify({ ok: false, content: built.content, units })
    writeFileSync(report, text)
    const b = new Bundle()
    b.write('/main.js', '', { main: true })
    if (held) b.write('/test-reports/full/full.json', text)
    writeFileSync(`${build}/haiccing/base-one.bundle`, b.toBuffer())
  }
  const FAILED = '\n\nIts full report is failed, not by pages an agent judged alone, or not the one its bundle holds.'
  notPassed([judged, unit('code', ['rules', 'no'])])
  released('a functional failure', 'failed', FAILED)()
  notPassed([judged], false)
  released('only judged failures, the build not holding the report', 'failed', FAILED)()
  notPassed([judged])
  r = publish(layer, ONE, '--dry-run')
  eq('only judged failures, dry run: named', r.json?.judged, [{ page: 'README.md', why: 'what: it retells the code', verdict: true }, { page: 'docs/a.md', why: 'what: no verdict: no answer', verdict: false }, { page: 'docs/b.md', why: 'what: no verdict is said there', verdict: true }, { page: 'example bad-1.md', why: 'what: bad-1.md: judged to hold, breaking the rule', verdict: true }])
  released('only judged failures', 'failed', '\n\nKnown issues, pages an agent judged to fail a rule:\n\n- README.md: what: it retells the code\n- docs/b.md: what: no verdict is said there\n\nExamples of a rule an agent did not judge as their names say:\n\n- example bad-1.md: what: bad-1.md: judged to hold, breaking the rule\n\nPages an agent gave no verdict on:\n\n- docs/a.md: what: no verdict: no answer')()

  // Passed, signed off: its assets; again, there.
  writeFileSync(`${build}/haiccing/base-one.bundle`, plain)
  writeFileSync(report, PASSED)
  signsOff(signed, signed)
  const undo = released('a package, signed off', 'current', '')
  eq('a package: nothing said on stderr', r.err, '')
  eq('a package: its release, its assets', existsSync(at) ? readdirSync(at).sort() : null, ['addons.tar', 'base-one.bundle', 'base-one.json'])
  if (existsSync(at)) {
    eq('a package: its entry, the signed-off commit', readFileSync(`${at}/base-one.json`, 'utf8'), json({ ...built, commit: signed }))
    eq('a package: its bundle the build\'s, its addons', [sha256(`${at}/base-one.bundle`), sh('tar', ['-tf', `${at}/addons.tar`]).split('\n').filter(f => !f.endsWith('/'))], [built.sha256, [`addons/${ownAddon}`]])
  }
  const all = created()
  r = publish(layer, ONE)
  eq('a package again: there, nothing made', [r.json?.there, r.json?.done, created()], [true, true, all])
  undo()

  // Its main gone on: the layer's base released still, a later sign-off of
  // the package a finding; its integration sign-off at a commit before the
  // base no matter, after it or on another line, stopped.
  const later = pushes({ 'a.md': 'a, later\n' }, 'a later change')
  const FOUND = [`${ONE}: signoff.package on its main at ${later}, later than the layer's base ${signed}; left for the next release`]
  for (const [what, integration] of [['none', null], ['one before it', earlier], ['one at it', signed]]) {
    signsOff(later, integration)
    const gone = released(`a later signoff.package, signoff.integration ${what}`, 'current', '')
    eq(`a later signoff.package, signoff.integration ${what}: a finding`, r.json?.findings, FOUND)
    gone()
  }
  const apart = git(work, 'commit-tree', `${earlier}^{tree}`, '-p', earlier, '-m', 'on another line')
  git(work, 'push', '-q', origin, `${apart}:refs/heads/apart`)
  const nowMade = created()
  for (const [what, integration] of [['after it', later], ['on another line', apart]]) {
    signsOff(later, integration)
    for (const args of [[ONE, '--dry-run'], [ONE]]) {
      r = publish(layer, ...args)
      eq(`signoff.integration at a commit ${what}, ${args.at(-1)}: stopped, named, nothing made`, [r.status, r.out, r.err, created()], [1, '', `${ONE}: signoff.integration on its main at ${integration}, not before the layer's base ${signed}: another release has passed this one; nothing written`, nowMade])
    }
  }
  eq('no sources.sh', existsSync(`${root}/sources-sh-called`), false)
  leftover('a package')
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `publish: ${failures.length} failed` : 'publish: ok')
if (failures.length) Bare.exit(1)
