// cpi/plan/sources-list on a stand-in CPI (a git checkout, its origin a bare
// repository, its orgs.json stand-in organisations, its sources list), never
// CPI's own; gh a stand-in first on PATH, its answers files of the test's,
// its calls recorded: the real gh, GitHub's, left out (local's runs). The
// list from gh's pages, written, committed alone with the message given and
// pushed; unchanged again, nothing written; its dry run; a commit failed, a
// push refused; gh failing and a usage thrown. Removed after.
import test, { hook } from 'brittle'
import process from 'bare-process'
import { readFileSync, rmSync, existsSync } from 'bare-fs'
import { join } from 'bare-path'
import { run } from 'base-engineering-cpi'
import { put, scratch, git, standInExec, cpiCheckout } from 'base-engineering-cpi/test/stand-in.js'
import { sourcesList } from '../../index.js'

const dirs = []
const PATH = process.env.PATH
const LIST = 'scripts/sources.json'

// The stand-in CPI, its sources list given; gh, a stand-in answering
// orgs/<org>/repos?...&page=<n> from <gh>/<org>-<n>.json ([] when none), an
// organisation named fail failing.
function scene (code) {
  const root = scratch('cpi-sources-list-')
  dirs.push(root)
  const cpi = cpiCheckout(join(root, 'cpi'), join(root, 'origins'), { files: { [LIST]: JSON.stringify({ code }, null, 2) + '\n' } })
  for (const [k, v] of [['user.name', 'test'], ['user.email', 'test@example.invalid'], ['commit.gpgsign', 'false']]) git(cpi, 'config', k, v)
  const gh = join(root, 'gh')
  put(gh, 'bin/gh', `#!/bin/sh\necho "$*" >> "${gh}/calls"\nq="$2"; org=\${q#orgs/}; org=\${org%%/*}; page=\${q##*page=}\n[ "$org" = fail ] && { echo "gh: HTTP 404" >&2; exit 1; }\nif [ -f "${gh}/$org-$page.json" ]; then cat "${gh}/$org-$page.json"; else echo '[]'; fi\n`)
  run('chmod', ['+x', join(gh, 'bin/gh')])
  process.env.PATH = `${join(gh, 'bin')}:${PATH}`
  const answer = (org, page, repos) => put(gh, `${org}-${page}.json`, JSON.stringify(repos))
  const calls = () => existsSync(join(gh, 'calls')) ? readFileSync(join(gh, 'calls'), 'utf8').trim().split('\n') : []
  return { root, cpi, answer, calls }
}
// the form as the dispatcher gives it: a dry run --dry-run among the flags
const form = (cpi, flags = {}, args = [], dryRun = false) => ({ protocol: 'cpi/plan', action: 'sources-list', uri: ['.'], args, flags: { at: cpi, ...flags, ...(dryRun ? { 'dry-run': true } : {}) } })
const listOf = cpi => JSON.parse(readFileSync(join(cpi, LIST), 'utf8')).code
const last = dir => ({ message: git(dir, 'log', '-1', '--format=%s'), files: git(dir, 'show', '--name-only', '--format=', 'HEAD').split('\n'), pushed: git(dir, 'ls-remote', 'origin', 'main').split('\t')[0] === git(dir, 'rev-parse', 'HEAD'), clean: git(dir, 'status', '--porcelain') === '' })
const short = dir => git(dir, 'rev-parse', '--short', 'HEAD')
const repo = (name, archived = false) => ({ name, archived })
// the stand-in organisations' answers: pkg-org's two pages (100, then 1),
// an archived repository and a profile one left out; mod-org one; tp-org none
function answers (s) {
  s.answer('pkg-org', 1, [...Array.from({ length: 98 }, (_, i) => repo(`r${String(i).padStart(3, '0')}`)), repo('old', true), repo('.github')])
  s.answer('pkg-org', 2, [repo('zz')])
  s.answer('mod-org', 1, [repo('m')])
}
const EXPECTED = ['mod-org/m', ...Array.from({ length: 98 }, (_, i) => `pkg-org/r${String(i).padStart(3, '0')}`), 'pkg-org/zz']

test('cpi/plan/sources-list: orgs.json\'s organisations, each its repositories from gh, paged, an archived and a profile one left out; changed, written, committed alone with the message given, pushed; again, unchanged, nothing written, nothing to push', async (t) => {
  const s = scene(['mod-org/m', 'pkg-org/gone'])
  answers(s)
  put(s.cpi, 'orgs.json', JSON.stringify({ 'pkg-org': { role: 'packages' }, 'mod-org': { role: 'modules' }, 'tp-org': { role: 'third-party' } }) + '\n')
  git(s.cpi, 'commit', '-q', '-am', 'orgs')
  git(s.cpi, 'push', '-q', 'origin', 'main')
  put(s.cpi, 'notes.txt', 'another change\n')
  const exec = standInExec()
  const a = await sourcesList(exec, form(s.cpi, { message: 'sources list: from gh' }))
  t.is(a.message, `Listed: ${LIST}, 100 repositories, 99 added (${EXPECTED.slice(1).join(', ')}), 1 removed (pkg-org/gone); committed ${short(s.cpi)}, pushed.`)
  t.alike(a.attachments[0].value, { repositories: 100, added: EXPECTED.slice(1), removed: ['pkg-org/gone'], commit: short(s.cpi), dryRun: false })
  t.alike(listOf(s.cpi), EXPECTED, 'written, sorted')
  t.alike(last(s.cpi), { message: 'sources list: from gh', files: [LIST], pushed: true, clean: false })
  t.is(git(s.cpi, 'status', '--porcelain'), '?? notes.txt', 'only the list committed')
  t.alike(s.calls(), ['api orgs/mod-org/repos?per_page=100&page=1', 'api orgs/pkg-org/repos?per_page=100&page=1', 'api orgs/pkg-org/repos?per_page=100&page=2', 'api orgs/tp-org/repos?per_page=100&page=1'], 'every organisation of orgs.json, sorted, paged')
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'repositories'], ['verbose', 'repositories'], ['verbose', 'repositories'], ['verbose', 'write'], ['verbose', 'commit'], ['verbose', 'push'], ['info', 'listed']])
  const head = git(s.cpi, 'rev-parse', 'HEAD')
  const b = await sourcesList(standInExec(), form(s.cpi, { message: 'sources list: from gh' }))
  t.is(b.message, `${LIST} unchanged, 100 repositories: nothing written; nothing to push.`)
  t.is(git(s.cpi, 'rev-parse', 'HEAD'), head, 'no commit')
})

test('cpi/plan/sources-list: a dry run, gh read, what it would write, commit and push said, nothing written', async (t) => {
  const s = scene(['mod-org/m'])
  answers(s)
  const head = git(s.cpi, 'rev-parse', 'HEAD')
  const a = await sourcesList(standInExec(), form(s.cpi, { message: 'm' }, [], true))
  t.ok(a.message.startsWith(`Dry run: ${LIST} would be written, 100 repositories, 99 added (`), a.message)
  t.ok(a.message.endsWith('committed with the message given and pushed to origin\'s main; nothing written.'))
  t.alike([a.attachments[0].value.commit, a.attachments[0].value.dryRun], [null, true])
  t.alike(listOf(s.cpi), ['mod-org/m'], 'nothing written')
  t.alike([git(s.cpi, 'rev-parse', 'HEAD'), git(s.cpi, 'status', '--porcelain')], [head, ''])
  await sourcesList(standInExec(), form(s.cpi, { message: 'm' }))
  const b = await sourcesList(standInExec(), form(s.cpi, { message: 'm' }, [], true))
  t.is(b.message, `Dry run: ${LIST} unchanged, 100 repositories; nothing to commit or push; nothing written.`)
})

test('cpi/plan/sources-list: a commit failed after the list was written; again, what it left committed with the message given, then pushed; a push refused, stopped, nothing forced, again the push alone', async (t) => {
  const s = scene(['mod-org/m'])
  answers(s)
  put(s.cpi, '.git/hooks/pre-commit', '#!/bin/sh\nexit 1\n')
  git(s.cpi, 'config', 'core.hooksPath', '.git/hooks')
  run('chmod', ['+x', join(s.cpi, '.git/hooks/pre-commit')])
  const head = git(s.cpi, 'rev-parse', 'HEAD')
  await t.exception(sourcesList(standInExec(), form(s.cpi, { message: 'sources list' })), /git .*commit/, 'the commit failed')
  t.is(git(s.cpi, 'rev-parse', 'HEAD'), head)
  t.alike(listOf(s.cpi), EXPECTED, 'the list written')
  rmSync(join(s.cpi, '.git/hooks/pre-commit'))
  const d = await sourcesList(standInExec(), form(s.cpi, { message: 'sources list' }, [], true))
  t.is(d.message, `Dry run: ${LIST} unchanged, 100 repositories; the page a failed commit left would be committed with the message given; nothing written.`, 'its dry run')
  t.is(git(s.cpi, 'rev-parse', 'HEAD'), head)
  const a = await sourcesList(standInExec(), form(s.cpi, { message: 'sources list' }))
  t.is(a.message, `${LIST} unchanged, 100 repositories: nothing written; the page a failed commit left committed, ${short(s.cpi)}; 1 commit not pushed, pushed.`)
  t.alike(last(s.cpi), { message: 'sources list', files: [LIST], pushed: true, clean: true })
  // another writer: the push refused
  const other = join(s.root, 'other')
  git(s.root, 'clone', '-q', join(s.root, 'origins', 'test-org/cpi-z.git'), other)
  put(other, 'orgs.json', JSON.stringify({ 'pkg-org': { role: 'packages' }, 'mod-org': { role: 'modules' } }) + '\n')
  git(other, 'commit', '-q', '-am', 'another writer')
  git(other, 'push', '-q', 'origin', 'HEAD:main')
  const theirs = git(other, 'rev-parse', 'HEAD')
  s.answer('mod-org', 1, [repo('m'), repo('n')])
  await t.exception(sourcesList(standInExec(), form(s.cpi, { message: 'sources list: n' })), /the push to origin's main refused, stopped, nothing forced: 1 commit not pushed/)
  t.is(git(other, 'ls-remote', 'origin', 'main').split('\t')[0], theirs, 'origin\'s main not forced')
  t.is(git(s.cpi, 'log', '-1', '--format=%s'), 'sources list: n', 'its commit kept')
  git(s.cpi, 'pull', '-q', '--rebase', 'origin', 'main')
  const n = await sourcesList(standInExec(), form(s.cpi, { message: 'sources list: n' }, [], true))
  t.ok(n.message.endsWith('1 commit not pushed would be pushed; nothing written.'), n.message)
  const b = await sourcesList(standInExec(), form(s.cpi, { message: 'sources list: n' }))
  t.ok(b.message.endsWith('nothing written; 1 commit not pushed, pushed.'), 'the push alone')
  t.is(git(s.cpi, 'ls-remote', 'origin', 'main').split('\t')[0], git(s.cpi, 'rev-parse', 'HEAD'))
})

test('cpi/plan/sources-list: gh failing, thrown, nothing written; a usage refused, an argument or no message', async (t) => {
  const s = scene(['mod-org/m'])
  put(s.cpi, 'orgs.json', JSON.stringify({ fail: { role: 'packages' } }) + '\n')
  await t.exception(sourcesList(standInExec(), form(s.cpi, { message: 'm' })), /gh api orgs\/fail\/repos\?per_page=100&page=1: gh: HTTP 404/)
  await t.exception(sourcesList(standInExec(), form(s.cpi, { message: 'm' }, ['x'])), /cpi\/plan\/sources-list --message=<text> \[--at=<CPI checkout>\] \[--dry-run\]: no arguments, 1 given/)
  await t.exception(sourcesList(standInExec(), form(s.cpi)), /cpi\/plan\/sources-list .*: no message given, the commit's/)
  await t.exception(sourcesList(standInExec(), form(s.cpi, { message: true }, [], true)), /no message given/, 'a dry run too')
  t.alike(listOf(s.cpi), ['mod-org/m'], 'nothing written')
})

hook('removed after', () => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true })
  process.env.PATH = PATH
})
