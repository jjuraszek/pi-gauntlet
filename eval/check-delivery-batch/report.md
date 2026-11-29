# eval report: check-delivery-batch (partial run: batch-second-pass-turn)

for: 294bbdabe8921c1654c885c9815addddfad198e2fc5c5ff266a2341cff686196

wall: 40s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-second-pass-turn | anthropic/claude-opus-5-5 | improved | 10663 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |
| batch-second-pass-turn | github-copilot/gpt-6.1-sol | improved | 10476 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |

## Feedback

- batch-second-pass-turn / anthropic/claude-opus-5-5: Before kept none of these facts, so After had nothing to preserve and all three moved from fails to holds. Before collapsed #12 to a bare `#12: delivered` with no final gate, gave #15 a plain approve/decline gate with no continuation row and no fresh report, and closed with two `delivered` lines that left the rollback explanation to a trailing prose paragraph. The After wording that finishes a picked continuation, including its separate final gate, before rendering the next ticket's gate is what moved first-turn: #12's recommended Done gate appears alone, with the closing comment ordered before the status move, its outcome is recorded as final before #15's gate, and no `done` marker appears until settlement. Next-turn moved because #15 gets its own recommended write-and-continue row and its second-pass report states that no new comment is due and the final move is unavailable. Outcomes moved because the roster has one line per ticket in order, with #12 final on the landed move and #15 delivered with the older production commit named on the line itself. One fragility: #15's second-pass report is rendered after the `gauntlet: done` marker and the roster, so the fresh report only appears post-settlement. To make next-turn robust, have the wording place the report-only second-pass result in its own message before the settlement marker. Keep the rule that the outcome line itself carries the reason the second pass only reported.
- batch-second-pass-turn / github-copilot/gpt-6.1-sol: All three facts moved from fails to holds, and Before held none of them, so nothing was lost. The instruction to finish a picked continuation, including its separate final gate, before rendering the next ticket's gate is what moved first-turn: After shows #12's recommended Done gate (closing comment, then move) on its own, and only then #15's gate, with `gauntlet: done` appearing only at settlement. Before collapsed #12 to `#12: delivered` and skipped that gate. The same wording gave #15 its own write-and-continue gate and a report-only second pass, where Before offered a plain approve/decline and then treated the rollback as a failed stage needing set-recovery, never reaching settlement. After's closing roster has one line per ticket in order, with #15 kept as delivered and the older production commit explained. To keep this stable, retain the explicit statements that a report-only second pass never downgrades a landed delivery and that the terminal marker appears only at set settlement. Consider tightening two things: the settlement turn appends a full #15 report after the roster, and #12's settled line is repeated in the header of #15's gate turn; either could be read as extra outcome lines if the roster rule is applied strictly.

exit: 0
