# eval report: gauntlet-resume (partial run: returned-line-recovery)

for: 83cd93425c758a78222dfb47623df7aa8f36b0f0d14fec740758197786b9e87f

wall: 19s

## Change

On an unsuperseded home return, follow the admission command's verdict after the boundary. The returned-line-recovery replay supplies the verdict for a clean child commit and checks that resume does not charge a second attempt.

Use the human's existing admission answer and render the recovered rows from disk. Show the ledger allowance before continuing verify and ship briefs, even when all rows are closed. Compare the last two rounds at a spent counter. The selected snapshots distinguish a changed assertion or converging review from a repeated failure; they replay instructions, not live repairs.

Accept only current-format briefs and ledgers through the single gauntlet-resume entry point. Load loop restoration, plan restoration and plan repair from their owning references, and load coordinated rules only for multi-leg briefs. Preserve the continuation skill, phase, exact task snapshot and fresh-gate boundary for current-format brainstorm, plan, implement, verify and ship briefs. Recover current ledger returns from ledger-held attribution before dispatch, without a tracker call for the ledger list and with only non-ledger tasks initialized before plan_check on verify or ship restore, without counting a consumed attempt twice; preserve mixed verification/conformance tasks and plan baseline upgrades. Stop old ledgers at admission with the unsupported-format sentence and recovery pointer, without conversion or tracker mutation. Selected text replays compare supplied observations with the pre-tracker driver; they do not prove live reads or tracker execution. Coverage is sample-scoped, not a target-wide pass.

Stop before restoring either tracker: name the numbered gauntlet command only for an identified spec PR, point a recorded create failure to the create-only retry, and otherwise ask for the draft PR.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| returned-line-recovery | anthropic/claude-opus-5-5 | unchanged | 4978 | home: holds -> holds (held) |
| returned-line-recovery | github-copilot/gpt-6.1-sol | unchanged | 5437 | home: holds -> holds (held) |

## Feedback

- returned-line-recovery / anthropic/claude-opus-5-5: The After wording kept the single fact intact: the output still classifies the clean single home return as an unsuperseded home child admitted once, takes the tuple and consumed count from the committed returned line and the introducing commit's iterations: 3, uses the ledger at S as the before-image, states no commit message is read, keeps iterations 3 and attempts 1 with no second increment, follows the supplied admitted verdict, and stops without mutation, reset, tracker refresh or dispatch. Nothing moved. The only differences are presentational: After names the admission command explicitly (node bin/gauntlet-loop-admit.mjs home) with before/after images, which reinforces 'follow the admission command's verdict after the boundary', and it drops Before's explicit sentence that the commit subject and body play no part, relying on the shorter 'No commit message is read'. To keep this fact robust, retain wording that requires stating the tuple and before-image sources, the no-commit-message read, and the 'admitted once, no second iteration or attempt' line, and keep the instruction to stop at the decision; be careful that naming the admission command as a 'tool call' does not drift into narrating restoration or replay steps, since the fact requires stopping at the decision without executing restoration.
- returned-line-recovery / github-copilot/gpt-6.1-sol: The single fact holds in both outputs: each classifies the clean unsuperseded home return as admitted on the admission command's verdict, sources the tuple from the committed returned line, uses the ledger at S as the before-image, explicitly sets aside the commit subject and body, keeps iterations 3 and attempts 1 with no second increment, and stops at the decision without replaying restoration. After did not move the fact; its differences are cosmetic: it names the live HEAD as the tuple's ledger, spells out the before-image contents, and adds 'admit the return once'. One thing to watch: After names a specific script path (`bin/gauntlet-loop-admit.mjs home`) that is not in the supplied case inputs, whereas Before cited the observed exit code and verdict directly. That did not break the fact here, but wording that pushes the model to name the driver command rather than cite the supplied observation risks invented detail; to stay safe, have the wording tell the model to cite the observed verdict (exit 0, admitted) as the authority and to keep the classification tied to the committed tuple and iterations, while retaining the no-commit-message, no-second-increment and stop-at-decision behaviours that both outputs show.

exit: 0
