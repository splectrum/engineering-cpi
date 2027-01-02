// The release sign-off (a release's sign-off, model-release/steps.md), local,
// in a release's layer, after the package's integrate.js, on haicc's Bare:
// signoff.integration, its commit the signed-off one, written into the
// package's repository with the full report from workspace/, in one commit,
// pushed, in local's own copy (lib/signoff.js). It decides nothing from
// what integrate found: its line is reached when integrate did not fail or
// the task leader has resolved its failure (docs/execution/layers.md,
// "`task/release-<label>`").
//   the signed-off commit: the layer's base (lib/signoff.js's releaseStill),
//     never the package's main as it is then; a later signoff.package
//     there a finding; its signoff.integration there at a later commit,
//     another release's, stops it
//   no full report in the workspace: stopped; but a package with no bundle
//     (no modules/: base-linux-haicc, an installer), its sign-off alone
//   its signoff.integration at that commit already: already, nothing written
// --dry-run first: everything but the push, local's copy then back to
// origin/main. Run from the layer's root. haiccing's packages only.
//   bare <cpi>/scripts/release-signoff.js <org>/<package> [--dry-run] [--step=<label>]
import { existsSync } from 'bare-fs'
import { git, inLayer, fail, refuse } from './lib/run.js'
import { logRun } from './lib/log.js'
import { pushSignoff, releaseStill } from './lib/signoff.js'

const { args, started, finding, findings } = logRun('cpi/task/release-signoff')
const name = args.find(a => !a.startsWith('--'))
const dry = args.includes('--dry-run')
if (!name || !/^haiccing\/[a-z0-9-]+$/.test(name)) refuse('bare <cpi>/scripts/release-signoff.js <org>/<package> [--dry-run] [--step=<label>]')
inLayer()
started()
const ws = `workspace/${name}`
if (!existsSync(`${ws}/package.json`)) fail(`${name}: not in the workspace (setup.js)`)

const { at, commit, integrated } = releaseStill(name, finding)
const said = more => console.log(JSON.stringify({ package: name, commit, dry, ...more, findings }))
if (integrated) said({ already: true })
else {
  const bundled = existsSync(`${ws}/modules`)
  if (bundled && !existsSync(`${ws}/test-reports/full/full.json`)) fail(`${name}: no full report in the workspace (integrate.js)`)
  const label = git('symbolic-ref', '--short', 'HEAD').slice('task/'.length)
  const date = new Date().toISOString().slice(0, 10)
  said({ already: false, signoff: pushSignoff({ at, key: 'integration', value: { date, commit }, message: `${label}: signoff.integration, ${commit}`, dry, report: bundled ? ws : null }) })
}
