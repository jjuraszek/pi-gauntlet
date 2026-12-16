# Ledger - loop engine
**Spec:** `doc/specs/2026-12-16-gh-232-partial-multi-pr-ticket-delivery.md`
base: 97ba0c72e4b75ad8eb2e6c34116810ddb036c197
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 0db7defb4b47fd56dc449df61c7262fcf7e97d9c

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 70 passed, 1 failed; ticket handling lacks the partition confirmation menu before ordinary cuts |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
