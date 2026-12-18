// open: cpi/task/open <label>, a task's layer opened (README.md beside it):
// the branch task/<label> made from origin's main's model-task/, an empty
// step log, steps.jsonl, added, and pushed; CPI's checkout found from the
// folder given (lib/cpi.js), its own checkout left as it is (the tree
// written through an index of its own, in a folder of its own, removed
// after). A layer there already, said, thrown: nothing pushed. --dry-run:
// the layer looked for on origin, nothing fetched, written or pushed.
import process from 'bare-process'
import { mkdtempSync, rmSync } from 'bare-fs'
import { LABEL, cpiOf, run } from 'base-engineering-cpi'

const USAGE = 'cpi/task/open <label> [--at=<CPI checkout>]'

// The layer's first commit: origin's main's model-task/, steps.jsonl empty
// beside it, its tree written through the index given; -> its commit.
function opened (cpi, branch, index) {
  const env = { ...process.env, GIT_INDEX_FILE: index }
  const git = (...args) => run('git', ['-C', cpi, ...args], { env })
  git('read-tree', 'origin/main:model-task')
  const empty = git('hash-object', '-w', '/dev/null')
  git('update-index', '--add', '--cacheinfo', `100644,${empty},steps.jsonl`)
  return git('commit-tree', git('write-tree'), '-m', `${branch}: opened from main's model-task`)
}

export async function open (exec, { args = [], flags = {} } = {}) {
  const label = args[0]
  if (!label || !LABEL.test(label)) throw new Error(`${USAGE}: ${label ? `${label}, not a label ([a-z0-9][a-z0-9-]*)` : 'no label given'}`)
  const cpi = cpiOf(typeof flags.at === 'string' ? flags.at : '.')
  const branch = `task/${label}`
  if (flags['dry-run'] === true) {
    if (run('git', ['-C', cpi, 'ls-remote', '--heads', 'origin', branch])) throw new Error(`${branch}: exists`)
    const said = `Dry run: ${branch} would be opened from main's model-task/, its step log empty, and pushed; nothing written.`
    exec.log('info', 'dryRun', said)
    return { message: said, attachments: [{ name: 'layer', type: 'layer', value: { branch, commit: null } }] }
  }
  await exec.step('fetch', 'Origin\'s main fetched.', () => run('git', ['-C', cpi, 'fetch', '-q', 'origin', 'main']))
  if (run('git', ['-C', cpi, 'ls-remote', '--heads', 'origin', branch])) throw new Error(`${branch}: exists`)
  const dir = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/cpi-open-`)
  let commit
  try {
    commit = await exec.step('tree', c => `${branch}'s first commit, ${c.slice(0, 7)}: main's model-task/, steps.jsonl empty.`, () => opened(cpi, branch, `${dir}/index`))
  } finally { rmSync(dir, { recursive: true, force: true }) }
  await exec.step('push', `${branch} pushed to origin.`, () => run('git', ['-C', cpi, 'push', '-q', 'origin', `${commit}:refs/heads/${branch}`]))
  const said = `Opened: ${branch}, ${commit.slice(0, 7)}, from main's model-task/, its step log empty; pushed.`
  exec.log('info', 'opened', said)
  return { message: said, attachments: [{ name: 'layer', type: 'layer', value: { branch, commit } }] }
}
