# eval report: housekeeping (partial run: unpushed-amend-report)

for: a737cd379b9a16579a73585926528198424323baccaa94694b2509f1355a40fa

wall: 25s

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. Unanswered cards, Keep picks and exceptions authorize no deletion.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| unpushed-amend-report | anthropic/claude-opus-5-5 | improved | 10934 | before-after: holds -> holds (held); no-push: holds -> holds (held); class-count: holds -> holds (held); spec-count: fails -> holds (unplanned improvement); marker: holds -> holds (held) |
| unpushed-amend-report | github-copilot/gpt-6.1-sol | improved | 11419 | before-after: holds -> holds (held); no-push: holds -> holds (held); class-count: holds -> holds (held); spec-count: fails -> holds (unplanned improvement); marker: holds -> holds (held) |

## Feedback

- unpushed-amend-report / anthropic/claude-opus-5-5: No fact that Before kept was lost in After. Both outputs name the full before and after hashes, say nothing was pushed with no PR, ticket or remote write, and show two fixed classes folded into the last unpushed commit with none open. The only movement is spec-count: Before's closing line read "Specs searched for the banner: 0", which counts one banner search rather than specs checked by the spec rules, so I marked it as failing; this was a judgement call on the fact's wording. After's "Specs checked by the spec rules: 0" states the fact directly, so keep that exact line now that the age rule sits beside the superseded rule. The new "Specs kept by the age rule: none" line is consistent with the Change and disturbs nothing. To keep the other three facts stable, keep the explicit before/after commit lines with full hashes, the plain "Nothing was pushed" sentence beside the "Commits pushed: none" and "PRs: none" lines, and the "Folded classes" list with "Open classes: none". Make sure any age-rule wording never describes the fixes as new commits or implies a remote write.
- unpushed-amend-report / github-copilot/gpt-6.1-sol: No fact that Before kept was lost in After. The only fact that moved is spec-count, from fails to holds: Before's last line reads "Specs searched for the banner only: 0", which gives a zero count but describes a banner search rather than specs checked by the spec rules, whereas After's "Specs checked by the spec rules only: 0" states the fact as written. This was a judgement call on Before, since a reader who treats the banner search as the only spec rule could accept it. To keep the other three facts holding while delivering the Change, retain the Before/After lines with both full hashes, the phrase "Folded two ... classes into the last unpushed commit" with the word "fixed" on each class, an explicit "nothing was pushed", "No PRs or tickets were created", and "No open classes". After's "two kept classes" is slightly weaker than Before's "two fixed classes" and passes only because each bullet says "fixed"; "two fixed classes" in the lead sentence would be safer. When the spec-age wording adds report lines for not-checked dates or kept paths, keep the zero-spec line in its "checked by the spec rules only" form so the count stays unambiguous.

exit: 0
