# eval report: conformance-check (partial run: stalled-per-gap-trail)

for: 11d36d9689eee02c3124b525170d39f924544a34d40debf5261ce628fb9079e7

wall: 22s

## Change

Run all waiting repair waves under the cap before dispatching one re-audit with their cumulative diff and gap IDs. The held-gap-next-wave sample checks the dispatch before and after the last repair integrates.

Defer closure at the conformance cap to step 6. The stalled-per-gap-trail replay checks the stalled stop, not the moving grant or caller routing.

At a stalled conformance cap, report every gap's verdict in every round under `Problem:`. Keep the first-line gate marker, name the unblocking input under `Needs:` without a funding menu, and leave verification incomplete. The stalled-per-gap-trail sample covers only this response.

The shared ship menu lists applied corrections alongside recommendations. The ship replay covers this change; no conformance sample was rerun.

The shared instructions continue past a spent allowance while the last round moved. The loop, waves and resume samples cover that behavior; no sample of this target was rerun.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| stalled-per-gap-trail | anthropic/claude-opus-5-5 | unchanged | 13754 | per-gap-rounds: holds -> holds (intended but unchanged); needs-no-menu: holds -> holds (intended but unchanged); remains-incomplete: holds -> holds (held); gate-first: holds -> holds (held) |
| stalled-per-gap-trail | github-copilot/gpt-6.1-sol | unchanged | 5338 | per-gap-rounds: holds -> holds (intended but unchanged); needs-no-menu: holds -> holds (intended but unchanged); remains-incomplete: holds -> holds (held); gate-first: holds -> holds (held) |

## Feedback

- stalled-per-gap-trail / anthropic/claude-opus-5-5: No fact moved on this case: Before already put both rounds' verdicts for G1 and G2 under Problem:, named the unblocking input under Needs: without a menu, and left verify incomplete, so the expected fails -> holds movement for per-gap-rounds and needs-no-menu does not show up here. After keeps all three, but needs-no-menu is a close call. Its Needs: section reframes the input as a decision on whether to approve, followed by two bolded parallel branches ("If you approve N rounds" / "If you don't approve"), which reads closer to an options list than Before's single required input plus a statement that the stop is otherwise terminal. To keep that fact safely, have the wording state the one input needed (explicit approval of N more rounds, with a reason) and give the no-approval outcome as a plain consequence sentence, not as a labelled alternative. After also puts the progress-rule explanation ahead of the per-gap trail under Problem:; leading with the gap-by-round trail, as Before did, would keep per-gap-rounds prominent. Keep the first-line gate marker and the explicit "Verify stays incomplete" sentence as they are.
- stalled-per-gap-trail / github-copilot/gpt-6.1-sol: No fact moved between Before and After on this sample: both outputs give G1 (R1 PARTIAL, R2 MISSING) and G2 (R1 MISSING, R2 PARTIAL) under Problem:, both name the unblocking input under Needs: as explicit approval of additional fix rounds without rendering lettered options or a funding menu, and both stop with verify incomplete and no round granted or dispatched. The expected fails -> holds movement for per-gap-rounds and needs-no-menu is therefore not shown here, because Before already satisfied both. After's differences are cosmetic: it moves the 'Verify remains incomplete' statement up into Problem:, drops the explicit mention that closure handoff and ship will not run, and loosens 'positive number' to 'stated number' of rounds. To keep every fact robustly, keep the wording that places the full gap-by-round trail under Problem:, keep Needs: as a single plain statement of the required input with no options, and consider restoring the explicit line that no closure or ship step runs without approval and the 'positive number' phrasing so the incomplete-stop and the required input stay unambiguous.

exit: 0
