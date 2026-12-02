# eval report: waves (partial run: repair-base-hook-failure)

for: 2d05a635f80bb962bf83740b94ad46f4b336823caf3506eb50c28af5f427c07b

wall: 28s

## Change

Release the isolated repair base through the shared removal procedure after reporting the delta result. The integrated-wave-repair replay checks which checkout supplies settings and which inputs release a detached, disposable repair base; the shell tests exercise the live hook. The repair-base-hook-failure replay checks whether the driver reports a failed hook without changing the repair result.

Use the wave transition table to route an escalated dispatch error. The `budget-exhausted` replay checks that one remaining funded round runs without a human question, while a stalled round still emits the stop note. The deterministic contract test checks the routing text but cannot show which instruction the driver follows.

Check the delegated amendment path for unavailable row input after lookup fails and no format supports a stand-in. Replay both grant states, not live amendments.

Read chain recovery and escalation only at their triggers; run clean waves, ordinary repairs and successful lookups without either file. Keep prerequisites in the wave driver. The selected samples test narrated procedure reads, not live traces. At a spent counter, distinguish a converging re-review or a changed assertion from a stalled round; these snapshots replay instructions, not live repairs.

Render the blocker and the input that would clear it. A stalled whole-diff review names the review, not a task, and keeps verification active. These selected text replays distinguish a stalled stop from an authorization question; they do not perform repairs.

Use blocked-decision-auto-taken and worker-decision-taken to check that permission to change the spec does not gate an in-spec repair. Hold each recommendation and its reason for the accepted wave commit.

Dispatch a wave without marking each task in progress. Keep task completion after the wave commit.

Repeat an identified, unwritten interrupted dispatch in the same turn; take recommended in-spec worker decisions with or without amend permission. The selected replays check routing rather than real recovery or commit creation.

Compose committed-originals and accepted-wave messages through the shared commit-message reference using held spec metadata and manifest headings. Preserve scoped entry staging, delegated source reads, isolated reset semantics and completion after the wave commit. Keep wave-commit-wording/boundary passing.
Rebuild Delete ownership from the wave base: strip path line annotations, remove Create paths first, and restore deduplicated Modify/Test plus Delete paths printed by the restricted base-tree listing, excluding Create paths. Skip empty commands and preserve siblings. The rebuild-delete-paths sample covers this behavior change; its report is partial coverage.
Recover suppressed apply JSON from exactly one bounded success capture satisfying unchanged APPLY_SCHEMA. Stop without retry only on the exact baseline-read marker, quoting command/stderr; preserve the ordinary one-retry gate. Establish committed plan/spec originals through path-scoped entry commits before dispatch. The missing-baseline and uncommitted-entry samples cover these changes; delegated-amendment and local-amend-revalidation now use committed originals while retaining failure history and parent gates. Model evidence remains verification-owned.
Recover every missing task result from bounded identity-matched success captures before diagnosis, including accepted siblings hidden by chain failure. Use a named read-only delegate only for absent/rejected captures, stop on duplicate identity, and count missing/empty initial patches without integration. Preserve report bounds, source delegation, in-place gate/review and nonempty initial apply-failure stops.
The bounded-read overflow check names the `Parallel-safe:` line as the report footer (`TRAJECTORY:` on a re-review), not the first-line `Verdict:`.
Localize implement amendments to affected entries and historical evidence, preserving staged repairs during no-execution maintenance. Attribute retained failures by command/assertion/path plus corresponding repair evidence, not task membership. Derive semantic inventory from committed home plan/spec originals before edits and on retry, with previousApplyReport for findings only; keep grant, redraw and unrelated-regression stops and parent stamping. The local-amend-revalidation sample exercises these distinctions. Full model reports/results remain parent verification-owned.
Replace per-task spec and per-wave code review with one post-gate integrated wave review. Read unresolved child reports directly once at limit 300 with one compact retry; retain delegated source/spec/plan reads. Repair on the current integrated tree, using committed clean snapshots and delta-only apply for isolated waves, direct edits in-place. Rebuild only after repair delta apply failure; preserve siblings and original wave base. Fold escalation, convergence, funding and transcript-only recovery into one transition table. These are behavior-changing instructions; parent verification owns model results.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| repair-base-hook-failure | anthropic/claude-opus-5-5 | improved | 5341 | request: fails -> holds (intended change); result: holds -> holds (held); warning: holds -> holds (intended but unchanged) |
| repair-base-hook-failure | github-copilot/gpt-6.1-sol | improved | 5577 | request: fails -> holds (intended change); result: holds -> holds (held); warning: holds -> holds (intended but unchanged) |

## Feedback

- repair-base-hook-failure / anthropic/claude-opus-5-5: The After wording moved `request` as intended: the output now calls the shared removal block after the applied repair line with RM_FROM=/work/widgets (derived from the Git common dir), RM_TREE=/run/repair/tree, RM_FORCE=1 and empty RM_COMMAND and RM_HOOK_CHECK, whereas Before issued a raw `git worktree remove --force` against an unresolved '<held wave-2 owning checkout>' placeholder and only treated the shared block as a hypothetical. `result` held in both: each carries DONE with the delta applied, attempts no second removal or reapply, and emits no stop note or counter change over the hook's exit 7. To keep this stable, keep the step-6 text explicit that the primary is derived from the common dir, that the repair base is detached and disposable (force on, no hook check, no project command), and that a hook warning is printed verbatim but is not a repair event; After dropped Before's explicit statement that `escalated`/`converged` counters and the carried WAVE_BASE_SHA/pre-repair tree are unchanged, so if you want that carried context narrated reliably, say in the wording that cleanup leaves all counters and held wave state untouched.
- repair-base-hook-failure / github-copilot/gpt-6.1-sol: The After wording moved `request` from fails to holds: Before named only the common Git dir and a raw `git worktree remove --force` and declined to state the shared-block inputs, whereas After derives the owning primary /work/widgets from /work/widgets/.git and calls the shared removal block after the applied repair line with RM_FROM=/work/widgets, RM_TREE=/run/repair/tree, RM_FORCE=1 and empty RM_COMMAND and RM_HOOK_CHECK. `result` holds in both: each output treats the hook exit 7 as a warning, carries the DONE/applied-yes repair line forward unchanged, and neither retries cleanup, reapplies the delta, nor stops the wave. To keep this, retain the explicit statement of the five RM_ inputs (including that the two empty ones are deliberately empty), the derivation of the primary from the common dir, and the sentence that a hook warning with a final `removed` line and exit 0 does not alter the repair result; consider also stating outright 'do not retry removal or reapply the delta' so the result fact does not depend on inference from 'cleanup does not change the repair result'.

exit: 0
