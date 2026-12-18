// cpi/plan/sources-prune on a stand-in CPI (a git checkout, its origin a bare
// repository), never CPI's own: its sources/ a link to a scratch folder
// (haicc's list of source folders, sources/haicc/sources.list, and a
// stand-in haicc recording its calls and taking the entry off the list).
// The folders gone taken off, said, the rest kept; nothing gone, nothing
// pruned; sources/ or its list not there and a usage thrown; --dry-run,
// the folders gone said, haicc not called. Removed after.
import test, { hook } from 'brittle'
import { readFileSync, rmSync, mkdirSync, symlinkSync, existsSync, realpathSync } from 'bare-fs'
import { join } from 'bare-path'
import { run } from 'base-engineering-cpi'
import { put, scratch, standInExec, cpiCheckout } from 'base-engineering-cpi/test/stand-in.js'
import { sourcesPrune } from '../../index.js'

const dirs = []

// The stand-in CPI, its sources/ a link to a scratch folder holding haicc's
// list, its entries given (<there> the folder kept, <gone> one gone).
function scene (entries) {
  const root = scratch('cpi-sources-prune-')
  dirs.push(root)
  const cpi = cpiCheckout(join(root, 'cpi'), join(root, 'origins'))
  const src = join(root, 'real-sources')
  mkdirSync(join(src, 'there'), { recursive: true })
  symlinkSync(src, join(cpi, 'sources'))
  const real = realpathSync(src)
  const text = entries.map(e => e.replace('<there>', join(real, 'there')).replace('<gone>', join(real, 'gone'))).join('\n') + '\n'
  put(src, 'haicc/sources.list', text)
  put(src, 'bin/haicc', `#!/bin/sh\necho "$*" >> "${root}/calls"\ngrep -vxF "$3" "${src}/haicc/sources.list" > "${root}/list.tmp"; mv "${root}/list.tmp" "${src}/haicc/sources.list"\n`)
  run('chmod', ['+x', join(src, 'bin/haicc')])
  const calls = () => existsSync(join(root, 'calls')) ? readFileSync(join(root, 'calls'), 'utf8').trim().split('\n') : []
  return { root, cpi, src, real, calls, list: () => readFileSync(join(src, 'haicc/sources.list'), 'utf8') }
}
const form = (cpi, args = []) => ({ protocol: 'cpi/plan', action: 'sources-prune', uri: ['.'], args, flags: { at: cpi } })

test('cpi/plan/sources-prune: each folder entry gone taken off by haicc, said; the folders there and the other sources kept; sources/ the link resolved', async (t) => {
  const s = scene(['folder:<there>', 'folder:<gone>', 'github:some-org'])
  const exec = standInExec()
  const a = await sourcesPrune(exec, form(s.cpi))
  const list = `${s.real}/haicc/sources.list`
  t.is(a.message, `Pruned: 1 folder gone, taken off ${list}: ${s.real}/gone; 1 kept.`)
  t.alike(a.attachments[0].value, { list, gone: [`${s.real}/gone`], kept: 1 })
  t.alike(s.calls(), [`sources unlink folder:${s.real}/gone`], 'haicc unlink, the entry as listed')
  t.is(s.list(), `folder:${s.real}/there\ngithub:some-org\n`, 'the rest kept')
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['info', 'unlink'], ['info', 'said']])
  t.is(exec.entries[1].line, `${s.real}/gone: gone, taken off ${list}.`)
})

test('cpi/plan/sources-prune: every folder there, nothing pruned, haicc not called', async (t) => {
  const s = scene(['folder:<there>', 'github:some-org'])
  const a = await sourcesPrune(standInExec(), form(s.cpi))
  t.is(a.message, `Nothing pruned: every folder of ${s.real}/haicc/sources.list there, 1 kept.`)
  t.alike(s.calls(), [])
})

test('cpi/plan/sources-prune: sources/ or its list not there, thrown, nothing pruned; a usage refused', async (t) => {
  const s = scene(['folder:<gone>'])
  await t.exception(sourcesPrune(standInExec(), form(s.cpi, ['x'])), /cpi\/plan\/sources-prune \[--at=<CPI checkout>\]: no arguments, 1 given/)
  rmSync(join(s.src, 'haicc/sources.list'))
  await t.exception(sourcesPrune(standInExec(), form(s.cpi)), /haicc\/sources\.list: not there; nothing pruned/)
  rmSync(join(s.cpi, 'sources'))
  await t.exception(sourcesPrune(standInExec(), form(s.cpi)), /sources: not there; nothing pruned/)
  t.alike(s.calls(), [])
})

test('cpi/plan/sources-prune --dry-run: the folders to take off said, haicc not called', async (t) => {
  const s = scene(['folder:<there>', 'folder:<gone>', 'github:some-org'])
  const before = s.list()
  const exec = standInExec()
  const a = await sourcesPrune(exec, { ...form(s.cpi), flags: { at: s.cpi, 'dry-run': true } })
  const list = `${s.real}/haicc/sources.list`
  t.is(a.message, `Dry run: 1 folder gone, ${s.real}/gone, would be taken off ${list}; 1 kept, nothing pruned.`)
  t.alike(a.attachments[0].value, { list, gone: [`${s.real}/gone`], kept: 1 })
  t.alike(exec.entries.map(e => [e.level, e.event]), [['verbose', 'read'], ['info', 'dryRun']])
  t.alike([s.calls(), s.list()], [[], before], 'haicc not called, the list as it was')
})

hook('removed after', () => { for (const d of dirs) rmSync(d, { recursive: true, force: true }) })
