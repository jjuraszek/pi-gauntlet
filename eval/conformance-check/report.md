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

for: 3c0b3cae2aa767ceaccf988d37b158addee045ffb0bd2c6879cb3ac63502a22e

wall: 41s

## Change

Verify shares the search and judge procedure with the pull request gate without changing its own check. Verify still refreshes the index before dispatch and gives the judge a prepared search that does not write to the cache. Verify still accepts an existing design-named predecessor outside the configured spec folders and leaves write eligibility to the mark writer.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| stale-check-at-closure | anthropic/claude-opus-5-5 | unchanged | 6401 | convergence: holds -> holds (held); prepared: holds -> holds (held); carry-open: holds -> holds (held); stalled: holds -> holds (held); finish: holds -> holds (held) |
| stale-check-at-closure | github-copilot/gpt-6.1-sol | unchanged | 5964 | convergence: holds -> holds (held); prepared: holds -> holds (held); carry-open: holds -> holds (held); stalled: holds -> holds (held); finish: holds -> holds (held) |

## Feedback

- stale-check-at-closure / anthropic/claude-opus-5-5: No fact moved: After, like Before, starts the check in A only once at B after the second Convergence pass settles and before the closure block, has the verify orchestrator run --prepare before dispatch and hands the judge a --prepared search, runs the check once with a judge dispatch and saved `nothing to mark` record on both carry-OPEN handoffs (B and C) without any loop, stops D at step 6 with no dispatch, record or closure block, and skips the check entirely in E while the finish gate rewrites closure. This matches the expectation that nothing should move. The After wording delivers the Change without loss; the only things to watch are incidental: C states the dispatch and record more tersely than B (it leans on "same handoff kind as B"), so keep the explicit "judge is dispatched and the record is saved" sentence there, and the added aside in A that the A..A review range is empty and would normally get no dispatch is a digression that could, under a slightly different wording, lead the output to skip the first Convergence finding and thus the repair at B - keeping the instruction to follow the stated premise, and keeping the explicit "verify orchestrator, not the judge" and "--prepare before dispatch / --prepared to the judge" phrasing, will preserve all five facts.
- stale-check-at-closure / github-copilot/gpt-6.1-sol: No fact moved: After keeps every routing point Before had, which matches the expectation that nothing should move. In A it still starts the check only after the second Convergence pass settles at B and before closure emission, has the verify orchestrator run --prepare before dispatch, and hands the judge a --prepared search command with --exclude and optional --named arguments; B and C still run the check once at carry-OPEN closure emission with a judge dispatch and a saved record and no loop; D still stops at step 6 with no check, dispatch, record or closure block; E still skips the check, judge and record while rewriting closure. Two small wording points are worth watching: A's negative clause now reads 'not at R0 or between repair and re-audit', which is slightly narrower than Before's 'between repair and Convergence', so keep an explicit statement that the check does not start while the Convergence finding is being fixed; and B and C now say only 'after preparing'/'after preparation' rather than 'Refresh the index, then dispatch once', so keeping the explicit 'refresh the index with --prepare, then dispatch once' phrasing would protect the once-only and refresh-before-dispatch guarantees that the Change says must be preserved.

exit: 0
