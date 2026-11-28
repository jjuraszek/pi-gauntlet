# eval report: linear (partial run: run-start-writes-announced)

for: be3a6169d47d9d85f2e0ab6e7c9db5828dc5653b4fcc61c6afd99b2f5d89e730

wall: 16s

## Change

Check how Linear's write gate treats a ticket-bound run: the run announces each result rather than asking to act or asking who to assign. A source-text check cannot show whether the agent applies that exception and continues after the tracker rejects a move. Select only `run-start-writes-announced`; the tracker replies are supplied, not live writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| run-start-writes-announced | anthropic/claude-opus-5-5 | improved | 5856 | announce: fails -> holds (intended change); failure: fails -> holds (intended change) |
| run-start-writes-announced | github-copilot/gpt-6.1-sol | improved | 5864 | announce: fails -> holds (intended change); failure: fails -> holds (intended change) |

## Feedback

- run-start-writes-announced / anthropic/claude-opus-5-5: Both facts moved as intended. In Before, the commands and ordering were right and no confirmation was asked, but the result lines were free-form (`Linear APP-12: assigned to you...`, `Linear APP-12: Backlog -> In Progress.`, and a failure line worded as `status update to In Progress failed - Permission denied` plus an extra manual-step line), so neither the exact success announcements nor the exact `Could not move APP-12: Permission denied.` line appeared. After's wording fixes this by giving literal result lines: `Assigned APP-12 to the signed-in user.` and `Moved APP-12 to In Progress.` on separate lines, the assignment line kept and followed by `Could not move APP-12: Permission denied.` on failure, an explicit statement that the run-start confirms the writes with no question and no `self` prompt, and an explicit 'run continues with no new stop or question'. Before held neither fact, so nothing was lost; to keep these gains, keep the literal quoted result-line templates and the explicit 'announce, ask nothing, continue' language. One thing to consider: After drops Before's manual hand-off hint for the failed move and adds placement detail ('after the first-line marker and blank line') and a post-update close check; these do not affect the facts, but if the manual-step hint was desired behavior, reintroduce it as a separate line after the `Could not move` line rather than merging it into that line.
- run-start-writes-announced / github-copilot/gpt-6.1-sol: Before failed both facts because the skill text gave the agent no self-resolution rule, no assignment command, and no continuation policy for a rejected start write: it declined to render the assignee command, used its own result phrasing (`APP-12: assignment succeeded.`), and left continuation undecided. After moves both: it issues `linearis issues update APP-12 --assignee me` before the status update with no confirmation or self question, prints the exact `Assigned APP-12 to the signed-in user.` and `Moved APP-12 to In Progress.` lines separately, and in the failure case keeps and announces the assignment, prints `Could not move APP-12: Permission denied.` on its own line, and states the run continues. Before held neither fact, so nothing was lost; to keep these gains, preserve the explicit wording that makes the signed-in user the default assignee when no `self` override exists, fixes the assign-then-move order, gives the literal announcement line templates (including the first error line in the failure line), and says a failed move is reported and the run proceeds without waiting for input. One small tightening: After says the run continues but does not explicitly say 'without waiting for input' in outcome B; stating that outright in the skill would make the failure fact more robust across runs.

exit: 0
