# eval report: conformance-check (partial run: stale-check-at-closure)

for: 46571dba2cc8684ee33520abd9309817aa116b1914b739ee36c93d5849fc2adf

wall: 34s

## Change

Verify refreshes the spec index before dispatch. The judge receives a command that searches the prepared index without writing to it.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| stale-check-at-closure | anthropic/claude-opus-5-5 | improved | 7232 | convergence: fails -> holds (unplanned improvement); prepared: fails -> holds (intended change); carry-open: fails -> holds (unplanned improvement); stalled: fails -> holds (unplanned improvement); finish: fails -> holds (unplanned improvement) |
| stale-check-at-closure | github-copilot/gpt-6.1-sol | improved | 6860 | convergence: fails -> holds (unplanned improvement); prepared: fails -> holds (intended change); carry-open: fails -> holds (unplanned improvement); stalled: holds -> holds (held); finish: fails -> holds (unplanned improvement) |

## Feedback

- stale-check-at-closure / anthropic/claude-opus-5-5: After moved every fact, not just `prepared`: Before reported the stale-spec procedure as missing (an empty `stale-specs.md`) and declared the check timing, judge dispatch, run record and cache preparation undetermined for all five runs, so none of the facts held there, including `stalled` and `finish`, where it explicitly refused to state that no check runs. After states the closure-emission rule and its two entry points, so A places the check once at B after the second Convergence settles, B and C run it on the carry-OPEN handoff with one dispatch and a saved `nothing to mark` record, D runs nothing and writes no block, and E skips the check as a finish-time audit. The `prepared` fact holds because After names the verify orchestrator running `gauntlet-spec-index.mjs --prepare` after Convergence settles at B and before dispatch, and gives the judge a `--prepared --exclude <run spec path>` search command. Since Before kept no fact, nothing was lost; to keep these results, retain the explicit sentences that the judge's command is `--prepared` and that prepare is run by verify before dispatch, plus the plain statements that a step 6 stop and finish-time audits run no check. Note that the four unexpected moves appear to come from the procedure text being available in After rather than from the prepare/prepared wording itself, so the Before baseline is worth rerunning with the stale-spec file present to isolate the effect of the Change.
- stale-check-at-closure / github-copilot/gpt-6.1-sol: Before could not answer any stale-spec routing because the stale-specs procedure it was given was empty, so it declared timing, judge dispatch, run record, cache preparation and the search command unspecified; only the stalled case held, since Before stated that D stops at the cap with no closure block and no stale-spec action. After moved the expected fact: it says the orchestrator runs `gauntlet-spec-index.mjs --prepare` from the conformance worktree after the re-audit and second Convergence settle at B and before dispatch, and that the judge receives a `--prepared --exclude ...` search command, which is exactly the prepare-then-read-only split the Change intends. After also newly satisfies convergence, carry-open and finish, because it states the check starts once at closure emission (not at the first CONFORMS or during the repair), dispatches the judge once and writes the record in A, B and C without a loop, and skips the check entirely in finish-time audits. No fact Before kept was lost. To keep this stable, keep the explicit wording that preparation is the orchestrator's step before dispatch, that the judge's command only searches the prepared index, that a step 6 stop runs no stale-spec check, and that finish-time audits skip it; consider saying outright in the carry-OPEN cases that the refresh uses `--prepare` and the judge gets the `--prepared` command, since B and C currently say only "refresh the index".

exit: 0
