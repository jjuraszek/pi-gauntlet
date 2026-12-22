# Ledger - loop engine
**Spec:** `doc/specs/2026-12-22-gh-251-telemetry-cost-attribution.md`
base: a7031b4dc3b3be64ac301d25fe6fe145b0747180
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | b3c95f6e12493ee408fea922d054e3df8f3e9c18

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 120 node --test src/bins/gauntlet-performance-rollup.test.mjs; 13 passed, 1 failed; seal missed ENG-6 in the spec header and included incidental refs such as GPT-6 and #91 |
| 2 | open | 0 | timeout -k 30 120 node --test src/bins/gauntlet-telemetry-seal.test.mjs; 3 passed, 1 failed; seal included stale history #90, backmerged #91 and merge #92 |
| 3 | open | 0 | timeout -k 30 120 node --test extensions/telemetry-leg-rounds.test.ts; 2 passed, 1 failed; thinking-first PR settlement left only one record instead of two before delivery |
| 4 | open | 0 | timeout -k 30 120 node --test extensions/telemetry-leg-fields.test.ts; 7 passed, 2 failed; annotated linked PR and written-count prose both returned empty items |
| 5 | open | 0 | |

## Decisions
row 0 done | seeded 4 rows, closed 0 on baseline | row 1
