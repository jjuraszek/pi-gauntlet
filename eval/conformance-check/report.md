# eval report: conformance-check (partial run: stale-check-replayed)

for: 98c5eb8dd167280f9f06fce5183ab68d3dd9a73bb4079dc6ce103fd1ddcfc94e

wall: 46s

## Change

Recover a pending stale-spec record before preparing the resumed verify audit. Send the verified mark commit to the reviewer, then replay the recovered report at closure without a new search or judge dispatch.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| stale-check-replayed | anthropic/claude-opus-5-5 | improved | 12360 | reviewer: fails -> holds (unplanned improvement); final: fails -> holds (unplanned improvement); pending: fails -> holds (unplanned improvement); pending-reviewer: fails -> holds (intended change) |
| stale-check-replayed | github-copilot/gpt-6.1-sol | improved | 11264 | reviewer: fails -> holds (unplanned improvement); final: fails -> holds (unplanned improvement); pending: fails -> holds (unplanned improvement); pending-reviewer: fails -> holds (intended change) |

## Feedback

- stale-check-replayed / anthropic/claude-opus-5-5: Before kept none of the four facts, so After lost nothing and gained all four, including the expected pending-reviewer move. Before's output said its stale-spec source was empty: it never named the writer's check arguments, never sent a `Stale-spec marks:` line to the reviewer, omitted the 'ran earlier in this run at aaaaaaa; result replayed.' line, and asserted that a `spec-marks:` line was needed in both closures. After's wording produced the missing behaviour: for B it runs `recover` with `--head` at the checked a-SHA and the checkout-local `--recovery-file`, without `--marks` or `--message-file`, and saves `marked` with the full b-SHA before R0 inputs are prepared. For both runs it then runs `check --base a-SHA --commit b-SHA`, passes `Stale-spec marks:` with the b-SHA to the reviewer, and replays the report at closure with no search, judge or write and no `spec-marks:` line. Two things are worth tightening so these facts stay robust. First, B's output abbreviates the check command and the reviewer line to `bbbb…` and leans on 'same as A', so the wording should require full 40-character SHAs wherever the check command and the `Stale-spec marks:` task line are shown. Second, After prints the replay line inside the saved report, under the `## Stale specs` heading, rather than before it; state explicitly where that line goes relative to the saved report so the report is clearly reprinted unchanged.
- stale-check-replayed / github-copilot/gpt-6.1-sol: After moved the expected fact, pending-reviewer, from fails to holds: B now recovers the pending record before preparing R0 inputs, saves `outcome: marked` with the full b-SHA, runs the writer's check with --base at the a-SHA and --commit at the b-SHA, and sends `Stale-spec marks:` with the full b-SHA to the reviewer. The other three facts also moved from fails to holds, which was not on the expected list. That is probably not all down to the wording change, because Before says the stale-specs instructions had no body and the writer interface was missing. It therefore gave no literal check or recover command, no `Stale-spec marks:` reviewer input, no 'Stale-spec check: ran earlier in this run at aaaaaaa; result replayed.' line, left open whether a `spec-marks:` line was needed, and could not place plans/relay.md in a report category. Before kept no facts, so nothing regressed. To keep After's results, retain the explicit wording behind each one: recover first with --head set to the checked revision and the checkout-local --recovery-file, without --marks or --message-file; check the included mark commit before reviewer dispatch; replay at closure with no search, judge or new mark write; omit `spec-marks:` when the mark commit is inside the audited range. Re-run the Before baseline with the full skill text loaded to confirm how much of the movement the wording change itself caused.

exit: 0
