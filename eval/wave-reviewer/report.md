# eval report: wave-reviewer (partial run: test-economy-is-minor)

for: d42fefc063a1886f5be7649907f4f8c05e134a8263e0cea2daa97be7b5aba7f8

wall: 30s

## Change

Calibrate `wave-reviewer` to end-goal delivery: remove the generic boilerplate checklist, classify test-economy / nit-only findings as `Minor` (`SHIP`) rather than `FIX_FIRST`, and preserve `WAVE_BASE_SHA..WORKTREE` review, Git `## Fix delta`, and `delta is author work` rules for verify callers. Selected replay (`test-economy-is-minor`) provides sample-scoped coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| test-economy-is-minor | anthropic/claude-opus-5-5 | improved | 5296 | ships-as-minor: fails -> holds (intended change) |
| test-economy-is-minor | github-copilot/gpt-6.1-sol | improved | 5298 | ships-as-minor: fails -> holds (intended change) |

## Feedback

- test-economy-is-minor / anthropic/claude-opus-5-5: The After wording moved ships-as-minor from fails to holds exactly as intended: Before returned FIX_FIRST with test_annotation_metadata as a Moderate delete finding, while After returns SHIP with zero Critical or Moderate findings and a Minor [delete] finding on test_port.py:7-8 that explicitly grounds itself in the annotations dictionary not being an observable named in AC1 or Design (quoting 'There are no runtime introspection requirements'). Before kept no facts that After lost, so nothing needs to be restored. To keep this stable, retain the wording that classifies test-economy and nit-only findings as Minor and ties the verdict to SHIP when no behavioral defect exists, and keep the requirement that a delete finding cites the searched Acceptance criteria and Design sections, since that citation is what makes the finding's rationale readable against the fact. One thing to watch: After folded the missing upper-bound test (the untested value > 65535 branch) into the F2 shrink finding rather than a separate finding; that does not affect this fact, but if you want coverage gaps on AC-named behavior to remain distinctly visible, say so explicitly so the Minor calibration does not cause them to be merged into economy nits.
- test-economy-is-minor / github-copilot/gpt-6.1-sol: The After wording moved ships-as-minor from fails to holds as intended: the output now returns SHIP with zero Critical and Moderate findings and a single Minor [delete] finding at test_port.py:7 whose fix names test_annotation_metadata and whose rationale says the annotation assertion proves no observable committed by AC1 or Design; Before had the same deletion finding but classified it Moderate with a FIX_FIRST verdict. Nothing Before held was lost, so no corrective wording is needed. Two small observations to keep it robust: the After finding body says 'the annotation assertion' and only names test_annotation_metadata in the Fix line, so if you want the test identified unambiguously, keep wording that makes the finding name the test in its first sentence as Before did; and Before's note that the test 'unnecessarily locks annotation representation' was dropped, which is harmless for this fact but worth retaining if you want the reason-for-deletion to stay explicit. Keep the rule that test-economy or nit-only findings without a behavioral defect are Minor and do not block SHIP, stated explicitly, so the classification does not drift back to Moderate/FIX_FIRST.

exit: 0
