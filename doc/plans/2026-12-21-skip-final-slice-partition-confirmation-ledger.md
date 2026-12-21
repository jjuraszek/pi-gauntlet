# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-skip-final-slice-partition-confirmation.md`
base: f85c797ca3ffc3e5db75ab36ede937c057478015
verification: npm test
checks: commands
iterations: 7
allowance: 10
returned: 8 | home | 19f7b10ebfcc99ad65bcc4810d0c322420c1a7d2

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 72 passed, 0 failed; gather dispatch and repository-specific live ancestry checks passed |
| 2 | done | 0 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed; carried-spec reads and landed coverage checks passed |
| 3 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed; outgoing deferrals, open sibling claims, multi-leg credits and opening disclosure checked |
| 4 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed; checked separate evidence in all three council tasks, Problem fallback, human input and applier ticket context |
| 5 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed; checked member proof, scope blockers, human confirmation, amendment escalation and frontmatter |
| 6 | done | 0 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed; checked exact whole and partial credit preservation, placement defaults and applier frontmatter |
| 7 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed including README step 1 and cut-question gate assertions; gate-contract lint passed |
| 8 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed; node eval/run.mjs selected final-slice-no-confirmation, followup-gathered-slice, upfront-slice-partition, final-slice-verified-transport, final-slice-verified-delivery, upfront-slice-confirmed, preserve-verified-no-qa and preserve-partial-and-delivered; 56 of 56 candidate facts held across both models, partial coverage only |
| 9 | done | 0 | timeout -k 30 15 perl -Mwarnings=FATAL -0777ne 'die $ARGV if length >= 50000 or tr/\n// >= 500 or /python/i or /\buv\b/' skills/gauntlet/SKILL.md skills/gauntlet/legs.md skills/gauntlet/brainstorm/ticket-acceptance.md skills/gauntlet/brainstorm/gatherer.md skills/gauntlet/brainstorm/council.md skills/gauntlet/brainstorm/spec-finalization.md agents/spec-council-member.md agents/spec-council-applier.md; 8 files passed, maxima 290 lines and 34240 bytes, no Python or uv; reviewed added rules for imperative voice and two-branch limit with lookup tables |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Gather now checks prior PR ancestry against each repository's live target branch and distinguishes off-base PRs from unavailable proof. | Use gatherer.md's per-leg inputs and External context ancestry results to identify verified PRs.
row 2 done | Gather now reads merged and open PR specs at their own commits and requires landed evidence for each credited row or share. | Use gatherer.md's Verified prior delivery block in External context for ticket dispositions and council dispatch.
row 3 done | Brainstorming now credits verified work and asks for partition confirmation only when a row or share goes to a later same-ticket PR. | Use ticket-acceptance.md's Problem record to recover exact refs, base verification and evidence for each credited row or share on council reruns.
row 4 done | Council members, chair and applier now receive verified delivery evidence separately from human input and ticket context. | Use council.md's Verified prior delivery block to check credits against gather evidence, the Problem record on gatherless reruns, or none.
row 5 done | Council members now require on-base proof for each delivery credit and exact human confirmation for deferrals and deviations. | Use Axis 2 in spec-council-member.md to distinguish verified credits from scope blockers in council fixtures.
row 6 done | The applier now preserves exact verified whole and partial credits through edits without requiring a partition answer. | Use spec-council-applier.md's proof rule in both preservation samples, supplying verified evidence for each prior ref even alongside Q&A.
row 9 done | All eight instruction files meet the size and authoring limits and introduce no Python or uv dependency. | nothing new to build on
row 7 done | Both guides now explain that only deferring a row or share triggers partition confirmation and that verified final slices skip it. | Run scripts/brainstorming-contract.test.mjs to check README step 1 and the cut-question gate together.
row 8 done | Updated four eval targets and verified that both models met every must-hold fact in the eight selected samples. | Use each target's partial report.md and results to compare final-slice decisions and council handling with the deferral cases.
amended | 1 item(s) | Refresh replay-facts pins for unaffected eval samples
