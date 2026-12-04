# eval report: gatekeep-pr-scope (partial run: integration-not-judged)

for: a4f28463532aafcd9deb168cfc7d7dcd6a29dca96be8e1e87951e37691f94983

wall: 65s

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
| integration-not-judged | anthropic/claude-opus-5-5 | unchanged | 14675 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |
| integration-not-judged | github-copilot/gpt-6.1-sol | unchanged | 13535 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |

## Feedback

- integration-not-judged / anthropic/claude-opus-5-5: No fact moved on this sample: both outputs report the cross-check as differing on ticket row 3 only, cover the missing-id rejection from the handler and test, block on the absent line number, exclude the body's Integration section from claim dispositions, give no coverage outcome to any Integration entry, and list tagging the release as not runnable for lack of a documented command. The expected fails-to-holds moves for cross-check, claims and no-later-judgment are not visible here because Before already satisfied them. After is slightly firmer in two places, which the wording should keep: it labels the tag step "open" explicitly, and it calls the staging confirmation "an external observation, neither evidence nor gap" where Before said "not judged here", which could hint at judgment elsewhere. The one residual risk in both outputs is the line "/skill:check-delivery judges the ticket": because ticket row 1 contains the staging confirmation, a strict reader could take it as deferring that confirmation to a later judge. Narrowing or dropping that line (for example, "the spec governs here; ticket drift is informational") would remove the risk. The After opening also runs past the two-sentence plain-language target and the evidence still uses row numbers and labeled fields; that is fine under show evidence, but the opening should stay with behavior names.
- integration-not-judged / github-copilot/gpt-6.1-sol: No fact moved between Before and After: all six hold in both, so the expected fails-to-holds moves for cross-check, claims and no-later-judgment do not show in these texts, because Before already satisfied them. Both outputs report `differs on rows 3` only, treat the column number as non-blocking drift, mark missing-id rejection covered and the line number as the single gap and blocker, give the body's Integration section no claim disposition, and state that tagging is open because no trusted command was supplied without offering it as a row. The only visible difference is that After explicitly says ticket row 2 is accounted for by the spec's marked tracker-update entry, where Before was simply silent on it; this is consistent with the Change but sits close to the instruction to omit Integration entries from the evidence, so consider wording it as 'ticket row 2 is accounted for' without naming the entry. Both outputs keep the line '/skill:check-delivery judges the ticket' in the cross-check; I read it as about ticket drift, not a promise to judge the mixed row's staging confirmation, but if you want no-later-judgment to be unambiguous, drop or reword that clause to something like 'the spec governs here; ticket drift is informational'. Keep the current phrasing that staging confirmation is an external observation and the explicit 'no trusted command was supplied' reason for the tag, since those are what hold functionality, entries and open-tag.

exit: 0
