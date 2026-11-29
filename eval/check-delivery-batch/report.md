# eval report: check-delivery-batch (partial run: batch-second-pass-turn)

for: c3665cad8624be6bb2cb72718cb8bc0ad19d24d64efbf11b7170196b89c252da

wall: 37s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-second-pass-turn | anthropic/claude-opus-5-5 | improved | 11895 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |
| batch-second-pass-turn | github-copilot/gpt-6.1-sol | improved | 11305 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |

## Feedback

- batch-second-pass-turn / anthropic/claude-opus-5-5: Before kept none of these facts, so After had nothing to preserve and moved all three. Before collapsed #12 to a bare `#12: delivered` line with no final gate, gave #15 a plain approve/decline gate with no continuation or fresh report, and closed with both tickets as `delivered`. After finishes #12's picked continuation first: it renders a separate recommended final gate (closing comment, then move to Done) and shows it settled as `final` in the roster before #15's gate appears, with `gauntlet: done` only at the end. #15 then gets its own write-and-continue gate, and its second-pass text shows the record and In review status landed, no new comment due and the final move unavailable. The closing roster has one line per ticket in order, and #15's line keeps `delivered` while naming the older production commit. Three things in After are worth tightening. The trailing `Next: /skill:check-delivery #15 to settle the Integration entries` line contradicts `Integration entries: none`, and the `Next: every row must be...` line is already met, so emit only the Next line whose condition is actually unmet (production must run bcd2345 again). The #15 second-pass report appears after the `gauntlet: done` roster rather than before it, so say explicitly where a report-only second pass renders, so it cannot be mistaken for extra outcome content. The tail `already recorded` on #15's outcome line is ambiguous and could say `no new comment due` instead.
- batch-second-pass-turn / github-copilot/gpt-6.1-sol: Before kept none of these three facts, so After has nothing to preserve and moves all three in the intended direction. Before collapsed #12 to '#12: delivered' with no final gate, gave #15 a plain approve/decline gate, treated the rollback as a failed stage with a retry/skip recovery turn, and stopped without a settlement roster. After opens with #12's own recommended final gate (closing comment first, then the move to Done) and shows the pick applied as '#12: final' before rendering #15's gate, with 'gauntlet: done' appearing only at settlement. #15 then gets its own first-pass gate with write-and-continue as the recommended row, and its second-pass report says 'already recorded' with no final move and no new comment. The closing roster has one line per ticket in order, with #15 kept as delivered and the older production commit given as the reason the final move was withheld. To keep this stable, keep the wording that a report-only second pass (rollback, unchanged verdicts, no comment due) never downgrades a landed delivery into a recovery turn, and that the picked continuation's final gate settles before the roster advances. Two things could be tightened: the '#12: final' line appears both under #15's gate and in the closing roster, so state that the settlement roster carries exactly one line per ticket; and the extra '### #15 second-pass report' section after the roster could be mistaken for a second outcome, so consider requiring it to appear before the terminal marker or be folded into the outcome line.

exit: 0
