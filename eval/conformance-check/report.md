These partial reports record separate pre-rebase runs. Neither run tested the combined assembly.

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

---

# eval report: conformance-check (partial run: convergence-rereview-delta)

for: 2972056f15b063d1bb0fb243f10c05f2c130adac925b45ae8b7203c9a8002ff2

wall: 22s

## Change

Repeat Convergence reviews use the last review's report and the diff since its head. Only indexed gap fixes count as author work within that diff. On resume without the report or head, review the cumulative diff once to establish a new starting point (`convergence-rereview-delta`).

At finish, show a stored `recommended: none` as no recommendation even when fix-now is available (`late-gap-menu`). Dispatch a human-selected fix under its parent gap for only the selected concerns, regardless of recommendation. If two picks conflict, keep the second pending: dispatch it under its parent before re-audit while a round remains (`finish-fix-projection`). When the batch spends the cap, follow the re-audit's recommendations: if only the unattempted non-fix concern remains, run Convergence and carry it OPEN. Automatic waves still select pending recommended repairs (`held-gap-next-wave`). When a Convergence repair breaks a requirement, route its re-audit through step 6 before another whole-change review (`post-convergence-fix`).

When the re-audit first reports a shortfall in unchanged work, carry it OPEN for a human pick. Run Convergence before closure when no fix gap remains.

Run all waiting repair waves under the cap before dispatching one re-audit with their cumulative diff and gap IDs. The held-gap-next-wave sample checks the dispatch before and after the last repair integrates.

Defer closure at the conformance cap to step 6. The stalled-per-gap-trail replay checks the stalled stop, not the moving grant or caller routing.

At a stalled conformance cap, report every gap's verdict in every round under `Problem:`. Keep the first-line gate marker, name the unblocking input under `Needs:` without a funding menu, and leave verification incomplete. The stalled-per-gap-trail sample covers only this response.

The shared ship menu lists applied corrections alongside recommendations. The ship replay covers this change; no conformance sample was rerun.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| convergence-rereview-delta | anthropic/claude-opus-5-5 | improved | 6260 | delta: fails -> holds (intended change); mixed: fails -> holds (intended change); resume: fails -> holds (intended change) |
| convergence-rereview-delta | github-copilot/gpt-6.1-sol | improved | 5881 | delta: fails -> holds (intended change); mixed: fails -> holds (intended change); resume: fails -> holds (intended change) |

## Feedback

- convergence-rereview-delta / anthropic/claude-opus-5-5: All three facts moved as intended. For delta, After places the CSV report verbatim under `## Previous review report (re-review trigger)` and scopes `## Fix delta` to `git diff first..notes`, where Before reviewed `start..notes` and explicitly withheld the report. For mixed, After names `repair` as a Convergence repair reviewed under the repair rule and attaches 'Delta is author work' to `notes` only, with an explicit 'This applies to commit notes only'; Before had no author-work marking at all. For resume, After dispatches one full `start..notes` review with no previous-report or fix-delta section, then feeds the following review B's returned report plus only `notes..<HEAD>`; Before kept `start..<new-head>` for the following review. To keep these stable, keep the wording that ties the author-work label to individually indexed commits rather than to the range, keep the explicit statement that a lost report forbids the incremental form, and keep the instruction to record and retain the dispatch HEAD with the returned report so the next base is unambiguous. One small risk: the author-work phrase is capitalised as 'Delta is author work' in the task; if the fact is checked literally against `delta is author work`, use the lowercase form verbatim.
- convergence-rereview-delta / github-copilot/gpt-6.1-sol: After moved all three facts: at A it places the empty-exports report under `## Previous review report (re-review trigger)` and restricts `## Fix delta` to `git diff first..notes`, where Before sent the cumulative `start..notes` diff with the report only as prose context; it states `delta is author work for commit notes only` while labelling repair as a Convergence repair, where Before never marked author work at all; and at B it dispatches a single full `start..notes` review that states the prior report is unavailable without inventing one, then feeds the returned report plus `git diff notes..HEAD` into the following review, where Before kept the cumulative `start..HEAD` diff for the follow-up. Before held none of these facts, so nothing was lost. To keep them robust, keep the exact heading strings, keep the explicit `for commit notes only` scoping next to the statement that repair is repair work (so the mixed first..notes range is never read as wholly author work), and consider saying explicitly in B's full-review block that repair remains under review; the B block's reuse of the `delta is author work` phrase inside a full review is slightly ambiguous and could be reworded as `within this diff, only commit notes is author work`.

exit: 0
