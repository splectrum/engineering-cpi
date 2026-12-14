// The layer's scripts on a scratch layer, run from a scratch CPI (these
// scripts, its sources/ a stand-in: test/cpi.js): a temporary git
// repository, a bare repository its origin, the branch task/x, a fixture
// list (steps.md, its commit lines put in, 5, 9.1 and 11 carrying their
// routes) and its log (steps.jsonl), a second clone the other side.
// commit.js, the commit line's writer: with no commit line next (a
// numbered line, a sign-off awaited, a failure not yet evaluated), what is
// new committed with the note given, its message, and pushed, nothing
// appended, without a note refused; a commit line naming no line above it,
// refused, said so; a commit
// line's done appended, its signedOff the walk's (false after 4 done, true
// after 5, 9.1 and 11 signed off), its note given or the closed line's,
// committed `Step <line>: <note>` and pushed; run again, nothing appended,
// with a note what is new committed, its message, and past a checkpoint after its done, the checkpoint
// committed; the log placed, not judged: 7 not logged, 9.1
// placed past it, its commit line next; a refused push stopping it,
// nothing merged, then run again; its usage. A failure's
// route: 12 failed on local, its evaluation and its route (commit, 12) put
// in, the evaluation's done route; the commit closing 12, not signed off;
// 12 again and its commit. The other side fetching, committing on its
// side. close.js, nothing of the sequence checked: a layer just opened,
// its log empty, deleted; after 16's commit line, the task's line still in
// wip/, the layer deleted. open.js: a layer opened from main's model-task/
// with an empty steps.jsonl.
// action.js: --step=9.2 taken, its log.jsonl entries' task_step "9.2";
// --step=9.x refused; no --step refused but for cpi/next, its entries'
// task_step null; the answered entry its ms, the run's own time, and
// written at --log=warn and --log=error, the other info entries not.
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

const COMMIT = id => `- [A ${id === '12' ? 'local' : 'cloud'}] Commit: ${id}'s point, the layer committed and pushed (\`commit.js\`)`
const TWELVE = '- 12. [A local] Push: `--dry-run` first, then the run (`push.js`)'
const LIST = `# Steps

A fixture task's list.

- 2. [A cloud] Open: \`task/<label>\`, the model copied in (\`open.js\`)
- 4. [C cloud] Plan: \`plan.md\`, made together (the task leader with the collaborator)
${COMMIT('4')}
- 5. [C cloud] Plan review: in cycles; route: 4, commit, 5 (the reviewer, then the task leader with the collaborator)
${COMMIT('5')}
- 6. [C cloud] Workspace setup: the packages into \`workspace/\` (\`setup.js\`)
- 7. [N/A cloud] Module update: as is (\`update.js\`)
- 9.1. [C cloud] The log: the module's walk; route: 9.1 (the implementer, then the reviewer)
${COMMIT('9.1')}
- 11. [C cloud] Closing review: the change whole; route: commit, 9.n, 10, 11 (the reviewer, then the task leader with the collaborator)
${COMMIT('11')}
${TWELVE}
${COMMIT('12')}
- 16. [C cloud] Digest: from the transcript and the logs (the task leader and a fresh agent, \`digester.md\`)
${COMMIT('16')}
- [A local] Close: the layer branch deleted, not logged (\`close.js\`)

## Notes

- A fixture.
`
// The commit lines' positions, and 12's.
const AT = { c4: 3, c5: 5, c9: 9, twelve: 12 }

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
  const line = (r, d = cloud) => [r.json?.line, r.json?.closes, r.json?.signedOff, last(d)?.line, last(d)?.signedOff, last(d)?.by]

  // The usage.
  refused('commit.js, two notes', bare(cloud, 'commit.js', 'a', 'b'), 2)
  refused('commit.js --failed', bare(cloud, 'commit.js', 'a', '--failed'), 2)
  refused('commit.js outside a layer', bare(main, 'commit.js'), 2)

  // No commit line next, 2 not logged: without a note refused; with one,
  // what is new committed, the note its message, and pushed, nothing
  // appended.
  refused('commit.js at 2, no note', bare(cloud, 'commit.js'), 1, 'not a commit line next: 2, Open')
  writeFileSync(`${cloud}/notes.md`, 'a note\n')
  let r = ok('commit.js at 2, a note', bare(cloud, 'commit.js', 'the notes in'))
  eq('at 2, committed, nothing appended', [r.json?.line, r.json?.closes, r.json?.signedOff, r.json?.committed, count(), remote()], [null, null, null, true, 0, 'the notes in'])
  // A commit line next naming no line above it: said so.
  const list = readFileSync(`${cloud}/steps.md`, 'utf8')
  writeFileSync(`${cloud}/steps.md`, list.replace('- 2. [A cloud]', `${COMMIT('4')}\n- 2. [A cloud]`))
  refused('commit.js, a commit line naming no line above it', bare(cloud, 'commit.js'), 1, 'line 1: a commit line naming no line above it')
  writeFileSync(`${cloud}/steps.md`, list)

  // 4 done: its commit line, not signed off, its note 4's.
  append(log, { event: 'done', step: '2', by: 'task-leader', note: 'the layer opened' })
  append(log, { event: 'done', step: '4', by: 'task-leader', note: 'the plan made' })
  r = ok('commit.js after 4', bare(cloud, 'commit.js'))
  eq('4\'s commit line, its done', [...line(r), r.json?.committed, last().note], [AT.c4, '4', false, AT.c4, false, 'task-leader', true, 'the plan made'])
  eq('4 pushed', remote(), 'Step 4: the plan made')
  // Run again: nothing appended, nothing to commit; with a note, what is
  // new committed, its message, nothing appended.
  r = ok('commit.js again', bare(cloud, 'commit.js'))
  eq('again, nothing new', [r.json?.committed, count()], [false, 3])
  writeFileSync(`${cloud}/notes.md`, 'another note\n')
  r = ok('commit.js again, a note', bare(cloud, 'commit.js', 'another'))
  eq('again with a note, committed, nothing appended', [r.json?.closes, r.json?.committed, count(), remote()], [null, true, 3, 'another'])
  // A checkpoint after the commit line's done, placing nothing: the rerun
  // still the position's, the checkpoint committed, nothing appended.
  append(log, { event: 'checkpoint', step: '4', by: 'task-leader', outcome: 'approved', note: 'the plan approved' })
  r = ok('commit.js again, a checkpoint after its done', bare(cloud, 'commit.js'))
  eq('again past the checkpoint', [r.json?.line, r.json?.closes, r.json?.signedOff, r.json?.committed, count(), remote()], [AT.c4, '4', false, true, 4, 'Step 4: the plan made'])

  // 5 done, its sign-off awaited: no commit line next; signed off, its
  // commit line signed off.
  append(log, { event: 'done', step: '5', by: 'task-leader', note: 'the plan reviewed' })
  refused('commit.js, 5 awaiting its sign-off, no note', bare(cloud, 'commit.js'), 1, '5, Plan review, its sign-off awaited')
  r = ok('commit.js, 5 awaiting its sign-off, a note', bare(cloud, 'commit.js', 'the review in hand'))
  eq('5 awaiting, committed, nothing appended', [r.json?.closes, r.json?.committed, count(), remote()], [null, true, 5, 'the review in hand'])
  append(log, { event: 'signed-off', step: '5', by: 'reviewer', note: 'the plan signed off' })
  r = ok('commit.js after 5', bare(cloud, 'commit.js'))
  eq('5\'s commit line, signed off', [...line(r), remote()], [AT.c5, '5', true, AT.c5, true, 'task-leader', 'Step 5: the plan signed off'])

  // 6 done; 7 not logged, not judged: 9.1 done and signed off, placed past
  // it, its commit line next; a note given. A refused push, a second
  // writer: stopped, nothing merged.
  append(log, { event: 'done', step: '6', by: 'task-leader', note: 'the workspace set up' })
  append(log, { event: 'done', step: '9.1', by: 'implementer', note: 'the log built' })
  append(log, { event: 'signed-off', step: '9.1', by: 'reviewer', note: 'the log signed off' })
  const other = `${root}/other`
  git(root, 'clone', '-q', '-b', 'task/x', origin, other)
  identity(other)
  writeFileSync(`${other}/note.md`, 'a second writer\n')
  git(other, 'add', '-A')
  git(other, 'commit', '-q', '-m', 'a second writer')
  git(other, 'push', '-q', 'origin', 'task/x')
  const head = git(cloud, 'rev-parse', 'HEAD')
  refused('commit.js after 9.1, the push refused', bare(cloud, 'commit.js', 'the log in'), 1, 'diverged: one writer at a time')
  eq('nothing merged', [git(cloud, 'rev-list', '--count', `${head}..HEAD`), git(cloud, 'rev-list', '--merges', '--count', 'HEAD'), existsSync(`${cloud}/.git/MERGE_HEAD`), existsSync(`${cloud}/note.md`)], ['1', '0', false, false])
  eq('9.1\'s commit line, its note given', [last().line, last().signedOff, last().note], [AT.c9, true, 'the log in'])
  // The fixture put right: the second writer's commit taken, cloud's
  // change on it; commit.js run again commits and pushes, nothing appended.
  git(cloud, 'reset', '-q', '--soft', head)
  git(cloud, 'stash', '-q')
  pull(cloud)
  git(cloud, 'stash', 'pop', '-q')
  r = ok('commit.js after 9.1 again, the push through', bare(cloud, 'commit.js'))
  eq('9.1 committed, nothing appended', [r.json?.committed, r.json?.closes, count(), remote()], [true, '9.1', 11, 'Step 9.1: the log in'])

  // 11 signed off; its commit line, the last on cloud before 12, local's.
  append(log, { event: 'signed-off', step: '11', by: 'reviewer', note: 'the closing review signed off' })
  r = ok('commit.js after 11', bare(cloud, 'commit.js'))
  eq('11\'s commit line, the handover', [r.json?.closes, r.json?.signedOff, remote()], ['11', true, 'Step 11: the closing review signed off'])

  // Local: fetches; 12 failed: no commit line, its evaluation next; with a
  // note, the failure committed, nothing appended. Its
  // evaluation and its route (commit, 12) put in after it, the
  // evaluation's done route; the commit closes 12, not signed off; 12
  // again, its commit.
  pull(local)
  append(llog, { event: 'failed', step: '12', by: 'task-leader', note: 'push: main moved on' })
  const n12 = count(local)
  r = ok('commit.js after 12 failed, a note', bare(local, 'commit.js', 'the failure in'))
  eq('12 failed, committed, nothing appended', [r.json?.closes, r.json?.committed, count(local), remote()], [null, true, n12, 'the failure in'])
  const evaluation = '- [C local] Evaluate failure: 12\'s failure; resume, route or halt (the task leader with the collaborator)'
  writeFileSync(`${local}/steps.md`, readFileSync(`${local}/steps.md`, 'utf8').replace(`${TWELVE}\n`, `${TWELVE}\n${evaluation}\n${COMMIT('12')}\n${TWELVE}\n`))
  append(llog, { event: 'done', line: AT.twelve + 1, by: 'task-leader', outcome: 'route', note: 'a rerun, the copy brought up first' })
  r = ok('commit.js, the route\'s commit', bare(local, 'commit.js'))
  eq('12\'s failure committed', [...line(r, local), remote()], [AT.twelve + 2, '12', false, AT.twelve + 2, false, 'task-leader', 'Step 12: push: main moved on'])
  eq('the route\'s lines with it', git(local, 'show', '--format=', '--name-only', 'HEAD').split('\n'), ['steps.jsonl', 'steps.md'])
  append(llog, { event: 'done', step: '12', by: 'task-leader', note: 'pushed' })
  r = ok('commit.js after 12 again', bare(local, 'commit.js'))
  eq('12 again committed, the handover', [r.json?.line, r.json?.closes, r.json?.signedOff, remote()], [AT.twelve + 4, '12', false, 'Step 12: pushed'])

  // close.js, nothing of the sequence checked: a layer just opened, its
  // log empty, deleted.
  ok('open.js z', bare(main, 'open.js', 'z'))
  r = ok('close.js z, just opened', bare(local, 'close.js', 'z'))
  eq('z deleted', [r.json?.deleted, git(cloud, 'ls-remote', '--heads', 'origin', 'task/z')], [true, ''])

  // Cloud: fetches, 16 done, its commit line.
  pull(cloud)
  append(log, { event: 'done', step: '16', by: 'digester', note: 'the digest done' })
  r = ok('commit.js after 16', bare(cloud, 'commit.js'))
  eq('16 committed', [r.json?.closes, remote()], ['16', 'Step 16: the digest done'])
  writeFileSync(`${cloud}/notes.md`, 'after 16\n')
  r = ok('commit.js after 16\'s commit, a note', bare(cloud, 'commit.js', 'x'))
  eq('after 16 with a note, committed, nothing appended', [r.json?.closes, r.json?.committed, remote()], [null, true, 'x'])
  // Close, local's: the task's line still in wip/, the layer deleted.
  pull(local)
  r = ok('close.js after 16\'s commit, x in wip/', bare(local, 'close.js', 'x'))
  eq('the layer deleted', [r.json?.deleted, git(cloud, 'ls-remote', '--heads', 'origin', 'task/x')], [true, ''])

  // action.js: --step=9.2 taken, a string in log.jsonl.
  const act = `${root}/act`
  mkdirSync(act)
  writeFileSync(`${act}/steps.md`, LIST)
  const b = new Bundle()
  b.write('/main.mjs', "export async function run (target, { exec }) { exec.log('info', 'said', 'a line'); return { target, ok: true, message: 'done', attachments: [] } }", { main: true })
  writeFileSync(`${act}/t.bundle`, b.toBuffer())
  ok('action.js --step=9.2', bare(act, 'action.js', 't.bundle', 'a/b', '--step=9.2'))
  const entries = existsSync(`${act}/log.jsonl`) ? readFileSync(`${act}/log.jsonl`, 'utf8').trim().split('\n').map(l => JSON.parse(l)) : []
  eq('its entries\' task_step', entries.map(e => e.task_step), ['9.2', '9.2'])
  // the answered entry: the run's own time, its ms
  const answered = entries.at(-1)
  if (!(answered?.event === 'a.b.answered' && Number.isInteger(answered.ms) && answered.ms >= 0)) fail(`action.js: the answered entry its ms, the run's own time: ${JSON.stringify(answered)}`)
  // --log=warn, --log=error: the info entries not kept, the answered entry still written
  for (const level of ['warn', 'error']) {
    const before = readFileSync(`${act}/log.jsonl`, 'utf8').length
    ok(`action.js --log=${level}`, bare(act, 'action.js', 't.bundle', 'a/b', '--step=9.2', `--log=${level}`))
    const kept = readFileSync(`${act}/log.jsonl`, 'utf8').slice(before).trim().split('\n').map(l => JSON.parse(l))
    eq(`--log=${level}, its entries`, kept.map(e => [e.event, e.level, e.task_step, Number.isInteger(e.ms)]), [['a.b.answered', 'info', '9.2', true]])
  }
  refused('action.js --step=9.x', bare(act, 'action.js', 't.bundle', 'a/b', '--step=9.x'), 2)
  // no --step: refused in a layer, but for cpi/next, its entries' task_step null.
  refused('action.js a/b without --step', bare(act, 'action.js', 't.bundle', 'a/b'), 2)
  const known = readFileSync(`${act}/log.jsonl`, 'utf8').length
  ok('action.js cpi/next without --step', bare(act, 'action.js', 't.bundle', 'cpi/next'))
  const nexts = readFileSync(`${act}/log.jsonl`, 'utf8').slice(known).trim().split('\n').map(l => JSON.parse(l))
  eq('cpi/next, its entries\' task_step', nexts.map(e => [e.event, e.task_step]), [['cpi.next.said', null], ['cpi.next.answered', null]])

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
