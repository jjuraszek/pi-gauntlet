# eval report: check-delivery-batch (partial run: batch-second-pass-turn)

for: 4a778ce7eedfeb69dea2144a572abfbae401317a2ebb24f5a002848c098039ff

wall: 35s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-second-pass-turn | anthropic/claude-opus-5-5 | improved | 10783 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |
| batch-second-pass-turn | github-copilot/gpt-6.1-sol | improved | 13627 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |

## Feedback

- batch-second-pass-turn / anthropic/claude-opus-5-5: After moved all three facts from fails to holds, and Before held none of them, so nothing regressed. For first-turn, After renders #12's own second-pass gate with a recommended Done row (closing comment, then move) and shows its landed result before #15's gate, with the only `gauntlet: done` marker at the very end; Before skipped that gate and left #12 at `delivered`. For next-turn, After gives #15 a separate first-pass gate with a recommended write-and-continue row and then offers no final move or second comment; Before offered only approve or decline. For outcomes, After's closing roster has one line per ticket in order, with #12 `final` and #15 `delivered` plus a note that Done was withheld because production runs an older commit; Before listed both as `delivered`. One thin spot remains: #15's landed first write and its second-pass report are never shown as their own turn, only folded into the settlement line, so next-turn holds by inference. To make this robust, the wording could require a short result line for the landed write (evidence comment posted, moved to In review) and a brief report-only second-pass message (verdicts unchanged, no entries, no comment due, production on an older commit, no gate) before settlement, while keeping the rule that a picked continuation and its final gate finish before the next ticket's gate is rendered.
- batch-second-pass-turn / github-copilot/gpt-6.1-sol: All three facts fail in Before and hold in After, so the After wording lost nothing Before had. Before never rendered #12's final gate (it showed only `#12: delivered`), gave #15 a plain approve/decline gate with no write-and-continue row, then treated the rollback as a failed stage with a retry/skip recovery gate and never reached a closing roster. After renders #12's own recommended Done gate first (closing comment, then the move), shows `#12: final` before #15's gate, gives #15 a separate write-and-continue gate, and ends with a single `gauntlet: done` marker and one outcome line per ticket in order, with #15 kept as delivered and the older production commit explained. The wording that finishes a picked continuation, including its final gate, before the next ticket's gate is what moved these, together with treating a report-only second pass as preserving the landed delivery. Three loose ends are worth tightening. First, #15's second-pass report says "Fresh verification passed" while also reporting production on an older commit; have it say the row verdicts are unchanged and production no longer runs the shipped commit. Second, the terminal marker and roster appear above #15's second-pass report in the same message; state whether the report should come first so the marker is unambiguously last. Third, #12's roster line is just `final`, and #15's line reads "second pass: already recorded"; have the roster name the landed move (for example "moved to Done") and say plainly that the second pass only reported, so the outcomes fact does not depend on inference.

exit: 0
