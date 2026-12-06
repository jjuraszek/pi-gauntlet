# Ledger - loop engine
**Spec:** `doc/specs/2026-12-06-gh-210-home-return-admission-check.md`
base: 5518cb1b182837689a17cf6c99f0a1e448d38887
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | da82cf512bfe1aeeb05b5626f771a31100473134

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 30 node --test extensions/lib/loop-admission.test.ts; 67 passed; 0 failed |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The read-only home command compares committed ledgers and reports the admitted target decision or the first miss. | Call admitHomeReturn with two ledger texts and a tuple, or run bin/gauntlet-loop-admit.mjs home against a checkout.
