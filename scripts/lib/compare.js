// Two bundles compared, file by file: what the second adds, removes and
// changes against the first (the files a filter leaves out not compared),
// and whether their resolutions differ.
//   compare(a, b, { skip }) -> { added, removed, changed, resolutions }
export function compare (a, b, { skip = () => false } = {}) {
  const keys = x => Object.keys(x.files).filter(k => !skip(k))
  const ka = new Set(keys(a))
  const kb = new Set(keys(b))
  return {
    added: [...kb].filter(k => !ka.has(k)).sort(),
    removed: [...ka].filter(k => !kb.has(k)).sort(),
    changed: [...kb].filter(k => ka.has(k) && Buffer.compare(a.read(k), b.read(k)) !== 0).sort(),
    resolutions: JSON.stringify(a.resolutions) !== JSON.stringify(b.resolutions)
  }
}
