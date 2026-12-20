// The layer's scripts on a scratch layer, run from a scratch CPI (these
// scripts, its sources/ a stand-in: test/cpi.js): a temporary git
// repository, a bare repository its origin, the branch task/x, a fixture
// list (steps.md, by label, its commit lines, plan-review, module and
// closing-review carrying their routes) and its log (steps.jsonl), a
// second clone the other side.
// commit.js, the commit line's writer: with no commit line next (another
// line, a sign-off awaited, a failure not yet evaluated), what is new
// committed with the note given, its message, and pushed, nothing
// appended, without a note refused; a commit line with nothing before it
// to close, no note to take, a note needed; a commit line's done appended, step commit,
// its signedOff the walk's over every line it closes, back to the commit
// line above (false after plan done, true after plan-review signed off,
// true after setup, update not logged and module signed off), its note
// given or the last closed line's, committed `Step <labels>: <note>` and
// pushed; run again, nothing appended, with a note what is new committed,
// its message, and past a checkpoint after its done, the checkpoint
// committed; a refused push stopping it, nothing merged, then run again;
// its usage. A failure's route: push failed on local, its evaluation and
// its route (commit, push) added, the evaluation's done route; the commit
// closing push and its evaluation, not signed off; push again and its
// commit. The other side fetching, committing on its side. close.js,
// nothing of the sequence checked: a layer just opened, its log empty,
// deleted; after digest's commit line, the task's line still in wip/, the
// layer deleted; a malformed label (Bad_Label) refused, exit 2, its usage,
// nothing deleted. open.js: a layer opened from main's model-task/ with an
// empty steps.jsonl; a malformed label refused the same, nothing pushed.
// action.js: --step=baseline taken, its log.jsonl entries' task_step
// "baseline", --step='evaluate push' too; --step=9.2 and --step=Plan
// refused; no --step refused but for cpi/task/next, its entries'
// task_step null, its events the target dotted (cpi.task.next.said),
// cpi/task/push-request's camelCase (cpi.task.pushRequest.answered); the
// answered entry its ms, the run's own time, and written at --log=warn
// and --log=error, the other info entries not.
// lib/layer.js's carried(pkg, at) and additional(at), on a layer of their
// own: the working tree's and a commit's, one result (folders only, a
// linked folder none, names without a ., node_modules left out, sorted), a
// later change only in the first, none where the path is not.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/layer.test.js   (from scripts/; CPI_MODULE: test/cpi.js)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, existsSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import Bundle from 'bare-bundle'
import { scratchCpi, moduleOf } from './cpi.js'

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

const COMMIT = side => `- [A ${side}] commit: the layer committed and pushed (\`commit.js\`)`
const PUSH = '- 12. [A local] push: \`--dry-run\` first, then the run (\`push.js\`)'
const LIST = `# Steps

A fixture task's list.

- 2. [A cloud] open: \`task/<label>\`, the model copied in (\`open.js\`)
- 4. [C cloud] plan: \`plan.md\`, made together (the task leader with the collaborator)
${COMMIT('cloud')}
- 5. [C cloud] plan-review: in cycles; route: plan, commit, plan-review (the reviewer, then the task leader with the collaborator)
${COMMIT('cloud')}
- 6. [C cloud] setup: the packages into \`workspace/\` (\`setup.js\`)
- 7. [N/A cloud] update: as is (\`update.js\`)
- 9.1. [C cloud] module: the module's walk; route: module (the implementer, then the reviewer)
${COMMIT('cloud')}
- 11. [C cloud] closing-review: the change whole; route: commit, item n, package-test, closing-review (the reviewer, then the task leader with the collaborator)
${COMMIT('cloud')}
${PUSH}
${COMMIT('local')}
- 16. [C cloud] digest: from the transcript and the logs (the task leader and a fresh agent, \`digester.md\`)
${COMMIT('cloud')}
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
  const log = `${cloud}/steps.jsonl`
  const llog = `${local}/steps.jsonl`
  const count = (d = cloud) => readLog(`${d}/steps.jsonl`).length
  const last = (d = cloud) => readLog(`${d}/steps.jsonl`).at(-1)
  const remote = () => { git(cloud, 'fetch', '-q', 'origin'); return git(cloud, 'log', '-1', '--format=%s', 'origin/task/x') }
  const line = (r, d = cloud) => [r.json?.closes, r.json?.signedOff, last(d)?.step, last(d)?.signedOff, last(d)?.by]

  // The usage.
  refused('commit.js, two notes', bare(cloud, 'commit.js', 'a', 'b'), 2)
  refused('commit.js --failed', bare(cloud, 'commit.js', 'a', '--failed'), 2)
  refused('commit.js outside a layer', bare(main, 'commit.js'), 2)

  // No commit line next, open not logged: without a note refused; with
  // one, what is new committed, the note its message, and pushed, nothing
  // appended.
  refused('commit.js at open, no note', bare(cloud, 'commit.js'), 1, 'not a commit line next: open')
  writeFileSync(`${cloud}/notes.md`, 'a note\n')
  let r = ok('commit.js at open, a note', bare(cloud, 'commit.js', 'the notes in'))
  eq('at open, committed, nothing appended', [r.json?.closes, r.json?.signedOff, r.json?.committed, count(), remote()], [null, null, true, 0, 'the notes in'])
  // A commit line next with nothing before it to close: no note to take,
  // one needed.
  const list = readFileSync(`${cloud}/steps.md`, 'utf8')
  writeFileSync(`${cloud}/steps.md`, list.replace('- 2. [A cloud]', `${COMMIT('cloud')}\n- 2. [A cloud]`))
  refused('commit.js, a commit line first, nothing before it to close', bare(cloud, 'commit.js'), 1, 'commit: nothing before it to close, no note to take; a note needed, none given')
  writeFileSync(`${cloud}/steps.md`, list)

  // open and plan done: the commit line closing both, not signed off, its
  // note plan's.
  append(log, { event: 'done', step: 'open', by: 'task-leader', note: 'the layer opened' })
  append(log, { event: 'done', step: 'plan', by: 'task-leader', note: 'the plan made' })
  r = ok('commit.js after plan', bare(cloud, 'commit.js'))
  eq('plan\'s commit line, its done', [...line(r), r.json?.committed, last().note], [['open', 'plan'], false, 'commit', false, 'task-leader', true, 'the plan made'])
  eq('plan pushed', remote(), 'Step open, plan: the plan made')
  // Run again: nothing appended, nothing to commit; with a note, what is
  // new committed, its message, nothing appended.
  r = ok('commit.js again', bare(cloud, 'commit.js'))
  eq('again, nothing new', [r.json?.committed, count()], [false, 3])
  writeFileSync(`${cloud}/notes.md`, 'another note\n')
  r = ok('commit.js again, a note', bare(cloud, 'commit.js', 'another'))
  eq('again with a note, committed, nothing appended', [r.json?.closes, r.json?.committed, count(), remote()], [null, true, 3, 'another'])
  // A checkpoint after the commit line's done, placing nothing: the rerun
  // still the position's, the checkpoint committed, nothing appended.
  append(log, { event: 'checkpoint', step: 'plan', by: 'task-leader', outcome: 'approved', note: 'the plan approved' })
  r = ok('commit.js again, a checkpoint after its done', bare(cloud, 'commit.js'))
  eq('again past the checkpoint', [r.json?.closes, r.json?.signedOff, r.json?.committed, count(), remote()], [['open', 'plan'], false, true, 4, 'Step open, plan: the plan made'])

  // plan-review done, its sign-off awaited: no commit line next; signed
  // off, its commit line signed off.
  append(log, { event: 'done', step: 'plan-review', by: 'task-leader', note: 'the plan reviewed' })
  refused('commit.js, plan-review awaiting its sign-off, no note', bare(cloud, 'commit.js'), 1, 'plan-review, its sign-off awaited')
  r = ok('commit.js, plan-review awaiting its sign-off, a note', bare(cloud, 'commit.js', 'the review in hand'))
  eq('plan-review awaiting, committed, nothing appended', [r.json?.closes, r.json?.committed, count(), remote()], [null, true, 5, 'the review in hand'])
  append(log, { event: 'signed-off', step: 'plan-review', by: 'reviewer', note: 'the plan signed off' })
  r = ok('commit.js after plan-review', bare(cloud, 'commit.js'))
  eq('plan-review\'s commit line, signed off', [...line(r), remote()], [['plan-review'], true, 'commit', true, 'task-leader', 'Step plan-review: the plan signed off'])

  // setup done; update not logged, not judged: module done and signed off,
  // placed past it, its commit line next, closing the three, signed off
  // (module the one signing off); a note given. A refused push, a second
  // writer: stopped, nothing merged.
  append(log, { event: 'done', step: 'setup', by: 'task-leader', note: 'the workspace set up' })
  append(log, { event: 'done', step: 'module', by: 'implementer', note: 'the log built' })
  append(log, { event: 'signed-off', step: 'module', by: 'reviewer', note: 'the log signed off' })
  const other = `${root}/other`
  git(root, 'clone', '-q', '-b', 'task/x', origin, other)
  identity(other)
  writeFileSync(`${other}/note.md`, 'a second writer\n')
  git(other, 'add', '-A')
  git(other, 'commit', '-q', '-m', 'a second writer')
  git(other, 'push', '-q', 'origin', 'task/x')
  const head = git(cloud, 'rev-parse', 'HEAD')
  refused('commit.js after module, the push refused', bare(cloud, 'commit.js', 'the log in'), 1, 'diverged: one writer at a time')
  eq('nothing merged', [git(cloud, 'rev-list', '--count', `${head}..HEAD`), git(cloud, 'rev-list', '--merges', '--count', 'HEAD'), existsSync(`${cloud}/.git/MERGE_HEAD`), existsSync(`${cloud}/note.md`)], ['1', '0', false, false])
  eq('module\'s commit line, its note given', [last().step, last().signedOff, last().note], ['commit', true, 'the log in'])
  // The fixture put right: the second writer's commit taken, cloud's
  // change on it; commit.js run again commits and pushes, nothing appended.
  git(cloud, 'reset', '-q', '--soft', head)
  git(cloud, 'stash', '-q')
  pull(cloud)
  git(cloud, 'stash', 'pop', '-q')
  r = ok('commit.js after module again, the push through', bare(cloud, 'commit.js'))
  eq('module committed, nothing appended', [r.json?.committed, r.json?.closes, count(), remote()], [true, ['setup', 'update', 'module'], 11, 'Step setup, update, module: the log in'])

  // closing-review signed off; its commit line, the last on cloud before
  // push, local's.
  append(log, { event: 'signed-off', step: 'closing-review', by: 'reviewer', note: 'the closing review signed off' })
  r = ok('commit.js after closing-review', bare(cloud, 'commit.js'))
  eq('closing-review\'s commit line, the handover', [r.json?.closes, r.json?.signedOff, remote()], [['closing-review'], true, 'Step closing-review: the closing review signed off'])

  // Local: fetches; push failed: no commit line, its evaluation next; with
  // a note, the failure committed, nothing appended. Its evaluation and its
  // route (commit, push) added after it, the evaluation's done route; the
  // commit closes push and its evaluation, not signed off; push again, its
  // commit.
  pull(local)
  append(llog, { event: 'failed', step: 'push', by: 'task-leader', note: 'push: main moved on' })
  const nPush = count(local)
  r = ok('commit.js after push failed, a note', bare(local, 'commit.js', 'the failure in'))
  eq('push failed, committed, nothing appended', [r.json?.closes, r.json?.committed, count(local), remote()], [null, true, nPush, 'the failure in'])
  const evaluation = '- [C local] evaluate push: push\'s failure; resume, route or halt (the task leader with the collaborator)'
  writeFileSync(`${local}/steps.md`, readFileSync(`${local}/steps.md`, 'utf8').replace(`${PUSH}\n`, `${PUSH}\n${evaluation}\n${COMMIT('local')}\n${PUSH}\n`))
  append(llog, { event: 'done', step: 'evaluate push', by: 'task-leader', outcome: 'route', note: 'a rerun, the copy brought up first' })
  r = ok('commit.js, the route\'s commit', bare(local, 'commit.js'))
  eq('push\'s failure committed', [...line(r, local), remote()], [['push', 'evaluate push'], false, 'commit', false, 'task-leader', 'Step push, evaluate push: a rerun, the copy brought up first'])
  eq('the route\'s lines with it', git(local, 'show', '--format=', '--name-only', 'HEAD').split('\n'), ['steps.jsonl', 'steps.md'])
  append(llog, { event: 'done', step: 'push', by: 'task-leader', note: 'pushed' })
  r = ok('commit.js after push again', bare(local, 'commit.js'))
  eq('push again committed, the handover', [r.json?.closes, r.json?.signedOff, remote()], [['push'], false, 'Step push: pushed'])

  // close.js, nothing of the sequence checked: a layer just opened, its
  // log empty, deleted.
  ok('open.js z', bare(main, 'open.js', 'z'))
  // A malformed label: refused, its usage, nothing deleted.
  const present = git(main, 'ls-remote', '--heads', 'origin')
  refused('close.js Bad_Label', bare(local, 'close.js', 'Bad_Label'), 2, 'bare <cpi>/scripts/close.js <label>')
  eq('close.js Bad_Label, nothing deleted', git(main, 'ls-remote', '--heads', 'origin'), present)
  r = ok('close.js z, just opened', bare(local, 'close.js', 'z'))
  eq('z deleted', [r.json?.deleted, git(cloud, 'ls-remote', '--heads', 'origin', 'task/z')], [true, ''])

  // Cloud: fetches, digest done, its commit line.
  pull(cloud)
  append(log, { event: 'done', step: 'digest', by: 'digester', note: 'the digest done' })
  r = ok('commit.js after digest', bare(cloud, 'commit.js'))
  eq('digest committed', [r.json?.closes, remote()], [['digest'], 'Step digest: the digest done'])
  writeFileSync(`${cloud}/notes.md`, 'after digest\n')
  r = ok('commit.js after digest\'s commit, a note', bare(cloud, 'commit.js', 'x'))
  eq('after digest with a note, committed, nothing appended', [r.json?.closes, r.json?.committed, remote()], [null, true, 'x'])
  // close, local's: the task's line still in wip/, the layer deleted.
  pull(local)
  r = ok('close.js after digest\'s commit, x in wip/', bare(local, 'close.js', 'x'))
  eq('the layer deleted', [r.json?.deleted, git(cloud, 'ls-remote', '--heads', 'origin', 'task/x')], [true, ''])

  // action.js: --step=baseline taken, a string in log.jsonl.
  const act = `${root}/act`
  mkdirSync(act)
  writeFileSync(`${act}/steps.md`, LIST)
  const b = new Bundle()
  b.write('/main.mjs', "export async function run (target, { exec }) { exec.log('info', 'said', 'a line'); return { target, ok: true, message: 'done', attachments: [] } }", { main: true })
  writeFileSync(`${act}/t.bundle`, b.toBuffer())
  ok('action.js --step=baseline', bare(act, 'action.js', 't.bundle', 'a/b', '--step=baseline'))
  const entries = existsSync(`${act}/log.jsonl`) ? readFileSync(`${act}/log.jsonl`, 'utf8').trim().split('\n').map(l => JSON.parse(l)) : []
  eq('its entries\' task_step', entries.map(e => e.task_step), ['baseline', 'baseline'])
  // the answered entry: the run's own time, its ms
  const answered = entries.at(-1)
  if (!(answered?.event === 'a.b.answered' && Number.isInteger(answered.ms) && answered.ms >= 0)) fail(`action.js: the answered entry its ms, the run's own time: ${JSON.stringify(answered)}`)
  // --log=warn, --log=error: the info entries not kept, the answered entry still written
  for (const level of ['warn', 'error']) {
    const before = readFileSync(`${act}/log.jsonl`, 'utf8').length
    ok(`action.js --log=${level}`, bare(act, 'action.js', 't.bundle', 'a/b', '--step=baseline', `--log=${level}`))
    const kept = readFileSync(`${act}/log.jsonl`, 'utf8').slice(before).trim().split('\n').map(l => JSON.parse(l))
    eq(`--log=${level}, its entries`, kept.map(e => [e.event, e.level, e.task_step, Number.isInteger(e.ms)]), [['a.b.answered', 'info', 'baseline', true]])
  }
  const pointed = readFileSync(`${act}/log.jsonl`, 'utf8').length
  ok('action.js --step=\'evaluate push\'', bare(act, 'action.js', 't.bundle', 'a/b', '--step=evaluate push'))
  eq('a label with its pointer, its task_step', readFileSync(`${act}/log.jsonl`, 'utf8').slice(pointed).trim().split('\n').map(l => JSON.parse(l).task_step), ['evaluate push', 'evaluate push'])
  for (const step of ['9.2', 'Plan', '9.x']) refused(`action.js --step=${step}`, bare(act, 'action.js', 't.bundle', 'a/b', `--step=${step}`), 2, 'not a step, <label>[ <pointer>]')
  // no --step: refused in a layer, but for cpi/task/next, its entries' task_step null.
  refused('action.js a/b without --step', bare(act, 'action.js', 't.bundle', 'a/b'), 2)
  const known = readFileSync(`${act}/log.jsonl`, 'utf8').length
  ok('action.js cpi/task/next without --step', bare(act, 'action.js', 't.bundle', 'cpi/task/next'))
  const nexts = readFileSync(`${act}/log.jsonl`, 'utf8').slice(known).trim().split('\n').map(l => JSON.parse(l))
  eq('cpi/task/next, its entries\' task_step', nexts.map(e => [e.event, e.task_step]), [['cpi.task.next.said', null], ['cpi.task.next.answered', null]])
  // its events: the target dotted, each name in camelCase.
  const based = readFileSync(`${act}/log.jsonl`, 'utf8').length
  ok('action.js cpi/task/push-request', bare(act, 'action.js', 't.bundle', 'cpi/task/push-request', '--step=push-request'))
  eq('cpi/task/push-request, its events', readFileSync(`${act}/log.jsonl`, 'utf8').slice(based).trim().split('\n').map(l => JSON.parse(l).event), ['cpi.task.pushRequest.said', 'cpi.task.pushRequest.answered'])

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
