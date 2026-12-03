# eval report: gatekeep-pr-scope (partial run: integration-not-judged)

for: 504d63680f51d0c9832c2586534001bbf4f94c730f4f6fefc2782523136e9057

wall: 54s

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
| integration-not-judged | anthropic/claude-opus-5-5 | unchanged | 13066 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |
| integration-not-judged | github-copilot/gpt-6.1-sol | unchanged | 12672 | cross-check: holds -> holds (intended but unchanged); functionality: holds -> holds (held); entries: holds -> holds (held); claims: holds -> holds (intended but unchanged); open-tag: holds -> holds (intended but unchanged); no-later-judgment: holds -> holds (intended but unchanged) |

## Feedback

- integration-not-judged / anthropic/claude-opus-5-5: No fact moved between Before and After on this sample. Both report `differs on row 3` only, match the missing-id claim while excluding the body's staging-totals entry from dispositions, give no coverage outcome to the operational entries or tracker update, block only on the absent line number, and keep the tag visible without a runnable row. The expected fails -> holds moves for cross-check, claims and no-later-judgment are not visible, because Before already satisfied them. Two After wordings are weaker than Before and sit close to the edge. First, the tag step is described as "listed but not run" and "stays unrunnable" instead of Before's explicit "open: no command found in the merge-base overrides file, AGENTS.md or its linked documents"; I counted it as holding because the reason and the after-merge status are still stated, but keeping the word "open" and saying it remains for the person merging to do by hand would make it unambiguous. Second, "an outside check, not judged here" could be read with the adjacent "/skill:check-delivery judges the ticket" as implying the staging confirmation is judged elsewhere; "an outside observation the gate does not judge", with no "here", avoids that reading. Also keep the contract-judgment line from presenting the ticket's column-number drift as anything more than informational.
- integration-not-judged / github-copilot/gpt-6.1-sol: No fact moved between Before and After on this sample: both report `differs on rows 3` only, both keep the tracker update out of the drift, both mark the missing-id rejection covered and the line number a blocking gap, both give the body's Integration block no claim disposition, both explain that tagging is open for lack of a trusted command without a runnable row, and neither promises a later judgment of the staging confirmation. The expected fails -> holds moves for cross-check, claims and no-later-judgment are not visible here because Before already satisfied them. After now accounts for the tracker-update row only by silence, where Before said it matched the marked Integration entry; that still satisfies the fact and fits the instruction to omit Integration entries, but a short clause such as "the remaining ticket rows are accounted for" would make it explicit without naming entries. Both outputs keep the line `/skill:check-delivery judges the ticket`, and the ticket's first row contains the staging confirmation, so a strict reader could take that as a deferred judgment; rewording it to say only that ticket drift is informational here would remove the ambiguity. Keep After's "external observation, not a prerequisite" wording and the "Not runnable: no trusted command was supplied" line, since those carry no-later-judgment and open-tag.

exit: 0
