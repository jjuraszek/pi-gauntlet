# Ledger - loop engine
**Spec:** `doc/specs/2026-12-11-gatekeep-pr-deliver-flag.md`
base: 1bb3ea217a741cae0d9ae5744bc8cd7617dca888
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 4 | home | 62a1a1dbb0ad562b659bbd55f2498dfc6b7dfd85

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 1 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 3 passed; 0 failed; eval deliver-multi-pr-admission: exit 0 (all facts hold on both models) |
| 3 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 3 passed; 0 failed; eval deliver-initial-auto-advance: exit 0 (improved, all facts hold on both models) |
| 4 | failed | 1 | iteration 3: row 8: evidence over three result lines |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Added auto-deliver.md adapter and SKILL.md and batch.md hooks for --deliver flag grammar and pre-fetch syntax validation | Reuse skills/gatekeep-pr/reference/auto-deliver.md and scripts/gatekeep-auto-deliver.test.mjs to test rows 2 through 8
row 2 done | Registered gatekeep-auto-deliver.test.mjs in ci.mjs, tested upfront --deliver=approve own-PR and unreadable-author rejection, and verified deliver-multi-pr-admission eval | Reuse eval/gatekeep-pr/target.json auto-deliver.md entry, eval/gatekeep-pr/intent.md, and scripts/gatekeep-auto-deliver.test.mjs for remaining rows
row 3 done | Tested step-6 initial auto-deliver vs reject/no-deliver pause rules and verified deliver-initial-auto-advance eval on both models | Reuse eval/gatekeep-pr/samples/deliver-initial-auto-advance/ and scripts/gatekeep-auto-deliver.test.mjs for step-6 final and latch rows
repair row 4 | row 8: evidence over three result lines | iteration 4
