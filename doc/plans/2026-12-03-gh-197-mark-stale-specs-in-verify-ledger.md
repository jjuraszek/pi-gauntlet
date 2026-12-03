# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-197-mark-stale-specs-in-verify.md`
base: 996a62a60a96ccf58399ab38b285afc46f20d577
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 3699d630f2d0a37a7a382ae84dc20df2308caea5

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 30 node --test bin/gauntlet-spec-marks.test.mjs; 1 failed; mark writer bin is missing |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; 39 passed, 1 failed; index rejects --phrase with usage exit 1 |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |
| 10 | open | 0 | |
| 11 | open | 0 | |
| 12 | open | 0 | |
| 13 | open | 0 | |
| 14 | open | 0 | |

## Decisions
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
