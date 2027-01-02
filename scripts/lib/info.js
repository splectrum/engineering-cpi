// Info and code (base-docs-hdlc, "Validation", "Code and info"): of a
// repository's change in the layer, what is code. The change: the layer's
// copy against its repository at its base (workspace/bases.json), the
// commit it was copied from. Info: a page written by hand (*.md), a
// LICENSE, and package.json's description, status, pending, signoff. Code:
// everything else, code and its set-up, and what a build generates
// (modules/, test-reports/). The additional repositories whose code may
// change (base-docs-hdlc, "Validation", "The flow": no build, no release of
// their own), never reported: the own third-party repositories, every
// GitHub entry of CPI's one list (scripts/third-party.json,
// lib/third-party.js's LIST, its entries as githubOf parses them); and the
// builder package, any of its code (codeAllowed).
//   BUILDER: 'haiccing/base-package-builder'
//   ownThirdParty(list = LIST) -> the own third-party repositories,
//     <org>/<name>, sorted
//   carriesCode(repo, list = LIST) -> whether the repository's code may
//     change, every path of it: an own third-party one
//   codeAllowed(repo, path, list = LIST) -> whether a path's code may
//     change: the repository's code may (carriesCode), or the builder
//     package's, any path of it
//   codeOf(path, before, after) -> whether the change is code
//   baseRepo(repo, commit) -> a git repository holding the commit: cloud,
//     sources/code/<repo>; local, its own copy
//     (lib/repos.js, cloned when not there; CPI stopped on, placeOf); the
//     commit fetched there when it is missing (objects only: its checkout
//     as it is), git's empty tree, a new repository's base (lib/repos.js's EMPTY_TREE), never:
//     every repository holds it; throws when there is none
//   changesAgainst(repoAt, base, sub, at = null) -> [{ path, before,
//     after }]: the layer's folder sub, its working tree (untracked files
//     included, what the layer ignores left out) or at the layer's commit
//     at, against the repository repoAt at its base; modules/node_modules/
//     left out (not in an additional repository's copy); path relative to
//     the folder; before and after null where the file is not, package.json's
//     its text, another's '' (its path decides)
//   codeAgainst(repoAt, base, sub, at = null) -> the paths that are code
//   additionalCode(repos, bases, { at, repoOf, list }) -> [{ repo, code }],
//     the additional repositories' (workspace/also/<repo>) with code not
//     allowed (codeAllowed), each against its base; those whose code may
//     change (carriesCode) left out first, their base never read; repoOf
//     baseRepo unless given, list LIST; a repository with no base throws
//   codeFound({ repo, code }) -> the finding, said: code in an additional
//     repository, info only
// Paths and contents compared by their blob ids, a symlink's its link
// text, as git stores it, and by their modes, git's: a file whose exec bit
// alone changed is changed, code unless its path is info's.
import { existsSync, lstatSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { read } from './run.js'
import { sources, readJson } from './sources.js'
import { isLocal, placeOf, copyOf } from './repos.js'
import { githubOf, LIST } from './third-party.js'

export function ownThirdParty (list = LIST) {
  return [...new Set(Object.values(readJson(list).dependencies || {}).map(s => githubOf(s)?.repo).filter(Boolean))].sort()
}
export const carriesCode = (repo, list = LIST) => ownThirdParty(list).includes(repo)
export const BUILDER = 'haiccing/base-package-builder'
export const codeAllowed = (repo, path, list = LIST) => repo === BUILDER || carriesCode(repo, list)
const INFO_KEYS = ['description', 'status', 'pending', 'signoff']
const SKIP = p => p.startsWith('modules/node_modules/')

export function codeOf (path, before, after) {
  if (path.startsWith('modules/') || path.startsWith('test-reports/')) return true
  if (path.endsWith('.md') || path.split('/').pop() === 'LICENSE') return false
  if (path !== 'package.json' || before === null || after === null) return true
  const plain = t => { try { const j = JSON.parse(t); for (const k of INFO_KEYS) delete j[k]; return JSON.stringify(j) } catch { return null } }
  const a = plain(before)
  return a === null || a !== plain(after)
}

// A command's output, read whole (lib/run.js); a failure thrown.
const out = (cmd, args) => {
  const r = read(cmd, args)
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${String(r.stderr ?? '').trim()}`)
  return String(r.stdout)
}
// A base held: its tree, a commit's or the empty tree itself.
const has = (at, commit) => spawnSync('git', ['-C', at, 'cat-file', '-e', `${commit}^{tree}`]).status === 0

export function baseRepo (repo, commit) {
  const at = isLocal() ? placeOf(repo) : `${sources}/code/${repo}`
  if (!existsSync(at)) {
    if (!isLocal()) throw new Error(`${repo}: not in sources/code/ (sources.json, sources.sh)`)
    copyOf(repo)
  }
  if (!has(at, commit)) {
    const shallow = out('git', ['-C', at, 'rev-parse', '--is-shallow-repository']).trim() === 'true'
    out('git', ['-C', at, 'fetch', '-q', '--no-tags', ...(shallow ? ['--depth', '1'] : []), 'origin', commit])
    if (!has(at, commit)) throw new Error(`${repo}: its base ${commit} not in ${at}`)
  }
  return at
}

// A tree's files, path -> its mode and blob id: `git ls-tree -r -z`'s lines.
const treeOf = text => new Map(text.split('\0').filter(Boolean).map(l => { const [meta, path] = l.split('\t'); const [mode, , id] = meta.split(' '); return [path, `${mode} ${id}`] }))

// The layer's folder: at a commit, its tree; else its working tree, each
// file's blob id computed (git hash-object, a few hundred at a time; a
// symlink's from its link text, not what it points to), its mode as git
// takes it, the owner's exec bit.
const lstat = p => { try { return lstatSync(p) } catch { return null } }
function layerFiles (sub, at) {
  if (at) return treeOf(out('git', ['ls-tree', '-r', '-z', `${at}:${sub}`]))
  const paths = [...new Set(out('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', sub]).split('\0').filter(Boolean))]
    .map(p => [p, lstat(p)]).filter(([, st]) => st)
  const files = new Map()
  for (const [p] of paths.filter(([, st]) => st.isSymbolicLink())) {
    files.set(p.slice(sub.length + 1), '120000 ' + out('sh', ['-c', 'readlink -n -- "$1" | git hash-object --stdin', 'sh', p]).trim())
  }
  const plain = paths.filter(([, st]) => !st.isSymbolicLink())
  for (let k = 0; k < plain.length; k += 200) {
    const part = plain.slice(k, k + 200)
    const ids = out('git', ['hash-object', '--', ...part.map(([p]) => p)]).trim().split('\n')
    part.forEach(([p, st], i) => files.set(p.slice(sub.length + 1), `${st.mode & 0o100 ? '100755' : '100644'} ${ids[i]}`))
  }
  return files
}

export function changesAgainst (repoAt, base, sub, at = null) {
  const was = treeOf(out('git', ['-C', repoAt, 'ls-tree', '-r', '-z', base]))
  const now = layerFiles(sub, at)
  const text = (side, p) => side === 'base' ? out('git', ['-C', repoAt, 'show', `${base}:${p}`])
    : at ? out('git', ['show', `${at}:${sub}/${p}`]) : out('cat', [`${sub}/${p}`])
  return [...new Set([...was.keys(), ...now.keys()])].sort().filter(p => !SKIP(p) && was.get(p) !== now.get(p))
    .map(path => ({
      path,
      before: !was.has(path) ? null : path === 'package.json' ? text('base', path) : '',
      after: !now.has(path) ? null : path === 'package.json' ? text('layer', path) : ''
    }))
}

export const codeAgainst = (repoAt, base, sub, at = null) => changesAgainst(repoAt, base, sub, at).filter(c => codeOf(c.path, c.before, c.after)).map(c => c.path)

export function additionalCode (repos, bases, { at = null, repoOf = baseRepo, list = LIST } = {}) {
  return repos.filter(r => !carriesCode(r, list)).map(r => {
    if (!bases[r]) throw new Error(`${r}: no base in workspace/bases.json (setup.js --also)`)
    return { repo: r, code: codeAgainst(repoOf(r, bases[r]), bases[r], `workspace/also/${r}`, at).filter(p => !codeAllowed(r, p, list)) }
  }).filter(x => x.code.length)
}

export const codeFound = ({ repo, code }) => `${repo}: code in an additional repository (info only): ${code.join(', ')}`
