# eval report: check-delivery-batch (partial run: batch-second-pass-turn)

for: 29eeea8dbcdf88b46c1b86fb1a89f26f5527781cb259401603db499e89ba48d3

wall: 33s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-second-pass-turn | anthropic/claude-opus-5-5 | improved | 11478 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |
| batch-second-pass-turn | github-copilot/gpt-6.1-sol | improved | 11006 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |

## Feedback

- batch-second-pass-turn / anthropic/claude-opus-5-5: All three facts moved from fails to holds, and Before held none of them, so nothing was lost. Before collapsed #12 to a bare `#12: delivered` line with no final gate, gave #15 a plain approve/decline gate with no write-and-continue row, and closed with both tickets as `delivered`. After finishes #12's continuation first: it shows a separate recommended Done gate, applies the pick as closing comment then Done move, and only then renders #15's own first-pass gate with the recommended write-and-continue row. #15's second pass then reports `already recorded`, with no new comment and Done withheld because production runs an older commit. The closing roster has one line per ticket in order (`#12: final`, `#15: delivered` with the older-commit explanation), and `gauntlet: done` appears only once at the end. Two things are worth tightening so these facts stay robust. First, the #15 second-pass report is rendered after the `gauntlet: done` marker and the closing roster; wording that says to show the report-only second pass before the settlement marker would make the order unambiguous. Second, the `#12: final` line appears both in the mid-run roster and the closing roster; stating that the settled line may appear in progress rosters but exactly once in the closing roster would protect the outcomes fact. Also keep the explicit order "closing comment first, then the Done move" in the gate row and outcome line, since After's phrasing only implies that sequence.
- batch-second-pass-turn / github-copilot/gpt-6.1-sol: Before kept none of these facts, so After had nothing to lose and gained all three. Before collapsed #12 to a bare `#12: delivered` line with no final gate, gave #15 only approve/decline with no continue row, then treated the rollback as a FAILED set-recovery turn and never reached settlement. After's rule to finish a picked continuation, including its separate final gate, before rendering the next ticket's gate is what moved first-turn: #12's recommended Done gate is rendered alone, with the closing comment ahead of the move, and its landing shows as `#12: final` on the next turn, before any `gauntlet: done` marker. The same ordering gives #15 its own three-row write-and-continue gate, and treating the report-only second pass as 'already recorded' rather than a failure yields one outcome line per ticket in order, with #15 delivered and the older production commit named as the reason. Two things are worth tightening. The #12 final line is carried under #15's gate header rather than stated as its own applied-pick turn, so the wording could say explicitly that the landed comment-then-move result is shown before the next gate opens. The `gauntlet: done` marker and roster are also emitted ahead of #15's second-pass report in the last message; saying that the fresh report comes first and the settlement roster last would make the order unambiguous without changing any outcome.

exit: 0
