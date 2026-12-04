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
