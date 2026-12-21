# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-249-node-skill-helpers.md`
base: b9e04db2b412976df814e016d4e43271da61478e
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | ebcb4e1a7bd354dbcae3d33c761dc38d109cc060

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 30 node --test scripts/node-skill-helpers-contracts.test.mjs; 1 passed; 0 failed |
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
row 1 done | Set Node >=24.15.0 as the repository default for bundled helpers while preserving the generic Python default. | Follow the # forge-skill block in .pi/gauntlet.md for helper placement, builds and tests.
