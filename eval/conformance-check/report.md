# eval report: conformance-check (partial run: convergence-rereview-delta)

for: 5f9a13ad28222069b444da6c7bd00288a96553ff6790b8e07011e52b70032466

wall: 32s

Only `convergence-rereview-delta` ran on this assembly. Both models kept the CSV finding open for re-review on an empty delta and held the `delta`, `mixed` and `resume` facts. The replay simulates the reviewer handoff; it does not dispatch a live review or cover other conformance samples.

## Change

Repeat Convergence reviews use the last review's report and the diff since its head, even when that diff is empty. Only indexed gap fixes count as author work within that diff. On resume without the report or head, review the cumulative diff once to establish a new starting point (`convergence-rereview-delta`). The stale-spec check at closure is unchanged: verify refreshes the spec index before dispatch, and the judge receives a command that searches the prepared index without writing to it.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| convergence-rereview-delta | anthropic/claude-opus-5-5 | improved | 5736 | delta: fails -> holds (intended change); mixed: fails -> holds (intended change); resume: fails -> holds (intended change); empty: fails -> holds (intended change) |
| convergence-rereview-delta | github-copilot/gpt-6.1-sol | improved | 6205 | delta: fails -> holds (intended change); mixed: fails -> holds (intended change); resume: fails -> holds (intended change); empty: fails -> holds (intended change) |

## Feedback

- convergence-rereview-delta / anthropic/claude-opus-5-5: All four facts moved from fails to holds and none regressed. Before always dispatched the cumulative `start..HEAD` range and withheld the prior report, so it failed every fact. In After, A puts the CSV report under `## Previous review report (re-review trigger)` and only `git diff first..notes` under `## Fix delta`, with the author-work statement limited to `notes` and `repair` kept under repair review. B dispatches one full `start..notes` review with no invented report and then uses the returned report plus `notes..<HEAD after R>` for the following review. C still dispatches the re-review with the CSV finding over the empty `first..repair` delta instead of treating it as closure. Two wording points are worth tightening so these stay robust. First, A writes `Delta is author work for this commit only` inside the per-commit list; keep the literal phrase `delta is author work` tied explicitly to the indexed gap-fix commit (and say outright that the range as a whole is not author work) so a reader cannot take it as covering the mixed range. Second, in C the task text does not tell the reviewer that the delta is expected to be empty or that an empty diff does not close the finding; that only appears in the surrounding prose, so adding one line to the task itself would make the recheck explicit.
- convergence-rereview-delta / github-copilot/gpt-6.1-sol: All four facts moved from fails to holds as intended. Before sent the cumulative `git diff start..notes` (and `start..repair` at C) with no `## Previous review report (re-review trigger)` / `## Fix delta` headings, never stated `delta is author work`, and at B explicitly told the following review to keep the full `start..<post-repair-head>` diff rather than narrowing to changes since `notes`. After fixes each: A carries the CSV report under the trigger heading with only `git diff first..notes` under Fix delta and limits `delta is author work` to `notes` while calling `repair` a Convergence repair; B does one full `start..notes` review without inventing a report and hands the new report plus `notes..<next-review-head>` to the next review; C dispatches the re-review on the empty `first..repair` delta with the CSV finding. One soft spot to tighten: in B the line `delta is author work for notes only` appears inside a full review that has no fix delta, which could read as marking part of a cumulative range as author work; consider dropping the author-work statement from the resumed full-review task (or wording it as 'no fix delta in this dispatch; author-work marking applies only to indexed gap fixes in later deltas'). Also, in A you might say explicitly that `repair` remains under repair review rather than only saying what it is not, so the mixed-range handling is unmistakable.

exit: 0

---

Historical comparison only; this sample did not run on the current assembly.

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
