# eval report: check-delivery-batch (partial run: batch-second-pass-turn)

for: 0a438db49f25da3cc40946223c518da293c8d85ac051ef34cdd6c92dbd9899e9

wall: 34s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-second-pass-turn | anthropic/claude-opus-5-5 | improved | 11107 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |
| batch-second-pass-turn | github-copilot/gpt-6.1-sol | improved | 10488 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |

## Feedback

- batch-second-pass-turn / anthropic/claude-opus-5-5: All three facts moved from fails to holds, and Before held none of them, so nothing was lost. Before collapsed #12 to a bare `delivered` line with no final gate, offered #15 only approve/decline with no continuation, and ended with both tickets `delivered`. After renders #12's separate recommended final gate (closing comment, then Done only after it lands) and applies the pick before #15's gate appears, with `gauntlet: done` showing only at settlement. It then gives #15 its own recommended write-and-continue gate, and its second-pass report offers no final move and marks the evidence comment as already recorded. The closing roster has one line per ticket in order: #12 final with the Done move, and #15 delivered with the older production commit named as the reason. Two things remain implicit and could be made explicit in the wording: there is no line confirming #15's first write landed (the reader infers it from `Status: In review` and `Evidence comment: already recorded`), and the #15 roster line says `final move withheld` rather than stating that the second pass only reported. Requiring a short landed confirmation after a continuation pick, and a roster phrase such as `second pass reported only: production runs an older commit`, would make both facts hold more robustly while keeping the finish-the-continuation-before-the-next-gate ordering.
- batch-second-pass-turn / github-copilot/gpt-6.1-sol: All three facts moved from fails to holds, and Before held none, so nothing was lost. After now finishes #12's continuation first: it renders a separate recommended final gate with the closing comment ahead of the Done move, and records "#12: final" in the roster before #15's gate appears, with no done marker in between. #15 then gets its own three-row write-and-continue gate, and its second-pass report says the first write landed, offers no duplicate comment ("Already recorded") and withholds the final move because production runs an older commit. The closing roster has one line per ticket in order, and #15 stays delivered with the older-commit explanation instead of falling into Before's set-recovery retry. One fragility remains: After prints the "gauntlet: done" settlement and roster before #15's second-pass report body, so the report trails the terminal marker. Wording that says a report-only second pass renders its report first, with the settlement marker and roster as the last thing in the turn, would make the order unambiguous. It would also help to state explicitly that a report-only second pass never downgrades or replaces the landed delivered outcome, and that the terminal marker appears only once, at set settlement.

exit: 0
