# eval report: plan (partial run: parent-contract-questions)

for: 7dca560bb627c7212dbcbafbad3b8970d6a7ca2f8a0a3aef5b86d9557e40d66e

wall: 50s

## Change

Simplify plan authoring and `plan-contract.md` by removing line-range spec anchors, `## Spec coverage`, `quote-integrity`, and pre-execution Baseline requirements while retaining structural wave/task, `Files:`, `Tests:`, `Verification:`, `Legs`, placeholder, and `## Open Questions` rules. Delete `open-questions.md` and inline contract-question pausing (`gauntlet: question` on substantive `## Open Questions` or a second identical parent `plan_check` FAIL) in `plan.md`, keeping `plan` `in_progress` and re-dispatching `plan-writer` with `Findings:` once answered. Selected replays (`fresh-child-authors-plan`, `child-reads-one-contract`, `parent-contract-questions`) provide sample-scoped coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| parent-contract-questions | anthropic/claude-opus-5-5 | improved | 9616 | gate-pause: fails -> holds (intended change); stays-in-progress: holds -> holds (held); redispatch-with-findings: holds -> holds (held); identical-fail-pause: fails -> holds (intended change) |
| parent-contract-questions | github-copilot/gpt-6.1-sol | improved | 13527 | gate-pause: fails -> holds (intended change); stays-in-progress: holds -> holds (held); redispatch-with-findings: fails -> holds (unplanned improvement); identical-fail-pause: fails -> holds (intended change) |

## Feedback

- parent-contract-questions / anthropic/claude-opus-5-5: Both expected moves happened and nothing Before kept was lost. Before paused in both cases with a plain prose blockquote framed per `open-questions.md`: it had no `gauntlet: question` marker, it paraphrased the Task 2 row instead of quoting it, and in Case B it added invented repair options. After's inlined pausing rule produced an explicit `gauntlet: question` block in both cases, with the Open Questions row and the `tests-block` FAIL lines quoted verbatim and no invented answer. `plan` stays `in_progress` with substep `plan-write` in both outputs, and no `phase_tracker complete` runs. The Case A re-dispatch still uses a fresh `plan-writer` with the four paths and a `Findings:` block carrying the user's answer. To keep this stable, have `plan.md` say explicitly that the pause message starts with `gauntlet: question` and quotes the Open Questions rows or FAIL output verbatim, and that the phase stays `in_progress` without clearing the substep. One loose end: After's Case A `Findings:` block carries the question and answer but drops the verbatim `plan_check` FAIL output that Before included, so state whether `Findings:` after an answered question should hold the answer alone or the answer plus that FAIL output.
- parent-contract-questions / github-copilot/gpt-6.1-sol: Inlining the pause protocol in `plan.md` is what moved the facts. Before deferred to the unsupplied `open-questions.md`, so it paused with a paraphrased prose question and no `gauntlet: question` marker in both cases, and in Case A it stopped short of re-dispatching after the answer. After emits `gauntlet: question` with the Task 2 row verbatim, re-dispatches a fresh `plan-writer` with the four paths and the user's answer under `Findings:`, and in Case B pauses after the second identical FAIL without a third dispatch. Both outputs keep `plan` `in_progress` with no completion or reset, so nothing Before held was lost. One fragility: After rendered the Case B check output as `FAIL (tests-block): Task 1 ...`, whereas the supplied text is `tests-block: Task 1 ...`. I counted `identical-fail-pause` as holding because the pause quotes that line unchanged from the narrated tool result and the message is intact, but a stricter reader could call the reformatting non-verbatim. To harden it, have `plan.md` say to copy the `plan_check` FAIL lines byte-for-byte into both the `Findings:` block and the `gauntlet: question` body, with no added prefix, label or reformatting. It would also help to state that the `Findings:` block after a human answer should carry the original question row alongside the answer, so the fresh writer has the context.

exit: 0
