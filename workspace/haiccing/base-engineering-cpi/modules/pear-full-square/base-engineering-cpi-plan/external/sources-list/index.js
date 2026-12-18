// sources-list: cpi/plan/sources-list --message=<text>, local's (its gh lists
// an organisation's repositories, a cloud session's cannot) (README.md
// beside it): the sources list's code rewritten, the non-archived
// repositories of the organisations (orgs.json, every role), a profile
// repository (.github) left out, sorted; when it changed, written,
// committed with the message given, alone, and pushed to origin's main;
// again, what a failed commit left committed, then the push alone where not
// pushed. --dry-run: gh read, what it would write, commit and push said,
// nothing written.
import { writeFileSync } from 'bare-fs'
import { join } from 'bare-path'
import { SOURCES_JSON, ROLES, cpiOf, orgsWith, readJson, run, unpushed, commitFiles, commitLeft, pushTo, pushAgain } from 'base-engineering-cpi'

const USAGE = 'cpi/plan/sources-list --message=<text> [--at=<CPI checkout>] [--dry-run]'
const PAGE = 100

// An organisation's repositories, non-archived, a profile repository left
// out: [<org>/<name>...].
function reposOf (org) {
  const out = []
  for (let page = 1; ; page++) {
    const repos = JSON.parse(run('gh', ['api', `orgs/${org}/repos?per_page=${PAGE}&page=${page}`]))
    for (const r of repos) if (!r.archived && !r.name.startsWith('.')) out.push(`${org}/${r.name}`)
    if (repos.length < PAGE) return out
  }
}

const commits = n => `${n} ${n === 1 ? 'commit' : 'commits'}`

export async function sourcesList (exec, { args = [], flags = {} } = {}) {
  const dryRun = flags['dry-run'] === true
  if (args.length) throw new Error(`${USAGE}: no arguments, ${args.length} given`)
  if (typeof flags.message !== 'string' || !flags.message.trim()) throw new Error(`${USAGE}: no message given, the commit's`)
  const cpi = cpiOf(typeof flags.at === 'string' ? flags.at : '.')
  const file = join(cpi, SOURCES_JSON)
  const before = readJson(file).code
  const orgs = [...new Set(ROLES.flatMap(role => orgsWith(cpi, role)))].sort()
  const code = []
  for (const org of orgs) code.push(...await exec.step('repositories', r => `${org}: ${r.length} repositories.`, () => reposOf(org)))
  code.sort()
  const added = code.filter(r => !before.includes(r))
  const removed = before.filter(r => !code.includes(r))
  const changed = added.length > 0 || removed.length > 0
  const value = { repositories: code.length, added, removed, commit: null, dryRun }
  const change = `${code.length} repositories, ${added.length} added${added.length ? ` (${added.join(', ')})` : ''}, ${removed.length} removed${removed.length ? ` (${removed.join(', ')})` : ''}`

  if (dryRun) {
    const left = !changed && run('git', ['-C', cpi, 'status', '--porcelain', '--', SOURCES_JSON]) !== ''
    const n = unpushed(cpi, 'main')
    const again = [...(left ? ['the page a failed commit left would be committed with the message given'] : []), ...(n ? [`${commits(n)} not pushed would be pushed`] : [])]
    const said = changed
      ? `Dry run: ${SOURCES_JSON} would be written, ${change}; committed with the message given and pushed to origin's main; nothing written.`
      : `Dry run: ${SOURCES_JSON} unchanged, ${code.length} repositories; ${again.length ? again.join(', then ') : 'nothing to commit or push'}; nothing written.`
    exec.log('info', 'dryRun', said)
    return { message: said, attachments: [{ name: 'sources-list', type: 'sources-list', value }] }
  }

  if (!changed) {
    const left = await exec.step('commit', c => c ? `The page a failed commit left committed, ${c}.` : 'Nothing left to commit.', () => commitLeft(cpi, [SOURCES_JSON], flags.message))
    const n = await exec.step('push', k => k ? `${commits(k)} not pushed, pushed.` : 'Nothing to push.', () => pushAgain(cpi, 'main'))
    value.commit = left
    const said = `${SOURCES_JSON} unchanged, ${code.length} repositories: nothing written; ${left ? `the page a failed commit left committed, ${left}; ` : ''}${n ? `${commits(n)} not pushed, pushed.` : 'nothing to push.'}`
    exec.log('info', 'unchanged', said)
    return { message: said, attachments: [{ name: 'sources-list', type: 'sources-list', value }] }
  }
  await exec.step('write', `${SOURCES_JSON} written.`, () => writeFileSync(file, JSON.stringify({ code }, null, 2) + '\n'))
  value.commit = await exec.step('commit', c => `${SOURCES_JSON} committed, ${c}.`, () => commitFiles(cpi, [SOURCES_JSON], flags.message))
  await exec.step('push', 'Pushed to origin\'s main.', () => pushTo(cpi, 'main'))
  const said = `Listed: ${SOURCES_JSON}, ${change}; committed ${value.commit}, pushed.`
  exec.log('info', 'listed', said)
  return { message: said, attachments: [{ name: 'sources-list', type: 'sources-list', value }] }
}
