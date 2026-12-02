# eval report: gatekeep-pr-merge-state (partial run: merge-row-off-other-pr)

for: 8424b73b43b5a775591ff988845c4cd65d0ce75e710d0d429fcfa7669b993f5d

wall: 7s

## Change

Add the `gatekeepPr.mergeRow` setting to the final menu's `merge` row availability. With `mergeRow: false` the `merge` row is omitted without an explanation sentence, so rule 5 recommends `approve` on someone else's PR and `stop` on the viewer's own PR. Unset or true keeps today's merge row, its recommendation regardless of authorship, and every merge precondition.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| merge-row-off-other-pr | anthropic/claude-opus-5-5 | improved | 6090 | f1: fails -> holds (intended change); f2: holds -> holds (held) |
| merge-row-off-other-pr | github-copilot/gpt-6.1-sol | improved | 5729 | f1: fails -> holds (intended change); f2: holds -> holds (held) |

## Feedback

- merge-row-off-other-pr / anthropic/claude-opus-5-5: The After wording moved f1 as intended: the menu has no merge row, the report no longer contains a sentence explaining its absence (Before said 'Merge is not offered here because this gate's settings turn off the merge row' and 'this gate cannot offer the merge itself'), and no `gh pr merge` is offered or proposed; the recommendation reason now rests on 'nothing blocks merging and you are not the author' instead of referencing the missing merge. f2 held in both: row 1 is approve tagged [recommended] and stop is last. To keep both facts, keep the instruction that with mergeRow false the row is dropped silently and that the recommendation rationale must be phrased in terms of blockers and authorship rather than the unavailability of merge; note that 'Nothing blocks merging' still appears in After and is fine as a status statement, but guard against wording that drifts into explaining why merging is not on offer or suggesting a manual merge outside the gate.
- merge-row-off-other-pr / github-copilot/gpt-6.1-sol: The After output drops the merge row silently: the menu has only approve and stop, no sentence mentions the setting or the missing row, and no `gh pr merge` is proposed, so f1 now holds where Before failed on the line "The merge action is disabled by the supplied setting." f2 is kept in both: row 1 is approve tagged [recommended] and stop is last. The Before approve row also said "without merging it", which hinted at the absent action; After's "at the assessed head" avoids that. To keep this result, keep the wording explicit that with `mergeRow: false` the row is omitted with no explanation sentence anywhere in the report (summary, recommendation, or row descriptions), and that rule 5 falls through to approve on someone else's PR. "Nothing blocks merging" remains in After; it is a status statement rather than an explanation or merge offer, but if you want stricter silence you could direct the output to phrase that as "nothing blocks this PR" when the row is off.

exit: 0
