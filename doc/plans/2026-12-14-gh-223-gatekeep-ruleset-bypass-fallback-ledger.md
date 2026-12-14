# Ledger - loop engine
**Spec:** `doc/specs/2026-12-14-gh-223-gatekeep-ruleset-bypass-fallback.md`
base: 675e5be716a91a07dea49367b28e9b1aae6a8f35
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | a4b0e4f4904d41972f9412309d8c6a0c1e716919

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-bypass-pick.test.mjs scripts/gatekeep-auto-deliver.test.mjs; 12 passed, 0 failed; refusal prints the error verbatim, ends auto-delivery and refreshes without retry |
| 6 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 1 on baseline | 1
