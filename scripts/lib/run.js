// A command run, its output returned; a failure printed, the script stopped.
import process from 'bare-process'
import { spawnSync } from 'bare-subprocess'

export function run (cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], ...opts })
  if (r.status !== 0) { console.error(`${cmd} ${args.join(' ')}: ${String(r.stderr).trim()}`); process.exit(1) }
  return String(r.stdout).trim()
}

export const git = (...args) => run('git', args)

// Stops unless run from a task layer's root.
export function inLayer () {
  const r = spawnSync('git', ['symbolic-ref', '--short', 'HEAD'], { stdio: ['ignore', 'pipe', 'pipe'] })
  const branch = String(r.stdout).trim()
  const steps = spawnSync('test', ['-f', 'steps.md']).status === 0
  if (!branch.startsWith('task/') || !steps) { console.error('not a task layer\'s root'); process.exit(2) }
}
