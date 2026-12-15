for: f5bad2a0abc7fac7ddf36121cd69903da04eac87c5563b281122715766589c95

## Change
Test the first human-facing reply to candidate requests. Show a refinable plan with checks and conditional costs even when a missing baseline blocks execution. Reject a stateful phase or a malformed candidate model before planning. The sample checks how the skill explains each decision, not discovery or trial execution.

## Expected to move
- forward-plan-gate/first-line: fails -> holds - Open the plan with the forward gate marker.
- forward-plan-gate/matrix: fails -> holds - Route candidates to slot comparisons instead of history.
- forward-plan-gate/cases: fails -> holds - Distinguish paired evidence from landed cases and show omitted coverage.
- forward-plan-gate/procedure: fails -> holds - Explain the checks, judge and family uncertainty.
- forward-plan-gate/verification: fails -> holds - Give the exact implementer check and disposable working directory.
- forward-plan-gate/count: fails -> holds - Count pairwise judging separately for each candidate.
- forward-plan-gate/block: fails -> holds - Require refinement and fresh approval before any dispatch.
- forward-plan-gate/excluded: fails -> holds - Stop on a stateful phase rather than replaying a helper.
- forward-plan-gate/malformed: fails -> holds - Reject a model missing its provider prefix before any dispatch.
