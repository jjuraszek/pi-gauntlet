# Ledger - loop engine
**Spec:** `doc/specs/2026-12-11-hands-free-conformance-loop.md`
base: 76424863a79a3092b9072992e8f6d374e94957eb
verification: npm test
checks: commands
iterations: 8
allowance: 10
returned: 7 | home | a998f078512210ec6bb3c41f025a41e7b5640284

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/loop-conformance-grant.test.mjs; 4 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 60 node --test scripts/loop-conformance-grant.test.mjs; 5 passed; 0 failed |
| 3 | done | 1 | timeout -k 30 60 node --test scripts/wave-review.test.mjs; 11 passed; 0 failed |
| 4 | done | 1 | timeout -k 30 60 node --test scripts/commit-message-contract.test.mjs; 58 passed; 0 failed |
| 5 | done | 1 | timeout -k 30 60 node --test scripts/wave-review.test.mjs; 12 passed; 0 failed |
| 6 | done | 1 | timeout -k 30 60 node --test scripts/loop-unreachable-cut.test.mjs; 4 passed; 0 failed |
| 7 | done | 1 | timeout -k 30 90 node --test scripts/gate-contract-lint.test.mjs scripts/commit-message-contract.test.mjs scripts/loop-engine-contract.test.mjs scripts/loop-verification-repair.test.mjs scripts/loop-conformance-grant.test.mjs scripts/wave-review.test.mjs scripts/implement-failure-paths.test.mjs scripts/delivery-stage-authoring.test.mjs eval/conformance-reviewer/*.test.mjs eval/lib/*.test.mjs; 505 passed, 0 failed; stage-skill-lint, model-literal-lint, check-reaudit pass and all 16 modified files are under 500 lines and 50KB; 15 selected eval samples run across 7 targets (sample-scoped coverage) |

## Decisions
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
row 1 done | Added single-home pre-grant eligibility in amendment-surface.md and verify-time standing-grant settlement in conformance-check.md. | Reuse amendment-surface.md#pre-grant-eligibility for verify-time accept/rescope classification and scripts/loop-conformance-grant.test.mjs for contract checks.
row 2 done | Unified verify closure in conformance-check.md with parallel R0, serial repairs, bounded delta checks, and no Convergence or late demotion. | Reuse conformance-check.md's entry-point table and verify/step-6 table for caller cleanup, and scripts/loop-conformance-grant.test.mjs for verify contract tests.
row 3 done | Simplified post-implement verify callers to delegate directly to conformance-check.md and merged verify repair commit wording. | Reuse scripts/wave-review.test.mjs's single-home verify contract test and commit-message.md's Verify repair commit row.
row 4 done | Removed dead Conformance entry, Step 3.5 pre-menu funnel, ad-hoc conformance dispatch, inline carried-open menu example, and duplicated pre-grant redraw text. | Reuse scripts/commit-message-contract.test.mjs's dead-funnel contract test and ship/disposition-protocol.md as the sole carried-open render owner.
row 5 done | Calibrated conformance-reviewer and wave-reviewer to end-goal delivery with unchanged frontmatter and removed the generic checklist from wave-reviewer.md. | Reuse scripts/wave-review.test.mjs's reviewer calibration test and the narrowed UNAUTHORIZED/Re-audit/test-economy rules for eval samples.
row 6 done | Removed whole-diff review stop wording from human-stop.md, added the accepted-options table with stop definition, and kept unnamed-action stops in unreachable-returns.md. | Reuse human-stop.md's stop-kind options table and scripts/loop-unreachable-cut.test.mjs when updating loop stop eval samples and contract tests.
row 7 done | Updated invalidated docs, deterministic contract tests, eval targets, and 15 selected eval samples (7 new, 5 updated, 3 existing; 4 obsolete retired) for the simplified verify contract. | Reuse the new eval samples under eval/conformance-check, eval/conformance-reviewer, eval/wave-reviewer, and eval/loop plus scripts/replay-facts.mjs pins for future verify edits.
