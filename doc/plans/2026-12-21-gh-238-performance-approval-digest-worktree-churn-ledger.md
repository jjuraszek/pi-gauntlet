# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-238-performance-approval-digest-worktree-churn.md`
base: 900a21b9a3a06b68bffa5140b95e9b4bc58d7975
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 6040ffb53662f0847fe151754c659669b84c4e5b

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 180 node --test src/bins/gauntlet-performance-replay.test.mjs; 15 passed, 3 failed; approval digest changed after worktree addition, worktree removal and background telemetry despite unchanged selected cases |
| 2 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
