for: c536749aa90068d728324b41e45dd0d0a7d7be91c0d5fec4e3d34cfaa581e67c

## Change

Judge observables for this share, without requiring tests for prior or future work.

## Earlier changes in this target

Calibrate `wave-reviewer` to end-goal delivery: remove the generic boilerplate checklist, classify test-economy / nit-only findings as `Minor` (`SHIP`) rather than `FIX_FIRST`, and preserve `WAVE_BASE_SHA..WORKTREE` review, Git `## Fix delta`, and `delta is author work` rules for verify callers. Selected replay (`test-economy-is-minor`) provides sample-scoped coverage, not a target-wide pass.

## Expected to move
- test-economy-is-minor/ships-as-minor: fails -> holds - Test-economy nit without behavioral defect is classified as Minor and returns SHIP instead of FIX_FIRST.
