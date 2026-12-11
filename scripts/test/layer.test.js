// The layer's scripts on a scratch layer: a temporary git repository, a
// bare repository its origin, the branch task/x, a fixture list
// (steps.md) and its log (steps.jsonl), a second clone the other side.
// next.js: an N/A skipped, an A said with its command (a dry run first,
// the package from workspace/ or a placeholder, push.js's signed-off
// commit, the label), a C stopping (0, a plan step), 17 the task
// leader's, no command; 18 never logged: said by 17's handover alone
// (close.js <label>, its full command, then the context cleared), on 17's
// side a C stopping with close.js and no commit, an N/A 18 not skipped,
// a sign-off awaited, a side change committing, pushing and stopping, the
// other side fetching, a failure stopping; --decided going on once the
// rerun's line is in, refused before and with no failure, stopping still
// without it; 0-2 not logged said; the layer the other side's, handed
// over, nothing written; a plan reset across the sides (12 failed and
// committed, its item and lines then refused by --decided until committed
// again, commit.js 12; cloud with --decided); a handover after skips committing the last step run;
// push.js --also-only chosen with no package. commit.js also refuses a
// committed line rewritten, and stops at a refused push, nothing merged. commit.js: the points 4, 5, a
// 9.n, a side change, a failure; a rerun of the same point; a step not a
// point, a note other than its line's, refused. close.js: refused while in
// wip/, while a line it pulled in is (its own line out, the pulled-in left
// beneath another task), then without the digest's (16) done (the wip/
// line put back);
// the wip/ line removed at 17, before its done; close.js going on after
// 17's handover; next.js after the deletion failing, no layer to fetch.
// open.js: a
// layer opened from main's model-task/ with an empty steps.jsonl.
// setup.js: --also refused once 11 is logged. action.js: --step=9.2
// taken, its log.jsonl entries' task_step "9.2"; --step=9.x refused; no
// --step refused but for cpi/next, its entries' task_step null; the
// answered entry its ms, the run's own time, and written at --log=warn and
// --log=error, the other info entries not.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/layer.test.js   (from scripts/)
import process from 'bare-process'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, mkdirSync, existsSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import Bundle from 'bare-bundle'
import { append, readLog } from '../lib/steps.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }
const has = (what, text, part) => { if (!String(text).includes(part)) fail(`${what}: "${String(text).trim()}" without "${part}"`) }

const script = name => new URL(`../${name}`, import.meta.url).pathname
const sh = (cwd, cmd, args) => {
  const r = spawnSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${String(r.stderr).trim()}`)
  return String(r.stdout).trim()
}
const git = (cwd, ...args) => sh(cwd, 'git', args)
// A script run, its exit code, its output's lines, the JSON line parsed.
const bare = (cwd, name, ...args) => {
  const r = spawnSync(process.execPath, [script(name), ...args], { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
  const out = String(r.stdout).trim()
  let json = null
  try { json = JSON.parse(out.split('\n')[0]) } catch {}
  return { status: r.status, out, err: String(r.stderr).trim(), json, sentence: out.split('\n')[1] ?? '' }
}
const ok = (what, r) => { if (r.status !== 0) fail(`${what}: exit ${r.status}, ${r.err || r.out}`); return r }
const refused = (what, r, code, part) => {
  if (r.status !== code) fail(`${what}: exit ${r.status}, not ${code} (${r.err || r.out})`)
  else if (part) has(what, r.err, part)
}

const LIST = `# Steps

A fixture task's list.

- 0. [C cloud] Clear: the context, before the task (the collaborator)
- 4. [C cloud] Plan: \`plan.md\`, made together (the task leader with the collaborator)
- 5. [C cloud] Plan review: in cycles (the reviewer, then the task leader with the collaborator)
- 6. [C cloud] Workspace setup: the package into \`workspace/\` (\`setup.js\`)
- 7. [N/A cloud] Module update: as is (\`update.js\`)
- 8. [N/A cloud] Baseline test: the pre-release (\`test.js\`)
- 9.1. [C cloud] The log: lib/steps.js (the implementer, then the reviewer)
- 9.2. [A cloud] The dispatcher: next.js (the implementer, then the reviewer)
- 10. [N/A cloud] Package testing: the pre-release (\`test.js\`)
- 11. [C cloud] Closing review: the change whole (the reviewer, then the task leader with the collaborator)
- 12. [A local] Push: \`--dry-run\` first, then the run (\`push.js\`)
- 13. [N/A local] Integration tests: \`--dry-run\` first, then the run (\`integrate.js\`)
- 14. [N/A local] Release: \`--dry-run\` first, then the run (\`publish.js\`)
- 15. [N/A local] Ripple: the packages carrying a changed module noted (the task leader)
- 16. [C cloud] Digest: from the transcript and the logs (the task leader and a fresh agent, \`digester.md\`)
- 17. [A local] Closure: the \`wip/\` line removed, 17's done, the handover (the task leader)
- 18. [C cloud] Clear: the context, once the task is closed (the collaborator)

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
  // The origin: main (wip/, model-task/), and the layer task/x.
  const origin = `${root}/origin.git`
  git(root, 'init', '-q', '--bare', origin)
  const main = `${root}/main`
  git(root, 'init', '-q', '-b', 'main', main)
  identity(main)
  mkdirSync(`${main}/wip`)
  mkdirSync(`${main}/model-task`)
  writeFileSync(`${main}/wip/README.md`, '# wip/\n\n- `x`: the task in progress.\n')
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
  const log = `${cloud}/steps.jsonl`
  const lines = (d = cloud) => readLog(`${d}/steps.jsonl`).map(e => `${e.event} ${e.step}${e.by === 'task-leader' ? '' : ` ${e.by}`}`)
  const pushed = () => git(cloud, 'log', '-1', '--format=%s', `${git(cloud, 'ls-remote', 'origin', 'task/x').split(/\s/)[0]}`)
  const remote = () => { git(cloud, 'fetch', '-q', 'origin'); return git(cloud, 'log', '-1', '--format=%s', 'origin/task/x') }

  // The usage.
  refused('next.js without --side', bare(cloud, 'next.js'), 2)
  refused('next.js --side=moon', bare(cloud, 'next.js', '--side=moon'), 2)
  refused('next.js outside a layer', bare(main, 'next.js', '--side=cloud'), 2)

  // 0-2 not logged: said, on either side, nothing dispatched.
  let r = ok('next.js, 0 not logged', bare(cloud, 'next.js', '--side=cloud'))
  eq('0 not logged', [r.json.step, r.json.do, r.json.steps], ['0', 'log first', ['0']])
  has('0 not logged, its sentence', r.sentence, 'only if substantial planning came before the task')
  r = ok('next.js on local, 0 not logged', bare(local, 'next.js', '--side=local'))
  eq('0 not logged on local', r.json.do, 'log first')

  // 4, C: stopped, the collaborator named; its point, its line appended.
  append(log, { event: 'done', step: '0', by: 'task-leader', note: 'done already, the last task\'s 18' })
  r = ok('next.js at 4', bare(cloud, 'next.js', '--side=cloud'))
  eq('4, its line', [r.json.step, r.json.do], ['4', 'collaborator'])
  has('4, its sentence', r.sentence, 'the collaborator is needed for: `plan.md`, made together')
  refused('commit.js 5 at 4', bare(cloud, 'commit.js', '5'), 1, 'not a commit point')
  refused('commit.js 4 without its line', bare(cloud, 'commit.js', '4'), 1, 'not a commit point')
  refused('commit.js a bad step', bare(cloud, 'commit.js', '8.1', 'x'), 2)
  r = ok('commit.js 4', bare(cloud, 'commit.js', '4', 'the plan made'))
  eq('4 committed', [r.json.step, r.json.why, r.json.committed], ['4', ['plan'], true])
  eq('4 appended', lines(), ['done 0', 'done 4'])
  eq('4 pushed', pushed(), 'Step 4: the plan made')
  // The other side: the layer cloud's, handed over, nothing written.
  r = ok('next.js on local at 5', bare(local, 'next.js', '--side=local'))
  eq('5 on local', [r.json.step, r.json.do, r.json.commit, git(local, 'status', '--porcelain')], ['5', 'hand over', undefined, ''])
  has('5 on local, its sentence', r.sentence, 'The layer is cloud\'s: nothing written here')
  // A rerun of the same point: nothing appended, nothing to commit.
  r = ok('commit.js 4 again', bare(cloud, 'commit.js', '4', 'the plan made'))
  eq('4 again', [r.json.committed, lines().length], [false, 2])
  ok('commit.js 4 again, no note', bare(cloud, 'commit.js', '4'))
  refused('commit.js 4, another note', bare(cloud, 'commit.js', '4', 'another'), 1, 'never rewritten')
  eq('nothing appended for them', lines().length, 2)

  // 5: signed off by the reviewer, its point.
  append(log, { event: 'signed-off', step: '5', by: 'reviewer', note: 'the plan signed off' })
  r = ok('commit.js 5', bare(cloud, 'commit.js', '5'))
  eq('5 committed', [r.json.why, pushed()], [['sign-off'], 'Step 5: the plan signed off'])
  // A committed line rewritten by hand: refused, nothing committed.
  const kept = readFileSync(log, 'utf8')
  writeFileSync(log, kept.replace('the plan made', 'the plan remade'))
  refused('commit.js, a committed line rewritten', bare(cloud, 'commit.js', '5'), 1, 'its committed lines rewritten')
  writeFileSync(log, kept)
  // A refused push, a second writer: stopped, nothing merged.
  const other = `${root}/other`
  git(root, 'clone', '-q', '-b', 'task/x', origin, other)
  identity(other)
  writeFileSync(`${other}/note.md`, 'a second writer\n')
  git(other, 'add', '-A')
  git(other, 'commit', '-q', '-m', 'a second writer')
  git(other, 'push', '-q', 'origin', 'task/x')
  const head = git(cloud, 'rev-parse', 'HEAD')
  writeFileSync(`${cloud}/extra.md`, 'a change\n')
  refused('commit.js 5, the push refused', bare(cloud, 'commit.js', '5'), 1, 'diverged: one writer at a time')
  eq('nothing merged', [git(cloud, 'rev-list', '--count', `${head}..HEAD`), git(cloud, 'rev-list', '--merges', '--count', 'HEAD'), existsSync(`${cloud}/.git/MERGE_HEAD`), existsSync(`${cloud}/note.md`)], ['1', '0', false, false])
  // The fixture put right: the second writer's commit taken, cloud's
  // rebuilt on it.
  git(cloud, 'reset', '-q', '--hard', head)
  git(cloud, 'fetch', '-q', 'origin')
  git(cloud, 'merge', '-q', '--ff-only', 'origin/task/x')

  // 6 done; 7 and 8 N/A: the other side writes nothing (the layer
  // cloud's); cloud skips them; 9.1, C, stopped.
  append(log, { event: 'done', step: '6', by: 'task-leader', note: 'the workspace set up' })
  refused('commit.js 6, no point', bare(cloud, 'commit.js', '6'), 1, 'not a commit point')
  git(local, 'fetch', '-q', 'origin')
  git(local, 'merge', '-q', '--ff-only', 'origin/task/x')
  writeFileSync(`${local}/steps.jsonl`, readFileSync(log, 'utf8'))
  r = ok('next.js on local before 7', bare(local, 'next.js', '--side=local'))
  eq('local hands over before 7', [r.json.step, r.json.do, r.json.skipped, r.json.commit], ['7', 'hand over', undefined, undefined])
  eq('nothing written on local', readFileSync(`${local}/steps.jsonl`, 'utf8'), readFileSync(log, 'utf8'))
  git(local, 'checkout', '-q', '--', 'steps.jsonl')
  r = ok('next.js past 7 and 8', bare(cloud, 'next.js', '--side=cloud'))
  eq('9.1, its line', [r.json.step, r.json.directive, r.json.do, r.json.skipped], ['9.1', 'C', 'collaborator', ['7', '8']])
  eq('7 and 8 skipped', lines().slice(-2), ['skipped 7', 'skipped 8'])
  eq('a skip\'s note', readLog(log).at(-1).note, 'N/A: Baseline test')
  refused('commit.js 8, an N/A no point', bare(cloud, 'commit.js', '8'), 1, 'not a commit point')

  // 9.1: done, its sign-off awaited; signed off, its point.
  append(log, { event: 'done', step: '9.1', by: 'implementer', note: 'the log built' })
  r = ok('next.js at 9.1 done', bare(cloud, 'next.js', '--side=cloud'))
  eq('9.1 done', [r.json.step, r.json.do], ['9.1', 'sign-off'])
  refused('next.js --decided, no failure', bare(cloud, 'next.js', '--side=cloud', '--decided'), 1, 'no failure')
  refused('commit.js 9.1 before its sign-off', bare(cloud, 'commit.js', '9.1'), 1, 'not a commit point')
  append(log, { event: 'signed-off', step: '9.1', by: 'reviewer', note: 'the log signed off' })
  r = ok('commit.js 9.1', bare(cloud, 'commit.js', '9.1'))
  eq('9.1 committed', [r.json.why, pushed()], [['sign-off'], 'Step 9.1: the log signed off'])
  eq('the lines since 5 with it', git(cloud, 'show', '--format=', '--name-only', 'HEAD'), 'steps.jsonl')

  // 9.2, A: its action said.
  r = ok('next.js at 9.2', bare(cloud, 'next.js', '--side=cloud'))
  eq('9.2, its line', [r.json.step, r.json.directive, r.json.side, r.json.do, r.json.action, r.json.command], ['9.2', 'A', 'cloud', 'run', 'the implementer, then the reviewer', []])
  append(log, { event: 'done', step: '9.2', by: 'implementer', note: 'the dispatcher built' })
  append(log, { event: 'signed-off', step: '9.2', by: 'reviewer', note: 'the dispatcher signed off' })
  ok('commit.js 9.2', bare(cloud, 'commit.js', '9.2'))

  // 10 skipped, 11 signed off; 12 local's: the side change committed,
  // pushed, stopped.
  r = ok('next.js at 11', bare(cloud, 'next.js', '--side=cloud'))
  eq('11, past 10', [r.json.step, r.json.skipped], ['11', ['10']])
  append(log, { event: 'signed-off', step: '11', by: 'reviewer', note: 'the closing review signed off' })
  // setup.js: --also refused once 11 is logged.
  refused('setup.js --also after 11', bare(cloud, 'setup.js', 'haiccing/base-docs-hdlc', '--also'), 2, 'before 11')
  r = ok('next.js, the side change', bare(cloud, 'next.js', '--side=cloud'))
  eq('12 local\'s', [r.json.step, r.json.side, r.json.do, r.json.commit?.step, r.json.commit?.why], ['12', 'local', 'hand over', '11', ['side change']])
  has('the side change, its sentence', r.sentence, 'local starts with next.js --side=local')
  eq('11 pushed', remote(), 'Step 11: the closing review signed off')
  eq('nothing left uncommitted', git(cloud, 'status', '--porcelain'), '')
  r = ok('next.js on cloud again', bare(cloud, 'next.js', '--side=cloud'))
  eq('the side change again: nothing new', [r.json.do, r.json.commit?.committed], ['hand over', false])

  // Local: fetches the layer, 12 said; failed, a plan reset across the
  // sides; 12 again; 13, 14, 15 skipped, 16 cloud's: committed (12's),
  // pushed, stopped.
  r = ok('next.js on local', bare(local, 'next.js', '--side=local'))
  eq('local fetched', git(local, 'rev-parse', 'HEAD'), git(cloud, 'rev-parse', 'HEAD'))
  eq('12, its line', [r.json.step, r.json.directive, r.json.do, r.json.action], ['12', 'A', 'run', '`push.js`'])
  // Its command: a dry run first; no package in workspace/, a placeholder;
  // the signed-off commit the last point's (11's).
  const push = `${process.execPath} ${script('push.js')}`
  const eleven = git(local, 'log', '-1', '--format=%H', '--grep', '^Step 11: ')
  eq('12, its command, no package', r.json.command, [`${push} <org>/<package> ${eleven} --dry-run`, `${push} <org>/<package> ${eleven}`])
  has('12, its sentence', r.sentence, `run by the task leader: ${push} <org>/<package> ${eleven} --dry-run; then`)
  // An additional repository alone: push.js --also-only.
  mkdirSync(`${local}/workspace/also/splectrum/engineering-cpi`, { recursive: true })
  writeFileSync(`${local}/workspace/also/splectrum/engineering-cpi/package.json`, '{}\n')
  r = ok('next.js on local, no package', bare(local, 'next.js', '--side=local'))
  eq('12, its command, --also-only', r.json.command, [`${push} --also-only ${eleven} --dry-run`, `${push} --also-only ${eleven}`])
  mkdirSync(`${local}/workspace/haiccing/base-x`, { recursive: true })
  writeFileSync(`${local}/workspace/haiccing/base-x/package.json`, '{}\n')
  r = ok('next.js on local, a package', bare(local, 'next.js', '--side=local'))
  eq('12, its command', r.json.command, [`${push} haiccing/base-x ${eleven} --dry-run`, `${push} haiccing/base-x ${eleven}`])

  // 12 failed; its point; the collaborator's plan reset, its lines put
  // in (9.3, 10, 11 cloud, 12 local); --decided hands over to cloud.
  append(`${local}/steps.jsonl`, { event: 'failed', step: '12', by: 'task-leader', note: 'push: a change in the package' })
  r = ok('commit.js 12, the failure', bare(local, 'commit.js', '12'))
  eq('12 failed committed', [r.json.why, remote()], [['failure'], 'Step 12: push: a change in the package'])
  r = ok('next.js on local after 12 failed', bare(local, 'next.js', '--side=local'))
  eq('stopped at 12', [r.json.step, r.json.do], ['12', 'decide'])
  writeFileSync(`${local}/steps.md`, readFileSync(`${local}/steps.md`, 'utf8').replace(/(- 12\. .*\n)/, '$1- 9.3. [C cloud] The fix: what 12 found (the implementer, then the reviewer)\n- 10. [N/A cloud] Package testing: the pre-release (`test.js`)\n- 11. [C cloud] Closing review: the change whole (the reviewer, then the task leader with the collaborator)\n$1'))
  // The reset's item in plan.md, uncommitted: --decided refused, naming
  // it; committed by commit.js 12 again (the failure's point), it goes on.
  writeFileSync(`${local}/plan.md`, readFileSync(`${local}/plan.md`, 'utf8') + '\n- 9.3. The fix: what 12 found.\n')
  refused('next.js --decided, plan.md uncommitted', bare(local, 'next.js', '--side=local', '--decided'), 1, 'uncommitted changes in the layer (plan.md); committed first: commit.js 12')
  r = ok('commit.js 12 again, the reset', bare(local, 'commit.js', '12'))
  eq('the reset committed at the failure\'s point', [r.json.committed, remote(), git(local, 'show', '--format=', '--name-only', 'HEAD').split('\n')], [true, 'Step 12: push: a change in the package', ['plan.md', 'steps.md']])
  r = ok('next.js --decided on local', bare(local, 'next.js', '--side=local', '--decided'))
  eq('9.3 cloud\'s, handed over', [r.json.step, r.json.side, r.json.do, r.json.commit?.step, r.json.commit?.why], ['9.3', 'cloud', 'hand over', '12', ['failure']])
  has('the handover names --decided', r.sentence, 'cloud starts with next.js --side=cloud --decided')
  r = ok('next.js on cloud, not decided', bare(cloud, 'next.js', '--side=cloud'))
  eq('cloud stopped at the failure', [r.json.step, r.json.do], ['12', 'decide'])
  r = ok('next.js on cloud --decided', bare(cloud, 'next.js', '--side=cloud', '--decided'))
  eq('cloud on to 9.3', [r.json.step, r.json.directive, r.json.do], ['9.3', 'C', 'collaborator'])
  append(log, { event: 'done', step: '9.3', by: 'implementer', note: 'the fix built' })
  append(log, { event: 'signed-off', step: '9.3', by: 'reviewer', note: 'the fix signed off' })
  ok('commit.js 9.3', bare(cloud, 'commit.js', '9.3'))
  r = ok('next.js on cloud after 9.3', bare(cloud, 'next.js', '--side=cloud'))
  eq('11 again, past 10', [r.json.step, r.json.skipped], ['11', ['10']])
  append(log, { event: 'signed-off', step: '11', by: 'reviewer', note: 'the closing review signed off again' })
  r = ok('next.js, the side change again', bare(cloud, 'next.js', '--side=cloud'))
  eq('12 local\'s again', [r.json.step, r.json.do, r.json.commit?.step], ['12', 'hand over', '11'])
  r = ok('next.js on local, 12 again', bare(local, 'next.js', '--side=local'))
  const eleven2 = git(local, 'log', '-1', '--format=%H', '--grep', '^Step 11: ')
  eq('12 again, its command, the last point\'s', r.json.command, [`${push} haiccing/base-x ${eleven2} --dry-run`, `${push} haiccing/base-x ${eleven2}`])

  append(`${local}/steps.jsonl`, { event: 'done', step: '12', by: 'task-leader', note: 'pushed' })
  r = ok('next.js on local after 12', bare(local, 'next.js', '--side=local'))
  eq('16 cloud\'s, past 13-15, 12 committed', [r.json.step, r.json.do, r.json.skipped, r.json.commit?.step, r.json.commit?.why], ['16', 'hand over', ['13', '14', '15'], '12', ['side change']])
  eq('12 pushed', remote(), 'Step 12: pushed')
  refused('commit.js 15, an N/A no point', bare(local, 'commit.js', '15'), 1, 'not a commit point')

  // Cloud: fetches, 16, C; a failure there: stopped, its point.
  r = ok('next.js on cloud at 16', bare(cloud, 'next.js', '--side=cloud'))
  eq('16, its line', [r.json.step, r.json.directive, r.json.do], ['16', 'C', 'collaborator'])
  eq('cloud fetched', lines().slice(-4), ['done 12', 'skipped 13', 'skipped 14', 'skipped 15'])
  r = ok('commit.js 16 --failed', bare(cloud, 'commit.js', '16', 'the digest: no transcript', '--failed'))
  eq('16 failed committed', [r.json.why, pushed()], [['failure'], 'Step 16: the digest: no transcript'])
  r = ok('next.js after the failure', bare(cloud, 'next.js', '--side=cloud'))
  eq('stopped at the failure', [r.json.step, r.json.do, r.json.note], ['16', 'decide', 'the digest: no transcript'])
  has('the failure, its sentence', r.sentence, 'a rerun or a plan reset is the collaborator\'s decision')

  // close.js: refused in wip/; then, its line out but a line it pulled in
  // left (beneath another task's now), refused naming it; then without the
  // digest's done.
  refused('close.js in wip/', bare(cloud, 'close.js', 'x'), 1, 'still in wip/')
  writeFileSync(`${main}/wip/README.md`, '# wip/\n\n- `w`: another task.\n- `x`: the task in progress.\n  - `y`: a line x pulls in.\n')
  git(main, 'commit', '-q', '-am', 'x pulls in y')
  writeFileSync(`${main}/wip/README.md`, '# wip/\n\n- `w`: another task.\n  - `y`: a line x pulls in.\n')
  git(main, 'commit', '-q', '-am', 'x\'s line alone out')
  git(main, 'push', '-q', 'origin', 'main')
  refused('close.js, a pulled-in line left', bare(cloud, 'close.js', 'x'), 1, 'x: pulled in, still in wip/: y')
  writeFileSync(`${main}/wip/README.md`, '# wip/\n')
  git(main, 'commit', '-q', '-am', 'x closed')
  git(main, 'push', '-q', 'origin', 'main')
  refused('close.js without 16 done', bare(cloud, 'close.js', 'x'), 1, 'the digest (16) not done')
  // The wip/ line put back: removed at 17.
  writeFileSync(`${main}/wip/README.md`, '# wip/\n\n- `x`: the task in progress.\n')
  git(main, 'commit', '-q', '-am', 'x back in wip/')
  git(main, 'push', '-q', 'origin', 'main')

  // A rerun of 16 (the collaborator's decision): its line put again, done,
  // then 17 local's: committed and pushed; close.js goes on.
  refused('next.js --decided, no rerun line in', bare(cloud, 'next.js', '--side=cloud', '--decided'), 1, 'neither its rerun\'s line')
  writeFileSync(`${cloud}/steps.md`, readFileSync(`${cloud}/steps.md`, 'utf8').replace(/(- 16\. .*\n)/, '$1$1'))
  r = ok('next.js, the rerun line in, not decided', bare(cloud, 'next.js', '--side=cloud'))
  eq('stopped still', [r.json.step, r.json.do], ['16', 'decide'])
  r = ok('next.js --decided', bare(cloud, 'next.js', '--side=cloud', '--decided'))
  eq('on to the rerun', [r.json.step, r.json.directive, r.json.do], ['16', 'C', 'collaborator'])
  append(log, { event: 'done', step: '16', by: 'digester', note: 'the digest done' })
  r = ok('next.js after 16', bare(cloud, 'next.js', '--side=cloud'))
  eq('17 local\'s', [r.json.step, r.json.do, r.json.commit?.step], ['17', 'hand over', '16'])
  eq('16 pushed', remote(), 'Step 16: the digest done')
  // 17, local's, the task leader's: said, no command; the wip/ line
  // removed, then its done. 18 never logged: on 17's side, C, close.js
  // said, no commit; N/A, not skipped, close.js said, no commit. Then 18
  // cloud's: said by 17's handover alone (close.js, then clear the
  // context); close.js run; next.js after the deletion fails.
  const close = `${process.execPath} ${script('close.js')} x`
  r = ok('next.js on local at 17', bare(local, 'next.js', '--side=local'))
  eq('17, its line', [r.json.step, r.json.do, r.json.action, r.json.command], ['17', 'run', 'the task leader', []])
  writeFileSync(`${main}/wip/README.md`, '# wip/\n')
  git(main, 'commit', '-q', '-am', 'x closed')
  git(main, 'push', '-q', 'origin', 'main')
  append(`${local}/steps.jsonl`, { event: 'done', step: '17', by: 'task-leader', note: 'the wip/ line removed' })
  const list18 = readFileSync(`${local}/steps.md`, 'utf8')
  writeFileSync(`${local}/steps.md`, list18.replace('- 18. [C cloud]', '- 18. [C local]'))
  r = ok('next.js on local, 18 on 17\'s side', bare(local, 'next.js', '--side=local'))
  eq('18 on 17\'s side, C', [r.json.step, r.json.do, r.json.for, r.json.command, r.json.commit], ['18', 'collaborator', `${close} now, then clear the context`, [close], undefined])
  has('18 on 17\'s side, its sentence', r.sentence, 'no commit here')
  writeFileSync(`${local}/steps.md`, list18.replace('- 18. [C cloud]', '- 18. [N/A cloud]'))
  r = ok('next.js on local, 18 N/A', bare(local, 'next.js', '--side=local'))
  eq('18 N/A, close.js said', [r.json.step, r.json.do, r.json.command, r.json.skipped], ['18', 'run', [close], undefined])
  eq('18 never logged, no commit', [lines(local).at(-1), remote()], ['done 17', 'Step 16: the digest done'])
  writeFileSync(`${local}/steps.md`, list18)
  r = ok('next.js on local after 17', bare(local, 'next.js', '--side=local'))
  eq('18 cloud\'s, said by the handover', [r.json.step, r.json.directive, r.json.do, r.json.for, r.json.command, r.json.commit?.step], ['18', 'C', 'hand over', 'clear the context now', [close], '17'])
  has('17\'s handover, its sentence', r.sentence, `The next step, 18, Clear, is cloud's: the layer committed and pushed (Step 17), stopped here; now the layer deleted, ${close}; then cloud clears its context, no fetch to come, no next.js there.`)
  eq('17 pushed', remote(), 'Step 17: the wip/ line removed')
  r = ok('close.js with 16 done', bare(local, 'close.js', 'x'))
  eq('the layer deleted', [r.json.deleted, git(cloud, 'ls-remote', '--heads', 'origin', 'task/x')], [true, ''])
  refused('next.js after the deletion', bare(cloud, 'next.js', '--side=cloud'), 1, 'git fetch')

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
} catch (err) {
  fail(err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `layer: ${failures.length} failed` : 'layer: ok')
if (failures.length) Bare.exit(1)
