// A run's entries in the tool log (docs/execution/layers.md, "The logs"):
// lib/log.js and lib/log.sh through each script that logs, on a scratch CPI
// at local's place in a scratch tree (test/cpi.js, its backlog/ an empty
// pair), a scratch layer, task/x, and, for the sh scripts, a second scratch
// CPI whose sources/ is a stand-in of its own, the logging module not in it;
// gh, npm and haicc stand-ins, GitHub's URLs read as a folder of bare
// repositories (git's url.<base>.insteadOf). Each script: its usage refused,
// an answered alone, refused; a run of it, started and answered, its outcome
// from its exit, why where it stopped, its stdout and exit as ever; one
// killed, started alone; one throwing, its exit Bare's, 134, still answered,
// said as Bare says it with no log: an error with its cause and a field of
// its own, a string, a rejection; open.js, close.js and agent.js with
// base-engineering-cpi's module not there or not loading, started and
// answered, exit 1, commit.js going on without it; sources-list.js where git
// has no branch, refused, answered alone;
// commit.js, started alone, in its commit, the layer clean, and answered
// where its push is refused. The pair: cpi/plan's in backlog/ from a layer
// too, cpi/task's and one of neither protocol's in the layer, each in
// backlog/ outside one. The step: the one given, the one under way, none for
// cpi/plan, one not of its form refused. A finding. A pair that cannot be
// written, the run going on. session.sh: each line of its log with its time,
// its outcome its last line's, its exit 0; sources.sh's last output with no
// line end, the outcome a line of its own; session.log not writable, the
// work done, said on stderr, its answer why. Every headline and detail read by
// the module's parseToolLog and parseDetail. Two sides' lines merged by
// CPI's .gitattributes, none lost, the step log not so. A script's temporary
// folder gone after it ended and after it stopped. CPI's own pair as it was.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/log.test.js   (from scripts/; CPI_MODULE, CPI_LOGGING: test/cpi.js)
import process from 'bare-process'
import { readFileSync, writeFileSync, appendFileSync, mkdtempSync, rmSync, mkdirSync, readdirSync, existsSync, symlinkSync, renameSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import Bundle from 'bare-bundle'
import { scratchCpi, moduleOf, SCRIPTS, LOGGING } from './cpi.js'

const { parseToolLog, parseDetail, append } = await moduleOf()

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }
const has = (what, text, part) => { if (!String(text).includes(part)) fail(`${what}: "${String(text).trim()}" without "${part}"`) }

const PAIR = ['headline.jsonl', 'detail.jsonl']
const ownPair = () => PAIR.map(f => readFileSync(`${SCRIPTS}/../backlog/${f}`, 'utf8'))
const own = ownPair()

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/log-test-`)
const env = {
  ...Object.fromEntries(Object.keys(process.env).map(k => [k, process.env[k]])),
  PATH: `${root}/bin:${process.env.PATH}`,
  TMPDIR: `${root}/tmp`,
  GIT_CONFIG_COUNT: '1',
  GIT_CONFIG_KEY_0: `url.file://${root}/origins/.insteadOf`,
  GIT_CONFIG_VALUE_0: 'https://github.com/',
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.invalid'
}
const spawned = (cwd, cmd, args) => {
  const r = spawnSync(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
  return { status: r.status, out: String(r.stdout).trim(), err: String(r.stderr).trim() }
}
const sh = (cwd, cmd, ...args) => {
  const r = spawned(cwd, cmd, args)
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${r.err}`)
  return r.out
}
const git = (cwd, ...args) => sh(cwd, 'git', ...args)
const write = (dir, files) => { for (const [p, t] of Object.entries(files)) { mkdirSync(`${dir}/${p}`.slice(0, `${dir}/${p}`.lastIndexOf('/')), { recursive: true }); writeFileSync(`${dir}/${p}`, t) } }
const command = (name, text) => { write(`${root}/bin`, { [name]: `#!/bin/sh\n${text}\n` }); sh(root, 'chmod', '+x', `${root}/bin/${name}`) }

// A pair's entries, each headline with its detail, by their guid; [] for a
// folder with none.
const entriesOf = dir => {
  if (!existsSync(`${dir}/headline.jsonl`)) return []
  const details = parseDetail(readFileSync(`${dir}/detail.jsonl`, 'utf8'))
  return parseToolLog(readFileSync(`${dir}/headline.jsonl`, 'utf8')).map(h => {
    const d = details.find(x => x.guid === h.guid)
    if (d?.time !== h.time) fail(`${h.action} ${h.event}: no detail of its guid and time`)
    return { ...h, line: d?.line, ms: d?.ms }
  })
}
const shape = e => [e.action, e.event, e.level, e.outcome ?? null]
// A run's two entries: started, its arguments; answered, its outcome, why
// where not ok, its ms.
const ran = (what, action, entries, said, outcome, why = null) => {
  eq(`${what}: its entries`, entries.map(shape), [[action, 'started', 'info', null], [action, 'answered', 'info', outcome]])
  const [s, a] = entries
  eq(`${what}: its arguments`, s?.line, said)
  if (why === null) eq(`${what}: its answer`, a?.line, `${said}: ok, exit 0`)
  else has(`${what}: why`, a?.line, why)
  eq(`${what}: its ms on its answer alone`, [s?.ms, Number.isInteger(a?.ms)], [undefined, true])
}
const refused = (what, action, entries, why) => {
  eq(`${what}: an answered alone`, entries.map(shape), [[action, 'answered', 'info', 'refused']])
  has(`${what}: why`, entries[0]?.line, why)
}

const LIST = `# Steps

- 2. [A cloud] open: \`task/<label>\`, the model copied in (\`open.js\`)
- 4. [A cloud] plan: \`plan.md\` (the task leader)
- 6. [A cloud] setup: the packages into \`workspace/\` (\`setup.js\`)
`

// The scripts on Bare.
function onBare () {
  const given = env.CPI_MODULE
  const cpi = scratchCpi(`${root}/tree/splectrum/engineering-cpi`)
  // sources/platform-state/ the scratch CPI's own, the link taken off
  rmSync(`${cpi}/sources/platform-state`, { force: true })
  const SOURCES_JSON = '{ "code": ["haiccing/base-a"] }\n'
  write(cpi, { '.gitignore': 'sources\nnode_modules\n', 'model-task/steps.md': LIST, 'scripts/sources.json': SOURCES_JSON })
  git(cpi, 'init', '-q', '-b', 'main')
  git(cpi, 'add', '-A')
  git(cpi, 'commit', '-q', '-m', 'main')
  git(root, 'init', '-q', '--bare', '-b', 'main', `${root}/origin.git`)
  git(cpi, 'remote', 'add', 'origin', `${root}/origin.git`)
  git(cpi, 'push', '-q', 'origin', 'main')

  // A script run from a folder: its exit, its output, the entries it added
  // to backlog/'s pair (plan) and to the folder's own (layer).
  const bare = (cwd, name, ...args) => {
    const was = [`${cpi}/backlog`, cwd].map(d => entriesOf(d).length)
    const r = spawned(cwd, process.execPath, [`${cpi}/scripts/${name}`, ...args])
    const [plan, layer] = [`${cpi}/backlog`, cwd].map((d, k) => entriesOf(d).slice(was[k]))
    return { ...r, plan, layer }
  }

  // Each script's usage, from a folder that is no layer: refused, exit 2, in
  // backlog/'s pair, no step.
  const USAGES = {
    'cpi/plan': { platform_state: ['x'], open: ['Bad_Label'], close: ['Bad_Label'], agent: [] },
    'cpi/task': { setup: [], update: [], test: [], rebase: [], commit: ['a', 'b'], push: [], integrate: [], release_signoff: [], publish: [] }
  }
  let r
  for (const [protocol, scripts] of Object.entries(USAGES)) {
    for (const [key, args] of Object.entries(scripts)) {
      const name = key.replace('_', '-')
      r = bare(cpi, `${name}.js`, ...args)
      eq(`${name}.js, its usage: its exit, its step`, [r.status, r.out, r.plan.map(e => e.step)], [2, '', [null]])
      refused(`${name}.js, its usage`, `${protocol}/${name}`, r.plan, `exit 2; bare <cpi>/scripts/${name}.js`)
    }
  }
  r = bare(cpi, 'test.js', 'haiccing/base-a')
  refused('test.js outside a layer', 'cpi/task/test', r.plan, 'not a task layer\'s root')
  // main's template has a list and no step log: no layer, nothing written in it
  r = bare(`${cpi}/model-task`, 'commit.js', 'a message')
  refused('commit.js in main\'s model-task/', 'cpi/task/commit', r.plan, 'not a task layer\'s root')
  eq('commit.js in main\'s model-task/: nothing written there', readdirSync(`${cpi}/model-task`), ['steps.md'])
  git(cpi, 'checkout', '-q', '-b', 'aside')
  r = bare(cpi, 'sources-list.js')
  refused('sources-list.js, not on main', 'cpi/plan/sources-list', r.plan, 'exit 2; not on main')
  // no branch there, git's own failure: as not on main, no run cut short.
  git(cpi, 'checkout', '-q', '--detach')
  r = bare(cpi, 'sources-list.js')
  eq('sources-list.js, no branch: its exit, what it says', [r.status, r.err], [2, 'not on main'])
  refused('sources-list.js, no branch', 'cpi/plan/sources-list', r.plan, 'exit 2; not on main')
  git(cpi, 'checkout', '-q', 'main')

  // open.js, and again: a script ended, and one stopped.
  const left = () => readdirSync(`${root}/tmp`)
  r = bare(cpi, 'open.js', 'x')
  eq('open.js: its answer on stdout as ever', [r.status, JSON.parse(r.out).branch], [0, 'task/x'])
  ran('open.js', 'cpi/plan/open', r.plan, 'cpi/plan/open x', 'ok')
  eq('open.js ended: its temporary folder gone', left(), [])
  r = bare(cpi, 'open.js', 'x')
  eq('open.js again: its exit, what it says', [r.status, r.out, r.err], [1, '', 'task/x: exists'])
  ran('open.js again', 'cpi/plan/open', r.plan, 'cpi/plan/open x', 'not ok', 'not ok, exit 1; task/x: exists')

  const layer = `${root}/x`
  git(root, 'clone', '-q', '-b', 'task/x', `${root}/origin.git`, layer)
  append(`${layer}/steps.jsonl`, { event: 'done', step: 'open', by: 'task-leader', note: 'opened' })

  // cpi/plan's, from the layer: in backlog/'s pair, no step.
  const planned = (name, args, ...rest) => {
    r = bare(layer, `${name}.js`, ...args)
    ran(`${name}.js`, `cpi/plan/${name}`, r.plan, [`cpi/plan/${name}`, ...args].join(' '), ...rest)
    eq(`${name}.js from a layer: no step, nothing in the layer's`, [r.plan.map(e => e.step), r.layer], [[null, null], []])
  }
  planned('close', ['none'], 'ok')
  planned('platform-state', [], 'ok')
  planned('agent', ['agent/none', '0123456'], 'not ok', 'agent/none: not there')
  command('gh', 'echo "[]"')
  planned('sources-list', [], 'ok')
  // Killed while it runs, by its gh: started alone.
  write(cpi, { 'scripts/sources.json': SOURCES_JSON })
  command('gh', 'kill -9 $PPID')
  r = bare(cpi, 'sources-list.js')
  eq('a run killed: a started alone', [r.status === 0, r.plan.map(shape)], [false, [['cpi/plan/sources-list', 'started', 'info', null]]])

  // base-engineering-cpi's module not there, or not loading: their usage
  // not checked without it, stopped, nothing opened or deleted.
  write(root, { 'throws/index.js': "throw new Error('not loading')\n", 'throws/package.json': '{ "type": "module" }\n' })
  const heads = () => git(cpi, 'ls-remote', '--heads', 'origin')
  const opened = heads()
  for (const [module, why] of [['none', 'MODULE_NOT_FOUND: Cannot find module'], ['throws', 'not loading']]) {
    env.CPI_MODULE = `${root}/${module}`
    for (const [name, ...args] of [['open', 'w'], ['close', 'x'], ['agent', 'agent/none', '0123456']]) {
      r = bare(layer, `${name}.js`, ...args)
      eq(`${name}.js, the module ${module}: its exit, nothing in the layer's`, [r.status, r.out, r.layer], [1, '', []])
      ran(`${name}.js, the module ${module}`, `cpi/plan/${name}`, r.plan, [`cpi/plan/${name}`, ...args].join(' '), 'not ok', `exit 1; ${root}/${module}: ${why}`)
    }
  }
  eq('without the module: nothing opened or deleted', heads(), opened)
  r = bare(layer, 'commit.js', 'without the module')
  eq('commit.js, the module not loading: committed, its step none', [r.status, r.layer.map(e => [e.event, e.step]), git(layer, 'log', '-1', '--format=%s', 'origin/task/x')], [0, [['started', null]], 'without the module'])
  if (given === undefined) delete env.CPI_MODULE
  else env.CPI_MODULE = given

  // cpi/task's, from the layer: in its pair, the step under way, plan.
  const task = (name, args, ...rest) => {
    r = bare(layer, `${name}.js`, ...args)
    ran(`${name}.js`, `cpi/task/${name}`, r.layer, [`cpi/task/${name}`, ...args].join(' '), ...rest)
    eq(`${name}.js: the step under way, nothing in backlog/'s`, [r.layer.map(e => e.step), r.plan], [['plan', 'plan'], []])
  }
  const A = 'haiccing/base-a'
  const before = left() // the killed run's, its folder left
  write(layer, { 'workspace/also/haiccing/base-docs-z/README.md': 'z\n' })
  task('setup', [A], 'not ok', 'git clone')
  eq('setup.js stopped: its temporary folder gone', left(), before)
  task('update', [A], 'ok')
  task('test', [A], 'not ok', 'haiccing/base-docs-z: no base')
  task('rebase', [A], 'not ok', 'neither a package')
  task('push', [A, 'HEAD', '--dry-run'], 'not ok', 'no base in workspace/bases.json')
  task('integrate', [A], 'not ok', 'not in the workspace')
  task('release-signoff', [A], 'not ok', 'not in the workspace')
  task('publish', ['none', '--split'], 'not ok', 'no manifest')
  r = bare(cpi, 'publish.js', 'none', '--split', '--step=setup')
  ran('publish.js outside a layer', 'cpi/task/publish', r.plan, 'cpi/task/publish none --split', 'not ok', 'no manifest')
  eq('publish.js outside a layer: no step', r.plan.map(e => e.step), [null, null])

  // The step given; not of its form, or without its value, refused.
  r = bare(layer, 'update.js', A, '--step=evaluate push')
  eq('--step given: its step, its arguments without it', [r.status, r.layer.map(e => e.step), r.layer[0]?.line], [0, ['evaluate push', 'evaluate push'], `cpi/task/update ${A}`])
  for (const step of ['--step=9.2', '--step']) {
    r = bare(layer, 'update.js', A, step)
    eq(`${step}: its exit, its step`, [r.status, r.layer.map(e => e.step)], [2, [null]])
    refused(step, 'cpi/task/update', r.layer, `${step}: not a step`)
  }

  // action.js: neither protocol in the layer's pair, cpi/plan's in
  // backlog/'s; a bundle that does not load, answered.
  const bundle = (name, text) => {
    const b = new Bundle()
    b.write('/main.mjs', text, { main: true })
    writeFileSync(`${root}/${name}.bundle`, b.toBuffer())
    return `${root}/${name}.bundle`
  }
  const good = bundle('good', "export async function run (target) { return { target, ok: true, message: 'done', attachments: [] } }")
  r = bare(layer, 'action.js', good, 'bundle/base-diff')
  eq('action.js, neither protocol, in a layer', [r.status, r.out, r.layer.map(e => [...shape(e), e.step]), r.plan], [0, 'done', [['bundle/base-diff', 'started', 'info', null, 'plan'], ['bundle/base-diff', 'answered', 'info', 'ok', 'plan']], []])
  r = bare(layer, 'action.js', good, 'cpi/plan/take', 'x')
  eq('action.js, cpi/plan\'s, in a layer', [r.status, r.plan.map(e => [e.action, e.event, e.step]), r.layer], [0, [['cpi/plan/take', 'started', null], ['cpi/plan/take', 'answered', null]], []])
  r = bare(layer, 'action.js', bundle('broken', "throw new Error('not loading')"), 'a/b')
  eq('action.js, a bundle that does not load', [r.status === 0, r.layer.map(shape)], [false, [['a/b', 'answered', 'info', 'not ok']]])
  has('action.js, a bundle that does not load: why', r.layer[0]?.line, 'not loading')

  // A finding, and a throw nothing caught, in a script of its own.
  write(`${cpi}/scripts`, { 'found.js': "import { logRun } from './lib/log.js'\nconst { args, started, finding } = logRun('cpi/task/found')\nstarted()\nfinding('a copy not equal')\nif (args[0] === 'throw') throw new Error('broken')\n" })
  r = bare(layer, 'found.js')
  eq('a finding, between its two', r.layer.map(e => [e.event, e.level, e.line]), [['started', 'info', 'cpi/task/found'], ['finding', 'warn', 'a copy not equal'], ['answered', 'info', 'cpi/task/found: ok, exit 0']])
  r = bare(layer, 'found.js', 'throw')
  eq('a throw: answered, not ok, why', r.layer.slice(2).map(e => [e.event, e.outcome, e.line]), [['answered', 'not ok', 'cpi/task/found throw: not ok, exit 134; broken']])
  has('a throw: said as ever', r.err, 'Uncaught Error: broken')
  // Said as Bare says it, the same throw with no log: the traces' own
  // places aside.
  const THROWS = `const error = () => Object.assign(new Error('broken', { cause: new Error('the cause') }), { code: 'ITS_CODE' })
const how = { error: () => { throw error() }, string: () => { throw 'a string' }, rejected: () => { Promise.reject(error()) } }[process.argv[2]]
how()
`
  write(`${cpi}/scripts`, {
    'plain.js': `import process from 'bare-process'\n${THROWS}`,
    'logged.js': `import process from 'bare-process'\nimport { logRun } from './lib/log.js'\nlogRun('cpi/task/logged')\n${THROWS}`
  })
  const saidOf = (name, how) => bare(layer, name, how).err.replace(/^ *at .*?( \{|,)?$/gm, '$1')
  for (const [how, parts] of [['error', ['Uncaught Error: broken', '[cause]: Error: the cause', "code: 'ITS_CODE'"]], ['string', ["Uncaught 'a string'"]], ['rejected', ['Uncaught (in promise) Error: broken', '[cause]']]]) {
    const said = saidOf('logged.js', how)
    for (const part of parts) has(`a throw, ${how}`, said, part)
    eq(`a throw, ${how}: as Bare says it`, said.replace(/\n+/g, '\n'), saidOf('plain.js', how).replace(/\n+/g, '\n'))
  }
  eq('a throw: its exit Bare\'s', sh(layer, 'sh', '-c', `"${process.execPath}" "${cpi}/scripts/found.js" throw 2>/dev/null; echo $?`), '134')

  // commit.js: its started alone, in its commit, the layer clean; its push
  // refused, answered.
  r = bare(layer, 'commit.js', 'the work in')
  eq('commit.js: a started alone, its message in it', [r.status, r.layer.map(e => [e.event, e.line])], [0, [['started', 'cpi/task/commit the work in']]])
  eq('commit.js: its entry committed, the layer clean', [git(layer, 'status', '--porcelain'), git(layer, 'show', 'HEAD:detail.jsonl').split('\n').at(-1).includes('the work in')], ['', true])
  const other = `${root}/other`
  git(root, 'clone', '-q', '-b', 'task/x', `${root}/origin.git`, other)
  git(other, 'commit', '-q', '--allow-empty', '-m', 'a second writer')
  git(other, 'push', '-q', 'origin', 'task/x')
  r = bare(layer, 'commit.js', 'more')
  ran('commit.js, its push refused', 'cpi/task/commit', r.layer, 'cpi/task/commit more', 'not ok', 'diverged: one writer at a time')

  // A pair that cannot be written, a folder in each one's place.
  const shut = `${root}/shut`
  write(shut, { 'steps.md': LIST, 'steps.jsonl': '' })
  git(shut, 'init', '-q', '-b', 'task/shut')
  for (const f of PAIR) mkdirSync(`${shut}/${f}`)
  const w = spawned(shut, process.execPath, [`${cpi}/scripts/update.js`, A])
  eq('a pair not written: the run going on', [w.status, JSON.parse(w.out).package, w.err], [0, A, ''])
}

// The sh scripts, the logging module not there: sources/ a stand-in, haicc's
// Bare one answering a line, or stopping while <root>/stop is there.
function onSh () {
  const cpi = `${root}/sh-cpi`
  const backlog = `${cpi}/backlog`
  write(cpi, {
    'backlog/headline.jsonl': '',
    'backlog/detail.jsonl': '',
    'sources/bin/haicc': '#!/bin/sh\nexit 0\n',
    'sources/haicc/bare/bin/bare': `#!/bin/sh\n[ -f "${root}/stop" ] && { echo "a clone refused" >&2; exit 1; }\necho '{"answer":1}'\n`,
    'sources/haicc/sources.list': `folder:${root}/gone\n`,
    'sources/code/haiccing/base-linux-haicc/.git/keep': ''
  })
  sh(root, 'cp', '-a', SCRIPTS, `${cpi}/scripts`)
  sh(root, 'chmod', '+x', `${cpi}/sources/bin/haicc`, `${cpi}/sources/haicc/bare/bin/bare`)
  symlinkSync('haicc/sources', `${cpi}/sources/release`)
  const run = (name, ...args) => {
    const was = entriesOf(backlog).length
    const r = spawned(root, 'sh', [`${cpi}/scripts/${name}`, ...args])
    return { ...r, entries: entriesOf(backlog).slice(was) }
  }

  let r = run('sources.sh')
  eq('sources.sh: its exit, its output as ever', [r.status, r.out, r.err], [0, '{"answer":1}', ''])
  ran('sources.sh', 'cpi/plan/sources', r.entries, 'cpi/plan/sources', 'ok')
  eq('sources.sh: the module\'s fields, in their order', PAIR.map(f => Object.keys(JSON.parse(readFileSync(`${backlog}/${f}`, 'utf8').trim().split('\n').at(-1)))), [['action', 'event', 'level', 'step', 'outcome', 'guid', 'time'], ['line', 'ms', 'guid', 'time']])
  r = run('sources.sh', '--a "quoted" \\ one')
  eq('sources.sh, its usage: its exit', r.status, 2)
  refused('sources.sh, its usage', 'cpi/plan/sources', r.entries, '--a "quoted" \\ one: refused, exit 2; sh <cpi>/scripts/sources.sh')
  write(root, { stop: '' })
  r = run('sources.sh')
  eq('sources.sh, sources.js stopping: its exit, what it says', [r.status, r.err], [1, 'a clone refused'])
  ran('sources.sh, sources.js stopping', 'cpi/plan/sources', r.entries, 'cpi/plan/sources', 'not ok', 'not ok, exit 1; sources.js: exit 1')

  r = run('sources-prune.sh')
  has('sources-prune.sh: what it says', r.out, `${root}/gone: gone, taken off`)
  ran('sources-prune.sh', 'cpi/plan/sources-prune', r.entries, 'cpi/plan/sources-prune', 'ok')
  rmSync(`${cpi}/sources/haicc/sources.list`)
  r = run('sources-prune.sh')
  eq('sources-prune.sh, no list: its exit', r.status, 1)
  ran('sources-prune.sh, no list', 'cpi/plan/sources-prune', r.entries, 'cpi/plan/sources-prune', 'not ok', 'not there; nothing pruned')

  // session.sh: sources.sh failed, then ok, then npm failed.
  const session = (what, last, outcome, why) => {
    r = run('session.sh')
    const lines = readFileSync(`${cpi}/sources/session.log`, 'utf8').trimEnd().split('\n')
    eq(`${what}: its exit, each line with its time`, [r.status, lines.filter(l => !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z /.test(l))], [0, []])
    has(`${what}: its last line`, lines.at(-1), last)
    ran(what, 'cpi/plan/session', r.entries.filter(e => e.action === 'cpi/plan/session'), 'cpi/plan/session', outcome, why)
    return lines
  }
  session('session.sh, sources.sh failed', 'Z session: failed: sources.sh, exit 1', 'not ok', 'not ok, exit 0; session: failed: sources.sh, exit 1')
  eq('session.sh: sources.sh\'s own entries within', r.entries.map(e => [e.action, e.event]), [['cpi/plan/session', 'started'], ['cpi/plan/sources', 'started'], ['cpi/plan/sources', 'answered'], ['cpi/plan/session', 'answered']])
  rmSync(`${root}/stop`)
  eq('session.sh: what sources.sh answers in its log', session('session.sh', 'Z session: ok: ', 'ok').length, 2)
  // sources.sh's last output with no line end: the outcome a line of its own.
  const SOURCES_SH = readFileSync(`${cpi}/scripts/sources.sh`, 'utf8')
  write(cpi, { 'scripts/sources.sh': "printf 'no line end' >&2\n" })
  eq('session.sh, an output with no line end', session('session.sh, an output with no line end', 'Z session: ok: ', 'ok').map(l => l.slice(l.indexOf('Z ') + 2).split(':')[0]), ['no line end', 'session'])
  // session.log not writable, a folder in its place: the work done, its
  // output on stderr, the outcome failed, why in its answer.
  rmSync(`${cpi}/sources/session.log`)
  mkdirSync(`${cpi}/sources/session.log`)
  for (const [what, text, why] of [
    ['ok', `echo done; touch "${root}/worked"`, "ok: scripts/'s packages in place"],
    ['failed', 'echo done; exit 3', 'failed: sources.sh, exit 3']
  ]) {
    write(cpi, { 'scripts/sources.sh': `${text}\n` })
    r = run('session.sh')
    eq(`session.log not written, the work ${what}: its exit`, r.status, 0)
    has(`session.log not written, the work ${what}: its output`, r.err, 'Z done')
    ran(`session.log not written, the work ${what}`, 'cpi/plan/session', r.entries, 'cpi/plan/session', 'not ok', `not ok, exit 0; session: failed: sources/session.log not written; ${why}`)
  }
  eq('session.log not written: the work done', existsSync(`${root}/worked`), true)
  rmSync(`${cpi}/sources/session.log`, { recursive: true })
  write(cpi, { 'scripts/sources.sh': SOURCES_SH })
  renameSync(`${cpi}/scripts/node_modules`, `${cpi}/scripts/aside`)
  command('npm', 'echo "npm: no network"; exit 1')
  session('session.sh, npm failed', 'Z session: failed: npm install in scripts/, exit 1', 'not ok', 'session: failed: npm install in scripts/, exit 1')

  // A pair that cannot be written: nothing said of it.
  renameSync(backlog, `${cpi}/aside`)
  const w = run('sources.sh')
  eq('sources.sh, a pair not written', [w.status, w.out, w.err, existsSync(backlog)], [0, '{"answer":1}', '', false])
}

// Two sides' lines merged, by CPI's own .gitattributes.
function merged () {
  const at = `${root}/merge`
  write(at, { '.gitattributes': readFileSync(`${SCRIPTS}/../.gitattributes`, 'utf8'), 'backlog/headline.jsonl': '', 'backlog/detail.jsonl': '' })
  const lines = side => [1, 2].map(n => `{"side":"${side}","n":${n}}\n`)
  const commit = side => {
    for (const f of PAIR) appendFileSync(`${at}/backlog/${f}`, lines(side).join(''))
    git(at, 'add', '-A')
    git(at, 'commit', '-q', '-m', side)
  }
  git(at, 'init', '-q', '-b', 'main')
  commit('before')
  git(at, 'checkout', '-q', '-b', 'side')
  commit('theirs')
  git(at, 'checkout', '-q', 'main')
  commit('ours')
  git(at, 'merge', '-q', '--no-edit', 'side')
  const want = ['before', 'theirs', 'ours'].flatMap(lines).sort()
  for (const f of PAIR) eq(`${f} merged, every line of both sides`, readFileSync(`${at}/backlog/${f}`, 'utf8').split(/(?<=\n)/).sort(), want)
  eq('the step log not merged so', git(at, 'check-attr', 'merge', 'steps.jsonl'), 'steps.jsonl: merge: unspecified')
}

try {
  mkdirSync(`${root}/tmp`)
  if (existsSync(LOGGING)) onBare()
  else fail(`no logging module at ${LOGGING}`)
  onSh()
  merged()
  eq('CPI\'s own pair as it was', ownPair(), own)
} catch (err) {
  fail(err.stack)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `log: ${failures.length} failed` : 'log: ok')
if (failures.length) Bare.exit(1)
