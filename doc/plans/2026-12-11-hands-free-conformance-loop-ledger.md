# Ledger - loop engine
**Spec:** `doc/specs/2026-12-11-hands-free-conformance-loop.md`
base: 76424863a79a3092b9072992e8f6d374e94957eb
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 9712ffcdb9f56ac68833c3a32b0b3a0faa4a6505

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 60 node --test scripts/loop-conformance-grant.test.mjs; 3 passed; 1 failed; missing amendment-surface.md grant settlement in conformance-check.md |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | timeout -k 30 60 node --test scripts/loop-unreachable-cut.test.mjs; 3 passed; 1 failed; human-stop.md still has Stopped on whole-diff review. |
| 7 | open | 0 | |

## Decisions
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
