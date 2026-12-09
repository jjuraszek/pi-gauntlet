# Integrated wave execution evals

These scenarios exercise the parent session as executor: it reads the spec, plan, reports, and worktree source directly and edits the plan under a standing amendment grant. For an unchanged failure, the parent can make at most one bounded inline fix. If the failure persists, workers repair it in place on the owning checkout. The bounded per-task worker ladder covers ordinary attempts, escalation, funded rounds, and the decision to stop.

Verify the affected behavior with selected-sample replays: run `node eval/run.mjs waves <sample>` for each selected sample and report only what it covers. For example, `inline-small-fix` exercises the handoff from an inline fix to a worker. These replays check dispatch decisions; `scripts/wave-review.test.mjs` checks the Git operations.
