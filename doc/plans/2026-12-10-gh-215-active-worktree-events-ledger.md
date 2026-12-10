# Ledger - loop engine
**Spec:** `doc/specs/2026-12-10-gh-215-active-worktree-events.md`
base: 9f742fa4c5389afd65039994eafee7b31359f975
verification: npm test
checks: commands
iterations: 0
allowance: 10
returned: none

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | cut | 0 | deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events |
| 2 | cut | 0 | deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events |
| 3 | open | 0 | |
| 4 | cut | 0 | deviates: emit one active-worktree event carrying path and branch (emitting the primary checkout and its current branch on teardown) instead of separate creation and teardown events |

## Decisions
