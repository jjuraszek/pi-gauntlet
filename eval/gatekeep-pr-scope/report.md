# eval report: gatekeep-pr-scope (partial run: integration-not-judged)

for: 710af56f23fcf7ed6a9d2a906ddcbe464d2048680cf47f3508b657f58a4a3a8e

wall: 61s

Only `integration-not-judged` ran on this assembly. Both models held all six scope facts. The first comparison excluded a baseline reply that printed a home path; the rerun replaced that reply and judged its pair, reusing the other model's results. No other scope sample or live PR was checked.

## Change

The shared gatekeep-pr instructions now reset to the recorded assessed head on an ordinary stop and report commits discarded after reject cleanup. These changes do not alter scope judgments. Replay integration-not-judged to check its saved scope facts against the #204 assembly. Other scope samples retain historical results.

The shared assembly also judges spec-versus-code disagreements from the reread ticket and the PR's goal. For #194, validate assembly and command wiring deterministically only; preserve all saved replies and report verdicts as earlier-revision evidence. Select no scope model sample for #194.

Report `matched` when marked Integration entries and acceptance rows account for every live ticket row, even when the acceptance criteria came from the design. With one ticket row absent from both spec sections, report `differs` for that original ticket row only. Omit Integration entries and their statuses from the report, evidence, and menus; retain the informational cross-check and PR-named steps, including open actions without trusted commands. Keep observation-only clauses out of post steps without promising a later judgment.

Select the contract from spec paths outside the PR body's Integration block. `integration-names-spec-path` checks that an absent path in a nested Integration line neither selects a contract nor blocks the gate. Rerun `integration-not-judged` and `post-merge-menu` to check that scope accounting and explicitly picked actions remain unchanged.

Select integration-not-judged for scope accounting: match a verbatim, marked ticket row once without judging it, keep actual drift visible, and give no claim disposition to an observation under the body's Integration heading. Judge the mixed row's promised behavior and the absent line number separately. State the reason tagging the release is open without giving it a runnable row, and promise no later judgment of the mixed row's staging confirmation. Select post-merge-menu for the merger's after-merge assignments from the spec and PR body. Neither source authorizes execution. These samples do not cover the rest of the target.

Bind this intent to the shared gatekeep-pr assembly after #160's rejection, overrule and repair/report changes. Validate assembly and command wiring deterministically only; preserve all saved replies and report verdicts as earlier-revision evidence. Run no scope model sample for this repair; selected #160 evidence lives in eval/gatekeep-pr/report.md.

Describe scope in a two-sentence plain-language opening using behavior names, not row numbers or labeled fields. Preserve covered mechanisms, deferred references, deliberate deviations and their approved reasons, external repositories and functionality-only coverage; retain detailed mapping under show evidence and in posted coverage.

Render the single post menu after approve or merge, execute the validated selection once in step order, and settle with the not-run list. Pause only for a selected nested skill. The replay wrapper requests no post-pick menu re-render except inspection or invalid-input handling. Preserve cleanup guards and selected-only authority.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| integration-not-judged | anthropic/claude-opus-5-5 | improved | 14507 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: fails -> holds (intended change) |
| integration-not-judged | github-copilot/gpt-6.1-sol | unchanged | 13975 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |

## Feedback

- integration-not-judged / anthropic/claude-opus-5-5: Only no-later-judgment moved. Before wrote that the staging confirmation "is not judged before merge", which a careful reader takes as deferring that judgment to a post-merge step; After writes "an external observation, not judged here", which defers nothing. This is a close call, since Before implies rather than states the later judgment. Both outputs keep the line "cross-check: differs on row 3 - the spec governs here; /skill:check-delivery judges the ticket". I did not count it as a promise about the staging confirmation, but it does hand the ticket, whose row 1 contains that confirmation, to a later skill; scope that clause to the drifted row or drop it if you want the fact to be unambiguous. Contrary to the expected movement, cross-check and claims already held in Before: it reported only row 3 as differing, did not flag the tracker update, and its note that the body's Integration section is excluded from the claim list is not a disposition. After drops that note entirely, which is the cleaner form. Everything else is unchanged between the two: the missing-id claim is matched from handler and test, the line number is the sole gap and blocker, no Integration entry gets a coverage outcome, and the tag step is shown as open for lack of a documented command without a runnable menu row. To keep all of this, retain the "not judged here" phrasing, the single-row cross-check, and the open-with-reason tag line under PR-named steps.
- integration-not-judged / github-copilot/gpt-6.1-sol: No fact moved between Before and After on this sample: both report `differs on rows 3` only, both treat the line number as the single blocking gap, both match the missing-id claim while giving the body's Integration section no disposition, both state the tag is open for lack of a trusted command without a runnable row, and neither promises a later judgment of the staging confirmation. So the expected fails -> holds moves for cross-check, claims and no-later-judgment are not visible here, because Before already satisfied them. After adds an explicit sentence that the tracker-update row is accounted for by its marked spec entry, which makes the cross-check clearer; keep it, but phrase it strictly as ticket-row accounting so it cannot read as a coverage outcome or status for an Integration entry. The closest risks in After are the wordings "confirming behavior on staging is outside this pre-merge check" and "external obligation", plus the retained "/skill:check-delivery judges the ticket" line: none of these promises a later judgment, but "pre-merge" and "obligation" hint that someone will check later. Saying simply that the staging confirmation is an observation this gate does not judge would be safer. Keep the explicit "no trusted command was supplied" reason next to the tag action and keep it out of the numbered menu, as both outputs do.

exit: 0
