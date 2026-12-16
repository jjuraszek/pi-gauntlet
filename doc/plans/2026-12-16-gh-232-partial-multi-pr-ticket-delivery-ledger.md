# Ledger - loop engine
**Spec:** `doc/specs/2026-12-16-gh-232-partial-multi-pr-ticket-delivery.md`
base: 97ba0c72e4b75ad8eb2e6c34116810ddb036c197
verification: npm test
checks: commands
iterations: 7
allowance: 10
returned: 8 | home | 23c5e162ebd8418b9ff77463051b6abe1c33f3aa

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 71 passed, 0 failed |
| 2 | done | 0 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 71 passed, 0 failed |
| 3 | done | 0 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 71 passed, 0 failed |
| 4 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 71 passed, 0 failed |
| 5 | done | 1 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test --test-reporter=dot extensions/lib/plan-check.test.ts extensions/plan-tracker.test.ts scripts/implement-amendment.test.mjs scripts/loop-engine-contract.test.mjs scripts/brainstorming-contract.test.mjs; 5 files passed, 0 failures; npm run build:bins regenerated the performance bundle |
| 6 | done | 1 | timeout -k 30 90 node --test --test-reporter=dot scripts/loop-conformance-grant.test.mjs scripts/loop-unreachable-cut.test.mjs scripts/gatekeep-comment-reconcile.test.mjs; 105 passed, 0 failed |
| 7 | done | 1 | timeout -k 30 90 node --test --test-reporter=dot scripts/gatekeep-plain-payloads.test.mjs scripts/gatekeep-comment-reconcile.test.mjs scripts/gatekeep-merge-message.test.mjs scripts/finish-landed-message.test.mjs scripts/gatekeep-final-recommendation.test.mjs; 137 passed, 0 failed; 4 prior delivery helper tests passed |
| 8 | done | 1 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test --test-reporter=dot eval/lib/prepare.test.mjs extensions/lib/plan-check.test.ts extensions/plan-tracker.test.ts; 288 passed, 0 failed; node eval/run.mjs selected 28 samples across 13 targets, no regressions in final partial reports; gatekeep-pr-scope deferred-with-ref f4 still misses the production speed caveat on both arms |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Brainstorming confirms one same-ticket partition before ordinary cuts, and council protects the confirmed shares. | Reuse ticket-acceptance.md for partition routing and the council Human input contract for follow-up slices.
row 2 done | Added one-line dispositions for landed rows and split shares, with a single destination ref and a binding current share. | Use the grammar in ticket-acceptance.md and the Ticket contract present lint in spec-finalization.md for downstream readers.
row 3 done | Gather surfaces prior PRs and sibling specs, and the approval gate uses only current shares to recommend an engine. | Reuse gatherer.md's builds-on citation and spec-finalization.md's Scope cuts rule for follow-up cases.
row 4 done | Planning accepts a single-ticket slice without a deployment split and tasks only this PR's share, skipping whole cut rows. | Reuse plan-contract.md's Waves and tasks rule and the existing eval/plan heading range, which already includes Scope Check.
row 5 done | Loop and wave review skip prior deliveries, check only the current share and require confirmation for new delivery claims or narrower shares. | Reuse plan-check.ts's acceptanceCriteria for ledger and tracker parsing and include amendment-surface.md's Pre-grant eligibility in the gauntlet eval slice.
row 6 done | Conformance checks only the declared share, lists outstanding deferrals and keeps unconfirmed scope changes open, while sibling specs stay current unless contradicted. | Reuse conformance-check.md's closure sentinel in ship and stale-spec-judge.md's sibling rule in the PR gate.
row 7 done | Ship lists outstanding shares without remote checks, and the PR gate verifies prior delivery on the assessed base before crediting it toward ticket completion. | Use prior_delivery.py for ancestry checks and findings.md's AC outcomes table for the gatekeep-pr-scope posting samples.
row 8 done | Added 20 slice scenarios and replayed them with eight preservation cases across 13 targets, with no regressions in the final partial reports. | Reuse the selected eval samples and saved results with node eval/run.mjs for focused rechecks.
amended | 1 item(s) | Ratify gatekeep-pr prior-delivery helper
