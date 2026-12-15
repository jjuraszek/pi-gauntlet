# Ledger - loop engine
**Spec:** `doc/specs/2026-12-15-gh-222-candidate-model-role-replay.md`
base: 304fe034e0a3c9a21d17466fe65db6290efffea4
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 2b3b78ad12a5a9469b53a035255dc54f4d0aa4ca

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 60 node --test extensions/lib/replay-snapshots.test.ts; 1 failed because extensions/lib/replay-snapshots.ts does not exist |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
