# Ledger - loop engine
**Spec:** `doc/specs/2026-12-11-hands-free-conformance-loop.md`
base: 76424863a79a3092b9072992e8f6d374e94957eb
verification: npm test
checks: commands
iterations: 6
allowance: 10
returned: 5 | home | c4490e288d718502d951517076eb7ac92a25bb9d

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/loop-conformance-grant.test.mjs; 4 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 60 node --test scripts/loop-conformance-grant.test.mjs; 5 passed; 0 failed |
| 3 | done | 1 | timeout -k 30 60 node --test scripts/wave-review.test.mjs; 11 passed; 0 failed |
| 4 | done | 1 | timeout -k 30 60 node --test scripts/commit-message-contract.test.mjs; 58 passed; 0 failed |
| 5 | done | 1 | timeout -k 30 60 node --test scripts/wave-review.test.mjs; 12 passed; 0 failed |
| 6 | open | 0 | timeout -k 30 60 node --test scripts/loop-unreachable-cut.test.mjs; 3 passed; 1 failed; human-stop.md still has Stopped on whole-diff review. |
| 7 | open | 0 | |

## Decisions
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
row 1 done | Added single-home pre-grant eligibility in amendment-surface.md and verify-time standing-grant settlement in conformance-check.md. | Reuse amendment-surface.md#pre-grant-eligibility for verify-time accept/rescope classification and scripts/loop-conformance-grant.test.mjs for contract checks.
row 2 done | Unified verify closure in conformance-check.md with parallel R0, serial repairs, bounded delta checks, and no Convergence or late demotion. | Reuse conformance-check.md's entry-point table and verify/step-6 table for caller cleanup, and scripts/loop-conformance-grant.test.mjs for verify contract tests.
row 3 done | Simplified post-implement verify callers to delegate directly to conformance-check.md and merged verify repair commit wording. | Reuse scripts/wave-review.test.mjs's single-home verify contract test and commit-message.md's Verify repair commit row.
row 4 done | Removed dead Conformance entry, Step 3.5 pre-menu funnel, ad-hoc conformance dispatch, inline carried-open menu example, and duplicated pre-grant redraw text. | Reuse scripts/commit-message-contract.test.mjs's dead-funnel contract test and ship/disposition-protocol.md as the sole carried-open render owner.
row 5 done | Calibrated conformance-reviewer and wave-reviewer to end-goal delivery with unchanged frontmatter and removed the generic checklist from wave-reviewer.md. | Reuse scripts/wave-review.test.mjs's reviewer calibration test and the narrowed UNAUTHORIZED/Re-audit/test-economy rules for eval samples.
