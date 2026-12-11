# Ledger - loop engine
**Spec:** `doc/specs/2026-12-11-hands-free-conformance-loop.md`
base: 76424863a79a3092b9072992e8f6d374e94957eb
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 2 | home | ea16abc2da81630e3ce71c6cecdb276174403dcd

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/loop-conformance-grant.test.mjs; 4 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 60 node --test scripts/loop-conformance-grant.test.mjs; 5 passed; 0 failed |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | timeout -k 30 60 node --test scripts/loop-unreachable-cut.test.mjs; 3 passed; 1 failed; human-stop.md still has Stopped on whole-diff review. |
| 7 | open | 0 | |

## Decisions
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
row 1 done | Added single-home pre-grant eligibility in amendment-surface.md and verify-time standing-grant settlement in conformance-check.md. | Reuse amendment-surface.md#pre-grant-eligibility for verify-time accept/rescope classification and scripts/loop-conformance-grant.test.mjs for contract checks.
row 2 done | Unified verify closure in conformance-check.md with parallel R0, serial repairs, bounded delta checks, and no Convergence or late demotion. | Reuse conformance-check.md's entry-point table and verify/step-6 table for caller cleanup, and scripts/loop-conformance-grant.test.mjs for verify contract tests.
