# Ledger - loop engine
**Spec:** `doc/specs/2026-12-02-gh-191-one-worktree-removal-mechanism.md`
base: 0bb600070e4b9c9c56821f84041ade82008dd348
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 5ef78be464e96e46e21e0a6227c9e088f2f3a40e

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 120 node --test scripts/wave-review.test.mjs; 18 passed, 1 failed; isolated repair still removes the base directly after reporting the delta |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
