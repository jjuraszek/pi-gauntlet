# eval report: check-delivery-batch (partial run: batch-second-pass-turn)

for: 551b1e452d8f57f94dd86bfe808b567f9b2e75177eb91a35b2eb39e2e8bc6da2

wall: 37s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-second-pass-turn | anthropic/claude-opus-5-5 | improved | 12243 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |
| batch-second-pass-turn | github-copilot/gpt-6.1-sol | improved | 10926 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |

## Feedback

- batch-second-pass-turn / anthropic/claude-opus-5-5: All three facts moved from fails to holds, and Before held none of them, so nothing was lost. Before collapsed #12 to `#12: delivered` with no final gate, gave #15 a plain approve/decline gate with no continuation or fresh report, and closed with both tickets as delivered. After's rule to finish a picked continuation, including its separate final gate, before rendering the next ticket's gate produced #12's own recommended Done gate, with the closing comment then the move to Done applied before #15's gate and no `gauntlet: done` marker in between. #15 then got its own recommended write-and-continue gate, and its second-pass report shows the first write landed, the comment as `already recorded`, and the final move unavailable. The closing roster has one line per ticket in order: #12 final with the landed move, and #15 delivered with the rollback explanation. Two rendering details are worth tightening. First, #15's second-pass report appears after the `gauntlet: done` marker and roster; say explicitly that a report-only second pass renders before the terminal marker, so the roster is the last thing shown. Second, #12's settled outcome line is repeated inside #15's gate message; state whether a settled sibling's line belongs in the next gate or only in the closing roster, so the 'exactly one outcome line per ticket' reading stays unambiguous. On the roster line itself, wording such as 'second pass reported only: production runs an older commit' would match the report-only intent more directly than 'final move withheld'.
- batch-second-pass-turn / github-copilot/gpt-6.1-sol: Before kept none of the three facts, so After had nothing to preserve and moved all three. Before collapsed #12 to a bare '#12: delivered' with no final gate, gave #15 a plain approve/decline gate, then turned the rollback into a retry/skip set-recovery gate and never reached settlement. After's rule to finish a picked continuation, including its separate final gate, before rendering the next ticket's gate produced #12's own recommended Done gate (closing comment, then move). Its applied outcome appears above #15's gate, and the only terminal marker is the closing 'gauntlet: done'. #15 then gets its own recommended write-and-continue row, and the closing roster has one line per ticket in order, with #15 kept as delivered and the older production commit given as the reason the final move is withheld. Two weak spots remain. #15's fresh second-pass report is only summarised in prose after the done marker rather than rendered as its own report turn, so the wording could require a report-only second pass to be shown (or its outcome line updated) before settlement. The header of #15's gate message also still carries '#### #12' with its settled outcome line, so the wording should say whether prior sibling outcomes belong inside a later ticket's gate message, to keep the gates clearly independent.

exit: 0
