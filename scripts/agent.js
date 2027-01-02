// An API agent's run (docs/execution/api-agents.md), local, by the
// dispatcher, from CPI's checkout: the brief on the run's branch checked,
// claude -p run read-only on the collaborator's Console sign-in, the result
// committed and pushed on the branch.
// A result is looked for first: on the branch, answered as it is; in the
// folder kept (a push refused), pushed; the agent not run in either.
//   the brief    run/brief.md at the commit given: a head of profile and
//                limit alone, then the request; checked once (briefOf)
//   the sign-in  credentials/<ANTHROPIC_PROFILE, default>.json, seen to be
//                there, never read; without it refused: Claude Code would
//                fall back to the account's plan without a word; its folder
//                made absolute, claude run in another folder than this
//   the command  the profile of this checkout's agents/ passed as JSON
//                (--restricted finds no .claude/agents), the request on
//                standard input; Claude Code's stderr dropped, never
//                shown: what it holds is not known, a credential perhaps
//   its limits   the brief's, held by Claude Code; MINUTES, held here:
//                ended, killed GRACE seconds after if it is still there;
//                an answer that came whole returned all the same
//   the result   run/result.md, whatever the outcome, written whole (under
//                another name, then renamed); the folder removed only once
//                the branch is seen to hold it, a commit or a push refused
//                keeping it
// Its answer a JSON line on stdout, { branch, outcome, cost, head }, head
// the result's commit; exit 0 a result returned, 1 none could be (why on
// stderr), 2 its usage. --dry-run: the brief and the sign-in checked,
// { branch, command } or { branch, outcome, why }, no folder made, one kept
// left as it is.
//   bare <cpi>/scripts/agent.js agent/<run> <commit> [--dry-run]
import process from 'bare-process'
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync, renameSync, rmSync } from 'bare-fs'
import { spawn } from 'bare-subprocess'
import { read, run, fail, refuse } from './lib/run.js'
import { logRun } from './lib/log.js'
import { cpi, engineering } from './lib/sources.js'

const { LABEL } = await import(`${engineering}/index.js`)

const MINUTES = 30
const GRACE = 10
const MOST = 5
const TOOLS = ['Read', 'Grep', 'Glob']
const BRIEF = 'run/brief.md'
const RESULT = 'run/result.md'

const { args, started } = logRun('cpi/plan/agent')
const dry = args.includes('--dry-run')
const [branch, commit, ...more] = args.filter(a => a !== '--dry-run')
const label = branch?.startsWith('agent/') ? branch.slice('agent/'.length) : ''
if (!LABEL.test(label) || !/^[0-9a-f]{7,40}$/.test(commit ?? '') || more.length) refuse('bare <cpi>/scripts/agent.js agent/<run> <commit> [--dry-run]')
started()

const git = (...args) => run('git', ['-C', cpi, ...args])
const folder = `${process.env.HOME}/agent-runs/${label}`
const inFolder = (...args) => run('git', ['-C', folder, ...args])
const remote = `refs/remotes/origin/${branch}`

if (!git('ls-remote', '--heads', 'origin', `refs/heads/${branch}`)) fail(`${branch}: not there`)
git('fetch', '-q', 'origin', `+refs/heads/${branch}:${remote}`)
const returned = fileAt(remote, RESULT)
if (returned !== null && !isResult(returned)) fail(`${branch}: its ${RESULT} is not of its form`)
if (returned === null && !git('rev-parse', remote).startsWith(commit)) fail(`${branch}: not at ${commit}, and no ${RESULT} on it`)

if (dry) {
  const { why, brief } = check()
  answer(why ? { branch, outcome: 'refused', why } : { branch, command: ['claude', ...commandOf(brief)] })
}
if (returned !== null) finish(returned, git('log', '-1', '--format=%H', remote, '--', RESULT))
if (!isResult(kept())) {
  removeFolder()
  git('worktree', 'add', '-q', '--force', '--force', '--detach', folder, remote)
  const checkout = git('rev-parse', '--short=7', 'HEAD')
  const text = resultText(await outcome(), checkout)
  mkdirSync(`${folder}/run`, { recursive: true })
  writeFileSync(`${folder}/${RESULT}.part`, text)
  renameSync(`${folder}/${RESULT}.part`, `${folder}/${RESULT}`)
}
const text = kept()
const blob = inFolder('hash-object', RESULT)
// Committed already where only its push was refused.
if (!holds(inFolder('rev-parse', 'HEAD'))) {
  inFolder('add', '--force', RESULT)
  inFolder('commit', '-q', '-m', `${branch}: ${headOf(text).fields.outcome}`, '--', RESULT)
}
const head = inFolder('rev-parse', 'HEAD')
inFolder('push', '-q', 'origin', `HEAD:refs/heads/${branch}`)
git('fetch', '-q', 'origin', `+refs/heads/${branch}:${remote}`)
if (!holds(remote)) fail(`${branch}: pushed, but its ${RESULT} is not on it; ${folder} kept`)
finish(text, head)

// The folder's result, '' without one; whether a commit holds that very file.
function kept () { return existsSync(`${folder}/${RESULT}`) ? readFileSync(`${folder}/${RESULT}`, 'utf8') : '' }
function holds (at) { return String(read('git', ['-C', cpi, 'rev-parse', '-q', '--verify', `${at}:${RESULT}`]).stdout).trim() === blob }
function isResult (page) { return Boolean(headOf(page)?.fields.outcome) }

function answer (value) { console.log(JSON.stringify(value)); process.exit(0) }

// The result on the branch: the folder gone, the answer given.
function finish (text, head) {
  removeFolder()
  const { outcome, cost } = headOf(text).fields
  answer({ branch, outcome, cost: cost ? Number(cost) : null, head })
}

// The folder removed: a worktree, or what is left of one.
function removeFolder () {
  if (!existsSync(folder)) return
  read('git', ['-C', cpi, 'worktree', 'remove', '--force', '--force', folder])
  rmSync(folder, { recursive: true, force: true })
}

// A file at a commit; null when it is not there.
function fileAt (at, path) {
  const r = read('git', ['-C', cpi, 'show', `${at}:${path}`])
  return r.status === 0 ? String(r.stdout) : null
}

// A page's head, its fields between two lines ---, and its text after it;
// null when it has none, a line of it is no field, or a field is twice.
function headOf (page) {
  const lines = page.split('\n')
  const end = lines.indexOf('---', 1)
  if (lines[0] !== '---' || end < 0) return null
  const pairs = lines.slice(1, end).map(l => /^([a-z]+):(?: (.*))?$/.exec(l))
  if (pairs.includes(null) || new Set(pairs.map(p => p[1])).size !== pairs.length) return null
  return { fields: Object.fromEntries(pairs.map(([, k, v]) => [k, v ?? ''])), text: lines.slice(end + 1).join('\n') }
}

// The brief and the sign-in, checked: { why } refused, or { brief, env }.
function check () {
  const brief = briefOf(fileAt(commit, BRIEF))
  if (brief.why) return brief
  const name = process.env.ANTHROPIC_PROFILE || 'default'
  const given = process.env.ANTHROPIC_CONFIG_DIR || `${process.env.HOME}/.config/anthropic`
  const config = given.startsWith('/') ? given : `${process.cwd()}/${given}`
  if (!existsSync(`${config}/credentials/${name}.json`)) return { why: `no Console sign-in: credentials/${name}.json is not there` }
  const env = { ...process.env, ANTHROPIC_PROFILE: name, ANTHROPIC_CONFIG_DIR: config }
  for (const other of ['ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'CLAUDE_CODE_OAUTH_TOKEN']) delete env[other]
  return { brief, env }
}

function briefOf (page) {
  if (page === null) return { why: `no ${BRIEF} at ${commit}` }
  const head = headOf(page)
  if (!head) return { why: `${BRIEF}: no head of its form` }
  const { profile, limit, ...others } = head.fields
  if (Object.keys(others).length) return { why: `${BRIEF}: another field: ${Object.keys(others).join(', ')}` }
  if (!profile) return { why: `${BRIEF}: no profile` }
  if (!readdirSync(`${cpi}/agents`).filter(f => f !== 'README.md').includes(`${profile}.md`)) return { why: `${BRIEF}: no such profile in agents/: ${profile}` }
  if (!limit) return { why: `${BRIEF}: no limit` }
  if (!/^\d+(\.\d+)?$/.test(limit) || Number(limit) <= 0 || Number(limit) > MOST) return { why: `${BRIEF}: limit not above 0 and at most ${MOST}: ${limit}` }
  if (!head.text.trim()) return { why: `${BRIEF}: no request` }
  return { profile, limit, request: head.text }
}

function commandOf ({ profile, limit }) {
  const { fields: { description, model }, text } = headOf(readFileSync(`${cpi}/agents/${profile}.md`, 'utf8'))
  return [
    '-p', '--restricted',
    '--agents', JSON.stringify({ [profile]: { description, prompt: text.trim(), tools: TOOLS, model } }),
    '--agent', profile,
    '--tools', TOOLS.join(','), '--allowedTools', TOOLS.join(','),
    '--permission-mode', 'dontAsk', '--strict-mcp-config', '--no-session-persistence',
    '--max-budget-usd', limit, '--output-format', 'json', '--add-dir', cpi
  ]
}

// What happened: { outcome, said (claude's answer, if any), text }.
async function outcome () {
  const { why, brief, env } = check()
  if (why) return { outcome: 'refused', text: why }
  const { late, status, stdout } = await claude(commandOf(brief), env, brief.request)
  const said = saidIn(stdout)
  if (said?.subtype === 'success' && !said.is_error) return { outcome: 'done', said, text: said.result }
  if (late) return { outcome: 'time-limit', said, text: `Ended by the script at its time limit, ${MINUTES} minutes.` }
  if (!said) return { outcome: 'failed', text: `Claude Code gave no result: ${status === null ? 'not started, or ended by a signal' : `exit ${status}`}.` }
  return {
    outcome: said.subtype === 'error_max_budget_usd' ? 'cost-limit' : 'failed',
    said,
    text: said.result || said.errors?.join('\n') || `Claude Code failed: ${said.subtype}.`
  }
}

// claude run in the folder, its stdout read as it comes: { late, status,
// stdout }, late ended at the time limit with no answer come yet. Over once
// its output is closed, or GRACE seconds after its exit or its end at the
// limit, whatever still holds it.
function claude (args, env, request) {
  return new Promise(resolve => {
    let child
    try {
      child = spawn('claude', args, { cwd: folder, env, stdio: ['pipe', 'pipe', 'ignore'] })
    } catch { return resolve({ late: false, status: null, stdout: '' }) }
    const chunks = []
    let late = false
    let grace
    const output = () => String(Buffer.concat(chunks))
    const end = () => {
      clearTimeout(limit)
      clearTimeout(grace)
      resolve({ late, status: child.exitCode, stdout: output() })
    }
    const settle = () => {
      clearTimeout(limit)
      grace ??= setTimeout(() => { child.kill('SIGKILL'); end() }, GRACE * 1000)
    }
    const limit = setTimeout(() => {
      late = !saidIn(output())
      child.kill('SIGTERM')
      settle()
    }, MINUTES * 60 * 1000)
    child.stdout.on('data', chunk => chunks.push(chunk))
    child.on('exit', settle)
    child.on('close', end)
    child.stdin.on('error', () => {}) // ended before it read the request: its exit says it
    child.stdin.end(request)
  })
}

// Claude Code's answer: its JSON, or the last entry of it where a list;
// null without one.
function saidIn (stdout) {
  try {
    const json = JSON.parse(stdout)
    const said = Array.isArray(json) ? json.at(-1) : json
    return said?.type === 'result' ? said : null
  } catch { return null }
}

// run/result.md; the model the one that wrote the most of the answer.
function resultText ({ outcome, said, text }, checkout) {
  const models = Object.entries(said?.modelUsage ?? {}).sort(([, a], [, b]) => b.outputTokens - a.outputTokens)
  const head = {
    outcome,
    cost: said?.total_cost_usd,
    time: said?.duration_ms === undefined ? undefined : Math.round(said.duration_ms / 1000),
    model: models[0]?.[0],
    cpi: checkout
  }
  const lines = Object.entries(head).map(([k, v]) => v === undefined ? `${k}:` : `${k}: ${v}`)
  return ['---', ...lines, '---', text].join('\n').replace(/\n?$/, '\n')
}
