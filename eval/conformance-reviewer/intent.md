for: c7ef6aaa2c3ea0714cbb5ee40422d21d97e86c240e755ce05c95bd823b4f2b2d

## Change

Audit only current obligations, record settled shares without gaps and flag malformed split rows.

## Earlier changes in this target
Calibrate `conformance-reviewer` to end-goal delivery: do not treat internal refactoring or private helpers supporting in-scope requirements as unauthorized changes; keep re-audits delta-only over `last_reviewed_head..HEAD` with `Previous report:` and `Fix wave:` and never emit `recommended: none` unless a concrete prerequisite is missing; judge a named repair by the previous report's request and close its gap when the diff fulfills that request, reporting any remaining shortfall separately for a human decision without late demotion to `recommended: none`.

Selected replays (`internal-helper-not-unauthorized`, `reaudit-delta-only`, `reaudit-repair-done`) provide sample-scoped narrated coverage, not a target-wide pass.

## Expected to move
- internal-helper-not-unauthorized/no-unauthorized-gap: fails -> holds - Private helper supporting an in-scope requirement is not flagged as unauthorized scope creep.
- reaudit-delta-only/delta-only: fails -> holds - Re-audit inspects only the delta since last_reviewed_head and emits an executable recommendation instead of recommended: none.
- reaudit-repair-done/request-closed: fails -> holds - The completed repair closes its original gap instead of gaining another request.
- reaudit-repair-done/late-shortfall: fails -> holds - The unchanged importer gets its own open gap with an executable disposition instead of recommended: none.
