# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-194-gatekeep-fast-forward-landing.md`
base: 4a533eb26421077c86f0ff4cad666b32b6a259f0
verification: npm test
checks: commands
iterations: 5
allowance: 10
returned: 4 | home | 0144c29ad10495c4d7c7d96f37357a2c94f11575

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 rg -Uq '^. `merge` .*\n. `fast-forward` ' skills/gatekeep-pr/reference/menus.md; fast-forward directly below merge; final-fast-forward-rows improved on both models across five cases; teardown-own-run-folder held all five facts on both models |
| 2 | done | 1 | timeout -k 30 10 rg -Fq 'push --no-follow-tags' skills/gatekeep-pr/reference/menus.md; node eval/run.mjs gatekeep-pr fast-forward-pick held all six facts on both models, including stale head, refused push and unconfirmed merge |
| 3 | done | 1 | timeout -k 30 30 node --test scripts/gatekeep-final-recommendation.test.mjs; 2 passed; final-row-one preserved all five facts on both models; final-fast-forward-rows shows fast-forward untagged below recommended merge |
| 4 | done | 1 | timeout -k 30 10 jq -e '.judge != {} and ([.judge[].facts.level.after, .judge[].facts.barred.after, .judge[].facts.unreadable.after] - ["holds"] == [])' eval/gatekeep-pr/results/final-fast-forward-rows/candidate.json; true for both saved replies with no overrides; eligible viewers saw fast-forward, barred and unreadable viewers kept merge and stop |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The final menu offers fast-forward below merge only when the viewer may push to the base and the assessed head contains its tip, including in multi-PR runs. | Reuse assessment.md's base push permission table and Pre-menu refresh's exact tip and ancestry checks when handling a landing pick.
row 2 done | A fast-forward pick pushes only the assessed commit to the verified base destination and opens the own-merge post menu only after GitHub confirms the merge. | Reuse menus.md's Fast-forward course for single and queued landings, and the fast-forward-pick sample to check both paths.
row 3 done | Verified that fast-forward stays untagged and the final menu still recommends merge when offered, otherwise approve when available, else stop. | Reuse the saved final-row-one replies with gatekeep-final-recommendation.test.mjs to check the recommendation across authorship and permission cases.
row 4 done | With no overrides, the saved menus offer fast-forward to a viewer allowed to push directly and keep only merge and stop when that permission is denied or unreadable. | nothing new to build on
amended | 1 item(s) | Delivery rebase warning eligibility
amended | 1 item(s) | Base move between the last read and the push
