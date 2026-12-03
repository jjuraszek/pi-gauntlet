# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gatekeep-stop-discards-local-work.md`
base: 7220ae5fbc7ed2a5b3b5530af1b97c4f4e26259c
verification: npm test
checks: commands
iterations: 6
allowance: 10
returned: 5 | home | 90498800c8f94c41f478b4ded4da94ae2a9e9bcb

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 89 passed, 0 failed; non-final stop verifies and resets the recorded checkout before shared removal |
| 2 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs scripts/gatekeep-reject.test.mjs; 108 passed, 0 failed; reject-back replay improved on both models and retained the unposted note |
| 3 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 89 passed, 0 failed; batch-cleanup-stop c6 improved on both replay models and named both discarded commits |
| 4 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 89 passed, 0 failed; course-stop-cleanup f2 improved on both models for reset and branch reporting in kept checkouts |
| 5 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 90 passed, 0 failed; both stop-discards-local-work replays retained the reviewed push and discarded only the two newer commits |
| 6 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 90 passed, 0 failed; both stop-discards-local-work replays reported the removal failure and path without claiming the checkout remained |
| 7 | done | 0 | timeout -k 30 10 grep -F 'Never run terminal steps 3-4 here: no base pull or `## cleanup` overrides.' skills/gatekeep-pr/reference/cleanup.md; matched the non-final stop rule |
| 8 | done | 0 | timeout -k 30 60 node --test scripts/gatekeep-comment-reconcile.test.mjs; 89 passed, 0 failed; reset and readback errors stop removal and branch deletion |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Non-final stop now verifies the PR checkout and removes eligible worktrees even with unpushed commits or tracked edits. | Reuse the reset target and checkout checks in cleanup.md and the owned checkout fixtures in course-stop-cleanup/case.md.
row 8 done | Reset and readback failures now report which operation failed and stop before removing the worktree or deleting its branch. | Use the verified reset in cleanup.md as the prerequisite for removal and branch handling.
row 2 done | After confirmed removal, a non-final stop deletes the PR's local branch unless another checkout holds it. | Reuse the Branch step in cleanup.md and the reject-back replay for guarded deletion after a reject stop.
row 7 done | Verified that a non-final stop runs neither a base pull nor project cleanup overrides. | nothing new to build on
row 3 done | A non-final stop reports every discarded commit and any tracked edits after the reset succeeds, and prints no receipt when nothing changed. | Reuse the pre-reset reads in cleanup.md and the two-commit PR21 fixture in batch-cleanup-stop.
row 4 done | Verified that a stop resets checkouts it cannot remove and reports both the keep reason and the checked-out branch. | Reuse course-stop-cleanup cases E and F to check a tracked edit outside the configured home and an unpushed commit with an ambiguous home match.
row 5 done | Verified that a stop retains the reviewed push despite a stale entry rebase record, discards only later local commits, and makes no remote write. | Reuse stop-discards-local-work case A to test the reset target against the discarded commit list.
row 6 done | After failed removal, stop reports the reason and path and keeps the branch without retrying or claiming the checkout still exists. | Reuse stop-discards-local-work case D to check failure reporting when removal cannot confirm the checkout is gone.
amended | 1 item(s) | No-fetch rule means no fetch command
amended | 1 item(s) | Stale eval records named by the full check
amended | 1 item(s) | Loop file size after the base sync
amended | 2 item(s) | Three other stops before merge
amended | 1 item(s) | Reset target for a sync stop
amended | 1 item(s) | Reset target on a reused checkout
