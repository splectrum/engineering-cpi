// update-base: cpi/task/update-base <org>/<name>, a base brought up
// (README.md beside it; CPI's docs/execution/layers.md, "Bases"), from the
// layer's root: a repository's main moved on from its base, the layer's
// copy brought up to date, a package (workspace/<org>/<name>) or an
// additional repository (workspace/also/<org>/<name>); a module a package
// carries is cpi/task/update's. Its main fetched in the repository holding
// its base (lib/info.js's baseRepo: cloud sources/code/<org>/<name>, CPI
// its own checkout; local its own copy); main's diff from the base
// (modules/node_modules/ left out) written straight to its file, in a
// folder of its own, removed after, and applied to the copy, checked first:
// a conflict thrown, nothing written; then its base in workspace/bases.json
// its main. No base recorded: thrown, the work cannot be done without it.
// The info check not here: cpi/task/commit's, its one place. Nothing
// committed (the next commit line, cpi/task/commit). --dry-run: main
// fetched and its diff checked against the copy, nothing applied or
// recorded.
import process from 'bare-process'
import { existsSync, mkdtempSync, rmSync, openSync, closeSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { inLayer, run, cpiOf, bases, setBase, ALSO, baseRepo } from 'base-engineering-cpi'

const USAGE = 'cpi/task/update-base <org>/<name>'
const NAME = /^[a-z0-9-]+\/[a-z0-9-]+$/
const EXCLUDE = ['--', '.', ':(exclude)modules/node_modules']

// The form's arguments: one name, no flag; -> what is wrong, or null.
function usageOf (args, flags) {
  if (args.length !== 1) return args.length ? `${args.length} arguments, one name` : 'no name given'
  if (!NAME.test(args[0])) return `${args[0]}, not <org>/<name>`
  const unknown = Object.keys(flags).filter(k => k !== 'dry-run' || flags[k] !== true)
  if (unknown.length) return `${unknown.map(k => `--${k}`).join(', ')}: not a flag of cpi/task/update-base`
  return null
}

// main's diff from the base, in the repository at, applied to the copy sub,
// checked first, applied unless a dry run: -> the files it changes.
function applied ({ name, at, base, main, sub, dryRun }) {
  const tmp = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/cpi-update-base-`)
  try {
    const patch = `${tmp}/base.patch`
    // written straight to its file, never read through a pipe (lib/run.js)
    const fd = openSync(patch, 'w')
    let d
    try {
      d = spawnSync('git', ['-C', at, 'diff', '--binary', '--no-color', '--no-ext-diff', '--no-textconv', '--src-prefix=a/', '--dst-prefix=b/', base, main, ...EXCLUDE], { stdio: ['ignore', fd, 'pipe'] })
    } finally { closeSync(fd) }
    if (d.status !== 0) throw new Error(`${name}: main's diff from its base: ${String(d.stderr).trim()}`)
    const files = run('git', ['-C', at, 'diff', '--name-only', base, main, ...EXCLUDE]).split('\n').filter(Boolean)
    if (!files.length) return files
    const check = spawnSync('git', ['apply', '--check', '-p1', `--directory=${sub}`, patch], { stdio: ['ignore', 'pipe', 'pipe'] })
    if (check.status !== 0) throw new Error(`${name}: main's change since its base conflicts with the copy; nothing written:\n${String(check.stderr).trim()}`)
    if (!dryRun) run('git', ['apply', '-p1', `--directory=${sub}`, patch])
    return files
  } finally { rmSync(tmp, { recursive: true, force: true }) }
}

export async function updateBase (exec, { args = [], flags = {} } = {}) {
  const wrong = usageOf(args, flags)
  if (wrong) throw new Error(`${USAGE}: ${wrong}`)
  const name = args[0]
  inLayer('.')
  const cpi = cpiOf('.')
  const also = existsSync(`${ALSO}/${name}`)
  const sub = also ? `${ALSO}/${name}` : `workspace/${name}`
  if (!existsSync(sub)) throw new Error(`${name}: neither a package nor an additional repository in workspace/ (a module: cpi/task/update)`)
  const base = bases()[name]
  if (!base) throw new Error(`${name}: no base in workspace/bases.json`)
  const at = await exec.step('repository', a => `${name}'s base held at ${a}.`, () => baseRepo(name, base, cpi))
  const main = await exec.step('fetch', m => `${name}'s main fetched, ${m.slice(0, 7)}.`, () => {
    const shallow = run('git', ['-C', at, 'rev-parse', '--is-shallow-repository']) === 'true'
    run('git', ['-C', at, 'fetch', '-q', '--no-tags', ...(shallow ? ['--depth', '1'] : []), 'origin', 'main'])
    return run('git', ['-C', at, 'rev-parse', 'FETCH_HEAD'])
  })
  if (main === base) {
    const said = `${name}: its main at its base, ${base.slice(0, 7)}; nothing done.`
    exec.log('info', 'atBase', said)
    return { message: said, attachments: [{ name: 'base', type: 'base', value: { repo: name, base, moved: false } }] }
  }
  const dryRun = flags['dry-run'] === true
  const files = await exec.step('apply', f => `main's diff from its base ${dryRun ? 'checked against' : 'applied to'} ${sub}, ${f.length} ${f.length === 1 ? 'file' : 'files'}.`, () => applied({ name, at, base, main, sub, dryRun }))
  if (dryRun) {
    const said = `Dry run: ${sub} would be brought up from ${base.slice(0, 7)} to its main, ${main.slice(0, 7)}, ${files.length} ${files.length === 1 ? 'file' : 'files'}, its base recorded; nothing written.`
    exec.log('info', 'dryRun', said)
    return { message: said, attachments: [{ name: 'base', type: 'base', value: { repo: name, from: base, to: main, moved: true, files: files.length } }] }
  }
  setBase(name, main)
  const said = `Brought up: ${sub}, from ${base.slice(0, 7)} to its main, ${main.slice(0, 7)}, ${files.length} ${files.length === 1 ? 'file' : 'files'}; its base recorded; nothing committed.`
  exec.log('info', 'broughtUp', said)
  return { message: said, attachments: [{ name: 'base', type: 'base', value: { repo: name, from: base, to: main, moved: true, files: files.length } }] }
}
