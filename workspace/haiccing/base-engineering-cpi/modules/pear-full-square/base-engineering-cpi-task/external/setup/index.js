// setup: cpi/task/setup <org>/<name> [--also [--new]], a repository into
// the layer's workspace (README.md beside it), from the layer's root. A
// package of the task cloned into workspace/<org>/<package>, as is but its
// .git; its commit recorded in workspace/bases.json (lib/workspace.js), its
// base; the ignore line of the packages' modules/node_modules/ in the
// layer's .gitignore, once. --also: an additional repository (info only,
// but CPI's and the own third-party repositories' code: lib/info.js)
// copied as is but its .git and modules/node_modules/ (CPI also its
// sources/, never copied; CPI's repository its origin's, lib/cpi.js) into
// workspace/also/<org>/<name>, its commit recorded. Either, there with its
// base, run again: nothing done, said. --new, with --also: a new
// repository (created by a person, no commit yet, or to be, in place of
// the one there now), its copy the repository as it is, with its commits
// or empty, its base git's empty tree either way (lib/repos.js's
// EMPTY_TREE); a repository with no commit, without --new, thrown. Not a
// package of the task, nor a module one carries, as --also. Its clone in a
// folder of its own, removed after. Nothing committed (the next commit
// line, cpi/task/commit). --dry-run: the checks and the repository's, read
// on GitHub (headOf), nothing cloned or written.
import process from 'bare-process'
import { existsSync, mkdtempSync, rmSync, readFileSync, writeFileSync } from 'bare-fs'
import { inLayer, run, cpiOf, originOf, bases, setBase, ALSO, packages, EMPTY_TREE, mainOf } from 'base-engineering-cpi'

const USAGE = 'cpi/task/setup <org>/<name> [--also [--new]]'
const NAME = /^[a-z0-9-]+\/[a-z0-9-]+$/
const IGNORE = 'workspace/*/*/modules/node_modules/'

// The form's arguments: one name, the flags --also and --new alone; ->
// what is wrong, or null.
function usageOf (args, flags) {
  if (args.length !== 1) return args.length ? `${args.length} arguments, one name` : 'no name given'
  if (!NAME.test(args[0])) return `${args[0]}, not <org>/<name>`
  const unknown = Object.keys(flags).filter(k => !['also', 'new', 'dry-run'].includes(k) || flags[k] !== true)
  if (unknown.length) return `${unknown.map(k => `--${k}`).join(', ')}: not a flag of cpi/task/setup`
  if (flags.new && !flags.also) return '--new without --also'
  return null
}

// The ignore line, once, in the layer's .gitignore.
function ignored () {
  const text = existsSync('.gitignore') ? readFileSync('.gitignore', 'utf8') : ''
  if (text.split('\n').includes(IGNORE)) return
  writeFileSync('.gitignore', `${text}${text && !text.endsWith('\n') ? '\n' : ''}${IGNORE}\n`)
}

// The repository into its folder from its clone p, its base recorded; ->
// its commit.
function placed ({ name, dir, p, also, fresh, cpi }) {
  const commit = fresh ? EMPTY_TREE : mainOf(p)
  if (commit === EMPTY_TREE && !fresh) throw new Error(`${name}: no commit, a new repository (cpi/task/setup ${name} --also --new); nothing set up`)
  run('rm', ['-rf', `${p}/.git`])
  if (also) run('rm', ['-rf', `${p}/modules/node_modules`])
  if (also && name === originOf(cpi)) run('rm', ['-rf', `${p}/sources`])
  run('mkdir', ['-p', dir.slice(0, dir.lastIndexOf('/'))])
  run('cp', ['-a', p, dir])
  if (!also) ignored()
  setBase(name, commit)
  return commit
}

// A dry run's check of the repository, read on GitHub, not cloned: its
// main's commit, the base the run would record; git's empty tree with
// --new; a repository not there, or with no commit without --new, thrown,
// as the run's clone and placed.
function headOf (name, fresh) {
  const head = run('git', ['ls-remote', `https://github.com/${name}`, 'HEAD']).split(/\s/)[0]
  if (fresh) return EMPTY_TREE
  if (!head) throw new Error(`${name}: no commit, a new repository (cpi/task/setup ${name} --also --new); nothing set up`)
  return head
}

export async function setup (exec, { args = [], flags = {} } = {}) {
  const wrong = usageOf(args, flags)
  if (wrong) throw new Error(`${USAGE}: ${wrong}`)
  const name = args[0]
  const also = flags.also === true
  const fresh = flags.new === true
  inLayer('.')
  const cpi = cpiOf('.')
  const dir = also ? `${ALSO}/${name}` : `workspace/${name}`
  if (also) {
    const pkgs = packages(cpi)
    if (pkgs.includes(name) || pkgs.some(p => existsSync(`workspace/${p}/modules/${name}`))) throw new Error(`${USAGE}: ${name}, a package of the task or a module one carries, updated within the package, not --also`)
  }
  const base = bases()[name]
  if (existsSync(dir) && !base) throw new Error(`${dir}: there, but no base in workspace/bases.json`)
  if (base) {
    const said = `${name}: there already, its base ${base.slice(0, 7)}; nothing done.`
    exec.log('info', 'there', said)
    return { message: said, attachments: [{ name: 'setup', type: 'setup', value: { name, also, commit: base } }] }
  }
  if (flags['dry-run'] === true) {
    const commit = await exec.step('check', c => `${name} checked, its base ${c.slice(0, 7)}.`, () => headOf(name, fresh))
    const said = `Dry run: ${name} would be copied into ${dir}, its base ${commit === EMPTY_TREE ? 'git\'s empty tree (a new repository)' : commit.slice(0, 7)} recorded; nothing copied or recorded.`
    exec.log('info', 'dryRun', said)
    return { message: said, attachments: [{ name: 'setup', type: 'setup', value: { name, also, commit } }] }
  }
  const tmp = mkdtempSync(`${process.env.TMPDIR || '/tmp'}/cpi-setup-`)
  let commit
  try {
    const p = `${tmp}/p`
    await exec.step('clone', `${name} cloned.`, () => run('git', ['clone', '-q', '--depth', '1', `https://github.com/${name}`, p]))
    commit = await exec.step('copy', c => `${dir}: copied in, its base ${c.slice(0, 7)} recorded.`, () => placed({ name, dir, p, also, fresh, cpi }))
  } finally { rmSync(tmp, { recursive: true, force: true }) }
  const said = `Set up: ${name} into ${dir}, its base ${commit === EMPTY_TREE ? 'git\'s empty tree (a new repository)' : commit.slice(0, 7)}; nothing committed.`
  exec.log('info', 'setUp', said)
  return { message: said, attachments: [{ name: 'setup', type: 'setup', value: { name, also, commit } }] }
}
