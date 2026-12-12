// Sources list, local (its gh lists an organisation's repositories, a cloud
// session's cannot): sources.json's code rewritten, the non-archived
// repositories of haiccing, pear-full-square, splectral and bare-for-pear
// (a profile repository, .github, left out), sorted; committed and pushed
// on CPI's main when it changed. Run from CPI's main checkout.
//   bare <cpi>/scripts/sources-list.js
import process from 'bare-process'
import { readFileSync, writeFileSync } from 'bare-fs'
import { run } from './lib/run.js'
import { cpi } from './lib/sources.js'

const ORGS = ['haiccing', 'pear-full-square', 'splectral', 'bare-for-pear']
const file = `${cpi}/scripts/sources.json`
if (run('git', ['-C', cpi, 'symbolic-ref', '--short', 'HEAD']) !== 'main') { console.error('not on main'); process.exit(2) }
const code = []
for (const org of ORGS) {
  for (let page = 1; ; page++) {
    const repos = JSON.parse(run('gh', ['api', `orgs/${org}/repos?per_page=100&page=${page}`]))
    for (const r of repos) if (!r.archived && !r.name.startsWith('.')) code.push(`${org}/${r.name}`)
    if (repos.length < 100) break
  }
}
code.sort()
const before = JSON.parse(readFileSync(file, 'utf8')).code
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
