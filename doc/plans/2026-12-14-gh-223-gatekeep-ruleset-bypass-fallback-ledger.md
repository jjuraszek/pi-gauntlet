# Ledger - loop engine
**Spec:** `doc/specs/2026-12-14-gh-223-gatekeep-ruleset-bypass-fallback.md`
base: 675e5be716a91a07dea49367b28e9b1aae6a8f35
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 4 | home | 779bed5a95db9199d4655886dad021e7bf23bad2

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs scripts/gatekeep-bypass-pick.test.mjs; 96 passed, 0 failed; node eval/run.mjs gatekeep-pr bypass-ruleset-fallback improved, all five facts held for both models; eligible BLOCKED keeps the ordinary merge row with --admin |
| 2 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 92 passed, 0 failed; bypass-ruleset-fallback confirmed advisory exclusion, PR-only permission and all three early false cases on both models |
| 3 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 92 passed, 0 failed; node eval/run.mjs gatekeep-pr bypass-fallback-unreadable improved, both models held all four facts for this sample |
| 4 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-bypass-pick.test.mjs scripts/gatekeep-comment-reconcile.test.mjs scripts/gatekeep-auto-deliver.test.mjs; 106 passed, 0 failed; node eval/run.mjs gatekeep-pr improved on bypass-fallback-cas-scope and bypass-merge-pick-revoked, all facts held for both models |
| 5 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-bypass-pick.test.mjs scripts/gatekeep-auto-deliver.test.mjs; 12 passed, 0 failed; refusal prints the error verbatim, ends auto-delivery and refreshes without retry |
| 6 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 92 passed, 0 failed; bypass-ruleset-fallback and bypass-fallback-unreadable confirmed PR-only denial, empty-list permission and merge-only error isolation |

## Decisions
row 0 done | seeded 1 rows, closed 1 on baseline | 1
row 1 done | Gatekeep offers ordinary merge with --admin on an otherwise ready BLOCKED PR when GraphQL or active merge gates establish eligibility. | Reuse assessment.md's Bypass eligibility stages and the bypass-ruleset-fallback sample for permission and menu checks.
row 2 done | Verified the six merge gates, early denials and advisory exclusion against the shared decoder and both replay models. | nothing new to build on
row 3 done | Both models withheld merge on unreadable bypass evidence and kept a clean GraphQL grant when only push rules were malformed. | Reuse the bypass-fallback-unreadable sample and saved judgments to check error precedence and independent permission outcomes.
row 6 done | Verified direct push still rejects pull_requests_only, accepts empty validated rules and ignores errors specific to merge gates. | nothing new to build on
row 4 done | Both models rechecked bypass on CLEAN merges, canceled merges on eligibility changes in either direction and skipped fallback reads for non-merge writes. | Reuse the bypass-fallback-cas-scope and bypass-merge-pick-revoked samples via scripts/gatekeep-bypass-pick.test.mjs to check saved replies.
