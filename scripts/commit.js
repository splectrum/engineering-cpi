// A commit point (model-task/steps.md, "Commit points"): the layer's only
// commits but open.js's, at the end of steps 3, 4, 5, 6, 8, 10 and 11. The
// step one of them; it must be the one after the last ticked, or that one
// again (a rerun: its annotation replaced). The steps up to it ticked (one
// without its own annotation pointing to this one), the step annotated in
// steps.md; each additional repository checked info only against the
// workspace as set up (lib/info.js; from step 6's commit on); then one
// commit, `Step <n>: <annotation>`, pushed. A check failing: no commit, the
// why said. Pushed whenever the layer is ahead of its remote (a rerun after
// a failed push pushes); a refused push merged, never forced. Step 6's
// commit is the workspace as set up, the base push.js diffs from: its rerun
// only adds what was newly set up (a repository not in the last one),
// nothing else of workspace/ changed; an additional repository is set up
// while step 6 is the last commit point, not later. Run from the layer's
// root.
//   bare <cpi>/scripts/commit.js <step> "<annotation>"
import process from 'bare-process'
import { readFileSync, writeFileSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { run, git, inLayer } from './lib/run.js'
import { POINTS, additional, stepCommit } from './lib/layer.js'
import { additionalCode } from './lib/info.js'

const n = Number(process.argv[2])
const note = (process.argv[3] || '').trim()
if (!POINTS.includes(n) || !note) { console.error(`bare <cpi>/scripts/commit.js <step: ${POINTS.join(', ')}> "<annotation>"`); process.exit(2) }
inLayer()
const fail = why => { console.error(why); process.exit(1) }

const LINE = /^- \[( |x|-)\] (\d+)\. (.*?) —(.*)$/
const lines = readFileSync('steps.md', 'utf8').split('\n')
const steps = lines.map((l, i) => { const m = LINE.exec(l); return m && { i, mark: m[1], n: Number(m[2]), title: m[3], note: m[4].trim() } }).filter(Boolean)
const last = Math.max(-1, ...steps.filter(s => s.mark === 'x' && POINTS.includes(s.n)).map(s => s.n))
const next = POINTS.find(p => p > last)
if (n !== next && n !== last) fail(`step ${n}: not the next commit point (${next ?? 'none'}) nor the last one again (${last})`)

const six = stepCommit(6)
if (n === 6 && six) {
  const inSix = p => spawnSync('git', ['cat-file', '-e', `${six}:${p}`]).status === 0
  const repoOf = p => p.startsWith('workspace/also/') ? p.split('/').slice(0, 4).join('/') : p.split('/').slice(0, 3).join('/')
  const changed = [...git('diff', '--name-only', six, '--', 'workspace').split('\n'), ...git('ls-files', '--others', '--exclude-standard', '--', 'workspace').split('\n')].filter(Boolean)
  const edited = changed.filter(p => p !== 'workspace/bases.json' && inSix(repoOf(p)))
  if (edited.length) fail(`step 6 again: the workspace as set up has changed since (${edited.slice(0, 5).join(', ')}${edited.length > 5 ? ', …' : ''}); only a repository newly set up is added`)
}
const code = additionalCode(six, additional())
if (code.length) fail(`code in an additional repository (info only): ${JSON.stringify(code)}`)

for (const s of steps) {
  if (s.n > n) continue
  const mark = s.mark === ' ' ? 'x' : s.mark
  const text = s.n === n ? note : s.note || (s.mark === ' ' ? `in step ${n}'s commit.` : '')
  lines[s.i] = `- [${mark}] ${s.n}. ${s.title} —${text ? ' ' + text : ''}`
}
writeFileSync('steps.md', lines.join('\n'))
git('add', '-A')
const committed = Boolean(git('status', '--porcelain'))
if (committed) git('commit', '-q', '-m', `Step ${n}: ${note}`)
// Pushed whenever the layer is ahead of its remote (a rerun after a failed
// push included); a refused push merged, never forced.
const branch = git('symbolic-ref', '--short', 'HEAD')
const push = () => spawnSync('git', ['push', '-q', 'origin', `HEAD:${branch}`], { stdio: ['ignore', 'ignore', 'pipe'] }).status === 0
if (!push()) {
  run('git', ['fetch', '-q', 'origin', branch])
  run('git', ['merge', '-q', '--no-edit', 'FETCH_HEAD'])
  if (!push()) fail(`the push of ${branch} refused, after a merge too`)
}
console.log(JSON.stringify({ step: n, committed, head: git('rev-parse', 'HEAD') }))
