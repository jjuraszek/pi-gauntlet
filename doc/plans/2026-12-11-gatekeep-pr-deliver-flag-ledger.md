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
| 4 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 4 passed; 0 failed; eval deliver-merge-final: exit 0 (improved, all facts hold on both models) |
| 5 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 5 passed; 0 failed; eval deliver-approve-final: exit 0 (improved, all facts hold on both models) |
| 6 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 6 passed; 0 failed; eval deliver-pause-latch: exit 0 (improved, all facts hold on both models) |
| 7 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 7 passed; 0 failed; eval deliver-multi-pr-parent-loop: exit 0 (improved, all facts hold on both models) |
| 8 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-auto-deliver.test.mjs; 8 passed; 0 failed; skill-size-lint passed; protected files diff clean |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Added auto-deliver.md adapter and SKILL.md and batch.md hooks for --deliver flag grammar and pre-fetch syntax validation | Reuse skills/gatekeep-pr/reference/auto-deliver.md and scripts/gatekeep-auto-deliver.test.mjs to test rows 2 through 8
row 2 done | Registered gatekeep-auto-deliver.test.mjs in ci.mjs, tested upfront --deliver=approve own-PR and unreadable-author rejection, and verified deliver-multi-pr-admission eval | Reuse eval/gatekeep-pr/target.json auto-deliver.md entry, eval/gatekeep-pr/intent.md, and scripts/gatekeep-auto-deliver.test.mjs for remaining rows
row 3 done | Tested step-6 initial auto-deliver vs reject/no-deliver pause rules and verified deliver-initial-auto-advance eval on both models | Reuse eval/gatekeep-pr/samples/deliver-initial-auto-advance/ and scripts/gatekeep-auto-deliver.test.mjs for step-6 final and latch rows
row 4 done | Tested step-6 --deliver=merge final auto-merge, BLOCKED --admin, and own-PR BEHIND pause rules and verified deliver-merge-final eval on both models | Reuse eval/gatekeep-pr/samples/deliver-merge-final/ and scripts/gatekeep-auto-deliver.test.mjs for step-6 merge contract checks
row 5 done | Tested step-6 --deliver=approve CAS, approved_head persistence, and BEHIND other-author boundaries and verified deliver-approve-final eval on both models | Reuse eval/gatekeep-pr/samples/deliver-approve-final/ and scripts/gatekeep-auto-deliver.test.mjs for step-6 approve contract checks
row 6 done | Tested one-way latch termination after menus, pre-menu questions, and CAS drift/errors and verified deliver-pause-latch eval on both models | Reuse eval/gatekeep-pr/samples/deliver-pause-latch/ and scripts/gatekeep-auto-deliver.test.mjs for one-way latch contract checks
row 7 done | Tested multi-PR parent execute dispatch, roster-order terminal execution, and sibling BEHIND drift pause and verified deliver-multi-pr-parent-loop eval on both models | Reuse eval/gatekeep-pr/samples/deliver-multi-pr-parent-loop/ and scripts/gatekeep-auto-deliver.test.mjs for multi-PR auto-deliver checks
row 8 done | Documented --deliver=approve and --deliver=merge in README.md and verified harness portability, skill size limits, and untouched out-of-scope files | nothing new to build on
