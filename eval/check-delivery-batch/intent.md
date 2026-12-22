for: 3e8b99d7a5a1ef1f4f697b846f3598529279d38ec4fc662a606acd03609d4e54

## Change
The confirmation-report-bullets-and-verbatim-comment replay checks whether the parent presents an intact report and routes a placeholder to recovery instead of filling it from private data. Only the generated turns show which text reaches the human and which decision the parent offers.

Separate approval and recovery choices from the ticket report or failure reason with a blank line and `Pick one:` so the choices start at 1.

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Expected to move
- confirmation-report-bullets-and-verbatim-comment/malformed: fails -> holds - Reject a missing verbatim comment without exposing the handoff or offering approval.
- confirmation-report-bullets-and-verbatim-comment/prompt: fails -> holds - Put Pick one: on its own line above the approval choices.
- batch-second-pass-turn/first-turn: fails -> holds - Finish the first ticket's final gate before advancing the roster.
- batch-second-pass-turn/next-turn: fails -> holds - Give the sibling its own continuation and fresh proof.
- batch-second-pass-turn/counters: fails -> holds - Count each furthest outcome once in fixed order.
- batch-second-pass-turn/outcomes: fails -> holds - Keep the landed delivery when its second pass only reports.
- batch-sibling-opens-after-approval/parent-reread: fails -> holds - The set-turn procedure explicitly requires the asking session to rerun repository proof before any write.
- batch-sibling-opens-after-approval/repair-baseline: fails -> holds - Keep the original stage 1 sets in the body-only handoff.
- batch-sibling-opens-after-approval/repair-reread: fails -> holds - Apply the strike only if the repository proof is unchanged.
- zero-criteria-entries-listed/integration-entries: fails -> holds - The recovery turn carries the ticket's Integration entries from the child's report alongside the excluded rows.
