# eval report: gauntlet-performance (partial run: gate-line-first)

for: 4a25f9de3fa5bc7fa5dce4411cccfc8c1261aa2158156d2e388d915ddcc02f5c

wall: 21s

## Change

Lead with role assignments in the highest known major. Distinguish deployable settings and pins, parent calls and phase totals, and weak, absent and unmeasured evidence. Keep the gate and menu for small samples. The two selected text replays test how the model turns supplied history into advice and handles an undersized legacy sample, not CLI collection or file operations.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| gate-line-first | anthropic/claude-opus-5-5 | unchanged | 4324 | choices: holds -> holds (held); sample-size: holds -> holds (held); first-line: holds -> holds (held) |
| gate-line-first | github-copilot/gpt-6.1-sol | unchanged | 4646 | choices: holds -> holds (held); sample-size: holds -> holds (held); first-line: holds -> holds (held) |

## Feedback

- gate-line-first / anthropic/claude-opus-5-5: Both facts hold in Before and After: After still offers the three numbered choices (render report, open recommendation as ticket, drill into cache-cleanup) without writing a report, and still says the sample is too small with n=1 and shipped=1 and renders `council: no data`. The one soft spot is that After attributes n=1/shipped=1 to "Major 1" and only mentions 1.0.0 in the next sentence and in Cornerstones, whereas Before tied the counts directly to "version 1.0.0"; a careful reader still connects them since 1.0.0 is the only version, but to keep this fact robust the wording should require stating the small-sample gate with the exact version string next to the counts (e.g. "Major 1 (version 1.0.0) has n=1 and shipped=1"). The role-assignment lead, the explicit absent-evidence statements, and the retained gate and menu deliver the Change without costing either fact; keep the instruction that the small-sample statement, the verbatim `council: no data` line, and the three-item menu survive even when the role sections have nothing to report.
- gate-line-first / github-copilot/gpt-6.1-sol: Both facts hold in Before and After: After still presents the three numbered choices (render report, open recommendation as ticket, drill into cache-cleanup) without writing a report, still states the sample is too small with n=1 and shipped=1, and still renders the literal line `council: no data`. The new role-assignment lead did not displace either. One fragility: After attributes the small sample to "Major 1" in the lead and only names version 1.0.0 in the next paragraph and under Cornerstones, whereas Before tied `n=1`, `shipped=1` directly to version `1.0.0` in one sentence; to keep this fact robust, have the wording require the small-sample statement to name the exact version alongside the major (e.g. "Major 1 (version 1.0.0): sample too small — n=1, shipped=1"). Also keep the verbatim `council: no data` line as a required standalone line, since the role-assignment bullet's "No council data" paraphrase alone could tempt future outputs to drop it, and keep the menu as the final section with its three items worded exactly.

exit: 0
