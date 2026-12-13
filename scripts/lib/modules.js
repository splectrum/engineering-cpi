// Two folders compared as is (a module's copies, test.js; a carried module
// against its repository, push.js, update.js, integrate.js; a workspace
// package against its main, integrate.js): base-engineering-platform's
// walk and skipOurs, from its clone in sources/code/ (lib/sources.js),
// what is not the repository's left out (node_modules, .git, record, a
// top-level log).
// Imported by a script once sources/code/ is what it reads (integrate.js
// after sources.sh; push.js only with a package). The one file comparison:
//   differing(a, b) -> [path, ...], sorted: each file in one folder and not
//     the other, or in both and not equal (its link's text, its exec bit
//     or, a file's, its bytes)
//   same(a, b) -> none differing
import { readFileSync } from 'bare-fs'
import { sources } from './sources.js'

const { walk, skipOurs } = await import(`${sources}/code/pear-full-square/base-engineering-platform/index.js`)

export function differing (a, b) {
  const files = d => new Map(walk(d, { skip: skipOurs }).map(f => [f.path, f]))
  const x = files(a)
  const y = files(b)
  return [...new Set([...x.keys(), ...y.keys()])].sort().filter(p => {
    const f = x.get(p)
    const g = y.get(p)
    return !(f && g && f.link === g.link && f.exec === g.exec && (f.link !== undefined || readFileSync(`${a}/${p}`).equals(readFileSync(`${b}/${p}`))))
  })
}

export const same = (a, b) => differing(a, b).length === 0
