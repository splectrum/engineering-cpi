// Sources list, local (its gh lists an organisation's repositories, a cloud
// session's cannot): sources.json's code rewritten, the non-archived
// repositories of the organisations its repositories are in (a profile
// repository, .github, left out), sorted; committed and pushed on CPI's
// main when it changed. Run from CPI's main checkout.
//   bare <cpi>/scripts/sources-list.js
import { readFileSync, writeFileSync } from 'bare-fs'
import { run, read, refuse } from './lib/run.js'
import { logRun } from './lib/log.js'
import { cpi } from './lib/sources.js'

const { started } = logRun('cpi/plan/sources-list')
const file = `${cpi}/scripts/sources.json`
if (String(read('git', ['-C', cpi, 'symbolic-ref', '--short', 'HEAD']).stdout).trim() !== 'main') refuse('not on main')
started()
const before = JSON.parse(readFileSync(file, 'utf8')).code
const orgs = [...new Set(before.map(r => r.split('/')[0]))].sort()
const code = []
for (const org of orgs) {
  for (let page = 1; ; page++) {
    const repos = JSON.parse(run('gh', ['api', `orgs/${org}/repos?per_page=100&page=${page}`]))
    for (const r of repos) if (!r.archived && !r.name.startsWith('.')) code.push(`${org}/${r.name}`)
    if (repos.length < 100) break
  }
}
code.sort()
const added = code.filter(r => !before.includes(r))
const removed = before.filter(r => !code.includes(r))
let commit = null
if (added.length || removed.length) {
  writeFileSync(file, JSON.stringify({ code }, null, 2) + '\n')
  run('git', ['-C', cpi, 'commit', '-q', '-m', `scripts/sources.json: ${code.length} repositories (sources-list.js)`, '--', 'scripts/sources.json'])
  run('git', ['-C', cpi, 'push', '-q', 'origin', 'main'])
  commit = run('git', ['-C', cpi, 'rev-parse', 'HEAD'])
}
console.log(JSON.stringify({ repositories: code.length, added, removed, commit }))
