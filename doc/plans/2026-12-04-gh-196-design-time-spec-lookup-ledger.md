# Ledger - loop engine
**Spec:** `doc/specs/2026-12-04-gh-196-design-time-spec-lookup.md`
base: 5413881d6c8e0d8881ef40d5e2a927ebad31a1db
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 1e1d7d90b1f201ac20f2d23a8abc1912bb1b2682

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; --read exits 1 with usage instead of nominating the twelve body hits; 44 passed, 1 failed |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |
| 10 | open | 0 | |
| 11 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
