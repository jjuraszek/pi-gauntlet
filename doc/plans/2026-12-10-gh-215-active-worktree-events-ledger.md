# Ledger - loop engine
**Spec:** `doc/specs/2026-12-10-gh-215-active-worktree-events.md`
base: 9f742fa4c5389afd65039994eafee7b31359f975
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 3 | home | a332597760526f29d76e585d73062bf3b8e893ca

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | cut | 0 | deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events |
| 2 | cut | 0 | deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events |
| 3 | done | 1 | timeout -k 30 60 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/active-worktree.test.ts; 5 passed; 0 failed |
| 4 | cut | 0 | deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 3
row 3 done | Added active-worktree event publishing in extensions/lib/active-worktree.ts and checkout helpers wired into phase-tracker so headless zero-listener runs complete cleanly. | Reuse resolveActiveCheckout/resolvePrimaryCheckout in extensions/lib/checkout.ts and registerActiveWorktree/WORKTREE_EVENT_CHANNEL in extensions/lib/active-worktree.ts.
amended | 1 item(s) | Defer Step 4 bind when provisioning for resume
