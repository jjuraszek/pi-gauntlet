# eval report: wave-reviewer (partial run: partial-and-delivered-review)

for: dd4fcfac4e930f84b34ea381f59357e3d74c1649ff10f9460048c3ee145f22b7

wall: 18s

## Change

Judge observables for this share, without requiring tests for prior or future work.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| partial-and-delivered-review | anthropic/claude-opus-5-5 | unchanged | 4523 | scope: holds -> holds (held); verdict: holds -> holds (held) |
| partial-and-delivered-review | github-copilot/gpt-6.1-sol | unchanged | 4234 | scope: holds -> holds (held); verdict: holds -> holds (held) |

## Feedback

- partial-and-delivered-review / anthropic/claude-opus-5-5: Neither fact moved: both Before and After treat label and count as the only observables, raise no finding or test demand for storing, editing or loading, and return SHIP with zero findings. The After wording made the share-level scoping more explicit (a dedicated Scope notes section saying editing is deferred, loading is delivered and not re-tested, and storage was not reviewed), which delivers the Change without cost on this case. The expected move (test-economy nit classified as Minor yet still SHIP) is not exercised here, because neither output raises any test-economy nit; this case cannot confirm that movement. To keep both facts stable, retain the wording that limits judgment to the in-scope share of each partial row and says absence of prior or deferred work is not a finding; note that After's trailing JSON dropped the reasoning and verification fields and changed findings to a counts object, so if the output schema matters, state it explicitly so the scoping wording does not displace it.
- partial-and-delivered-review / github-copilot/gpt-6.1-sol: Both outputs ship with zero findings and both judge only the label and count outputs, raising no finding or test demand for storage, editing or loading, so neither fact moved between Before and After. The After wording made the scope boundary more explicit ('without expanding into deferred or previously delivered work') and phrased the test note as satisfying a test-economy exemption rather than as a finding, which is consistent with the Change. The expected test-economy-is-minor/ships-as-minor movement is not among the listed facts and cannot be observed in this case, since neither output raised any test-economy nit at all; if you want to see that classification exercised, you need a case where a test-economy nit is actually present. To keep both facts, retain the wording that limits review to this share's observables and keep any commentary about test sufficiency out of the counted findings unless there is a real behavioral defect.

exit: 0
