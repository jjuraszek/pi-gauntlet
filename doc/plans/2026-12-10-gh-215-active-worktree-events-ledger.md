# Ledger - loop engine
**Spec:** `doc/specs/2026-12-10-gh-215-active-worktree-events.md`
base: 9f742fa4c5389afd65039994eafee7b31359f975
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | e8a229c5ee71ec5e763adb25e9a402042a5f563e

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | cut | 0 | deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events |
| 2 | cut | 0 | deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events |
| 3 | open | 0 | timeout -k 30 60 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/active-worktree.test.ts; 0 passed; 1 failed; ERR_MODULE_NOT_FOUND for extensions/lib/active-worktree.ts |
| 4 | cut | 0 | deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 3
