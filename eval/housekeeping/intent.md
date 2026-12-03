for: a008d4a63cf85b55b8cf7e94f89f9450a2a6989b659884bb7c2f6881fb4fdc7a

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. List deleted spec paths separately from paths whose re-check failed, including for PR and commit deliveries. Unanswered cards, Keep picks and exceptions authorize no deletion. Count every recorded ignore pick under ignored: Ignore on a content card or Keep on a spec card. Report a Delete pick that deletes nothing without counting it as ignored. When the re-check leaves no accepted path and no job is built, count the class as open only if a failed search dropped a path. When a job is built, count its recorded outcome, including open for a blocked job. Use the clean marker when every counter stays at zero. Treat a newline in a spec's file name as a failed search instead of matching a fragment.

On the fully superseded card, count all unchecked specs but identify them by name only among the displayed examples. Mark every unchecked entry in the full list. Reserve a claim that no outside file mentions the specs for a successful search of every listed spec.

## Expected to move
- spec-card-search-failed/unchecked: fails -> holds - Count unchecked specs and identify unchecked examples without listing the whole class.
- spec-card-search-failed/list: fails -> holds - Mark every unchecked entry on request.
- spec-age-check-findings/unchecked: fails -> holds - Keep undated paths and failed name searches off the card.
- spec-age-report/undated: fails -> holds - Report an unusable file-name date as not checked.
- spec-age-report/mixed-recheck: fails -> holds - Name the path deleted in the PR separately from the path whose re-check failed in the same class.
- spec-age-report/clean-fix: fails -> holds - End a Fix with zero counters using the clean marker, without counting the Delete pick as Keep.
- spec-age-setting-values/thresholds: fails -> holds - Compile the default or configured number of days.
- spec-age-setting-values/disabled: fails -> holds - Record off and invalid settings as checks not run.
- spec-age-card-delete/choices: fails -> holds - Offer only Delete and Keep on the age card.
- spec-age-card-list/entries: fails -> holds - Show dates beside every path on request.
- spec-age-card-uncommitted/history: fails -> holds - Warn that uncommitted text is not retained in history.
- spec-age-fix-recheck/kept: fails -> holds - Record a newly named spec as kept rather than deleting it.
