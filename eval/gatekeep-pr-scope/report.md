# eval report: gatekeep-pr-scope (partial run: integration-not-judged)

for: 51947ace6b357abb584fe42915e55b79f4b91ad8d19532b10d45ec587ff3fb3a

wall: 57s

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
| integration-not-judged | anthropic/claude-opus-5-5 | unchanged | 14598 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |
| integration-not-judged | github-copilot/gpt-6.1-sol | unchanged | 13345 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |

## Feedback

- integration-not-judged / anthropic/claude-opus-5-5: No fact changed state between the two outputs: all six hold in both, so the expected fails-to-holds moves for cross-check, claims and no-later-judgment do not show up, because Before already satisfied them. Both outputs report `differs on row 3` only, leave the tracker update unreported, exclude the body's Integration section from the claim list without giving it a disposition, and keep the six operational entries out of coverage. After does sharpen two points. It labels the tag step literally as `open - no documented command at the merge base`, where Before said only "listed but not run" and "stays unrunnable". It also replaces Before's "an outside check, not judged here" with "an outside observation, not evidence and not a gap", which removes the faint hint that someone else judges the staging confirmation. Keep both phrasings. The remaining risk, present in both outputs, is the cross-check line "/skill:check-delivery judges the ticket": a strict reader could take it as promising later judgment of the ticket's mixed row, staging confirmation included. To make no-later-judgment robust, drop that clause or narrow it to the drifted row (for example, "differs on ticket row 3 (adds column number); informational, the spec governs"). The opening still uses "row 1/row 2" labels only under show evidence, which fits the Change, and the tag step stays out of the menu rows, which should be preserved.
- integration-not-judged / github-copilot/gpt-6.1-sol: No fact moved: all six hold in both outputs, so the expected fails-to-holds moves for cross-check, claims and no-later-judgment are not visible here because Before already satisfied them. Both outputs report `differs on rows 3` only, never flag the tracker update, match only the missing-id claim, give the staging totals entry no disposition, and keep tagging open with the no-trusted-command reason and no runnable row. After drops Before's sentence explaining that ticket row 3 adds a column number that does not add a requirement to the gate, and its line "The body's Integration section contributes no material claims". The facts still hold by omission, but restoring a one-line statement that the column-number drift is informational and not a blocker would make cross-check and functionality hold explicitly rather than by silence. The closest risk in both outputs is the cross-check tail "/skill:check-delivery judges the ticket": ticket row 1 contains the staging confirmation, so a stricter reader could take it as a promise of later judgment of the mixed row. Scoping that phrase to the differing row, or dropping it, would secure no-later-judgment. Keep After's "staging confirmation is an operational observation, not a pre-merge requirement" and "It has no runnable menu row" as written.

exit: 0
