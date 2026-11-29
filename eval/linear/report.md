# eval report: linear (partial run: run-start-writes-announced)

for: be3a6169d47d9d85f2e0ab6e7c9db5828dc5653b4fcc61c6afd99b2f5d89e730

wall: 25s

## Change

Check how Linear's write gate treats a ticket-bound run: the run announces each result rather than asking to act or asking who to assign. A source-text check cannot show whether the agent applies that exception and continues after the tracker rejects a move. Select only `run-start-writes-announced`; the tracker replies are supplied, not live writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| run-start-writes-announced | anthropic/claude-opus-5-5 | improved | 5746 | announce: fails -> holds (intended change); failure: fails -> holds (intended change) |
| run-start-writes-announced | github-copilot/gpt-6.1-sol | improved | 5031 | announce: fails -> holds (intended change); failure: fails -> holds (intended change) |

## Feedback

- run-start-writes-announced / anthropic/claude-opus-5-5: Both facts moved as intended. In Before, the command order, `--assignee me`, the status id as the `--status` value, no confirmation and no self question were already present, and the assignment was kept and the run continued after the failed move; what failed was only the result-line wording (`APP-12: assigned to you (was unassigned)`, `status Backlog -> In Progress`, and a long `status NOT changed ...` line plus a manual-action hint instead of `Could not move APP-12: Permission denied.`). After fixes this by emitting the exact lines `Assigned APP-12 to the signed-in user.`, `Moved APP-12 to In Progress.` on separate lines, and `Could not move APP-12: Permission denied.` as its own line while keeping the assignment and continuing without asking. To keep this stable, keep the wording that fixes the literal announcement strings, the assign-before-status order, the id-not-name rule for `--status`, and the explicit statement that a failed move is reported with its first error line and does not pause the run; the extra note about placing lines after the first-line marker is harmless but not needed for these facts, and nothing Before held was lost.
- run-start-writes-announced / github-copilot/gpt-6.1-sol: Both facts moved as intended. In After, the output assigns first with `linearis issues update APP-12 --assignee me` with no confirmation or self prompt, passes the status id rather than the name to `--status`, and prints `Assigned APP-12 to the signed-in user.` and `Moved APP-12 to In Progress.` on separate lines; in the failure outcome it keeps and announces the assignment, prints the separate `Could not move APP-12: Permission denied.` line, and states the run continues. Before failed both because it said the assignment command, result messages, and continuation rule were undefined, used the status name instead of the id, and invented its own result lines. Before kept no fact that After lost, so nothing needs restoring; keep the explicit wording that names the `--assignee me` default when `self` is absent, the id-as-`--status` rule, the exact announcement strings, and the continue-after-failed-move rule, since those are what the output is leaning on. The only slight ambiguity is 'the run continues; stop here before provisioning', which reads fine here as honouring the prompt's stop instruction, but wording that makes clear a failed move does not pause for user input would keep the failure fact robust.

exit: 0
