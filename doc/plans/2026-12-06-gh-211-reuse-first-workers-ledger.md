# Ledger - loop engine
**Spec:** `doc/specs/2026-12-06-gh-211-reuse-first-workers.md`
base: bfc748a4ddaa9b135eec3dd72da1e47f3570fa38
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | a1c2a09d8ccb7710dce25127f010a292edc4e3b3

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 30 node --test scripts/loop-implementer-actions.test.mjs; 8 passed, 1 failed; workers lack the shared reuse paragraph before Three-scenario TDD |
| 2 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
