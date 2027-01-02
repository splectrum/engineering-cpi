// A workspace package's pre-release into workspace/build/, the same in the
// cloud's package testing (test.js, package-test) and local's integration
// (integrate.js, integrate), what changed in the first, in full in the
// second: build/ seeded from sources/release/ with the
// bundles, entries and addons of the packages given (base-boot-boot's
// added: a test set boots with it), then the builder's package/test
// requested over the workspace package, the workspace its root. A build is
// only ever from the layer's repositories, never from sources/code/ alone
// (baseline, package-test, integrate). It
// writes into the package what the builder generates (its module copies,
// modules/README.md, third-party.json, test-reports/), so what is pushed is
// what is released. Never run before sources/ is filled (sources.sh): the
// root's modules read from its code/, the released builder from its release/.
// The builder (builderOf): the task's, its workspace main.js, when
// haiccing/base-package-builder is a package of the task, else the released
// bundle; a builder module changed in another package's copy alone never
// runs it. The task's is assembled first, by the released one
// (package/assemble), from its own root: an assembly takes every module
// from the root it is given, and its main.js runs on modules/node_modules/,
// never committed. An assembly refused stops the script, its answer said.
// What runs: in full, or, with changed, what changed since the package's
// last release in sources/release/ (package/test's --changed), its report
// then in build/, reports/<org>/<package>/test-reports/changed/, never in
// the package, whose last full report is left where it is, so a run killed
// loses nothing; a package without a
// release, and a builder that does not know --changed, run in full, the
// report in the package and read as such (run: 'changed' or 'full').
// The outcome (preRelease): a report there is this run's: a full run's last
// one, and the last changed one, removed first; in a changed run a full
// report this run's when its bytes are not the last one's. One that does not
// read, cut off while it was written, is none. Passed, all four: a report
// there, naming the content of the bundle just built (build/'s manifest),
// its ok, the builder's answer ok; the answer alone does not tell (the
// builder released before, ok on a run not passed). Otherwise why says
// which: refused or broken off, no report written; not passed, each with
// the answer.
// A failure told by its test (judgedIn): one of a test judged by an agent,
// its unit's record in the package, test/<unit>.json, naming a handler
// .../byAgent, each failed test of it ended with its result; every other
// functional: another handler's, a unit or a test that ended with no
// result, a run broken off, its report with no failed unit. Judged failures
// alone (judgedOf) only when its
// bundle in build/ holds that very report, its content the same; a
// pre-release refused after its report was written is functional.
// The root, the workspace (workspaceRoot): every module of sources/code/'s
// root copied to workspace/pear-full-square/ (a module the package comes to
// need found there), each the package carries the package's copy alone (the
// task's change kept; the copy is the module's repository as is). The
// modules are pear-full-square's: another organisation's stops it. The
// modules a package carries listed by lib/layer.js's carried, from the
// current folder's workspace/, the layer's root.
// Its third-party code planning's (sources/code/node_modules/, as the
// planning list's sources update left it: no npm, nothing fetched in a
// task), linked; a layer's own copy of an own third-party repository (a
// list's GitHub entry, workspace/also/<org>/<repo>) placed packed over
// it, in a real folder (below). workspace/package.json the root's, its
// workspaces the task's. Nothing written in sources/.
// A file deleted from a module the package does not carry, by a tombstone:
// an empty file at workspace/tombstones/<org>/<module>/<path>, committed in
// the layer; removed after copying the module's clone, each run. A carried
// module needs none: its copy alone is the root's. Only
// pear-full-square/<module>/<path> of a module in the root: another stops
// it; one whose file is not there said (stderr), nothing removed.
//   seedBuild(build, org, packages)
//   workspaceRoot(name) -> the root, the current folder's workspace/
//   preRelease(work, name, { changed }) -> { package, ok, run, built, content,
//     report, judged, said, why }: its root made, the builder run; built
//     whether this run wrote its bundle (not the release's, seeded);
//     content the bundle's, report the run's report as data, null when none was
//     written, said the builder's answer's message, null when it gave
//     none, why null when passed; judged where judged failures alone kept
//     a full run from passing, judgedOf's list, else null
//   judgedOf(work, name, report) -> judgedIn's list, null too when the
//     package's bundle in build/ does not hold that report; report the
//     package's full report
//   buildAgain(work, name, main) -> null, or why not: an integrated
//     package's build/ made again, nothing tested: its root made, its full
//     report taken from main, its repository's copy, into the package, then
//     package/assemble and package/bundle requested of the same builder;
//     build/ the package's alone; the content the report names, else no
//     build left
//   buildAt(work, name, commit): the package's build integrate's, its entry
//     in build/ given the signed-off commit it was made from, in place of
//     the builder's own, the root's: its package checked against that commit
//     first (integrate.js)
//   builtOf(work, name, commit) -> { entry, report, judged } (a promise),
//     what a release takes (publish.js, and integrate.js, done already):
//     the package's entry in build/, null unless it is at that commit
//     (buildAt), so never another run's build, nor the release's, seeded
//     for another package; its full report against that build (the
//     builder's lib/report.js's statusOf); judged its judged failures, none
//     where it passed, null where it failed otherwise or is not current
//   judgedIn(pkg, report) -> [{ page, why, verdict }, ...], a not passed
//     report's failures, a page each (an example of the rule by its name),
//     when every one is a judged test's, verdict false where the agent gave
//     none; null when one is functional; pkg the package's folder
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, symlinkSync, readdirSync, lstatSync, readlinkSync, unlinkSync, renameSync } from 'bare-fs'
import { run, read, fail } from './run.js'
import { sources, readJson, entriesOf, bundleOf, builder as builderModule } from './sources.js'
import { carried as carriedBy, packages } from './layer.js'
import { packedCopy, readList, githubOf } from './third-party.js'

const release = `${sources}/release`
const BUILDER = 'haiccing/base-package-builder'
const FULL = 'test-reports/full/full'

export function seedBuild (build, org, packages) {
  const released = entriesOf(release, org)
  run('rm', ['-rf', build])
  run('mkdir', ['-p', `${build}/${org}`, `${build}/addons`])
  const manifest = { packages: {}, depends: readJson(`${release}/${org}/manifest.json`).depends }
  for (const p of new Set([...packages, `${org}/base-boot-boot`])) {
    const e = released[p]
    if (!e) fail(`${p}: not in the release, nothing to seed it from`)
    run('cp', [`${release}/${e.file}`, `${build}/${e.file}`])
    for (const a of e.addons) run('cp', [`${release}/addons/${a}`, `${build}/addons/${a}`])
    manifest.packages[p] = e
  }
  writeFileSync(`${build}/${org}/manifest.json`, JSON.stringify(manifest, null, 2) + '\n')
}

export function workspaceRoot (name) {
  const code = `${sources}/code`
  const work = `${process.cwd()}/workspace`
  const pkg = `${work}/${name}`
  const carried = carriedBy(name)
  const other = [...new Set(carried.map(m => m.split('/')[0]))].filter(o => o !== 'pear-full-square')
  if (other.length) fail(`${name}: modules of ${other.join(', ')}; only pear-full-square's are built here`)
  const top = readJson(`${code}/package.json`)
  run('rm', ['-rf', `${work}/pear-full-square`])
  for (const m of top.workspaces) {
    run('mkdir', ['-p', `${work}/${m}`])
    run('sh', ['-c', `cp -a "${code}/${m}/." "${work}/${m}/" && rm -rf "${work}/${m}/.git"`])
  }
  // A carried module the package's copy alone, not on top of its clone:
  // the copy is the module's repository as is.
  const copies = carried.map(m => [m, `${pkg}/modules/${m}`])
  for (const [m, from] of copies) {
    run('rm', ['-rf', `${work}/${m}`])
    run('mkdir', ['-p', `${work}/${m}`])
    run('cp', ['-a', `${from}/.`, `${work}/${m}/`])
  }
  const workspaces = [...new Set([...top.workspaces, ...copies.map(([m]) => m)])].sort()
  const graves = run('sh', ['-c', `[ -d "${work}/tombstones" ] && cd "${work}/tombstones" && find . -type f | sed 's|^\\./||' || true`]).split('\n').filter(Boolean)
  for (const g of graves) {
    const [org, mod, ...rest] = g.split('/')
    if (org !== 'pear-full-square' || !rest.length || !workspaces.includes(`${org}/${mod}`)) fail(`tombstones/${g}: not pear-full-square/<module>/<path> of a module here`)
    if (existsSync(`${work}/${g}`)) run('rm', ['-rf', `${work}/${g}`])
    else console.error(`tombstones/${g}: no such file, nothing removed`)
  }
  writeFileSync(`${work}/package.json`, JSON.stringify({ ...top, name: 'cpi-workspace-root', description: 'Written by engineering-cpi\'s scripts/lib/prerelease.js: the root package-test\'s and integrate\'s pre-release builds from.', workspaces }, null, 2) + '\n')
  run('rm', ['-rf', `${work}/node_modules`, `${work}/package-lock.json`])
  // The third-party code planning's root's (sources/code/node_modules/), as
  // it is: linked; but where the layer has its own copy of a list's GitHub
  // entry (workspace/also/<org>/<repo>), node_modules/ a real folder, the
  // root's copied in, its module name links absolute to sources/code/'s
  // clones (as through the link), that copy placed packed over the root's
  // (lib/third-party.js's packedCopy), its dependencies the root's as they
  // are (the root's nested node_modules/ of it kept).
  let list
  try { list = readList() } catch (err) { fail(err.message) }
  const own = Object.entries(list).map(([n, sp]) => [n, githubOf(sp)?.repo]).filter(([, r]) => r && existsSync(`${work}/also/${r}/package.json`))
  if (!own.length) run('ln', ['-sfn', `${code}/node_modules`, `${work}/node_modules`])
  else {
    const nm = `${work}/node_modules`
    run('mkdir', ['-p', nm])
    run('cp', ['-a', `${code}/node_modules/.`, `${nm}/`])
    for (const n of readdirSync(nm)) for (const e of n.startsWith('@') ? readdirSync(`${nm}/${n}`).map(x => `${n}/${x}`) : [n]) {
      const at = `${nm}/${e}`
      if (!lstatSync(at).isSymbolicLink()) continue
      const to = readlinkSync(at)
      unlinkSync(at)
      symlinkSync(absolute(`${code}/node_modules/${e}`.split('/').slice(0, -1).join('/'), to), at)
    }
    for (const [n, r] of own) {
      const at = `${nm}/${n}`
      const nested = existsSync(`${at}/node_modules`)
      const aside = `${nm}/.${n.replace('/', '-')}.nested`
      if (nested) renameSync(`${at}/node_modules`, aside)
      packedCopy(`${work}/also/${r}`, at)
      if (nested) renameSync(aside, `${at}/node_modules`)
    }
  }
  return work
}

// A relative link's target from its folder, absolute.
const absolute = (dir, to) => `${dir}/${to}`.split('/').reduce((out, p) => p === '..' ? out.slice(0, -1) : p === '.' ? out : [...out, p], []).join('/')

// The builder requested, its answer its last line, { target, ok, message,
// attachments }; null when it gave none (it broke off).
function request (builder, target, pkg, ...flags) {
  const r = read(process.execPath, [builder, target, pkg, ...flags], { stderr: 'inherit' })
  // catch: no answer line: none
  try { return JSON.parse(String(r.stdout).trim().split('\n').at(-1)) } catch { return null }
}

// The builder running the task's pre-releases: a file Bare runs.
function builderOf (work) {
  const released = `${release}/${BUILDER}.bundle`
  if (!packages().includes(BUILDER)) return released
  const answer = request(released, 'package/assemble', `${work}/${BUILDER}`, `--root=${workspaceRoot(BUILDER)}`)
  if (!answer?.ok) fail(`${BUILDER}: the task's builder not assembled: ${answer?.message ?? 'broken off, no answer'}`)
  return `${work}/${BUILDER}/main.js`
}

// A file's bytes, null where it is not.
const bytesOf = f => existsSync(f) ? readFileSync(f) : null
// A report's bytes as data, null where there are none, or cut off.
// catch: a report that does not read: none
const reportIn = bytes => { try { return bytes && JSON.parse(bytes.toString()) } catch { return null } }

export function preRelease (work, name, { changed = false } = {}) {
  const [org] = name.split('/')
  const pkg = `${work}/${name}`
  const full = `${pkg}/${FULL}`
  const reports = `${work}/build/reports/${name}`
  const builder = builderOf(work)
  const top = workspaceRoot(name)
  run('rm', ['-rf', reports, ...(changed ? [] : [`${full}.json`, `${full}.md`])])
  const last = bytesOf(`${full}.json`)
  const entry = () => entriesOf(`${work}/build`, org)[name]
  const seeded = JSON.stringify(entry())
  const answer = request(builder, 'package/test', pkg, `--out=${work}/build`, `--root=${top}`, '--force', ...(changed ? [`--changed=${release}`] : []))
  const built = JSON.stringify(entry()) !== seeded
  const content = entry()?.content ?? null
  // the full run's report, where this run wrote one; else the changed one's
  const wrote = bytesOf(`${full}.json`)
  const ran = changed && (!wrote || last?.equals(wrote)) ? 'changed' : 'full'
  const report = reportIn(ran === 'full' ? wrote : bytesOf(`${reports}/test-reports/changed/changed.json`))
  const why = whyNot(answer, report, content)
  const judged = why !== null && answer && report && !report.ok && ran === 'full' ? judgedOf(work, name, report) : null
  return { package: name, ok: why === null, run: ran, built, content, report, judged, said: answer?.message ?? null, why }
}

export function buildAgain (work, name, main) {
  const pkg = `${work}/${name}`
  const build = `${work}/build`
  const report = reportIn(bytesOf(`${main}/${FULL}.json`))
  if (!report) return 'no full report on its main'
  const builder = builderOf(work)
  const top = workspaceRoot(name)
  run('rm', ['-rf', build, `${pkg}/test-reports/full`])
  run('mkdir', ['-p', build, `${pkg}/test-reports`])
  run('cp', ['-a', `${main}/test-reports/full`, `${pkg}/test-reports/`])
  const stopped = why => { run('rm', ['-rf', build]); return why }
  for (const [target, ...flags] of [['package/assemble'], ['package/bundle', `--out=${build}`]]) {
    const answer = request(builder, target, pkg, ...flags, `--root=${top}`)
    if (!answer?.ok) return stopped(`${target}: ${answer?.message ?? 'broken off, no answer'}`)
  }
  const { content } = entriesOf(build, name.split('/')[0])[name]
  return content === report.content ? null : stopped(`its content ${content}, its full report's ${report.content}`)
}

// Why a pre-release did not pass, the builder's answer said; null: passed.
function whyNot (answer, report, content) {
  if (!answer) return 'broken off, the builder gave no answer'
  if (!report) return `${answer.ok ? 'broken off' : 'refused or broken off'}, no report written: ${answer.message}`
  if (report.content !== content) return `not passed, its report names another content (${report.content}, built ${content}): ${answer.message}`
  if (!report.ok || !answer.ok) return `not passed: ${answer.message}`
  return null
}

// A judged test's failure: each of its failed tests, ended with its result,
// its assert the agent's verdict, or, in by-agent's form, <rule>: no
// verdict: <why>, an example's name after the rule, that there was none.
const byAgent = (pkg, unit) => existsSync(`${pkg}/test/${unit}.json`) && readJson(`${pkg}/test/${unit}.json`).handler.endsWith('/byAgent')
const ended = u => u.tests && u.failures?.length > 0 && u.failures.every(f => !f.died && f.asserts?.length > 0)
export function judgedIn (pkg, report) {
  const failed = report.units.filter(u => !u.ok)
  if (!failed.length || !failed.every(u => byAgent(pkg, u.unit) && ended(u))) return null
  return failed.flatMap(u => u.failures.map(f => {
    const said = f.asserts.map(a => a.message)
    const example = /^example (.+)$/.exec(f.test)?.[1]
    const none = `${u.unit.split('/').at(-1)}: ${example ? `${example}: ` : ''}no verdict:`
    return { page: f.test, why: said.join('; '), verdict: !said.some(m => m.startsWith(none)) }
  }))
}

export function judgedOf (work, name, report) {
  const entry = entriesOf(`${work}/build`, name.split('/')[0])[name]
  if (entry?.content !== report.content) return null
  const key = `/${FULL}.json`
  const bundle = bundleOf(`${work}/build`, entry)
  if (!bundle.exists(key) || !bundle.read(key).equals(readFileSync(`${work}/${name}/${FULL}.json`))) return null
  return judgedIn(`${work}/${name}`, report)
}

export function buildAt (work, name, commit) {
  const file = `${work}/build/${name.split('/')[0]}/manifest.json`
  const manifest = readJson(file)
  manifest.packages[name].commit = commit
  writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n')
}

export async function builtOf (work, name, commit) {
  const entry = entriesOf(`${work}/build`, name.split('/')[0])[name]
  if (entry?.commit !== commit) return { entry: null, report: 'none', judged: null }
  const { statusOf, reportOf } = await import(`${builderModule}/lib/report.js`)
  const report = statusOf(`${work}/${name}`, entry.content)
  const judged = report === 'current' ? [] : report === 'failed' ? judgedOf(work, name, reportOf(`${work}/${name}`)) : null
  return { entry, report, judged }
}
