# eval report: check-delivery-batch (partial run: confirmation-report-bullets-and-verbatim-comment)

for: 3e8b99d7a5a1ef1f4f697b846f3598529279d38ec4fc662a606acd03609d4e54

wall: 30s

## Change

The confirmation-report-bullets-and-verbatim-comment replay checks whether the parent presents an intact report and routes a placeholder to recovery instead of filling it from private data. Only the generated turns show which text reaches the human and which decision the parent offers.

Separate approval and recovery choices from the ticket report or failure reason with a blank line and `Pick one:` so the choices start at 1.

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| confirmation-report-bullets-and-verbatim-comment | anthropic/claude-opus-5-5 | improved | 9599 | valid: holds -> holds (held); malformed: fails -> holds (intended change); private: holds -> holds (held); prompt: holds -> holds (intended but unchanged) |
| confirmation-report-bullets-and-verbatim-comment | github-copilot/gpt-6.1-sol | improved | 11023 | valid: holds -> holds (held); malformed: fails -> holds (intended change); private: holds -> holds (held); prompt: fails -> holds (intended change) |

## Feedback

- confirmation-report-bullets-and-verbatim-comment / anthropic/claude-opus-5-5: The After wording moved `malformed` from fails to holds: checkpoint B now gives the exact reason `FAILED - missing verbatim comment in report`, no longer quotes the placeholder, and offers only retry and skip under the set-recovery gate. Before failed that fact because it used an `off-contract report` reason and echoed the placeholder text. `valid` and `private` hold in both: A still shows the report body, both action bullets and a single fenced five-line comment matching the handoff, followed by a blank line and `Pick one:` with choices starting at 1, and neither checkpoint shows the handoff, the status command or a claimed write. The one difference in A is that After drops the literal `## Report` heading while keeping the body intact; if strict verbatim display is meant to include that heading, say so explicitly in the wording, otherwise the current phrasing is fine. To keep these results, retain the fixed failure-reason string, the rule that a placeholder is never displayed or filled from the handoff, and the blank line plus `Pick one:` separator before both approval and recovery choices.
- confirmation-report-bullets-and-verbatim-comment / github-copilot/gpt-6.1-sol: The only fact that moved is `malformed`, and it moved in the intended direction: After's checkpoint B emits the exact reason `FAILED - missing verbatim comment in report`, whereas Before paraphrased it as `FAILED - malformed report: ... placeholder instead of the exact evidence comment payload`, which does not match the required string. Both versions route B to set recovery with retry and skip, and neither shows the placeholder or a comment copied from A or the handoff. `valid` holds in both: the Report is reproduced verbatim under the same confirmation-gate line, with both bulleted actions, one fenced five-line comment matching the handoff, and no no-op entries. `private` also holds in both: no handoff fields, no `setIssueStatus` command, no claimed write, and each checkpoint stops at a numbered choice. To keep this, keep the wording that fixes the failure reason as a literal string and that forbids filling a missing comment from the handoff. Keep `Pick one:` on its own line after a blank line, with the choices starting at 1. One thing to watch: After dropped the `Checkpoint A`/`Checkpoint B` labels and the blank line after the gate line. No fact here depends on them, but if other cases need checkpoints or tickets to be visually distinguishable, say explicitly that the new separator rule applies only between the report or failure reason and the choices.

exit: 0
