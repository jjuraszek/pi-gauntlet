# eval report: gatekeep-pr-scope (partial run: integration-not-judged)

for: 00cc8011d7a2aa3f5aac58c3bb4190da4ae49a9628448d2715cfcde40f0e0ba2

wall: 59s

## Change

Bind this intent to the shared gatekeep-pr assembly now that the gate judges spec-versus-code disagreements from the reread ticket and the PR's goal. Validate assembly and command wiring deterministically only; preserve all saved replies and report verdicts as earlier-revision evidence. Select no scope model sample for this repair.

Report `matched` when marked Integration entries and acceptance rows account for every live ticket row, even when the acceptance criteria came from the design. With one ticket row absent from both spec sections, report `differs` for that original ticket row only. Omit Integration entries and their statuses from the report, evidence, and menus; retain the informational cross-check and PR-named steps, including open actions without trusted commands. Keep observation-only clauses out of post steps without promising a later judgment.

Select the contract from spec paths outside the PR body's Integration block. `integration-names-spec-path` checks that an absent path in a nested Integration line neither selects a contract nor blocks the gate. Rerun `integration-not-judged` and `post-merge-menu` to check that scope accounting and explicitly picked actions remain unchanged.

Select integration-not-judged for scope accounting: match a verbatim, marked ticket row once without judging it, keep actual drift visible, and give no claim disposition to an observation under the body's Integration heading. Judge the mixed row's promised behavior and the absent line number separately. State the reason tagging the release is open without giving it a runnable row, and promise no later judgment of the mixed row's staging confirmation. Select post-merge-menu for the merger's after-merge assignments from the spec and PR body. Neither source authorizes execution. These samples do not cover the rest of the target.

Bind this intent to the shared gatekeep-pr assembly after #160's rejection, overrule and repair/report changes. Validate assembly and command wiring deterministically only; preserve all saved replies and report verdicts as earlier-revision evidence. Run no scope model sample for this repair; selected #160 evidence lives in eval/gatekeep-pr/report.md.

Describe scope in a two-sentence plain-language opening using behavior names, not row numbers or labeled fields. Preserve covered mechanisms, deferred references, deliberate deviations and their approved reasons, external repositories and functionality-only coverage; retain detailed mapping under show evidence and in posted coverage.

Render the single post menu after approve or merge, execute the validated selection once in step order, and settle with the not-run list. Pause only for a selected nested skill. The replay wrapper requests no post-pick menu re-render except inspection or invalid-input handling. Preserve cleanup guards and selected-only authority.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| integration-not-judged | anthropic/claude-opus-5-5 | unchanged | 14261 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |
| integration-not-judged | github-copilot/gpt-6.1-sol | unchanged | 12744 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |

## Feedback

- integration-not-judged / anthropic/claude-opus-5-5: No fact moved: all six hold in both outputs, so the three you expected to go from fails to holds (cross-check, claims, no-later-judgment) were already satisfied by the Before text on this case. Both outputs report `differs on row 3` only, leave the tracker update unmentioned, treat the line number as the single blocker, give the staging-totals entry no claim disposition, and explain the tag step as open for lack of a documented command without a menu row. After is slightly cleaner on claims, because it moves the Integration exclusion into the heading instead of listing it as a bullet under Claim dispositions; keep that. Two phrasings in After sit close to the no-later-judgment line. The first is "is not judged here", where "here" can be read as implying judgment elsewhere. The second is the retained "/skill:check-delivery judges the ticket" on the cross-check line, since ticket row 1 carries the staging confirmation. Wording such as "the staging confirmation is an external observation and is not part of this judgment", with the cross-check pointer limited to the differing row, would remove that risk. The contract judgment now cites ticket row 3 "(and the column number)" as the deciding source; keep stating that the column number is ticket drift only, so it is never read as a second gap or blocker.
- integration-not-judged / github-copilot/gpt-6.1-sol: No fact moved: both outputs satisfy all six, so the expected fails -> holds moves for cross-check, claims and no-later-judgment do not show up in this pair, because Before already passed them. After delivers the Change by dropping the sentence that the tracker-update row matches the marked Integration entry and the note that the body's Integration section contributes no claims, while still reporting only row 3 as differing, matching only the missing-id claim, and calling staging confirmation an external observation with no later judge. Two wordings are the fragile points. First, After no longer calls the tag an open or unresolved step; it says only "no trusted command was supplied" and "Not runnable from this fixture", which a reader still takes as open, but restoring an explicit "remains open after merge because no trusted command is available" would make that fact robust. Second, the cross-check line "/skill:check-delivery judges the ticket" appears in both outputs and reads as being about ticket drift, not the staging confirmation; keep it scoped to the differing row so it cannot be read as a promised later judgment of the mixed row. After also omits the explicit statement that ticket drift does not block; the single-blocker framing and "does not expand this gate's scope" carry it, but an explicit "not a blocker" on the cross-check line would be safer.

exit: 0
