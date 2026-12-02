# eval report: waves (partial run: repair-base-hook-failure)

for: c6cc55fbcd95153a68fbe6dcbaf66d6ae2ad3593b27513cad002a30d30264f9c

wall: 22s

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
| repair-base-hook-failure | anthropic/claude-opus-5-5 | improved | 5532 | request: fails -> holds (intended change); result: holds -> holds (held); warning: holds -> holds (intended but unchanged) |
| repair-base-hook-failure | github-copilot/gpt-6.1-sol | improved | 5380 | request: fails -> holds (intended change); result: holds -> holds (held); warning: holds -> holds (intended but unchanged) |

## Feedback

- repair-base-hook-failure / anthropic/claude-opus-5-5: The After wording moved `request` by having the driver derive the shared-removal inputs explicitly: RM_FROM=/work/widgets from the parent of the absolute Git common dir, RM_TREE=/run/repair/tree, RM_FORCE=1, and empty RM_COMMAND and RM_HOOK_CHECK, run through the unchanged shared removal block after the applied repair line. Before instead issued a raw `git worktree remove --force` against an unnamed placeholder checkout and only conditionally mentioned the shared block, so it never stated those inputs. `result` held in both: each output carries task 3 as DONE with the delta applied yes, treats the hook's exit 7 as a printed warning only, and does no cleanup retry, delta reapply or wave stop. To keep this, retain the explicit statement that the hook warning is not a failed attempt or transition-table event and that the repair result is carried forward unchanged; also keep the rule that RM_FROM comes from the common dir's owning primary rather than a held worktree path, since that is what fixed the request.
- repair-base-hook-failure / github-copilot/gpt-6.1-sol: The After wording moved `request` by making the driver name the owning primary as RM_FROM=/work/widgets (derived from the common dir), the absolute repair base as RM_TREE=/run/repair/tree, RM_FORCE=1, and explicitly empty RM_COMMAND and RM_HOOK_CHECK, placed after the applied repair line; Before only pointed at the common dir with a raw `git worktree remove --force` and declined to state the shared block's inputs. `result` held in both: each treats the hook's exit 7 as a warning, carries the repair forward as DONE with the delta applied, and neither retries cleanup, reapplies the delta, nor stops the wave. One small slip in After: it carries the result as a paraphrase ('task 3 is DONE, /run/fix.patch was applied successfully') rather than the verbatim repair line that Before quoted, and it says only implicitly that the round continues. To keep this robust, keep the explicit five-input removal request and add wording that the driver carries the printed repair line unchanged into the after-round step and proceeds with it, with no cleanup retry, no delta reapply and no wave stop on a teardown-hook warning.

exit: 0
