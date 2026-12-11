# Ledger - loop engine
**Spec:** `doc/specs/2026-12-11-gatekeep-pr-deliver-flag.md`
base: 1bb3ea217a741cae0d9ae5744bc8cd7617dca888
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 2b1ef42403def44632b1d2b87a8bc191c8388c65

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 1 passed; 0 failed |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Added auto-deliver.md adapter and SKILL.md and batch.md hooks for --deliver flag grammar and pre-fetch syntax validation | Reuse skills/gatekeep-pr/reference/auto-deliver.md and scripts/gatekeep-auto-deliver.test.mjs to test rows 2 through 8
