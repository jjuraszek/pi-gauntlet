# Ledger - loop engine
**Spec:** `doc/specs/2026-12-11-gatekeep-pr-deliver-flag.md`
base: 1bb3ea217a741cae0d9ae5744bc8cd7617dca888
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | e2f1ad2edf948b2456ec1cca8ea3b9f3457f2be1

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 0 passed; 1 failed; ENOENT skills/gatekeep-pr/reference/auto-deliver.md |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
