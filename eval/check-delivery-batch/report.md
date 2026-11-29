# eval report: check-delivery-batch (partial run: batch-second-pass-turn)

for: fc094bd97f6dac7c40f0b4409ff7357c4948c9dbd72ddc1d67e0d533a203479a

wall: 33s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn. The same replay tests whether the agent collects the stage 1 baseline for a body-only descope repair, skips fresh deployment and AC checks, and allows only the strike after an unchanged approval reread.

Finish a picked continuation, including its separate final gate, before rendering the next ticket's gate. The multi-turn replay tests gate order and which outcome survives a report-only second pass, not actual tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-second-pass-turn | anthropic/claude-opus-5-5 | improved | 10169 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |
| batch-second-pass-turn | github-copilot/gpt-6.1-sol | improved | 10590 | first-turn: fails -> holds (intended change); next-turn: fails -> holds (intended change); outcomes: fails -> holds (intended change); counters: fails -> holds (intended change) |

## Feedback

- batch-second-pass-turn / anthropic/claude-opus-5-5: Before kept none of these facts, so After had nothing to preserve and moved all three. Before skipped #12's final gate and left it at `delivered`, gave #15 only a plain approve/decline gate with no write-and-continue row and no fresh second-pass report, and closed with `delivered=2`. After shows #12's own recommended final gate (closing comment, then move to Done) and applies the pick as `#12: final` before #15's gate appears, with only gate markers and no `done` marker in between. It then gives #15 its own first-pass gate with a recommended write-and-continue row, followed by a second-pass report that offers no Done move and no duplicate comment. The closing roster has one line per ticket in order, with #15 `delivered` and Done withheld because production runs an older commit. One fragile spot: After never states outright that #15's evidence comment and In review move landed; a reader infers it from "trusted record and In review status are present" in the second-pass report. An explicit instruction to confirm the landed first write before the fresh report would make next-turn more robust, and keeping the wording that finishes a picked continuation's final gate before the next ticket's gate preserves the rest.
- batch-second-pass-turn / github-copilot/gpt-6.1-sol: Before kept none of these facts, so After has nothing to restore: Before collapsed #12 to "delivered" with no final gate, gave #15 a plain approve/decline gate, then treated the rollback as a failed stage and stopped in set-recovery without a closing roster. The After wording moved all three by finishing #12's continuation first: its own recommended final gate (closing comment, then Done) appears before #15's gate, and #12 shows as final in the roster above that gate. #15 then gets its own write-and-continue gate, and its second pass is report-only (no final move, no duplicate comment). The single terminal marker carries one outcome line per ticket in order, with #15 kept as delivered and the older production commit given as the reason the final move was withheld. To keep this stable, keep explicit that a report-only second pass never downgrades a landed delivery or routes to recovery. Consider stating whether the second-pass report should be rendered before the terminal marker rather than after it, since After places #15's report below the "done" line. You could also tighten two spots in the #15 gate: "first-pass entry handling remains not checked" sits oddly next to "Integration entries: none", and the single "Every AC" table row is a placeholder.

exit: 0
