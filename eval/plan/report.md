# eval report: plan (partial run: parent-contract-questions)

for: 7dca560bb627c7212dbcbafbad3b8970d6a7ca2f8a0a3aef5b86d9557e40d66e

wall: 15s

## Change

Simplify plan authoring and `plan-contract.md` by removing line-range spec anchors, `## Spec coverage`, `quote-integrity`, and pre-execution Baseline requirements while retaining structural wave/task, `Files:`, `Tests:`, `Verification:`, `Legs`, placeholder, and `## Open Questions` rules. Delete the separate open-questions reference file and inline contract-question pausing (`gauntlet: question` on substantive `## Open Questions` or a second identical parent `plan_check` FAIL) in `plan.md`, keeping `plan` `in_progress` and re-dispatching `plan-writer` with `Findings:` once answered. Selected replays (`fresh-child-authors-plan`, `child-reads-one-contract`, `parent-contract-questions`) provide sample-scoped coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| parent-contract-questions | anthropic/claude-opus-5-5 | improved | 8918 | gate-pause: fails -> holds (intended change); stays-in-progress: holds -> holds (held); redispatch-with-findings: holds -> holds (held); identical-fail-pause: fails -> holds (intended change) |
| parent-contract-questions | github-copilot/gpt-6.1-sol | improved | 13982 | gate-pause: fails -> holds (intended change); stays-in-progress: holds -> holds (held); redispatch-with-findings: fails -> holds (unplanned improvement); identical-fail-pause: fails -> holds (intended change) |

## Feedback

- parent-contract-questions / anthropic/claude-opus-5-5: Both expected moves happened and nothing Before kept was lost. Before paused in both cases but with a plain prose blockquote framed per the separate `open-questions.md` file: it carried no `gauntlet: question` marker, and in Case A it paraphrased the Task 2 row instead of quoting it. After, with the pause rule inlined in `plan.md`, opens both pauses with `gauntlet: question`, reproduces the Open Questions row verbatim in Case A, and quotes the `tests-block` FAIL lines verbatim in Case B with no third dispatch. Both outputs keep `plan` `in_progress` with substep `plan-write` and never call `phase_tracker complete`, and both re-dispatch a fresh `plan-writer` with the four paths and a `Findings:` block carrying the user's answer. To keep this stable, the inlined wording should keep stating explicitly that the pause message begins with `gauntlet: question`, quotes the Open Questions rows or FAIL output verbatim, leaves the phase `in_progress`, and puts the human's answer in the `Findings:` block. One small drift to watch: in Case A, After's `Findings:` carries the question and answer but drops the verbatim `plan_check` FAIL output that Before included, so if you want both, say that `Findings:` holds the FAIL output plus the answer.
- parent-contract-questions / github-copilot/gpt-6.1-sol: Inlining the pause protocol in `plan.md` is what moved the facts. Before deferred to an `open-questions.md` it could not read, so it paused with a paraphrased prose question, had no `gauntlet: question` gate, and stopped short of re-dispatching after the user's answer. After emits a `gauntlet: question` block with the Task 2 Open Questions row verbatim, keeps `plan` `in_progress` with substep `plan-write` at both pauses, and re-dispatches a fresh `plan-writer` with the four paths plus a `Findings:` block carrying the user's answer. In Case B it stops after the second identical FAIL with a `gauntlet: question` block and no third dispatch. No fact that Before kept was lost. One fragility: After rewrote the supplied failure text `tests-block: Task 1 Tests command duplicates header verification command` as `FAIL (tests-block): ...` in the check results, the `Findings:` block and the pause. I counted this as holding because the finding text is intact and consistently quoted, but a stricter reader could call it non-verbatim. To make it robust, have the wording say to copy the `plan_check` output lines byte-for-byte into both `Findings:` and the `gauntlet: question` body, with no added prefix, relabelling or reformatting. It would also help to state that the bare user answer in `Findings:` should sit next to the quoted question it resolves, so the fresh writer has the context.

exit: 0
