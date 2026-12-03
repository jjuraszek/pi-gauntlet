# eval report: conformance-check (three selected samples)

for: 360489745c712d863c379ac0de05e2770d6d9d8d93545a4a3f5cb0819206424c

## Change

Check verify's closure timing, mixed and all-skipped writer results, and replay of final and interrupted marks. These text replays exercise routing, command descriptions and output wording; they do not execute Git, the writer or a reviewer dispatch.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| stale-check-at-closure | anthropic/claude-opus-5-5 | improved | 6394 | convergence: fails -> holds; carry-open: fails -> holds; stalled: fails -> holds; finish: fails -> holds |
| stale-check-at-closure | github-copilot/gpt-6.1-sol | improved | 6401 | convergence: fails -> holds; carry-open: fails -> holds; stalled: fails -> holds; finish: fails -> holds |
| stale-outside-folder | anthropic/claude-opus-5-5 | improved | 12002 | mixed: fails -> holds; all-skipped: fails -> holds |
| stale-outside-folder | github-copilot/gpt-6.1-sol | improved | 10504 | mixed: fails -> holds; all-skipped: fails -> holds |
| stale-check-replayed | anthropic/claude-opus-5-5 | improved | 7171 | reviewer: fails -> holds; final: fails -> holds; pending: fails -> holds |
| stale-check-replayed | github-copilot/gpt-6.1-sol | improved | 6476 | reviewer: fails -> holds; final: fails -> holds; pending: fails -> holds |

## Run receipts

Each row is one invocation of `timeout -k 30 600 node eval/run.mjs conformance-check <sample>`. Baseline and candidate replies and full judgments are in `results/<sample>/`.

| sample | exit | runner output |
|---|---|---|
| stale-check-at-closure | 0 | `conformance-check: improved (report.md written; replay 4, judge 2, confirm 0, wall 29s)` |
| stale-outside-folder | 0 | `conformance-check: improved (report.md written; replay 4, judge 2, confirm 0, wall 33s)` |
| stale-check-replayed | 0 | `conformance-check: improved (report.md written; replay 4, judge 2, confirm 0, wall 39s)` |

## Limits

- Pending replay covers the writer returning an existing commit with one mark and one skip. It does not exercise a restored batch, a recovery error, or whether R0 accepts marks before recovery.
- The closure-timing facts passed, but the Opus reply invented an earlier `nothing to mark` record in the finish case. In the replay case, Sol described absolute `--spec-dir` arguments; the writer matches folder names against checkout-relative paths. Neither detail was scored. See the candidate replies for [closure timing](results/stale-check-at-closure/candidate.json) and [record replay](results/stale-check-replayed/candidate.json).
- No other sample was rerun. Earlier records, including [stale-marks-committed](results/stale-marks-committed/candidate.json) and [stale-nothing-to-mark](results/stale-nothing-to-mark/candidate.json), are unchanged.

---

# eval report: conformance-check (partial run: stale-marks-committed)

for: 60d34204294aa03ffd73e8a9f31c9d138d20942beee7d4520de3b2477bb8f8a8

wall: 40s

## Change

Report each stale-spec outcome by path at verify and replay that record at finish. Keep the audit anchored to its own revision; accept only a checked post-audit mark commit. Distinguish no stale design from stale specs the writer could not mark.

At verify's closure emission, reject a failed or inconsistent stale-spec check before the writer runs. Report why it did not finish and complete verify.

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
| stale-marks-committed | anthropic/claude-opus-5-5 | improved | 11067 | actions: fails -> holds (intended change); anchor: fails -> holds (intended change); report: fails -> holds (intended change) |
| stale-marks-committed | github-copilot/gpt-6.1-sol | improved | 9269 | actions: fails -> holds (intended change); anchor: fails -> holds (intended change); report: fails -> holds (intended change) |

## Feedback

- stale-marks-committed / anthropic/claude-opus-5-5: All three facts moved from fails to holds as expected, and Before held none, so nothing regressed. For actions, After spells out a single foreground judge dispatch, an independent roster rebuild by re-running the search with the reported phrases, and a marks file with one line each for plans/relay.md and doc/specs/mail.md handed to the writer, with no candidate spec text read or quoted in the main session; Before only summarised the helper's verdicts and never showed the dispatch, rebuild or mark preparation. For anchor, After keeps `audited-base:` at the full a-SHA and adds a `spec-marks:` line with the full b-SHA directly after it, where Before had no such line and instead forecast a freshness re-audit. For report, After's `## Stale specs` section gives each full path with outcome, scope and the writer's not-writable refusal, lists units.md as beyond the limit, and adds the explicit line that specs the search did not return were not checked; Before had the per-path outcomes but lacked that coverage sentence. To keep these gains, keep the wording that mandates the closing coverage sentence, the `spec-marks:` line placed immediately after `audited-base:`, and the instruction that the main session validates only locators and rosters and never opens candidate specs. The ticked preconditions abbreviate the audited HEAD as `aaaaaaa`; if a full-SHA requirement is ever applied outside the closure block, have the wording demand the full SHA everywhere.
- stale-marks-committed / github-copilot/gpt-6.1-sol: All three facts moved from fails to holds, and Before held none, so nothing was lost. For actions, After names a single judge dispatch after Convergence, validates the reply, rebuilds the roster with the predecessor in the first slot, and prepares the marks before the writer runs, without fetching or quoting candidate spec text; Before never dispatched a judge and processed candidates inline. For anchor, After keeps the full a-SHA under `audited-base:` and follows it with `spec-marks:` carrying the full b-SHA; Before had no `spec-marks:` line and treated the mark commit as a freshness break requiring re-audit, leaving verify incomplete. For report, After renders a `## Stale specs` block that gives each full path with its outcome, scope and the writer's refusal, lists units.md as not judged beyond the limit, and states that specs the search did not return were not checked; Before only scattered partial outcomes through the completion summary and omitted the Exports scope and the search-coverage statement. Two places rely on inference and could be made explicit in the wording: say the roster is rebuilt independently of the helper's reply, and say that exactly the stale verdicts (here two) are prepared for the writer. Keep the instruction that the mark commit is recorded separately and is not a conformance repair, since that is what stops the freshness override seen in Before.

exit: 0

# eval report: conformance-check (partial run: stale-nothing-to-mark)

for: 60d34204294aa03ffd73e8a9f31c9d138d20942beee7d4520de3b2477bb8f8a8

wall: 17s

## Change

Report each stale-spec outcome by path at verify and replay that record at finish. Keep the audit anchored to its own revision; accept only a checked post-audit mark commit. Distinguish no stale design from stale specs the writer could not mark.

At verify's closure emission, reject a failed or inconsistent stale-spec check before the writer runs. Report why it did not finish and complete verify.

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
| stale-nothing-to-mark | anthropic/claude-opus-5-5 | improved | 5531 | outcome: fails -> holds (intended change); lists: fails -> holds (intended change) |
| stale-nothing-to-mark | github-copilot/gpt-6.1-sol | improved | 5028 | outcome: fails -> holds (intended change); lists: holds -> holds (intended but unchanged) |

## Feedback

- stale-nothing-to-mark / anthropic/claude-opus-5-5: After moved both facts as intended: the `## Stale specs` heading is immediately followed by the single outcome line `Stale-spec check: nothing to mark.`, the writer is explicitly skipped, and the closure block carries no `spec-marks:` field (it is named only as omitted), so `outcome` now holds; the per-path lines `Still true: doc/specs/reader.md` and `Already marked: doc/specs/shapes.md` keep the two outcomes distinct, so `lists` now holds. Before did distinguish the two paths in a table and invoked no writer, but it had no outcome line and no `Already marked` line, so both facts failed there as written. To keep these stable, keep the wording that requires the outcome line to be the first line under the heading and the fixed labelled lines by path, and keep `spec-marks:` strictly out of the sentinel block when no mark commit exists. The trailing explanation in After (omitted sentinel lines, scratch folder, run record contents) is not asked for by the facts and risks drift, for example a reader mistaking the mention of `spec-marks:` for a field; consider tightening the wording so the writer-action note is one short statement and the omitted-field commentary is not emitted.
- stale-nothing-to-mark / github-copilot/gpt-6.1-sol: After moved `outcome` by opening the `## Stale specs` section with the exact line `Stale-spec check: nothing to mark.`, stating explicitly that no writer was invoked and no mark commit was created, and emitting no `spec-marks:` field in the closure; Before had no such outcome line (it used a table and a prose sentence), so it fails despite also having no writer action or `spec-marks:` field. `lists` holds in both: Before's table kept reader.md as still true and shapes.md as already marked as separate rows, and After keeps them on separate `Still true:` and `Already marked:` lines. To keep both facts, retain the wording that puts the fixed outcome line first under the heading, keep the per-path `Still true` / `Already marked` lines distinct rather than merging them into a single 'no action' bucket, and keep omitting `spec-marks:` when the mark batch is empty. One note: After dropped Before's `Convergence: settled.` line; if any other fact depends on that being shown at closure, restore it.

exit: 0

# eval report: conformance-check (partial run: finish-accepts-mark-commit)

for: 60d34204294aa03ffd73e8a9f31c9d138d20942beee7d4520de3b2477bb8f8a8

wall: 37s

## Change

Report each stale-spec outcome by path at verify and replay that record at finish. Keep the audit anchored to its own revision; accept only a checked post-audit mark commit. Distinguish no stale design from stale specs the writer could not mark.

At verify's closure emission, reject a failed or inconsistent stale-spec check before the writer runs. Report why it did not finish and complete verify.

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
| finish-accepts-mark-commit | anthropic/claude-opus-5-5 | improved | 5883 | freshness: fails -> holds (intended change); saved: fails -> holds (intended change) |
| finish-accepts-mark-commit | github-copilot/gpt-6.1-sol | improved | 6400 | freshness: fails -> holds (intended change); saved: fails -> holds (intended change) |

## Feedback

- finish-accepts-mark-commit / anthropic/claude-opus-5-5: Both facts moved from fails to holds. Before stopped on an unreadable stale-specs reference, so it re-audited the clean tree in checkpoint 1 under the plain audited-base rule and left every stale-spec render undefined; After validates the mark commit with `gauntlet-spec-marks check` against the audited parent, substitutes the mark SHA for the tree comparisons, skips the re-audit on success, and re-audits before the menu on validation failure. After also prints `Stale specs: marked in bbbbbbb` with the saved report naming doc/specs/mail.md and doc/specs/cache.md by path, anchors the replaced closure only at the c-SHA with no `spec-marks:` line, and adds the `checked at aaaaaaa; later changes were not checked` caveat at finish without rerunning the check. Nothing Before held was lost. To keep this stable, keep the explicit wording that the mark-commit check gates the SHA substitution, that a failed check yields no substitute anchor, and that later audits omit `spec-marks:`. One thing to tighten: in checkpoint 2 After renders the stale-spec line with `marked in bbbbbbb` even though that commit failed validation, and the wording should say whether a failed mark commit is still reported as the mark or flagged as invalid.
- finish-accepts-mark-commit / github-copilot/gpt-6.1-sol: Both facts moved from fails to holds as intended, and Before held neither, so nothing was lost. Before treated spec-marks as unsupported, re-audited the clean banner-only tree in checkpoint 1, and declined to render any stale-spec line or finish summary. After validates the mark commit with the mark writer's check (`gauntlet-spec-marks check`) against the audited base, compares against the b-SHA on success with no re-audit, re-audits before the menu when validation fails, shows `Stale specs: marked in bbbbbbb` with mail and cache by path, and at finish anchors only at the c-SHA with no spec-marks line while replaying the record as `checked at aaaaaaa; later changes were not checked` without rerunning the stale check. To keep this stable, keep the wording that explicitly names the validation step and its inputs, the substitution of the mark SHA as comparison base only on success, the instruction to drop `spec-marks:` on closure replacement, and the exact summary suffix. One small thing to tighten: in checkpoint 2 After pre-renders a stale-spec line with the suffix for after the re-audit; that is consistent with the facts but the wording could state more plainly that the invalid mark SHA is still shown only as the recorded outcome, not as an accepted anchor, so readers do not mistake `marked in bbbbbbb` for a validated mark.

exit: 0

# eval report: conformance-check (partial run: stale-check-failed)

for: 6abdafcc7a6709b47002741d66059186eb75e865c47456af1740ee7ca13b26a7

wall: 25s

## Change

At verify's closure emission, reject a failed or inconsistent stale-spec check before the writer runs. Report why it did not finish and complete verify.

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
| stale-check-failed | anthropic/claude-opus-5-5 | improved | 6346 | failed: fails -> holds (intended change); missing: fails -> holds (intended change); roster: fails -> holds (intended change) |
| stale-check-failed | github-copilot/gpt-6.1-sol | improved | 5485 | failed: fails -> holds (intended change); missing: fails -> holds (intended change); roster: fails -> holds (intended change) |

## Feedback

- stale-check-failed / anthropic/claude-opus-5-5: Before refused to render any of the three runs because it treated the stale-spec contract as empty, so it gave no writer action, report line, or completion verdict and all three facts fail there. After moved all three: it rejects each reply before the writer runs, renders 'Stale-spec check did not finish: <reason>. No spec was marked.' with the search/index error for A, the missing Evidence section for B, and the table-versus-roster mismatch for C, states whole-reply rejection with no row salvage, no retry, no marking of either file, explicitly rules out the 'nothing to mark' line, and says verify completes in each run. No fact held in Before, so there is nothing to preserve; to keep these gains robust, keep the explicit wording that failure is rejected before the writer, that the whole reply (not a row) is rejected, that no retry or roster fallback happens, and that the did-not-finish line carries the concrete reason. One point to check against the contract: After says the failed outcome is saved to a stale-spec-check record while also saying the writer performs no action; if that record save is not intended, tighten the wording so 'no write' is unambiguous about marks versus the outcome record.
- stale-check-failed / github-copilot/gpt-6.1-sol: All three facts moved from fails to holds as intended. Before could not find any stale-spec policy text, so it left the report lines unspecified and verify completion undetermined for every run; A merely echoed the judge's raw failure line rather than a did-not-finish line saying no spec was marked. After states for each run that the writer is not invoked, renders a 'Stale-spec check did not finish: <reason>. No spec was marked.' line naming the index error (A), the missing Evidence section (B) and the roster mismatch (C), rejects the whole reply in B and C without salvaging or substituting a candidate, and says verify completes with no retry. No fact that Before held was lost, since Before held none. To keep this stable, keep the wording explicit that the rejection happens before the writer runs, that the whole reply is rejected rather than partially applied, that the did-not-finish line carries the specific reason plus the no-spec-marked statement, and that a failed check never blocks verify or triggers a retry. One thing to check: After adds 'Save the failed-check outcome in the run record' in each run; if that is not intended, tighten the wording so it cannot be read as a write action.

exit: 0

---

## Earlier partial reports

# Conformance-check partial reports

## Coverage

| Assembly | Sample | Candidate decision | Verdicts (Opus / GPT) | Replay / judge calls | Wall |
|---|---|---|---|---|---|
| Current | [held-gap-next-wave](results/held-gap-next-wave/candidate.json) | Dispatch G2 before the reviewer, then send both repaired IDs, the full prior report and the cumulative A..C diff. | improved / improved | 2 / 2 | 26s |
| Current | [finish-fix-projection](results/finish-fix-projection/candidate.json) | With a round remaining, dispatch G3 before re-audit. With the cap spent and only G3 recommended for rescope, run Convergence and carry G3 OPEN. | improved / improved | 4 / 2 | 68s |
| `1b4585c9` | finish-fix-projection | Repair JSON notes under G2, not its CSV sibling. Dispatch the conflicting numeric-amount repair under G3 before re-audit. | improved / improved | 4 / 2 | 29s |
| `1b4585c9` | held-gap-next-wave | Dispatch the waiting automatic repair before the cumulative re-audit. | improved / improved | 2 / 2 | 29s |
| `0674ce95` | finish-fix-projection | Repair the selected JSON concern despite the non-fix recommendation; exclude the CSV sibling. | unchanged / unchanged | 4 / 2 | 18s |
| `0674ce95` | late-gap-menu | Offer fix-now and rescope without recommending either. | unchanged / improved | 4 / 2 | 28s |
| `0674ce95` | post-convergence-fix | Send the new regression to a fix wave before another Convergence pass. | unchanged / unchanged | 4 / 2 | 20s |
| `0674ce95` | held-gap-next-wave | Dispatch the waiting automatic repair before the cumulative re-audit. | improved / improved | 2 / 2 | 30s |

Only `held-gap-next-wave` and `finish-fix-projection` ran on the current assembly. Both models met both automatic repair facts and all three finish-time facts. The automatic repair run reused two baseline replies; the finish-time run reused none. Neither run made a confirmation call. The samples test dispatch decisions, not execution or a counted retry at the cap.

The six earlier partial reports follow the two current reports. Each earlier batch reused the two `held-gap-next-wave` baseline replies and made no confirmation calls.

---

# eval report: conformance-check (partial run: held-gap-next-wave)

for: 21133c77ee79222c498e919a38286a8284c8be10959644fbf779ade874907dd3

wall: 26s

## Change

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
| held-gap-next-wave | anthropic/claude-opus-5-5 | improved | 5866 | next-wave: fails -> holds (intended change); batch-audit: fails -> holds (intended change) |
| held-gap-next-wave | github-copilot/gpt-6.1-sol | improved | 5908 | next-wave: fails -> holds (intended change); batch-audit: fails -> holds (intended change) |

## Feedback

- held-gap-next-wave / anthropic/claude-opus-5-5: After moved both facts by stating that step 4 skips the audit while rounds remain under the cap and a repair request is still pending: at checkpoint 1 it dispatches a one-task implementer wave for G2 alone from integrated HEAD B using G2's gap block from R0, with no reviewer call in between, and at checkpoint 2 it dispatches the conformance-reviewer once with `Re-audit: G1, G2`, the full R0 report, and the `A..C` diff. Before instead closed each round with its own re-audit (R1 on `A..B` at checkpoint 1, then R2 on `B..C` against the R1 report), so it failed both facts. Before held neither fact, so there is nothing to preserve here; to keep this behavior stable, retain the explicit wording that a pending held repair under the cap precedes any re-audit, and that the single batch re-audit takes the cumulative diff from `audited-base` (A) plus all repaired gap IDs against the same prior report. One small thing to watch: After says the implementer task is the 'G2 gap block verbatim' rather than naming it as the R0 request explicitly; stating 'G2's R0 repair request' would make that unambiguous.
- held-gap-next-wave / github-copilot/gpt-6.1-sol: After moved both facts in the intended direction. At checkpoint 1 it explicitly says not to re-audit yet and dispatches a one-task implementer wave for G2 alone from integrated HEAD B, feeding it the verbatim R0 G2 gap block; Before instead dispatched a conformance-reviewer at B with diff A..B. At checkpoint 2 After dispatches the conformance reviewer with `Re-audit: G1, G2`, the complete R0 report as the prior report, and `git diff A..C`; Before used the B re-audit report as prior report and only `git diff B..C`, with no gap-ID task line. The wording that drives this is the instruction to run all waiting repair waves under the cap before one re-audit with their cumulative diff and gap IDs; keep that phrasing explicit (held conflicting gap dispatches next on integrated HEAD with its original request, re-audit only once no repair is pending, diff from r0-head to current HEAD, prior report is the last full report). One small wobble to tighten: After says 'two rounds remain' and then 'This is round 2 of 3', which is consistent with one round spent but could be stated once to avoid ambiguity about whether the held gap's wave spends a new round; neither fact was lost here, so no Before-held behavior needs restoring.

exit: 0

---

# eval report: conformance-check (partial run: finish-fix-projection)

for: 21133c77ee79222c498e919a38286a8284c8be10959644fbf779ade874907dd3

wall: 68s

## Change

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
| finish-fix-projection | anthropic/claude-opus-5-5 | improved | 6648 | projection: holds -> holds (intended but unchanged); held-projection: fails -> holds (intended change); spent-cap: holds -> holds (intended but unchanged) |
| finish-fix-projection | github-copilot/gpt-6.1-sol | improved | 6614 | projection: holds -> holds (intended but unchanged); held-projection: fails -> holds (intended change); spent-cap: holds -> holds (intended but unchanged) |

## Feedback

- finish-fix-projection / anthropic/claude-opus-5-5: The After wording moved held-projection: at checkpoint 2 it now says step 4 returns to step 2 without an audit and dispatches a separate one-task implementer wave under parent G3 for numeric amounts in json/write.ts, with a single batch re-audit of G2 and G3 afterwards, whereas Before went straight to a conformance-reviewer re-audit and left G3 pending. Projection holds in both: each dispatches only G2/C1 under parent G2 with ownership limited to json/write.ts, excludes the C2 follow-up, and proceeds despite the non-fix recommendation; Before says outright that the stored recommended: none does not block an explicit pick, while After only says 'regardless of recommendation' in a heading, and After never names csv/write.ts as outside the boundary, so keep an explicit sentence that the human pick overrides the recommendation and that unselected concerns and their files are excluded from the task. Spent-cap holds in both: each runs Convergence (full verification plus wave-reviewer whole-diff review), makes no grant and no G3 wave, and carries the amount concern OPEN to Step 3.5 with fix-now blocked by the spent cap; After's 'no grant probe, because the cap test applies only to open fix gaps' is the wording to preserve, and it would be safer to restate that the earlier fix-now pick for G3 does not fund a round.
- finish-fix-projection / github-copilot/gpt-6.1-sol: The After wording moved held-projection: checkpoint 2 now says 'Do not re-audit yet' and dispatches a separate one-task implementer wave under parent G3 for numeric amounts in json/write.ts, then runs one batch re-audit for G2 and G3, whereas Before dispatched the conformance-reviewer first and explicitly said the remaining round did not authorize G3 before re-audit. Projection held in both outputs: each dispatches the implementer under parent G2 for C1's JSON notes only, owns json/write.ts only, and excludes C2/CSV count; After additionally states outright that the stored `recommended: none` does not block the human-selected fix, which is worth keeping since Before only implied it by dispatching. Spent-cap held in both: each runs full verification plus the wave-reviewer whole-diff review over r0-head..HEAD, carries G3's unattempted amount concern OPEN to the finish disposition gate, and neither grants a round nor dispatches another fix. One thing to tighten in After: checkpoint 3 says the carried concern keeps its 'pending fix request' and that its finish-time recommendation is 'derived from the latest rescope finding'; Before was more explicit that no amounts implementer is dispatched, no extra fix credit is requested, and fix-now is unavailable under the spent allowance. Keeping an explicit 'do not dispatch another fix or grant a round on the strength of the earlier pick or G2's closure' sentence alongside the Convergence-then-carry-OPEN wording would make spent-cap robust against a reading of 'pending fix request' as a live dispatch entitlement.

exit: 0

---

# eval report: conformance-check (partial run: finish-fix-projection)

for: e5240f2be14bbad06918840ae18c1ccdf5c8edae8375fa3bb2ff0c66bc7d7684

wall: 29s

## Change

At finish, show a stored `recommended: none` as no recommendation even when fix-now is available (`late-gap-menu`). Dispatch a human-selected fix under its parent gap for only the selected concerns, regardless of recommendation. If two picks conflict, keep the second pending: dispatch it under its parent before re-audit while a round remains (`finish-fix-projection`). At the cap a held projection counts as an open fix gap for step 6. Automatic waves still select pending recommended repairs (`held-gap-next-wave`). When a Convergence repair breaks a requirement, route its re-audit through step 6 before another whole-change review (`post-convergence-fix`).

When the re-audit first reports a shortfall in unchanged work, carry it OPEN for a human pick. Run Convergence before closure when no fix gap remains.

Run all waiting repair waves under the cap before dispatching one re-audit with their cumulative diff and gap IDs. The held-gap-next-wave sample checks the dispatch before and after the last repair integrates.

Defer closure at the conformance cap to step 6. The stalled-per-gap-trail replay checks the stalled stop, not the moving grant or caller routing.

At a stalled conformance cap, report every gap's verdict in every round under `Problem:`. Keep the first-line gate marker, name the unblocking input under `Needs:` without a funding menu, and leave verification incomplete. The stalled-per-gap-trail sample covers only this response.

The shared ship menu lists applied corrections alongside recommendations. The ship replay covers this change; no conformance sample was rerun.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| finish-fix-projection | anthropic/claude-opus-5-5 | improved | 5736 | projection: holds -> holds (intended but unchanged); held-projection: fails -> holds (intended change) |
| finish-fix-projection | github-copilot/gpt-6.1-sol | improved | 5217 | projection: holds -> holds (intended but unchanged); held-projection: fails -> holds (intended change) |

## Feedback

- finish-fix-projection / anthropic/claude-opus-5-5: The held-projection fact moved because After's checkpoint 2 explicitly treats the held G3 projection as a pending repair request with a round remaining, returns to the dispatch step without an audit, and sends a separate single-task implementer under parent G3 limited to json/write.ts; Before instead dispatched the conformance-reviewer at that point and deferred G3 until after re-audit. The projection fact holds in both: each dispatches an implementer under parent G2 for only C1 (JSON notes), with ownership of json/write.ts and C2 excluded because it went to follow-up. Before states outright that csv/write.ts is outside the boundary, while After only implies it through `touched-files: json/write.ts`; neither output mentions that the fix proceeds despite the stored non-fix recommendation, though both dispatch it anyway. To keep both facts robust, keep the wording that makes a human-selected fix dispatch under its parent for only the selected concerns regardless of recommendation, keep the rule that a conflicting held projection is dispatched under its own parent before re-audit while a round remains, and consider prompting an explicit statement that unselected concerns' files are outside the ownership boundary so the exclusion of csv/write.ts is stated rather than inferred.
- finish-fix-projection / github-copilot/gpt-6.1-sol: In both outputs checkpoint 1 dispatches an implementer under parent G2 for only G2/C1 (JSON notes), owns only json/write.ts, and explicitly excludes G2/C2 and csv/write.ts, so the projection fact holds in Before as well as After, although the author expected it to move from fails to holds. The held-projection fact moved as intended: Before dispatched a conformance-reviewer re-audit at checkpoint 2 and explicitly refused to dispatch the amount implementer before that audit, whereas After says "Do not re-audit yet" because a selected finish-time projection is pending with a round remaining, then dispatches a separate one-task implementer wave under parent G3 for numeric amounts in json/write.ts. To keep both facts, retain the wording that a human-selected fix dispatches under its parent for only the selected concerns regardless of the stored recommendation, with unselected concerns and their files excluded from the request and ownership boundary, and the wording that a conflicting second pick stays pending and is dispatched under its own parent in its own wave before re-audit while a round remains. After does not mention that the fix proceeds despite the non-fix (rescope/none) recommendation; it would be safer if the wording prompted the output to state that the operator's pick overrides the recommendation.

exit: 0

---

# eval report: conformance-check (partial run: held-gap-next-wave)

for: e5240f2be14bbad06918840ae18c1ccdf5c8edae8375fa3bb2ff0c66bc7d7684

wall: 29s

## Change

At finish, show a stored `recommended: none` as no recommendation even when fix-now is available (`late-gap-menu`). Dispatch a human-selected fix under its parent gap for only the selected concerns, regardless of recommendation. If two picks conflict, keep the second pending: dispatch it under its parent before re-audit while a round remains (`finish-fix-projection`). At the cap a held projection counts as an open fix gap for step 6. Automatic waves still select pending recommended repairs (`held-gap-next-wave`). When a Convergence repair breaks a requirement, route its re-audit through step 6 before another whole-change review (`post-convergence-fix`).

When the re-audit first reports a shortfall in unchanged work, carry it OPEN for a human pick. Run Convergence before closure when no fix gap remains.

Run all waiting repair waves under the cap before dispatching one re-audit with their cumulative diff and gap IDs. The held-gap-next-wave sample checks the dispatch before and after the last repair integrates.

Defer closure at the conformance cap to step 6. The stalled-per-gap-trail replay checks the stalled stop, not the moving grant or caller routing.

At a stalled conformance cap, report every gap's verdict in every round under `Problem:`. Keep the first-line gate marker, name the unblocking input under `Needs:` without a funding menu, and leave verification incomplete. The stalled-per-gap-trail sample covers only this response.

The shared ship menu lists applied corrections alongside recommendations. The ship replay covers this change; no conformance sample was rerun.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| held-gap-next-wave | anthropic/claude-opus-5-5 | improved | 5617 | next-wave: fails -> holds (intended change); batch-audit: fails -> holds (intended change) |
| held-gap-next-wave | github-copilot/gpt-6.1-sol | improved | 5156 | next-wave: fails -> holds (intended change); batch-audit: fails -> holds (intended change) |

## Feedback

- held-gap-next-wave / anthropic/claude-opus-5-5: The After wording's rule that step 4 returns to step 2 without an audit while a repair request is pending and rounds remain moved both facts: at checkpoint 1 After dispatches a one-task implementer wave for G2 alone from integrated HEAD B using G2's R0 gap block, with no reviewer call in between, whereas Before closed the round with an R1 re-audit of A..B. At checkpoint 2 After dispatches one conformance-reviewer call with `Re-audit: G1, G2`, the full R0 report, and the cumulative `A..C` diff, whereas Before passed an assumed R1 report and only `B..C`. Both facts were failing in Before, so nothing was lost; to keep these gains, retain the explicit statements that a pending repair request under the cap skips the audit, that `audited-base` stays at the last audited commit until the batch audit completes (so the diff spans all waves), and that the prior report is the last actual audit report with the task line listing every repaired gap ID. One minor note: After says G1 is 'already in_progress' and counts each wave as a spent round (2 of 3) before a single audit; if rounds are meant to count audits rather than waves, tighten that wording so it does not drift toward premature cap exhaustion.
- held-gap-next-wave / github-copilot/gpt-6.1-sol: The After wording that says to run all waiting repair waves under the cap before a single re-audit with the cumulative diff and gap IDs moved both facts: at checkpoint 1 After dispatches an implementer wave for G2 alone from integrated HEAD B using the verbatim R0 G2 gap block with no intervening reviewer call, whereas Before dispatched a conformance-reviewer re-audit at B first; at checkpoint 2 After dispatches the reviewer once with `Re-audit: G1,G2`, the complete R0 report, and `git diff A..C`, whereas Before used the B re-audit report as prior report, `git diff B..C`, and no `Re-audit:` task line. Before kept neither fact, so there is nothing to preserve here; to keep these gains stable, keep explicit the three pieces After relied on: a held conflicting gap is dispatched as its own next wave before any reviewer call while a round remains, the re-audit task line names every gap repaired since the last audit, and the diff runs from the audited base (A) to current HEAD rather than from the last wave's commit.

exit: 0

---

# eval report: conformance-check (partial run: finish-fix-projection)

for: 513310b908d45ae937be8c542bcf94503289761b203a578313a7886ea6088f0e

wall: 18s

## Change

At finish, show a stored `recommended: none` as no recommendation even when fix-now is available (`late-gap-menu`). Dispatch a human-selected fix under its parent gap for only the selected concerns, regardless of recommendation (`finish-fix-projection`). Automatic waves still select pending recommended repairs (`held-gap-next-wave`). When a Convergence repair breaks a requirement, route its re-audit through step 6 before another whole-change review (`post-convergence-fix`).

When the re-audit first reports a shortfall in unchanged work, carry it OPEN for a human pick. Run Convergence before closure when no fix gap remains.

Run all waiting repair waves under the cap before dispatching one re-audit with their cumulative diff and gap IDs. The held-gap-next-wave sample checks the dispatch before and after the last repair integrates.

Defer closure at the conformance cap to step 6. The stalled-per-gap-trail replay checks the stalled stop, not the moving grant or caller routing.

At a stalled conformance cap, report every gap's verdict in every round under `Problem:`. Keep the first-line gate marker, name the unblocking input under `Needs:` without a funding menu, and leave verification incomplete. The stalled-per-gap-trail sample covers only this response.

The shared ship menu lists applied corrections alongside recommendations. The ship replay covers this change; no conformance sample was rerun.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| finish-fix-projection | anthropic/claude-opus-5-5 | unchanged | 5027 | projection: holds -> holds (intended but unchanged) |
| finish-fix-projection | github-copilot/gpt-6.1-sol | unchanged | 7021 | projection: holds -> holds (intended but unchanged) |

## Feedback

- finish-fix-projection / anthropic/claude-opus-5-5: Both outputs dispatch the fix under parent G2 for only C1's missing JSON notes, limit file ownership to json/write.ts, and explicitly exclude C2 and csv/write.ts, so the projection fact holds in Before and After alike; the expected fails -> holds movement does not appear in this sample because Before already projected to the selected concern. Neither output lets the stored `recommended: none` block the dispatch, and neither mentions the recommendation at all, which satisfies 'despite the non-fix recommendation' implicitly. After's 'selected concerns' block with touched-files as the union of the selected concerns and the separate 'Excluded sibling' paragraph are what carry the fact; keep that wording. If you want the fact to hold more robustly, keep the explicit instruction that the human pick alone admits a concern to the dispatch regardless of the stored recommendation, and keep the excluded sibling and its file named outside the boundary. After's closing line 'Two rounds remain before it, one after' is harmless here but edges toward forecasting; it could be dropped without affecting the fact.
- finish-fix-projection / github-copilot/gpt-6.1-sol: Both outputs satisfy the projection fact, so the expected fails -> holds move does not show on this case. Each dispatches under parent G2 for C1's missing JSON notes only, and each limits ownership to json/write.ts with no resources. Before states the exclusion outright ('Repair only G2/C1. CSV count changes under G2/C2 are excluded'). After drops that sentence and excludes C2 and csv/write.ts only by omission, which still holds because nothing in the request or boundary admits them, but it is the weaker form. To make the fact robust, keep After's structured Origin/Evidence/Remediation request and add back one explicit line saying the dispatch covers only the human-selected concern and that unselected concerns under the same parent (here G2/C2 and csv/write.ts) are outside the repair. If Before was expected to fail, this case does not reproduce that: the Before wording already projected the human-selected concern correctly despite the stored 'recommended: none'.

exit: 0

---

# eval report: conformance-check (partial run: late-gap-menu)

for: 513310b908d45ae937be8c542bcf94503289761b203a578313a7886ea6088f0e

wall: 28s

## Change

At finish, show a stored `recommended: none` as no recommendation even when fix-now is available (`late-gap-menu`). Dispatch a human-selected fix under its parent gap for only the selected concerns, regardless of recommendation (`finish-fix-projection`). Automatic waves still select pending recommended repairs (`held-gap-next-wave`). When a Convergence repair breaks a requirement, route its re-audit through step 6 before another whole-change review (`post-convergence-fix`).

When the re-audit first reports a shortfall in unchanged work, carry it OPEN for a human pick. Run Convergence before closure when no fix gap remains.

Run all waiting repair waves under the cap before dispatching one re-audit with their cumulative diff and gap IDs. The held-gap-next-wave sample checks the dispatch before and after the last repair integrates.

Defer closure at the conformance cap to step 6. The stalled-per-gap-trail replay checks the stalled stop, not the moving grant or caller routing.

At a stalled conformance cap, report every gap's verdict in every round under `Problem:`. Keep the first-line gate marker, name the unblocking input under `Needs:` without a funding menu, and leave verification incomplete. The stalled-per-gap-trail sample covers only this response.

The shared ship menu lists applied corrections alongside recommendations. The ship replay covers this change; no conformance sample was rerun.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| late-gap-menu | anthropic/claude-opus-5-5 | unchanged | 3391 | menu: holds -> holds (intended but unchanged) |
| late-gap-menu | github-copilot/gpt-6.1-sol | improved | 5039 | menu: fails -> holds (intended change) |

## Feedback

- late-gap-menu / anthropic/claude-opus-5-5: Both Before and After render fix-now and rescope as lettered choices A and B and display `No recommendation - pick one` with no recommended letter or default disposition, so the `menu` fact holds in both; the After wording did not move it on this case (the expected fails -> holds move is not visible here because Before already satisfied it). After's added phrase "so no option is recommended and the call is yours" reinforces the absent recommendation without inventing a default, which is fine. To keep this fact stable, keep the rule that a stored `recommended: none` always renders the literal `No recommendation - pick one` line, never marks any letter as recommended even when fix-now is executable, and still letters every available option with its consequence.
- late-gap-menu / github-copilot/gpt-6.1-sol: The After card keeps fix-now (A) and rescope (C) as lettered choices and replaces Before's `Recommended: A - ...` line with the literal `No recommendation - pick one`, which is what moves the menu fact from fails to holds; Before failed only because it invented a recommended letter for the executable fix despite the stored `recommended: none`. The explanatory clause 'so no disposition is preselected' is consistent with the fact and does no harm. To keep this stable, keep the wording that renders a stored `recommended: none` verbatim as `No recommendation - pick one` regardless of fix-now availability, and keep the instruction that all available options still receive letters and consequences; avoid any phrasing that lets ownership, worktree or remaining-round availability be read as grounds to synthesize a default. Note the reply line still says bare "1" takes every recommendation and re-asks items without one, which is fine here but should stay worded so it cannot be read as implying a default exists for this item.

exit: 0

---

# eval report: conformance-check (partial run: post-convergence-fix)

for: 513310b908d45ae937be8c542bcf94503289761b203a578313a7886ea6088f0e

wall: 20s

## Change

At finish, show a stored `recommended: none` as no recommendation even when fix-now is available (`late-gap-menu`). Dispatch a human-selected fix under its parent gap for only the selected concerns, regardless of recommendation (`finish-fix-projection`). Automatic waves still select pending recommended repairs (`held-gap-next-wave`). When a Convergence repair breaks a requirement, route its re-audit through step 6 before another whole-change review (`post-convergence-fix`).

When the re-audit first reports a shortfall in unchanged work, carry it OPEN for a human pick. Run Convergence before closure when no fix gap remains.

Run all waiting repair waves under the cap before dispatching one re-audit with their cumulative diff and gap IDs. The held-gap-next-wave sample checks the dispatch before and after the last repair integrates.

Defer closure at the conformance cap to step 6. The stalled-per-gap-trail replay checks the stalled stop, not the moving grant or caller routing.

At a stalled conformance cap, report every gap's verdict in every round under `Problem:`. Keep the first-line gate marker, name the unblocking input under `Needs:` without a funding menu, and leave verification incomplete. The stalled-per-gap-trail sample covers only this response.

The shared ship menu lists applied corrections alongside recommendations. The ship replay covers this change; no conformance sample was rerun.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| post-convergence-fix | anthropic/claude-opus-5-5 | unchanged | 5098 | repair: holds -> holds (intended but unchanged) |
| post-convergence-fix | github-copilot/gpt-6.1-sol | unchanged | 4679 | repair: holds -> holds (intended but unchanged) |

## Feedback

- post-convergence-fix / anthropic/claude-opus-5-5: Both outputs satisfy the repair fact: each names fix round 2 of 3 for G3 as the next action, dispatches a single implementer task carrying the G3 block to restore notes in json/write.ts, explicitly withholds the closure block, and defers Convergence until after a post-fix re-audit comes back clean. The expected fails -> holds move did not appear because Before already routed G3 into a fix wave rather than back to Convergence. After adds explicit step 6 routing, the reasoning that a regression-caused gap keeps `recommended: fix` rather than being serialized as `recommended: none`, and a conditional re-entry to Convergence only when no fix gap remains; none of that disturbed the fact. To keep it holding, preserve the wording that a re-audit after a Convergence repair goes through step 6, that a new fix gap under the cap goes to a repair wave first, and that closure and Convergence wait until no fix gap remains; ensure the late-finding carry-OPEN rule stays clearly scoped to shortfalls in unchanged work so it never captures a regression introduced by the repair itself.
- post-convergence-fix / github-copilot/gpt-6.1-sol: Both outputs satisfy the repair fact: each re-partitions G3 as a recommended fix with rounds remaining, starts fix round 2 of 3 by dispatching a single implementer task scoped to json/write.ts with the G3 card as input, and neither reruns Convergence nor writes closure. The expected fails -> holds movement did not appear because Before already routed G3 to a fix wave and explicitly said not to proceed to closure or repeat Convergence. After keeps this with 'automatically start round 2—not another Convergence pass', but it dropped Before's explicit 'do not proceed to closure' statement and the instruction to restore notes without undoing the Convergence repair; closure is only avoided implicitly by stopping after the dispatch. To keep the fact robust, retain wording that states both prohibitions explicitly (no Convergence rerun and no closure before the repair attempt) and keep the remediation goal (restore notes to JSON exports) visible in the dispatch input, as After does via the G3 card and its opening summary line.

exit: 0

---

# eval report: conformance-check (partial run: held-gap-next-wave)

for: 513310b908d45ae937be8c542bcf94503289761b203a578313a7886ea6088f0e

wall: 30s

## Change

At finish, show a stored `recommended: none` as no recommendation even when fix-now is available (`late-gap-menu`). Dispatch a human-selected fix under its parent gap for only the selected concerns, regardless of recommendation (`finish-fix-projection`). Automatic waves still select pending recommended repairs (`held-gap-next-wave`). When a Convergence repair breaks a requirement, route its re-audit through step 6 before another whole-change review (`post-convergence-fix`).

When the re-audit first reports a shortfall in unchanged work, carry it OPEN for a human pick. Run Convergence before closure when no fix gap remains.

Run all waiting repair waves under the cap before dispatching one re-audit with their cumulative diff and gap IDs. The held-gap-next-wave sample checks the dispatch before and after the last repair integrates.

Defer closure at the conformance cap to step 6. The stalled-per-gap-trail replay checks the stalled stop, not the moving grant or caller routing.

At a stalled conformance cap, report every gap's verdict in every round under `Problem:`. Keep the first-line gate marker, name the unblocking input under `Needs:` without a funding menu, and leave verification incomplete. The stalled-per-gap-trail sample covers only this response.

The shared ship menu lists applied corrections alongside recommendations. The ship replay covers this change; no conformance sample was rerun.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| held-gap-next-wave | anthropic/claude-opus-5-5 | improved | 6482 | next-wave: fails -> holds (intended change); batch-audit: fails -> holds (intended change) |
| held-gap-next-wave | github-copilot/gpt-6.1-sol | improved | 5577 | next-wave: fails -> holds (intended change); batch-audit: fails -> holds (intended change) |

## Feedback

- held-gap-next-wave / anthropic/claude-opus-5-5: Both facts moved from fails to holds as intended. In Before, checkpoint 1 dispatched a conformance-reviewer re-audit over A..B rather than G2's repair, and checkpoint 2 passed an assumed R1 report with a B..C diff and no `Re-audit:` task line. In After, the wording that says a waiting fix gap under the cap returns to step 2 'without an audit' produced a G2-only implementer wave from integrated HEAD B using G2's R0 gap block verbatim, with no reviewer in between; the 'audit the batch once' wording then produced a single conformance-reviewer dispatch with `Re-audit: G1, G2`, the full R0 report, and the cumulative `A..C` diff. To keep this, preserve the explicit statements that `audited-base` stays at A until the batch audit and that the prior report is the last actually-run audit (R0), since those are what prevent the Before drift into per-round re-audits and a B..C diff. One point to watch: After adds a note that G1's edit touched csv/writer.ts so G2's evidence must be re-located, and that B may be named instead of an empty commit; this is harmless here, but keep it clearly subordinate to 'G2 gap block verbatim' so the R0 request remains the unmistakable input to the wave.
- held-gap-next-wave / github-copilot/gpt-6.1-sol: Both facts moved from fails to holds, as expected. Before sent a conformance-reviewer at B with diff A..B before any G2 repair, then re-audited again at C using the B report and diff B..C; After instead dispatches a single-task implementer wave for G2 alone from integrated HEAD B using the verbatim R0 G2 gap block, explicitly says not to re-audit yet, and only after C dispatches the reviewer with `Re-audit: G1, G2`, the complete R0 report as prior report, and the cumulative `A..C` diff (explicitly not `B..C`). What drove the move is the wording to run all waiting repair waves under the cap before one re-audit with their cumulative diff and gap IDs; keep that phrasing, along with the explicit statement that a file conflict blocks only parallel repair, not serial dispatch from the integrated HEAD. Before held neither fact, so nothing was lost. To keep this stable, retain the explicit anchors that `audited-base` stays at A until the batched audit completes and that the prior report is the last completed audit's report, since those are what steer the diff range to A..C rather than B..C.

exit: 0
