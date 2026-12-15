for: d212e6cb2d842927d64839e3ac455616634c489743eece631b6878bed28c3754

## Change
Use forward-plan-gate to check how the assistant explains a partially blocked matrix and asks for refinement without treating past models as available. CLI tests cover planning data but cannot show which constraints the assistant communicates. This sample stops before approval and tests no execution.

## Expected to move
- forward-plan-gate/first-line: fails -> holds - Route comparisons to the plan gate.
- forward-plan-gate/matrix: fails -> holds - Display candidates against active settings.
- forward-plan-gate/cases: fails -> holds - Limit default selection and distinguish catch-rate evidence.
- forward-plan-gate/procedure: fails -> holds - Price paired calls and disclose judge uncertainty.
- forward-plan-gate/block: fails -> holds - Require a new decision for the whole matrix.
