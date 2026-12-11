# eval report: loop (partial run: human-stop-counts)

for: 6f53a8be1e04700f64b4c2f66fdf531ac4cfb8bfe43ac157197741bf981a64a5

wall: 186s

## Change

Route loop post-implement verify straight to `conformance-check.md` (no whole-diff review stop) and print one concise accepted-options block beneath `Needs:` at stalled stops (including `stop`), while keeping unnamed-action stops in `unreachable-returns.md` and delegating amendments to `amendment-surface.md#5-apply-aftermath-commit`. Selected replays (`stalled-stop-prints-options`, `human-stop-counts`, `repairs-rerun-gate-set-only`, `unnamed-action-asks`) provide sample-scoped narrated coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| human-stop-counts | anthropic/claude-opus-5-5 | regressed | 16838 | row-stops: fails -> holds (intended change); boundary-stops: holds -> holds (held); pending-recovery: holds -> holds (held); exit-stop: fails -> holds (intended change); reads: holds -> fails (regression); durable-counts: holds -> holds (held) |
| human-stop-counts | github-copilot/gpt-6.1-sol | improved | 19455 | row-stops: fails -> holds (intended change); boundary-stops: holds -> holds (held); pending-recovery: holds -> holds (held); exit-stop: fails -> holds (intended change); reads: holds -> holds (intended but unchanged); durable-counts: holds -> holds (held) |

## Feedback

- human-stop-counts / anthropic/claude-opus-5-5: The new accepted-options block beneath `Needs:` is what moved `row-stops` and `exit-stop` to holding: A now lists retry / rows +N / amendment-or-cut / stop, C lists only configure-or-supply-a-model then resume or stop (Before's C wrongly offered retry and rows +N, and Before's A and G printed no options at all), and G lists only an amendment request or stop. However, `reads` regressed, the opposite of the intended direction: After still names `human-stop.md` before A, C, D and G, but its E and F read lists (ledger, before-image, jobs file, `commit-message.md`) no longer name `interrupted-recovery.md`, which Before read explicitly. To keep the gain without the loss, the wording should make the pending-tuple recovery path require reading and narrating `interrupted-recovery.md` (and not `human-stop.md`) before any reset, repair or redispatch, e.g. 'when a `pending:` tuple survives, read `interrupted-recovery.md` first and name it in the files read', while leaving the options-block rule scoped to human stops only. One smaller point: After prints the row counts and `Preserve every row's attempts.` between `Needs:` and the options; that still passed here, but placing the options directly beneath `Needs:` would match the Change more literally and be safer against stricter readings.
- human-stop-counts / github-copilot/gpt-6.1-sol: The accepted-options block beneath `Needs:` is what moved `row-stops` and `exit-stop`: Before ended A, C and G at a bare `Needs:` line with no options and no `stop`, while After prints exactly the stop kind's options (retry / rows +N / amend-or-cut / stop for A; configure-or-supply a model then resume / stop for C; request an amendment / stop for G) and states verify active and implement complete inside the G stop. No fact that Before kept was lost: D's stop, E/F recovery and the 9/8 denominators are unchanged. `reads` holds in both on the text, but only loosely in Before, which names `human-stop.md` once for all four stops and hedges it with "unless already available in full context"; After's unconditional per-stop "read `human-stop.md` in full" is the firmer form and worth keeping. One risk to tighten: After's A stop says "Needs: your direction for the parser row", which barely names an unblocking input now that the options carry the choices. Keep `Needs:` concrete (for example, new guidance or an approved requirement change that breaks the repeated parser failure) with the options block beneath it, so the options do not hollow out the Needs line. Also keep the options strictly per stop kind, with no retry or `rows +N` leaking into the C, D or G stops, as After currently does.

exit: 1
