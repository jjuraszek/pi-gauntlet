# Ledger - loop engine
**Spec:** `doc/specs/2026-12-22-check-delivery-menu-template.md`
base: 3c2a1689b552f6d6392ae8f1750d33880aff4ba9
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 0dd495f5d9cdbf24c8b092f94a3f96a2a555bebb

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 30 node --test --experimental-test-coverage --test-coverage-include=scripts/gate-contract-lint.mjs --test-coverage-functions=100 --test-skip-pattern='inventory matches' --test-skip-pattern='second-pass delivery' scripts/gate-contract-lint.test.mjs; 11 fixture tests passed, 0 failed; 100% function coverage; live template checks remain for rows 2 and 4 |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | 1
row 1 done | The gate lint now reports each bare or merged numbered menu once with its source line and all gate IDs sharing the section. | Run node scripts/gate-contract-lint.mjs to check the live menu templates after updating them.
