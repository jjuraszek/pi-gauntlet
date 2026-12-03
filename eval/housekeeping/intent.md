for: a737cd379b9a16579a73585926528198424323baccaa94694b2509f1355a40fa

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. Unanswered cards, Keep picks and exceptions authorize no deletion.

## Expected to move
- spec-age-check-findings/unchecked: fails -> holds - Keep undated paths and failed name searches off the card.
- spec-age-report/undated: fails -> holds - Report an unusable file-name date as not checked.
- spec-age-setting-values/thresholds: fails -> holds - Compile the default or configured number of days.
- spec-age-setting-values/disabled: fails -> holds - Record off and invalid settings as checks not run.
- spec-age-card-delete/choices: fails -> holds - Offer only Delete and Keep on the age card.
- spec-age-card-list/entries: fails -> holds - Show dates beside every path on request.
- spec-age-card-uncommitted/history: fails -> holds - Warn that uncommitted text is not retained in history.
- spec-age-fix-recheck/kept: fails -> holds - Record a newly named spec as kept rather than deleting it.
