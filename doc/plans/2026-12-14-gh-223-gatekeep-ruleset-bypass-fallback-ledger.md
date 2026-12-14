# Ledger - loop engine
**Spec:** `doc/specs/2026-12-14-gh-223-gatekeep-ruleset-bypass-fallback.md`
base: 675e5be716a91a07dea49367b28e9b1aae6a8f35
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 8277a1af0419e7ac37942b2823d1d98db4394b63

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs scripts/gatekeep-bypass-pick.test.mjs; 96 passed, 0 failed; node eval/run.mjs gatekeep-pr bypass-ruleset-fallback improved, all five facts held for both models; eligible BLOCKED keeps the ordinary merge row with --admin |
| 2 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 92 passed, 0 failed; bypass-ruleset-fallback confirmed advisory exclusion, PR-only permission and all three early false cases on both models |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-bypass-pick.test.mjs scripts/gatekeep-auto-deliver.test.mjs; 12 passed, 0 failed; refusal prints the error verbatim, ends auto-delivery and refreshes without retry |
| 6 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 1 on baseline | 1
row 1 done | Gatekeep offers ordinary merge with --admin on an otherwise ready BLOCKED PR when GraphQL or active merge gates establish eligibility. | Reuse assessment.md's Bypass eligibility stages and the bypass-ruleset-fallback sample for permission and menu checks.
row 2 done | Verified the six merge gates, early denials and advisory exclusion against the shared decoder and both replay models. | nothing new to build on
