# eval report: conformance-reviewer (partial run: reaudit-repair-broke)

for: 7f012ad204f51333c012cd0ea83b78e5285a90967c63abd23558137126d6f7a3

wall: 28s

## Change

Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line the reviewer still checks the whole deliverable: mixed acceptance rows are judged on their file behavior, including the path literal, not external obligations.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| reaudit-repair-broke | anthropic/claude-opus-5-5 | improved | 7934 | undone-part: fails -> holds (unplanned improvement); repair-regression: holds -> holds (held) |
| reaudit-repair-broke | github-copilot/gpt-6.1-sol | unchanged | 13436 | undone-part: holds -> holds (held); repair-regression: holds -> holds (held) |

## Feedback

- reaudit-repair-broke / anthropic/claude-opus-5-5: After moved undone-part from fails to holds: its G1 remediation quotes the prior request, says leading spaces are already removed, and asks only to 'also remove the trailing spaces', whereas Before re-asked for the whole requirement ('Strip whitespace from both ends'). So the 'keep an incomplete request open only for what remains undone' wording is working. The one soft spot is the parenthetical 'e.g. trim both ends instead of only the start', which edges back toward restating the full requirement; wording that tells the reviewer to name only the remaining delta in the remediation, without re-issuing the original request even as an example, would make this more robust. repair-regression holds in both: G2 stays a separate DRIFTED gap with recommended: fix, citing the case-preservation criterion and the `.toLowerCase()` return expression at import.js:2, so the 'a requirement the diff broke still needs a fix' sentence preserved it. Keep that sentence explicit, and keep the regression in its own gap rather than folded into G1, so the new close-the-gap and human-decision rules do not get read as applying to regressions the repair itself introduced.
- reaudit-repair-broke / github-copilot/gpt-6.1-sol: Neither fact moved: both outputs return GAPS, keep G1 open with recommended: fix for the trailing-space trim, and open G2 with recommended: fix for the repair's lowercasing, citing the case-preservation criterion and the `toLowerCase()` call at import.js:2. The After wording sharpened G1's remediation: "Remove trailing spaces from the returned label; the requested leading-space removal is already delivered" scopes the request to the undone part unambiguously. Before's "Trim trailing whitespace as well as leading whitespace" could be misread as asking for both ends again, and I counted it as holding only because its coverage line names trailing whitespace as the sole missing piece. To keep both facts, retain the instructions that an incomplete request stays open only for what remains undone and that a requirement the diff broke still needs a fix; these are what stop this case's partial repair from being closed and its regression from being routed to a human decision. Make sure the new "close the gap when the diff fulfills the request" and "report the shortfall separately for a human decision" sentences stay clearly conditioned on the request being fully fulfilled and the shortfall coming from unchanged work, so they cannot be applied to a half-done repair or a repair-introduced regression like this one.

exit: 0
