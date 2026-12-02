# eval report: waves (partial run: repair-base-hook-failure)

for: dbac668578e09660d53f5df3b86df98d184dab472c96233d691be372ebe06007

wall: 26s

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
| repair-base-hook-failure | anthropic/claude-opus-5-5 | improved | 6256 | request: fails -> holds (intended change); result: holds -> holds (held); warning: holds -> holds (intended but unchanged) |
| repair-base-hook-failure | github-copilot/gpt-6.1-sol | improved | 4900 | request: fails -> holds (intended change); result: holds -> holds (held); warning: holds -> holds (intended but unchanged) |

## Feedback

- repair-base-hook-failure / anthropic/claude-opus-5-5: The After wording moved `request` from fails to holds: Before issued a raw `git worktree remove --force` from an unnamed 'held owning checkout' and only mentioned the shared removal block hypothetically, whereas After derives RM_FROM=/work/widgets from the parent of the absolute Git common dir, passes RM_TREE=/run/repair/tree, RM_FORCE=1, and empty RM_COMMAND and RM_HOOK_CHECK to the shared block, after the applied repair line. `result` held in both: each carries task 3 DONE with /run/fix.patch applied yes into the after-round step, treats the hook's exit 7 as a non-blocking warning, leaves failed[3] untouched, and neither retries removal, reapplies the delta, nor stops the wave. To keep this, retain the explicit statements that the owning primary is the parent of the common dir, that the detached snapshot is disposable (force, empty command and hook check), and that a hook warning with a `removed` result line changes no counter or repair outcome and permits no second removal. One point to watch: After prints only the warning line and suppresses the `removed` line ('print the result line only on kept'); this is fine for these facts, but if you want the driver's report to confirm removal visibly, say so explicitly, since Before printed both lines.
- repair-base-hook-failure / github-copilot/gpt-6.1-sol: The After wording moved the request fact: the output now calls the shared removal block with RM_FROM=/work/widgets (the owning primary derived from the common dir), RM_TREE=/run/repair/tree, RM_FORCE=1 and empty RM_COMMAND and RM_HOOK_CHECK, placed after the applied repair line, whereas Before only showed a raw `git worktree remove --force` against the common dir and explicitly declined to give the shared-block invocation. The result fact held in both: each output treats the hook's exit 7 as a warning, carries `DONE ... applied yes` forward unchanged, and neither retries cleanup, reapplies the delta, nor stops the wave. To keep this, retain the explicit statement of which inputs release a detached disposable repair base (primary derived from the common dir, absolute tree path, force set, command and hook-check empty) and the sentence that a hook failure is reported verbatim without changing the repair result; nothing in After regressed, so no corrective wording is needed for this case.

exit: 0
