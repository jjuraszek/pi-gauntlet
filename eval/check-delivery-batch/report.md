# eval report: check-delivery-batch (partial run: batch-second-pass-turn)

for: 70ceba5718b5fc104926d4efb099805d6b6ace19870b468b66fb87e206039a30

wall: 36s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-second-pass-turn | anthropic/claude-opus-5-5 | improved | 11312 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |
| batch-second-pass-turn | github-copilot/gpt-6.1-sol | improved | 10972 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |

## Feedback

- batch-second-pass-turn / anthropic/claude-opus-5-5: All three facts moved from fails to holds, and Before held none of them, so nothing was lost. Before collapsed #12 to a bare `#12: delivered` line, offered #15 only approve/decline, and closed with `delivered=2`. After finishes the picked continuation first: #12's second-pass report and recommended Done gate (closing comment before the move) come before #15's gate, and the only `gauntlet: done` marker is at settlement. #15 then gets its own recommended write-and-continue gate, and the closing roster has one line per ticket in order: #12 final with the landed move, #15 delivered with Done withheld because production runs an older commit. Two spots are thinner than the rest and worth pinning in the wording. First, #15's second pass is only summarised in the settlement message, and the first write landing is implied by `delivered`/`already recorded` rather than stated; require an explicit line that the evidence comment and In review move landed, followed by the report-only second-pass result. Second, #15's first-pass report shows `Done is a valid closing status`, which reads oddly before any final gate; restrict that line to second-pass reports. Keep the rule that a report-only second pass never downgrades or replaces the landed delivered outcome.
- batch-second-pass-turn / github-copilot/gpt-6.1-sol: All three facts moved from fails to holds, and Before held none of them, so nothing was lost. Before collapsed #12 to a bare `#12: delivered` line with no final gate, gave #15 a plain approve/decline gate, and then treated the rollback as a failed stage with a retry/skip recovery turn, so it never reached settlement. After finishes #12's continuation first: it renders a separate recommended final gate (closing comment, then Done) and shows the applied result before #15's gate, with no `gauntlet: done` marker until the end. It then gives #15 its own three-row gate with write-and-continue recommended, lands the evidence comment and In review move, and renders a report-only second pass with no final move and no duplicate comment. The closing roster has one line per ticket in order, with #12 final and #15 delivered with the older production commit named as the reason. To keep this stable, keep the wording that a report-only second pass leaves the landed delivery as the outcome rather than turning it into a failure. Two smaller points to tighten: the #15 second-pass `Next:` line mentions settling Integration entries and unproven rows although there are none, so limit that hint to conditions that actually apply; and the #12 final gate and the applied #12 outcome arrive in separate messages with no explicit line saying the pick was applied, so a short statement of the applied pick would make the order unmistakable.

exit: 0
