// The protocol cpi/plan's handlers, through each with a stand-in exec:
// cpi/plan/next on a stand-in main (a git repository, a bare one its
// origin, a task's layer on origin/task/<label>: the pages read through the
// one validator, the tasks in progress and their next line, the commands
// named cpi/task's, one not read said; none, the backlog's first; the
// backlog empty; a layer not main, thrown), and cpi/plan/add, /take, /pull,
// /close on a stand-in CPI checkout with a bare origin (backlog/README.md
// and wip/README.md: a task's round trip, each its pages committed alone,
// the message given, and pushed; each again nothing written, nothing to
// push; a push refused stopped, nothing forced, again the push alone; a
// commit failed, again what it left committed and pushed; a line another
// backlog line pulls in, pages not valid and a usage refused, nothing
// written). Each --dry-run of add, take, pull and close: the edit checked
// as the run does, nothing written, committed or pushed. Removed after.
import test, { hook } from 'brittle'
import { readFileSync, rmSync } from 'bare-fs'
import { run } from 'base-engineering-cpi'
import { join } from 'bare-path'
import { next, add, take, pull, close } from '../../index.js'
import { layer, put, page, logText, ev, point, scratch, git, standInExec, COPY, cpiCheckout } from 'base-engineering-cpi/test/stand-in.js'

const line = label => COPY.find(l => l.includes(`] ${label}: `))
const LINES = [line('plan'), COPY[2], line('module'), COPY[9], line('push')]
const dirs = []

// A stand-in main: a repository with wip/ and backlog/, its origin a bare
// one; a task's layer pushed to origin/task/<label>, then fetched.
function main (wip, backlog, layers = {}) {
  const root = scratch('cpi-main-')
  dirs.push(root)
  const origin = join(root, 'origin.git')
  const dir = join(root, 'main')
  git(root, 'init', '-q', '--bare', origin)
  git(root, 'init', '-q', dir)
  git(dir, 'remote', 'add', 'origin', origin)
  put(dir, 'wip/README.md', `# wip/\n\nThe tasks in progress.\n\n${wip.join('\n')}\n`)
  put(dir, 'backlog/README.md', `# backlog/\n\nThe tasks to do.\n\n${backlog.join('\n')}\n`)
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', 'main')
  for (const [label, { lines, events }] of Object.entries(layers)) {
    git(dir, 'checkout', '-q', '-b', `task/${label}`)
    put(dir, 'steps.md', page(lines))
    put(dir, 'steps.jsonl', logText(events))
    git(dir, 'add', '-A')
    git(dir, 'commit', '-q', '-m', `task ${label}`)
    git(dir, 'push', '-q', 'origin', `task/${label}`)
    git(dir, 'checkout', '-q', 'main')
  }
  git(dir, 'fetch', '-q', 'origin')
  return dir
}
const form = (action, at, args = []) => ({ protocol: 'cpi/plan', action, uri: ['.'], args, flags: { at } })

test('cpi/plan/next: the tasks in progress, each its next line from its layer\'s remote branch, the commands cpi/task\'s; one not read, said; nothing written', async (t) => {
  const failed = [ev('done', 'plan'), point(false), ev('done', 'module', 'implementer'), ev('failed', 'module', 'task-leader', 'its tests failed')]
  const dir = main(['- `one`: the first task.', '  - `pulled`: a line it pulls in.', '- `two`: the second task.', '- `three`: no layer yet.'], ['- `later`: a task to do.'], {
    one: { lines: LINES, events: [ev('done', 'plan')] },
    two: { lines: LINES, events: failed }
  })
  const exec = standInExec()
  const a = await next(exec, form('next', dir))
  const [head, ...lines] = a.message.split('\n')
  t.is(head, 'In progress: 3 tasks.')
  const as = label => { const [commit, date] = git(dir, 'show', '-s', '--format=%h %cs', `origin/task/${label}`).split(' '); return `origin/task/${label} as fetched, ${commit} of ${date}` }
  t.is(lines[0], `one: ${as('one')}: Next: commit [A cloud]: the layer committed and pushed; its action \`commit.js\`.`)
  t.is(lines[1], `two: ${as('two')}: Evaluate the failure of module (its tests failed): its evaluation to add, cpi/task/route --evaluate; then resume, route or halt, the task leader with the collaborator.`, 'a task\'s command, cpi/task\'s')
  t.ok(lines[2].startsWith('three: not read, origin/task/three: not there'), 'a task with no layer, said')
  t.alike(a.attachments[0].value.map(v => [v.label, v.next?.step ?? v.next?.evaluate ?? null, v.unplaced ?? null]), [['one', 'commit', []], ['two', 'module', []], ['three', null, null]], 'the pulled-in line not a task; none out of order')
  t.is(a.attachments[0].value[1].next.command, 'cpi/task/route --evaluate')
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['verbose', 'task'], ['verbose', 'task'], ['verbose', 'task'], ['info', 'said']])
  t.is(git(dir, 'status', '--porcelain'), '', 'nothing written')
})

test('cpi/plan/next: a task with an out-of-order log, its next line from the placed entries, not a problem; the unplaced reported beside it, warned', async (t) => {
  const late = ev('done', 'plan', 'task-leader', 'plan again, out of order')
  const dir = main(['- `one`: the first task.'], [], { one: { lines: LINES, events: [ev('done', 'plan'), point(false), late, ev('done', 'module', 'implementer')] } })
  const exec = standInExec()
  const a = await next(exec, form('next', dir))
  t.ok(a.message.split('\n')[1].endsWith('Awaiting: module, done, its sign-off awaited (the reviewer).'), 'its next line said')
  const v = a.attachments[0].value[0]
  t.absent(v.problem, 'not a problem')
  t.alike(v.unplaced, [{ entry: 3, event: 'done', step: 'plan', note: 'plan again, out of order' }], 'the unplaced beside it')
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['verbose', 'task'], ['warn', 'unplaced'], ['info', 'said']])
  t.is(exec.entries[2].line, 'one: out of order, not placed: entry 3 (done plan); the digest\'s.')
})

test('cpi/plan/next: nothing in progress, the backlog\'s first; the backlog empty, said', async (t) => {
  let a = await next(standInExec(), form('next', main([], ['- `first`: the first to do.', '- `second`: the next.'])))
  t.is(a.message, 'Nothing in progress; the backlog\'s first: first: the first to do.')
  t.alike(a.attachments[0], { name: 'backlog', type: 'line', value: { label: 'first', text: 'the first to do.' } })
  a = await next(standInExec(), form('next', main([], [])))
  t.is(a.message, 'Nothing in progress, the backlog empty.')
})

test('cpi/plan/next: the pages not valid, thrown, each problem said', async (t) => {
  await t.exception(next(standInExec(), form('next', main(['- `one`: the first task.'], ['- `one`: again.']))), /The backlog and wip\/ not valid, nothing done: one: 2 times, backlog\/README\.md:5, wip\/README\.md:5/)
})

test('cpi/plan/next: not CPI\'s main, a layer or neither, thrown', async (t) => {
  const dir = layer(LINES, [])
  dirs.push(dir)
  await t.exception(next(standInExec(), form('next', dir)), /not CPI's main, no wip\/README\.md/, 'a layer: cpi/task/next\'s')
  await t.exception(next(standInExec(), form('next', join(dir, 'nowhere'))), /not CPI's main, no wip\/README\.md/)
})

const WIP_HEAD = '# wip/\n\nThe tasks in progress.\n'
const BACKLOG_HEAD = '# backlog/\n\nThe tasks to do.\n'
const pageOf = (head, lines) => lines.length ? `${head}\n${lines.join('\n')}\n` : head
const TASK = '- `task`: the next task; pulls in: `b`, `a`.'
const A = '- `a`: a line.'
const B = '- `b`: another line.'
const C = '- `c`: a line left in the backlog.'
const D = '- `d`: pulled in later.'

// A stand-in CPI checkout, its pages given, committed and pushed to its bare
// origin; the library's commits as the test's user, unsigned.
function checkout (backlog, wip) {
  const root = scratch('cpi-checkout-')
  dirs.push(root)
  const dir = cpiCheckout(join(root, 'cpi'), join(root, 'origins'), { files: { 'backlog/README.md': pageOf(BACKLOG_HEAD, backlog), 'wip/README.md': pageOf(WIP_HEAD, wip) } })
  for (const [k, v] of [['user.name', 'test'], ['user.email', 'test@example.invalid'], ['commit.gpgsign', 'false']]) git(dir, 'config', k, v)
  return dir
}
const read = dir => ({ backlog: readFileSync(join(dir, 'backlog/README.md'), 'utf8'), wip: readFileSync(join(dir, 'wip/README.md'), 'utf8') })
const formOf = (action, at, args, flags = {}) => ({ protocol: 'cpi/plan', action, uri: ['.'], args, flags: { at, ...flags } })
const by = (message, more = {}) => ({ message, ...more })
// The last commit: its message, its files; pushed, origin's main the same.
const last = dir => ({ message: git(dir, 'log', '-1', '--format=%s'), files: git(dir, 'show', '--name-only', '--format=', 'HEAD').split('\n'), pushed: git(dir, 'ls-remote', 'origin', 'main').split('\t')[0] === git(dir, 'rev-parse', 'HEAD'), clean: git(dir, 'status', '--porcelain') === '' })
const short = dir => git(dir, 'rev-parse', '--short', 'HEAD')

test('cpi/plan/add, /take, /pull, /close: a task\'s round trip, each its pages committed alone, the message given, and pushed', async (t) => {
  const dir = checkout([C, A, B], [])
  const exec = standInExec()
  t.is(await add(exec, formOf('add', dir, ['d', 'pulled in later.'], by('backlog: d added'))), `Added: d into the backlog, at its top; committed ${short(dir)}, pushed.`)
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['verbose', 'write'], ['verbose', 'commit'], ['verbose', 'push'], ['info', 'added']])
  t.alike(last(dir), { message: 'backlog: d added', files: ['backlog/README.md'], pushed: true, clean: true })
  t.is(await add(standInExec(), formOf('add', dir, ['task', 'the next task; pulls in: `b`, `a`.'], by('backlog: task added', { before: 'a' }))), `Added: task into the backlog, before a; committed ${short(dir)}, pushed.`)
  t.alike(read(dir).backlog, pageOf(BACKLOG_HEAD, [D, C, TASK, A, B]))
  t.is(await take(standInExec(), formOf('take', dir, ['task'], by('wip: task taken up'))), `Taken: task moved to wip/, 2 lines pulled in beneath it: b, a; committed ${short(dir)}, pushed.`)
  t.alike(read(dir), { backlog: pageOf(BACKLOG_HEAD, [D, C]), wip: pageOf(WIP_HEAD, [TASK, `  ${B}`, `  ${A}`]) })
  t.alike(last(dir), { message: 'wip: task taken up', files: ['backlog/README.md', 'wip/README.md'], pushed: true, clean: true })
  t.is(await pull(standInExec(), formOf('pull', dir, ['task', 'd'], by('wip: d pulled into task'))), `Pulled: d moved beneath task in wip/; committed ${short(dir)}, pushed.`)
  t.alike(read(dir), { backlog: pageOf(BACKLOG_HEAD, [C]), wip: pageOf(WIP_HEAD, [TASK, `  ${B}`, `  ${A}`, `  ${D}`]) })
  t.alike(last(dir), { message: 'wip: d pulled into task', files: ['backlog/README.md', 'wip/README.md'], pushed: true, clean: true })
  t.is(await close(standInExec(), formOf('close', dir, ['task'], by('task closed: its summary'))), `Closed: task's block removed from wip/, with the 3 lines beneath it: b, a, d; committed ${short(dir)}, pushed.`)
  t.alike(read(dir), { backlog: pageOf(BACKLOG_HEAD, [C]), wip: WIP_HEAD })
  t.alike(last(dir), { message: 'task closed: its summary', files: ['wip/README.md'], pushed: true, clean: true })
})

test('cpi/plan/add, /take, /pull, /close: only the pages written committed, another change left as it was', async (t) => {
  const dir = checkout([C, A], [])
  put(dir, 'orgs.json', '{}\n')
  await add(standInExec(), formOf('add', dir, ['new', 'a new line.'], by('backlog: new added')))
  t.alike(last(dir).files, ['backlog/README.md'])
  t.is(git(dir, 'status', '--porcelain'), 'M orgs.json', 'the other change not committed')
})

test('cpi/plan/add, /take, /pull, /close: again, nothing written, nothing to push, warned', async (t) => {
  const dir = checkout([C], [TASK, `  ${B}`])
  const before = read(dir)
  const head = git(dir, 'rev-parse', 'HEAD')
  const again = async (fn, action, args, said, message = 'm') => {
    const exec = standInExec()
    t.is(await fn(exec, formOf(action, dir, args, by(message))), said)
    t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['verbose', 'commit'], ['verbose', 'push'], ['warn', exec.entries.at(-1).event]])
    t.is(exec.entries.at(-1).level, 'warn')
  }
  await again(add, 'add', ['c', 'another text.'], 'c in the backlog or wip/ already: nothing written; nothing to push.')
  await again(add, 'add', ['b', 'another text.'], 'b in the backlog or wip/ already: nothing written; nothing to push.')
  await again(take, 'take', ['task'], 'task in wip/ already: nothing written; nothing to push.')
  await again(pull, 'pull', ['task', 'b'], 'b beneath task in wip/ already: nothing written; nothing to push.')
  await again(close, 'close', ['other'], 'other not in wip/: nothing to close, nothing written; nothing to push.')
  t.alike(read(dir), before)
  t.is(git(dir, 'rev-parse', 'HEAD'), head, 'no commit')
})

test('cpi/plan/take: a push refused, stopped, nothing forced, the commit kept; again, refused again; brought together by hand, again the push alone', async (t) => {
  const dir = checkout([C, A, TASK, B], [])
  const other = join(dirs.at(-1), 'other')
  git(dirs.at(-1), 'clone', '-q', join(dirs.at(-1), 'origins', 'test-org/cpi-z.git'), other)
  put(other, 'orgs.json', '{}\n')
  git(other, 'commit', '-q', '-am', 'another writer')
  git(other, 'push', '-q', 'origin', 'HEAD:main')
  const theirs = git(other, 'rev-parse', 'HEAD')
  await t.exception(take(standInExec(), formOf('take', dir, ['task'], by('wip: task taken up'))), /the push to origin's main refused, stopped, nothing forced: 1 commit not pushed, the push alone when run again/)
  t.alike({ ...last(dir), pushed: undefined }, { message: 'wip: task taken up', files: ['backlog/README.md', 'wip/README.md'], pushed: undefined, clean: true }, 'its commit kept')
  t.is(git(other, 'ls-remote', 'origin', 'main').split('\t')[0], theirs, 'origin\'s main not forced')
  await t.exception(take(standInExec(), formOf('take', dir, ['task'], by('wip: task taken up'))), /refused, stopped/, 'again, refused again')
  git(dir, 'pull', '-q', '--rebase', 'origin', 'main')
  t.is(await take(standInExec(), formOf('take', dir, ['task'], by('wip: task taken up'))), 'task in wip/ already: nothing written; 1 commit not pushed, pushed.', 'the push alone')
  t.is(git(dir, 'ls-remote', 'origin', 'main').split('\t')[0], git(dir, 'rev-parse', 'HEAD'))
  t.is(git(dir, 'log', '-1', '--format=%s'), 'wip: task taken up')
})

test('cpi/plan/take, /close: a commit failed after the pages were written; again, what it left committed with the message given, then pushed', async (t) => {
  const dir = checkout([C, A, TASK, B], [])
  put(dir, '.git/hooks/pre-commit', '#!/bin/sh\nexit 1\n')
  git(dir, 'config', 'core.hooksPath', '.git/hooks')
  run('chmod', ['+x', join(dir, '.git/hooks/pre-commit')])
  const head = git(dir, 'rev-parse', 'HEAD')
  await t.exception(take(standInExec(), formOf('take', dir, ['task'], by('wip: task taken up'))), /git .*commit/, 'the commit failed')
  t.is(git(dir, 'rev-parse', 'HEAD'), head, 'no commit')
  t.alike(read(dir), { backlog: pageOf(BACKLOG_HEAD, [C]), wip: pageOf(WIP_HEAD, [TASK, `  ${B}`, `  ${A}`]) }, 'the pages written')
  rmSync(join(dir, '.git/hooks/pre-commit'))
  t.is(await take(standInExec(), formOf('take', dir, ['task'], by('wip: task taken up'))), `task in wip/ already: nothing written; the pages a failed commit left committed, ${short(dir)}; 1 commit not pushed, pushed.`)
  t.alike(last(dir), { message: 'wip: task taken up', files: ['backlog/README.md', 'wip/README.md'], pushed: true, clean: true })
  put(dir, '.git/hooks/pre-commit', '#!/bin/sh\nexit 1\n')
  run('chmod', ['+x', join(dir, '.git/hooks/pre-commit')])
  await t.exception(close(standInExec(), formOf('close', dir, ['task'], by('task closed: its summary'))), /git .*commit/)
  rmSync(join(dir, '.git/hooks/pre-commit'))
  t.is(await close(standInExec(), formOf('close', dir, ['task'], by('task closed: its summary'))), `task not in wip/: nothing to close, nothing written; the pages a failed commit left committed, ${short(dir)}; 1 commit not pushed, pushed.`)
  t.alike(last(dir), { message: 'task closed: its summary', files: ['wip/README.md'], pushed: true, clean: true })
})

test('cpi/plan/take, /pull: a line another backlog line pulls in refused, named, nothing written', async (t) => {
  const dir = checkout(['- `big`: a larger task; pulls in: `x`.', '- `x`: a line big pulls in.', C], [TASK])
  const before = read(dir)
  await t.exception(take(standInExec(), formOf('take', dir, ['x'], by('m'))), /pulled in by another backlog line, not moved: x by big/)
  await t.exception(pull(standInExec(), formOf('pull', dir, ['task', 'x'], by('m'))), /pulled in by another backlog line, not moved: x by big/)
  t.alike(read(dir), before)
})

test('cpi/plan/add, /take, /pull, /close: the pages not valid, refused, nothing written', async (t) => {
  const dir = checkout([C, A, C], [TASK])
  const before = read(dir)
  const head = git(dir, 'rev-parse', 'HEAD')
  const invalid = /The backlog and wip\/ not valid, nothing done: c: 2 times, backlog\/README\.md:5, backlog\/README\.md:7/
  await t.exception(add(standInExec(), formOf('add', dir, ['new', 'x.'], by('m'))), invalid)
  await t.exception(take(standInExec(), formOf('take', dir, ['a'], by('m'))), invalid)
  await t.exception(pull(standInExec(), formOf('pull', dir, ['task', 'a'], by('m'))), invalid)
  await t.exception(close(standInExec(), formOf('close', dir, ['task'], by('m'))), invalid)
  t.alike(read(dir), before)
  t.is(git(dir, 'rev-parse', 'HEAD'), head)
})

test('cpi/plan/add, /take, /pull, /close: a usage refused by its own name, a refusal nothing written', async (t) => {
  const dir = checkout([C, A], [TASK])
  const before = read(dir)
  const head = git(dir, 'rev-parse', 'HEAD')
  await t.exception(take(standInExec(), formOf('take', dir, [], by('m'))), /cpi\/plan\/take <label> --message=<text> \[--at=<CPI checkout>\]: no label given/)
  await t.exception(take(standInExec(), formOf('take', dir, ['a'])), /cpi\/plan\/take <label> --message=<text> \[--at=<CPI checkout>\]: no message given, the commit's/)
  await t.exception(pull(standInExec(), formOf('pull', dir, ['task'], by('m'))), /cpi\/plan\/pull <label> <item> --message=<text> \[--at=<CPI checkout>\]: a task's label and the backlog line's, both/)
  await t.exception(pull(standInExec(), formOf('pull', dir, ['task', 'a'], { message: true })), /cpi\/plan\/pull .*: no message given/)
  await t.exception(close(standInExec(), formOf('close', dir, [], by('m'))), /cpi\/plan\/close <label> --message=<the task's summary> \[--at=<CPI checkout>\]: no label given/)
  await t.exception(close(standInExec(), formOf('close', dir, ['task'], by(' '))), /cpi\/plan\/close .*: no message given, the task's summary/)
  await t.exception(add(standInExec(), formOf('add', dir, ['new'], by('m'))), /cpi\/plan\/add <label> <text> --message=<text> \[--before=<label>\] \[--at=<CPI checkout>\]: the line's label and its text, two arguments, 1 given/)
  await t.exception(add(standInExec(), formOf('add', dir, ['new', 'x.'])), /cpi\/plan\/add .*: no message given/)
  await t.exception(add(standInExec(), formOf('add', dir, ['new', 'x.'], by('m', { before: true }))), /cpi\/plan\/add .*: --before, no label given/)
  await t.exception(add(standInExec(), formOf('add', dir, ['new', 'x; pulls in: `gone`.'], by('m'))), /new: pulls in lines not in the backlog: gone: not in the backlog/)
  await t.exception(add(standInExec(), formOf('add', dir, ['new', 'x.'], by('m', { before: 'task' }))), /task: not in the backlog \(in wip\/, a task in progress\)/)
  await t.exception(take(standInExec(), formOf('take', dir, ['gone'], by('m'))), /gone: not in the backlog/)
  await t.exception(take(standInExec(), formOf('take', join(dir, '..', 'nowhere'), ['a'], by('m'))), /not in CPI's checkout nor a task layer's worktree/)
  t.alike(read(dir), before)
  t.is(git(dir, 'rev-parse', 'HEAD'), head)
})

// A dry run on a checkout: its answer, its exec's entries, and whether
// the checkout was left as it was: its pages, its HEAD, its status and
// origin's main.
const untouched = dir => [read(dir), git(dir, 'rev-parse', 'HEAD'), git(dir, 'status', '--porcelain'), git(dir, 'ls-remote', 'origin', 'main')]
const dry = async (fn, action, dir, args, more = {}) => {
  const exec = standInExec()
  const before = untouched(dir)
  const said = await fn(exec, formOf(action, dir, args, by('m', { ...more, 'dry-run': true })))
  return { said, events: exec.entries.map(e => [e.level, e.event]), unchanged: JSON.stringify(untouched(dir)) === JSON.stringify(before) }
}
const WRITTEN = pages => `Dry run: ${pages} would be written, committed with the message given and pushed to origin's main; nothing written.`
const NOTHING = 'Dry run: nothing to write; any pages a failed commit left would be committed, any commits not pushed pushed; nothing written.'

test('cpi/plan/add --dry-run: the line checked, nothing written, committed or pushed', async (t) => {
  const dir = checkout([C, A], [TASK])
  let r = await dry(add, 'add', dir, ['new', 'a new line; pulls in: `c`.'], { before: 'a' })
  t.alike([r.said, r.events, r.unchanged], [WRITTEN('backlog/README.md'), [['verbose', 'read'], ['info', 'dryRun']], true])
  r = await dry(add, 'add', dir, ['c', 'again.'])
  t.alike([r.said, r.unchanged], [NOTHING, true], 'there already, nothing to write')
  await t.exception(add(standInExec(), formOf('add', dir, ['new', 'x; pulls in: `gone`.'], by('m', { 'dry-run': true }))), /new: pulls in lines not in the backlog: gone: not in the backlog/, 'the line checked as the run does')
  t.ok((await dry(add, 'add', dir, ['other', 'x.'])).unchanged, 'nothing written, committed or pushed')
})

test('cpi/plan/take --dry-run: the lines to move checked, nothing written, committed or pushed', async (t) => {
  const dir = checkout([C, A, TASK, B, '- `big`: a larger task; pulls in: `x`.', '- `x`: a line big pulls in.'], [])
  let r = await dry(take, 'take', dir, ['task'])
  t.alike([r.said, r.events, r.unchanged], [WRITTEN('backlog/README.md and wip/README.md'), [['verbose', 'read'], ['info', 'dryRun']], true])
  await t.exception(take(standInExec(), formOf('take', dir, ['x'], by('m', { 'dry-run': true }))), /pulled in by another backlog line, not moved: x by big/, 'the lines to move checked as the run does')
  await t.exception(take(standInExec(), formOf('take', dir, ['gone'], by('m', { 'dry-run': true }))), /gone: not in the backlog/)
  r = await dry(take, 'take', checkout([C], [TASK]), ['task'])
  t.alike([r.said, r.unchanged], [NOTHING, true], 'in wip/ already, nothing to write')
})

test('cpi/plan/pull --dry-run: the line to pull checked, nothing written, committed or pushed', async (t) => {
  const dir = checkout([C, D], [TASK, `  ${B}`])
  let r = await dry(pull, 'pull', dir, ['task', 'd'])
  t.alike([r.said, r.events, r.unchanged], [WRITTEN('backlog/README.md and wip/README.md'), [['verbose', 'read'], ['info', 'dryRun']], true])
  r = await dry(pull, 'pull', dir, ['task', 'b'])
  t.alike([r.said, r.unchanged], [NOTHING, true], 'beneath it already, nothing to write')
  await t.exception(pull(standInExec(), formOf('pull', dir, ['task', 'gone'], by('m', { 'dry-run': true }))), /gone: not in the backlog/, 'the line to pull checked as the run does')
  await t.exception(pull(standInExec(), formOf('pull', dir, ['other', 'd'], by('m', { 'dry-run': true }))), /other: not a task in wip\//)
})

test('cpi/plan/close --dry-run: the block to remove found, nothing written, committed or pushed', async (t) => {
  const dir = checkout([C], [TASK, `  ${B}`, `  ${A}`])
  let r = await dry(close, 'close', dir, ['task'])
  t.alike([r.said, r.events, r.unchanged], [WRITTEN('wip/README.md'), [['verbose', 'read'], ['info', 'dryRun']], true])
  r = await dry(close, 'close', dir, ['other'])
  t.alike([r.said, r.unchanged], [NOTHING, true], 'not in wip/, nothing to write')
})

hook('removed after', () => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
