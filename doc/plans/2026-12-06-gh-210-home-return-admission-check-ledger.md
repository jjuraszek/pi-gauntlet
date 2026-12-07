# Ledger - loop engine
**Spec:** `doc/specs/2026-12-06-gh-210-home-return-admission-check.md`
base: 5518cb1b182837689a17cf6c99f0a1e448d38887
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 3 | home | 621aece9c0f4ba8e86d7d4f28bf7e72008c28276

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 30 node --test extensions/lib/loop-admission.test.ts; 67 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 60 node --test bin/gauntlet-loop-admit.test.mjs; 22 passed; 20 companion cases matched the inline recipe before its test harness was removed |
| 3 | done | 1 | timeout -k 30 30 node --test scripts/loop-home-admission.test.mjs; 6 passed; 0 failed |
| 4 | done | 0 | timeout -k 30 60 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/lib/loop-admission.test.ts extensions/lib/plan-check.test.ts extensions/plan-tracker.test.ts scripts/loop-verification-repair.test.mjs; 382 passed; 0 failed |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The read-only home command compares committed ledgers and reports the admitted target decision or the first miss. | Call admitHomeReturn with two ledger texts and a tuple, or run bin/gauntlet-loop-admit.mjs home against a checkout.
row 2 done | Admission tests now run the shipped command and pin the companion recipe's first error or exact success record instead of checking rule wording. | Run bin/gauntlet-loop-admit.mjs companion with the checkout, pending line, consumed count, saved ledger path and return file path.
row 3 done | Immediate and resumed admission now follow the shipped command's verdict, quote its miss reason and stop without repair when no verdict is available. | Use eval/loop/samples/verdict-followed to replay admission, verbatim repair and stop behavior across seven snapshots.
row 4 done | The existing ledger format, decision grammar and ordinary and seed repair writes passed their compatibility checks. | nothing new to build on
amended | 1 item(s) | New decision lines among prior ones
amended | 1 item(s) | Unconditional driver read on restore
amended | 3 item(s) | Trailing spaces after a ledger row
