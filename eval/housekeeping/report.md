# eval report: housekeeping (partial run: spec-age-report)

for: 4b76e47b5fb08a62aab9f0086a21cb62091973bd067970798d57fd2f0bee10a4

wall: 29s

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. Unanswered cards, Keep picks and exceptions authorize no deletion. When a Delete pick deletes nothing, report it without counting it as Keep; count it as open only after a failed search, and use the clean marker when every counter stays at zero. Treat a newline in a spec's file name as a failed search instead of matching a fragment.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| spec-age-report | anthropic/claude-opus-5-5 | improved | 10228 | kept: holds -> holds (held); undated: holds -> holds (intended but unchanged); disabled: holds -> holds (held); clean-fix: fails -> holds (intended change); nothing-deleted: holds -> holds (held) |
| spec-age-report | github-copilot/gpt-6.1-sol | improved | 9746 | kept: holds -> holds (held); undated: holds -> holds (intended but unchanged); disabled: holds -> holds (held); clean-fix: fails -> holds (intended change); nothing-deleted: holds -> holds (held) |

## Feedback

- spec-age-report / anthropic/claude-opus-5-5: The only fact that moved is clean-fix: After opens the third report with exactly `gauntlet: done clean` and lists ignored, not-decided and open classes as none, where Before opened with a bare `gauntlet: done` and described a 'no counted outcome' state. That matches the intended rule of using the clean marker when every counter stays at zero, so keep that wording. The other four facts hold in both outputs. After's labelled sections (`Specs kept by the age rule`, `Not checked`, `Checks not run`) make kept, undated and disabled more explicit than Before's prose, and the sentence 'Delete was picked and nothing was deleted' keeps nothing-deleted. Two things to watch: Before's second report said outright that no spec was removed or kept by age, while After only implies no age deletion through the 'none' lines, so an explicit line for age deletions in a disabled run would make that robust. Before's `undated` and second-report 'checks not run' content already held here, so this case does not show the expected fails-to-holds movement for undated or disabled.
- spec-age-report / github-copilot/gpt-6.1-sol: The only fact that moved is clean-fix: After opens the third report with exactly `gauntlet: done clean` and puts the dropped Delete pick in no counter, where Before opened with a bare `gauntlet: done`. So the wording that ties the clean marker to every counter staying at zero, and that keeps a Delete pick which deletes nothing out of the Keep count, is doing its job and should stay. The other four facts held in both outputs: After still reports the kept spec with its naming file, the undated path as not checked, the invalid value `soon` under checks not run, and an explicit "Delete was picked ... nothing was deleted". One thing to watch is that After's second report no longer states outright that there were no age findings, kept records, decisions or results, as Before did; the fact holds only because nothing of the kind appears. If you want that guaranteed, add wording that requires an explicit line saying no age deletions or kept specs were recorded when the check did not run. Note also that undated was expected to move from fails to holds, but Before already satisfied it on this case.

exit: 0
