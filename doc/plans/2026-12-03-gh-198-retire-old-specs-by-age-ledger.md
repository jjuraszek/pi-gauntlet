# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-198-retire-old-specs-by-age.md`
base: 3b8b6346cc94a399bb702c4641e626f1a691c6e8
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 2eeb57400d8646f4752f85b875a9e16309e0b814

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | |
| 2 | open | 0 | |
| 3 | open | 0 | timeout -k 30 30 node --test scripts/housekeeping-spec-age.test.mjs; 1 failed: missing spec-age-list-shell block |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | take row 1 for the Delete-or-Keep age card
