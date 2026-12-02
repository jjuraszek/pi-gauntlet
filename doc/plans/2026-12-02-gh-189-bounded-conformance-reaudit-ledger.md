# Ledger - loop engine
**Spec:** `doc/specs/2026-12-02-gh-189-bounded-conformance-reaudit.md`
base: 266340dea6e72ab6eb193438256373dba02c33cd
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | dc519adad0fda86de0be9fb2b88d11c30a6f85e9

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test eval/conformance-check/held-gap-next-wave.test.mjs; 1 passed, both replay models dispatched G2 before auditing A..C; held-gap-next-wave improved and stalled-per-gap-trail unchanged; each sample seeded with 2 replays, reused both baselines, then made 2 candidate replay and 2 judge calls |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | done | 0 | timeout -k 30 60 node --test eval/conformance-reviewer/stage-exclusion.test.mjs; 2 passed, 0 failed; mixed-row records show both replay models covered both in-scope requirements with diff evidence |

## Decisions
row 0 done | seeded 1 rows, closed 1 on baseline | row 1
row 1 done | The loop runs waiting repairs before one cumulative re-audit, or audits at the cap. | Use the step-5 Re-audit: line and cumulative diff in conformance-check.md as the reviewer input contract.
