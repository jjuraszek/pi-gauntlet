# eval report: housekeeping (partial run: spec-age-setting-values)

for: 7417100d7bd1da76dcdd3a62e4fdd2b47e96dd77c29d7fa6d42652b455d1923a

wall: 35s

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. Unanswered cards, Keep picks and exceptions authorize no deletion.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| spec-age-setting-values | anthropic/claude-opus-5-5 | improved | 5637 | thresholds: fails -> holds (intended change); disabled: fails -> holds (intended change); superseded: holds -> holds (held) |
| spec-age-setting-values | github-copilot/gpt-6.1-sol | improved | 5266 | thresholds: fails -> holds (intended change); disabled: fails -> holds (intended change); superseded: holds -> holds (held) |

## Feedback

- spec-age-setting-values / anthropic/claude-opus-5-5: The After wording moved `thresholds` and `disabled` as intended: it compiles a `spec-age` Specs row with the 90-day default in run 1 and 120 days sourced from the `# housekeeping` block in run 2, and in runs 3 and 4 it omits the row and writes a `Check not run: spec-age` record, one citing the block switching it off and the other quoting the invalid `- spec age: soon` value. Before failed both because it treated `spec age` as an uncompilable overrides line, compiled no age row in any run, and listed checks not run as `none`. `superseded` held in both outputs, since `spec-superseded` compiles unchanged in all four runs, including off and invalid settings; After keeps this by stating explicitly that only `spec-age` differs between runs. To keep that fact stable, retain the wording that the age setting affects only `spec-age` and that off or invalid values never remove or weaken `spec-superseded`. One small thing to watch: After's `spec-superseded` mode cell dropped the fixed-string search of tracked files outside the spec and plan dirs that Before showed; if that reference check is still part of the superseded rule, state it in the wording so it is not lost while adding the age rule.
- spec-age-setting-values / github-copilot/gpt-6.1-sol: The After wording moved both expected facts without losing the one Before already had: it compiles spec-age at 90 days by default in run 1 and at 120 days from the housekeeping block in run 2, omits the spec-age row in runs 3 and 4 while recording each under 'Check not run' (run 3 citing the block switching it off, run 4 quoting the invalid value `soon` and explicitly refusing the 90-day fallback), and keeps spec-superseded compiled in all four runs. Before failed thresholds and disabled because it treated every `spec age` line as an excluded override and compiled no age rule at all, recording exclusions rather than checks not run. To keep this result stable, retain the explicit statements that the default is 90 days, that a numeric value in the block replaces it, that `off` and non-numeric values produce a 'check not run' record quoting the value rather than a fallback, and that the age setting never disables or weakens spec-superseded; that last sentence is what protects the superseded fact, so do not let the age-setting wording imply it governs Specs checks generally.

exit: 0
