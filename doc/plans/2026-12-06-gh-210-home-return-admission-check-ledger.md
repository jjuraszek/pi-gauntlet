# Ledger - loop engine
**Spec:** `doc/specs/2026-12-06-gh-210-home-return-admission-check.md`
base: 5518cb1b182837689a17cf6c99f0a1e448d38887
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | e78dc8f41713d7ca7073797bf1806a19f37833e1

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 30 node --test extensions/lib/loop-admission.test.ts; cannot find extensions/lib/loop-admission.ts |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
