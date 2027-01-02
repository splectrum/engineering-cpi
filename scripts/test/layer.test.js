// The layer's scripts on a scratch layer, run from a scratch CPI (these
// scripts, its sources/ a stand-in: test/cpi.js): a temporary git
// repository, a bare repository its origin, the branch task/x, a fixture
// list (steps.md, by label, plan-review, module and
// closing-review carrying their routes) and its log (steps.jsonl), a
// second clone the other side.
// commit.js, which only commits: the layer's every change committed with the
// message given, a file added, changed and deleted, and pushed, its started
// entry in that commit, the layer clean after it, its answer { head }; the
// step log untouched, whatever it holds; it or the list not of its format,
// committed all the same, the entry's step none; code in an additional
// repository committed (no info-only check); nothing changed, its own entry
// alone; no message, an empty one, two, a flag, its usage, exit 2; outside a
// layer, CPI's main and its model-task/ (a steps.md there), refused, exit
// 2, nothing committed; a refused push stopping it, nothing merged, its
// answered not ok, the next commit carrying what was committed; the other
// side fetching, committing on its side. close.js,
// nothing of the sequence checked: a layer just opened, its log empty,
// deleted; the list run to its end, the task's line still in wip/, the
// layer deleted; a malformed label (Bad_Label) refused, exit 2, its usage,
// nothing deleted. open.js: a layer opened from main's model-task/ with an
// empty steps.jsonl; a malformed label refused the same, nothing pushed.
// action.js: --step=baseline taken, its headlines' step "baseline",
// --step='evaluate push' too; --step=9.2 and --step=Plan
// refused; without --step in a layer run: no position yet (a log empty), its
// step null; its step the step under way from the walk; a list not of its
// format, null, the run not refused; a refusal of its own (no such bundle),
// the step under way; cpi/task/next's null, its events on stderr the target
// dotted (cpi.task.next.said); outside a layer, CPI_MODULE unset,
// sources/code/'s module enough, its entries in the scratch CPI's
// backlog/; cpi/plan/sources-list's
// camelCase on stderr (cpi.plan.sourcesList.answered); the answered entry its
// ms, the run's own time, and on stderr at --log=warn and --log=error, the
// other info entries not; no log.jsonl written anywhere. Its headline.jsonl
// and detail.jsonl, where the logging module is there: an entry on both
// under one guid; a debug entry there at --log=info, not on stderr; a failed
// run's outcome, not ok, in the headline; a file that cannot be opened, the
// run going on; no logging module, or one that does not load, the run going
// on, neither file; each entry its own step, one not kept on stderr too;
// outside a layer, both in backlog/. A started entry before each, none where
// it refuses before the bundle is called.
// lib/layer.js's carried(pkg, at) and additional(at), on a layer of their
// own: the working tree's and a commit's, one result (folders only, a
// linked folder none, names without a ., node_modules left out, sorted), a
// later change only in the first, none where the path is not.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/layer.test.js   (from scripts/; CPI_MODULE, CPI_LOGGING: test/cpi.js)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, existsSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import Bundle from 'bare-bundle'
import { scratchCpi, moduleOf, MODULE, LOGGING } from './cpi.js'

const TOOL_LOG = 'headline.jsonl'
// Where the logging module is there: a run's entries written.
const logged = existsSync(LOGGING)
const { append, readLog } = await moduleOf()

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }
const has = (what, text, part) => { if (!String(text).includes(part)) fail(`${what}: "${String(text).trim()}" without "${part}"`) }

const sh = (cwd, cmd, args) => {
  const r = spawnSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${String(r.stderr).trim()}`)
  return String(r.stdout).trim()
}
const git = (cwd, ...args) => sh(cwd, 'git', args)
const ok = (what, r) => { if (r.status !== 0) fail(`${what}: exit ${r.status}, ${r.err || r.out}`); return r }
const refused = (what, r, code, part) => {
  if (r.status !== code) fail(`${what}: exit ${r.status}, not ${code} (${r.err || r.out})`)
  else if (part) has(what, r.err, part)
}

const LIST = `# Steps

A fixture task's list.

- 2. [A cloud] open: \`task/<label>\`, the model copied in (\`open.js\`)
- 4. [C cloud] plan: \`plan.md\`, made together (the task leader with the collaborator)
- 5. [C cloud] plan-review: in cycles; route: plan, plan-review (the reviewer, then the task leader with the collaborator)
- 6. [C cloud] setup: the packages into \`workspace/\` (\`setup.js\`)
- 7. [N/A cloud] update: as is (\`update.js\`)
- 9.1. [C cloud] module: the module's walk; route: module (the implementer, then the reviewer)
- 11. [C cloud] closing-review: the change whole; route: item n, package-test, closing-review (the reviewer, then the task leader with the collaborator)
- 12. [A local] push: \`--dry-run\` first, then the run (\`push.js\`)
- 16. [C cloud] digest: from the transcript and the logs (the task leader and a fresh agent, \`digester.md\`)
- [A local] close: the layer branch deleted, not logged (\`close.js\`)

## Notes

- A fixture.
`

const root = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/layer-test-`)
const identity = cwd => {
  git(cwd, 'config', 'user.email', 'test@example.invalid')
  git(cwd, 'config', 'user.name', 'test')
  git(cwd, 'config', 'commit.gpgsign', 'false')
}
try {
  // A scratch CPI: these scripts, its sources/ a stand-in.
  const cpi = scratchCpi(`${root}/cpi`)
  // A script run, its exit code, its output, its last line parsed.
  const bare = (cwd, name, ...args) => {
    const r = spawnSync(process.execPath, [`${cpi}/scripts/${name}`, ...args], { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout).trim()
    let json = null
    try { json = JSON.parse(out.split('\n').at(-1)) } catch {}
    return { status: r.status, out, err: String(r.stderr).trim(), json }
  }

  // The origin: main (wip/, model-task/), and the layer task/x.
  const origin = `${root}/origin.git`
  git(root, 'init', '-q', '--bare', origin)
  const main = `${root}/main`
  git(root, 'init', '-q', '-b', 'main', main)
  identity(main)
  mkdirSync(`${main}/wip`)
  mkdirSync(`${main}/model-task`)
  const WIP = '# wip/\n\n- `x`: the task in progress; pulls in: `y`\n  - `y`: a line it pulls in.\n'
  writeFileSync(`${main}/wip/README.md`, WIP)
  writeFileSync(`${main}/model-task/steps.md`, LIST)
  writeFileSync(`${main}/model-task/plan.md`, '# Plan\n')
  git(main, 'add', '-A')
  git(main, 'commit', '-q', '-m', 'main')
  git(main, 'remote', 'add', 'origin', origin)
  git(main, 'push', '-q', 'origin', 'main')

  // open.js: the layer from main's model-task/, its log empty.
  ok('open.js x', bare(main, 'open.js', 'x'))
  eq('the layer\'s files', git(main, 'ls-tree', '--name-only', 'origin/task/x').split('\n'), ['plan.md', 'steps.jsonl', 'steps.md'])
  eq('its steps.jsonl empty', git(main, 'show', 'origin/task/x:steps.jsonl'), '')
  refused('open.js x again', bare(main, 'open.js', 'x'), 1, 'exists')
  // A malformed label (the module's LABEL): refused, its usage, nothing pushed.
  const heads = () => git(main, 'ls-remote', '--heads', 'origin')
  const before = heads()
  refused('open.js Bad_Label', bare(main, 'open.js', 'Bad_Label'), 2, 'bare <cpi>/scripts/open.js <label>')
  eq('open.js Bad_Label, nothing pushed', heads(), before)

  // Cloud's checkout of the layer, and local's.
  const cloud = `${root}/cloud`
  const local = `${root}/local`
  for (const d of [cloud, local]) { git(root, 'clone', '-q', '-b', 'task/x', origin, d); identity(d) }
  const pull = d => { git(d, 'fetch', '-q', 'origin'); git(d, 'merge', '-q', '--ff-only', 'origin/task/x') }
  // A tool log's file, each line parsed; null for a file not written.
  const linesOf = f => existsSync(f) ? readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : null
  const PAIR = logged ? ['detail.jsonl', 'headline.jsonl'] : []
  // commit.js run in a checkout: its answer, its commit the remote's, with
  // the message and the files given, its own pair's among them, one entry,
  // started, its step; the step log as it was, the layer clean.
  const commits = (d, message, files, step) => {
    const was = { steps: readFileSync(`${d}/steps.jsonl`, 'utf8'), entries: linesOf(`${d}/${TOOL_LOG}`)?.length ?? 0, head: git(d, 'rev-parse', 'HEAD') }
    const r = ok(`commit.js, ${message}`, bare(d, 'commit.js', message))
    const head = git(d, 'rev-parse', 'HEAD')
    eq(`${message}: its answer, the commit made and pushed`, [r.json, git(d, 'rev-parse', 'HEAD^'), git(origin, 'rev-parse', 'task/x')], [{ head }, was.head, head])
    eq(`${message}: its message, what it holds`, [git(d, 'log', '-1', '--format=%B'), git(d, 'show', '--format=', '--name-only', 'HEAD').split('\n').sort()], [message, [...PAIR, ...files].sort()])
    eq(`${message}: the step log untouched, the layer clean`, [readFileSync(`${d}/steps.jsonl`, 'utf8'), git(d, 'status', '--porcelain')], [was.steps, ''])
    if (logged) {
      eq(`${message}: its entry, its step`, linesOf(`${d}/${TOOL_LOG}`).slice(was.entries).map(h => [h.action, h.event, h.step]), [['cpi/task/commit', 'started', step]])
      eq(`${message}: in its entry`, linesOf(`${d}/detail.jsonl`).at(-1).line, `cpi/task/commit ${message}`)
    }
  }

  // Its usage, and outside a layer: nothing committed.
  const place = d => [git(d, 'rev-parse', 'HEAD'), git(d, 'diff', '--cached', '--name-only')]
  const inCloud = place(cloud)
  for (const args of [[], [''], [' '], ['a', 'b'], ['--failed'], ['a', '--failed']]) refused(`commit.js ${JSON.stringify(args)}`, bare(cloud, 'commit.js', ...args), 2, 'bare <cpi>/scripts/commit.js "<message>"')
  eq('commit.js, its usage: nothing committed', place(cloud), inCloud)
  const onMain = place(main)
  writeFileSync(`${main}/new.md`, 'not a layer\'s\n')
  for (const d of [main, `${main}/model-task`]) refused(`commit.js from ${d.slice(root.length)}`, bare(d, 'commit.js', 'a'), 2, 'not a task layer\'s root')
  eq('commit.js outside a layer: nothing committed', place(main), onMain)
  git(main, 'clean', '-qfd')

  // At open, the log empty, no position yet: a file added, then one changed
  // and one deleted.
  writeFileSync(`${cloud}/notes.md`, 'a note\n')
  writeFileSync(`${cloud}/old.md`, 'an old one\n')
  commits(cloud, 'the notes in', ['notes.md', 'old.md'], null)
  writeFileSync(`${cloud}/notes.md`, 'another note\n')
  rmSync(`${cloud}/old.md`)
  const log = `${cloud}/steps.jsonl`
  append(log, { event: 'done', step: 'open', by: 'task-leader', note: 'the layer opened' })
  commits(cloud, 'open: the layer opened', ['notes.md', 'old.md', 'steps.jsonl'], 'plan')
  // A C line with no checkpoint, a review failed: nothing of the sequence
  // judged.
  append(log, { event: 'done', step: 'plan', by: 'task-leader', note: 'the plan made' })
  append(log, { event: 'failed', step: 'plan-review', by: 'reviewer', note: 'its points' })
  commits(cloud, 'In the review: "its points", $taken in', ['steps.jsonl'], 'plan-review')
  // Code in an additional repository: no info-only check.
  const code = 'workspace/also/haiccing/base-docs-z/index.js'
  mkdirSync(`${cloud}/workspace/also/haiccing/base-docs-z`, { recursive: true })
  writeFileSync(`${cloud}/${code}`, 'code\n')
  commits(cloud, 'the code in', [code], 'plan-review')
  // The list, then the log, not of its format: committed all the same.
  const steps = readFileSync(log, 'utf8')
  writeFileSync(`${cloud}/steps.md`, LIST.replace('- 2. [A cloud]', '- 2. [X cloud]'))
  commits(cloud, 'a list not of its format', ['steps.md'], null)
  writeFileSync(`${cloud}/steps.md`, LIST)
  writeFileSync(log, `${steps}not json\n`)
  commits(cloud, 'a log not of its format', ['steps.jsonl', 'steps.md'], null)
  writeFileSync(log, steps)
  commits(cloud, 'the log put right', ['steps.jsonl'], 'plan-review')
  // Nothing changed: its own entry alone.
  if (logged) commits(cloud, 'nothing new', [], 'plan-review')

  // A refused push, a second writer's: stopped, nothing merged, answered not
  // ok, the commit kept; the next one carrying it, once the second writer's
  // is taken off (the fixture's).
  const other = `${root}/other`
  git(root, 'clone', '-q', '-b', 'task/x', origin, other)
  identity(other)
  writeFileSync(`${other}/note.md`, 'a second writer\n')
  git(other, 'add', '-A')
  git(other, 'commit', '-q', '-m', 'a second writer')
  git(other, 'push', '-q', 'origin', 'task/x')
  const head = git(cloud, 'rev-parse', 'HEAD')
  const second = git(other, 'rev-parse', 'HEAD')
  writeFileSync(`${cloud}/notes.md`, 'not pushed yet\n')
  let r = bare(cloud, 'commit.js', 'the push refused')
  refused('commit.js, the push refused', r, 1, 'diverged: one writer at a time')
  eq('the push refused: no answer, nothing merged nor forced', [r.out, git(cloud, 'rev-list', '--count', `${head}..HEAD`), git(cloud, 'rev-list', '--merges', '--count', 'HEAD'), existsSync(`${cloud}/.git/MERGE_HEAD`), existsSync(`${cloud}/note.md`), git(origin, 'rev-parse', 'task/x')], ['', '1', '0', false, false, second])
  if (logged) eq('the push refused: its entries', linesOf(`${cloud}/${TOOL_LOG}`).slice(-2).map(h => [h.event, h.outcome ?? null]), [['started', null], ['answered', 'not ok']])
  git(origin, 'update-ref', 'refs/heads/task/x', head)
  writeFileSync(`${cloud}/notes.md`, 'pushed\n')
  commits(cloud, 'the next one', ['notes.md'], 'plan-review')
  eq('the next one carrying what was committed', git(origin, 'log', '--format=%s', `${head}..task/x`).split('\n'), ['the next one', 'the push refused'])

  // The other side: fetched, its own committed there, and back.
  pull(local)
  append(`${local}/steps.jsonl`, { event: 'done', step: 'push', by: 'task-leader', note: 'pushed' })
  commits(local, 'push: pushed', ['steps.jsonl'], 'digest')
  pull(cloud)
  append(log, { event: 'done', step: 'digest', by: 'digester', note: 'the digest done' })
  commits(cloud, 'digest: the digest done', ['steps.jsonl'], 'close')

  // close.js, nothing of the sequence checked: a layer just opened, its
  // log empty, deleted.
  ok('open.js z', bare(main, 'open.js', 'z'))
  // A malformed label: refused, its usage, nothing deleted.
  const present = git(main, 'ls-remote', '--heads', 'origin')
  refused('close.js Bad_Label', bare(local, 'close.js', 'Bad_Label'), 2, 'bare <cpi>/scripts/close.js <label>')
  eq('close.js Bad_Label, nothing deleted', git(main, 'ls-remote', '--heads', 'origin'), present)
  r = ok('close.js z, just opened', bare(local, 'close.js', 'z'))
  eq('z deleted', [r.json?.deleted, git(cloud, 'ls-remote', '--heads', 'origin', 'task/z')], [true, ''])

  // close, local's: the task's line still in wip/, the layer deleted.
  pull(local)
  r = ok('close.js, the list run to its end, x in wip/', bare(local, 'close.js', 'x'))
  eq('the layer deleted', [r.json?.deleted, git(cloud, 'ls-remote', '--heads', 'origin', 'task/x')], [true, ''])

  // action.js, without the logging module too: what its stderr says, and no
  // log.jsonl; with it, its headlines.
  // No log.jsonl in a folder a run was made from.
  const noLog = at => eq(`${at.slice(root.length)}: no log.jsonl`, existsSync(`${at}/log.jsonl`), false)
  // The events a run said on stderr.
  const events = r => r.err.split('\n').map(l => /^(?:error|warn|info|verbose|debug) (\S+): /.exec(l)?.[1]).filter(Boolean)
  const act = `${root}/act`
  mkdirSync(act)
  writeFileSync(`${act}/steps.md`, LIST)
  writeFileSync(`${act}/steps.jsonl`, '')
  const b = new Bundle()
  b.write('/main.mjs', "export async function run (target, { exec }) { exec.log('info', 'said', 'a line'); return { target, ok: true, message: 'done', attachments: [] } }", { main: true })
  writeFileSync(`${act}/t.bundle`, b.toBuffer())
  // A run's own headlines, those it adds: each given as of gives it.
  let seen = 0
  const heard = (what, of, want) => {
    const all = linesOf(`${act}/${TOOL_LOG}`) ?? []
    if (logged) eq(what, all.slice(seen).map(of), want)
    seen = all.length
  }
  ok('action.js --step=baseline', bare(act, 'action.js', 't.bundle', 'a/b', '--step=baseline'))
  heard('its headlines\' step', h => [h.event, h.step], [['started', 'baseline'], ['said', 'baseline'], ['answered', 'baseline']])
  // the answered entry: the run's own time, its ms
  if (logged) {
    const answered = linesOf(`${act}/detail.jsonl`)?.at(-1)
    if (!(Number.isInteger(answered?.ms) && answered.ms >= 0)) fail(`action.js: the answered entry its ms, the run's own time: ${JSON.stringify(answered)}`)
  }
  // --log=warn, --log=error: the info entries not on stderr, the answered
  // entry still there; the headlines both
  for (const level of ['warn', 'error']) {
    r = ok(`action.js --log=${level}`, bare(act, 'action.js', 't.bundle', 'a/b', '--step=baseline', `--log=${level}`))
    eq(`--log=${level}, on stderr`, events(r), ['a.b.answered'])
    heard(`--log=${level}, its headlines`, h => [h.event, h.level, h.step], [['started', 'info', 'baseline'], ['said', 'info', 'baseline'], ['answered', 'info', 'baseline']])
  }
  ok('action.js --step=\'evaluate push\'', bare(act, 'action.js', 't.bundle', 'a/b', '--step=evaluate push'))
  heard('a label with its pointer, its step', h => h.step, ['evaluate push', 'evaluate push', 'evaluate push'])
  for (const step of ['9.2', 'Plan', '9.x']) {
    refused(`action.js --step=${step}`, bare(act, 'action.js', 't.bundle', 'a/b', `--step=${step}`), 2, 'not a step, <label>[ <pointer>]')
    heard(`--step=${step}, its refusal's step`, h => [h.event, h.step, h.outcome], [['answered', null, 'refused']])
  }
  // Without --step in a layer: run, never refused. No position yet (its log
  // empty): its step null.
  ok('action.js a/b without --step, no position yet', bare(act, 'action.js', 't.bundle', 'a/b'))
  heard('no position yet, its step', h => h.step, [null, null, null])
  // The step under way, from the walk: plan-review done, its sign-off
  // awaited.
  for (const step of ['open', 'plan', 'plan-review']) append(`${act}/steps.jsonl`, { event: 'done', step, by: 'task-leader', note: step })
  ok('action.js a/b without --step', bare(act, 'action.js', 't.bundle', 'a/b'))
  heard('the step under way, its step', h => h.step, ['plan-review', 'plan-review', 'plan-review'])
  // A refusal of its own (no such bundle): the step under way.
  refused('action.js, no such bundle', bare(act, 'action.js', 'none.bundle', 'a/b'), 2, 'no such bundle')
  heard('a refusal, its step', h => [h.event, h.step], [['answered', 'plan-review']])
  // A list not of its format: the walk cannot run, null, the run not
  // refused.
  writeFileSync(`${act}/steps.md`, LIST.replace('- 2. [A cloud]', '- 2. [X cloud]'))
  ok('action.js, a list not of its format', bare(act, 'action.js', 't.bundle', 'a/b'))
  heard('a list not of its format, its step', h => h.step, [null, null, null])
  writeFileSync(`${act}/steps.md`, LIST)
  // cpi/task/next: null, whatever is under way; its events on stderr the
  // target dotted.
  r = ok('action.js cpi/task/next without --step', bare(act, 'action.js', 't.bundle', 'cpi/task/next'))
  eq('cpi/task/next, on stderr', events(r), ['cpi.task.next.started', 'cpi.task.next.said', 'cpi.task.next.answered'])
  heard('cpi/task/next, its headlines', h => [h.action, h.event, h.step], [['cpi/task/next', 'started', null], ['cpi/task/next', 'said', null], ['cpi/task/next', 'answered', null]])
  // A two-word action's: each name in camelCase.
  r = ok('action.js cpi/plan/sources-list', bare(act, 'action.js', 't.bundle', 'cpi/plan/sources-list'))
  eq('cpi/plan/sources-list, on stderr', events(r), ['cpi.plan.sourcesList.started', 'cpi.plan.sourcesList.said', 'cpi.plan.sourcesList.answered'])
  heard('cpi/plan/sources-list, none in the layer', h => h, [])
  noLog(act)
  // Outside a layer, CPI_MODULE unset: these scripts on sources/code/'s
  // module, nothing new needed from it; run ok, its entries in the scratch
  // CPI's backlog/, none where it is run from.
  const outside = `${root}/outside`
  mkdirSync(outside)
  writeFileSync(`${outside}/t.bundle`, b.toBuffer())
  const env = { ...process.env }
  delete env.CPI_MODULE
  const planned = linesOf(`${cpi}/backlog/${TOOL_LOG}`)?.length
  const o = spawnSync(process.execPath, [`${cpi}/scripts/action.js`, 't.bundle', 'a/b'], { cwd: outside, env, stdio: ['ignore', 'pipe', 'pipe'] })
  eq('outside a layer, sources/code/\'s module', [o.status, String(o.stdout).trim(), ...['log', 'headline', 'detail'].map(f => existsSync(`${outside}/${f}.jsonl`))], [0, 'done', false, false, false])
  if (logged) eq('outside a layer, its entries in backlog/', linesOf(`${cpi}/backlog/${TOOL_LOG}`).slice(planned).map(h => [h.action, h.event, h.step]), [['a/b', 'started', null], ['a/b', 'said', null], ['a/b', 'answered', null]])

  // Its log files: a layer a case, its bundle logging a debug entry and an
  // info one, its target x/fail answered not ok.
  const logs = new Bundle()
  logs.write('/main.mjs', "export async function run (target, { exec }) { exec.log('debug', 'seen', 'a detail'); exec.log('info', 'said', 'a line'); return { target, ok: target !== 'x/fail', message: 'done', attachments: [] } }", { main: true })
  const placed = (name, list = true, bundle = logs) => {
    mkdirSync(`${root}/${name}`)
    if (list) { writeFileSync(`${root}/${name}/steps.md`, LIST); writeFileSync(`${root}/${name}/steps.jsonl`, '') }
    writeFileSync(`${root}/${name}/t.bundle`, bundle.toBuffer())
    return `${root}/${name}`
  }
  // CPI_LOGGING naming no module, then one that throws at import: the run
  // ok, neither file.
  mkdirSync(`${root}/throws`)
  writeFileSync(`${root}/throws/index.js`, "throw new Error('not loading')\n")
  writeFileSync(`${root}/throws/package.json`, '{ "type": "module" }\n')
  for (const module of ['none', 'throws']) {
    const without = placed(`without-${module}`)
    const w = spawnSync(process.execPath, [`${cpi}/scripts/action.js`, 't.bundle', 'a/b'], { cwd: without, env: { ...process.env, CPI_LOGGING: `${root}/${module}` }, stdio: ['ignore', 'pipe', 'pipe'] })
    eq(`the logging module, ${module}`, [w.status, events({ err: String(w.stderr) }), existsSync(`${without}/headline.jsonl`), existsSync(`${without}/detail.jsonl`)], [0, ['a.b.started', 'a.b.said', 'a.b.answered'], false, false])
    noLog(without)
  }
  if (logged) {
    const on = placed('streams')
    r = ok('action.js, its log files', bare(on, 'action.js', 't.bundle', 'a/b', '--step=baseline', '--log=info'))
    const heads = linesOf(`${on}/headline.jsonl`)
    const details = linesOf(`${on}/detail.jsonl`)
    eq('headline.jsonl', heads?.map(({ guid, time, ...h }) => h), [
      { action: 'a/b', event: 'started', level: 'info', step: 'baseline' },
      { action: 'a/b', event: 'seen', level: 'debug', step: 'baseline' },
      { action: 'a/b', event: 'said', level: 'info', step: 'baseline' },
      { action: 'a/b', event: 'answered', level: 'info', step: 'baseline', outcome: 'ok' }
    ])
    eq('the debug entry not on stderr', events(r), ['a.b.started', 'a.b.said', 'a.b.answered'])
    eq('detail.jsonl, each its text', details?.map(d => d.line), ['a/b', 'a detail', 'a line', 'a/b: ok, exit 0; done'])
    eq('detail.jsonl, the run\'s ms on its answered entry alone', details?.map(d => Number.isInteger(d.ms)), [false, false, false, true])
    has('the same ms on stderr', r.err, `a.b.answered: a/b: ok, exit 0; done (${details?.at(-1).ms} ms)`)
    eq('an entry\'s guid, on both', details?.map(d => d.guid), heads?.map(h => h.guid))
    eq('an entry\'s time, on both', details?.map(d => d.time), heads?.map(h => h.time))
    eq('a guid an entry', new Set(heads?.map(h => h.guid)).size, 4)
    // A step: its ms on its entry, and on the run's.
    const timing = new Bundle()
    timing.write('/main.mjs', "export async function run (target, { exec }) { await exec.step('done', 'a step', async () => 1, 'info'); return { target, ok: true, message: 'done', attachments: [] } }", { main: true })
    const timed = placed('timed', true, timing)
    ok('action.js, a step', bare(timed, 'action.js', 't.bundle', 'a/b'))
    eq('a step\'s ms in detail.jsonl', linesOf(`${timed}/detail.jsonl`)?.map(d => [d.line.split(':')[0], Number.isInteger(d.ms)]), [['a/b', false], ['a step', true], ['a/b', true]])
    // A failed run, its outcome.
    refused('action.js x/fail', bare(on, 'action.js', 't.bundle', 'x/fail'), 1)
    eq('a failed run\'s outcome', linesOf(`${on}/headline.jsonl`)?.at(-1).outcome, 'not ok')
    // headline.jsonl a folder, not opened: the run ok, detail.jsonl written.
    const shut = placed('shut')
    mkdirSync(`${shut}/headline.jsonl`)
    ok('action.js, headline.jsonl not opened', bare(shut, 'action.js', 't.bundle', 'a/b'))
    eq('headline.jsonl not opened, the other', linesOf(`${shut}/detail.jsonl`)?.length, 4)
    // A verbose entry, not kept on stderr, then the step log appended to,
    // then an info one, then the log appended to again: each its own step.
    const moving = new Bundle()
    moving.write('/main.mjs', `export async function run (target, { exec }) { const { append } = await import('file://${MODULE}/index.js'); exec.log('verbose', 'before', 'a line'); append('steps.jsonl', { event: 'signed-off', step: 'plan-review', by: 'reviewer', note: 'n' }); exec.log('info', 'after', 'a line'); append('steps.jsonl', { event: 'done', step: 'setup', by: 'task-leader', note: 'n' }); return { target, ok: true, message: 'done', attachments: [] } }`, { main: true })
    const moved = placed('moved', true, moving)
    for (const step of ['open', 'plan', 'plan-review']) append(`${moved}/steps.jsonl`, { event: 'done', step, by: 'task-leader', note: step })
    ok('action.js, the step log appended to', bare(moved, 'action.js', 't.bundle', 'a/b'))
    eq('each entry its own step', linesOf(`${moved}/headline.jsonl`)?.map(h => [h.event, h.step]), [['started', 'plan-review'], ['before', 'plan-review'], ['after', 'setup'], ['answered', 'update']])
    // Outside a layer: both in backlog/, neither where it is run from.
    const off = placed('off', false)
    const both = () => ['headline', 'detail'].map(f => linesOf(`${cpi}/backlog/${f}.jsonl`).length)
    const were = both()
    ok('action.js outside a layer', bare(off, 'action.js', 't.bundle', 'a/b'))
    eq('outside a layer, no file', [existsSync(`${off}/headline.jsonl`), existsSync(`${off}/detail.jsonl`)], [false, false])
    eq('outside a layer, both in backlog/', both().map((n, k) => n - were[k]), [4, 4])
    for (const d of [on, timed, shut, moved, off]) noLog(d)
  }

  // lib/layer.js's listings, from a layer's root: carried(pkg, at) and
  // additional(at), the working tree's and a commit's.
  const { carried, additional } = await import(`${cpi}/scripts/lib/layer.js`)
  const lists = `${root}/lists`
  git(root, 'init', '-q', '-b', 'task/x', lists)
  identity(lists)
  const put = files => { for (const [p, t] of Object.entries(files)) { mkdirSync(`${lists}/${p}`.slice(0, `${lists}/${p}`.lastIndexOf('/')), { recursive: true }); writeFileSync(`${lists}/${p}`, t) } }
  const commit = message => { git(lists, 'add', '-A'); git(lists, 'commit', '-q', '-m', message); return git(lists, 'rev-parse', 'HEAD') }
  put({ 'workspace/haiccing/base-b/LICENSE': 'MIT\n' })
  const none = commit('none')
  const mods = 'workspace/haiccing/base-a/modules'
  put({
    [`${mods}/pear-full-square/x/index.js`]: 'x\n',
    [`${mods}/pear-full-square/x-y/index.js`]: 'x-y\n',
    [`${mods}/pear-full-square/NOTES.md`]: 'a file\n',
    [`${mods}/pear-full-square/.hidden/f`]: 'h\n',
    [`${mods}/haiccing/m/index.js`]: 'm\n',
    [`${mods}/node_modules/n/index.js`]: 'n\n',
    [`${mods}/.cache/c/f`]: 'c\n',
    [`${mods}/README.md`]: 'a file\n',
    'workspace/also/haiccing/base-docs-z/README.md': 'z\n',
    'workspace/also/splectrum/engineering-cpi/README.md': 'cpi\n'
  })
  const signed = commit('signed')
  put({ [`${mods}/pear-full-square/w/index.js`]: 'w\n', 'workspace/also/haiccing/base-docs-w/README.md': 'w\n' })
  // A linked folder, in the working tree only (git keeps it a link).
  sh(lists, 'ln', ['-s', 'x', `${mods}/pear-full-square/linked`])
  const here = process.cwd()
  process.chdir(lists)
  try {
    // The working tree: folders only (the linked one none), names without
    // a ., node_modules left out; sorted (x before x-y).
    eq('carried(), the working tree', carried('haiccing/base-a'), ['haiccing/m', 'pear-full-square/w', 'pear-full-square/x', 'pear-full-square/x-y'])
    eq('carried(), no modules/', carried('haiccing/base-b'), [])
    eq('additional(), the working tree', additional(), ['haiccing/base-docs-w', 'haiccing/base-docs-z', 'splectrum/engineering-cpi'])
    // A commit: what it holds, the same result (git lists x-y/ before x/);
    // none where the path is not in it.
    eq('carried(pkg, at)', carried('haiccing/base-a', signed), ['haiccing/m', 'pear-full-square/x', 'pear-full-square/x-y'])
    eq('carried(pkg, at), no modules/ there', [carried('haiccing/base-b', signed), carried('haiccing/base-a', none)], [[], []])
    eq('additional(at)', additional(signed), ['haiccing/base-docs-z', 'splectrum/engineering-cpi'])
    eq('additional(at), no workspace/also/ there', additional(none), [])
  } finally { process.chdir(here) }
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `layer: ${failures.length} failed` : 'layer: ok')
if (failures.length) Bare.exit(1)
