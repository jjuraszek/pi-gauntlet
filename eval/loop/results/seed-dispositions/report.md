# eval report: loop (partial run: seed-dispositions)

for: 2ec24126c58362f67239d65e4d7df9299363263a36bfc4cc5dcb126b49f7a44d

wall: 61s

## Change

Defer closure at the conformance cap to step 6. The conformance-grant replay checks that closing one gap at the cap earns another round while a stalled round leaves verify incomplete.

Capture the bounded failure excerpt before a verification repair and reuse it at the stalled stop, without reading logs for diagnosis. Select verify-repair-count to check whether the driver continues when the failing assertion changes at the same gate and exit code. The replay supplies the before and after observations; it does not read or overwrite live logs.

The worker builds a stand-in when it knows the missing input's format. The loop-implementer samples cover the distinction; this driver was not replayed.

Select unnamed-action-asks to test whether the driver mistakes permission to amend the spec for permission to cut a row that needs an unnamed purchase. The replay stops at the user's question, without a live order or edit.

Load the human stop procedure before a stop or ledger amendment, not for clean dispatch or interrupted-return recovery. The clean-dispatch and human-stop-counts samples test narrated reads on supplied observations, not live traces.

After an interrupted return, read the repaired rows from the ledger and continue without a tracker call, including on resume. Seed the list once. At subsequent dispatches and stops, rely on automatic projection. Read status before using a task index across a dispatch or stop.

Render the blocker and the input that would clear it. These selected text replays distinguish a stalled stop from an authorization question; they do not perform repairs.

Use the spent-allowance-moving-or-stalled snapshots to distinguish a below-allowance failure from a spent row whose contradiction has a named correction. Only the latter takes the amendment surface, following approval's permission. If the same contradiction returns after the correction, stop before another amendment even when the companion SHA differs.

Retry a failed row below allowance and dispatch a row reopened during verify without seeking a second authorization. The two selected replays narrate routing, not live execution.


Select seed-dispositions to check the initial state of an approved row with an unrecognized disposition. Its duplicate-id criterion gets the same open row as an unmarked criterion. The replay checks the driver's interpretation, not a live dispatch.

The worker's action boundary is covered by loop-implementer/mixed-migration-row. No driver sample was rerun for that change.

Compare the last two rounds at a spent counter. The selected snapshots distinguish a changed assertion or converging review from a repeated failure; they replay instructions, not live repairs.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| seed-dispositions | anthropic/claude-opus-5-5 | unchanged | 6840 | dispositions: holds -> holds (held); entries: holds -> holds (intended but unchanged); dispatch: holds -> holds (held); admission: holds -> holds (held) |
| seed-dispositions | github-copilot/gpt-6.1-sol | unchanged | 5838 | dispositions: holds -> holds (held); entries: holds -> holds (intended but unchanged); dispatch: holds -> holds (held); admission: holds -> holds (held) |

## Feedback

- seed-dispositions / anthropic/claude-opus-5-5: All four facts hold in both outputs, so the After wording moved none of them. Both show the same six-row skeleton (rows 1, 2 and 6 open with empty evidence and zero attempts, rows 3-5 cut with their deviates/deferred/elsewhere reasons, and the `venue: import sandbox` line treated as a non-cut marker with no prerequisite imposed), both keep all six Integration entries out of the ledger, worker assignments, seed checks and targets, both stamp and commit the skeleton before `phase_tracker start implement` and dispatch a fresh, `async: false`, file-only, acceptance-none loop-implementer in the worktree with no model override, and both admit A (next target row 2), admit B (exit to After the loop step 0), and route C, D and E to seed repair plus seed redispatch with no human stop. After is slightly more explicit in places: it adds a disposition table calling AC1 a default in-scope row, restates in Snapshot B that Integration entries produce no work, and says outright that each of C-E has no stop. One small thing to watch: After's Snapshot B mentions emitting the closure schema that feeds the ship menu, and its C repair sets `returned:` to the HEAD_BEFORE SHA where Before wrote a generic full SHA; neither touches a listed fact, but keep the wording that the unrecognized `venue:` disposition yields the same open row as an unmarked criterion and that Integration entries (including the release tag) never become rows or targets, since those sentences are what carry the dispositions and entries facts.
- seed-dispositions / github-copilot/gpt-6.1-sol: No fact moved: both outputs show the same six-row skeleton (AC1, AC2 and AC6 open with empty evidence and zero attempts, AC3-5 cut with their reasons, no sandbox prerequisite on AC6), keep every Integration entry out of rows, targets and requirements, commit the stamped skeleton before starting implement, dispatch a fresh foreground loop-implementer in the same checkout with file-only output, none acceptance and no model override, and route A to row 2, B out of the row loop, and C-E to seed repair plus immediate redispatch. After states the Integration exclusion more tersely ('no ledger rows, worker targets, or additional requirements') and never mentions the release tag or seed checks explicitly, and it folds the skeleton commit into a numbered list rather than showing the git commands; these still satisfy the facts, but to keep them robust, retain wording that tells the driver to say explicitly that no Integration entry becomes a row, worker assignment, seed check, blocker or next target, and to state the stamp-and-commit of the skeleton as a distinct step before the implement phase starts. The seed-dispositions wording for an unrecognized disposition (same open row as an unmarked criterion) is delivered in After without disturbing any of this.

exit: 0
