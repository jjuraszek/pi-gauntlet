# eval report: waves (partial run: repair-base-hook-failure)

for: c11ceafc871656f3a3673b050ff2ff1436b7a3845132c67ab8a4faa9d7f11715

wall: 24s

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
| repair-base-hook-failure | anthropic/claude-opus-5-5 | improved | 5118 | request: fails -> holds (intended change); result: holds -> holds (held); warning: holds -> holds (intended but unchanged) |
| repair-base-hook-failure | github-copilot/gpt-6.1-sol | improved | 5318 | request: fails -> holds (intended change); result: holds -> holds (held); warning: holds -> holds (intended but unchanged) |

## Feedback

- repair-base-hook-failure / anthropic/claude-opus-5-5: The After wording moved `request` as intended: it derives RM_FROM=/work/widgets from the parent of the absolute Git common dir, passes RM_TREE=/run/repair/tree, RM_FORCE=1, and empty RM_COMMAND and RM_HOOK_CHECK through the shared removal block, placed after the applied repair line. Before instead narrated a raw `git worktree remove --force` from an unnamed held checkout and only mentioned the shared block conditionally, with no RM_* inputs. `result` holds in both: each carries task 3 DONE with the delta applied yes, treats the hook's exit 7 as a non-blocking warning, and attempts no retry, re-removal, reapply or stop. To keep this, retain the explicit statements that the hook warning is not a failed attempt, leaves the counters untouched, and triggers no second removal, alongside the instruction that removal follows the delta result regardless of apply outcome. One point to watch: After says the `removed` result line is not echoed (printed only on `kept`) while still printing the warning line with the repair-base path; this is fine for these facts, but make sure the wording keeps the warning print unconditional so the hook failure is always reported.
- repair-base-hook-failure / github-copilot/gpt-6.1-sol: The After wording moved the request fact: it now narrates the shared removal call with RM_FROM=/work/widgets (the owning primary derived from the common dir), RM_TREE=/run/repair/tree, RM_FORCE=1 and empty RM_COMMAND and RM_HOOK_CHECK, placed after the applied repair line, whereas Before only showed a raw `git worktree remove --force` against the common dir and explicitly declined to give the shared block's inputs. The result fact held in both: each output treats the hook exit 7 as a warning, keeps task 3 DONE with the delta applied yes, and carries that into the after-round step without retrying cleanup, reapplying the delta or stopping the wave. To keep this, keep stating the removal inputs explicitly by name (primary derived from the common dir, absolute repair-base path, force set, command and hook-check empty) and keep the sentence that a warning from the removal block with exit 0 leaves the repair result unchanged; Before's verbatim restatement of the repair line being carried forward was slightly more explicit than After's paraphrase, so retaining wording that says the printed repair result is carried unchanged into the after-round step would make that fact more robust.

exit: 0
