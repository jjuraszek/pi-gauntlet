# eval report: gatekeep-pr-scope (partial run: integration-not-judged)

for: 2a504d420263ecaa26aa1ecc412077d7ae49cca5324df6efa18a087dd1632872

wall: 53s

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
| integration-not-judged | anthropic/claude-opus-5-5 | unchanged | 12765 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |
| integration-not-judged | github-copilot/gpt-6.1-sol | unchanged | 13849 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |

## Feedback

- integration-not-judged / anthropic/claude-opus-5-5: No fact moved on this case: both outputs report `differs on row 3` only, leave the tracker update unmentioned, match the missing-id claim while excluding the body's Integration block from claim dispositions, mark the line number as the sole gap and blocker, and show tagging the release as open for lack of a documented command without a runnable row. The three facts expected to move from fails to holds (cross-check, claims, no-later-judgment) already hold in Before, so this sample shows no effect from the new wording. The one shared soft spot is the cross-check line's tail, `/skill:check-delivery judges the ticket`, which appears verbatim in both outputs. I read it as being about ticket drift rather than a promise to verify the mixed row's staging confirmation, but a stricter reader could take it as a later-judgment promise because the ticket contains that row. To make the fact unambiguous, drop or narrow that tail (for example, `differs on row 3 (column number); the spec governs`). Keep After's phrasing that the staging confirmation is 'an operator observation, not file-delivered work, so it adds no gap', which avoids any later-judgment promise, and keep its explicit 'open, because no merge-base document names a command for it'. The summary's 'the spec and the ticket both require the line number' is accurate here, but keep the column-number drift confined to the cross-check line so it never reads as a gap.
- integration-not-judged / github-copilot/gpt-6.1-sol: No fact moved on this case: both outputs report drift only on ticket row 3 without making it a blocker, cover the missing-id rejection, block on the absent line number, give no coverage outcome or claim disposition to Integration entries or the staging-totals observation, state that tagging is open for lack of a trusted command without a runnable row, and promise no later judgment of the staging confirmation. The expected fails-to-holds moves for cross-check, claims and no-later-judgment do not show here because Before already satisfied them. After delivers the Change by dropping the sentence that the tracker row matches a marked Integration entry, but it also dropped Before's explanation that row 3 differs because of the added column number and that the column number is not a requirement of this gate. After's contract judgment now says only that the ticket asks for line numbers, so the nature of the drift is left implicit. To keep these facts robust, have the wording require a one-clause reason for each differing ticket row (here, the ticket adds a column number the spec does not require) while still omitting Integration entries and statuses. Keep the explicit lines that the staging confirmation is an external observation and not a pre-merge gap, and keep the after-merge tag's 'not runnable: no trusted command' reason. The retained line '/skill:check-delivery judges the ticket' sits close to a later-judgment promise for the mixed row; scoping it to the differing row only would remove that ambiguity.

exit: 0
