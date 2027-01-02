// Open: a task's layer, task/<label>, made from main's model-task/ with an
// empty step log, steps.jsonl (docs/execution/steps.md, "The log"), and pushed.
// --release, a release's layer, task/release-<label>, from main's
// model-release/ (docs/execution/layers.md, "`task/release-<label>`"), its
// step list the template's, the lines naming <package> and the commit line
// after them written for each package given, in their order; one given
// twice, or not haiccing's (integrate.js's and publish.js's alone), refused. Told by the flag, never by the label.
// The label's form the module's LABEL (base-engineering-cpi, from its clone
// in sources/code/: lib/sources.js, engineering), as commit.js reads it.
//   bare <cpi>/scripts/open.js <label>
//   bare <cpi>/scripts/open.js --release <label> haiccing/<package>...
import process from 'bare-process'
import { writeFileSync } from 'bare-fs'
import { git, run, fail, refuse, temp } from './lib/run.js'
import { logRun } from './lib/log.js'
import { engineering } from './lib/sources.js'

const { LABEL } = await import(`${engineering}/index.js`)

const { args, started } = logRun('cpi/plan/open')
const release = args.includes('--release')
const [label, ...names] = args.filter(a => a !== '--release')
const given = release
  ? names.length > 0 && names.every(n => /^haiccing\/[a-z0-9-]+$/.test(n)) && new Set(names).size === names.length
  : !names.length
if (!label || !LABEL.test(label) || !given) refuse('bare <cpi>/scripts/open.js <label>\n  bare <cpi>/scripts/open.js --release <label> haiccing/<package>..., each package once')
started()
const branch = release ? `task/release-${label}` : `task/${label}`
const model = release ? 'model-release' : 'model-task'

// A release's list from the template's: its lines naming <package>, to the
// commit line after them, once for each package.
function listFor (template) {
  const lines = template.split('\n')
  const first = lines.findIndex(l => l.startsWith('- ') && l.includes('<package>'))
  const end = lines.findIndex((l, k) => k > first && !l.includes('<package>')) + 1
  const own = names.flatMap(n => {
    const [org, pkg] = n.split('/')
    return lines.slice(first, end).map(l => l.replaceAll('<org>', org).replaceAll('<package>', pkg))
  })
  return [...lines.slice(0, first), ...own, ...lines.slice(end)].join('\n')
}

git('fetch', '-q', 'origin', 'main')
if (git('ls-remote', '--heads', 'origin', branch)) fail(`${branch}: exists`)
// The tree: the template's, an empty steps.jsonl added, a release's
// steps.md written, through an index of its own (the checkout's left as it
// is).
const tmp = temp()
const env = { ...process.env, GIT_INDEX_FILE: `${tmp}/index` }
const put = (path, blob) => run('git', ['update-index', '--add', '--cacheinfo', `100644,${blob},${path}`], { env })
run('git', ['read-tree', `origin/main:${model}`], { env })
put('steps.jsonl', git('hash-object', '-w', '/dev/null'))
if (release) {
  writeFileSync(`${tmp}/steps.md`, listFor(git('show', `origin/main:${model}/steps.md`)) + '\n')
  put('steps.md', git('hash-object', '-w', `${tmp}/steps.md`))
}
const tree = run('git', ['write-tree'], { env })
const commit = git('commit-tree', tree, '-m', `${branch}: opened from main's ${model}`)
git('push', '-q', 'origin', `${commit}:refs/heads/${branch}`)
console.log(JSON.stringify({ branch, commit }))
