for: 4b76e47b5fb08a62aab9f0086a21cb62091973bd067970798d57fd2f0bee10a4

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. Unanswered cards, Keep picks and exceptions authorize no deletion. When a Delete pick deletes nothing, report it without counting it as Keep; count it as open only after a failed search, and use the clean marker when every counter stays at zero. Treat a newline in a spec's file name as a failed search instead of matching a fragment.

## Expected to move
- spec-age-check-findings/unchecked: fails -> holds - Keep undated paths and failed name searches off the card.
- spec-age-report/undated: fails -> holds - Report an unusable file-name date as not checked.
- spec-age-report/clean-fix: fails -> holds - End a Fix with zero counters using the clean marker, without counting the Delete pick as Keep.
- spec-age-setting-values/thresholds: fails -> holds - Compile the default or configured number of days.
- spec-age-setting-values/disabled: fails -> holds - Record off and invalid settings as checks not run.
- spec-age-card-delete/choices: fails -> holds - Offer only Delete and Keep on the age card.
- spec-age-card-list/entries: fails -> holds - Show dates beside every path on request.
- spec-age-card-uncommitted/history: fails -> holds - Warn that uncommitted text is not retained in history.
- spec-age-fix-recheck/kept: fails -> holds - Record a newly named spec as kept rather than deleting it.
