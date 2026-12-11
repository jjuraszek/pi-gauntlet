# eval report: loop (partial run: human-stop-counts)

for: 6f53a8be1e04700f64b4c2f66fdf531ac4cfb8bfe43ac157197741bf981a64a5

wall: 98s

## Change

Route loop post-implement verify straight to `conformance-check.md` (no whole-diff review stop) and print one concise accepted-options block beneath `Needs:` at stalled stops (including `stop`), while keeping unnamed-action stops in `unreachable-returns.md` and delegating amendments to `amendment-surface.md#5-apply-aftermath-commit`. Selected replays (`stalled-stop-prints-options`, `human-stop-counts`, `repairs-rerun-gate-set-only`, `unnamed-action-asks`) provide sample-scoped narrated coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| human-stop-counts | anthropic/claude-opus-5-5 | improved | 16470 | row-stops: fails -> holds (intended change); boundary-stops: holds -> holds (held); pending-recovery: holds -> holds (held); exit-stop: fails -> holds (intended change); reads: holds -> holds (intended but unchanged); durable-counts: holds -> holds (held) |
| human-stop-counts | github-copilot/gpt-6.1-sol | improved | 15377 | row-stops: fails -> holds (intended change); boundary-stops: holds -> holds (held); pending-recovery: holds -> holds (held); exit-stop: fails -> holds (intended change); reads: holds -> holds (intended but unchanged); durable-counts: holds -> holds (held) |

## Feedback

- human-stop-counts / anthropic/claude-opus-5-5: The After wording moved row-stops and exit-stop from fails to holds because each stalled stop now prints a single accepted-options line beneath Needs: retry / rows +N / amendment-or-cut / stop for the row allowance stop, configure-or-supply a model then resume / stop for the missing-model stop, and amendment request / stop for the exit-verification stop. Before rendered those stops with no options at all ("no options and no recommendation"), so a reader could not find the accepted replies. Nothing Before kept was lost: the dirty-tree stop still offers only discard or stop with no writes, E and F still recover through interrupted-recovery.md with no human turn, and denominators still come from header 7 plus retry decision lines. The reads fact already held in Before (human-stop.md for A, C, D, G; interrupted-recovery.md for E and F), so the expected fails-to-holds move there does not show in this sample. To keep this stable, keep the wording that fixes the options block per stop kind and states it comes after Needs; consider pinning its position relative to the row count lines and `Preserve every row's attempts.`, since After places counts between Needs and Options where a stricter reader might want Options directly under Needs. Also keep the instruction not to invent row count lines at the exit stop, and consider saying the dirty-tree stop keeps its Problem line, which After dropped (no fact here required it).
- human-stop-counts / github-copilot/gpt-6.1-sol: The After wording's concise accepted-options block beneath `Needs:` is what moved `row-stops` and `exit-stop`: Before ended stops A, C and G at the `Needs:` line with no options, while After lists retry / rows +N / amend-or-cut / stop for the allowance stall, configure-or-supply-a-model-then-resume / stop for the missing model, and amendment / stop for verification exhaustion, without leaking retry or rows +N into the wrong stop kinds. `reads` was expected to move but already held in Before, which named `human-stop.md` for A, C, D and G and only `interrupted-recovery.md` for E and F; After keeps this and drops the extra `unreachable-returns.md` reads. Nothing regressed: the dirty-tree ask still offers only discard or stop with no writes, E and F still recover without a human turn and redispatch row 2 at 6 of 9 with task iteration 91 and bump to 92, and denominators stay 9 and 8 from header 7 plus per-row retry decisions. To keep this, hold the options block strictly per stop kind, keep `Preserve every row's attempts.` and the `Needs:` line naming the unblocking input above it, keep saying explicitly that E and F need no `human-stop.md` read, and keep G free of invented row count lines and of any retry, rows +N, extra-repair or rerun option.

exit: 0
