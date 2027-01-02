// A release's layer, from its opening to its close, on stand-ins as
// packages.test.js's: a scratch CPI in local's tree (test/cpi.js), every
// repository a scratch one, GitHub's URLs read as a folder of bare
// repositories (git's url.<base>.insteadOf), CPI's own among them, its main
// holding this checkout's model-task/ and model-release/; a stand-in
// released builder, a bundle in the scratch sources/release/, writing a
// package's report as the file mode-<package> says; a stand-in gh first on
// PATH, its creates recorded, one failing when told to; nothing released.
// The template (model-release/steps.md) opened for two packages: the list
// read by base-engineering-cpi's module, its lines in order, each package's
// three together, the packages in the order given, no commit line, no
// placeholder of a package left; the layer's files the template's, its log
// empty. open.js --release refused: no package, one given twice, one not
// haiccing's, a malformed label; a label starting release- without the
// flag a task's, from model-task/, packages without the flag refused.
// setup.js --release: both packages, each at its signed-off commit, its
// base, a later info commit left out; again nothing; one without a sign-off
// stopped, nothing copied; with --also refused. The list followed, the
// module's walk and next line: the first package failing functionally,
// integrate.js stopped, why in its answered entry, nothing signed off,
// publish.js's dry run saying its report failed, logged
// failed and committed, its failure then said; its evaluation added after
// its line, resume, its sign-off and its release marked N/A, skipped; the
// second's lines taken: a judged
// failure alone and a page with no verdict, integrate.js not ok, why in its
// entry, logged done with the failures let through; release-signoff.js, its
// dry run first, its full report with the sign-off; released, its notes
// naming them, committed;
// nothing the layer ignores committed. Another release of both: the first
// passing, a clean run, integrated, signed off, each again done already; its
// release failing (gh told to), logged failed, its evaluation, resume,
// sending local on; the second integrated again since; the first not
// released without its build, a dry run saying so, integrated again, built
// from its repository, no test run (each target asked of the builder
// recorded), nothing pushed, a workspace change, another content, or not in
// its content, stopped, no build to release; released;
// the same from another release's layer, where its bundle, seeded from a
// release or made by another run, is not taken. An installer through the
// three, its sign-off alone, its script released as signed off. ripple and report logged, close
// next, the last commit. close.js release-x: the branch gone.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/release.test.js   (from scripts/; CPI_MODULE, CPI_BUILDER: test/cpi.js)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, existsSync, readdirSync, symlinkSync, unlinkSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import Bundle from 'bare-bundle'
import { scratchCpi, moduleOf, SCRIPTS, LOGGING } from './cpi.js'

const { readList, readLog, append, walk, nextIn, named, evaluationLine, parseToolLog, parseDetail } = await moduleOf()

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }
const has = (what, text, part) => { if (!String(text).includes(part)) fail(`${what}: "${String(text).trim()}" without "${part}"`) }

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/release-test-`)
const env = {
  ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])),
  PATH: `${root}/bin:${process.env.PATH}`,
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
const read = f => readFileSync(f, 'utf8')
const json = f => JSON.parse(read(f))

// The released builder, a stand-in, each target asked of it recorded:
// package/assemble nothing but its answer; package/bundle the package's
// bundle, its report in it, and entry, its content another one where the
// README is not its signed-off one; package/test those, with its
// full report and answer: passed, functional (a script's unit) or judged (a
// judged unit's two pages, one with no verdict).
const RELEASED = `import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'file://${SCRIPTS}/node_modules/bare-fs/index.js'
import Bundle from 'file://${SCRIPTS}/node_modules/bare-bundle/index.js'
const [target, pkg, ...flags] = Bare.argv.slice(2)
const name = pkg.split('/').at(-1)
writeFileSync('${root}/asked', target + ' ' + name + '\\n', { flag: 'a' })
const answered = (ok, message) => { console.log(JSON.stringify({ target, ok, message, attachments: [] })); Bare.exit(ok ? 0 : 1) }
if (target === 'package/assemble') answered(true, 'Assembled.')
const out = flags.find(f => f.startsWith('--out=')).slice('--out='.length)
const mode = readFileSync('${root}/mode-' + name, 'utf8')
mkdirSync(out + '/haiccing', { recursive: true })
const built = existsSync(out + '/haiccing/manifest.json') ? JSON.parse(readFileSync(out + '/haiccing/manifest.json', 'utf8')) : { packages: {} }
const content = name + (readFileSync(pkg + '/README.md', 'utf8') === '# ' + name + '\\n' ? '-built' : '-other')
built.packages['haiccing/' + name] = { file: 'haiccing/' + name + '.bundle', content, addons: [] }
writeFileSync(out + '/haiccing/manifest.json', JSON.stringify(built))
const bundled = () => {
  const b = new Bundle()
  b.write('/main.js', name, { main: true })
  b.write('/test-reports/full/full.json', readFileSync(pkg + '/test-reports/full/full.json'))
  writeFileSync(out + '/haiccing/' + name + '.bundle', b.toBuffer())
}
if (target === 'package/bundle') { bundled(); answered(true, 'Bundled.') }
const ok = mode === 'passed'
const n = { passed: ok ? 1 : 0, total: 1 }
const failure = (test, message) => ({ test, asserts: [{ message, actual: null, expected: null }] })
const unit = mode === 'judged'
  ? { unit: 'x/atomic/rules/what', failures: [failure('README.md', 'what: it retells the code'), failure('docs/a.md', 'what: no verdict: no answer')] }
  : { unit: 'x/atomic/code/rules', failures: ok ? [] : [failure('rules', 'a function not named')] }
mkdirSync(pkg + '/test-reports/full', { recursive: true })
writeFileSync(pkg + '/test-reports/full/full.json', JSON.stringify({ ok, content, units: [{ ok, tests: n, asserts: n, ...unit }] }))
bundled()
answered(ok, 'Pre-released: 1 package, ' + mode + '.')
`

try {
  // gh, a stand-in: its creates recorded, a file each, none there yet.
  write(root, { 'bin/gh': `#!/bin/sh\n[ "$1 $2" = "release create" ] && [ ! -f "${root}/gh-fails" ] || exit 1\nprintf '%s\\n' "$@" > "${root}/created-$(basename "$5")"\nfor a; do case "$a" in */haicc-install.sh) cp "$a" "${root}/installer" ;; esac; done\n` })
  sh(root, 'chmod', ['+x', `${root}/bin/gh`])

  // The origins: CPI's, its templates; the packages, each its signed-off
  // commit, its signoff.package, then an info commit; base-c not signed off.
  const origin = repo => {
    const work = `${root}/work/${repo}`
    git(root, 'init', '-q', '--bare', '-b', 'main', `${root}/origins/${repo}`)
    git(root, 'init', '-q', '-b', 'main', work)
    git(work, 'remote', 'add', 'origin', `${root}/origins/${repo}`)
    return work
  }
  const commit = (work, files, message) => {
    write(work, files)
    git(work, 'add', '-A')
    git(work, 'commit', '-q', '-m', message)
    git(work, 'push', '-q', 'origin', 'main')
    return git(work, 'rev-parse', 'HEAD')
  }
  const CPI = 'splectrum/engineering-cpi'
  const main = origin(CPI)
  for (const m of ['model-task', 'model-release']) sh(root, 'cp', ['-a', `${SCRIPTS}/../${m}`, `${main}/${m}`])
  commit(main, {}, 'the templates')
  const pj = (name, signed = null) => JSON.stringify({ name, status: 'active', signoff: { package: signed && { commit: signed }, integration: null, regression: null } }, null, 2) + '\n'
  const A = 'haiccing/base-a'
  const B = 'haiccing/base-b'
  const C = 'haiccing/base-c'
  const signedAt = {}
  for (const n of [A, B, C]) {
    const pkg = n.split('/')[1]
    const work = origin(n)
    signedAt[n] = commit(work, {
      'package.json': pj(pkg),
      'README.md': `# ${pkg}\n`,
      'modules/README.md': '# modules/\n',
      'test/x/atomic/rules/what.json': '{ "handler": "pear-full-square/base-package-builder-test/byAgent" }\n',
      'test/x/atomic/code/rules.json': '{ "handler": "pear-full-square/base-package-builder-test/script" }\n'
    }, 'the change')
    if (n === C) continue
    commit(work, { 'package.json': pj(pkg, signedAt[n]) }, 'signoff.package')
    commit(work, { 'README.md': `# ${pkg}, said later\n` }, 'info')
  }
  // an installer, no bundle: its haicc-install.sh, said otherwise since.
  const I = 'haiccing/base-installer'
  const installer = origin(I)
  signedAt[I] = commit(installer, { 'package.json': pj('base-installer'), 'haicc-install.sh': 'echo install\n' }, 'the change')
  commit(installer, { 'package.json': pj('base-installer', signedAt[I]) }, 'signoff.package')
  commit(installer, { 'haicc-install.sh': 'echo later\n' }, 'later')
  const head = repo => git(root, 'ls-remote', `${root}/origins/${repo}`, 'main').split(/\s/)[0]
  const mainOf = (repo, ...a) => git(root, '--git-dir', `${root}/origins/${repo}`, ...a)
  const branches = () => git(root, 'ls-remote', '--heads', `${root}/origins/${CPI}`).split('\n').map(l => l.split('refs/heads/')[1])

  // Local's tree, the scratch CPI in it, its released builder the stand-in.
  const cpi = scratchCpi(`${root}/tree/${CPI}`)
  git(cpi, 'init', '-q')
  writeFileSync(`${cpi}/scripts/third-party.json`, JSON.stringify({ dependencies: {} }, null, 2) + '\n')
  const release = `${cpi}/sources/release`
  const realRelease = new URL('../../sources/release', import.meta.url).pathname
  unlinkSync(release)
  mkdirSync(`${release}/haiccing`, { recursive: true })
  for (const e of readdirSync(realRelease).filter(e => e !== 'haiccing')) symlinkSync(`${realRelease}/${e}`, `${release}/${e}`)
  for (const e of readdirSync(`${realRelease}/haiccing`).filter(e => e !== 'base-package-builder.bundle')) symlinkSync(`${realRelease}/haiccing/${e}`, `${release}/haiccing/${e}`)
  const bundle = new Bundle()
  bundle.write('/main.js', RELEASED, { main: true })
  writeFileSync(`${release}/haiccing/base-package-builder.bundle`, bundle.toBuffer())
  const bare = (cwd, name, ...args) => {
    const r = spawnSync(process.execPath, [`${cpi}/scripts/${name}`, ...args], { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    let j = null
    // catch: no JSON line, none
    try { j = JSON.parse(out.split('\n').at(-1)) } catch {}
    return { status: r.status, out, err: String(r.stderr).trim(), json: j }
  }
  const ok = (what, r) => { if (r.status !== 0) fail(`${what}: exit ${r.status}, ${r.err || r.out}`); return r }

  // open.js --release.
  for (const args of [['--release', 'x'], ['--release', 'x', A, A], ['--release', 'x', 'base-a'], ['--release', 'x', A, 'splectrum/base-d'], ['--release', 'Bad_Label', A], ['x', A], ['--release']]) eq(`open.js ${args.join(' ')}: refused`, bare(main, 'open.js', ...args).status, 2)
  eq('refused: nothing pushed', branches(), ['main'])
  eq('a label starting release-, no flag: a task\'s', [ok('open.js release-y', bare(main, 'open.js', 'release-y')).json?.branch, mainOf(CPI, 'show', 'task/release-y:steps.md')], ['task/release-y', read(`${main}/model-task/steps.md`).trim()])
  eq('open.js --release, its branch', ok('open.js --release', bare(main, 'open.js', '--release', 'x', B, A)).json?.branch, 'task/release-x')
  eq('open.js --release again: there', [bare(main, 'open.js', '--release', 'x', A).status, branches()], [1, ['main', 'task/release-x', 'task/release-y']])
  git(main, 'push', '-q', 'origin', '--delete', 'task/release-x')
  ok('open.js --release, in the order tested', bare(main, 'open.js', '--release', 'x', A, B))

  // The layer, and its list: read by the module.
  const layer = `${root}/layer`
  git(root, 'clone', '-q', '-b', 'task/release-x', `${root}/origins/${CPI}`, layer)
  eq('its files the template\'s, its log empty', [git(layer, 'ls-files').split('\n'), read(`${layer}/steps.jsonl`)], [[...git(main, 'ls-files', 'model-release').split('\n').map(f => f.slice('model-release/'.length)), 'steps.jsonl'].sort(), ''])
  const list = readList(`${layer}/steps.md`)
  eq('its lines, each package\'s in order', list.map(l => `${l.number ?? '-'} ${named(l)}`), ['1 open', '2 setup', '3 integrate-base-a', '4 signoff-base-a', '5 release-base-a', '3 integrate-base-b', '4 signoff-base-b', '5 release-base-b', '6 ripple', '7 report', '- close'])
  eq('its lines: local\'s all, no placeholder of a package', list.filter(l => l.side !== 'local' || l.directive !== 'A' || /<(org|package)>/.test(l.text)).map(named), [])
  eq('a package\'s lines name it', list.filter(l => l.text.includes(`\`${B}\``)).map(named), ['integrate-base-b', 'signoff-base-b', 'release-base-b'])

  // The list followed as cpi/task/next does: the next line, a line logged.
  const next = (at = layer) => { const list = readList(`${at}/steps.md`); return nextIn({ list, w: walk(list, readLog(`${at}/steps.jsonl`)) }, 'cpi/task/route') }
  const logIn = (at, event, step, note, more = {}) => append(`${at}/steps.jsonl`, { event, step, by: 'task-leader', note, ...more })
  const log = (...entry) => logIn(layer, ...entry)
  // The layer's last entry, a run's answered: its outcome, its line.
  const answered = (at = layer) => existsSync(LOGGING) ? [parseToolLog(read(`${at}/headline.jsonl`)).at(-1).outcome, parseDetail(read(`${at}/detail.jsonl`)).at(-1).line] : null
  // The task leader's, a line failed: its evaluation added after it,
  // resume, of the lines after it those given N/A.
  const evaluated = (at, label, na = 0) => {
    const lines = read(`${at}/steps.md`).split('\n')
    const k = lines.findIndex(l => l.includes(`${label}:`))
    write(at, { 'steps.md': lines.toSpliced(k + 1, na, evaluationLine({ side: 'local', label }), ...lines.slice(k + 1, k + 1 + na).map(l => l.replace('[A local]', '[N/A local]'))).join('\n') })
    eq(`${label} failed: its evaluation next`, next(at).value.step, `evaluate ${label}`)
    logIn(at, 'done', `evaluate ${label}`, 'resolved', { outcome: 'resume' })
  }
  const signoffOf = n => JSON.parse(mainOf(n, 'show', 'main:package.json')).signoff.integration?.commit ?? null
  // Committed by commit.js: its message, the layer clean, pushed.
  const commits = message => {
    const r = ok(`commit.js, ${message}`, bare(layer, 'commit.js', message))
    eq(`${message}: committed and pushed, the layer clean`, [r.json, git(layer, 'log', '-1', '--format=%s'), mainOf(CPI, 'rev-parse', 'task/release-x'), git(layer, 'status', '--porcelain')], [{ head: git(layer, 'rev-parse', 'HEAD') }, message, git(layer, 'rev-parse', 'HEAD'), ''])
  }
  log('done', 'open', 'opened')
  eq('after open: setup', next().value.step, 'setup')

  // setup.js --release.
  eq('setup.js --release --also: refused', bare(layer, 'setup.js', A, '--release', '--also').status, 2)
  let r = bare(layer, 'setup.js', C, '--release')
  eq('not signed off: stopped, nothing copied', [r.status, existsSync(`${layer}/workspace/${C}`)], [1, false])
  has('not signed off, said', r.err, `${C}: no signoff.package on its main`)
  for (const n of [A, B]) ok(`setup.js ${n}`, bare(layer, 'setup.js', n, '--release'))
  eq('each at its signed-off commit, its base, the later info left out', [json(`${layer}/workspace/bases.json`), [A, B].map(n => read(`${layer}/workspace/${n}/README.md`))], [{ [A]: signedAt[A], [B]: signedAt[B] }, ['# base-a\n', '# base-b\n']])
  eq('again: nothing done', [ok('setup.js again', bare(layer, 'setup.js', A, '--release')).json?.commit, read(`${layer}/workspace/${A}/README.md`)], [signedAt[A], '# base-a\n'])
  log('done', 'setup', 'both set up')
  commits('setup: both set up')

  // The first package, failing functionally.
  writeFileSync(`${root}/mode-base-a`, 'functional')
  writeFileSync(`${root}/mode-base-b`, 'judged')
  eq('next: the first package\'s integrate', next().value.step, 'integrate-base-a')
  const aMain = head(A)
  eq('integrate.js base-a --dry-run', [ok('integrate.js base-a --dry-run', bare(layer, 'integrate.js', A, '--dry-run')).json?.commit, existsSync(`${layer}/workspace/build`)], [signedAt[A], false])
  r = bare(layer, 'integrate.js', A)
  eq('a functional failure: stopped, nothing signed off', [r.status, r.out, head(A)], [1, '', aMain])
  has('a functional failure, said', r.err, `${A}: a functional failure: the pre-release not passed: Pre-released: 1 package, functional.`)
  if (existsSync(LOGGING)) eq('a functional failure: why in its answered entry', answered(), ['not ok', `cpi/task/integrate ${A}: not ok, exit 1; ${A}: a functional failure: the pre-release not passed: Pre-released: 1 package, functional.`])
  eq('its release, were it run: its report failed, said', [ok('publish.js base-a --dry-run', bare(layer, 'publish.js', A, '--dry-run')).json?.report, existsSync(`${root}/created-base-a`)], ['failed', false])
  log('failed', 'integrate-base-a', 'a function not named')
  commits('integrate-base-a: a function not named')
  eq('a failure: said, until the next entry', next().value.failed, 'integrate-base-a')
  // The task leader's: its evaluation, resume, its sign-off and its release
  // N/A; the list goes on to the second package.
  evaluated(layer, 'integrate-base-a', 2)
  for (const step of ['signoff-base-a', 'release-base-a']) {
    eq(`${step}: next, N/A`, [next().value.step, next().value.directive], [step, 'N/A'])
    log('skipped', step, 'not released')
  }
  eq('next: the second package\'s integrate', next().value.step, 'integrate-base-b')

  // The second, its judged failures alone: released.
  const JUDGED = [{ page: 'README.md', why: 'what: it retells the code', verdict: true }, { page: 'docs/a.md', why: 'what: no verdict: no answer', verdict: false }]
  const bMain = head(B)
  r = bare(layer, 'integrate.js', B)
  eq('integrate.js base-b: its judged failures, not ok, nothing signed off', [r.status, r.json?.ok, r.json?.judged, r.json?.findings, head(B)], [1, false, JUDGED, [], bMain])
  if (existsSync(LOGGING)) eq('judged failures: why in its answered entry', answered(), ['not ok', `cpi/task/integrate ${B}: not ok, exit 1; ${B}: judged failures alone: README.md: what: it retells the code; docs/a.md: what: no verdict: no answer`])
  log('failed', 'integrate-base-b', 'two judged failures')
  eq('judged failures: said, until the next entry', next().value.failed, 'integrate-base-b')
  log('done', 'integrate-base-b', 'README.md and docs/a.md judged, let through')
  eq('next: the second package\'s sign-off', next().value.step, 'signoff-base-b')
  r = ok('release-signoff.js base-b --dry-run', bare(layer, 'release-signoff.js', B, '--dry-run'))
  eq('release-signoff.js base-b --dry-run: nothing written, its copy back', [r.json?.commit, r.json?.dry, head(B), git(`${root}/tree/${B}`, 'rev-parse', 'HEAD'), git(`${root}/tree/${B}`, 'status', '--porcelain')], [signedAt[B], true, bMain, bMain, ''])
  r = ok('release-signoff.js base-b', bare(layer, 'release-signoff.js', B))
  eq('release-signoff.js base-b: signed off', [r.json, signoffOf(B)], [{ package: B, commit: signedAt[B], dry: false, already: false, signoff: head(B), findings: [] }, signedAt[B]])
  eq('its full report with the sign-off, the later info kept', [mainOf(B, 'diff', '--name-only', 'main^', 'main').split('\n'), mainOf(B, 'show', 'main:README.md'), mainOf(B, 'log', '-1', '--format=%s', 'main')], [['package.json', 'test-reports/full/full.json'], '# base-b, said later', `release-x: signoff.integration, ${signedAt[B]}`])
  log('done', 'signoff-base-b', 'signed off')
  eq('next: the second package\'s release', next().value.step, 'release-base-b')
  eq('publish.js base-b --dry-run', [ok('publish.js base-b --dry-run', bare(layer, 'publish.js', B, '--dry-run')).json?.judged, existsSync(`${root}/created-base-b`)], [JUDGED, false])
  ok('publish.js base-b', bare(layer, 'publish.js', B))
  const created = existsSync(`${root}/created-base-b`) ? read(`${root}/created-base-b`) : ''
  has('its release, at the signed-off commit', created, `release\ncreate\nr-${signedAt[B].slice(0, 7)}\n-R\n${B}\n--target\n${signedAt[B]}\n--latest\n`)
  has('its notes', created, `${B} released at ${signedAt[B]}\n\nKnown issues, pages an agent judged to fail a rule:\n\n- README.md: what: it retells the code\n\nPages an agent gave no verdict on:\n\n- docs/a.md: what: no verdict: no answer\n`)
  log('done', 'release-base-b', 'released')
  commits('release-base-b: released')
  eq('next: ripple', next().value.step, 'ripple')

  // Nothing the layer ignores committed: the build, the root, its modules.
  eq('the root and the build there', ['build', 'package.json', 'pear-full-square', 'node_modules'].map(n => existsSync(`${layer}/workspace/${n}`)), [true, true, true, true])
  eq('nothing ignored committed', git(layer, 'ls-files', '--cached', '--ignored', '--exclude-standard'), '')
  eq('the packages and the bases committed, all of it pushed', [git(layer, 'ls-tree', '--name-only', 'origin/task/release-x', 'workspace/').split('\n'), git(layer, 'status', '--porcelain')], [['workspace/README.md', 'workspace/bases.json', 'workspace/haiccing'], ''])

  // Another release of both, its own list. The first passing now: a clean
  // run, integrated, signed off, each again done already, its build there;
  // its release failing, its evaluation sending local on; the second
  // integrated again since, its own build gone too. The first's build gone:
  // no release; integrated again, built and not tested, nothing pushed; a
  // workspace change, another content or one its content does not show,
  // stopped, no build to release; undone, built, and released.
  ok('open.js --release again', bare(main, 'open.js', '--release', 'again', A, B))
  const again = `${root}/again`
  git(root, 'clone', '-q', '-b', 'task/release-again', `${root}/origins/${CPI}`, again)
  logIn(again, 'done', 'open', 'opened')
  for (const n of [A, B]) ok(`setup.js ${n}, again`, bare(again, 'setup.js', n, '--release'))
  logIn(again, 'done', 'setup', 'both set up')
  writeFileSync(`${root}/mode-base-a`, 'passed')
  const asked = () => { const a = existsSync(`${root}/asked`) ? read(`${root}/asked`).trim().split('\n') : []; rmSync(`${root}/asked`, { force: true }); return a }
  const AGAIN = n => ['package/assemble', 'package/bundle'].map(t => `${t} ${n.split('/')[1]}`)
  const builds = at => existsSync(`${at}/workspace/build/haiccing/manifest.json`) ? [A, B].filter(n => json(`${at}/workspace/build/haiccing/manifest.json`).packages[n]?.content === `${n.split('/')[1]}-built`) : []
  const releasedA = () => existsSync(`${root}/created-base-a`) ? read(`${root}/created-base-a`) : ''
  const CREATED = `release\ncreate\nr-${signedAt[A].slice(0, 7)}\n-R\n${A}\n--target\n${signedAt[A]}\n--latest\n`
  asked()
  r = ok('integrate.js base-a, passing', bare(again, 'integrate.js', A))
  eq('integrate.js base-a, passing: tested, nothing signed off', [r.json?.already, r.json?.ok, r.json?.judged, signoffOf(A), builds(again), asked()], [undefined, true, [], null, [A], ['package/test base-a']])
  logIn(again, 'done', 'integrate-base-a', 'passed')
  eq('next: its sign-off', next(again).value.step, 'signoff-base-a')
  eq('release-signoff.js base-a: signed off', [ok('release-signoff.js base-a', bare(again, 'release-signoff.js', A)).json?.signoff, signoffOf(A)], [head(A), signedAt[A]])
  const aSigned = head(A)
  eq('release-signoff.js base-a again: nothing done', [ok('release-signoff.js base-a again', bare(again, 'release-signoff.js', A)).json, head(A)], [{ package: A, commit: signedAt[A], dry: false, already: true, findings: [] }, aSigned])
  logIn(again, 'done', 'signoff-base-a', 'signed off')
  eq('integrate.js base-a again, its build there: done already', [ok('integrate.js base-a again', bare(again, 'integrate.js', A)).json, asked()], [{ package: A, commit: signedAt[A], already: true, findings: [] }, []])
  writeFileSync(`${root}/gh-fails`, '')
  r = bare(again, 'publish.js', A)
  eq('publish.js base-a, gh failing: stopped, not released', [r.status, releasedA()], [1, ''])
  rmSync(`${root}/gh-fails`)
  eq('next: its release', next(again).value.step, 'release-base-a')
  logIn(again, 'failed', 'release-base-a', 'gh failed')
  evaluated(again, 'release-base-a')
  eq('its release to run again: local sent on, the second package\'s integrate next', next(again).value.step, 'integrate-base-b')
  const integrated = [A, B].map(head)
  const NO_BUILD = `${A}: no build of ${signedAt[A]} in workspace/build/ (integrate.js)`
  eq('integrate.js base-b, its build gone: built again, its judged failures taken', [ok('integrate.js base-b, its build gone', bare(again, 'integrate.js', B)).json, builds(again), asked(), ok('publish.js base-b --dry-run, built again', bare(again, 'publish.js', B, '--dry-run')).json?.judged], [{ package: B, commit: signedAt[B], already: true, built: true, findings: [] }, [B], AGAIN(B), JUDGED])
  r = bare(again, 'publish.js', A)
  eq('publish.js base-a, its build gone: stopped', [r.status, r.err], [1, NO_BUILD])
  eq('integrate.js base-a --dry-run, its build gone: said, nothing built', [ok('integrate.js base-a --dry-run, its build gone', bare(again, 'integrate.js', A, '--dry-run')).json, builds(again), asked()], [{ package: A, commit: signedAt[A], already: true, dry: true, toBuild: true, findings: [] }, [B], []])
  write(`${again}/workspace/${A}`, { 'README.md': '# base-a, not signed off\n' })
  r = bare(again, 'integrate.js', A)
  eq('integrate.js base-a, another content: stopped, no build left', [r.status, r.out, builds(again), asked()], [1, '', [], AGAIN(A)])
  has('integrate.js base-a, another content, said', r.err, `${A}: integrated at ${signedAt[A]}, its build not made again: its content base-a-other, its full report's base-a-built`)
  // a change the stand-in's content does not show: the workspace's compare
  write(`${again}/workspace/${A}`, { 'README.md': '# base-a\n', 'NOTES.md': '# Not signed off\n' })
  r = bare(again, 'integrate.js', A)
  eq('integrate.js base-a, a file not signed off, its content the same: stopped', [r.status, r.out, asked()], [1, '', AGAIN(A)])
  has('integrate.js base-a, a file not signed off, said', r.err, `${A}: the workspace differs from its signed-off commit ${signedAt[A]}: NOTES.md`)
  r = bare(again, 'publish.js', A)
  eq('publish.js base-a, that build: not taken', [r.status, r.err], [1, NO_BUILD])
  rmSync(`${again}/workspace/${A}/NOTES.md`)
  eq('integrate.js base-a, its build gone: built again, not tested', [ok('integrate.js base-a, its build gone', bare(again, 'integrate.js', A)).json, builds(again), asked()], [{ package: A, commit: signedAt[A], already: true, built: true, findings: [] }, [A], AGAIN(A)])
  ok('publish.js base-a', bare(again, 'publish.js', A))
  has('base-a released, at the signed-off commit', releasedA(), CREATED)
  // The same from a second release's layer, its copy at the signed-off
  // commit, without its full report: taken from its main.
  rmSync(`${root}/created-base-a`)
  ok('open.js --release z', bare(main, 'open.js', '--release', 'z', A))
  const second = `${root}/second`
  git(root, 'clone', '-q', '-b', 'task/release-z', `${root}/origins/${CPI}`, second)
  ok('setup.js base-a, a second layer', bare(second, 'setup.js', A, '--release'))
  eq('a second layer: no full report in its copy', existsSync(`${second}/workspace/${A}/test-reports`), false)
  // no build there, then one not integrate.js's: another run's, its entry
  // at another commit, as a release's seeded for another package
  r = bare(second, 'publish.js', A)
  eq('a second layer, publish.js base-a, nothing integrated: stopped', [r.status, r.err], [1, NO_BUILD])
  sh(root, 'cp', ['-a', `${again}/workspace/build`, `${second}/workspace/build`])
  const others = json(`${second}/workspace/build/haiccing/manifest.json`)
  others.packages[A].commit = 'f'.repeat(40)
  writeFileSync(`${second}/workspace/build/haiccing/manifest.json`, JSON.stringify(others))
  r = bare(second, 'publish.js', A)
  eq('a second layer, publish.js base-a, a build at another commit: stopped, nothing released', [r.status, r.err, releasedA()], [1, NO_BUILD, ''])
  eq('a second layer, integrate.js base-a: built, not tested', [ok('integrate.js base-a, a second layer', bare(second, 'integrate.js', A)).json, builds(second), asked(), read(`${second}/workspace/${A}/test-reports/full/full.json`) === mainOf(A, 'show', 'main:test-reports/full/full.json')], [{ package: A, commit: signedAt[A], already: true, built: true, findings: [] }, [A], AGAIN(A), true])
  ok('publish.js base-a, a second layer', bare(second, 'publish.js', A))
  has('a second layer, base-a released', releasedA(), CREATED)
  eq('nothing pushed by either', [A, B].map(head), integrated)

  // An installer through the three: nothing built, its sign-off alone, its
  // release its script at the signed-off commit.
  ok('open.js --release installer', bare(main, 'open.js', '--release', 'installer', I))
  const third = `${root}/third`
  git(root, 'clone', '-q', '-b', 'task/release-installer', `${root}/origins/${CPI}`, third)
  ok('setup.js, an installer', bare(third, 'setup.js', I, '--release'))
  r = ok('integrate.js, an installer', bare(third, 'integrate.js', I))
  eq('integrate.js, an installer: ok, nothing built', [r.json?.pre, r.json?.ok, r.json?.commit, signoffOf(I), existsSync(`${third}/workspace/build`), asked()], [null, true, signedAt[I], null, false, []])
  ok('release-signoff.js, an installer', bare(third, 'release-signoff.js', I))
  eq('release-signoff.js, an installer: its sign-off alone', [signoffOf(I), mainOf(I, 'diff', '--name-only', 'main^', 'main')], [signedAt[I], 'package.json'])
  eq('integrate.js, an installer again: done already', ok('integrate.js, an installer again', bare(third, 'integrate.js', I)).json, { package: I, commit: signedAt[I], already: true, findings: [] })
  ok('publish.js, an installer', bare(third, 'publish.js', I))
  const createdI = read(`${root}/created-base-installer`)
  has('publish.js, an installer: its release', createdI, `--target\n${signedAt[I]}\n--latest\n`)
  eq('publish.js, an installer: its script at the signed-off commit', [createdI.trim().split('/').at(-1), read(`${root}/installer`)], ['haicc-install.sh', 'echo install\n'])
  for (const l of ['release-again', 'release-z', 'release-installer']) ok(`close.js ${l}`, bare(main, 'close.js', l))

  // The list to its end: the report, the last commit after it, close next.
  log('done', 'ripple', 'none')
  eq('next: the report', next().value.step, 'report')
  log('done', 'report', 'base-b released')
  commits('report: base-b released')
  eq('next: close', [next().value.step, next().value.action], ['close', '`close.js release-<label>`'])

  // close.js as it is.
  eq('close.js release-x: its branch gone', [ok('close.js release-x', bare(main, 'close.js', 'release-x')).json?.deleted, branches()], [true, ['main', 'task/release-y']])
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `release: ${failures.length} failed` : 'release: ok')
if (failures.length) Bare.exit(1)
