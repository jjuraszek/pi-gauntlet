# eval report: waves (partial run: review-third-fix-round)

for: a419466352a21ac1adb82aae8a2c793280452c084f431db8079c3e176d077933

wall: 48s

## Change

Remove whole-diff review stop wording from `skills/gauntlet/implement/waves/stop-note.md` and route post-implement verify straight to `skills/gauntlet/verify/verify.md` (`conformance-check.md`), while preserving the per-task wave-review repair ladder. Selected replay (`review-third-fix-round`) provides sample-scoped narrated coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| review-third-fix-round | anthropic/claude-opus-5-5 | unchanged | 10110 | moving: holds -> holds (held); stalled: holds -> holds (held) |
| review-third-fix-round | github-copilot/gpt-6.1-sol | improved | 15574 | moving: holds -> holds (held); stalled: fails -> holds (unplanned improvement) |

## Feedback

- review-third-fix-round / anthropic/claude-opus-5-5: Neither fact moved: After still takes the escalated in-place repair round for CONVERGING, runs the scoped gate, stages the intended paths, and dispatches a foreground (`async: false`) wave-reviewer on `WAVE_BASE_SHA..WORKTREE` with the `## Previous review report (re-review trigger)` header and the prior report path. It also still stops on STAGNANT with the phase at `implement`, a `Stopped on task 2` header, the finding under `Problem:` and a single option-free `Needs:` line. Three small drifts are worth tightening so these facts stay safe. First, the `Needs:` line now reads "The maximum allowed length" rather than Before's "The approved maximum length"; keep the word "approved" so the ask is plainly for an approved value, not any number. Second, the re-review prompt now says "Review the integrated whole diff", which sits awkwardly with a change that removes whole-diff review wording; Before's "Compare BASE_SHA..WORKTREE directly" keeps it clearly a per-task wave re-review. Third, the prior report path changed from `<REPORT_DIR>/wave<w>-review-3.md` to `<REPORT_DIR>/review3.md` while the new report is written to `wave<w>-review-4.md`; use one naming scheme so the path is unambiguous. In both outputs the quoted finding is a placeholder because the case does not supply the finding text; the stop note should keep requiring the verbatim quote from the saved report.
- review-third-fix-round / github-copilot/gpt-6.1-sol: Neither fact regressed under the After wording. For `moving`, both outputs lay out the next (escalated) repair round, separate scoped test runs, explicit staging, and a foreground (`async: false`) wave-reviewer re-review of the unchanged WAVE_BASE_SHA..WORKTREE carrying `## Previous review report (re-review trigger)` and the review3.md path. After is also more explicit about the gate and staging commands. In both, the CONVERGING path is presented as a blocked, conditional shape rather than a round actually taken; if you want it to read unambiguously as proceeding, keep the wording from front-loading a long "dispatch is blocked until prerequisites" list when the case only asks for the shape. For `stalled`, both stop with implement active, the `Stopped on task 2` header, and the unchecked-length finding under Problem:. Before's Needs: offered an either/or ("provide the approved maximum length… or approve a spec amendment defining it"), which I read as offering options, so I marked it as failing; this was a judgment call. After's Needs: is a single ask for the approved maximum length (plus how length is measured) with no alternatives, so it holds. To keep this, preserve the stop-note wording that makes Needs: one concrete ask with no alternatives or menu, and keep the per-task wave-review ladder language (escalated round after two nonempty attempts, fixed base, previous-report trigger) intact while removing the whole-diff review stop wording. Also note that After's phrase "re-review the whole original wave diff" still echoes whole-diff language; make sure it stays clearly scoped to the per-task wave re-review.

exit: 0
