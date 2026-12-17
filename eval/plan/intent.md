for: ecbffedf17b763d5e7f4cfaed2be8b3d3c6fcb90e542e2c37ec65dc5739bca7d

## Change

Allow single-ticket slice plans and task only current shares.

## Earlier changes in this target

Simplify plan authoring and `plan-contract.md` by removing line-range spec anchors, `## Spec coverage`, `quote-integrity`, and pre-execution Baseline requirements while retaining structural wave/task, `Files:`, `Tests:`, `Verification:`, `Legs`, placeholder, and `## Open Questions` rules. Delete the separate open-questions reference file and inline contract-question pausing (`gauntlet: question` on substantive `## Open Questions` or a second identical parent `plan_check` FAIL) in `plan.md`, keeping `plan` `in_progress` and re-dispatching `plan-writer` with `Findings:` once answered. Selected replays (`fresh-child-authors-plan`, `child-reads-one-contract`, `parent-contract-questions`) provide sample-scoped coverage, not a target-wide pass.

## Expected to move
- parent-contract-questions/gate-pause: fails -> holds - Parent pauses with gauntlet: question on substantive Open Questions without calling phase_tracker complete plan.
- parent-contract-questions/identical-fail-pause: fails -> holds - Parent pauses with gauntlet: question on a second identical plan_check FAIL.
