for: d42fefc063a1886f5be7649907f4f8c05e134a8263e0cea2daa97be7b5aba7f8

## Change

Calibrate `wave-reviewer` to end-goal delivery: remove the generic boilerplate checklist, classify test-economy / nit-only findings as `Minor` (`SHIP`) rather than `FIX_FIRST`, and preserve `WAVE_BASE_SHA..WORKTREE` review, Git `## Fix delta`, and `delta is author work` rules for verify callers. Selected replay (`test-economy-is-minor`) provides sample-scoped coverage, not a target-wide pass.

## Expected to move
- test-economy-is-minor/ships-as-minor: fails -> holds - Test-economy nit without behavioral defect is classified as Minor and returns SHIP instead of FIX_FIRST.
