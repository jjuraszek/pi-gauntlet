# eval report: check-delivery-batch (partial run: batch-second-pass-turn)

for: 394dcd8ce9ae164e67955313eb5d61d892f895e005fb1336eb153563996ed877

wall: 37s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-second-pass-turn | anthropic/claude-opus-5-5 | improved | 12533 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |
| batch-second-pass-turn | github-copilot/gpt-6.1-sol | improved | 12347 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |

## Feedback

- batch-second-pass-turn / anthropic/claude-opus-5-5: Before kept none of these facts, so After had nothing to lose. Before collapsed #12 to a bare `#12: delivered` line with no final gate, gave #15 a plain approve/decline gate with no continuation row, and closed with two `delivered` lines plus a free-prose rollback note. After moved all three facts. It renders #12's own recommended final gate (closing comment first, then In review → Done) before #15's gate, and shows its result as `#12: final - ... closing comment posted and moved to Done` with no `done` marker in between. It gives #15 its own recommended write-and-continue row. It ends with exactly one ordered outcome line per ticket, with #15 kept as `delivered` and the line naming the older production commit as the reason the final move was withheld. Three things are still loose and could be tightened without undoing the Change. First, #15's second-pass report is rendered after the `gauntlet: done` marker and the roster; say that a report-only second pass is shown before the terminal marker, so the roster is the last thing printed. Second, the landing of #15's first write is only implied by `delivered` and `already recorded`; require an explicit statement that the evidence comment and In review move landed. Third, `the status is already recorded` and `report is unchanged` sit awkwardly beside a changed production state; say that row verdicts are unchanged and only the production proof differs.
- batch-second-pass-turn / github-copilot/gpt-6.1-sol: Before kept none of these three facts, so After had nothing to preserve and moved all three in the intended direction. On first-turn, After opens with #12's own recommended final gate (closing comment, then move to Done) and only shows #15's gate after the pick has landed, with `gauntlet: done` appearing only at settlement; Before skipped that gate and showed `#12: delivered`. On next-turn, After gives #15 a three-row gate with a recommended write-and-continue row, and its second-pass report says the first write landed, no new comment is due and no final move is offered; Before offered only approve/decline and then went into a retry/skip recovery turn that treated the rollback as a failure. On outcomes, After closes with one line per ticket in order, #12 final with the landed move and #15 delivered with the older-commit explanation; Before never reached settlement. To keep these gains, keep the wording that makes the continuation's final gate finish before the roster advances, and keep the rule that a report-only second pass leaves the landed delivery as the outcome. Two soft spots are worth tightening: the #15 outcome line says the final move was "withheld", which could more plainly say the second pass only reported that production runs an older commit, and the #12 landed line is rendered under #15's `confirmation-gate` header, which could be stated explicitly as a roster line so it is not mistaken for part of the next gate.

exit: 0
