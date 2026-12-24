// agent.js on a scratch CPI (cpi.js's, a repository of its own with CPI's
// agents/, a bare one its origin), HOME, the sign-in's folder and TMPDIR
// scratch too; no network, nothing paid for. claude is a stand-in, first
// and only on a PATH of links to the few tools git and it need, so the real
// one is never reached: it records its arguments, environment, folder and
// request, a line a call, then does what the test's behave file says.
// The command as built, by a run and by --dry-run; each refusal returned on
// the branch, nothing run; a success, its answer a list too; a failure, one
// without an answer, the cost limit (its answer as Claude Code 2.1.358
// gives it, tried), the time limit (agent.js's two limits shortened in the
// scratch copy, a stand-in that will not end); a branch not there, or not
// at its commit, or its result not of its form; a commit or a push refused,
// or a push the branch does not show, the folder kept, the run again pushing
// it, the agent run once; git's settings hiding the result, committed all
// the same; a folder without a result, or with a part of one, made again, a
// locked one too; an answer that came whole returned where claude hangs
// after it or its output stays held; no credential in a commit, an output,
// the command or a temporary folder.
// Exit 0 passed, 1 not, each failure a line.
//   bare test/agent.test.js   (from scripts/)
import process from 'bare-process'
import { writeFileSync, readFileSync, existsSync, mkdtempSync, rmSync, mkdirSync, symlinkSync, readdirSync, realpathSync } from 'bare-fs'
import { spawnSync } from 'bare-subprocess'
import { scratchCpi } from './cpi.js'

const failures = []
const fail = why => failures.push(why)
const eq = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) fail(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`) }

const root = realpathSync(mkdtempSync(`${process.env.TMPDIR || '/tmp'}/agent-test-`))
const bin = `${root}/bin`
const rec = `${root}/rec`
const home = `${root}/home`
const config = `${root}/config`
const origin = `${root}/origin.git`
const SECRET = 'SECRET-never-shown'
const env = {
  PATH: bin,
  HOME: home,
  TMPDIR: `${root}/tmp`,
  ANTHROPIC_CONFIG_DIR: config,
  ANTHROPIC_API_KEY: `${SECRET}-key`,
  ANTHROPIC_AUTH_TOKEN: `${SECRET}-token`,
  CLAUDE_CODE_OAUTH_TOKEN: `${SECRET}-oauth`,
  GIT_AUTHOR_NAME: 'test',
  GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'test',
  GIT_COMMITTER_EMAIL: 'test@example.invalid'
}
const sh = (cwd, cmd, args) => {
  const r = spawnSync(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] })
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(' ')}: ${String(r.stderr).trim()}`)
  return String(r.stdout).trim()
}
const git = (cwd, ...args) => sh(cwd, 'git', args)
const said = []

try {
  for (const d of [bin, rec, home, `${root}/tmp`, `${config}/credentials`]) mkdirSync(d, { recursive: true })
  for (const t of ['git', 'sh', 'env', 'cat', 'sleep']) symlinkSync(String(spawnSync('sh', ['-c', `command -v ${t}`]).stdout).trim(), `${bin}/${t}`)
  const signIn = `${config}/credentials/default.json`
  writeFileSync(signIn, `${SECRET}-file\n`)
  writeFileSync(`${bin}/claude`, `#!/bin/sh
for a; do printf '%s\\0' "$a"; done > "${rec}/args"
env -0 > "${rec}/env"
pwd > "${rec}/cwd"
echo run >> "${rec}/calls"
. "${rec}/behave"
`)
  spawnSync('chmod', ['+x', `${bin}/claude`])
  const behave = text => writeFileSync(`${rec}/behave`, `${text}\n`)
  // Its answer, given after the request is read whole.
  const answers = value => { writeFileSync(`${rec}/answer`, JSON.stringify(value)); behave(`cat > "${rec}/request"; cat "${rec}/answer"${value.is_error ? '; exit 1' : ''}`) }
  const calls = () => existsSync(`${rec}/calls`) ? readFileSync(`${rec}/calls`, 'utf8').trim().split('\n').length : 0
  const recorded = f => readFileSync(`${rec}/${f}`, 'utf8').split('\0').slice(0, -1)

  const cpi = scratchCpi(`${root}/cpi`)
  sh(root, '/bin/cp', ['-a', new URL('../../agents', import.meta.url).pathname, `${cpi}/agents`])
  writeFileSync(`${cpi}/.gitignore`, 'sources/\nscripts/\n')
  git(root, 'init', '-q', '--bare', '-b', 'main', origin)
  git(cpi, 'init', '-q', '-b', 'main')
  git(cpi, 'remote', 'add', 'origin', origin)
  git(cpi, 'add', '-A')
  git(cpi, 'commit', '-q', '-m', 'main')
  git(cpi, 'push', '-q', 'origin', 'main')
  const main = git(cpi, 'rev-parse', '--short=7', 'HEAD')

  // A run's branch, made in a clone of its own (cloud's); its commit.
  const work = `${root}/work`
  git(root, 'clone', '-q', origin, work)
  const branched = (run, brief, beside = true) => {
    git(work, 'checkout', '-q', '-B', `agent/${run}`, 'origin/main')
    if (beside) mkdirSync(`${work}/run`, { recursive: true })
    if (beside) writeFileSync(`${work}/run/beside.md`, 'beside the brief\n')
    if (brief !== null) writeFileSync(`${work}/run/brief.md`, brief)
    git(work, 'add', '-A')
    git(work, 'commit', '-q', '--allow-empty', '-m', 'brief')
    git(work, 'push', '-q', 'origin', `agent/${run}`)
    return git(work, 'rev-parse', 'HEAD')
  }
  const BRIEF = '---\nprofile: plan-reviewer\nlimit: 2.5\n---\nReview the plan.\n\n---\nEnd with SIGNED OFF.\n'
  const agent = (args, given = {}) => {
    const r = spawnSync(process.execPath, [`${cpi}/scripts/agent.js`, ...args], { cwd: cpi, env: { ...env, ...given }, stdio: ['ignore', 'pipe', 'pipe'] })
    const out = String(r.stdout)
    said.push(out, String(r.stderr))
    return { status: r.status, json: out.trim() ? JSON.parse(out) : null, err: String(r.stderr).trim() }
  }
  const head = run => git(origin, 'rev-parse', `agent/${run}`)
  const folder = run => `${home}/agent-runs/${run}`
  // The result on the branch: its head's lines, its text.
  const result = run => {
    const lines = `${git(origin, 'show', `agent/${run}:run/result.md`)}\n`.split('\n')
    const end = lines.indexOf('---', 1)
    return { head: lines.slice(1, end), text: lines.slice(end + 1).join('\n') }
  }
  const returned = (what, run, commit, r, outcome, cost) => {
    eq(`${what}: its answer`, [r.status, r.json, r.err], [0, { branch: `agent/${run}`, outcome, cost, head: head(run) }, ''])
    eq(`${what}: one commit on the brief's, the result alone`, [git(origin, 'rev-parse', `agent/${run}^`), git(origin, 'diff', '--name-only', commit, `agent/${run}`)], [commit, 'run/result.md'])
    eq(`${what}: the folder gone`, [existsSync(folder(run)), git(cpi, 'worktree', 'list').split('\n').length], [false, 1])
  }
  const DONE = { type: 'result', subtype: 'success', is_error: false, result: '# Review\n\n---\nSIGNED OFF', total_cost_usd: 0.6950302, duration_ms: 113600, modelUsage: { 'claude-small': { outputTokens: 3 }, 'claude-opus-5-6': { outputTokens: 400 } } }

  // A success: the command, its environment, its folder, its request.
  answers(DONE)
  const one = branched('one', BRIEF)
  const dry = agent(['agent/one', one, '--dry-run'])
  eq('--dry-run: nothing run, no folder, nothing pushed', [dry.status, Object.keys(dry.json), calls(), existsSync(`${home}/agent-runs`), head('one')], [0, ['branch', 'command'], 0, false, one])
  let r = agent(['agent/one', one.slice(0, 7)])
  returned('a success', 'one', one, r, 'done', 0.6950302)
  eq('a success: the result', result('one'), { head: ['outcome: done', 'cost: 0.6950302', 'time: 114', 'model: claude-opus-5-6', `cpi: ${main}`], text: '# Review\n\n---\nSIGNED OFF\n' })
  const command = recorded('args')
  eq('--dry-run: the command as run', dry.json.command, ['claude', ...command])
  const page = readFileSync(`${cpi}/agents/plan-reviewer.md`, 'utf8')
  const agents = JSON.parse(command[3])
  eq('the command', command.toSpliced(3, 1), ['-p', '--restricted', '--agents', '--agent', 'plan-reviewer', '--tools', 'Read,Grep,Glob', '--allowedTools', 'Read,Grep,Glob', '--permission-mode', 'dontAsk', '--strict-mcp-config', '--no-session-persistence', '--max-budget-usd', '2.5', '--output-format', 'json', '--add-dir', cpi])
  eq('the profile: its name, tools and model', [Object.keys(agents), agents['plan-reviewer'].tools, agents['plan-reviewer'].model], [['plan-reviewer'], ['Read', 'Grep', 'Glob'], 'opus'])
  eq('the profile: its description and text the page\'s', [page.includes(`\ndescription: ${agents['plan-reviewer'].description}\n`), page.endsWith(`---\n\n${agents['plan-reviewer'].prompt}\n`)], [true, true])
  eq('its folder', readFileSync(`${rec}/cwd`, 'utf8').trim(), folder('one'))
  eq('its request', readFileSync(`${rec}/request`, 'utf8'), 'Review the plan.\n\n---\nEnd with SIGNED OFF.\n')
  const credentials = () => recorded('env').filter(l => /^(ANTHROPIC|CLAUDE)_/.test(l)).sort()
  eq('its sign-in, the other credentials taken out', credentials(), [`ANTHROPIC_CONFIG_DIR=${config}`, 'ANTHROPIC_PROFILE=default'])

  // Run again: the result on the branch answered, the agent not run.
  r = agent(['agent/one', one])
  returned('run again', 'one', one, r, 'done', 0.6950302)
  eq('run again: the agent run once', calls(), 1)

  // Another profile, its model; another sign-in, in the default place; the
  // answer a list.
  answers([{ type: 'system' }, DONE])
  const two = branched('two', BRIEF.replace('plan-reviewer', 'dispatcher').replace('2.5', '5'))
  mkdirSync(`${home}/.config/anthropic/credentials`, { recursive: true })
  writeFileSync(`${home}/.config/anthropic/credentials/other.json`, `${SECRET}-other\n`)
  r = agent(['agent/two', two], { ANTHROPIC_CONFIG_DIR: '', ANTHROPIC_PROFILE: 'other' })
  returned('a list, another sign-in', 'two', two, r, 'done', 0.6950302)
  eq('another profile\'s model', JSON.parse(recorded('args')[3]).dispatcher.model, 'sonnet')
  eq('another sign-in', credentials(), [`ANTHROPIC_CONFIG_DIR=${home}/.config/anthropic`, 'ANTHROPIC_PROFILE=other'])

  const near = branched('near', BRIEF)
  returned('a relative sign-in folder', 'near', near, agent(['agent/near', near], { ANTHROPIC_CONFIG_DIR: '../config' }), 'done', 0.6950302)
  eq('a relative sign-in folder: absolute for claude', credentials(), [`ANTHROPIC_CONFIG_DIR=${cpi}/../config`, 'ANTHROPIC_PROFILE=default'])

  // The checkout moved on while the agent ran: the commit it began on.
  behave(`cat > "${rec}/request"; git -C "${cpi}" commit -q --allow-empty -m moved; cat "${rec}/answer"`)
  const on = branched('on', BRIEF)
  returned('the checkout moved on', 'on', on, agent(['agent/on', on]), 'done', 0.6950302)
  eq('the checkout moved on: cpi', [result('on').head.at(-1), git(cpi, 'rev-parse', '--short=7', 'HEAD^')], [`cpi: ${main}`, main])
  git(cpi, 'reset', '-q', '--soft', 'HEAD^')

  // Each refusal: said by --dry-run, returned on the branch, nothing run.
  const before = calls()
  const refused = (what, run, brief, why, given) => {
    const commit = branched(run, brief)
    const dry = agent([`agent/${run}`, commit, '--dry-run'], given)
    eq(`${what}: --dry-run`, [dry.status, { ...dry.json, why: dry.json?.why?.includes(why) || dry.json?.why }, existsSync(folder(run)), head(run)], [0, { branch: `agent/${run}`, outcome: 'refused', why: true }, false, commit])
    returned(what, run, commit, agent([`agent/${run}`, commit], given), 'refused', null)
    eq(`${what}: the result`, result(run), { head: ['outcome: refused', 'cost:', 'time:', 'model:', `cpi: ${main}`], text: `${dry.json?.why}\n` })
  }
  refused('no brief', 'r-none', null, 'no run/brief.md')
  const bare = branched('bare', null, false)
  returned('no run/ on the branch', 'bare', bare, agent(['agent/bare', bare]), 'refused', null)
  refused('no head', 'r-head', 'Review the plan.\n', 'no head')
  refused('a line no field', 'r-line', BRIEF.replace('limit', '- limit'), 'no head')
  refused('a field twice', 'r-twice', BRIEF.replace('limit: 2.5', 'limit: 2.5\nlimit: 1'), 'no head')
  refused('no limit', 'r-limit', BRIEF.replace('limit: 2.5\n', ''), 'no limit')
  refused('a limit above 5', 'r-above', BRIEF.replace('2.5', '5.01'), 'limit not above 0')
  refused('a limit of 0', 'r-zero', BRIEF.replace('2.5', '0'), 'limit not above 0')
  refused('a limit no number', 'r-word', BRIEF.replace('2.5', '$2'), 'limit not above 0')
  refused('no profile', 'r-profile', BRIEF.replace('profile: plan-reviewer\n', ''), 'no profile')
  refused('a profile not in agents/', 'r-other', BRIEF.replace('plan-reviewer', 'other'), 'no such profile in agents/: other')
  refused('a profile outside agents/', 'r-path', BRIEF.replace('plan-reviewer', '../agents/reviewer'), 'no such profile')
  refused('agents/\'s README', 'r-readme', BRIEF.replace('plan-reviewer', 'README'), 'no such profile')
  refused('another field', 'r-field', BRIEF.replace('limit', 'tools: Bash\nlimit'), 'another field: tools')
  refused('no request', 'r-request', '---\nprofile: plan-reviewer\nlimit: 1\n---\n\n', 'no request')
  refused('no sign-in', 'r-sign', BRIEF, 'no Console sign-in', { ANTHROPIC_PROFILE: 'absent' })
  eq('the refusals: nothing run', calls(), before)

  // A failure Claude Code tells, one it does not, the cost limit.
  answers({ ...DONE, is_error: true, result: 'API Error: 500', total_cost_usd: 0.01, duration_ms: 900 })
  const failed = branched('failed', BRIEF)
  returned('a failure', 'failed', failed, agent(['agent/failed', failed]), 'failed', 0.01)
  eq('a failure: the result', [result('failed').head[0], result('failed').text], ['outcome: failed', 'API Error: 500\n'])
  behave(`echo "${SECRET}-stderr" >&2; echo "not an answer"; exit 3`)
  const silent = branched('silent', BRIEF)
  returned('no answer', 'silent', silent, agent(['agent/silent', silent]), 'failed', null)
  eq('no answer: the result', result('silent'), { head: ['outcome: failed', 'cost:', 'time:', 'model:', `cpi: ${main}`], text: 'Claude Code gave no result: exit 3.\n' })
  for (const [i, json] of ['5', 'null', '[]', '{}'].entries()) {
    behave(`echo '${json}'`)
    const other = branched(`json-${i}`, BRIEF)
    returned(`JSON no answer, ${json}`, `json-${i}`, other, agent([`agent/json-${i}`, other]), 'failed', null)
    eq(`JSON no answer, ${json}: the result`, result(`json-${i}`).text, 'Claude Code gave no result: exit 0.\n')
  }
  const LIMITED = { type: 'result', subtype: 'error_max_budget_usd', is_error: true, terminal_reason: 'budget_exhausted', errors: ['Reached maximum budget ($2.5)'], total_cost_usd: 2.51, duration_ms: 60400, modelUsage: { 'claude-opus-5-6': { outputTokens: 9 } } }
  answers(LIMITED)
  const cost = branched('cost', BRIEF)
  returned('the cost limit', 'cost', cost, agent(['agent/cost', cost]), 'cost-limit', 2.51)
  eq('the cost limit: the result', result('cost'), { head: ['outcome: cost-limit', 'cost: 2.51', 'time: 60', 'model: claude-opus-5-6', `cpi: ${main}`], text: 'Reached maximum budget ($2.5)\n' })

  // Not returned: exit 1, nothing run, no folder.
  const ran = calls()
  r = agent(['agent/absent', one])
  eq('a branch not there', [r.status, r.json, r.err], [1, null, 'agent/absent: not there'])
  const moved = branched('moved', BRIEF)
  r = agent(['agent/moved', one])
  eq('a branch not at its commit', [r.status, r.json, r.err], [1, null, `agent/moved: not at ${one}, and no run/result.md on it`])
  eq('not returned: nothing run or left', [calls(), existsSync(folder('moved')), head('moved')], [ran, false, moved])
  for (const args of [[], ['agent/one'], ['one', one], ['agent/Bad_Label', one], ['agent/one', 'main'], ['agent/one', one, '--other']]) eq(`usage: ${args.join(' ')}`, agent(args).status, 2)

  // A push refused: the folder kept, whole, --dry-run leaving it; again
  // refused; then pushed; the agent run once.
  answers(DONE)
  const kept = branched('kept', BRIEF)
  const hook = `${origin}/hooks/pre-receive`
  mkdirSync(`${origin}/hooks`, { recursive: true })
  writeFileSync(hook, '#!/bin/sh\necho no >&2\nexit 1\n')
  spawnSync('chmod', ['+x', hook])
  for (const time of ['a push refused', 'refused again']) {
    r = agent(['agent/kept', kept])
    eq(`${time}: exit 1, said, the folder kept`, [r.status, r.json, r.err.includes('push'), existsSync(`${folder('kept')}/run/result.md`), head('kept'), calls()], [1, null, true, true, kept, ran + 1])
  }
  rmSync(hook)
  r = agent(['agent/kept', kept, '--dry-run'])
  eq('--dry-run, a folder kept: left', [r.status, Object.keys(r.json), existsSync(`${folder('kept')}/run/result.md`), head('kept')], [0, ['branch', 'command'], true, kept])
  returned('pushed by the run again', 'kept', kept, agent(['agent/kept', kept]), 'done', 0.6950302)
  eq('pushed by the run again: the agent run once', calls(), ran + 1)

  // A commit refused: the same.
  const local = `${cpi}/.git/hooks/pre-commit`
  mkdirSync(`${cpi}/.git/hooks`, { recursive: true })
  writeFileSync(local, '#!/bin/sh\nexit 1\n')
  spawnSync('chmod', ['+x', local])
  const uncommitted = branched('uncommitted', BRIEF)
  r = agent(['agent/uncommitted', uncommitted])
  eq('a commit refused: exit 1, said, the folder kept', [r.status, r.json, r.err.includes('commit'), existsSync(`${folder('uncommitted')}/run/result.md`), head('uncommitted')], [1, null, true, true, uncommitted])
  rmSync(local)
  returned('committed by the run again', 'uncommitted', uncommitted, agent(['agent/uncommitted', uncommitted]), 'done', 0.6950302)
  eq('committed by the run again: the agent run once', calls(), ran + 2)

  // git's own settings hiding the result: committed all the same.
  const hidden = branched('hidden', BRIEF)
  git(cpi, 'config', 'status.showUntrackedFiles', 'no')
  returned('untracked files not shown', 'hidden', hidden, agent(['agent/hidden', hidden]), 'done', 0.6950302)
  git(cpi, 'config', '--unset', 'status.showUntrackedFiles')
  const ignored = branched('ignored', BRIEF)
  writeFileSync(`${root}/ignore`, 'result.md\n')
  git(cpi, 'config', 'core.excludesFile', `${root}/ignore`)
  returned('the result ignored', 'ignored', ignored, agent(['agent/ignored', ignored]), 'done', 0.6950302)
  git(cpi, 'config', '--unset', 'core.excludesFile')

  // A push taken, the branch without the result all the same: the folder kept.
  const undone = branched('undone', BRIEF)
  const after = `${origin}/hooks/post-receive`
  writeFileSync(after, `#!/bin/sh\ngit update-ref refs/heads/agent/undone ${undone}\n`)
  spawnSync('chmod', ['+x', after])
  r = agent(['agent/undone', undone])
  eq('pushed, not on the branch: exit 1, said, the folder kept', [r.status, r.json, r.err.includes('is not on it'), existsSync(`${folder('undone')}/run/result.md`)], [1, null, true, true])
  rmSync(after)
  returned('pushed, not on the branch: the run again', 'undone', undone, agent(['agent/undone', undone]), 'done', 0.6950302)

  // A result not of its form: on the branch, said, the folder untouched.
  git(work, 'checkout', '-q', '-B', 'agent/odd', 'origin/main')
  mkdirSync(`${work}/run`, { recursive: true })
  writeFileSync(`${work}/run/result.md`, 'no head\n')
  git(work, 'add', '-A')
  git(work, 'commit', '-q', '-m', 'odd')
  git(work, 'push', '-q', 'origin', 'agent/odd')
  mkdirSync(folder('odd'), { recursive: true })
  r = agent(['agent/odd', head('odd')])
  eq('a result not of its form on the branch', [r.status, r.json, r.err, existsSync(folder('odd'))], [1, null, 'agent/odd: its run/result.md is not of its form', true])

  // A folder a run was ended in, a worktree or not: made again, the agent run.
  const again = calls()
  const ended = branched('ended', BRIEF)
  git(cpi, 'fetch', '-q', 'origin')
  git(cpi, 'worktree', 'add', '-q', '--detach', folder('ended'), ended)
  returned('a folder without a result', 'ended', ended, agent(['agent/ended', ended]), 'done', 0.6950302)
  const left = branched('left', BRIEF)
  mkdirSync(folder('left'), { recursive: true })
  writeFileSync(`${folder('left')}/left`, '\n')
  returned('a folder no worktree', 'left', left, agent(['agent/left', left]), 'done', 0.6950302)
  for (const [i, page] of ['', '---\noutcome: do'].entries()) {
    const part = branched(`part-${i}`, BRIEF)
    mkdirSync(`${folder(`part-${i}`)}/run`, { recursive: true })
    writeFileSync(`${folder(`part-${i}`)}/run/result.md`, page)
    returned(`a folder with a part of a result, ${i}`, `part-${i}`, part, agent([`agent/part-${i}`, part]), 'done', 0.6950302)
  }
  const locked = branched('locked', BRIEF)
  git(cpi, 'fetch', '-q', 'origin')
  git(cpi, 'worktree', 'add', '-q', '--detach', '--lock', folder('locked'), locked)
  rmSync(folder('locked'), { recursive: true })
  returned('a locked worktree, its folder gone', 'locked', locked, agent(['agent/locked', locked]), 'done', 0.6950302)
  eq('a folder without a result: the agent run', calls(), again + 5)

  // The time limit: the script's own, 30 minutes, shortened in the scratch
  // copy; the stand-in not ending on SIGTERM, its output held open.
  const script = `${cpi}/scripts/agent.js`
  const source = readFileSync(script, 'utf8')
  eq('the time limit: 30 minutes', source.includes('\nconst MINUTES = 30\n'), true)
  const quick = source.replace('\nconst GRACE = 10\n', '\nconst GRACE = 1\n')
  // Before it: claude gone, its answer whole, a child holding its output.
  writeFileSync(script, quick)
  answers(DONE)
  behave(`cat "${rec}/answer"; sleep 20 &`)
  const held = branched('held', BRIEF)
  const since = Date.now()
  returned('its output held after its exit', 'held', held, agent(['agent/held', held]), 'done', 0.6950302)
  eq('its output held after its exit: not waited out', Date.now() - since < 15000, true)
  writeFileSync(script, quick.replace('\nconst MINUTES = 30\n', '\nconst MINUTES = 0.02\n'))
  behave(`trap "" TERM; echo $$ > "${rec}/pid"; sleep 20; sleep 20`)
  const late = branched('late', BRIEF)
  const start = Date.now()
  returned('the time limit', 'late', late, agent(['agent/late', late]), 'time-limit', null)
  eq('the time limit: ended', [Date.now() - start < 15000, spawnSync('sh', ['-c', `kill -0 ${readFileSync(`${rec}/pid`, 'utf8').trim()}`], { stdio: ['ignore', 'ignore', 'ignore'] }).status !== 0], [true, true])
  eq('the time limit: the result', result('late'), { head: ['outcome: time-limit', 'cost:', 'time:', 'model:', `cpi: ${main}`], text: 'Ended by the script at its time limit, 0.02 minutes.\n' })

  // An answer that came whole before the limit: returned, claude ended.
  for (const [what, value, outcome, cost] of [['done', DONE, 'done', 0.6950302], ['limited', LIMITED, 'cost-limit', 2.51], ['wrong', { ...DONE, is_error: true }, 'failed', 0.6950302]]) {
    answers(value)
    behave(`cat "${rec}/answer"; exec sleep 20`)
    const whole = branched(`whole-${what}`, BRIEF)
    returned(`whole, then hanging: ${outcome}`, `whole-${what}`, whole, agent([`agent/whole-${what}`, whole]), outcome, cost)
  }
  // A failure said only on being ended: the time limit's, its cost given.
  behave(`trap 'cat "${rec}/answer"; exit 1' TERM; sleep 20 > "${rec}/none" & wait`)
  const told = branched('told', BRIEF)
  returned('a failure on being ended', 'told', told, agent(['agent/told', told]), 'time-limit', 0.6950302)
  // A success come within the grace: returned.
  answers(DONE)
  behave(`trap 'cat "${rec}/answer"; exit 0' TERM; sleep 20 > "${rec}/none" & wait`)
  const lastly = branched('lastly', BRIEF)
  returned('a success on being ended', 'lastly', lastly, agent(['agent/lastly', lastly]), 'done', 0.6950302)

  // No credential: every object of the repository, every output, the last
  // command, the temporary folder empty.
  const objects = spawnSync('git', ['cat-file', '--batch-all-objects', '--batch'], { cwd: origin, env, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 })
  eq('no credential: the objects read', [objects.status, objects.stdout.includes('outcome: done')], [0, true])
  eq('no credential in a commit, an output, the command', [objects.stdout.includes(SECRET), said.join('').includes(SECRET), recorded('args').join('').includes(SECRET)], [false, false, false])
  eq('no temporary folder left', readdirSync(`${root}/tmp`), [])
} catch (err) {
  fail(err.stack ?? err.message)
} finally {
  rmSync(root, { recursive: true, force: true })
}

for (const f of failures) console.log(`not ok: ${f}`)
console.log(failures.length ? `agent: ${failures.length} failed` : 'agent: ok')
if (failures.length) Bare.exit(1)
