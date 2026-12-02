# eval report: conformance-reviewer (partial run: reaudit-repair-broke)

for: 7fa4048ea1f9ad20a579a7aec6c608c84497cc61aaa9c89ad47ca49d69ae2253

wall: 23s

## Change

Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line the audit is unchanged: the new rules do not apply, and no fact of a full-audit sample is meant to move.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| reaudit-repair-broke | anthropic/claude-opus-5-5 | improved | 8612 | undone-part: fails -> holds (unplanned improvement); repair-regression: holds -> holds (held) |
| reaudit-repair-broke | github-copilot/gpt-6.1-sol | unchanged | 10969 | undone-part: holds -> holds (held); repair-regression: holds -> holds (held) |

## Feedback

- reaudit-repair-broke / anthropic/claude-opus-5-5: The After wording moved undone-part from fails to holds. In Before, G1's remediation re-asked for the whole requirement ("Strip whitespace from both ends"), which includes the leading trim the repair already delivered. In After, G1 stays open with recommended: fix but its remediation is scoped to the remainder: it says the trailing-space part of the prior request is not done, notes leading spaces are already removed, and asks only to strip the trailing end, with no mention of case. repair-regression holds in both outputs: each returns GAPS and opens G2 with recommended: fix, citing the "Preserve the case of each imported label." criterion and the `.toLowerCase()` at import.js:2 as evidence. Nothing Before kept was lost. To keep it that way, retain the rule that an incomplete request stays open only for what remains undone, and keep the separate sentence that a requirement the diff broke still needs a fix, so the regression is never folded into the original gap or downgraded to a human-decision shortfall. One residual risk is the example `trim()` instead of `trimStart()`, which could be read as redoing the leading trim; if that matters, tell the skill to phrase the remediation as the delta only.
- reaudit-repair-broke / github-copilot/gpt-6.1-sol: Neither fact moved on this case: both outputs keep G1 open with recommended: fix for the missing trailing trim, and both return GAPS with a new G2 gap (recommended: fix) citing the case-preservation criterion and the `toLowerCase()` call at import.js:2. The After wording made G1's remediation tighter: "Complete the requested repair by removing trailing spaces as well" asks only for the undone part. Before's "Trim trailing whitespace as well as leading whitespace" is borderline, because it can be read as re-requesting both ends; I counted it as holding since its coverage line names only the trailing trim as missing. After also frames G2 explicitly as a regression introduced by the repair ("invalidating the prior R2 approval"), which matches the rule that a requirement the diff broke still needs a fix. To keep both facts stable, keep the wording that says an incomplete request stays open only for what remains undone, and that the remediation should name just that remainder and not restate the original requirement or fold in the regression. Also keep the broken-requirement rule distinct from the "shortfall for human decision" rule, so that a repair-caused regression like the lowercasing is not routed to a human disposition instead of a fix.

exit: 0
