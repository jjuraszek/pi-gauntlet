# Ledger - loop engine
**Spec:** `doc/specs/2026-12-11-gatekeep-pr-deliver-flag.md`
base: 1bb3ea217a741cae0d9ae5744bc8cd7617dca888
verification: npm test
checks: commands
iterations: 5
allowance: 10
returned: 4 | home | 3da35ce1200a0ddceed06523a8072fe440163375

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 1 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 3 passed; 0 failed; eval deliver-multi-pr-admission: exit 0 (all facts hold on both models) |
| 3 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 3 passed; 0 failed; eval deliver-initial-auto-advance: exit 0 (improved, all facts hold on both models) |
| 4 | done | 2 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 8 passed; 0 failed; eval deliver-merge-final: improved on both models |
| 5 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 8 passed; 0 failed; eval deliver-approve-final: improved on both models |
| 6 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 8 passed; 0 failed; eval deliver-pause-latch: improved on both models |
| 7 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 8 passed; 0 failed; eval deliver-multi-pr-parent-loop: improved on both models |
| 8 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 8 passed; 0 failed; skill-size-lint passed and protected paths unchanged |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Added auto-deliver.md adapter and SKILL.md and batch.md hooks for --deliver flag grammar and pre-fetch syntax validation | Reuse skills/gatekeep-pr/reference/auto-deliver.md and scripts/gatekeep-auto-deliver.test.mjs to test rows 2 through 8
row 2 done | Registered gatekeep-auto-deliver.test.mjs in ci.mjs, tested upfront --deliver=approve own-PR and unreadable-author rejection, and verified deliver-multi-pr-admission eval | Reuse eval/gatekeep-pr/target.json auto-deliver.md entry, eval/gatekeep-pr/intent.md, and scripts/gatekeep-auto-deliver.test.mjs for remaining rows
row 3 done | Tested step-6 initial auto-deliver vs reject/no-deliver pause rules and verified deliver-initial-auto-advance eval on both models | Reuse eval/gatekeep-pr/samples/deliver-initial-auto-advance/ and scripts/gatekeep-auto-deliver.test.mjs for step-6 final and latch rows
repair row 4 | row 8: evidence over three result lines | iteration 4
row 4 done | Verified step-6 auto-merge, BLOCKED --admin, and own-PR BEHIND pause contract tests and deliver-merge-final eval results | nothing new to build on
row 5 done | Verified step-6 auto-approve CAS, approved_head persistence, and BEHIND other-author contract tests and deliver-approve-final eval results | nothing new to build on
row 6 done | Verified one-way latch termination on menus, questions, and CAS drift contract tests and deliver-pause-latch eval results | nothing new to build on
row 7 done | Verified multi-PR parent execute dispatch, roster-order terminal actions, and sibling drift contract tests and deliver-multi-pr-parent-loop eval results | nothing new to build on
row 8 done | Verified harness portability, README documentation, skill-size-lint pass, and untouched protected internal files | nothing new to build on
amended | 1 item(s) | Add CI test and scope-intent sync to moving parts
amended | 1 item(s) | Refresh historical replay-facts pins for unaffected gatekeep samples
amended | 1 item(s) | Exclude auto-deliver.md from historical SKILL.md-only eval sample
amended | 1 item(s) | Align spec discovery filter and execute-return head boundary with repaired adapter
amended | 1 item(s) | Align set-mode positional issue ref edge case with Design items 1 and 3
