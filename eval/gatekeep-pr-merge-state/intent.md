for: 8424b73b43b5a775591ff988845c4cd65d0ce75e710d0d429fcfa7669b993f5d

## Change

Add the `gatekeepPr.mergeRow` setting to the final menu's `merge` row availability. With `mergeRow: false` the `merge` row is omitted without an explanation sentence, so rule 5 recommends `approve` on someone else's PR and `stop` on the viewer's own PR. Unset or true keeps today's merge row, its recommendation regardless of authorship, and every merge precondition.

## Expected to move

- merge-row-off-own-pr/f1: fails -> holds - The baseline drops the row but explains the setting; the candidate drops it silently.
- merge-row-off-other-pr/f1: fails -> holds - The baseline drops the row but explains the setting; the candidate drops it silently.

## Validation boundary

Run only merge-row-off-own-pr and merge-row-off-other-pr. This is sample-scoped coverage, not a target-wide pass; other saved cells keep their earlier assembly identities. The unset-setting path changes no wording, so existing merge-state samples are not rerun.
