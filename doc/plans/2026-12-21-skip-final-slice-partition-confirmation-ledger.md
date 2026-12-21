# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-skip-final-slice-partition-confirmation.md`
base: f85c797ca3ffc3e5db75ab36ede937c057478015
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | d6e64d458cccce4b256d3804c83a113f9d981f10

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 72 passed, 0 failed; gather dispatch and repository-specific live ancestry checks passed |
| 2 | done | 0 | timeout -k 30 90 node --test scripts/brainstorming-contract.test.mjs; 73 passed, 0 failed; carried-spec reads and landed coverage checks passed |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Gather now checks prior PR ancestry against each repository's live target branch and distinguishes off-base PRs from unavailable proof. | Use gatherer.md's per-leg inputs and External context ancestry results to identify verified PRs.
row 2 done | Gather now reads merged and open PR specs at their own commits and requires landed evidence for each credited row or share. | Use gatherer.md's Verified prior delivery block in External context for ticket dispositions and council dispatch.
