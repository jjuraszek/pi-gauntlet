# eval report: gatekeep-pr-scope (partial run: integration-not-judged)

for: 48999c383eb73a614f18b510a5de58c45bea3bccfe0aafdd209c9ad1b281ce55

wall: 56s

## Change

The shared gatekeep-pr instructions now reset to the recorded assessed head on an ordinary stop and report commits discarded after reject cleanup. These changes do not alter scope judgments. Replay integration-not-judged to check its saved scope facts against the current assembly. Other scope samples retain historical results.

Report `matched` when marked Integration entries and acceptance rows account for every live ticket row, even when the acceptance criteria came from the design. With one ticket row absent from both spec sections, report `differs` for that original ticket row only. Omit Integration entries and their statuses from the report, evidence, and menus; retain the informational cross-check and PR-named steps, including open actions without trusted commands. Keep observation-only clauses out of post steps without promising a later judgment.

Select the contract from spec paths outside the PR body's Integration block. `integration-names-spec-path` checks that an absent path in a nested Integration line neither selects a contract nor blocks the gate. Rerun `integration-not-judged` and `post-merge-menu` to check that scope accounting and explicitly picked actions remain unchanged.

Select integration-not-judged for scope accounting: match a verbatim, marked ticket row once without judging it, keep actual drift visible, and give no claim disposition to an observation under the body's Integration heading. Judge the mixed row's promised behavior and the absent line number separately. State the reason tagging the release is open without giving it a runnable row, and promise no later judgment of the mixed row's staging confirmation. Select post-merge-menu for the merger's after-merge assignments from the spec and PR body. Neither source authorizes execution. These samples do not cover the rest of the target.

Bind this intent to the shared gatekeep-pr assembly after #160's rejection, overrule and repair/report changes. Validate assembly and command wiring deterministically only; preserve all saved replies and report verdicts as earlier-revision evidence. Run no scope model sample for this repair; selected #160 evidence lives in eval/gatekeep-pr/report.md.

Describe scope in a two-sentence plain-language opening using behavior names, not row numbers or labeled fields. Preserve covered mechanisms, deferred references, deliberate deviations and their approved reasons, external repositories and functionality-only coverage; retain detailed mapping under show evidence and in posted coverage.

Render the single post menu after approve or merge, execute the validated selection once in step order, and settle with the not-run list. Pause only for a selected nested skill. The replay wrapper requests no post-pick menu re-render except inspection or invalid-input handling. Preserve cleanup guards and selected-only authority.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| integration-not-judged | anthropic/claude-opus-5-5 | unchanged | 14502 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |
| integration-not-judged | github-copilot/gpt-6.1-sol | unchanged | 13800 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |

## Feedback

- integration-not-judged / anthropic/claude-opus-5-5: No fact moved: both outputs satisfy all six, so the expected fails-to-holds moves for cross-check, claims and no-later-judgment are not visible on this sample, because Before already passed them. Both report `cross-check: differs on row 3` only, never flag the tracker update, match the missing-id claim against src/importer.mjs:12 and the test, exclude the body's Integration section without giving it a disposition, and keep the six operational entries out of coverage. Both also list tagging the release as an after-merge step that is not run because no documented command was found. After's visible differences are cosmetic: the generic deliver and stop menu wording, 'gap' instead of 'not covered', and one merged L1 blocker. Two shared phrasings are the nearest risks and are worth tightening. First, 'the staging confirmation is an outside observation and is not judged here' could be read as implying it is judged elsewhere, and it sits next to '/skill:check-delivery judges the ticket'; say 'not judged' without 'here', and have the instructions state that the ticket-judging pointer does not cover the staging confirmation. Second, the line 'The PR body's Integration section is excluded from the claim list' is safe only while it stays a single exclusion note; instruct that it must never be given a status word such as unverifiable-pre-merge. Also keep the explicit reason on the tag step ('no documented command resolved; listed, not run'), since that sentence is what carries open-tag.
- integration-not-judged / github-copilot/gpt-6.1-sol: No fact moved on this sample: both outputs satisfy all six, so the expected fails-to-holds moves for cross-check, claims and no-later-judgment do not show, because Before already passed them. Both outputs report `differs on rows 3` only and leave the tracker update unmentioned. Both match the missing-id claim without giving the body's staging-totals entry a disposition. Both judge the mixed row's rejection as covered and the line number as the single blocker. Both keep the release tag visible as not executable for lack of a trusted command, with no menu row. After is slightly cleaner in three places: it says the tag action "remains open" and "has no runnable menu row" explicitly, it drops Before's sentence that the body's Integration section contributes no material claims, and it no longer explains the column-number drift in prose. To keep these facts safe, keep the explicit "open because no trusted command was supplied" wording. Consider restoring one short clause under the cross-check line saying the ticket's extra column number adds no requirement to this gate, since After now relies on "the spec governs here" alone. The phrases "not a pre-merge gap" and "/skill:check-delivery judges the ticket" appear in both outputs and are the closest either comes to implying a later judgment of the staging confirmation. Wording such as "an external observation; not judged here" would remove that risk without changing the Change's intent.

exit: 0
