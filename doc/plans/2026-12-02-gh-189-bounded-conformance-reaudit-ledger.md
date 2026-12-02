# Ledger - loop engine
**Spec:** `doc/specs/2026-12-02-gh-189-bounded-conformance-reaudit.md`
base: 266340dea6e72ab6eb193438256373dba02c33cd
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 5f3e3bce43462082e3c6882f32e5ed9abdc158db

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | done | 0 | timeout -k 30 60 node --test eval/conformance-reviewer/stage-exclusion.test.mjs; 2 passed, 0 failed; mixed-row records show both replay models covered both in-scope requirements with diff evidence |

## Decisions
row 0 done | seeded 1 rows, closed 1 on baseline | row 1
