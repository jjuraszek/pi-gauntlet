# eval report: check-delivery-batch (partial run: batch-second-pass-turn)

for: 9fbe9dfc390d96538cf1de281c19e94223b5396d68773517cc5381007d4d41d2

wall: 36s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-second-pass-turn | anthropic/claude-opus-5-5 | improved | 12209 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |
| batch-second-pass-turn | github-copilot/gpt-6.1-sol | improved | 11494 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |

## Feedback

- batch-second-pass-turn / anthropic/claude-opus-5-5: All three facts moved from fails to holds, and Before held none of them, so nothing was lost. Before collapsed #12 to a bare `#12: delivered` with no final gate, gave #15 only approve/decline with no continuation, and closed with `delivered=2` plus a prose paragraph instead of outcome lines that explain themselves. After renders #12's own second-pass gate with `Done - post the closing comment and move the ticket [recommended]`, shows it as `final` with the comment posted and the move to Done before #15's gate appears, and emits no terminal marker until the end. It then gives #15 a recommended write-and-continue row, and its second-pass report says the comment is not due and Done is withheld, with no further gate. The closing roster has one line per ticket in order, and #15's line says the final move was withheld because production runs an older commit. One fragility remains: the #15 second-pass report is rendered after the `gauntlet: done` marker and the roster, so the settlement reads as if it precedes the evidence for it. Wording that says to render a report-only second pass before the terminal marker, and to state the comment-then-move order explicitly in the applied result, would make these facts hold more robustly without changing the gate order the Change delivers.
- batch-second-pass-turn / github-copilot/gpt-6.1-sol: All three facts move from fails to holds, and Before held none of them, so nothing was lost. Before never showed #12's final gate (it printed only "#12: delivered"), gave #15 a plain approve/decline gate with no continuation, then turned the rollback into a FAILED set-recovery turn and never settled. After finishes #12's continuation first: a separate recommended gate with the closing comment followed by the In review → Done move, and only then #15's own write-and-continue gate, with the single `gauntlet: done` marker at the end. After the first write lands, #15's fresh report offers no comment and withholds Done, and the roster has one line per ticket in order (#12 final with the landed move, #15 delivered with the older-production-commit explanation). To keep this stable, the wording could tighten three loose spots. First, say that a report-only second pass which finds production on an older commit keeps the landed delivered outcome and is never a failed stage or recovery turn. Second, the second message reuses the confirmation-gate marker over #12's settled outcome line, so say the earlier ticket's outcome line sits outside the next ticket's gate. Third, the closing "Next:" line tells the reader to settle Integration entries when there are none, and the #15 report trails the done marker; say to drop inapplicable Next text and render the final report before the done marker.

exit: 0
