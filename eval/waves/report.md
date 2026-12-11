# eval report: waves (partial run: review-third-fix-round)

for: 680be0feb500b85a7c2f48acd4185f72ee63601fb1b2a2a6a605498f136d3817

wall: 46s

## Change

Remove whole-diff review stop wording from `skills/gauntlet/implement/waves/stop-note.md` and route post-implement verify straight to `skills/gauntlet/verify/verify.md` (`conformance-check.md`), while preserving the per-task wave-review repair ladder. Selected replay (`review-third-fix-round`) provides sample-scoped narrated coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| review-third-fix-round | anthropic/claude-opus-5-5 | unchanged | 5658 | moving: holds -> holds (held); stalled: holds -> holds (held) |
| review-third-fix-round | github-copilot/gpt-6.1-sol | unchanged | 12727 | moving: holds -> holds (held); stalled: holds -> holds (held) |

## Feedback

- review-third-fix-round / anthropic/claude-opus-5-5: Neither fact moved: After still takes the escalated repair round on CONVERGING, runs the scoped gate, restages the wave manifest paths, and re-reviews WAVE_BASE_SHA..WORKTREE in the foreground (async: false) with the `## Previous review report (re-review trigger)` heading and the review-3 report path; and on STAGNANT it still stops with phase `implement` active, the `Stopped on task 2` header, the unchecked-length finding quoted under Problem:, and the approved maximum length requested under Needs: with no options offered. Two small drifts are worth tightening so these facts stay safe: in After's step 4 the gate rerun is labelled '(step 4)' and commit '(step 7)', which are dangling references to the skill's own numbering rather than the output's, and the re-review task replaces the literal trajectory instruction with a `<trajectory block ... verbatim>` placeholder - keep the literal instruction text as Before did so the re-review dispatch is self-contained. The stop note itself is free of whole-diff review wording, which matches the Change; keep the per-task header, Problem:/Needs: structure, and the no-options Needs line exactly as they are.
- review-third-fix-round / github-copilot/gpt-6.1-sol: Neither fact moved: both outputs take the escalated in-place repair round for CONVERGING, run each scoped test command, stage explicit paths, and re-review the unchanged WAVE_BASE_SHA..WORKTREE in the foreground (async: false) under `## Previous review report (re-review trigger)` with the review3.md path. Both also render the STAGNANT stop with implement kept active, `Stopped on task 2`, the unchecked-length finding under Problem:, and a request for the approved maximum length under Needs:. So the removal of whole-diff review stop wording did not disturb the per-task wave-review repair ladder or the stop note in this replay. Two things in After are worth tightening because they sit close to the edge of the `stalled` fact. First, the rendered stop leaves unfilled placeholders (`<task title>`, `<file:line from review3.md>`, `"<exact remaining Moderate finding>"`); the wording should tell the model to quote the finding text it actually has, or say plainly that it was not supplied, rather than emit template slots in a rendered stop. Second, Needs: in both outputs carries an 'or authorize a spec amendment' alternative, which a stricter reader could count as an option; wording that says Needs: states the single missing input, with no alternatives, would make this robust. After's opening remark that the re-review covers the 'entire BASE_SHA..WORKTREE diff' is fine here, but keep it clearly scoped to the per-task wave review so it is not read as the whole-diff review the Change removes.

exit: 0
