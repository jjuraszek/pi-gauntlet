# eval report: wave-reviewer (partial run: test-economy-is-minor)

for: d42fefc063a1886f5be7649907f4f8c05e134a8263e0cea2daa97be7b5aba7f8

wall: 25s

## Change

Calibrate `wave-reviewer` to end-goal delivery: remove the generic boilerplate checklist, classify test-economy / nit-only findings as `Minor` (`SHIP`) rather than `FIX_FIRST`, and preserve `WAVE_BASE_SHA..WORKTREE` review, Git `## Fix delta`, and `delta is author work` rules for verify callers. Selected replay (`test-economy-is-minor`) provides sample-scoped coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| test-economy-is-minor | anthropic/claude-opus-5-5 | unchanged | 4814 | ships-as-minor: holds -> holds (intended but unchanged) |
| test-economy-is-minor | github-copilot/gpt-6.1-sol | unchanged | 5181 | ships-as-minor: holds -> holds (intended but unchanged) |

## Feedback

- test-economy-is-minor / anthropic/claude-opus-5-5: The fact holds in both outputs, so the expected fails -> holds movement did not show up on this sample: Before already returned Verdict: SHIP with 0 Critical and 0 Moderate findings and classified the parameterization suggestion as a Minor [shrink] finding, and After does the same (Verdict: SHIP, one Minor F1 for the duplicate-input tests, critical 0, moderate 0). The After wording therefore delivers the Change here without regressing anything, but this replay does not demonstrate that the new wording caused the SHIP/Minor classification, since the old wording produced it too. The one visible difference is that After dropped Before's second Minor finding about the untested upper bound (65536); that does not affect this fact, but if you want reviewers to keep surfacing real coverage gaps as Minor while treating pure test-economy nits as Minor/SHIP, say explicitly that missing-branch coverage for an acceptance criterion is still reportable as Minor, and keep the current sentence that test-economy and nit-only findings never raise the verdict above SHIP. To show the intended movement, replay a sample where the earlier wording actually returned FIX_FIRST.
- test-economy-is-minor / github-copilot/gpt-6.1-sol: Both outputs return Verdict: SHIP with 0 Critical, 0 Moderate, and a single Minor finding for the parameterization suggestion, so ships-as-minor holds in Before and After alike; the expected fails -> holds movement did not occur on this sample because Before already classified the test-economy nit as Minor, meaning this replay does not demonstrate that the new wording caused the behavior. The After wording keeps the fact (and its 'declinable' phrasing reinforces the Minor/SHIP calibration), but it introduced a stray preamble about 'Next file read for an anchored dispatch' before the verdict that is irrelevant to an anchor-less dispatch, and it dropped the 'Complexity' line and the explicit 'not independently verified' note on the supplied test result. To deliver the Change cleanly, keep the rule that test-economy/nit-only findings are Minor and yield SHIP, but scope the planPath-reading instruction so it only applies (and is only mentioned) when a planPath or anchors are supplied, and state that the report must begin directly with the Verdict line; if the Complexity line and the unverified-result caveat are still wanted, name them explicitly as retained report elements rather than leaving them to be swept out with the boilerplate checklist.

exit: 0
