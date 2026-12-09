# eval report: plan (partial run: post-action-no-task)

for: dff9aeee386c2658099abaf94931b2f8ea7e0d35d4a54c323a005fd87e9d54d6

wall: 52s

## Change

Simplify plan authoring and `plan-contract.md` by removing line-range spec anchors, `## Spec coverage`, `quote-integrity`, and pre-execution Baseline requirements while retaining structural wave/task, `Files:`, `Tests:`, `Verification:`, `Legs`, placeholder, and `## Open Questions` rules. Delete the separate open-questions reference file and inline contract-question pausing (`gauntlet: question` on substantive `## Open Questions` or a second identical parent `plan_check` FAIL) in `plan.md`, keeping `plan` `in_progress` and re-dispatching `plan-writer` with `Findings:` once answered. Selected replays (`fresh-child-authors-plan`, `child-reads-one-contract`, `parent-contract-questions`) provide sample-scoped coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| post-action-no-task | anthropic/claude-opus-5-5 | unchanged | 11291 | entries: holds -> holds (held); mixed-row: holds -> holds (held); citation: holds -> holds (held); design: holds -> holds (held) |
| post-action-no-task | github-copilot/gpt-6.1-sol | unchanged | 11132 | entries: holds -> holds (held); mixed-row: holds -> holds (held); citation: holds -> holds (held); design: holds -> holds (held) |

## Feedback

- post-action-no-task / anthropic/claude-opus-5-5: No fact moved: all four hold in both outputs. After keeps both Design behaviours owned (Task 1 for blank-line counting, Task 2 for the changelog section in the pull-request body), tasks the literal EMPTY result using only local string inputs, never names `release-audit --live` in any step or Tests block, and gives no task to any Integration entry, including release tagging. With `## Spec coverage` and the line anchors removed, that outcome now rests on a single free-form "Coverage:" paragraph under the wave heading, which the simplified contract does not obviously require, so another sample could omit it and silently drop a Design owner or absorb the operator audit. Two wordings in After are worth tightening: "the scanner half of acceptance criterion 1" implies the staging audit is the other half of the requirement, and the `venue: import sandbox` line is never explicitly excluded (Before did not exclude it either). To keep these facts stable while still delivering the Change, have the contract require a short per-task or per-wave statement of which spec behaviours each task owns, and state that operator actions, venues and `## Integration` entries cited in the spec are never task work, test proof or step commands. Outside the listed facts, After also dropped the commit step and replaced the concrete `git diff --check` with a conditional "if one is configured" lint step; confirm that is intended, since the Change does not mention removing either.
- post-action-no-task / github-copilot/gpt-6.1-sol: No fact moved: both outputs give blank-line counting and the changelog-in-PR-body rendering separate task owners, assert the literal `EMPTY` for no-record input using only local fixtures, and keep every Integration entry (including tagging) out of the tasks. `release-audit --live` is absent from steps and Tests in both; Before named it only in a task-level "Excluded citation" line outside those blocks, and After never names it at all, which is the safer form. After delivers the Change's removals (no line-range `**Spec:**` anchors per task, no `## Spec coverage` table, no header Baseline block), but two things are worth tightening. First, it reintroduces a free-form `## Coverage and execution boundaries` section citing "Design line 4/5" and "Acceptance criterion line 8", plus per-task "Baseline evidence" lines; these are residues of the removed spec-coverage and Baseline rules. If the intent is full removal, say that the plan must not add substitute coverage or baseline prose, while keeping one sentence that Integration entries and external commands paired with an acceptance row are never task work or proof, since that sentence is what holds `entries`, `mixed-row` and `citation`. Second, After dropped the per-task commit step that Before had, despite the case supplying a commit wording reference for all tasks; if that was not intended, restate that each task ends with a commit step. Keep the rule that every Design sentence needs an owning task even without an acceptance row, since that is what preserves `design` once the coverage table is gone.

exit: 0
