# Ledger - loop engine
**Spec:** `doc/specs/2026-12-22-check-delivery-menu-template.md`
base: 3c2a1689b552f6d6392ae8f1750d33880aff4ba9
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 1cfe4521c1b411e89954987db2246676f9ddd91b

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 30 node --test scripts/gate-contract-lint.test.mjs; 14 passed, 2 failed; bare and merged numbered menus each produced zero diagnostics instead of one |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | 1
