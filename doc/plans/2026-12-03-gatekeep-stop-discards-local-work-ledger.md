# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gatekeep-stop-discards-local-work.md`
base: 7220ae5fbc7ed2a5b3b5530af1b97c4f4e26259c
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 279957fa90e7a018ccf8129602e4177d8604f7ad

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 89 passed, 0 failed; non-final stop verifies and resets the recorded checkout before shared removal |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 89 passed, 0 failed; reset and readback errors stop removal and branch deletion |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Non-final stop now verifies the PR checkout and removes eligible worktrees even with unpushed commits or tracked edits. | Reuse the reset target and checkout checks in cleanup.md and the owned checkout fixtures in course-stop-cleanup/case.md.
row 8 done | Reset and readback failures now report which operation failed and stop before removing the worktree or deleting its branch. | Use the verified reset in cleanup.md as the prerequisite for removal and branch handling.
