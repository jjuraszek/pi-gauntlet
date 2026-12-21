# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-241-rules-over-neighbors.md`
base: c76a2cdb29dff2be30419bbc46564471ab362a03
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 4faca9874f4f22a39bfa5fe2294685472c27731c

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 60 node --test extensions/lib/rules-walk.test.ts; 1 failed: extensions/lib/rules-walk.ts does not exist |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
