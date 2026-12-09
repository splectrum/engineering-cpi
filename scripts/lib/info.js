// Info and code (model-task/steps.md, "Code and info"): of a repository's
// changes, those that are code. Info: a page written by hand (*.md), a
// LICENSE, and package.json's description, status, pending, signoff. Code:
// everything else, code and its set-up, and what a build generates
// (modules/, test-reports/).
//   codeOf(path, before, after) -> whether the change is code
//   changesIn(from, sub) -> [{ path, before, after }]: a layer's folder
//     against its commit from, the working tree as it is (untracked files
//     included; modules/node_modules/ left out, not in an additional
//     repository's copy); path relative to the folder, before and after
//     the text or null
//   codeIn(from, sub) -> the paths that are code
//   codeBetween(from, to, sub) -> the same between two of the layer's
//     commits
import { readFileSync, existsSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { git } from './run.js'

const INFO_KEYS = ['description', 'status', 'pending', 'signoff']

export function codeOf (path, before, after) {
  if (path.startsWith('modules/') || path.startsWith('test-reports/')) return true
  if (path.endsWith('.md') || path.split('/').pop() === 'LICENSE') return false
  if (path !== 'package.json' || before === null || after === null) return true
  const plain = t => { try { const j = JSON.parse(t); for (const k of INFO_KEYS) delete j[k]; return JSON.stringify(j) } catch { return null } }
  const a = plain(before)
  return a === null || a !== plain(after)
}

const show = (from, p) => {
  const r = spawnSync('git', ['show', `${from}:${p}`], { stdio: ['ignore', 'pipe', 'ignore'] })
  return r.status === 0 ? String(r.stdout) : null
}

export function changesIn (from, sub) {
  const tracked = git('diff', '--no-renames', '--name-only', from, '--', sub).split('\n')
  const untracked = git('ls-files', '--others', '--exclude-standard', '--', sub).split('\n')
  return [...new Set([...tracked, ...untracked])].filter(Boolean).sort()
    .map(p => ({ full: p, path: p.slice(sub.length + 1) }))
    .filter(({ path }) => !path.startsWith('modules/node_modules/'))
    .map(({ full, path }) => ({ path, before: show(from, full), after: existsSync(full) ? readFileSync(full, 'utf8') : null }))
}

export const codeIn = (from, sub) => changesIn(from, sub).filter(c => codeOf(c.path, c.before, c.after)).map(c => c.path)

// Each additional repository's changes that are code, against the layer's
// commit from (the last Step 6 commit, the workspace as set up): [{ repo,
// code }], only those with any; [] before step 6's commit. A repository not
// in from is newly set up, its own base: nothing to check.
const inCommit = (from, p) => spawnSync('git', ['cat-file', '-e', `${from}:${p}`]).status === 0
export function additionalCode (from, repos) {
  if (!from) return []
  return repos.filter(r => inCommit(from, `workspace/also/${r}`)).map(r => ({ repo: r, code: codeIn(from, `workspace/also/${r}`) })).filter(x => x.code.length)
}

export function codeBetween (from, to, sub) {
  return git('diff', '--no-renames', '--name-only', from, to, '--', sub).split('\n').filter(Boolean)
    .map(full => ({ path: full.slice(sub.length + 1), before: show(from, full), after: show(to, full) }))
    .filter(c => !c.path.startsWith('modules/node_modules/') && codeOf(c.path, c.before, c.after)).map(c => c.path)
}
