// The layer's actions, cpi/task/open, /commit and /close, through each with
// a stand-in exec (log and step alone, as the dispatcher's: no request to
// another action possible), on a stand-in CPI (base-engineering-cpi's
// test/stand-in.js: a git checkout, its origin a bare repository in a
// scratch folder; its model-task/, the task's copy of the template's list;
// its own third-party list, empty; sources/code/ with an additional
// repository's clone) and its layer, task/x, opened by cpi/task/open and
// checked out as a worktree of it, as a task's is, the current folder for
// cpi/task/commit, put back after. open: the layer from main's
// model-task/, its log empty, the checkout left as it was, its folder
// removed; there already, thrown, nothing pushed; a malformed label
// refused. commit: its usage; no message thrown, nothing written; a note
// given, no commit line next; a commit line's own done appended to the
// step log, no request to cpi/task/log, its signedOff the walk's,
// `Step <labels>: <note>`, pushed; again, nothing appended; a sign-off
// awaited, then signed off; an entry out of order passed over; code in an
// additional repository thrown, nothing appended or committed, info
// passing; a refused push stopped, nothing forced, the commit kept, again
// the push alone. close: deleted, nothing it carries checked; not there,
// said; a malformed label refused. Each --dry-run: open's branch checked,
// commit's commit said, close's branch found; nothing appended, made,
// committed, pushed or deleted. Removed after.
import test, { hook } from 'brittle'
import process from 'bare-process'
import { readFileSync, readdirSync, rmSync, mkdirSync } from 'bare-fs'
import { join } from 'bare-path'
import { append } from 'base-engineering-cpi'
import { open, commit, close } from '../../index.js'
import { put, page, scratch, git, repository, cpiCheckout, standInExec, COPY } from 'base-engineering-cpi/test/stand-in.js'

const root = scratch('cpi-layer-test-')
const origins = join(root, 'origins')
const tmp = join(root, 'tmp')
mkdirSync(tmp)
const cpi = cpiCheckout(join(root, 'cpi'), origins, {
  files: {
    'model-task/steps.md': page(COPY),
    'model-task/CLAUDE.md': '# A task\'s layer\n',
    'scripts/third-party.json': '{ "dependencies": {} }\n'
  }
})
for (const [k, v] of [['user.name', 'test'], ['user.email', 'test@example.invalid'], ['commit.gpgsign', 'false']]) git(cpi, 'config', k, v)

// The additional repository: its work, its origin, its clone in
// sources/code/ (cloud's base repository); its copy in the layer at its base.
const repo = 'pkg-org/base-docs-z'
const BASE = { 'README.md': '# base-docs-z\n', 'index.js': 'export default 1\n' }
const base = repository(join(root, 'work'), origins, repo, BASE)
git(root, 'clone', '-q', join(origins, `${repo}.git`), join(cpi, 'sources', 'code', repo))

const remote = branch => git(cpi, 'ls-remote', '--heads', 'origin', branch).split(/\s/)[0]
const form = (action, args = [], flags = {}) => ({ protocol: 'cpi/task', action, uri: ['.'], args, flags })
const layer = join(root, 'layer')
const here = process.cwd()
const inLayer = async fn => { process.chdir(layer); try { return await fn() } finally { process.chdir(here) } }
const committing = (args = []) => inLayer(async () => { const exec = standInExec(); const a = await commit(exec, form('commit', args)); return { a, exec, v: a.attachments[0].value } })
const refusing = (t, args, part, why) => t.exception(inLayer(() => commit(standInExec(), form('commit', args))), part, why)
const read = f => readFileSync(f, 'utf8')
const entries = () => readFileSync(join(layer, 'steps.jsonl'), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))
const last = () => entries().at(-1)
const add = (event, step, by = 'task-leader', note = `${step} ${event}`) => append(join(layer, 'steps.jsonl'), { event, step, by, note })
const subject = () => git(layer, 'log', '-1', '--format=%s', 'origin/task/x')

test('cpi/task/open: the layer from main\'s model-task/, its log empty, pushed; the checkout left as it was, its folder removed', async (t) => {
  const was = process.env.TMPDIR
  process.env.TMPDIR = tmp
  const head = git(cpi, 'rev-parse', 'HEAD')
  let a
  try { a = await open(standInExec(), form('open', ['x'], { at: cpi })) } finally {
    if (was === undefined) delete process.env.TMPDIR
    else process.env.TMPDIR = was
  }
  const commitMade = remote('task/x')
  t.ok(commitMade, 'task/x on origin')
  t.is(a.message, `Opened: task/x, ${commitMade.slice(0, 7)}, from main's model-task/, its step log empty; pushed.`)
  t.alike(a.attachments[0].value, { branch: 'task/x', commit: commitMade })
  git(cpi, 'fetch', '-q', 'origin')
  t.alike(git(cpi, 'ls-tree', '--name-only', 'origin/task/x').split('\n'), ['CLAUDE.md', 'steps.jsonl', 'steps.md'], 'model-task/\'s tree, steps.jsonl beside it')
  t.is(git(cpi, 'show', 'origin/task/x:steps.jsonl'), '', 'its step log empty')
  t.is(git(cpi, 'log', '-1', '--format=%s', 'origin/task/x'), 'task/x: opened from main\'s model-task')
  t.is(git(cpi, 'rev-parse', 'HEAD'), head, 'the checkout\'s HEAD as it was')
  t.is(git(cpi, 'status', '--porcelain', '--untracked-files=no'), '', 'its index as it was')
  t.alike(readdirSync(tmp), [], 'its folder removed')
})

test('cpi/task/open: there already, thrown, nothing pushed; a malformed label refused', async (t) => {
  const before = remote('task/x')
  await t.exception(open(standInExec(), form('open', ['x'], { at: cpi })), /task\/x: exists/)
  t.is(remote('task/x'), before, 'nothing pushed')
  await t.exception(open(standInExec(), form('open', ['Bad_Label'], { at: cpi })), /cpi\/task\/open <label> \[--at=<CPI checkout>\]: Bad_Label, not a label/)
  await t.exception(open(standInExec(), form('open', [], { at: cpi })), /no label given/)
  t.is(remote('task/bad_label'), '', 'nothing pushed')
})

// The layer: task/x checked out as a worktree of CPI's checkout, the
// additional repository's copy at its base, its base recorded.
test('the layer set up: a worktree of CPI\'s checkout, the additional repository\'s copy at its base', (t) => {
  git(cpi, 'worktree', 'add', '-q', layer, 'task/x')
  for (const [f, v] of Object.entries(BASE)) put(layer, `workspace/also/${repo}/${f}`, v)
  put(layer, 'workspace/bases.json', JSON.stringify({ [repo]: base }, null, 2) + '\n')
  t.is(git(layer, 'symbolic-ref', '--short', 'HEAD'), 'task/x')
})

test('cpi/task/commit: its usage; not a layer\'s root thrown; no message thrown, nothing written', async (t) => {
  await refusing(t, ['a', 'b'], /cpi\/task\/commit \["<note>"\]: 2 arguments, one note at most/)
  await refusing(t, [' '], /an empty note/)
  await t.exception(inLayer(() => commit(standInExec(), form('commit', ['a'], { failed: true }))), /--failed: not a flag of cpi\/task\/commit/)
  process.chdir(cpi)
  try { await t.exception(commit(standInExec(), form('commit', ['a'])), /not a task layer's root/, 'CPI\'s checkout, on main: not a layer') } finally { process.chdir(here) }
  const exec = standInExec()
  await t.exception(inLayer(() => commit(exec, form('commit'))), /No message: no commit line next \(open\), no note given/)
  t.is(git(layer, 'status', '--porcelain'), '?? workspace/', 'nothing committed')
})

test('cpi/task/commit: no commit line next, a note given: what is new committed, its message, pushed, nothing appended', async (t) => {
  const { a, exec, v } = await committing(['the copies in'])
  t.alike([v.closes, v.signedOff, v.committed, entries().length], [null, null, true, 0])
  t.absent('run' in exec, 'no request possible, the exec log and step alone')
  t.is(subject(), 'the copies in', 'pushed, the note its message')
  t.is(v.head, git(layer, 'rev-parse', 'HEAD'))
  t.ok(a.message.startsWith('Committed: the copies in (') && a.message.endsWith('; pushed to origin\'s task/x.'), a.message)
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['verbose', 'info'], ['verbose', 'commit'], ['verbose', 'push'], ['info', 'committed']])
})

test('cpi/task/commit: a commit line next, its own done appended to the step log, no request to cpi/task/log, signedOff the walk\'s, Step <labels>: <note>, pushed; again nothing appended', async (t) => {
  add('done', 'open', 'task-leader', 'the layer opened')
  add('done', 'plan', 'task-leader', 'the plan made')
  let r = await committing()
  t.alike(r.exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['verbose', 'info'], ['verbose', 'done'], ['verbose', 'commit'], ['verbose', 'push'], ['info', 'committed']], 'its done its own step, no request')
  t.alike([last().event, last().step, last().by, last().signedOff, last().note], ['done', 'commit', 'task-leader', false, 'the plan made'], 'its own done appended')
  t.alike([r.v.closes, r.v.signedOff, r.v.committed], [['open', 'plan'], false, true])
  t.is(subject(), 'Step open, plan: the plan made')
  t.ok(r.a.message.includes(', its done logged, signedOff false; pushed'), r.a.message)
  t.is(git(layer, 'status', '--porcelain'), '', 'the log\'s entry committed with it')
  // again: the position the commit line done; nothing appended, nothing new
  const n = entries().length
  r = await committing()
  t.alike([r.v.closes, r.v.signedOff, r.v.committed, entries().length], [['open', 'plan'], false, false, n])
  t.is(r.a.message, 'Nothing new to commit; pushed to origin\'s task/x.')
  // again with a note: what is new committed, its message, nothing appended
  put(layer, 'research/notes.md', '# Notes\n')
  r = await committing(['another'])
  t.alike([r.v.closes, r.v.committed, entries().length, subject()], [null, true, n, 'another'])
})

test('cpi/task/commit: a sign-off awaited, no note thrown; signed off, its commit line signed off', async (t) => {
  add('done', 'plan-review', 'reviewer', 'the plan reviewed')
  await refusing(t, [], /No message: no commit line next \(plan-review, its sign-off awaited\), no note given/)
  add('signed-off', 'plan-review', 'reviewer', 'the plan signed off')
  const { v } = await committing()
  t.alike([v.closes, v.signedOff, last().signedOff, subject()], [['plan-review'], true, true, 'Step plan-review: the plan signed off'])
})

test('cpi/task/commit: code in an additional repository thrown, nothing appended, nothing committed; info passing', async (t) => {
  add('done', 'setup', 'task-leader', 'the copies set up')
  add('done', 'update', 'task-leader', 'nothing moved on')
  add('done', 'baseline', 'task-leader', 'baseline passed')
  add('done', 'module', 'implementer', 'the module done')
  add('signed-off', 'module', 'reviewer', 'the module signed off')
  put(layer, `workspace/also/${repo}/index.js`, 'export default 2\n')
  const n = entries().length
  const head = git(layer, 'rev-parse', 'HEAD')
  const exec = standInExec()
  await t.exception(inLayer(() => commit(exec, form('commit'))), new RegExp(`Code in an additional repository \\(info only\\): ${repo} \\(index\\.js\\); nothing written`))
  t.alike([entries().length, git(layer, 'rev-parse', 'HEAD')], [n, head], 'nothing appended, nothing committed')
  put(layer, `workspace/also/${repo}/index.js`, BASE['index.js'])
  put(layer, `workspace/also/${repo}/README.md`, '# base-docs-z\n\nInfo, changed.\n')
  const { v } = await committing()
  t.alike([v.closes, v.signedOff, subject()], [['setup', 'update', 'baseline', 'module'], true, 'Step setup, update, baseline, module: the module signed off'])
})

test('cpi/task/commit: an entry out of order passed over, the commit from the entries placed', async (t) => {
  add('done', 'package', 'implementer', 'the package done')
  add('done', 'plan', 'task-leader', 'out of order, naming a line above the position')
  add('signed-off', 'package', 'reviewer', 'the package signed off')
  const { v } = await committing()
  t.alike([v.closes, v.signedOff, last().note, subject()], [['package'], true, 'the package signed off', 'Step package: the package signed off'])
})

test('cpi/task/commit: a refused push stopped, nothing forced, the commit kept; brought together by hand, again the push alone', async (t) => {
  const other = join(root, 'other')
  git(root, 'clone', '-q', '-b', 'task/x', join(origins, 'test-org/cpi-z.git'), other)
  put(other, 'research/other.md', '# Another writer\n')
  git(other, 'add', '-A')
  git(other, 'commit', '-q', '-m', 'a second writer')
  git(other, 'push', '-q', 'origin', 'task/x')
  const theirs = remote('task/x')
  add('done', 'package-test', 'task-leader', 'package-test passed')
  add('done', 'closing-review', 'reviewer', 'the change reviewed')
  add('signed-off', 'closing-review', 'reviewer', 'the closing review signed off')
  await refusing(t, [], /the push to origin's task\/x refused, stopped, nothing forced: 1 commit not pushed, the push alone when run again/)
  t.is(remote('task/x'), theirs, 'origin\'s task/x as the other writer left it, not forced')
  t.is(git(layer, 'log', '-1', '--format=%s'), 'Step package-test, closing-review: the closing review signed off', 'the commit kept, nothing merged')
  t.is(last().step, 'commit', 'its done appended, committed')
  git(layer, 'pull', '-q', '--rebase', 'origin', 'task/x')
  const n = entries().length
  const { v } = await committing()
  t.alike([v.closes, v.committed, entries().length], [['package-test', 'closing-review'], false, n], 'again: nothing appended, nothing new')
  t.is(remote('task/x'), git(layer, 'rev-parse', 'HEAD'), 'the push alone')
})

test('cpi/task/close: the layer deleted, nothing it carries checked; not there, said; a malformed label refused', async (t) => {
  git(cpi, 'push', '-q', 'origin', 'HEAD:refs/heads/task/y')
  const head = remote('task/y')
  let a = await close(standInExec(), form('close', ['y'], { at: cpi }))
  t.is(a.message, `Closed: task/y deleted, its head ${head.slice(0, 7)}.`, 'a branch with no steps.jsonl deleted all the same')
  t.alike(a.attachments[0].value, { branch: 'task/y', deleted: true, head })
  t.is(remote('task/y'), '')
  a = await close(standInExec(), form('close', ['x'], { at: layer }))
  t.alike([a.attachments[0].value.deleted, remote('task/x')], [true, ''], 'from the layer\'s worktree, CPI found from it')
  const exec = standInExec()
  a = await close(exec, form('close', ['x'], { at: cpi }))
  t.is(a.message, 'task/x not there: nothing deleted.')
  t.alike(a.attachments[0].value, { branch: 'task/x', deleted: false, why: 'not there' })
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'remote'], ['warn', 'none']])
  await t.exception(close(standInExec(), form('close', ['Bad_Label'], { at: cpi })), /cpi\/task\/close <label> \[--at=<CPI checkout>\]: Bad_Label, not a label/)
})

test('cpi/task/open --dry-run: the branch checked, nothing made or pushed', async (t) => {
  const heads = () => git(cpi, 'ls-remote', '--heads', 'origin')
  const before = [heads(), git(cpi, 'rev-parse', 'HEAD'), git(cpi, 'status', '--porcelain', '--untracked-files=no')]
  const exec = standInExec()
  const a = await open(exec, form('open', ['z'], { at: cpi, 'dry-run': true }))
  t.alike([a.message, a.attachments[0].value], ['Dry run: task/z would be opened from main\'s model-task/, its step log empty, and pushed; nothing written.', { branch: 'task/z', commit: null }])
  t.alike(exec.entries.map(e => [e.level, e.event]), [['info', 'dryRun']])
  git(cpi, 'push', '-q', 'origin', 'HEAD:refs/heads/task/w')
  await t.exception(open(standInExec(), form('open', ['w'], { at: cpi, 'dry-run': true })), /task\/w: exists/, 'there already, thrown')
  git(cpi, 'push', '-q', 'origin', '--delete', 'task/w')
  t.alike([heads(), git(cpi, 'rev-parse', 'HEAD'), git(cpi, 'status', '--porcelain', '--untracked-files=no')], before, 'nothing made or pushed, the checkout as it was')
})

test('cpi/task/commit --dry-run: what it would commit said, nothing appended, committed or pushed', async (t) => {
  for (const step of ['push', 'integrate', 'release', 'ripple']) add('done', step, 'task-leader', `${step} done`)
  put(layer, 'research/dry.md', '# Not committed\n')
  const before = [read(join(layer, 'steps.jsonl')), git(layer, 'rev-parse', 'HEAD'), git(layer, 'status', '--porcelain'), git(cpi, 'ls-remote', '--heads', 'origin')]
  const exec = standInExec()
  const a = await inLayer(() => commit(exec, form('commit', [], { 'dry-run': true })))
  t.is(a.message, 'Dry run: Step push, integrate, release, ripple: ripple done, its done would be appended, signedOff false; what is new would be committed and pushed to origin\'s task/x; nothing written.')
  t.alike(a.attachments[0].value, { closes: ['push', 'integrate', 'release', 'ripple'], signedOff: false, committed: false, head: before[1] })
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['verbose', 'info'], ['info', 'dryRun']])
  t.alike([read(join(layer, 'steps.jsonl')), git(layer, 'rev-parse', 'HEAD'), git(layer, 'status', '--porcelain'), git(cpi, 'ls-remote', '--heads', 'origin')], before, 'nothing appended, committed or pushed')
})

test('cpi/task/close --dry-run: the branch found, nothing deleted', async (t) => {
  git(cpi, 'push', '-q', 'origin', 'HEAD:refs/heads/task/v')
  const head = remote('task/v')
  const exec = standInExec()
  const a = await close(exec, form('close', ['v'], { at: cpi, 'dry-run': true }))
  t.alike([a.message, a.attachments[0].value], [`Dry run: task/v would be deleted, its head ${head.slice(0, 7)}; nothing deleted.`, { branch: 'task/v', deleted: false, head }])
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'remote'], ['info', 'dryRun']])
  t.is(remote('task/v'), head, 'nothing deleted')
})

hook('removed after', () => rmSync(root, { recursive: true, force: true }))
