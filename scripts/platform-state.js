// The Platform State Report, CPI's: the platform's state read from CPI's
// sources/ (nothing listed in code) and cached beside them, in
// sources/platform-state/, written anew each run: a working folder, no
// state (docs/execution/layers.md, "sources/"). Read from:
//   code/          the root: its organisations (lib/packages.js, orgsOf:
//                  its folders holding packages), every package in them
//                  whatever its status (a folder with a package.json), the
//                  modules (the root's package.json's workspaces, written by
//                  sources.js)
//   haicc/pins     the platforms (lib/packages.js, platformsOf)
// The records, plain JSON, untyped, no envelope:
//   state.json     { made, organisations, platforms, statuses, packages,
//                  modules, problems }
//     organisations  [org...], the root's
//     platforms      [<os>-<arch>...], haicc's pins'
//     statuses       [status...], those the packages and modules carry
//     a package  name (<org>/<package>), status, pending, signoff (its
//                package.json's: haiccing/base-package-builder, "package.json");
//                modules, its top-level modules (package.json's modules);
//                install, its list but itself (lib/packages.js, listOf);
//                dependents, the packages whose list names it, one level;
//                principalOf, the modules it is the principal of;
//                nextBuild, [module...], the modules carried whose copy
//                differs from the module in code; nextInfo, [module...],
//                those whose copy differs in info. The modules carried:
//                its modules/<org>/<module>/ folders, as its repository
//                holds them; a copy against its module as is
//                (lib/modules.js, differing), each path told info or code
//                (lib/info.js, codeOf: base-docs-hdlc, "Validation", "Code
//                and info"), relative to the module's root
//     a module   name (<org>/<module>), status, pending; imports, the
//                modules its own code imports directly by a bare name
//                (import ... from, export ... from, import '<name>',
//                import('<name>')) in its .js files outside test/,
//                validate/, node_modules/ and *.test.js; principal, the
//                packages naming it principal; carriers, the packages
//                holding a copy of it
//     problems   a module with no principal or more than one; a list
//                naming a package not here; a copy of a module not here
//   report.md      the same to read: a heading, a line of what it is and
//                  when it was made, the organisations, platforms and
//                  statuses, a table of packages, a table of modules, then
//                  the problems
// Each by name, sorted. Its answer one line of JSON, { written, packages,
// modules, problems } (counts). Exit 0: problems said, not failed; 2 an
// argument refused.
//   bare <cpi>/scripts/platform-state.js
import { readFileSync, writeFileSync, readdirSync, existsSync, lstatSync, mkdirSync, rmSync } from 'bare-fs'
import { refuse } from './lib/run.js'
import { logRun } from './lib/log.js'
import { sources, readJson } from './lib/sources.js'
import { orgsOf, listOf, platformsOf } from './lib/packages.js'
import { differing } from './lib/modules.js'
import { codeOf } from './lib/info.js'

const { args, started } = logRun('cpi/plan/platform-state')
if (args.length) refuse('bare <cpi>/scripts/platform-state.js')
started()

const code = `${sources}/code`
const out = `${sources}/platform-state`
const byName = (a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0
const isDir = p => lstatSync(p).isDirectory()

// The copies a package holds: its modules/<org>/<module>/ folders.
function copiesIn (pkg) {
  const m = `${code}/${pkg}/modules`
  if (!existsSync(m)) return []
  return readdirSync(m).filter(o => o !== 'node_modules' && isDir(`${m}/${o}`))
    .flatMap(o => readdirSync(`${m}/${o}`).filter(n => isDir(`${m}/${o}/${n}`)).map(n => `${o}/${n}`)).sort()
}

// A copy against its module: { code, info }, whether it differs in each.
function changeOf (copy, module) {
  const text = (dir, p) => existsSync(`${dir}/${p}`) ? (p === 'package.json' ? readFileSync(`${dir}/${p}`, 'utf8') : '') : null
  const told = differing(copy, module).map(p => codeOf(p, text(copy, p), text(module, p)))
  return { code: told.includes(true), info: told.includes(false) }
}

// A module's own .js files: outside test/, validate/, node_modules/, and
// not a test file.
function ownJs (dir, at = '') {
  return readdirSync(at ? `${dir}/${at}` : dir).sort().flatMap(n => {
    const p = at ? `${at}/${n}` : n
    if (['test', 'validate', 'node_modules', '.git'].includes(n)) return []
    const s = lstatSync(`${dir}/${p}`)
    if (s.isDirectory()) return ownJs(dir, p)
    return s.isFile() && n.endsWith('.js') && !n.endsWith('.test.js') ? [p] : []
  })
}

// An import by a bare name: import ... from, export ... from, import
// '<name>', import('<name>').
const IMPORT = /(?:\bfrom\s*|(?<!\.)\bimport\s*\(\s*|\bimport\s+)(['"])([^'"\n]+)\1/g
const nameOf = spec => spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]

function importsOf (path, byImport) {
  const found = new Set()
  for (const f of ownJs(`${code}/${path}`)) {
    for (const [, , spec] of readFileSync(`${code}/${path}/${f}`, 'utf8').matchAll(IMPORT)) {
      if (spec.startsWith('.') || spec.startsWith('/')) continue
      const m = byImport.get(nameOf(spec))
      if (m && m !== path) found.add(m)
    }
  }
  return [...found].sort()
}

// The platform, from the sources.
const organisations = orgsOf(code)
const platforms = platformsOf(sources)
const names = organisations.flatMap(o => readdirSync(`${code}/${o}`).sort().filter(p => existsSync(`${code}/${o}/${p}/package.json`)).map(p => `${o}/${p}`))
const here = new Set(names)
const pj = Object.fromEntries(names.map(p => [p, readJson(`${code}/${p}/package.json`)]))
const lists = Object.fromEntries(names.map(p => [p, listOf(code, p)]))
const copies = Object.fromEntries(names.map(p => [p, copiesIn(p)]))
const paths = readJson(`${code}/package.json`).workspaces
const mj = Object.fromEntries(paths.map(m => [m, readJson(`${code}/${m}/package.json`)]))
const byImport = new Map(paths.map(m => [mj[m].name, m]))
const problems = []
for (const p of names) for (const q of lists[p]) if (!here.has(q)) problems.push(`${p}: its list names ${q}, not here`)

const packages = names.map(p => {
  const j = pj[p]
  const change = {}
  for (const m of copies[p]) {
    if (!mj[m]) { problems.push(`${p}: its copy of ${m}, not here`); continue }
    change[m] = changeOf(`${code}/${p}/modules/${m}`, `${code}/${m}`)
  }
  const told = kind => Object.keys(change).filter(m => change[m][kind]).sort()
  return {
    name: p,
    status: j.status ?? null,
    pending: j.pending ?? [],
    signoff: j.signoff ?? null,
    modules: [...(j.modules ?? [])],
    install: lists[p].filter(q => q !== p),
    dependents: names.filter(q => q !== p && lists[q].includes(p)),
    principalOf: [...(j.principal ?? [])].sort(),
    nextBuild: told('code'),
    nextInfo: told('info')
  }
}).sort(byName)

const modules = paths.map(path => {
  const j = mj[path]
  const principal = names.filter(p => (pj[p].principal ?? []).includes(path))
  if (principal.length !== 1) problems.push(`${path}: ${principal.length ? `more than one principal (${principal.join(', ')})` : 'no principal'}`)
  return {
    name: path,
    status: j.status ?? null,
    pending: j.pending ?? [],
    imports: importsOf(path, byImport),
    principal,
    carriers: names.filter(p => copies[p].includes(path))
  }
}).sort(byName)

const statuses = [...new Set([...packages, ...modules].map(x => x.status).filter(s => s !== null))].sort()
const state = { made: new Date().toISOString(), organisations, platforms, statuses, packages, modules, problems: problems.sort() }

// The report to read: Markdown.
function markdownOf (s) {
  const cell = v => String(v).replace(/\|/g, '\\|').replace(/\n/g, ' ')
  const list = a => a.length ? a.join(', ') : '-'
  const date = (s, k) => s?.[k]?.date ?? '-'
  const row = cells => `| ${cells.map(cell).join(' | ')} |`
  const head = cols => [row(cols), `|${cols.map(() => '---').join('|')}|`]
  return [
    '# Platform State Report',
    '',
    `The state of every package and module in CPI's \`sources/\`, from their \`package.json\` files and folders, made ${s.made}.`,
    '',
    `- Organisations: ${list(s.organisations)}`,
    `- Platforms: ${list(s.platforms)}`,
    `- Statuses: ${list(s.statuses)}`,
    '',
    '## Packages',
    '',
    ...head(['name', 'status', 'pending', 'package', 'integration', 'regression', 'modules', 'install', 'dependents', 'principalOf', 'nextBuild', 'nextInfo']),
    ...s.packages.map(p => row([p.name, p.status ?? '-', list(p.pending), date(p.signoff, 'package'), date(p.signoff, 'integration'), date(p.signoff, 'regression'), list(p.modules), list(p.install), list(p.dependents), list(p.principalOf), list(p.nextBuild), list(p.nextInfo)])),
    '',
    '## Modules',
    '',
    ...head(['name', 'status', 'pending', 'imports', 'principal', 'carriers']),
    ...s.modules.map(m => row([m.name, m.status ?? '-', list(m.pending), list(m.imports), list(m.principal), list(m.carriers)])),
    '',
    '## Problems',
    '',
    ...(s.problems.length ? s.problems.map(p => `- ${p}`) : ['None.']),
    ''
  ].join('\n')
}

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
writeFileSync(`${out}/state.json`, JSON.stringify(state, null, 2) + '\n')
writeFileSync(`${out}/report.md`, markdownOf(state))
console.log(JSON.stringify({ written: out, packages: packages.length, modules: modules.length, problems: state.problems.length }))
