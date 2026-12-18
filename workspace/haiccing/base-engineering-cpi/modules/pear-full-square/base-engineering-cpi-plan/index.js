// base-engineering-cpi-plan: the handlers of the protocol cpi/plan, a
// function each action of the package haiccing/base-engineering-cpi
// (README.md beside it; its handlers/mapping.json joins each action to its
// handler here); the shared code, the pages' validator, wip/'s and the
// backlog's edits, the commit and the push, base-engineering-cpi's,
// imported by its name. Every handler implements --dry-run
// (flags['dry-run']): everything but what writes or runs.
//   ENTRIES     the actions implemented here, the mapping's keys
//   external/   the handlers, fn(exec, form), each the action's name: next
//               (cpi/plan/next), add, take, pull, close (cpi/plan/add,
//               /take, /pull, /close: each committing the pages it wrote,
//               pushed to origin's main); sources (cpi/plan/sources, CPI's
//               sources/ brought to its sources list), sourcesList
//               (cpi/plan/sources-list, local's, the sources list from gh,
//               committed and pushed), sourcesPrune (cpi/plan/sources-prune,
//               haicc's source folders kept to those there), platformState
//               (cpi/plan/platform-state, the Platform State Report)
export const ENTRIES = ['cpi/plan/next', 'cpi/plan/add', 'cpi/plan/take', 'cpi/plan/pull', 'cpi/plan/close', 'cpi/plan/sources', 'cpi/plan/sources-list', 'cpi/plan/sources-prune', 'cpi/plan/platform-state']
export { next } from './external/next/index.js'
export { add } from './external/add/index.js'
export { take } from './external/take/index.js'
export { pull } from './external/pull/index.js'
export { close } from './external/close/index.js'
export { sources } from './external/sources/index.js'
export { sourcesList } from './external/sources-list/index.js'
export { sourcesPrune } from './external/sources-prune/index.js'
export { platformState } from './external/platform-state/index.js'
