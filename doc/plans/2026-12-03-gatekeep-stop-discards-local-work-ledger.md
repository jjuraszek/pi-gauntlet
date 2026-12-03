# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gatekeep-stop-discards-local-work.md`
base: 7220ae5fbc7ed2a5b3b5530af1b97c4f4e26259c
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 735215f59b2c91c77949fe4b86ce31b420c267c6

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 88 passed, 1 failed; non-final stop resets only a locally rebased checkout, not every admitted checkout to the last pushed head |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
