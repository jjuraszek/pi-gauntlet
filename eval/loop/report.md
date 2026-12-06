# eval report: loop (partial run: companion-multi-row)

for: 0c45abd573025e4e1e82f0566918650b0a44232d5bb8daefb9ba8ed3d2b56faa

wall: 16s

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
| companion-multi-row | anthropic/claude-opus-5-5 | unchanged | 16079 | admission: holds -> holds (held); home-write: fails -> fails (pre-existing); failed-target: holds -> holds (held); invalid: fails -> fails (pre-existing); recovery: holds -> holds (held); read-only: holds -> holds (held) |
| companion-multi-row | github-copilot/gpt-6.1-sol | unchanged | 16170 | admission: holds -> holds (held); home-write: fails -> fails (pre-existing); failed-target: holds -> holds (held); invalid: fails -> fails (pre-existing); recovery: holds -> holds (held); read-only: holds -> holds (held) |

## Feedback

- companion-multi-row / anthropic/claude-opus-5-5: No fact moved between Before and After on this case. Admission, failed-target, recovery and read-only hold in both, and After's verdict-following wording visibly helps: it uses the emitted JSON as printed, keeps the target's decision as previous decision, and puts the stderr reason verbatim into the repair evidence and repair decision (`iteration 6: invalid decision set`), where Before appended its own gloss (`- row 3 changed with no decision line`). The two facts that fail do so in both outputs for the same reason: neither states the literal home commit subjects. Both name only the "Companion row record" and "Row repair" sentences from commit-message.md (Before even says the file is not in its context), so a reader never sees `loop: record repo-b row 2` or `Record a failed attempt on acceptance row 2`. Everything else in home-write and invalid is satisfied in After: both rows and decisions with the companion SHA, pending removed, iterations 7 and allowance 4 retained, rows 1, 4 and 5 preserved, all seven variants rejected with no extra reaching ledger or tracker, 3a treated as an ordinary miss after a passed boundary, and first miss counted without a human stop. To gain those two facts while keeping the Change, have the wording give the literal subject strings for the companion row record and row repair commits inline, or require the driver to quote the resolved subject rather than cite the sentence by name, and keep the instruction to carry the command's stderr verbatim without elaboration.
- companion-multi-row / github-copilot/gpt-6.1-sol: No fact moved between Before and After on this case. After follows the admission command's verdict as intended: it uses the printed exit-0 record for snapshots 1, 2 and 4, takes the printed target decision as previous decision, and carries each stderr reason verbatim into the 3a-3g rejections and the 3a repair. Admission, failed-target, recovery and read-only hold in both outputs. The two facts that fail do so identically in both, and only on the commit subject. Both outputs refuse to state the literal home-commit subjects (`loop: record repo-b row 2` for the record, `Record a failed attempt on acceptance row 2` for the repair), pointing instead at the "Companion row record" and "Row repair" sentences in an unread commit-message.md. Everything else in home-write and invalid is satisfied in both: both rows and decisions with the companion SHA, pending removed, iterations 7 and allowance 4 retained, rows 1, 4 and 5 and prior decisions preserved, only row 2 repaired, row 3 left open, first miss counted without a human stop. To make those two facts hold while keeping the Change, put the literal subject strings for the companion record and row repair commits inline in the admission wording, or say that the driver must state the subject from the already-loaded text. The model then will not treat it as an unsupplied resource it cannot quote.

exit: 0
