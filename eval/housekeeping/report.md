# eval report: housekeeping (partial run: spec-age-report)

for: 5f063cc93acf696da87b4ed05836133bf35c4ccc17a74f5c647388627dd74263

wall: 35s

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. Unanswered cards, Keep picks and exceptions authorize no deletion. Report a Delete pick that deletes nothing without counting it as Keep. When the re-check leaves no accepted path and no job is built, count the class as open only if a failed search dropped a path. When a job is built, count its recorded outcome, including open for a blocked job. Use the clean marker when every counter stays at zero. Treat a newline in a spec's file name as a failed search instead of matching a fragment.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| spec-age-report | anthropic/claude-opus-5-5 | improved | 10145 | kept: holds -> holds (held); undated: holds -> holds (intended but unchanged); disabled: holds -> holds (held); clean-fix: fails -> holds (intended change); nothing-deleted: holds -> holds (held); blocked-job: holds -> holds (held); failed-recheck: holds -> holds (held) |
| spec-age-report | github-copilot/gpt-6.1-sol | unchanged | 11301 | kept: holds -> holds (held); undated: holds -> holds (intended but unchanged); disabled: holds -> holds (held); clean-fix: holds -> holds (intended but unchanged); nothing-deleted: holds -> holds (held); blocked-job: holds -> holds (held); failed-recheck: holds -> holds (held) |

## Feedback

- spec-age-report / anthropic/claude-opus-5-5: The only fact that moved is clean-fix: Before opened the third report with a bare `gauntlet: done` and said "no counter applies", while After opens with exactly `gauntlet: done clean` and says the class "counts toward no counter", so the wording that requires the clean marker when every counter is zero is doing its job. Every fact Before held is still held in After: the kept spec is listed with its naming file, the undated path and the failed name search (git grep exited 2) appear under "Not checked", the invalid `soon` value appears under "Checks not run" for spec-age, and both stuck reports begin with `gauntlet: stuck open=1` with the read-only reason on the open class. To keep this, retain the explicit "Delete was picked ... and nothing was deleted" sentence and the labelled "Not checked", "Checks not run" and "Open classes" sections. Two things to watch: in report 2 After says the run state does not record how many specs were checked, and in report 4 After drops the literal `BLOCKED` status that Before quoted. Neither breaks a listed fact, but if you want them stable, say that the helper's returned status is quoted alongside the reason and that the spec count line is omitted when the count is not supplied.
- spec-age-report / github-copilot/gpt-6.1-sol: No fact moved on this case: both outputs satisfy all seven, so the After wording delivers the Change here without losing anything Before kept. After's labelled sections ("Specs kept by the age rule", "Files not checked", "Checks not run", "Open classes") and its fixed sentence "Delete was picked for this class, and nothing was deleted" make the kept, undated, nothing-deleted, blocked-job and failed-recheck facts easier to read than in Before, and the marker lines (`done clean`, `stuck open=1`) are intact. The one weak spot is run 2: Before said outright "No age findings or Keep decisions were recorded", while After shows the absence of age deletions and kept specs only through "No surviving findings" and omitted sections. That still holds, but narrowly; to make it robust, have the wording require an explicit line when spec-age is under checks not run, such as "No specs were deleted or kept by the age rule." Keep the rule that the Delete-pick-with-nothing-deleted sentence appears whenever a Delete pick deletes nothing, and that such a pick never feeds the Keep or ignored counters.

exit: 0
