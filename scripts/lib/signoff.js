// A package's sign-off: one key of its package.json's signoff written (package,
// integration, regression), the file's layout kept, the JSON still parsing;
// and the same into a package's repository, committed and pushed.
import { readFileSync, writeFileSync } from 'bare-fs'
import { run } from './run.js'

export function writeSignoff (file, key, value) {
  const text = readFileSync(file, 'utf8')
  const at = text.search(/"signoff":\s*\{/)
  if (at < 0) throw new Error(`${file}: no signoff`)
  const head = text.slice(0, at)
  const tail = text.slice(at)
  const re = new RegExp(`("${key}":\\s*)(\\{[^}]*\\}|null)`)
  if (!re.test(tail)) throw new Error(`${file}: no signoff.${key}`)
  const line = value === null ? 'null' : `{ ${Object.entries(value).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(', ')} }`
  writeFileSync(file, head + tail.replace(re, `$1${line}`))
  JSON.parse(readFileSync(file, 'utf8'))
}

// Cloned into a scratch folder, written, committed; pushed unless dry. The
// commit it made, or null when the value was there already.
export function pushSignoff ({ repo, key, value, message, dry }) {
  const tmp = run('mktemp', ['-d'])
  run('git', ['clone', '-q', '--depth', '1', `https://github.com/${repo}`, tmp])
  writeSignoff(`${tmp}/package.json`, key, value)
  if (!run('git', ['-C', tmp, 'status', '--porcelain'])) { run('rm', ['-rf', tmp]); return null }
  run('git', ['-C', tmp, 'commit', '-q', '-am', message])
  if (!dry) run('git', ['-C', tmp, 'push', '-q', 'origin', 'HEAD:main'])
  const commit = run('git', ['-C', tmp, 'rev-parse', 'HEAD'])
  run('rm', ['-rf', tmp])
  return commit
}
