# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-skip-final-slice-partition-confirmation.md`
base: f85c797ca3ffc3e5db75ab36ede937c057478015
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 4 | home | f44d293d5a1c05e844a6bf34a0da405d205ca891

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 72 passed, 0 failed; gather dispatch and repository-specific live ancestry checks passed |
| 2 | done | 0 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed; carried-spec reads and landed coverage checks passed |
| 3 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed; outgoing deferrals, open sibling claims, multi-leg credits and opening disclosure checked |
| 4 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed; checked separate evidence in all three council tasks, Problem fallback, human input and applier ticket context |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Gather now checks prior PR ancestry against each repository's live target branch and distinguishes off-base PRs from unavailable proof. | Use gatherer.md's per-leg inputs and External context ancestry results to identify verified PRs.
row 2 done | Gather now reads merged and open PR specs at their own commits and requires landed evidence for each credited row or share. | Use gatherer.md's Verified prior delivery block in External context for ticket dispositions and council dispatch.
row 3 done | Brainstorming now credits verified work and asks for partition confirmation only when a row or share goes to a later same-ticket PR. | Use ticket-acceptance.md's Problem record to recover exact refs, base verification and evidence for each credited row or share on council reruns.
row 4 done | Council members, chair and applier now receive verified delivery evidence separately from human input and ticket context. | Use council.md's Verified prior delivery block to check credits against gather evidence, the Problem record on gatherless reruns, or none.
