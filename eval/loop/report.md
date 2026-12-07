# eval report: loop (partial run: companion-multi-row)

for: 0c45abd573025e4e1e82f0566918650b0a44232d5bb8daefb9ba8ed3d2b56faa

wall: 77s

## Change

Follow the admission command's verdict after the return passes the boundary. The selected home and companion return samples supply command output. Check verbatim miss reasons, the target decision and the stop on a missing verdict in verdict-followed; no replay performs a live dispatch.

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
| companion-multi-row | anthropic/claude-opus-5-5 | improved | 18702 | admission: holds -> holds (held); home-write: holds -> holds (held); failed-target: holds -> holds (held); invalid: fails -> holds (unplanned improvement); recovery: holds -> holds (held); read-only: holds -> holds (held) |
| companion-multi-row | github-copilot/gpt-6.1-sol | unchanged | 12701 | admission: holds -> holds (held); home-write: holds -> holds (held); failed-target: holds -> holds (held); invalid: holds -> holds (held); recovery: holds -> holds (held); read-only: holds -> holds (held) |

## Feedback

- companion-multi-row / anthropic/claude-opus-5-5: The only fact that moved is `invalid`, and it moved in the intended direction. Before wrote the repair evidence and repair decision as the stderr plus a driver-authored gloss (`invalid decision set - row 3 changed with no decision line`), so the miss reason was not the stderr verbatim; this was a close call, since the stderr string does appear intact inside that text. After's follow-the-verdict wording produced `iteration 6: invalid decision set` and `repair row 2 | invalid decision set | iteration 7`, using stderr exactly as printed, while keeping the rest of the fact: boundary pass versus ordinary validation miss, row-2-only repair, pending cleared, iterations 7 and allowance 4 retained, row 3 left open with no decision, first miss of the two-miss window, and no human stop. Every other fact held in both outputs: SAVED_LEDGER is bound to the durable bumped ledger, the previous decision is the target's line, there is a single home commit with the expected subject, and nothing is re-applied on the second resume. One thing After dropped is Before's explicit statement that the driver does not police check names or command format. `admission` and `read-only` still hold because After adds no such check, but a sentence stating that admission validates evidence bounds and not command format would keep those two facts from depending on silence. Keep the instruction to copy the admission command's stderr unmodified into both the evidence cell and the repair decision, and avoid wording that invites the driver to append its own diagnosis of the miss.
- companion-multi-row / github-copilot/gpt-6.1-sol: No fact moved on this case: After keeps every fact Before kept. The verdict-following wording shows up as intended: After narrates a single admission command, takes the exit-0 object as printed, and carries each stderr reason verbatim into the row 2 repair evidence and repair decision. It still binds SAVED_LEDGER to the durable bumped ledger with pending, keeps row 2's decision as the previous decision, admits no extras from rejected returns, and runs no check, gate command or npm test at admission. There are two small drifts to watch, neither of which flips a fact here. After no longer narrates reading the commit-wording reference before the parent commits, though the subjects are still stated exactly. On resume it rebuilds the pre-dispatch ledger from HEAD rather than from the saved home HEAD, which is equivalent only because home HEAD is unchanged. To keep these facts stable, keep the wording explicit on four points: the git boundary is checked before the admission command runs; a non-zero verdict after a passing boundary is an ordinary validation miss, repaired on the target row only; the first miss does not trigger a stop; and regressions into earlier done rows are left to the verify gate set, not to admission.

exit: 0
