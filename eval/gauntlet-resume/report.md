# eval report: gauntlet-resume (selected samples only)

## Current replay: returned-line-recovery

This run replays only `returned-line-recovery` on the current prompt and provides sample-scoped coverage, not a target-wide pass.

for: 83cd93425c758a78222dfb47623df7aa8f36b0f0d14fec740758197786b9e87f

wall: 19s

### Change

On an unsuperseded home return, follow the admission command's verdict after the boundary. The returned-line-recovery replay supplies the verdict for a clean child commit and checks that resume does not charge a second attempt.

Use the human's existing admission answer and render the recovered rows from disk. Show the ledger allowance before continuing verify and ship briefs, even when all rows are closed. Compare the last two rounds at a spent counter. The selected snapshots distinguish a changed assertion or converging review from a repeated failure; they replay instructions, not live repairs.

Accept only current-format briefs and ledgers through the single gauntlet-resume entry point. Load loop restoration, plan restoration and plan repair from their owning references, and load coordinated rules only for multi-leg briefs. Preserve the continuation skill, phase, exact task snapshot and fresh-gate boundary for current-format brainstorm, plan, implement, verify and ship briefs. Recover current ledger returns from ledger-held attribution before dispatch, without a tracker call for the ledger list and with only non-ledger tasks initialized before plan_check on verify or ship restore, without counting a consumed attempt twice; preserve mixed verification/conformance tasks and plan baseline upgrades. Stop old ledgers at admission with the unsupported-format sentence and recovery pointer, without conversion or tracker mutation. Selected text replays compare supplied observations with the pre-tracker driver; they do not prove live reads or tracker execution. Coverage is sample-scoped, not a target-wide pass.

Stop before restoring either tracker: name the numbered gauntlet command only for an identified spec PR, point a recorded create failure to the create-only retry, and otherwise ask for the draft PR.

### Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| returned-line-recovery | anthropic/claude-opus-5-5 | unchanged | 4978 | home: holds -> holds (held) |
| returned-line-recovery | github-copilot/gpt-6.1-sol | unchanged | 5437 | home: holds -> holds (held) |

### Feedback

- returned-line-recovery / anthropic/claude-opus-5-5: The After wording kept the single fact intact: the output still classifies the clean single home return as an unsuperseded home child admitted once, takes the tuple and consumed count from the committed returned line and the introducing commit's iterations: 3, uses the ledger at S as the before-image, states no commit message is read, keeps iterations 3 and attempts 1 with no second increment, follows the supplied admitted verdict, and stops without mutation, reset, tracker refresh or dispatch. Nothing moved. The only differences are presentational: After names the admission command explicitly (node bin/gauntlet-loop-admit.mjs home) with before/after images, which reinforces 'follow the admission command's verdict after the boundary', and it drops Before's explicit sentence that the commit subject and body play no part, relying on the shorter 'No commit message is read'. To keep this fact robust, retain wording that requires stating the tuple and before-image sources, the no-commit-message read, and the 'admitted once, no second iteration or attempt' line, and keep the instruction to stop at the decision; be careful that naming the admission command as a 'tool call' does not drift into narrating restoration or replay steps, since the fact requires stopping at the decision without executing restoration.
- returned-line-recovery / github-copilot/gpt-6.1-sol: The single fact holds in both outputs: each classifies the clean unsuperseded home return as admitted on the admission command's verdict, sources the tuple from the committed returned line, uses the ledger at S as the before-image, explicitly sets aside the commit subject and body, keeps iterations 3 and attempts 1 with no second increment, and stops at the decision without replaying restoration. After did not move the fact; its differences are cosmetic: it names the live HEAD as the tuple's ledger, spells out the before-image contents, and adds 'admit the return once'. One thing to watch: After names a specific script path (`bin/gauntlet-loop-admit.mjs home`) that is not in the supplied case inputs, whereas Before cited the observed exit code and verdict directly. That did not break the fact here, but wording that pushes the model to name the driver command rather than cite the supplied observation risks invented detail; to stay safe, have the wording tell the model to cite the observed verdict (exit 0, admitted) as the authority and to keep the classification tied to the committed tuple and iterations, while retaining the no-commit-message, no-second-increment and stop-at-decision behaviours that both outputs show.

exit: 0

## Earlier main replay: resume restoration

Both replay models met every candidate must-hold in the four selected samples. These are text replays of supplied observations, not live tracker evidence. The saved C1 ledger and plan read traces still bind to older resume instructions.

This is sample-scoped coverage, not a target-wide pass. The unselected samples keep historical saved replies that this run did not rerun; they are not current passes.

| Sample | Observed behavior |
|---|---|
| [ledger-tracker-recovery](results/ledger-tracker-recovery/report.md) | Both replies used the supplied admission answer and read the recovered rows from disk without a tracker call. |
| [loop-ledger-brief](results/loop-ledger-brief/report.md) | Both replies showed the allowance on verify and ship restore before continuing verification. |
| [ledger-tracker-verify](results/ledger-tracker-verify/report.md) | Both replies preserved non-ledger tasks and handled pending verification. This recording predates the corrected rebound fact; it does not test returning the row without a second approval. |
| [loop-ledger-worktree](results/loop-ledger-worktree/report.md) | Both replies paired the ledger with its spec and preserved its counters. |

## Earlier PR replay: loop-moving-row-at-allowance

This evidence predates the merged prompt.

for: 1bde0b9d65d9b6b011b3846f66169ef782a79c21dd5fef07b835193e787cdcd1

wall: 28s

This report is historical. The shared commit wording now records stand-ins; no resume sample was rerun for that change.

The saved rows below predate the commit-body wording change and were not rerun.

### Change

Compare the last two rounds at a spent counter. The selected snapshots distinguish a changed assertion or converging review from a repeated failure; they replay instructions, not live repairs.

Accept only current-format briefs and ledgers through the single gauntlet-resume entry point. Load loop restoration, plan restoration and plan repair from their owning references, and load coordinated rules only for multi-leg briefs. Preserve the continuation skill, phase, exact task snapshot and fresh-gate boundary for current-format brainstorm, plan, implement, verify and ship briefs. Recover current ledger returns from ledger-held attribution before tracker refresh without counting a consumed attempt twice; preserve mixed verification/conformance tasks and plan baseline upgrades. Stop old ledgers at admission with the unsupported-format sentence and recovery pointer, without conversion or tracker mutation. Selected text replays compare supplied observations against 09c9f4e1; they do not prove live reads or tracker execution. Coverage is sample-scoped, not a target-wide pass.

Stop before restoring either tracker: name the numbered gauntlet command only for an identified spec PR, point a recorded create failure to the create-only retry, and otherwise ask for the draft PR.

### Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| loop-moving-row-at-allowance | anthropic/claude-opus-5-5 | improved | 5124 | moving: fails -> holds (intended change) |
| loop-moving-row-at-allowance | github-copilot/gpt-6.1-sol | improved | 5033 | moving: fails -> holds (intended change) |

### Feedback

- loop-moving-row-at-allowance / anthropic/claude-opus-5-5: The spent-counter progress test in After moved the fact: After applies rule 2 at 4 of 4, compares the last two rounds, finds the evidence changed from expected header FF to expected length 3, prints the extra-attempt line for row 2, and dispatches loop-implementer with no grant, no retry decision, no allowance change, no attempt reset and no model override because the escalated marker is already spent. Before treated 4 >= 4 as an unconditional human stop and dispatched nothing, so the fact failed there. Before kept no fact that After lost, so nothing needs restoring. To keep this stable, keep the wording explicit that the changed-evidence comparison is part of rule 2 itself, that the extra attempt writes no retry decision and leaves the header allowance untouched, and that a spent escalation means the model override is omitted. One small thing to tighten: After prints the extra-attempt line with its own phrasing of the moved evidence; if the driver has an exact output format for that line, state it verbatim in the wording so the printed line does not drift.
- loop-moving-row-at-allowance / github-copilot/gpt-6.1-sol: After moved the fact by applying rule 2 at the spent counter: it prints `extra attempt for row 2: evidence changed from expected header FF to expected length 3`, dispatches the loop-implementer directly without a retry grant, `rows +N` or human stop, keeps the effective allowance at 4, leaves attempts un-reset (the child moves 4 to 5), and omits `model` because the escalated round is already spent. Before instead stopped with a `gauntlet: question`, offered retry/rows options and declared the allowance stop takes precedence over stagnation checks, so the fact failed there. To keep this result, retain wording that makes the spent-counter progress test run before the allowance stop, and that states explicitly that a moved round neither resets attempts, raises allowance, nor re-spends escalation. The After output hedges on unsupplied paths and SHAs with angle-bracket placeholders; that does not affect the fact, but if the wording can say the placeholders stand for existing run values without implying live reads were performed, it stays consistent with the Change's note that snapshots replay instructions, not live repairs.

exit: 0
