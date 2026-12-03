# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-200-gatekeep-one-fix-commit-per-push.md`
base: 7c05eb7ec03b1abb82a8b05c12c2ebe573a83db2
verification: npm test
checks: commands
iterations: 5
allowance: 10
returned: 4 | home | 338f6fa8853d43321caeae288ffd24ef8a2e6e79

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-combine-fixes.test.mjs; 16 passed, 0 failed; combine-fixes-around-merge and combine-failure-stops improved on both replay models (partial coverage) |
| 2 | done | 1 | timeout -k 30 60 node --test scripts/commit-message-contract.test.mjs; 57 passed, 0 failed; combine-fixes-one-commit and gatekeep-fix-body held all candidate facts on both models (partial coverage) |
| 3 | done | 1 | timeout -k 30 10 jq -e '[.judge[].facts.w4.after] == ["holds","holds"]' eval/gatekeep-pr/results/wave-closure-retry/candidate.json; true; wave-closure-retry held w4 on both replay models (partial coverage); both delivery paths passed the combine call-site check |
| 4 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-combine-fixes.test.mjs; 18 passed, 0 failed; ordinary push preserved both earlier commits and both recipes rejected invalid boundaries; combine-later-pass-appends held all three facts on both replay models (partial coverage) |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Gatekeep combines each run of fixes before pushing, preserves base merges, and checks that the result has the reviewed files. | Reuse the marked recipes in fix-wave.md and the reviewed fixture in gatekeep-combine-fixes.test.mjs for later push checks.
row 2 done | Gatekeep helper and combined messages now explain what was wrong and how each fix repairs it. | Use the gatekeep rules in commit-message.md and the combine-fixes-one-commit sample to check the wording of later pushes.
row 3 done | Both wave-closure-retry replays kept fixes local when the reviewer returned blockers. | Read the wave-closure-retry candidate.json judgments for w4 to check the review gate without repeating model calls.
row 4 done | A plain push appended one combined fix to the earlier pushed fix, and both recipes rejected stale and second-parent boundaries. | Reuse the remote and rebase cases in gatekeep-combine-fixes.test.mjs to check later deliveries without a live pull request.
